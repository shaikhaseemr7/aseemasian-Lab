import cron from 'node-cron';
import ResearchPaperWorkflow from './collectPapers.js';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Scheduler for automating the research paper collection workflow
 */
class WorkflowScheduler {
  constructor() {
    this.workflow = new ResearchPaperWorkflow();
    this.cronExpression = process.env.CRON_SCHEDULE || '0 9 * * *'; // Default: 9 AM daily
    this.task = null;
  }

  /**
   * Start the scheduled task
   */
  start() {
    console.log('🚀 Starting Research Paper Workflow Scheduler\n');
    console.log(`Schedule: ${this.cronExpression}`);
    console.log(`Description: ${this.getCronDescription(this.cronExpression)}\n`);

    // Validate cron expression
    if (!cron.validate(this.cronExpression)) {
      console.error('❌ Invalid cron expression:', this.cronExpression);
      process.exit(1);
    }

    // Schedule the task
    this.task = cron.schedule(this.cronExpression, async () => {
      console.log('\n⏰ Scheduled task triggered at:', new Date().toLocaleString());
      try {
        await this.workflow.run();
      } catch (error) {
        console.error('❌ Scheduled task failed:', error.message);
      }
    });

    console.log('✓ Scheduler started successfully');
    console.log('⏳ Waiting for next scheduled run...\n');
    console.log('Press Ctrl+C to stop the scheduler\n');

    // Keep the process running
    process.on('SIGINT', () => {
      console.log('\n\n🛑 Stopping scheduler...');
      this.stop();
      process.exit(0);
    });
  }

  /**
   * Stop the scheduled task
   */
  stop() {
    if (this.task) {
      this.task.stop();
      console.log('✓ Scheduler stopped');
    }
  }

  /**
   * Run the workflow immediately (manual trigger)
   */
  async runNow() {
    console.log('▶️  Running workflow immediately...\n');
    try {
      await this.workflow.run();
    } catch (error) {
      console.error('❌ Manual workflow run failed:', error.message);
    }
  }

  /**
   * Get human-readable description of cron expression
   */
  getCronDescription(cronExpr) {
    const descriptions = {
      '0 9 * * *': 'Every day at 9:00 AM',
      '0 */6 * * *': 'Every 6 hours',
      '0 0 * * *': 'Every day at midnight',
      '0 8 * * 1': 'Every Monday at 8:00 AM',
      '*/30 * * * *': 'Every 30 minutes',
      '0 */12 * * *': 'Every 12 hours'
    };

    return descriptions[cronExpr] || 'Custom schedule';
  }
}

// CLI interface
if (import.meta.url === `file://${process.argv[1]}`) {
  const scheduler = new WorkflowScheduler();
  const command = process.argv[2];

  if (command === 'now') {
    // Run immediately
    scheduler.runNow();
  } else if (command === 'start' || !command) {
    // Start scheduled runs
    scheduler.start();
  } else {
    console.log('Usage:');
    console.log('  node scheduler.js start   - Start the scheduler (default)');
    console.log('  node scheduler.js now     - Run workflow immediately');
  }
}

export default WorkflowScheduler;
