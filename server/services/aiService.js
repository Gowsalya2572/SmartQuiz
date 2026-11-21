const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// ─── Chunk large content ──────────────────────────────────────
const chunkContent = (text, maxChars = 15000) => {
  if (text.length <= maxChars) return [text];
  const chunks = [];
  let start = 0;
  while (start < text.length) {
    let end = Math.min(start + maxChars, text.length);
    // Try to break at paragraph boundary
    const breakPoint = text.lastIndexOf('\n', end);
    if (breakPoint > start + maxChars * 0.5) end = breakPoint;
    chunks.push(text.slice(start, end).trim());
    start = end;
  }
  return chunks;
};

// ─── Validate AI response structure ──────────────────────────
const validateQuestions = (questions, expected) => {
  if (!Array.isArray(questions)) throw new Error('AI returned invalid format');

  const valid = [];
  const seen  = new Set();

  for (const q of questions) {
    if (
      typeof q.question !== 'string' ||
      !Array.isArray(q.options) ||
      q.options.length !== 4 ||
      typeof q.correctAnswer !== 'string' ||
      typeof q.explanation !== 'string'
    ) continue;

    if (!q.options.includes(q.correctAnswer)) continue;

    const key = q.question.toLowerCase().trim();
    if (seen.has(key)) continue;
    seen.add(key);

    valid.push({
      question:      q.question.trim(),
      options:       q.options.map((o) => o.trim()),
      correctAnswer: q.correctAnswer.trim(),
      explanation:   q.explanation.trim(),
    });

    if (valid.length >= expected) break;
  }

  return valid;
};

// ─── Build prompt ─────────────────────────────────────────────
const buildPrompt = (content, settings, count) => `
You are an expert quiz generator. Generate exactly ${count} multiple-choice questions (MCQs) based ONLY on the content below.

CONTENT:
"""
${content}
"""

QUIZ SETTINGS:
- Subject: ${settings.subject}
- Difficulty: ${settings.difficulty}
- Language: ${settings.language === 'Tamil' ? 'Tamil' : settings.language === 'Both' ? 'English and Tamil (write each question in both languages)' : 'English'}

RULES:
1. Generate EXACTLY ${count} unique questions.
2. Each question must have EXACTLY 4 answer options.
3. The correctAnswer must be an exact copy of one of the options.
4. Write clear explanations based on the content.
5. Do NOT invent facts not in the content.
6. Avoid duplicate or trivially similar questions.
7. Difficulty:
   - Easy: factual, direct recall
   - Medium: comprehension and application
   - Hard: analysis, inference, edge cases

Return ONLY a valid JSON array with this exact structure (no markdown, no extra text):
[
  {
    "question": "...",
    "options": ["A. ...", "B. ...", "C. ...", "D. ..."],
    "correctAnswer": "A. ...",
    "explanation": "..."
  }
]
`;

// ─── Main generation function ─────────────────────────────────
const generateQuestions = async (content, settings) => {
  const { questionCount } = settings;
  const model = genAI.getGenerativeModel({ model: 'gemini-3.6-flash' });

  const chunks      = chunkContent(content);
  const perChunk    = Math.ceil(questionCount / chunks.length);
  const allQuestions = [];

  for (let i = 0; i < chunks.length && allQuestions.length < questionCount; i++) {
    const remaining = questionCount - allQuestions.length;
    const need      = Math.min(perChunk, remaining);

    const prompt = buildPrompt(chunks[i], settings, need);

    const result   = await model.generateContent(prompt);
    const rawText  = result.response.text().trim();

    // Strip markdown code fences if present
    const jsonText = rawText
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();

    let parsed;
    try {
      parsed = JSON.parse(jsonText);
    } catch {
      // Try to extract JSON array from response
      const match = jsonText.match(/\[[\s\S]*\]/);
      if (match) {
        try {
          parsed = JSON.parse(match[0]);
        } catch {
          continue; // skip this chunk on parse failure
        }
      } else {
        continue;
      }
    }

    const validated = validateQuestions(parsed, need);
    allQuestions.push(...validated);
  }

  if (allQuestions.length === 0) {
    throw new Error('AI could not generate valid questions from the provided content. Please try with more detailed content.');
  }

  return allQuestions.slice(0, questionCount);
};

module.exports = { generateQuestions };
