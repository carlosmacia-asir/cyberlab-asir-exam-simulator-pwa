/**
 * CyberLab ASIR - Demo Question Bank Compiler
 * Reads scripts/concepts.json and compiles data/preguntas.json.
 *
 * Usage: node scripts/generate_demo_questions.js
 */

const fs = require("fs");
const path = require("path");

const conceptsPath = path.join(__dirname, "concepts.json");
const CONCEPTS = JSON.parse(fs.readFileSync(conceptsPath, "utf8"));

function shuffleArray(arr, seedOffset) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = (i * 7 + seedOffset) % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildDatabase() {
  const db = {};
  for (const [area, items] of Object.entries(CONCEPTS)) {
    db[area] = [];
    for (let testId = 1; testId <= 4; testId++) {
      const ordered = testId === 1 ? items : shuffleArray(items, testId * 3);
      db[area].push({
        testId,
        questions: ordered.map((item, idx) => ({
          id: idx + 1,
          question: item.q,
          question_en: item.q_en,
          options: { A: item.a, B: item.b, C: item.c, D: item.d },
          options_en: { A: item.a_en, B: item.b_en, C: item.c_en, D: item.d_en },
          correct: item.correct,
          explanation: item.exp,
          explanation_en: item.exp_en
        }))
      });
    }
  }
  return db;
}

const outPath = path.join(__dirname, "..", "data", "preguntas.json");
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(buildDatabase(), null, 2), "utf8");
console.log("Generated demo question bank at:", outPath);
