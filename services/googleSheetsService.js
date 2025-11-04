import { google } from 'googleapis';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Service for integrating with Google Sheets API
 */
class GoogleSheetsService {
  constructor() {
    this.spreadsheetId = process.env.GOOGLE_SHEET_ID;
    this.auth = null;
    this.sheets = null;
  }

  /**
   * Initialize Google Sheets API authentication
   */
  async initialize() {
    try {
      // Using service account authentication
      if (process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL && process.env.GOOGLE_PRIVATE_KEY) {
        this.auth = new google.auth.GoogleAuth({
          credentials: {
            client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
            private_key: process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n')
          },
          scopes: ['https://www.googleapis.com/auth/spreadsheets']
        });
      } else {
        console.warn('Google Sheets credentials not found. Skipping initialization.');
        return false;
      }

      this.sheets = google.sheets({ version: 'v4', auth: this.auth });
      return true;
    } catch (error) {
      console.error('Error initializing Google Sheets:', error.message);
      return false;
    }
  }

  /**
   * Create or update sheet headers
   */
  async setupSheet(sheetName = 'Research Papers') {
    if (!this.sheets) {
      console.log('Google Sheets not initialized. Skipping setup.');
      return;
    }

    try {
      // Check if sheet exists
      const spreadsheet = await this.sheets.spreadsheets.get({
        spreadsheetId: this.spreadsheetId
      });

      const sheetExists = spreadsheet.data.sheets.some(
        sheet => sheet.properties.title === sheetName
      );

      if (!sheetExists) {
        // Create new sheet
        await this.sheets.spreadsheets.batchUpdate({
          spreadsheetId: this.spreadsheetId,
          requestBody: {
            requests: [{
              addSheet: {
                properties: { title: sheetName }
              }
            }]
          }
        });
      }

      // Set up headers
      const headers = [
        'Date Added',
        'Title',
        'Authors',
        'Source',
        'Published Date',
        'Link',
        'AI Summary',
        'Methodology',
        'Impact',
        'Keywords',
        'Categories'
      ];

      await this.sheets.spreadsheets.values.update({
        spreadsheetId: this.spreadsheetId,
        range: `${sheetName}!A1:K1`,
        valueInputOption: 'RAW',
        requestBody: {
          values: [headers]
        }
      });

      // Format header row
      const sheetId = spreadsheet.data.sheets.find(
        sheet => sheet.properties.title === sheetName
      ).properties.sheetId;

      await this.sheets.spreadsheets.batchUpdate({
        spreadsheetId: this.spreadsheetId,
        requestBody: {
          requests: [{
            repeatCell: {
              range: {
                sheetId: sheetId,
                startRowIndex: 0,
                endRowIndex: 1
              },
              cell: {
                userEnteredFormat: {
                  backgroundColor: { red: 0.2, green: 0.2, blue: 0.2 },
                  textFormat: {
                    foregroundColor: { red: 1, green: 1, blue: 1 },
                    bold: true
                  }
                }
              },
              fields: 'userEnteredFormat(backgroundColor,textFormat)'
            }
          }]
        }
      });

      console.log(`Sheet "${sheetName}" set up successfully`);
    } catch (error) {
      console.error('Error setting up sheet:', error.message);
    }
  }

  /**
   * Add papers to Google Sheet
   * @param {Array} papers - Array of paper objects with insights
   * @param {string} sheetName - Name of the sheet
   */
  async addPapers(papers, sheetName = 'Research Papers') {
    if (!this.sheets) {
      console.log('Google Sheets not initialized. Skipping paper addition.');
      return;
    }

    try {
      const rows = papers.map(paper => [
        new Date().toISOString().split('T')[0], // Date Added
        paper.title || '',
        Array.isArray(paper.authors) ? paper.authors.join(', ') : paper.authors || '',
        paper.id.startsWith('pubmed') ? 'PubMed' : 'arXiv',
        paper.published ? new Date(paper.published).toISOString().split('T')[0] : '',
        paper.link || '',
        paper.aiSummary || paper.summary || '',
        paper.methodology || '',
        paper.impact || '',
        Array.isArray(paper.keywords) ? paper.keywords.join(', ') : '',
        Array.isArray(paper.categories) ? paper.categories.join(', ') : ''
      ]);

      await this.sheets.spreadsheets.values.append({
        spreadsheetId: this.spreadsheetId,
        range: `${sheetName}!A:K`,
        valueInputOption: 'RAW',
        requestBody: {
          values: rows
        }
      });

      console.log(`Added ${papers.length} papers to sheet "${sheetName}"`);
    } catch (error) {
      console.error('Error adding papers to sheet:', error.message);
      throw error;
    }
  }

  /**
   * Add daily digest to a separate sheet
   */
  async addDailyDigest(digest, paperCount) {
    if (!this.sheets) {
      console.log('Google Sheets not initialized. Skipping digest addition.');
      return;
    }

    try {
      const sheetName = 'Daily Digests';

      // Create sheet if it doesn't exist
      const spreadsheet = await this.sheets.spreadsheets.get({
        spreadsheetId: this.spreadsheetId
      });

      const sheetExists = spreadsheet.data.sheets.some(
        sheet => sheet.properties.title === sheetName
      );

      if (!sheetExists) {
        await this.sheets.spreadsheets.batchUpdate({
          spreadsheetId: this.spreadsheetId,
          requestBody: {
            requests: [{
              addSheet: {
                properties: { title: sheetName }
              }
            }]
          }
        });

        // Add headers
        await this.sheets.spreadsheets.values.update({
          spreadsheetId: this.spreadsheetId,
          range: `${sheetName}!A1:C1`,
          valueInputOption: 'RAW',
          requestBody: {
            values: [['Date', 'Paper Count', 'Daily Digest']]
          }
        });
      }

      // Add digest
      await this.sheets.spreadsheets.values.append({
        spreadsheetId: this.spreadsheetId,
        range: `${sheetName}!A:C`,
        valueInputOption: 'RAW',
        requestBody: {
          values: [[
            new Date().toISOString().split('T')[0],
            paperCount,
            digest
          ]]
        }
      });

      console.log('Daily digest added successfully');
    } catch (error) {
      console.error('Error adding daily digest:', error.message);
    }
  }
}

export default new GoogleSheetsService();
