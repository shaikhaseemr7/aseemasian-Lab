import axios from 'axios';
import { parseString } from 'xml2js';
import { promisify } from 'util';

const parseXML = promisify(parseString);

/**
 * Fetches latest research papers from arXiv API
 * @param {string} category - arXiv category (e.g., 'q-bio' for microbiology, 'cs.AI' for AI)
 * @param {number} maxResults - Maximum number of papers to fetch
 * @returns {Promise<Array>} Array of paper objects
 */
export async function fetchArxivPapers(category, maxResults = 10) {
  try {
    const baseUrl = 'http://export.arxiv.org/api/query';
    const searchQuery = `cat:${category}`;
    const sortBy = 'submittedDate';
    const sortOrder = 'descending';
    
    const url = `${baseUrl}?search_query=${encodeURIComponent(searchQuery)}&sortBy=${sortBy}&sortOrder=${sortOrder}&max_results=${maxResults}`;
    
    console.log(`📡 Fetching papers from arXiv category: ${category}...`);
    const response = await axios.get(url);
    
    const result = await parseXML(response.data);
    const entries = result.feed.entry || [];
    
    const papers = entries.map(entry => ({
      id: entry.id[0].split('/abs/')[1],
      title: entry.title[0].trim().replace(/\s+/g, ' '),
      summary: entry.summary[0].trim().replace(/\s+/g, ' '),
      authors: entry.author.map(a => a.name[0]),
      published: entry.published[0],
      updated: entry.updated[0],
      link: entry.id[0],
      categories: entry.category ? entry.category.map(c => c.$.term) : [],
      pdfLink: entry.link.find(l => l.$.title === 'pdf')?.$.href || null
    }));
    
    console.log(`✅ Fetched ${papers.length} papers from ${category}`);
    return papers;
    
  } catch (error) {
    console.error(`❌ Error fetching arXiv papers for ${category}:`, error.message);
    return [];
  }
}

/**
 * Fetches papers from multiple categories
 * @param {Array<string>} categories - Array of arXiv categories
 * @param {number} papersPerCategory - Number of papers per category
 * @returns {Promise<Array>} Combined array of papers
 */
export async function fetchMultipleCategoryPapers(categories, papersPerCategory = 5) {
  const allPapers = [];
  
  for (const category of categories) {
    const papers = await fetchArxivPapers(category, papersPerCategory);
    allPapers.push(...papers);
  }
  
  return allPapers;
}

/**
 * Fetches microbiology and AI papers
 * @returns {Promise<Object>} Object with microbiology and AI papers
 */
export async function fetchResearchPapers() {
  console.log('🔬 Starting research paper collection...\n');
  
  // arXiv categories:
  // q-bio.* - Quantitative Biology (includes microbiology)
  // cs.AI - Artificial Intelligence
  // cs.LG - Machine Learning
  // cs.CL - Computation and Language (NLP)
  
  const microbiologyCategories = ['q-bio.CB', 'q-bio.MN', 'q-bio.BM']; // Cell Behavior, Molecular Networks, Biomolecules
  const aiCategories = ['cs.AI', 'cs.LG', 'cs.CL'];
  
  const [microbiologyPapers, aiPapers] = await Promise.all([
    fetchMultipleCategoryPapers(microbiologyCategories, 3),
    fetchMultipleCategoryPapers(aiCategories, 3)
  ]);
  
  console.log(`\n📊 Total papers collected:`);
  console.log(`   Microbiology: ${microbiologyPapers.length}`);
  console.log(`   AI: ${aiPapers.length}`);
  console.log(`   Total: ${microbiologyPapers.length + aiPapers.length}\n`);
  
  return {
    microbiology: microbiologyPapers,
    ai: aiPapers,
    all: [...microbiologyPapers, ...aiPapers]
  };
}

// Test function - run this file directly to test
if (import.meta.url === `file://${process.argv[1]}`) {
  console.log('🧪 Testing arXiv Collector...\n');
  
  fetchResearchPapers()
    .then(papers => {
      console.log('\n✅ Test completed successfully!');
      console.log('\nSample paper:');
      if (papers.all.length > 0) {
        const sample = papers.all[0];
        console.log(`Title: ${sample.title}`);
        console.log(`Authors: ${sample.authors.join(', ')}`);
        console.log(`Published: ${sample.published}`);
        console.log(`Link: ${sample.link}`);
        console.log(`Summary: ${sample.summary.substring(0, 200)}...`);
      }
    })
    .catch(error => {
      console.error('❌ Test failed:', error);
    });
}
