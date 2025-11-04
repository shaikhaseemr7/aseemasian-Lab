# Workflow Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    Automated Scheduler                       │
│              (node-cron - Daily at 9 AM)                    │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│                  Workflow Orchestrator                       │
│              (workflows/collectPapers.js)                    │
└─────────────────────┬───────────────────────────────────────┘
                      │
        ┌─────────────┼─────────────┐
        │             │             │
        ▼             ▼             ▼
┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│   Step 1:    │ │   Step 2:    │ │   Step 3:    │
│   Collect    │ │  Summarize   │ │    Save      │
└──────────────┘ └──────────────┘ └──────────────┘
```

## Detailed Flow

### Step 1: Paper Collection

```
┌─────────────────────────────────────────────────────────────┐
│                     Paper Collection                         │
└─────────────────────────────────────────────────────────────┘
         │
         ├─► arXiv API
         │   ├─► AI Papers (cs.AI, cs.LG, cs.CL, cs.CV, cs.NE)
         │   └─► Microbiology Papers (q-bio.OT, q-bio.CB, q-bio.BM)
         │
         └─► PubMed API
             ├─► AI Papers (artificial intelligence, ML, deep learning)
             └─► Microbiology Papers (bacteria, microbiome, microorganisms)
```

**Services Used**:
- `services/arxivService.js` - arXiv API integration
- `services/pubmedService.js` - PubMed API integration

**Output**: Array of paper objects with metadata

### Step 2: AI Summarization

```
┌─────────────────────────────────────────────────────────────┐
│                    AI Summarization                          │
└─────────────────────────────────────────────────────────────┘
         │
         ▼
  For each paper:
    ┌────────────────────────────────────────┐
    │  Input: Title + Authors + Abstract     │
    └────────────────┬───────────────────────┘
                     │
                     ▼
    ┌────────────────────────────────────────┐
    │      Gemini API (gemini-pro)           │
    │  • Generate concise summary            │
    │  • Extract methodology                 │
    │  • Assess impact                       │
    │  • Generate keywords                   │
    └────────────────┬───────────────────────┘
                     │
                     ▼
    ┌────────────────────────────────────────┐
    │  Output: Paper + AI Insights           │
    └────────────────────────────────────────┘
```

**Services Used**:
- `services/summarizationService.js` - Gemini API integration

**Output**: Enriched paper objects with AI-generated insights

### Step 3: Data Storage

```
┌─────────────────────────────────────────────────────────────┐
│                      Data Storage                            │
└─────────────────────────────────────────────────────────────┘
         │
         ├─► Google Sheets (Optional)
         │   ├─► Sheet: "Research Papers"
         │   │   (Date, Title, Authors, Summary, Keywords, etc.)
         │   │
         │   └─► Sheet: "Daily Digests"
         │       (Date, Paper Count, Overall Summary)
         │
         └─► Local JSON File (Always)
             └─► /output/research-papers-YYYY-MM-DD.json
```

**Services Used**:
- `services/googleSheetsService.js` - Google Sheets API integration
- Node.js `fs` module - Local file system

**Output**: Persisted data in multiple formats

## Data Flow Diagram

```
┌─────────┐
│  arXiv  │─────┐
└─────────┘     │
                │     ┌──────────────┐      ┌──────────────┐
                ├────►│   Collect    │─────►│  Summarize   │
                │     │   Papers     │      │   (Gemini)   │
┌─────────┐     │     └──────────────┘      └──────┬───────┘
│ PubMed  │─────┘                                   │
└─────────┘                                         │
                                                    │
                         ┌──────────────────────────┘
                         │
                         ▼
                ┌────────────────┐
                │  Save Results  │
                └────────┬───────┘
                         │
           ┌─────────────┴─────────────┐
           │                           │
           ▼                           ▼
    ┌─────────────┐            ┌─────────────┐
    │   Google    │            │    JSON     │
    │   Sheets    │            │    File     │
    └─────────────┘            └─────────────┘
```

## Configuration Points

### Environment Variables

```
.env
├─► PORT                           (Server port)
├─► GEMINI_API_KEY                 (Required: AI summarization)
├─► GOOGLE_SHEET_ID                (Optional: Sheets integration)
├─► GOOGLE_SERVICE_ACCOUNT_EMAIL   (Optional: Sheets auth)
├─► GOOGLE_PRIVATE_KEY             (Optional: Sheets auth)
├─► MAX_PAPERS_PER_SOURCE          (Configurable: 1-50)
├─► COLLECT_AI_PAPERS              (Toggle: true/false)
├─► COLLECT_MICROBIOLOGY_PAPERS    (Toggle: true/false)
├─► ENABLE_GOOGLE_SHEETS           (Toggle: true/false)
└─► CRON_SCHEDULE                  (Cron expression)
```

### Rate Limiting

- **arXiv**: No strict rate limit, but reasonable delays recommended
- **PubMed**: Max 3 requests/second (handled internally)
- **Gemini API**: 1-second delay between summarization requests (configurable)

## Error Handling

```
┌──────────────────┐
│  Error Occurs    │
└────────┬─────────┘
         │
         ▼
    ┌────────────────────────────────┐
    │ Is it a critical error?        │
    └────────┬───────────────────────┘
             │
      ┌──────┴──────┐
      │             │
     YES           NO
      │             │
      ▼             ▼
┌──────────┐  ┌──────────────────┐
│  Log &   │  │  Log warning &   │
│  Exit    │  │  Continue with   │
│  (1)     │  │  partial results │
└──────────┘  └──────────────────┘
```

**Critical Errors**:
- Invalid API credentials
- Network connectivity failure
- File system permissions

**Non-Critical Errors**:
- Individual paper fetch failure
- Single summarization failure
- Google Sheets unavailable (falls back to JSON)

## Scheduling Options

### Cron Expression Examples

```
0 9 * * *       Every day at 9:00 AM
0 */6 * * *     Every 6 hours
0 0 * * *       Every day at midnight
0 8 * * 1       Every Monday at 8:00 AM
*/30 * * * *    Every 30 minutes
0 */12 * * *    Every 12 hours
0 9 * * 1-5     Weekdays at 9:00 AM
```

### Manual Execution

```bash
# Run once immediately
npm run collect

# Start scheduler
node workflows/scheduler.js start

# Run immediately (with scheduler running)
node workflows/scheduler.js now
```

## Performance Considerations

### Typical Execution Time

```
Collection:     30-60 seconds
Summarization:  20-40 seconds (20 papers @ 1s delay)
Storage:        5-10 seconds
─────────────────────────────────────────────
Total:          ~1-2 minutes
```

### Optimization Tips

1. **Reduce papers per source**: Lower `MAX_PAPERS_PER_SOURCE`
2. **Parallel processing**: Already implemented for collection
3. **Cache results**: Store previously seen papers (TODO)
4. **Batch summarization**: Group papers by topic (TODO)

## Extension Points

### Adding New Paper Sources

1. Create new service in `/services`
2. Implement `searchPapers()` method
3. Add to workflow orchestrator
4. Update configuration

### Adding New Storage Options

1. Create new service in `/services`
2. Implement `save()` method
3. Add to workflow orchestrator
4. Update `.env.example`

### Customizing Summarization

Edit `services/summarizationService.js`:
- Modify prompt templates
- Adjust output format
- Add custom analysis fields

---

**For detailed setup and usage instructions, see [README.md](README.md)**
