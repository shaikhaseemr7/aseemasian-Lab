# 🔬 Aseemasian Research Lab - Automated Research Paper Workflow

An automated system that collects the latest microbiology and AI research papers daily, summarizes them using AI, and saves insights to Google Sheets or Notion.

## 🌟 Features

- **Automated Paper Collection**: Fetches latest research papers from arXiv API
- **AI-Powered Summarization**: Uses Google Gemini AI to generate insightful summaries
- **Multiple Storage Options**: Save to Google Sheets, Notion, or both
- **Scheduled Execution**: Runs daily at a configured time using cron
- **Organized by Field**: Separates microbiology and AI papers
- **Duplicate Prevention**: Tracks processed papers to avoid duplicates

## 📋 Research Categories

### Microbiology
- Cell Behavior (q-bio.CB)
- Molecular Networks (q-bio.MN)
- Biomolecules (q-bio.BM)

### Artificial Intelligence
- Artificial Intelligence (cs.AI)
- Machine Learning (cs.LG)
- Natural Language Processing (cs.CL)

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and fill in your API credentials:

```bash
cp .env.example .env
```

**Required for all setups:**
- `GEMINI_API_KEY` - Your Google Gemini API key

**For Google Sheets (optional):**
- Set `USE_GOOGLE_SHEETS=true`
- `GOOGLE_SERVICE_ACCOUNT_EMAIL`
- `GOOGLE_PRIVATE_KEY`
- `GOOGLE_SPREADSHEET_ID`

**For Notion (optional):**
- Set `USE_NOTION=true`
- `NOTION_API_KEY`
- `NOTION_DATABASE_ID`

### 3. Run the Workflow

**Run immediately (one-time):**
```bash
npm run automation -- --now
```

**Start the scheduler (runs daily):**
```bash
npm run automation -- --schedule
```

**Test individual components:**
```bash
# Test arXiv paper fetching
npm run test-arxiv

# Test Google Sheets integration
npm run test-sheets

# Test Notion integration
npm run test-notion
```

## 🔧 Configuration

### Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `GEMINI_API_KEY` | Yes | Google Gemini API key for AI summarization |
| `USE_GOOGLE_SHEETS` | No | Set to `true` to enable Google Sheets |
| `USE_NOTION` | No | Set to `true` to enable Notion |
| `GOOGLE_SERVICE_ACCOUNT_EMAIL` | If using Sheets | Service account email |
| `GOOGLE_PRIVATE_KEY` | If using Sheets | Service account private key |
| `GOOGLE_SPREADSHEET_ID` | If using Sheets | Target spreadsheet ID |
| `NOTION_API_KEY` | If using Notion | Notion integration token |
| `NOTION_DATABASE_ID` | If using Notion | Target database ID |
| `CRON_SCHEDULE` | No | Cron schedule (default: `0 9 * * *` - daily at 9 AM) |
| `RUN_ON_START` | No | Run immediately when scheduler starts |

### Cron Schedule Examples

- `0 9 * * *` - Daily at 9:00 AM
- `0 */6 * * *` - Every 6 hours
- `0 0 * * 1` - Every Monday at midnight
- `30 8 * * 1-5` - Weekdays at 8:30 AM

## 📊 Google Sheets Setup

1. **Create a Google Cloud Project**
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project

2. **Enable Google Sheets API**
   - Navigate to "APIs & Services" > "Library"
   - Search for "Google Sheets API" and enable it

3. **Create Service Account**
   - Go to "APIs & Services" > "Credentials"
   - Click "Create Credentials" > "Service Account"
   - Download the JSON key file

4. **Create Spreadsheet**
   - Create a new Google Sheet
   - Share it with the service account email (with Editor access)
   - Copy the spreadsheet ID from the URL

5. **Configure .env**
   - Set `USE_GOOGLE_SHEETS=true`
   - Add service account email and private key
   - Add spreadsheet ID

## 📝 Notion Setup

1. **Create Notion Integration**
   - Go to [Notion Integrations](https://www.notion.so/my-integrations)
   - Click "New integration"
   - Copy the Internal Integration Token

2. **Create Database**
   - Create a new database in Notion
   - Add the following properties:
     - Title (title)
     - Field (select: Microbiology, Artificial Intelligence)
     - Authors (text)
     - Published (date)
     - Link (url)
     - Status (select: New, Read, Important)

3. **Share Database with Integration**
   - Click "..." on your database
   - Click "Add connections"
   - Select your integration

4. **Get Database ID**
   - Open the database as a full page
   - Copy the ID from the URL: `notion.so/[workspace]/[database-id]?v=...`

5. **Configure .env**
   - Set `USE_NOTION=true`
   - Add integration token
   - Add database ID

## 📁 Project Structure

```
/vercel/sandbox/
├── automation/
│   ├── main.js                      # Main workflow orchestrator
│   ├── arxivCollector.js            # arXiv API integration
│   ├── aiSummarizer.js              # Gemini AI summarization
│   ├── googleSheetsIntegration.js   # Google Sheets integration
│   └── notionIntegration.js         # Notion integration
├── Model/
│   ├── Research.js                  # MongoDB schema
│   └── server.js                    # Database server
├── Index.html                       # Frontend UI
├── Server.js                        # Express server
├── script.js                        # Frontend JavaScript
├── style.css                        # Styles
├── package.json                     # Dependencies
├── .env                             # Environment variables
└── README.md                        # This file
```

## 🔄 Workflow Process

1. **Fetch Papers**: Retrieves latest papers from arXiv API
2. **AI Summarization**: Generates insights using Gemini AI
3. **Save to Google Sheets**: Creates daily sheets with organized data
4. **Save to Notion**: Creates detailed pages in Notion database
5. **Schedule**: Repeats daily at configured time

## 🧪 Testing

### Test arXiv Collection
```bash
node automation/arxivCollector.js
```

### Test AI Summarization
```bash
node automation/aiSummarizer.js
```

### Test Google Sheets
```bash
node automation/googleSheetsIntegration.js
```

### Test Notion
```bash
node automation/notionIntegration.js
```

### Run Complete Workflow
```bash
node automation/main.js --now
```

## 📖 Usage Examples

### Run Once Immediately
```bash
npm run automation -- --now
```

### Start Daily Scheduler
```bash
npm run automation -- --schedule
```

### Custom Schedule (via .env)
```bash
# Set in .env
CRON_SCHEDULE=0 */12 * * *  # Every 12 hours
RUN_ON_START=true           # Run immediately on start

# Then start scheduler
npm run automation -- --schedule
```

## 🛠️ Troubleshooting

### "Missing GEMINI_API_KEY"
- Ensure `.env` file exists and contains `GEMINI_API_KEY`
- Get API key from [Google AI Studio](https://makersuite.google.com/app/apikey)

### Google Sheets Authentication Error
- Verify service account email is correct
- Ensure private key is properly formatted (with `\n` for newlines)
- Check that spreadsheet is shared with service account

### Notion Integration Error
- Verify integration token is correct
- Ensure database is shared with the integration
- Check database ID is correct

### No Papers Found
- Check internet connection
- Verify arXiv API is accessible
- Try different categories or increase `maxResults`

## 📚 API Documentation

### arXiv API
- Base URL: `http://export.arxiv.org/api/query`
- Documentation: [arXiv API User Manual](https://arxiv.org/help/api/user-manual)

### Google Gemini API
- Documentation: [Gemini API Docs](https://ai.google.dev/docs)

### Google Sheets API
- Documentation: [Sheets API Reference](https://developers.google.com/sheets/api)

### Notion API
- Documentation: [Notion API Reference](https://developers.notion.com/)

## 🤝 Contributing

Contributions are welcome! Please feel free to submit issues or pull requests.

## 📄 License

MIT License - see LICENSE file for details

## 👨‍💻 Author

Aseemasian Lab

## 🙏 Acknowledgments

- arXiv for providing free access to research papers
- Google for Gemini AI API
- Notion and Google for their excellent APIs

---

**Note**: This is an automated research tool. Always verify important information from original sources.
