# 🚀 Quick Setup Guide

## Step-by-Step Setup Instructions

### 1. ✅ Install Dependencies (Already Done!)

```bash
npm install
```

### 2. 🔑 Configure API Keys

Edit the `.env` file and add your API credentials:

#### Required: Gemini API Key

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Click "Create API Key"
3. Copy the key and add to `.env`:
   ```
   GEMINI_API_KEY=your_actual_api_key_here
   ```

#### Optional: Google Sheets Integration

1. **Create Google Cloud Project**
   - Visit [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project or select existing one

2. **Enable Google Sheets API**
   - Go to "APIs & Services" > "Library"
   - Search "Google Sheets API" and click Enable

3. **Create Service Account**
   - Go to "APIs & Services" > "Credentials"
   - Click "Create Credentials" > "Service Account"
   - Fill in details and click "Create"
   - Click "Done" (no need to grant roles)
   - Click on the created service account
   - Go to "Keys" tab > "Add Key" > "Create new key"
   - Choose JSON format and download

4. **Extract Credentials from JSON**
   Open the downloaded JSON file and find:
   - `client_email` → This is your `GOOGLE_SERVICE_ACCOUNT_EMAIL`
   - `private_key` → This is your `GOOGLE_PRIVATE_KEY`

5. **Create Google Sheet**
   - Go to [Google Sheets](https://sheets.google.com)
   - Create a new spreadsheet
   - Click "Share" button
   - Add the service account email (from step 4) with "Editor" access
   - Copy the spreadsheet ID from URL: `https://docs.google.com/spreadsheets/d/[SPREADSHEET_ID]/edit`

6. **Update .env**
   ```
   USE_GOOGLE_SHEETS=true
   GOOGLE_SERVICE_ACCOUNT_EMAIL=your-service-account@project.iam.gserviceaccount.com
   GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYour\nPrivate\nKey\nHere\n-----END PRIVATE KEY-----\n"
   GOOGLE_SPREADSHEET_ID=your_spreadsheet_id_here
   ```

#### Optional: Notion Integration

1. **Create Notion Integration**
   - Go to [Notion Integrations](https://www.notion.so/my-integrations)
   - Click "+ New integration"
   - Give it a name (e.g., "Research Automation")
   - Select the workspace
   - Click "Submit"
   - Copy the "Internal Integration Token"

2. **Create Notion Database**
   - Open Notion and create a new page
   - Type `/database` and select "Table - Full page"
   - Name it "Research Papers"
   - Add these properties (columns):
     - **Title** (already exists - Title type)
     - **Field** (Select type) - Add options: "Microbiology", "Artificial Intelligence"
     - **Authors** (Text type)
     - **Published** (Date type)
     - **Link** (URL type)
     - **Status** (Select type) - Add options: "New", "Read", "Important"

3. **Connect Integration to Database**
   - Click the "..." menu in top right of your database
   - Click "Add connections"
   - Search for and select your integration

4. **Get Database ID**
   - Open your database as a full page
   - Look at the URL: `https://www.notion.so/[workspace]/[DATABASE_ID]?v=...`
   - Copy the DATABASE_ID (32 character string)

5. **Update .env**
   ```
   USE_NOTION=true
   NOTION_API_KEY=secret_your_integration_token_here
   NOTION_DATABASE_ID=your_database_id_here
   ```

### 3. 🧪 Test the Setup

#### Test arXiv Collection (No API key needed)
```bash
npm run test-arxiv
```
Expected: Should fetch 18 papers (9 microbiology + 9 AI)

#### Test AI Summarization (Requires Gemini API key)
```bash
node automation/aiSummarizer.js
```
Expected: Should generate an AI summary of a test paper

#### Test Google Sheets (Requires Google Sheets setup)
```bash
npm run test-sheets
```
Expected: Should create a new row in your spreadsheet

#### Test Notion (Requires Notion setup)
```bash
npm run test-notion
```
Expected: Should create a new page in your database

### 4. 🚀 Run the Workflow

#### One-time execution (recommended for first run)
```bash
npm run automation -- --now
```

This will:
1. Fetch latest papers from arXiv
2. Generate AI summaries
3. Save to Google Sheets (if enabled)
4. Save to Notion (if enabled)

#### Schedule daily execution
```bash
npm run automation -- --schedule
```

This will run the workflow daily at 9:00 AM (configurable in .env)

### 5. ⚙️ Customize Schedule (Optional)

Edit `.env` to change when the workflow runs:

```bash
# Run daily at 9 AM (default)
CRON_SCHEDULE=0 9 * * *

# Run every 6 hours
CRON_SCHEDULE=0 */6 * * *

# Run every Monday at 8:30 AM
CRON_SCHEDULE=30 8 * * 1

# Run immediately when scheduler starts
RUN_ON_START=true
```

## 🎯 Minimal Setup (Just to Test)

If you just want to test the basic functionality:

1. **Update .env with Gemini API key**
   ```
   GEMINI_API_KEY=your_actual_key_here
   USE_GOOGLE_SHEETS=false
   USE_NOTION=false
   ```

2. **Run the workflow**
   ```bash
   npm run automation -- --now
   ```

This will fetch papers and generate summaries without saving to external services.

## 📊 What Gets Saved

### Google Sheets Format
Each day creates a new sheet with columns:
- Date
- Field (Microbiology/AI)
- Title
- Authors
- Published Date
- Summary (original abstract)
- AI Insights (AI-generated summary)
- Link (arXiv page)
- PDF Link
- Categories

### Notion Format
Each paper becomes a page with:
- Title and metadata in properties
- Full abstract in content
- AI-generated insights
- Links to arXiv and PDF
- Categories as tags

## 🔍 Troubleshooting

### "Missing GEMINI_API_KEY"
- Check that `.env` file exists in project root
- Verify the API key is correct (no extra spaces)
- Get a new key from [Google AI Studio](https://makersuite.google.com/app/apikey)

### Google Sheets: "Missing credentials"
- Ensure all three variables are set: EMAIL, PRIVATE_KEY, SPREADSHEET_ID
- Check that private key includes the full content with BEGIN/END markers
- Verify spreadsheet is shared with service account email

### Notion: "Could not find database"
- Verify database ID is correct (32 characters)
- Ensure integration is connected to the database
- Check that integration token is valid

### No Papers Found
- Check internet connection
- arXiv API might be temporarily down (try again later)
- Try running with fewer categories

## 📞 Need Help?

Check the main README.md for more detailed documentation and examples.

## ✅ Verification Checklist

- [ ] Dependencies installed (`npm install`)
- [ ] `.env` file configured with at least `GEMINI_API_KEY`
- [ ] arXiv test passes (`npm run test-arxiv`)
- [ ] AI summarization test passes (if Gemini key is valid)
- [ ] Google Sheets test passes (if configured)
- [ ] Notion test passes (if configured)
- [ ] Full workflow runs successfully (`npm run automation -- --now`)

Once all checks pass, you're ready to schedule the automation! 🎉
