# 📋 Command Reference

## 🚀 Quick Commands

### Run the Workflow

```bash
# Run once immediately (recommended first time)
npm run automation -- --now

# Start daily scheduler
npm run automation -- --schedule

# Show help
npm run automation -- --help
```

## 🧪 Testing Commands

```bash
# Test complete workflow (recommended)
npm run test-workflow

# Test individual components
npm run test-arxiv      # Test paper fetching
npm run test-ai         # Test AI summarization
npm run test-sheets     # Test Google Sheets
npm run test-notion     # Test Notion
```

## 📦 Setup Commands

```bash
# Install dependencies
npm install

# Check installed packages
npm list --depth=0
```

## 🔧 Configuration

```bash
# Edit environment variables
nano .env

# View example configuration
cat .env.example
```

## 📚 Documentation

```bash
# Quick start guide
cat QUICK_START.md

# Detailed setup
cat SETUP_GUIDE.md

# Full documentation
cat README.md

# Implementation summary
cat IMPLEMENTATION_SUMMARY.md
```

## 🎯 Common Workflows

### First Time Setup
```bash
# 1. Install dependencies (already done)
npm install

# 2. Test the system
npm run test-workflow

# 3. Run once to see results
npm run automation -- --now
```

### Daily Use
```bash
# Start the scheduler (runs daily at 9 AM)
npm run automation -- --schedule

# Or run manually anytime
npm run automation -- --now
```

### Troubleshooting
```bash
# Test paper fetching (no API key needed)
npm run test-arxiv

# Test AI (requires Gemini API key)
npm run test-ai

# Check environment variables
cat .env

# View logs
npm run automation -- --now 2>&1 | tee workflow.log
```

## 📊 Output Locations

### Console Output
All commands output to console with colored logs:
- 📡 Fetching data
- ✅ Success
- ❌ Error
- 🤖 AI processing
- 📊 Statistics

### Google Sheets
- Creates daily sheets: `Research_YYYY-MM-DD`
- Location: Your configured spreadsheet

### Notion
- Creates pages in your configured database
- Organized by Field property

## ⏰ Scheduling

### Cron Schedule Format
```
* * * * *
│ │ │ │ │
│ │ │ │ └─── Day of week (0-7, 0 and 7 are Sunday)
│ │ │ └───── Month (1-12)
│ │ └─────── Day of month (1-31)
│ └───────── Hour (0-23)
└─────────── Minute (0-59)
```

### Common Schedules
```bash
# Daily at 9 AM (default)
CRON_SCHEDULE=0 9 * * *

# Every 6 hours
CRON_SCHEDULE=0 */6 * * *

# Weekdays at 8:30 AM
CRON_SCHEDULE=30 8 * * 1-5

# Every Monday at midnight
CRON_SCHEDULE=0 0 * * 1

# Twice daily (9 AM and 9 PM)
CRON_SCHEDULE=0 9,21 * * *
```

## 🔑 Environment Variables

### View Current Config
```bash
cat .env
```

### Required Variables
```bash
GEMINI_API_KEY=your_key_here
```

### Optional Variables
```bash
# Google Sheets
USE_GOOGLE_SHEETS=true
GOOGLE_SERVICE_ACCOUNT_EMAIL=your-email@project.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
GOOGLE_SPREADSHEET_ID=your-spreadsheet-id

# Notion
USE_NOTION=true
NOTION_API_KEY=secret_your_token
NOTION_DATABASE_ID=your-database-id

# Scheduling
CRON_SCHEDULE=0 9 * * *
RUN_ON_START=false
```

## 🐛 Debugging

### Verbose Output
```bash
# Run with full output
npm run automation -- --now

# Save output to file
npm run automation -- --now > workflow.log 2>&1
```

### Check Individual Components
```bash
# Test arXiv API
node automation/arxivCollector.js

# Test AI summarization
node automation/aiSummarizer.js

# Test Google Sheets
node automation/googleSheetsIntegration.js

# Test Notion
node automation/notionIntegration.js
```

### Common Issues

**"Missing GEMINI_API_KEY"**
```bash
# Check if .env exists
ls -la .env

# Verify API key is set
grep GEMINI_API_KEY .env
```

**"No papers found"**
```bash
# Test arXiv directly
npm run test-arxiv
```

**Google Sheets errors**
```bash
# Verify credentials
grep GOOGLE .env

# Test connection
npm run test-sheets
```

**Notion errors**
```bash
# Verify credentials
grep NOTION .env

# Test connection
npm run test-notion
```

## 📈 Monitoring

### Check if Scheduler is Running
```bash
# Start scheduler in foreground
npm run automation -- --schedule

# Or use process manager (pm2, systemd, etc.)
```

### View Results
```bash
# Google Sheets: Open your spreadsheet
# Notion: Open your database
# Console: Check terminal output
```

## 🛑 Stopping

### Stop Scheduler
```bash
# Press Ctrl+C in terminal where scheduler is running
```

### Kill Process
```bash
# Find process
ps aux | grep "node automation/main.js"

# Kill by PID
kill <PID>
```

## 💡 Tips

### Run in Background
```bash
# Using nohup
nohup npm run automation -- --schedule > workflow.log 2>&1 &

# Using screen
screen -S research-automation
npm run automation -- --schedule
# Press Ctrl+A then D to detach
```

### Auto-start on Boot
```bash
# Using crontab
crontab -e
# Add: @reboot cd /path/to/project && npm run automation -- --schedule

# Or use systemd, pm2, etc.
```

## 📞 Getting Help

```bash
# Show automation help
npm run automation -- --help

# View documentation
cat README.md
cat SETUP_GUIDE.md
cat QUICK_START.md
```

## ✅ Quick Verification

```bash
# Run all tests
npm run test-workflow && \
npm run test-arxiv && \
echo "✅ All tests passed!"
```

---

**Need more help?** See the full documentation in README.md or SETUP_GUIDE.md
