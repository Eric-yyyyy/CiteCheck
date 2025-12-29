// server.js
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

app.post("/api/check-citation", async (req, res) => {
  const { sentence } = req.body || {};
  if (!sentence || !sentence.trim()) {
    return res.status(400).json({ error: "missing sentence" });
  }

  try {
    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `
You decide whether a sentence in an academic paper requires a citation.
Answer with ONLY "YES" or "NO".

Rules (simplified):
- YES: empirical claim, statistics, comparison, prior work, methods taken from others, or anything that normally needs evidence.
- NO: purely personal opinion, obvious general knowledge, describing your own experiment steps/results, or connective / meta sentences.
        `.trim(),
        },
        {
          role: "user",
          content: `Sentence: "${sentence}"`,
        },
      ],
      temperature: 0,
      max_tokens: 3,
    });

    const raw = completion.choices[0]?.message?.content?.trim().toUpperCase() || "";
    const needsCitation = raw.startsWith("Y"); // YES/NO

    res.json({ needsCitation, raw });
  } catch (err) {
    console.error("GPT error:", err);
    res.status(500).json({ error: "gpt_failed" });
  }
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Citation checker API listening on http://localhost:${PORT}`);
});
