# ⚡ Quick Start Guide

## 🎯 What This Does

Automatically collects the latest microbiology and AI research papers from arXiv, summarizes them with AI, and saves to Google Sheets or Notion.

## 🚀 Get Started in 3 Steps

### 1. Install Dependencies ✅ (Already Done!)

```bash
npm install
```

### 2. Test the Workflow

```bash
npm run test-workflow
```

This will:
- ✅ Fetch 18 latest research papers (9 microbiology + 9 AI)
- ✅ Test AI summarization
- ✅ Show you sample papers

### 3. Run the Full Workflow

```bash
npm run automation -- --now
```

## 📋 Available Commands

| Command | Description |
|---------|-------------|
| `npm run test-workflow` | Test complete workflow (recommended first) |
| `npm run test-arxiv` | Test paper fetching only |
| `npm run test-ai` | Test AI summarization only |
| `npm run automation -- --now` | Run workflow once immediately |
| `npm run automation -- --schedule` | Start daily scheduler |
| `npm run automation -- --help` | Show all options |

## ⚙️ Configuration

Edit `.env` file to configure:

### Minimal Setup (Works Now!)
```bash
GEMINI_API_KEY=AIzaSyBK5Gb0k96ZI5aUQKXwSJKcHGlpvqQ_-IQ  # Already set
USE_GOOGLE_SHEETS=false
USE_NOTION=false
```

### Enable Google Sheets
```bash
USE_GOOGLE_SHEETS=true
GOOGLE_SERVICE_ACCOUNT_EMAIL=your-email@project.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
GOOGLE_SPREADSHEET_ID=your-spreadsheet-id
```

### Enable Notion
```bash
USE_NOTION=true
NOTION_API_KEY=secret_your_token_here
NOTION_DATABASE_ID=your-database-id
```

### Schedule Configuration
```bash
CRON_SCHEDULE=0 9 * * *  # Daily at 9 AM
RUN_ON_START=true        # Run immediately when scheduler starts
```

## 📊 What You Get

### Research Papers Collected
- **Microbiology**: Cell Behavior, Molecular Networks, Biomolecules
- **AI**: Artificial Intelligence, Machine Learning, NLP

### For Each Paper
- Title and authors
- Publication date
- Original abstract
- AI-generated insights
- Links to arXiv and PDF
- Categories/tags

### Storage Options
- **Google Sheets**: Daily sheets with organized data
- **Notion**: Rich pages in database with full formatting
- **Both**: Enable both for redundancy

## 🔧 Setup External Services

### Google Sheets (Optional)
See detailed instructions in `SETUP_GUIDE.md` section "Google Sheets Setup"

**Quick steps:**
1. Create Google Cloud project
2. Enable Sheets API
3. Create service account
4. Create spreadsheet and share with service account
5. Add credentials to `.env`

### Notion (Optional)
See detailed instructions in `SETUP_GUIDE.md` section "Notion Setup"

**Quick steps:**
1. Create Notion integration
2. Create database with required properties
3. Connect integration to database
4. Add credentials to `.env`

## 📅 Scheduling

### Run Daily Automatically
```bash
npm run automation -- --schedule
```

This starts a scheduler that runs daily at 9 AM (configurable).

### Custom Schedule
Edit `.env`:
```bash
# Every 6 hours
CRON_SCHEDULE=0 */6 * * *

# Weekdays at 8:30 AM
CRON_SCHEDULE=30 8 * * 1-5

# Every Monday at midnight
CRON_SCHEDULE=0 0 * * 1
```

## 🧪 Testing Individual Components

```bash
# Test paper fetching (no API key needed)
npm run test-arxiv

# Test AI summarization (needs Gemini API key)
npm run test-ai

# Test Google Sheets (needs Sheets setup)
npm run test-sheets

# Test Notion (needs Notion setup)
npm run test-notion

# Test complete workflow
npm run test-workflow
```

## ✅ Verification

Run this to verify everything works:

```bash
npm run test-workflow
```

Expected output:
- ✅ Fetches 18 papers
- ✅ Shows AI summarization test
- ✅ Displays sample papers

## 🎯 Typical Usage

### First Time Setup
```bash
# 1. Test that it works
npm run test-workflow

# 2. Run once to see results
npm run automation -- --now

# 3. Configure Google Sheets or Notion (optional)
# Edit .env file with your credentials

# 4. Run again with storage enabled
npm run automation -- --now

# 5. Start daily automation
npm run automation -- --schedule
```

### Daily Use
Once scheduled, the workflow runs automatically. You can:
- Check your Google Sheet for new papers
- Browse your Notion database
- Run manually anytime: `npm run automation -- --now`

## 🆘 Troubleshooting

### "No papers found"
- Check internet connection
- arXiv API might be temporarily down

### "Missing GEMINI_API_KEY"
- Verify `.env` file exists
- Check API key is correct
- Get new key from [Google AI Studio](https://makersuite.google.com/app/apikey)

### Google Sheets errors
- Verify all credentials are set
- Check spreadsheet is shared with service account
- See `SETUP_GUIDE.md` for detailed setup

### Notion errors
- Verify integration token is correct
- Check database is connected to integration
- See `SETUP_GUIDE.md` for detailed setup

## 📚 More Information

- **Detailed Setup**: See `SETUP_GUIDE.md`
- **Full Documentation**: See `README.md`
- **API Configuration**: See `.env.example`

## 🎉 You're Ready!

The automation is set up and tested. Run `npm run automation -- --now` to start collecting research papers!
