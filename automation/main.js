import cron from 'node-cron';
import dotenv from 'dotenv';
import { fetchResearchPapers } from './arxivCollector.js';
import { summarizeAllPapers } from './aiSummarizer.js';
import { saveAllPapersToSheets } from './googleSheetsIntegration.js';
import { saveAllPapersToNotion } from './notionIntegration.js';

dotenv.config();

/**
 * Main workflow function
 */
async function runResearchWorkflow() {
  console.log('\n' + '='.repeat(60));
  console.log('🚀 RESEARCH PAPER AUTOMATION WORKFLOW');
  console.log('='.repeat(60));
  console.log(`Started at: ${new Date().toLocaleString()}\n`);
  
  try {
    // Step 1: Fetch papers from arXiv
    console.log('📚 STEP 1: Fetching research papers from arXiv...');
    const papers = await fetchResearchPapers();
    
    if (papers.all.length === 0) {
      console.log('⚠️  No papers found. Exiting workflow.');
      return;
    }
    
    // Step 2: Generate AI summaries
    console.log('\n🤖 STEP 2: Generating AI summaries...');
    const summarizedPapers = await summarizeAllPapers(papers);
    
    // Step 3: Save to Google Sheets (if configured)
    const useGoogleSheets = process.env.USE_GOOGLE_SHEETS === 'true';
    if (useGoogleSheets) {
      console.log('\n📊 STEP 3: Saving to Google Sheets...');
      await saveAllPapersToSheets(summarizedPapers);
    } else {
      console.log('\n⏭️  STEP 3: Google Sheets disabled (set USE_GOOGLE_SHEETS=true to enable)');
    }
    
    // Step 4: Save to Notion (if configured)
    const useNotion = process.env.USE_NOTION === 'true';
    if (useNotion) {
      console.log('\n📝 STEP 4: Saving to Notion...');
      await saveAllPapersToNotion(summarizedPapers);
    } else {
      console.log('\n⏭️  STEP 4: Notion disabled (set USE_NOTION=true to enable)');
    }
    
    // Summary
    console.log('\n' + '='.repeat(60));
    console.log('✅ WORKFLOW COMPLETED SUCCESSFULLY');
    console.log('='.repeat(60));
    console.log(`Total papers processed: ${summarizedPapers.all.length}`);
    console.log(`  - Microbiology: ${summarizedPapers.microbiology.length}`);
    console.log(`  - AI: ${summarizedPapers.ai.length}`);
    console.log(`Completed at: ${new Date().toLocaleString()}`);
    console.log('='.repeat(60) + '\n');
    
  } catch (error) {
    console.error('\n❌ WORKFLOW FAILED:', error.message);
    console.error('Stack trace:', error.stack);
  }
}

/**
 * Schedule the workflow to run daily
 */
function scheduleWorkflow() {
  // Run every day at 9:00 AM
  const schedule = process.env.CRON_SCHEDULE || '0 9 * * *';
  
  console.log('\n' + '='.repeat(60));
  console.log('⏰ RESEARCH AUTOMATION SCHEDULER');
  console.log('='.repeat(60));
  console.log(`Schedule: ${schedule}`);
  console.log('Next run: Daily at 9:00 AM (or as configured)');
  console.log('='.repeat(60) + '\n');
  
  cron.schedule(schedule, () => {
    console.log('\n⏰ Scheduled workflow triggered...');
    runResearchWorkflow();
  });
  
  console.log('✅ Scheduler is running. Press Ctrl+C to stop.\n');
  
  // Run immediately on start if configured
  if (process.env.RUN_ON_START === 'true') {
    console.log('🚀 Running workflow immediately (RUN_ON_START=true)...\n');
    runResearchWorkflow();
  }
}

/**
 * Main entry point
 */
function main() {
  const args = process.argv.slice(2);
  
  if (args.includes('--now') || args.includes('-n')) {
    // Run immediately without scheduling
    console.log('🚀 Running workflow immediately...\n');
    runResearchWorkflow();
  } else if (args.includes('--schedule') || args.includes('-s')) {
    // Run with scheduling
    scheduleWorkflow();
  } else if (args.includes('--help') || args.includes('-h')) {
    // Show help
    console.log(`
📚 Research Paper Automation Workflow

Usage:
  node automation/main.js [options]

Options:
  --now, -n        Run the workflow immediately (one-time)
  --schedule, -s   Start the scheduler (runs daily at configured time)
  --help, -h       Show this help message

Environment Variables:
  GEMINI_API_KEY              - Required: Your Gemini API key
  USE_GOOGLE_SHEETS           - Optional: Set to 'true' to enable Google Sheets
  GOOGLE_SERVICE_ACCOUNT_EMAIL - Required if using Google Sheets
  GOOGLE_PRIVATE_KEY          - Required if using Google Sheets
  GOOGLE_SPREADSHEET_ID       - Required if using Google Sheets
  USE_NOTION                  - Optional: Set to 'true' to enable Notion
  NOTION_API_KEY              - Required if using Notion
  NOTION_DATABASE_ID          - Required if using Notion
  CRON_SCHEDULE               - Optional: Cron schedule (default: '0 9 * * *')
  RUN_ON_START                - Optional: Run immediately when scheduler starts

Examples:
  node automation/main.js --now          # Run once immediately
  node automation/main.js --schedule     # Start scheduler
  npm run automation -- --now            # Run via npm script
    `);
  } else {
    // Default: show help
    console.log('Use --help to see available options');
    console.log('Quick start: node automation/main.js --now');
  }
}

// Run main function
main();
