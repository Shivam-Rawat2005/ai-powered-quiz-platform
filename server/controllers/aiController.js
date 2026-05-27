import { Groq } from 'groq-sdk';
import Quiz from '../models/Quiz.js';

// Initialize Groq client lazily only when needed
let groq = null;
const getGroqClient = () => {
  if (!groq) {
    if (!process.env.GROQ_API_KEY) {
      throw new Error('GROQ_API_KEY environment variable is not set');
    }
    groq = new Groq({
      apiKey: process.env.GROQ_API_KEY,
    });
  }
  return groq;
};

// Parse and fix malformed JSON responses
const parseAndFixJSON = (text) => {
  let cleaned = text.trim();
  
  // Remove markdown code blocks
  cleaned = cleaned.replace(/```json\n?/g, '').replace(/```\n?/g, '');
  
  // Extract JSON array
  const startIndex = cleaned.indexOf('[');
  const endIndex = cleaned.lastIndexOf(']');
  
  if (startIndex === -1 || endIndex === -1) {
    throw new Error('No JSON array found in response');
  }
  
  cleaned = cleaned.substring(startIndex, endIndex + 1);
  
  // Try to fix common JSON issues
  // Fix trailing commas before ] and }
  cleaned = cleaned.replace(/,(\s*[}\]])/g, '$1');
  
  // Fix unescaped quotes in strings (try to detect and escape)
  // This is tricky, so we'll use a more targeted approach
  try {
    return JSON.parse(cleaned);
  } catch (e) {
    // If basic parsing fails, try more aggressive fixes
    console.error('Initial parse failed, attempting recovery...', e.message);
    
    // Try to extract individual questions as separate JSON objects
    const objectMatches = cleaned.match(/\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}/g);
    if (objectMatches && objectMatches.length > 0) {
      const questions = [];
      for (const match of objectMatches) {
        try {
          const q = JSON.parse(match);
          if (q.question && q.options && q.correctAnswer) {
            questions.push(q);
          }
        } catch (e2) {
          // Skip malformed questions
          continue;
        }
      }
      if (questions.length > 0) {
        return questions;
      }
    }
    
    throw new Error(`Cannot parse JSON: ${e.message}`);
  }
};

// Validate and fix questions format
const validateAndFixQuestions = (questions) => {
  if (!Array.isArray(questions)) {
    throw new Error('Response must be an array of questions');
  }

  const fixedQuestions = questions.map((q, index) => {
    // Validate question text
    if (!q.question || typeof q.question !== 'string') {
      throw new Error(`Question ${index + 1}: Missing or invalid question text`);
    }

    // Validate options - must be exactly 4
    if (!Array.isArray(q.options) || q.options.length !== 4) {
      throw new Error(`Question ${index + 1}: Must have exactly 4 options`);
    }

    // Ensure options are strings and not empty
    const cleanedOptions = q.options.map(opt => String(opt).trim()).filter(opt => opt);
    if (cleanedOptions.length !== 4) {
      throw new Error(`Question ${index + 1}: All 4 options must be non-empty`);
    }

    // Validate correct answer
    if (!q.correctAnswer || typeof q.correctAnswer !== 'string') {
      throw new Error(`Question ${index + 1}: Missing or invalid correct answer`);
    }

    const correctAnswer = String(q.correctAnswer).trim();
    if (!cleanedOptions.includes(correctAnswer)) {
      throw new Error(`Question ${index + 1}: Correct answer must be one of the options`);
    }

    return {
      question: q.question.trim(),
      options: cleanedOptions,
      correctAnswer: correctAnswer,
      confidence: q.confidence ? String(q.confidence).toLowerCase() : 'high',
      explanation: q.explanation ? String(q.explanation).trim() : '',
    };
  });

  return fixedQuestions;
};

export const generateQuestionsAI = async (req, res) => {
  try {
    const { topic, description, difficulty, numberOfQuestions } = req.body;

    // Validation
    if (!topic || !numberOfQuestions) {
      return res.status(400).json({
        success: false,
        message: 'Topic and number of questions are required',
      });
    }

    if (numberOfQuestions < 1 || numberOfQuestions > 50) {
      return res.status(400).json({
        success: false,
        message: 'Number of questions must be between 1 and 50',
      });
    }

    const difficultyLevel = difficulty || 'medium';

    // Escape special characters in description to avoid breaking the prompt
    const cleanDescription = description
      ? description
          .replace(/"/g, "'")
          .replace(/\n/g, ' ')
          .replace(/\\/g, '')
          .trim()
      : '';

    const prompt = `You are an expert quiz generator. Your goal is to generate HIGHLY ACCURATE multiple-choice questions.

IMPORTANT RULES:
1. Accuracy is more important than creativity.
2. Do NOT guess. If unsure, skip the question.
3. Avoid recent events unless you are very confident.
4. Prefer well-known, verifiable facts.
5. Double-check internally before giving the final answer.

TASK:
Generate ${numberOfQuestions} multiple-choice questions on the topic: "${topic}"
${cleanDescription ? `Additional context: ${cleanDescription}` : ''}
Difficulty level: ${difficultyLevel}

For each question:
- Provide 1 correct answer and 3 incorrect but plausible options
- Ensure only ONE option is correct
- Avoid ambiguous or tricky wording

OUTPUT FORMAT (STRICT JSON ONLY - NO OTHER TEXT):
[
  {
    "question": "string",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctAnswer": "exact option text",
    "confidence": "high / medium / low"
  }
]

SELF-VERIFICATION STEP:
Before finalizing each question:
- Ask yourself: "Am I 100% sure this is correct?"
- If not, mark confidence as "low" OR discard the question

FINAL RULE:
- Do not include explanations
- Do not include uncertain facts
- Prefer accuracy over difficulty
- Return ONLY the JSON array`;

    const message = await getGroqClient().chat.completions.create({
      model: 'llama-3.1-8b-instant',
      max_tokens: 4000,
      temperature: 0.3,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    });

    let responseText = message.choices[0].message.content;

    // Try multiple parsing strategies
    let questions = null;
    let parseError = null;

    // Strategy 1: Extract JSON array (aggressive)
    try {
      const startIndex = responseText.indexOf('[');
      const endIndex = responseText.lastIndexOf(']');

      if (startIndex !== -1 && endIndex !== -1 && startIndex < endIndex) {
        const jsonStr = responseText.substring(startIndex, endIndex + 1);
        questions = JSON.parse(jsonStr);
      }
    } catch (e) {
      parseError = e.message;
    }

    // Strategy 2: Clean and retry
    if (!questions) {
      try {
        let cleaned = responseText
          .replace(/```json\n?/g, '')
          .replace(/```\n?/g, '')
          .replace(/^[\s\S]*?\[/, '[')
          .replace(/\][\s\S]*?$/, ']')
          .trim();

        questions = JSON.parse(cleaned);
      } catch (e) {
        parseError = e.message;
      }
    }

    // Strategy 3: Extract individual objects
    if (!questions) {
      try {
        const objectMatches = responseText.match(/\{[^{}]*"question"[^{}]*\}/g);
        if (objectMatches && objectMatches.length > 0) {
          questions = [];
          for (const match of objectMatches) {
            try {
              const q = JSON.parse(match);
              if (q.question && q.options && q.correctAnswer) {
                questions.push(q);
              }
            } catch (e2) {
              continue;
            }
          }
          if (questions.length === 0) {
            questions = null;
          }
        }
      } catch (e) {
        parseError = e.message;
      }
    }

    if (!questions || !Array.isArray(questions) || questions.length === 0) {
      console.error('All parsing strategies failed:');
      console.error('Response preview:', responseText.substring(0, 300));
      console.error('Last error:', parseError);
      return res.status(500).json({
        success: false,
        message: 'Failed to parse AI response - invalid JSON format',
        error: 'The AI did not return valid JSON. Please try again with a simpler description.',
        debug: parseError,
      });
    }

    // Validate and fix questions
    const validatedQuestions = validateAndFixQuestions(questions);

    // Add metadata
    const enrichedQuestions = validatedQuestions.map((q) => ({
      question: q.question,
      options: q.options,
      correctAnswer: q.correctAnswer,
      explanation: q.explanation || '',
      difficulty: difficultyLevel,
      topic: topic,
    }));

    res.status(200).json({
      success: true,
      message: `Generated ${enrichedQuestions.length} questions successfully`,
      count: enrichedQuestions.length,
      questions: enrichedQuestions,
    });
  } catch (error) {
    console.error('AI Generation Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate questions',
      error: error.message,
    });
  }
};

export const createAIQuiz = async (req, res) => {
  try {
    const {
      title,
      description,
      topic,
      difficulty,
      numberOfQuestions,
      timeLimit,
      passingScore,
      questions,
    } = req.body;

    if (!title || !questions || questions.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Title and questions are required',
      });
    }

    // Validate questions format
    validateAndFixQuestions(questions);

    const quiz = new Quiz({
      title,
      description,
      topic,
      questions,
      createdBy: req.user.id,
      totalQuestions: questions.length,
      difficulty: difficulty || 'mixed',
      timeLimit: timeLimit || 30,
      passingScore: passingScore || 70,
      generatedByAI: true,
      tags: ['ai-generated'],
    });

    await quiz.save();

    res.status(201).json({
      success: true,
      message: 'AI Quiz created successfully',
      quiz,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to create AI quiz',
      error: error.message,
    });
  }
};
