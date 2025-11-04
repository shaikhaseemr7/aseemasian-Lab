# Project Structure

```
research-paper-automation/
│
├── 📁 services/                      # Core services for data collection & processing
│   ├── arxivService.js               # arXiv API integration (AI & Microbiology papers)
│   ├── pubmedService.js              # PubMed API integration (Biomedical papers)
│   ├── summarizationService.js       # Gemini AI summarization service
│   └── googleSheetsService.js        # Google Sheets integration
│
├── 📁 workflows/                     # Workflow orchestration & scheduling
│   ├── collectPapers.js              # Main workflow orchestrator
│   └── scheduler.js                  # Automated cron scheduler
│
├── 📁 Model/                         # Database models (existing)
│   ├── Research.js                   # MongoDB research schema
│   └── server.js                     # Database connection
│
├── 📁 output/                        # Generated data (created on first run)
│   └── research-papers-YYYY-MM-DD.json
│
├── 📄 Server.js                      # Express server (existing search lab)
├── 📄 Index.html                     # Frontend for search lab
├── 📄 script.js                      # Frontend JavaScript
├── 📄 style.css                      # Styling
│
├── 📄 package.json                   # Dependencies & scripts
├── 📄 .env                           # Environment configuration
├── 📄 .env.example                   # Template for setup
├── 📄 .gitignore                     # Git exclusions
│
└── 📚 Documentation/
    ├── README.md                     # Complete documentation
    ├── QUICKSTART.md                 # 5-minute quick start
    ├── WORKFLOW.md                   # Architecture & data flow
    ├── SETUP_CHECKLIST.md            # Setup verification
    └── PROJECT_STRUCTURE.md          # This file
```

## File Descriptions

### Core Services (`/services`)

**arxivService.js** (100 lines)
- Connects to arXiv API
- Searches by category (cs.AI, q-bio.OT, etc.)
- Parses XML responses
- Returns structured paper objects

**pubmedService.js** (95 lines)
- Connects to PubMed E-utilities API
- Two-step process: search IDs, then fetch details
- Handles MeSH terms and abstracts
- Returns biomedical paper objects

**summarizationService.js** (120 lines)
- Uses Gemini Pro API
- Generates concise summaries
- Extracts methodology and impact
- Generates keywords
- Includes rate limiting

**googleSheetsService.js** (200 lines)
- Authenticates via service account
- Creates/updates sheets
- Formats headers and data
- Handles daily digests
- Optional integration

### Workflows (`/workflows`)

**collectPapers.js** (170 lines)
- Orchestrates entire workflow
- Calls all services in sequence
- Handles errors gracefully
- Saves to multiple formats
- Configurable via environment

**scheduler.js** (90 lines)
- Uses node-cron for scheduling
- Supports manual triggers
- Validates cron expressions
- Graceful shutdown handling

### Configuration Files

**.env**
- Environment variables
- API keys and credentials
- Workflow settings
- Schedule configuration

**package.json**
```json
{
  "scripts": {
    "start": "node Server.js",
    "collect": "node workflows/collectPapers.js",
    "dev": "nodemon Server.js"
  }
}
```

## Data Flow

```
┌─────────────┐
│   User      │
│   Runs      │
│npm collect  │
└──────┬──────┘
       │
       ▼
┌─────────────────────┐
│ collectPapers.js    │
│ (Main Orchestrator) │
└──────┬──────────────┘
       │
       ├─► arxivService.js ──┐
       ├─► pubmedService.js ─┤
       │                     │
       │   ◄─────────────────┘
       │   (Papers collected)
       │
       ▼
┌─────────────────────────┐
│ summarizationService.js │
│ (Gemini AI)             │
└──────┬──────────────────┘
       │
       ▼
┌─────────────────────────┐
│ googleSheetsService.js  │
│ + JSON file export      │
└─────────────────────────┘
```

## Key Dependencies

```json
{
  "express": "Web server",
  "node-fetch": "HTTP requests",
  "xml2js": "XML parsing (arXiv)",
  "googleapis": "Google Sheets API",
  "node-cron": "Task scheduling",
  "dotenv": "Environment config",
  "axios": "HTTP client",
  "mongoose": "MongoDB ODM"
}
```

## Output Format

### JSON File Structure
```json
{
  "generatedAt": "2025-11-04T09:00:00.000Z",
  "paperCount": 20,
  "papers": [
    {
      "id": "arxiv:2311.12345",
      "title": "...",
      "authors": ["..."],
      "summary": "...",
      "aiSummary": "...",
      "methodology": "...",
      "impact": "...",
      "keywords": ["..."],
      "published": "...",
      "link": "..."
    }
  ]
}
```

### Google Sheets Structure
| Column | Description |
|--------|-------------|
| Date Added | Collection timestamp |
| Title | Paper title |
| Authors | Comma-separated authors |
| Source | arXiv or PubMed |
| Published Date | Original pub date |
| Link | Direct URL to paper |
| AI Summary | Gemini summary |
| Methodology | Research method |
| Impact | Significance |
| Keywords | Topic keywords |
| Categories | Subject categories |

## Extension Points

Want to customize? Here's where to look:

**Add new paper source**:
- Create new service in `/services`
- Follow pattern from `arxivService.js`
- Add to `collectPapers.js`

**Modify summarization**:
- Edit prompts in `summarizationService.js`
- Adjust output format
- Change rate limiting

**Add new storage**:
- Create service in `/services`
- Implement save method
- Add to workflow

**Change schedule**:
- Edit `CRON_SCHEDULE` in `.env`
- Or modify `scheduler.js`

## Performance Notes

**Typical execution time**:
- Collection: 30-60s
- Summarization: 20-40s (20 papers)
- Storage: 5-10s
- Total: ~1-2 minutes

**Resource usage**:
- CPU: Low (mostly I/O)
- Memory: ~50-100MB
- Network: Moderate (API calls)
- Disk: Minimal (~1-5MB per run)

## Security Considerations

- API keys stored in `.env` (not committed)
- Service account credentials protected
- No user input validation needed (automated)
- Rate limiting prevents API abuse
- Error messages don't expose credentials

---

For detailed usage instructions, see [README.md](README.md)
