const { chromium } = require('playwright');

const directories = [
  {
    name: 'FutureTools',
    url: 'https://futuretools.io/submit',
    successUrl: '/submit/success',
    fields: async (page) => {
      await page.fill('input[name="name"], input[id="name"]', 'PagePulse v2');
      await page.fill('textarea[name="description"], textarea[id="description"]', 'AI-powered tool that analyzes competitor SaaS pages in 10 seconds, providing actionable strategic reports.');
      await page.fill('input[name="url"], input[id="url"]', 'https://pagepulse-v2.vercel.app');
      await page.selectOption('select[name="category"]', 'ai-productivity');
    }
  },
  {
    name: 'TAAFT',
    url: 'https://theresanaiforthat.com/submit',
    successUrl: '/submit',
    fields: async (page) => {
      await page.fill('input[placeholder*="tool name"]', 'PagePulse');
      await page.fill('textarea[placeholder*="description"]', 'AI competitor monitoring and intelligence reports for SaaS teams');
      await page.fill('input[placeholder*="URL"]', 'https://pagepulse-v2.vercel.app');
    }
  }
];

async function submitToDirectory(directory) {
  console.log(`Processing ${directory.name}...`);
  
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
  });
  const page = await context.newPage();
  
  try {
    await page.goto(directory.url, { waitUntil: 'networkidle', timeout: 30000 });
    
    // Check for CAPTCHA
    const captchaSelectors = [
      '.g-recaptcha',
      '[data-sitekey]',
      'iframe[src*="recaptcha"]',
      'text=CAPTCHA',
      'text=I\'m not a robot'
    ];
    
    for (const selector of captchaSelectors) {
      const hasCaptcha = await page.$(selector);
      if (hasCaptcha) {
        console.log(`❌ ${directory.name}: CAPTCHA detected, skipping`);
        await browser.close();
        return { success: false, error: 'CAPTCHA', skipped: true };
      }
    }
    
    // Fill form
    await directory.fields(page);
    
    // Submit (commented for safety - uncomment when ready)
    // await page.click('button[type="submit"], input[type="submit"]');
    // await page.waitForLoadState('networkidle');
    
    console.log(`✅ ${directory.name}: Form filled (manual submit required)`);
    await browser.close();
    return { success: true, message: 'Form filled' };
    
  } catch (error) {
    console.error(`❌ ${directory.name}: ${error.message}`);
    await browser.close();
    return { success: false, error: error.message };
  }
}

async function main() {
  console.log('🚀 Starting auto-directory submission...\n');
  
  const results = [];
  for (const dir of directories) {
    const result = await submitToDirectory(dir);
    results.push({ directory: dir.name, ...result });
    await new Promise(r => setTimeout(r, 5000)); // Delay between submissions
  }
  
  console.log('\n📊 Results:');
  console.table(results);
}

main().catch(console.error);
