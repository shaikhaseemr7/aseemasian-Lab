import arxivService from '../services/arxivService.js';
import pubmedService from '../services/pubmedService.js';
import summarizationService from '../services/summarizationService.js';
import googleSheetsService from '../services/googleSheetsService.js';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Main workflow for collecting and summarizing research papers
 */
class ResearchPaperWorkflow {
  constructor() {
    this.config = {
      maxPapersPerSource: parseInt(process.env.MAX_PAPERS_PER_SOURCE) || 5,
      enableGoogleSheets: process.env.ENABLE_GOOGLE_SHEETS === 'true',
      collectAI: process.env.COLLECT_AI_PAPERS !== 'false', // default true
      collectMicrobiology: process.env.COLLECT_MICROBIOLOGY_PAPERS !== 'false' // default true
    };
  }

  /**
   * Collect papers from all sources
   */
  async collectPapers() {
    console.log('🔬 Starting paper collection...\n');

    const allPapers = [];

    try {
      // Collect AI papers
      if (this.config.collectAI) {
        console.log('📚 Collecting AI papers from arXiv...');
        const aiPapersArxiv = await arxivService.getAIPapers(this.config.maxPapersPerSource);
        console.log(`✓ Found ${aiPapersArxiv.length} AI papers from arXiv\n`);
        allPapers.push(...aiPapersArxiv);

        console.log('📚 Collecting AI papers from PubMed...');
        const aiPapersPubmed = await pubmedService.getAIPapers(this.config.maxPapersPerSource);
        console.log(`✓ Found ${aiPapersPubmed.length} AI papers from PubMed\n`);
        allPapers.push(...aiPapersPubmed);
      }

      // Collect Microbiology papers
      if (this.config.collectMicrobiology) {
        console.log('📚 Collecting Microbiology papers from arXiv...');
        const microPapersArxiv = await arxivService.getMicrobiologyPapers(this.config.maxPapersPerSource);
        console.log(`✓ Found ${microPapersArxiv.length} Microbiology papers from arXiv\n`);
        allPapers.push(...microPapersArxiv);

        console.log('📚 Collecting Microbiology papers from PubMed...');
        const microPapersPubmed = await pubmedService.getMicrobiologyPapers(this.config.maxPapersPerSource);
        console.log(`✓ Found ${microPapersPubmed.length} Microbiology papers from PubMed\n`);
        allPapers.push(...microPapersPubmed);
      }

      console.log(`\n📊 Total papers collected: ${allPapers.length}\n`);
      return allPapers;

    } catch (error) {
      console.error('❌ Error collecting papers:', error.message);
      throw error;
    }
  }

  /**
   * Summarize papers using AI
   */
  async summarizePapers(papers) {
    console.log('🤖 Starting AI summarization...\n');

    try {
      const summarizedPapers = await summarizationService.summarizePapers(papers);
      console.log(`\n✓ Summarized ${summarizedPapers.length} papers\n`);
      return summarizedPapers;
    } catch (error) {
      console.error('❌ Error summarizing papers:', error.message);
      throw error;
    }
  }

  /**
   * Save papers to Google Sheets
   */
  async savePapers(papers) {
    if (!this.config.enableGoogleSheets) {
      console.log('ℹ️  Google Sheets integration disabled\n');
      return;
    }

    console.log('📊 Saving to Google Sheets...\n');

    try {
      // Initialize Google Sheets
      const initialized = await googleSheetsService.initialize();
      if (!initialized) {
        console.log('⚠️  Google Sheets not configured. Skipping save.\n');
        return;
      }

      // Setup sheet
      await googleSheetsService.setupSheet();

      // Add papers
      await googleSheetsService.addPapers(papers);

      // Generate and save daily digest
      const digest = await summarizationService.generateDailyDigest(papers);
      await googleSheetsService.addDailyDigest(digest, papers.length);

      console.log('✓ Papers saved to Google Sheets successfully\n');
    } catch (error) {
      console.error('❌ Error saving to Google Sheets:', error.message);
      throw error;
    }
  }

  /**
   * Save papers to JSON file (backup/alternative storage)
   */
  async saveToJSON(papers) {
    console.log('💾 Saving to JSON file...\n');

    try {
      const fs = await import('fs');
      const path = await import('path');

      const outputDir = path.join(process.cwd(), 'output');

      // Create output directory if it doesn't exist
      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
      }

      const timestamp = new Date().toISOString().split('T')[0];
      const filename = `research-papers-${timestamp}.json`;
      const filepath = path.join(outputDir, filename);

      const output = {
        generatedAt: new Date().toISOString(),
        paperCount: papers.length,
        papers: papers
      };

      fs.writeFileSync(filepath, JSON.stringify(output, null, 2));

      console.log(`✓ Papers saved to ${filepath}\n`);
    } catch (error) {
      console.error('❌ Error saving to JSON:', error.message);
    }
  }

  /**
   * Run the complete workflow
   */
  async run() {
    console.log('═══════════════════════════════════════════════════');
    console.log('   🔬 Research Paper Collection Workflow');
    console.log('═══════════════════════════════════════════════════\n');
    console.log(`Started at: ${new Date().toLocaleString()}\n`);

    try {
      // Step 1: Collect papers
      const papers = await this.collectPapers();

      if (papers.length === 0) {
        console.log('⚠️  No papers found. Exiting.\n');
        return;
      }

      // Step 2: Summarize papers
      const summarizedPapers = await this.summarizePapers(papers);

      // Step 3: Save to Google Sheets
      await this.savePapers(summarizedPapers);

      // Step 4: Save to JSON (backup)
      await this.saveToJSON(summarizedPapers);

      console.log('═══════════════════════════════════════════════════');
      console.log('✅ Workflow completed successfully!');
      console.log('═══════════════════════════════════════════════════\n');

      // Print summary
      console.log('📈 Summary:');
      console.log(`   • Total papers: ${summarizedPapers.length}`);
      console.log(`   • AI papers: ${summarizedPapers.filter(p => p.categories.some(c => c.includes('AI') || c.includes('cs.') || c.includes('machine learning'))).length}`);
      console.log(`   • Microbiology papers: ${summarizedPapers.filter(p => p.categories.some(c => c.includes('q-bio') || c.includes('microbio'))).length}`);
      console.log(`\nCompleted at: ${new Date().toLocaleString()}\n`);

    } catch (error) {
      console.error('\n❌ Workflow failed:', error.message);
      console.error(error.stack);
      process.exit(1);
    }
  }
}

// Run workflow if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  const workflow = new ResearchPaperWorkflow();
  workflow.run();
}

export default ResearchPaperWorkflow;
