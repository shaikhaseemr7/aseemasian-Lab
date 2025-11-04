import { Client } from '@notionhq/client';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Initialize Notion client
 * @returns {Client} Notion client instance
 */
function initializeNotion() {
  const NOTION_API_KEY = process.env.NOTION_API_KEY;
  
  if (!NOTION_API_KEY) {
    throw new Error('Missing NOTION_API_KEY in .env file');
  }
  
  const notion = new Client({ auth: NOTION_API_KEY });
  console.log('📝 Notion client initialized');
  
  return notion;
}

/**
 * Create a new page in Notion database
 * @param {Client} notion - Notion client
 * @param {string} databaseId - Database ID
 * @param {Object} paper - Paper object
 * @param {string} field - Field name
 * @returns {Promise<Object>} Created page
 */
async function createPaperPage(notion, databaseId, paper, field) {
  try {
    const page = await notion.pages.create({
      parent: { database_id: databaseId },
      properties: {
        Title: {
          title: [
            {
              text: {
                content: paper.title.substring(0, 2000) // Notion limit
              }
            }
          ]
        },
        Field: {
          select: {
            name: field
          }
        },
        Authors: {
          rich_text: [
            {
              text: {
                content: paper.authors.join(', ').substring(0, 2000)
              }
            }
          ]
        },
        Published: {
          date: {
            start: paper.published.split('T')[0]
          }
        },
        Link: {
          url: paper.link
        },
        Status: {
          select: {
            name: 'New'
          }
        }
      },
      children: [
        {
          object: 'block',
          type: 'heading_2',
          heading_2: {
            rich_text: [
              {
                type: 'text',
                text: {
                  content: 'Abstract'
                }
              }
            ]
          }
        },
        {
          object: 'block',
          type: 'paragraph',
          paragraph: {
            rich_text: [
              {
                type: 'text',
                text: {
                  content: paper.summary.substring(0, 2000)
                }
              }
            ]
          }
        },
        {
          object: 'block',
          type: 'heading_2',
          heading_2: {
            rich_text: [
              {
                type: 'text',
                text: {
                  content: 'AI Insights'
                }
              }
            ]
          }
        },
        {
          object: 'block',
          type: 'paragraph',
          paragraph: {
            rich_text: [
              {
                type: 'text',
                text: {
                  content: paper.aiSummary || 'Pending analysis...'
                }
              }
            ]
          }
        },
        {
          object: 'block',
          type: 'heading_2',
          heading_2: {
            rich_text: [
              {
                type: 'text',
                text: {
                  content: 'Links'
                }
              }
            ]
          }
        },
        {
          object: 'block',
          type: 'paragraph',
          paragraph: {
            rich_text: [
              {
                type: 'text',
                text: {
                  content: 'arXiv: ',
                }
              },
              {
                type: 'text',
                text: {
                  content: paper.link,
                  link: { url: paper.link }
                }
              }
            ]
          }
        },
        ...(paper.pdfLink ? [{
          object: 'block',
          type: 'paragraph',
          paragraph: {
            rich_text: [
              {
                type: 'text',
                text: {
                  content: 'PDF: ',
                }
              },
              {
                type: 'text',
                text: {
                  content: paper.pdfLink,
                  link: { url: paper.pdfLink }
                }
              }
            ]
          }
        }] : []),
        {
          object: 'block',
          type: 'divider',
          divider: {}
        },
        {
          object: 'block',
          type: 'callout',
          callout: {
            rich_text: [
              {
                type: 'text',
                text: {
                  content: `Categories: ${paper.categories.join(', ')}`
                }
              }
            ],
            icon: {
              emoji: '🏷️'
            }
          }
        }
      ]
    });
    
    return page;
    
  } catch (error) {
    console.error(`❌ Error creating page for "${paper.title}":`, error.message);
    throw error;
  }
}

/**
 * Save research papers to Notion
 * @param {Array} papers - Array of paper objects
 * @param {string} field - Field name
 * @returns {Promise<boolean>} Success status
 */
export async function savePapersToNotion(papers, field = 'Research') {
  try {
    console.log(`\n📝 Saving ${papers.length} papers to Notion...`);
    
    const notion = initializeNotion();
    const databaseId = process.env.NOTION_DATABASE_ID;
    
    if (!databaseId) {
      throw new Error('Missing NOTION_DATABASE_ID in .env file');
    }
    
    let successCount = 0;
    
    for (const paper of papers) {
      try {
        await createPaperPage(notion, databaseId, paper, field);
        successCount++;
        console.log(`✅ Saved: ${paper.title.substring(0, 60)}...`);
      } catch (error) {
        console.error(`❌ Failed to save: ${paper.title.substring(0, 60)}...`);
      }
    }
    
    console.log(`\n✅ Successfully saved ${successCount}/${papers.length} papers to Notion`);
    return successCount > 0;
    
  } catch (error) {
    console.error('❌ Error saving to Notion:', error.message);
    return false;
  }
}

/**
 * Save all research papers organized by field
 * @param {Object} papersData - Object with microbiology and ai arrays
 * @returns {Promise<boolean>} Success status
 */
export async function saveAllPapersToNotion(papersData) {
  try {
    const notion = initializeNotion();
    const databaseId = process.env.NOTION_DATABASE_ID;
    
    if (!databaseId) {
      throw new Error('Missing NOTION_DATABASE_ID in .env file');
    }
    
    let totalSuccess = 0;
    let totalPapers = 0;
    
    // Save microbiology papers
    if (papersData.microbiology && papersData.microbiology.length > 0) {
      console.log('\n📝 Saving Microbiology papers to Notion...');
      for (const paper of papersData.microbiology) {
        try {
          await createPaperPage(notion, databaseId, paper, 'Microbiology');
          totalSuccess++;
          console.log(`✅ Saved: ${paper.title.substring(0, 60)}...`);
        } catch (error) {
          console.error(`❌ Failed: ${paper.title.substring(0, 60)}...`);
        }
        totalPapers++;
      }
    }
    
    // Save AI papers
    if (papersData.ai && papersData.ai.length > 0) {
      console.log('\n📝 Saving AI papers to Notion...');
      for (const paper of papersData.ai) {
        try {
          await createPaperPage(notion, databaseId, paper, 'Artificial Intelligence');
          totalSuccess++;
          console.log(`✅ Saved: ${paper.title.substring(0, 60)}...`);
        } catch (error) {
          console.error(`❌ Failed: ${paper.title.substring(0, 60)}...`);
        }
        totalPapers++;
      }
    }
    
    console.log(`\n✅ Successfully saved ${totalSuccess}/${totalPapers} papers to Notion`);
    return totalSuccess > 0;
    
  } catch (error) {
    console.error('❌ Error saving to Notion:', error.message);
    return false;
  }
}

// Test function
if (import.meta.url === `file://${process.argv[1]}`) {
  console.log('🧪 Testing Notion Integration...\n');
  
  const testPapers = [{
    title: 'Test Paper: AI in Microbiology Research',
    authors: ['John Doe', 'Jane Smith'],
    published: new Date().toISOString(),
    summary: 'This is a test paper summary to verify Notion integration. It demonstrates how research papers are automatically collected and saved.',
    aiSummary: 'AI-generated insights: This paper explores the intersection of artificial intelligence and microbiology, presenting novel approaches to bacterial analysis.',
    link: 'https://arxiv.org/abs/test123',
    pdfLink: 'https://arxiv.org/pdf/test123.pdf',
    categories: ['cs.AI', 'q-bio.CB']
  }];
  
  savePapersToNotion(testPapers, 'Test')
    .then(success => {
      if (success) {
        console.log('\n✅ Notion test completed successfully!');
      } else {
        console.log('\n❌ Notion test failed');
      }
    })
    .catch(error => {
      console.error('❌ Test error:', error);
    });
}
