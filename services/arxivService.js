import fetch from 'node-fetch';
import xml2js from 'xml2js';

/**
 * Service for fetching research papers from arXiv API
 */
class ArxivService {
  constructor() {
    this.baseUrl = 'http://export.arxiv.org/api/query';
    this.parser = new xml2js.Parser();
  }

  /**
   * Search arXiv for papers based on category and keywords
   * @param {string} category - arXiv category (e.g., 'cs.AI', 'q-bio.OT')
   * @param {string} keywords - Additional search keywords
   * @param {number} maxResults - Maximum number of results to return
   * @returns {Array} Array of paper objects
   */
  async searchPapers(category, keywords = '', maxResults = 10) {
    try {
      // Build search query
      let searchQuery = `cat:${category}`;
      if (keywords) {
        searchQuery += `+AND+all:${encodeURIComponent(keywords)}`;
      }

      // Sort by submission date (most recent first)
      const url = `${this.baseUrl}?search_query=${searchQuery}&start=0&max_results=${maxResults}&sortBy=submittedDate&sortOrder=descending`;

      const response = await fetch(url);
      const xmlData = await response.text();
      const result = await this.parser.parseStringPromise(xmlData);

      if (!result.feed.entry) {
        return [];
      }

      // Parse and format results
      const papers = result.feed.entry.map(entry => ({
        id: entry.id[0],
        title: entry.title[0].trim().replace(/\s+/g, ' '),
        authors: entry.author ? entry.author.map(a => a.name[0]) : [],
        summary: entry.summary[0].trim().replace(/\s+/g, ' '),
        published: entry.published[0],
        updated: entry.updated[0],
        link: entry.id[0],
        categories: entry.category ? entry.category.map(c => c.$.term) : [],
        pdfLink: entry.link ? entry.link.find(l => l.$.type === 'application/pdf')?.$.href : null
      }));

      return papers;
    } catch (error) {
      console.error('Error fetching from arXiv:', error.message);
      throw error;
    }
  }

  /**
   * Get AI-related papers
   */
  async getAIPapers(maxResults = 10) {
    const categories = ['cs.AI', 'cs.LG', 'cs.CL', 'cs.CV', 'cs.NE'];
    const papers = [];

    for (const category of categories) {
      const results = await this.searchPapers(category, '', Math.ceil(maxResults / categories.length));
      papers.push(...results);
    }

    // Sort by date and limit
    return papers
      .sort((a, b) => new Date(b.published) - new Date(a.published))
      .slice(0, maxResults);
  }

  /**
   * Get microbiology-related papers
   */
  async getMicrobiologyPapers(maxResults = 10) {
    // q-bio.OT = Other Quantitative Biology
    // q-bio.CB = Cell Behavior
    // q-bio.BM = Biomolecules
    const categories = ['q-bio.OT', 'q-bio.CB', 'q-bio.BM'];
    const keywords = 'microbiology OR bacteria OR microorganism OR microbiome';
    const papers = [];

    for (const category of categories) {
      const results = await this.searchPapers(category, keywords, Math.ceil(maxResults / categories.length));
      papers.push(...results);
    }

    // Sort by date and limit
    return papers
      .sort((a, b) => new Date(b.published) - new Date(a.published))
      .slice(0, maxResults);
  }
}

export default new ArxivService();
