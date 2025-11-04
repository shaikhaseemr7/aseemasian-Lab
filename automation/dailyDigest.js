import dotenv from "dotenv";
import fetch from "node-fetch";
import { parseStringPromise } from "xml2js";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { Client as NotionClient } from "@notionhq/client";
import { google } from "googleapis";

dotenv.config();

const RUN_DATE = new Date();
const ISO_DATE = RUN_DATE.toISOString();

const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-1.5-flash";
const MICROBIOLOGY_QUERY = process.env.MICROBIOLOGY_QUERY || "MICROBIOLOGY";
const AI_QUERY = process.env.AI_QUERY || "cat:cs.AI+OR+cat:cs.LG+OR+cat:cs.CL";
const RESULTS_PER_TOPIC = Number(process.env.RESULTS_PER_TOPIC || 5);

const hasGemini = Boolean(process.env.GEMINI_API_KEY);
const hasNotion = Boolean(process.env.NOTION_TOKEN && process.env.NOTION_DATABASE_ID);
const hasSheets = Boolean(
  process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL &&
  process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY &&
  process.env.GOOGLE_SHEET_ID
);

const genAI = hasGemini ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY) : null;
const notionClient = hasNotion ? new NotionClient({ auth: process.env.NOTION_TOKEN }) : null;

async function fetchMicrobiologyPapers() {
  const baseUrl = "https://www.ebi.ac.uk/europepmc/webservices/rest/search";
  const params = new URLSearchParams({
    query: MICROBIOLOGY_QUERY,
    sort_date: "y",
    format: "json",
    pageSize: String(RESULTS_PER_TOPIC)
  });

  const url = `${baseUrl}?${params.toString()}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Europe PMC request failed: ${res.status}`);
  }

  const data = await res.json();
  const results = data.resultList?.result || [];

  return results.map(item => {
    const doi = item.doi ? `https://doi.org/${item.doi}` : null;
    const pmid = item.pmid ? `https://pubmed.ncbi.nlm.nih.gov/${item.pmid}/` : null;
    const url = doi || item.fullTextUrlList?.fullTextUrl?.[0]?.url || pmid || item.journalUrl || null;

    return {
      id: item.id || item.pmid || item.doi || `${item.title}-${item.firstPublicationDate}`,
      title: item.title?.trim() || "Untitled",
      authors: item.authorString || "",
      abstract: item.abstractText || "",
      url,
      published: item.firstPublicationDate || item.pubYear || null,
      source: "Europe PMC",
      category: "Microbiology"
    };
  });
}

async function fetchAIPapers() {
  const baseUrl = "http://export.arxiv.org/api/query";
  const params = new URLSearchParams({
    search_query: AI_QUERY,
    sortBy: "submittedDate",
    sortOrder: "descending",
    max_results: String(RESULTS_PER_TOPIC)
  });

  const url = `${baseUrl}?${params.toString()}`;
  const res = await fetch(url, { headers: { "User-Agent": "DailyDigestScript/1.0" } });
  if (!res.ok) {
    throw new Error(`arXiv request failed: ${res.status}`);
  }

  const raw = await res.text();
  const parsed = await parseStringPromise(raw, { explicitArray: true, trim: true });
  const entries = parsed.feed?.entry || [];

  return entries.map(entry => {
    const authors = (entry.author || []).map(a => a.name?.[0]).filter(Boolean).join(", ");
    const link = entry.link?.find(l => l.$?.type === "text/html")?.$.href || entry.id?.[0];

    return {
      id: entry.id?.[0],
      title: entry.title?.[0]?.replace(/\s+/g, " ").trim() || "Untitled",
      authors,
      abstract: entry.summary?.[0]?.replace(/\s+/g, " ").trim() || "",
      url: link,
      published: entry.published?.[0] || null,
      source: "arXiv",
      category: "Artificial Intelligence"
    };
  });
}

async function summarizePaper(paper) {
  const baseSummary = paper.abstract || "No abstract available.";
  if (!hasGemini) {
    return baseSummary;
  }

  const model = genAI.getGenerativeModel({ model: GEMINI_MODEL });
  const prompt = `You are a research analyst creating daily digests. Summarize the paper below in 3 bullet points focusing on findings, methods, and implications. Each bullet should be max 25 words.\n\nTitle: ${paper.title}\nAuthors: ${paper.authors || "Unknown"}\nPublished: ${paper.published || "Unknown"}\nSource: ${paper.source}\nLink: ${paper.url || "Unknown"}\nAbstract: ${paper.abstract || "No abstract provided."}`;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    return text?.trim() || baseSummary;
  } catch (error) {
    console.error(`Gemini summarization failed for ${paper.title}:`, error.message);
    return baseSummary;
  }
}

async function summarizePapers(papers) {
  const withSummaries = [];
  for (const paper of papers) {
    const summary = await summarizePaper(paper);
    withSummaries.push({ ...paper, summary });
    await delay(200);
  }
  return withSummaries;
}

async function saveToNotion(records) {
  if (!hasNotion) return;

  const databaseId = process.env.NOTION_DATABASE_ID;
  for (const record of records) {
    try {
      await notionClient.pages.create({
        parent: { database_id: databaseId },
        properties: {
          Name: {
            title: [
              {
                text: { content: record.title.slice(0, 2000) }
              }
            ]
          },
          Category: record.category
            ? { select: { name: record.category.slice(0, 100) } }
            : undefined,
          Summary: record.summary
            ? {
                rich_text: [
                  {
                    text: { content: record.summary.slice(0, 2000) }
                  }
                ]
              }
            : undefined,
          URL: record.url ? { url: record.url } : undefined,
          Published: record.published
            ? { date: { start: new Date(record.published).toISOString() } }
            : undefined,
          Source: record.source
            ? {
                rich_text: [
                  {
                    text: { content: record.source }
                  }
                ]
              }
            : undefined,
          Authors: record.authors
            ? {
                rich_text: [
                  {
                    text: { content: record.authors.slice(0, 2000) }
                  }
                ]
              }
            : undefined
        }
      });
    } catch (error) {
      console.error(`Failed to create Notion page for ${record.title}:`, error.message);
    }
  }
}

async function saveToGoogleSheets(records) {
  if (!hasSheets) return;

  const scopes = ["https://www.googleapis.com/auth/spreadsheets"]; 
  const privateKey = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY.replace(/\\n/g, "\n");

  const jwt = new google.auth.JWT(
    process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    null,
    privateKey,
    scopes
  );

  const sheets = google.sheets({ version: "v4", auth: jwt });
  const rows = records.map(record => [
    ISO_DATE,
    record.category,
    record.title,
    record.summary,
    record.url,
    record.authors,
    record.source,
    record.published
  ]);

  try {
    await sheets.spreadsheets.values.append({
      spreadsheetId: process.env.GOOGLE_SHEET_ID,
      range: process.env.GOOGLE_SHEET_RANGE || "DailyDigest!A:G",
      valueInputOption: "USER_ENTERED",
      resource: { values: rows }
    });
  } catch (error) {
    console.error("Failed to append rows to Google Sheets:", error.message);
  }
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function run() {
  console.log(`\n🔎 Running daily digest for ${ISO_DATE}`);

  if (!hasNotion && !hasSheets) {
    console.warn("No Notion or Google Sheets credentials detected. Summaries will be printed to console.");
  }

  try {
    const [microbiologyRaw, aiRaw] = await Promise.all([
      fetchMicrobiologyPapers(),
      fetchAIPapers()
    ]);

    console.log(`Fetched ${microbiologyRaw.length} microbiology papers and ${aiRaw.length} AI papers.`);

    const microbiologySummaries = await summarizePapers(microbiologyRaw);
    const aiSummaries = await summarizePapers(aiRaw);

    const allSummaries = [...microbiologySummaries, ...aiSummaries];

    if (hasNotion) {
      await saveToNotion(allSummaries);
      console.log(`📘 Saved ${allSummaries.length} entries to Notion.`);
    }

    if (hasSheets) {
      await saveToGoogleSheets(allSummaries);
      console.log(`📊 Appended ${allSummaries.length} rows to Google Sheets.`);
    }

    if (!hasNotion && !hasSheets) {
      for (const record of allSummaries) {
        console.log(`\n[${record.category}] ${record.title}`);
        if (record.url) console.log(record.url);
        console.log(record.summary);
      }
    }

    console.log("✅ Daily digest complete.");
  } catch (error) {
    console.error("Daily digest failed:", error);
    process.exitCode = 1;
  }
}

run();
