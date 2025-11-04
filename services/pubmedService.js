import fetch from 'node-fetch';
import xml2js from 'xml2js';

/**
 * Service for fetching research papers from PubMed API
 */
class PubMedService {
  constructor() {
    this.baseUrl = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils';
    this.parser = new xml2js.Parser();
  }

  /**
   * Search PubMed for papers
   * @param {string} query - Search query
   * @param {number} maxResults - Maximum number of results
   * @returns {Array} Array of paper objects
   */
  async searchPapers(query, maxResults = 10) {
    try {
      // Step 1: Search for paper IDs
      const searchUrl = `${this.baseUrl}/esearch.fcgi?db=pubmed&term=${encodeURIComponent(query)}&retmax=${maxResults}&sort=date&retmode=json`;

      const searchResponse = await fetch(searchUrl);
      const searchData = await searchResponse.json();

      const ids = searchData.esearchresult?.idlist || [];

      if (ids.length === 0) {
        return [];
      }

      // Step 2: Fetch details for each paper
      const detailsUrl = `${this.baseUrl}/efetch.fcgi?db=pubmed&id=${ids.join(',')}&retmode=xml`;

      const detailsResponse = await fetch(detailsUrl);
      const xmlData = await detailsResponse.text();
      const result = await this.parser.parseStringPromise(xmlData);

      if (!result.PubmedArticleSet?.PubmedArticle) {
        return [];
      }

      // Parse and format results
      const papers = result.PubmedArticleSet.PubmedArticle.map(article => {
        const medlineCitation = article.MedlineCitation[0];
        const articleData = medlineCitation.Article[0];
        const pmid = medlineCitation.PMID[0]._;

        return {
          id: `pubmed:${pmid}`,
          pmid: pmid,
          title: articleData.ArticleTitle[0],
          authors: articleData.AuthorList?.[0]?.Author?.map(author => {
            const lastName = author.LastName?.[0] || '';
            const foreName = author.ForeName?.[0] || '';
            return `${foreName} ${lastName}`.trim();
          }) || [],
          summary: articleData.Abstract?.[0]?.AbstractText?.[0] || 'No abstract available',
          published: this.parseDate(articleData.ArticleDate || medlineCitation.DateCompleted),
          journal: articleData.Journal?.[0]?.Title?.[0] || 'Unknown',
          link: `https://pubmed.ncbi.nlm.nih.gov/${pmid}/`,
          categories: medlineCitation.MeshHeadingList?.[0]?.MeshHeading?.map(
            mesh => mesh.DescriptorName[0]._
          ) || []
        };
      });

      return papers;
    } catch (error) {
      console.error('Error fetching from PubMed:', error.message);
      throw error;
    }
  }

  /**
   * Parse date from PubMed format
   */
  parseDate(dateArray) {
    if (!dateArray || dateArray.length === 0) {
      return new Date().toISOString();
    }

    const date = dateArray[0];
    const year = date.Year?.[0] || new Date().getFullYear();
    const month = date.Month?.[0] || '01';
    const day = date.Day?.[0] || '01';

    return new Date(`${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`).toISOString();
  }

  /**
   * Get microbiology-related papers
   */
  async getMicrobiologyPapers(maxResults = 10) {
    const query = '(microbiology[MeSH Terms] OR bacteria[Title/Abstract] OR microbiome[Title/Abstract] OR microorganism[Title/Abstract]) AND ("last 7 days"[PDat])';
    return this.searchPapers(query, maxResults);
  }

  /**
   * Get AI/ML papers in biomedical research
   */
  async getAIPapers(maxResults = 10) {
    const query = '(artificial intelligence[Title/Abstract] OR machine learning[Title/Abstract] OR deep learning[Title/Abstract] OR neural network[Title/Abstract]) AND ("last 7 days"[PDat])';
    return this.searchPapers(query, maxResults);
  }
}

export default new PubMedService();
