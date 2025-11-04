import fetch from 'node-fetch';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Service for summarizing research papers using Gemini API
 */
class SummarizationService {
  constructor() {
    this.apiKey = process.env.GEMINI_API_KEY;
    this.baseUrl = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent';
  }

  /**
   * Summarize a single research paper
   * @param {Object} paper - Paper object with title, authors, and summary/abstract
   * @returns {Object} Paper with added insights
   */
  async summarizePaper(paper) {
    try {
      const prompt = `Analyze this research paper and provide a concise summary with key insights:

Title: ${paper.title}
Authors: ${paper.authors.join(', ')}
Abstract: ${paper.summary}

Please provide:
1. A 2-3 sentence summary of the main findings
2. Key methodology or approach used
3. Potential impact or significance (1 sentence)
4. Relevant keywords (3-5 words)

Format your response as JSON with keys: summary, methodology, impact, keywords`;

      const response = await fetch(`${this.baseUrl}?key=${this.apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      });

      const data = await response.json();
      const responseText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';

      // Try to parse JSON response
      let insights = {};
      try {
        // Extract JSON from markdown code blocks if present
        const jsonMatch = responseText.match(/```json\s*([\s\S]*?)\s*```/) ||
                         responseText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          insights = JSON.parse(jsonMatch[1] || jsonMatch[0]);
        } else {
          insights = {
            summary: responseText,
            methodology: 'See abstract',
            impact: 'See abstract',
            keywords: []
          };
        }
      } catch (parseError) {
        insights = {
          summary: responseText,
          methodology: 'See abstract',
          impact: 'See abstract',
          keywords: []
        };
      }

      return {
        ...paper,
        aiSummary: insights.summary || responseText,
        methodology: insights.methodology || 'See abstract',
        impact: insights.impact || 'See abstract',
        keywords: Array.isArray(insights.keywords) ? insights.keywords : []
      };
    } catch (error) {
      console.error('Error summarizing paper:', error.message);
      return {
        ...paper,
        aiSummary: 'Summary not available',
        methodology: 'See abstract',
        impact: 'See abstract',
        keywords: []
      };
    }
  }

  /**
   * Summarize multiple papers with rate limiting
   * @param {Array} papers - Array of paper objects
   * @param {number} delayMs - Delay between requests in milliseconds
   * @returns {Array} Papers with added insights
   */
  async summarizePapers(papers, delayMs = 1000) {
    const summarizedPapers = [];

    for (let i = 0; i < papers.length; i++) {
      console.log(`Summarizing paper ${i + 1}/${papers.length}: ${papers[i].title.substring(0, 50)}...`);

      const summarized = await this.summarizePaper(papers[i]);
      summarizedPapers.push(summarized);

      // Add delay to avoid rate limiting (except for last item)
      if (i < papers.length - 1) {
        await new Promise(resolve => setTimeout(resolve, delayMs));
      }
    }

    return summarizedPapers;
  }

  /**
   * Generate a daily digest summary of all papers
   * @param {Array} papers - Array of summarized papers
   * @returns {string} Daily digest summary
   */
  async generateDailyDigest(papers) {
    try {
      const paperList = papers.map((p, i) =>
        `${i + 1}. ${p.title}\n   Key Finding: ${p.aiSummary}`
      ).join('\n\n');

      const prompt = `Create a brief daily digest (3-4 sentences) of these research papers, highlighting the most significant trends and findings:

${paperList}

Focus on:
- Major themes or trends across papers
- Most impactful findings
- Connections between different research areas`;

      const response = await fetch(`${this.baseUrl}?key=${this.apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      });

      const data = await response.json();
      return data?.candidates?.[0]?.content?.parts?.[0]?.text || 'Daily digest not available';
    } catch (error) {
      console.error('Error generating daily digest:', error.message);
      return 'Daily digest not available';
    }
  }
}

export default new SummarizationService();
