# Quick Start Guide

Get your automated research paper workflow up and running in 5 minutes!

## Step 1: Install Dependencies

```bash
npm install
```

## Step 2: Get Your Gemini API Key

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Click "Create API Key"
3. Copy your API key

## Step 3: Configure Environment

Open `.env` file and update your Gemini API key:

```env
GEMINI_API_KEY=your_actual_api_key_here
```

## Step 4: Run Your First Collection

```bash
npm run collect
```

This will:
- Fetch 5 AI papers from arXiv
- Fetch 5 AI papers from PubMed
- Fetch 5 microbiology papers from arXiv
- Fetch 5 microbiology papers from PubMed
- Summarize all papers with AI
- Save results to `/output/research-papers-YYYY-MM-DD.json`

## Step 5: Check Your Results

Open the generated JSON file in `/output` directory to see your collected papers with AI summaries!

## Next Steps

### Enable Google Sheets (Optional)

1. Follow the [Google Sheets setup guide](README.md#google-sheets-setup) in the main README
2. Update `.env`:
   ```env
   ENABLE_GOOGLE_SHEETS=true
   GOOGLE_SHEET_ID=your_spreadsheet_id
   ```
3. Run again: `npm run collect`

### Set Up Daily Automation

Start the scheduler to run automatically every day at 9 AM:

```bash
node workflows/scheduler.js start
```

### Customize Your Workflow

Edit `.env` to customize:

```env
# Get more papers per source
MAX_PAPERS_PER_SOURCE=10

# Focus only on AI papers
COLLECT_AI_PAPERS=true
COLLECT_MICROBIOLOGY_PAPERS=false

# Change schedule to every 6 hours
CRON_SCHEDULE=0 */6 * * *
```

## Common Commands

```bash
# Collect papers once
npm run collect

# Start automated scheduler
node workflows/scheduler.js start

# Run immediately (bypass schedule)
node workflows/scheduler.js now

# Start web server (for search lab)
npm start
```

## Troubleshooting

**No papers collected?**
- Wait a few seconds, API calls take time
- Check your internet connection
- Try reducing `MAX_PAPERS_PER_SOURCE` to 3

**Summarization failed?**
- Verify your `GEMINI_API_KEY` is correct
- Check you haven't exceeded API quota
- Try again with fewer papers

**Google Sheets not working?**
- Make sure `ENABLE_GOOGLE_SHEETS=true`
- Verify you've shared the sheet with service account
- Check credentials are properly formatted

## Need Help?

See the full [README.md](README.md) for detailed documentation and configuration options.

---

Happy researching! 🔬🤖
