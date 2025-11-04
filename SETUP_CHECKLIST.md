# Setup Checklist

Use this checklist to ensure your automated research paper workflow is properly configured.

## ✅ Installation

- [ ] Node.js v18+ installed
- [ ] Dependencies installed (`npm install`)
- [ ] All services created in `/services` directory
- [ ] All workflows created in `/workflows` directory

## ✅ Required Configuration

- [ ] `.env` file created (copy from `.env.example`)
- [ ] `GEMINI_API_KEY` configured
  - Get from: https://makersuite.google.com/app/apikey
  - Test: `node -e "console.log(process.env.GEMINI_API_KEY)" && echo 'Loaded'`

## ✅ Optional Configuration

### Google Sheets Integration

- [ ] Google Cloud Project created
- [ ] Google Sheets API enabled
- [ ] Service Account created
- [ ] Service Account key downloaded
- [ ] Spreadsheet created and shared with service account
- [ ] `GOOGLE_SHEET_ID` set in `.env`
- [ ] `GOOGLE_SERVICE_ACCOUNT_EMAIL` set in `.env`
- [ ] `GOOGLE_PRIVATE_KEY` set in `.env`
- [ ] `ENABLE_GOOGLE_SHEETS=true` in `.env`

### Workflow Customization

- [ ] `MAX_PAPERS_PER_SOURCE` set (default: 5)
- [ ] `COLLECT_AI_PAPERS` configured (default: true)
- [ ] `COLLECT_MICROBIOLOGY_PAPERS` configured (default: true)
- [ ] `CRON_SCHEDULE` set (default: 0 9 * * *)

## ✅ Testing

### Test 1: Manual Collection

```bash
npm run collect
```

Expected output:
- Papers collected from arXiv and PubMed
- AI summaries generated
- JSON file created in `/output` directory
- (If enabled) Data saved to Google Sheets

### Test 2: Scheduler

```bash
node workflows/scheduler.js now
```

Expected output:
- Same as Test 1
- Scheduler starts successfully

### Test 3: Individual Services

```bash
# Test arXiv service
node -e "import('./services/arxivService.js').then(s => s.default.getAIPapers(2).then(console.log))"

# Test PubMed service
node -e "import('./services/pubmedService.js').then(s => s.default.getAIPapers(2).then(console.log))"

# Test summarization (requires papers)
# node -e "import('./services/summarizationService.js').then(s => s.default.summarizePaper({title:'Test',authors:[],summary:'Test abstract'}).then(console.log))"
```

## ✅ Verification

After running `npm run collect`, verify:

- [ ] `/output` directory created
- [ ] JSON file exists with today's date
- [ ] JSON file contains papers array
- [ ] Each paper has `aiSummary`, `methodology`, `impact`, `keywords`
- [ ] (If enabled) Google Sheet has new rows
- [ ] (If enabled) Daily Digests sheet updated

## ✅ Production Deployment

- [ ] `.env` file secured (not committed to git)
- [ ] `.gitignore` includes `.env` and `/output`
- [ ] Scheduler configured to run on server startup
- [ ] Logs monitored for errors
- [ ] Backups configured for critical data
- [ ] API quotas monitored

## Common Issues

### Issue: No papers collected

**Possible causes**:
- Network connectivity
- API endpoints temporarily unavailable
- Search queries returning no results

**Solutions**:
- Check internet connection
- Try again later
- Adjust search parameters in service files

### Issue: Summarization fails

**Possible causes**:
- Invalid `GEMINI_API_KEY`
- API quota exceeded
- Network issues

**Solutions**:
- Verify API key is correct
- Check quota at Google AI Studio
- Reduce `MAX_PAPERS_PER_SOURCE`

### Issue: Google Sheets not working

**Possible causes**:
- Invalid credentials
- Sheet not shared with service account
- API not enabled

**Solutions**:
- Verify all Google Sheets configuration steps
- Check service account has Editor access
- Enable Google Sheets API in Cloud Console

### Issue: Scheduler not running

**Possible causes**:
- Invalid cron expression
- Process killed/stopped
- Timezone mismatch

**Solutions**:
- Validate cron expression at crontab.guru
- Use process manager (PM2, systemd)
- Adjust for server timezone

## Support Resources

- **Main Documentation**: [README.md](README.md)
- **Quick Start**: [QUICKSTART.md](QUICKSTART.md)
- **Workflow Details**: [WORKFLOW.md](WORKFLOW.md)
- **Example Config**: [.env.example](.env.example)

## Next Steps

Once setup is complete:

1. Run first manual collection
2. Review results in `/output` or Google Sheets
3. Adjust configuration based on results
4. Start scheduler for automation
5. Monitor for a few days
6. Fine-tune settings as needed

---

**Congratulations!** Your automated research paper workflow is ready! 🎉
