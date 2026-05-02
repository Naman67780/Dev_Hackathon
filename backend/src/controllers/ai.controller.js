import { generateContent } from '../services/gemini.service.js';

// Helper to clean JSON from Gemini
const cleanJSON = (text) => {
  try {
    const cleaned = text.replace(/```json|```/g, '').trim();
    return JSON.parse(cleaned);
  } catch (err) {
    console.error("JSON Parse Error:", err, "Original Text:", text);
    throw new Error("Failed to parse AI response as JSON");
  }
};

export async function summarize(req, res) {
  try {
    const { subject, topic, notes, difficulty } = req.body;
    const prompt = `You are an expert academic tutor. Provide a comprehensive study summary for the following:
    Subject: ${subject}
    Topic: ${topic}
    Difficulty: ${difficulty}
    Notes: ${notes}

    Return ONLY valid JSON in this exact format:
    {
      "explanation": "A simple, clear explanation of the core concept",
      "keyPoints": ["Point 1", "Point 2", "Point 3"],
      "formulas": ["Important formula or definition with context", "Another one"],
      "example": "A real-life practical example to illustrate the concept",
      "examNotes": ["Critical tip for exams", "Highly weighted sub-topic"],
      "commonMistakes": ["Mistake 1 to avoid", "Mistake 2"]
    }`;

    const result = await generateContent(prompt);
    const data = cleanJSON(result);
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
}

export async function generateQuiz(req, res) {
  try {
    const { subject, topic, notes, difficulty } = req.body;
    const prompt = `You are an expert examiner. Generate exactly 10 multiple choice questions (MCQs) for:
    Subject: ${subject}
    Topic: ${topic}
    Difficulty: ${difficulty}
    Notes: ${notes}

    Return ONLY valid JSON in this exact format:
    {
      "questions": [
        {
          "id": 1,
          "question": "The question text",
          "options": ["A) Option 1", "B) Option 2", "C) Option 3", "D) Option 4"],
          "correct": "A) Option 1",
          "explanation": "Why this is correct",
          "relatedTopic": "Sub-topic name"
        }
      ]
    }`;

    const result = await generateContent(prompt);
    const data = cleanJSON(result);
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
}

export async function generateFlashcards(req, res) {
  try {
    const { subject, topic, notes } = req.body;
    const prompt = `Generate exactly 15 high-quality study flashcards for:
    Subject: ${subject}
    Topic: ${topic}
    Notes: ${notes}

    Return ONLY valid JSON in this exact format:
    {
      "flashcards": [
        {
          "id": 1,
          "question": "Question or term",
          "answer": "Concise answer or definition"
        }
      ]
    }`;

    const result = await generateContent(prompt);
    const data = cleanJSON(result);
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
}

export async function generateStudyPlan(req, res) {
  try {
    const { subject, topic, examDate, weakTopics } = req.body;
    const prompt = `Create a highly structured day-wise study plan until ${examDate} for:
    Subject: ${subject}
    Topic: ${topic}
    Known Weak Topics: ${weakTopics?.join(', ') || 'None specified'}

    Return ONLY valid JSON in this exact format:
    {
      "plan": [
        {
          "day": 1,
          "date": "YYYY-MM-DD",
          "topics": ["Specific sub-topic 1", "sub-topic 2"],
          "estimatedTime": "2.5 hours",
          "practiceTask": "A specific exercise or problem set to solve",
          "revisionTask": "Specific concepts to review from earlier",
          "quizTask": "A self-assessment goal",
          "priority": "High"
        }
      ]
    }`;

    const result = await generateContent(prompt);
    const data = cleanJSON(result);
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
}

export async function analyzeWeakness(req, res) {
  try {
    const { quizQuestions, quizAnswers } = req.body;
    const prompt = `Analyze these quiz results to find knowledge gaps and provide a detailed study strategy:
    Questions: ${JSON.stringify(quizQuestions)}
    Student Answers: ${JSON.stringify(quizAnswers)}

    Return ONLY valid JSON in this exact format:
    {
      "weakTopics": [
        {
          "topic": "Specific Topic Name",
          "mistakes": 2,
          "priority": "High",
          "whatToRevise": "Concepts or definitions to re-read",
          "practicePlan": "Specific exercises or types of problems to solve"
        }
      ],
      "overallScore": "8/10",
      "aiTips": ["Tip for overall improvement", "Strategy for next time"],
      "summary": "Professional academic summary of performance"
    }`;

    const result = await generateContent(prompt);
    const data = cleanJSON(result);
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
}
