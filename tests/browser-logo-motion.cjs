const assert = require('node:assert/strict');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright-core');

const base = process.env.DEMO_BASE || 'http://127.0.0.1:3189';
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH,
    args: ['--no-sandbox', '--disable-dev-shm-usage']});
  try {
    for (const [variant, width] of [['wantok',390], ['raggiana',1440]]) {
      for (const reducedMotion of ['no-preference', 'reduce']) {
        const page = await browser.newPage({viewport: {width, height: 900}, reducedMotion});
        await page.goto(base + '/' + variant, {waitUntil:'domcontentloaded'});
        const logo = page.getByRole('img', {name: 'Telikom', exact: true});
        const loaded = await logo.evaluate(async img => {
          await img.decode();
          return img.currentSrc;
        });
        const animated = reducedMotion === 'no-preference';
        assert.ok(loaded.endsWith(animated ? '/logo-light-animated.svg' : '/logo-light.svg'));
        const early = await logo.screenshot();
        await delay(1850);
        const finished = await logo.screenshot();
        assert.equal(early.equals(finished), !animated, 'reduced motion displays immediately while regular mode draws the logo');
        await page.getByRole('navigation', {name:'Self-Care'}).getByRole('button', {name:'Plans'}).click();
        await page.getByRole('heading', {name:'Plans', exact:true}).waitFor();
        assert.ok((await logo.screenshot()).equals(finished), 'tab navigation does not replay the entrance');
        console.log(variant, width, reducedMotion, 'logo entrance and tab navigation verified');
        await page.close();
      }
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
