# Research Paper Automation Workflow

An automated system that collects the latest microbiology and AI research papers daily, summarizes them using AI, and saves insights to Google Sheets or local JSON files.

## Features

- **Automated Paper Collection**: Fetches papers from arXiv and PubMed APIs
- **AI-Powered Summarization**: Uses Gemini API to generate concise summaries and extract key insights
- **Multiple Storage Options**:
  - Google Sheets integration for easy collaboration
  - Local JSON file exports for backup
- **Scheduled Automation**: Configurable cron jobs for daily paper collection
- **Customizable Topics**: Focus on AI, microbiology, or both
- **Rate Limiting**: Built-in delays to respect API limits

## Architecture

```
research-paper-automation/
├── services/
│   ├── arxivService.js          # arXiv API integration
│   ├── pubmedService.js          # PubMed API integration
│   ├── summarizationService.js   # Gemini AI summarization
│   └── googleSheetsService.js    # Google Sheets integration
├── workflows/
│   ├── collectPapers.js          # Main workflow orchestrator
│   └── scheduler.js              # Automated scheduling
├── Model/
│   ├── Research.js               # MongoDB research model
│   └── server.js                 # Database connection
├── Server.js                     # Express server
└── .env                          # Configuration
```

## Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Gemini API key (required)
- Google Sheets API credentials (optional)

## Installation

1. **Clone and install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:

   Copy `.env.example` to `.env` and fill in your credentials:
   ```bash
   cp .env.example .env
   ```

   Required variables:
   - `GEMINI_API_KEY`: Get from [Google AI Studio](https://makersuite.google.com/app/apikey)

   Optional (for Google Sheets):
   - `GOOGLE_SHEET_ID`: Your spreadsheet ID from the URL
   - `GOOGLE_SERVICE_ACCOUNT_EMAIL`: Service account email
   - `GOOGLE_PRIVATE_KEY`: Service account private key

## Usage

### Manual Paper Collection

Run the workflow once to collect and summarize papers:

```bash
npm run collect
```

This will:
1. Fetch latest papers from arXiv and PubMed
2. Summarize each paper using Gemini AI
3. Save results to Google Sheets (if configured)
4. Export to JSON file in `/output` directory

### Automated Scheduling

Start the scheduler for daily automated collection:

```bash
node workflows/scheduler.js start
```

Run workflow immediately:

```bash
node workflows/scheduler.js now
```

### Customize Schedule

Edit the `CRON_SCHEDULE` in `.env`:

```env
# Every day at 9 AM
CRON_SCHEDULE=0 9 * * *

# Every 6 hours
CRON_SCHEDULE=0 */6 * * *

# Every Monday at 8 AM
CRON_SCHEDULE=0 8 * * 1
```

## Configuration Options

### Workflow Settings

```env
# Maximum papers per source (arXiv AI, arXiv Micro, PubMed AI, PubMed Micro)
MAX_PAPERS_PER_SOURCE=5

# Enable/disable specific categories
COLLECT_AI_PAPERS=true
COLLECT_MICROBIOLOGY_PAPERS=true
```

### Google Sheets Setup

1. **Create a Google Cloud Project**:
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project
   - Enable Google Sheets API

2. **Create Service Account**:
   - Navigate to IAM & Admin → Service Accounts
   - Create a new service account
   - Generate and download JSON key

3. **Configure Spreadsheet**:
   - Create a new Google Sheet
   - Share it with the service account email
   - Copy the spreadsheet ID from URL
   - Add credentials to `.env`

4. **Enable in .env**:
   ```env
   ENABLE_GOOGLE_SHEETS=true
   GOOGLE_SHEET_ID=your_spreadsheet_id
   GOOGLE_SERVICE_ACCOUNT_EMAIL=your-service-account@project.iam.gserviceaccount.com
   GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
   ```

## Output Format

### Google Sheets Columns

1. **Date Added**: When the paper was collected
2. **Title**: Paper title
3. **Authors**: Comma-separated author list
4. **Source**: arXiv or PubMed
5. **Published Date**: Original publication date
6. **Link**: Direct link to paper
7. **AI Summary**: Gemini-generated summary
8. **Methodology**: Research methodology used
9. **Impact**: Potential impact assessment
10. **Keywords**: Extracted keywords
11. **Categories**: Research categories/topics

### JSON Export Format

```json
{
  "generatedAt": "2025-11-04T09:00:00.000Z",
  "paperCount": 20,
  "papers": [
    {
      "id": "arxiv:2311.12345",
      "title": "Paper Title",
      "authors": ["Author 1", "Author 2"],
      "summary": "Original abstract...",
      "published": "2025-11-03T00:00:00.000Z",
      "link": "https://arxiv.org/abs/2311.12345",
      "aiSummary": "AI-generated summary...",
      "methodology": "Research methodology...",
      "impact": "Potential impact...",
      "keywords": ["AI", "microbiology", "research"],
      "categories": ["cs.AI", "q-bio.OT"]
    }
  ]
}
```

## API Sources

### arXiv Categories

**AI Papers**:
- `cs.AI` - Artificial Intelligence
- `cs.LG` - Machine Learning
- `cs.CL` - Computation and Language
- `cs.CV` - Computer Vision
- `cs.NE` - Neural and Evolutionary Computing

**Microbiology Papers**:
- `q-bio.OT` - Other Quantitative Biology
- `q-bio.CB` - Cell Behavior
- `q-bio.BM` - Biomolecules

### PubMed Queries

- **AI**: Searches for artificial intelligence, machine learning, deep learning, neural networks
- **Microbiology**: Searches for microbiology, bacteria, microbiome, microorganisms

## Troubleshooting

### "Failed to fetch from arXiv"
- Check internet connection
- arXiv may be temporarily down
- Reduce `MAX_PAPERS_PER_SOURCE` if rate limited

### "Google Sheets not initialized"
- Verify service account credentials in `.env`
- Ensure spreadsheet is shared with service account email
- Check that Google Sheets API is enabled in Cloud Console

### "Rate limit exceeded"
- Increase delays in `summarizationService.js` (default: 1000ms)
- Reduce `MAX_PAPERS_PER_SOURCE`

### No papers found
- Check if there are recent papers in your selected categories
- Try adjusting date ranges in PubMed queries
- Verify API endpoints are accessible

## Development

### Run Tests (Coming Soon)
```bash
npm test
```

### Development Mode
```bash
npm run dev
```

### Directory Structure
- `/services`: API integrations and business logic
- `/workflows`: Orchestration and scheduling
- `/Model`: Database models
- `/output`: Generated JSON files

## Contributing

Contributions are welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

MIT License - See LICENSE file for details

## Acknowledgments

- [arXiv API](https://arxiv.org/help/api) - Research paper database
- [PubMed E-utilities](https://www.ncbi.nlm.nih.gov/books/NBK25501/) - Biomedical literature database
- [Google Gemini API](https://ai.google.dev/) - AI summarization
- [Google Sheets API](https://developers.google.com/sheets/api) - Data storage

## Support

For issues and questions:
- Open an issue on GitHub
- Check documentation in `/docs` (coming soon)
- Review example configurations in `.env.example`

## Roadmap

- [ ] Add Notion integration
- [ ] Support for more research databases (bioRxiv, medRxiv)
- [ ] Email digest notifications
- [ ] Web dashboard for viewing papers
- [ ] Advanced filtering and categorization
- [ ] Citation tracking
- [ ] Collaboration features

---

**Note**: This system is designed for research and educational purposes. Please respect API rate limits and terms of service for all integrated platforms.
