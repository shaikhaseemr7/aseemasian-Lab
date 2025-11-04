import fetch from 'node-fetch';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Summarize a research paper using Gemini AI
 * @param {Object} paper - Paper object with title and summary
 * @returns {Promise<string>} AI-generated summary
 */
export async function summarizePaper(paper) {
  try {
    const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
    
    if (!GEMINI_API_KEY) {
      throw new Error('Missing GEMINI_API_KEY in .env file');
    }
    
    const prompt = `You are a research analyst. Analyze this research paper and provide key insights in 2-3 sentences.

Title: ${paper.title}

Abstract: ${paper.summary}

Authors: ${paper.authors.join(', ')}

Categories: ${paper.categories.join(', ')}

Provide a concise analysis focusing on:
1. Main contribution or finding
2. Potential impact or application
3. Novel approach or methodology (if applicable)

Keep it under 150 words.`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      }
    );
    
    const data = await response.json();
    const aiSummary = data?.candidates?.[0]?.content?.parts?.[0]?.text || 'Summary not available';
    
    return aiSummary.trim();
    
  } catch (error) {
    console.error(`❌ Error summarizing paper "${paper.title}":`, error.message);
    return 'Error generating summary';
  }
}

/**
 * Summarize multiple papers with rate limiting
 * @param {Array} papers - Array of paper objects
 * @param {number} delayMs - Delay between requests in milliseconds
 * @returns {Promise<Array>} Papers with AI summaries added
 */
export async function summarizeMultiplePapers(papers, delayMs = 1000) {
  console.log(`\n🤖 Generating AI summaries for ${papers.length} papers...`);
  
  const summarizedPapers = [];
  
  for (let i = 0; i < papers.length; i++) {
    const paper = papers[i];
    console.log(`\n[${i + 1}/${papers.length}] Summarizing: ${paper.title.substring(0, 60)}...`);
    
    const aiSummary = await summarizePaper(paper);
    summarizedPapers.push({
      ...paper,
      aiSummary
    });
    
    console.log(`✅ Summary generated`);
    
    // Rate limiting - wait before next request
    if (i < papers.length - 1) {
      await new Promise(resolve => setTimeout(resolve, delayMs));
    }
  }
  
  console.log(`\n✅ All summaries generated successfully`);
  return summarizedPapers;
}

/**
 * Summarize papers organized by field
 * @param {Object} papersData - Object with microbiology and ai arrays
 * @returns {Promise<Object>} Papers with AI summaries
 */
export async function summarizeAllPapers(papersData) {
  const result = {
    microbiology: [],
    ai: [],
    all: []
  };
  
  if (papersData.microbiology && papersData.microbiology.length > 0) {
    console.log('\n🔬 Summarizing Microbiology papers...');
    result.microbiology = await summarizeMultiplePapers(papersData.microbiology);
  }
  
  if (papersData.ai && papersData.ai.length > 0) {
    console.log('\n🤖 Summarizing AI papers...');
    result.ai = await summarizeMultiplePapers(papersData.ai);
  }
  
  result.all = [...result.microbiology, ...result.ai];
  
  return result;
}

// Test function
if (import.meta.url === `file://${process.argv[1]}`) {
  console.log('🧪 Testing AI Summarizer...\n');
  
  const testPaper = {
    title: 'Deep Learning Approaches for Bacterial Classification',
    summary: 'This paper presents a novel deep learning framework for automated bacterial classification using microscopy images. We demonstrate that convolutional neural networks can achieve 95% accuracy in identifying bacterial species, significantly outperforming traditional methods. Our approach combines transfer learning with custom architectures optimized for microbiological imaging.',
    authors: ['John Doe', 'Jane Smith', 'Bob Johnson'],
    categories: ['cs.AI', 'q-bio.CB']
  };
  
  summarizePaper(testPaper)
    .then(summary => {
      console.log('\n✅ Test completed successfully!');
      console.log('\nOriginal Abstract:');
      console.log(testPaper.summary);
      console.log('\nAI-Generated Insights:');
      console.log(summary);
    })
    .catch(error => {
      console.error('❌ Test failed:', error);
    });
}
