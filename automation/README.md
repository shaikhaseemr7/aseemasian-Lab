## Daily Research Digest Automation

This automation script collects the latest microbiology and AI research papers, summarizes them with Gemini, and stores the insights in Notion and/or Google Sheets.

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env` and populate the following variables:

- `GOOGLE_API_KEY` and `SEARCH_ENGINE_ID`: Google Custom Search keys for the existing web UI (optional for the digest).
- `GEMINI_API_KEY`: API key for Google Gemini.
- `MICROBIOLOGY_QUERY`: Europe PMC query string (default `microbiology`).
- `AI_QUERY`: arXiv API query (default `cat:cs.AI OR cat:cs.LG OR cat:cs.CL`).
- `RESULTS_PER_TOPIC`: Number of papers per topic (default `5`).
- `NOTION_TOKEN`, `NOTION_DATABASE_ID`: Notion API credentials.
- `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY`, `GOOGLE_SHEET_ID`, `GOOGLE_SHEET_RANGE`: Google Sheets service account credentials.

When pasting a Google private key, replace line breaks with `\n` or wrap the value in quotes as shown in `.env`.

### 3. Configure Notion

Create a database with at least the following properties:

- `Name` (Title)
- `Category` (Select, values like `Microbiology`, `Artificial Intelligence`)
- `Summary` (Rich text)
- `URL` (URL)
- `Published` (Date)
- `Source` (Rich text)
- `Authors` (Rich text)

Share the database with the integration associated with `NOTION_TOKEN` and copy the database ID.

### 4. Configure Google Sheets

- Share the sheet with your service account email.
- Ensure the target sheet/tab matches `GOOGLE_SHEET_RANGE` (defaults to `DailyDigest!A:H`).

### 5. Run the digest manually

```bash
npm run daily-digest
```

The script fetches papers, produces summaries (Gemini optional), and stores results in Notion and/or Google Sheets. If neither integration is configured, summaries print to the console.

### 6. Automate daily execution

Use any scheduler (cron, GitHub Actions, serverless cron) to run `npm run daily-digest` daily. Example cron entry:

```
0 7 * * * cd /path/to/repo && /usr/bin/node automation/dailyDigest.js >> $HOME/daily-digest.log 2>&1
```

Adjust the time, paths, and Node binary as needed.

### 7. Troubleshooting

- Verify API keys are valid and have sufficient quota.
- Check console logs (`daily-digest.log`) for failed requests.
- Ensure Notion property names match exactly.
- When using Google Sheets, confirm `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY` is properly escaped.
