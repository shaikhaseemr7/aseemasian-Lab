import { GoogleSpreadsheet } from 'google-spreadsheet';
import { JWT } from 'google-auth-library';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Initialize Google Sheets connection
 * @returns {Promise<GoogleSpreadsheet>} Authenticated spreadsheet instance
 */
async function initializeSheet() {
  try {
    const GOOGLE_SERVICE_ACCOUNT_EMAIL = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
    const GOOGLE_PRIVATE_KEY = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n');
    const SPREADSHEET_ID = process.env.GOOGLE_SPREADSHEET_ID;
    
    if (!GOOGLE_SERVICE_ACCOUNT_EMAIL || !GOOGLE_PRIVATE_KEY || !SPREADSHEET_ID) {
      throw new Error('Missing Google Sheets credentials in .env file');
    }
    
    const serviceAccountAuth = new JWT({
      email: GOOGLE_SERVICE_ACCOUNT_EMAIL,
      key: GOOGLE_PRIVATE_KEY,
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });
    
    const doc = new GoogleSpreadsheet(SPREADSHEET_ID, serviceAccountAuth);
    await doc.loadInfo();
    
    console.log(`📊 Connected to Google Sheet: ${doc.title}`);
    return doc;
    
  } catch (error) {
    console.error('❌ Error initializing Google Sheets:', error.message);
    throw error;
  }
}

/**
 * Get or create a sheet for today's date
 * @param {GoogleSpreadsheet} doc - Spreadsheet instance
 * @returns {Promise<Object>} Sheet object
 */
async function getOrCreateTodaySheet(doc) {
  const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
  const sheetTitle = `Research_${today}`;
  
  let sheet = doc.sheetsByTitle[sheetTitle];
  
  if (!sheet) {
    console.log(`📄 Creating new sheet: ${sheetTitle}`);
    sheet = await doc.addSheet({
      title: sheetTitle,
      headerValues: [
        'Date',
        'Field',
        'Title',
        'Authors',
        'Published',
        'Summary',
        'AI Insights',
        'Link',
        'PDF Link',
        'Categories'
      ]
    });
  } else {
    console.log(`📄 Using existing sheet: ${sheetTitle}`);
  }
  
  return sheet;
}

/**
 * Save research papers to Google Sheets
 * @param {Array} papers - Array of paper objects with summaries
 * @param {string} field - Field name (e.g., 'Microbiology', 'AI')
 * @returns {Promise<boolean>} Success status
 */
export async function savePapersToGoogleSheets(papers, field = 'Research') {
  try {
    console.log(`\n📊 Saving ${papers.length} papers to Google Sheets...`);
    
    const doc = await initializeSheet();
    const sheet = await getOrCreateTodaySheet(doc);
    
    const rows = papers.map(paper => ({
      Date: new Date().toISOString(),
      Field: field,
      Title: paper.title,
      Authors: paper.authors.join(', '),
      Published: paper.published,
      Summary: paper.summary.substring(0, 500), // Limit length
      'AI Insights': paper.aiSummary || 'Pending',
      Link: paper.link,
      'PDF Link': paper.pdfLink || '',
      Categories: paper.categories.join(', ')
    }));
    
    await sheet.addRows(rows);
    
    console.log(`✅ Successfully saved ${papers.length} papers to Google Sheets`);
    return true;
    
  } catch (error) {
    console.error('❌ Error saving to Google Sheets:', error.message);
    return false;
  }
}

/**
 * Save all research papers organized by field
 * @param {Object} papersData - Object with microbiology and ai arrays
 * @returns {Promise<boolean>} Success status
 */
export async function saveAllPapersToSheets(papersData) {
  try {
    const doc = await initializeSheet();
    const sheet = await getOrCreateTodaySheet(doc);
    
    const allRows = [];
    
    // Add microbiology papers
    if (papersData.microbiology && papersData.microbiology.length > 0) {
      papersData.microbiology.forEach(paper => {
        allRows.push({
          Date: new Date().toISOString(),
          Field: 'Microbiology',
          Title: paper.title,
          Authors: paper.authors.join(', '),
          Published: paper.published,
          Summary: paper.summary.substring(0, 500),
          'AI Insights': paper.aiSummary || 'Pending',
          Link: paper.link,
          'PDF Link': paper.pdfLink || '',
          Categories: paper.categories.join(', ')
        });
      });
    }
    
    // Add AI papers
    if (papersData.ai && papersData.ai.length > 0) {
      papersData.ai.forEach(paper => {
        allRows.push({
          Date: new Date().toISOString(),
          Field: 'Artificial Intelligence',
          Title: paper.title,
          Authors: paper.authors.join(', '),
          Published: paper.published,
          Summary: paper.summary.substring(0, 500),
          'AI Insights': paper.aiSummary || 'Pending',
          Link: paper.link,
          'PDF Link': paper.pdfLink || '',
          Categories: paper.categories.join(', ')
        });
      });
    }
    
    if (allRows.length > 0) {
      await sheet.addRows(allRows);
      console.log(`✅ Successfully saved ${allRows.length} papers to Google Sheets`);
      return true;
    } else {
      console.log('⚠️  No papers to save');
      return false;
    }
    
  } catch (error) {
    console.error('❌ Error saving to Google Sheets:', error.message);
    return false;
  }
}

// Test function
if (import.meta.url === `file://${process.argv[1]}`) {
  console.log('🧪 Testing Google Sheets Integration...\n');
  
  const testPapers = [{
    title: 'Test Paper: AI in Microbiology',
    authors: ['John Doe', 'Jane Smith'],
    published: new Date().toISOString(),
    summary: 'This is a test paper summary to verify Google Sheets integration.',
    aiSummary: 'AI-generated insights about this research paper.',
    link: 'https://arxiv.org/abs/test123',
    pdfLink: 'https://arxiv.org/pdf/test123.pdf',
    categories: ['cs.AI', 'q-bio.CB']
  }];
  
  savePapersToGoogleSheets(testPapers, 'Test')
    .then(success => {
      if (success) {
        console.log('\n✅ Google Sheets test completed successfully!');
      } else {
        console.log('\n❌ Google Sheets test failed');
      }
    })
    .catch(error => {
      console.error('❌ Test error:', error);
    });
}
