// Aseemasian Search Lab Backend
import express from "express";
import fetch from "node-fetch";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static("public"));

const PORT = process.env.PORT || 5000;
const GOOGLE_SEARCH_API = "https://www.googleapis.com/customsearch/v1";
const GOOGLE_API_KEY = process.env.GOOGLE_API_KEY || "YOUR_GOOGLE_API_KEY";
const SEARCH_ENGINE_ID = process.env.SEARCH_ENGINE_ID || "YOUR_SEARCH_ENGINE_ID";
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "YOUR_GEMINI_API_KEY";

// --- Fetch real web results ---
async function fetchSearchResults(query) {
  const url = `${GOOGLE_SEARCH_API}?key=${GOOGLE_API_KEY}&cx=${SEARCH_ENGINE_ID}&q=${encodeURIComponent(query)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to fetch search results");
  const data = await res.json();
  return data.items?.slice(0, 5) || [];
}

// --- Summarize using Gemini ---
async function summarizeWithGemini(query, results) {
  const contextText = results
    .map(r => `Title: ${r.title}\nSnippet: ${r.snippet}\nLink: ${r.link}`)
    .join("\n\n");

  const prompt = `Summarize the following search results for: "${query}"\n\n${contextText}\n\nGive a clear, factual summary.`;

  const res = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=" + GEMINI_API_KEY, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }]
    })
  });

  const data = await res.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text || "No summary available.";
}

app.post("/search", async (req, res) => {
  try {
    const { query } = req.body;
    const results = await fetchSearchResults(query);
    const summary = await summarizeWithGemini(query, results);
    res.json({ summary, results });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => console.log(`Aseemasian Search Lab running on port ${PORT}`));
