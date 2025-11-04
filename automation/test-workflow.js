/**
 * Test script to verify the complete workflow
 * This runs a simplified version without saving to external services
 */

import { fetchResearchPapers } from './arxivCollector.js';
import { summarizeAllPapers } from './aiSummarizer.js';

console.log('\n' + '='.repeat(60));
console.log('🧪 TESTING COMPLETE WORKFLOW');
console.log('='.repeat(60) + '\n');

async function testWorkflow() {
  try {
    // Step 1: Fetch papers
    console.log('📚 Step 1: Fetching research papers...\n');
    const papers = await fetchResearchPapers();
    
    if (papers.all.length === 0) {
      console.log('❌ No papers fetched. Test failed.');
      return;
    }
    
    console.log(`✅ Successfully fetched ${papers.all.length} papers\n`);
    
    // Step 2: Test AI summarization on first paper only
    console.log('🤖 Step 2: Testing AI summarization...\n');
    
    if (papers.all.length > 0) {
      const testPaper = papers.all[0];
      console.log(`Testing with paper: "${testPaper.title.substring(0, 60)}..."\n`);
      
      // Only summarize first paper to save API calls
      const summarizedPapers = {
        microbiology: papers.microbiology.length > 0 ? [papers.microbiology[0]] : [],
        ai: papers.ai.length > 0 ? [papers.ai[0]] : [],
        all: [testPaper]
      };
      
      const withSummaries = await summarizeAllPapers(summarizedPapers);
      
      if (withSummaries.all[0].aiSummary && withSummaries.all[0].aiSummary !== 'Error generating summary') {
        console.log('\n✅ AI summarization working!\n');
        console.log('Sample AI Insight:');
        console.log('-'.repeat(60));
        console.log(withSummaries.all[0].aiSummary);
        console.log('-'.repeat(60) + '\n');
      } else {
        console.log('\n⚠️  AI summarization failed. Check GEMINI_API_KEY in .env\n');
      }
    }
    
    // Step 3: Summary
    console.log('📊 Workflow Summary:');
    console.log('-'.repeat(60));
    console.log(`Total papers available: ${papers.all.length}`);
    console.log(`  - Microbiology: ${papers.microbiology.length}`);
    console.log(`  - AI: ${papers.ai.length}`);
    console.log('\nSample papers:');
    
    papers.all.slice(0, 3).forEach((paper, index) => {
      console.log(`\n${index + 1}. ${paper.title}`);
      console.log(`   Authors: ${paper.authors.slice(0, 3).join(', ')}${paper.authors.length > 3 ? '...' : ''}`);
      console.log(`   Published: ${paper.published.split('T')[0]}`);
      console.log(`   Link: ${paper.link}`);
    });
    
    console.log('\n' + '='.repeat(60));
    console.log('✅ WORKFLOW TEST COMPLETED');
    console.log('='.repeat(60));
    console.log('\nNext steps:');
    console.log('1. Configure Google Sheets or Notion (see SETUP_GUIDE.md)');
    console.log('2. Run full workflow: npm run automation -- --now');
    console.log('3. Schedule daily runs: npm run automation -- --schedule\n');
    
  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    console.error('Stack trace:', error.stack);
  }
}

testWorkflow();
