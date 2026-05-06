import puppeteer from 'puppeteer';

(async () => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  
  page.on('console', msg => console.log(`[${msg.type()}] ${msg.text()}`));
  page.on('pageerror', err => console.log('[PAGE ERROR]', err.message));
  
  console.log('Navigating to http://localhost:5173 ...');
  try {
    await page.goto('http://localhost:5173', { waitUntil: 'load', timeout: 5000 });
  } catch (e) {
    console.log('[GOTO ERROR]', e.message);
  }
  
  await new Promise(r => setTimeout(r, 2000));
  
  const content = await page.content();
  console.log('HTML length:', content.length);
  
  await browser.close();
})();
