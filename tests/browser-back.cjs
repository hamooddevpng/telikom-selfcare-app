const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const base=process.env.DEMO_BASE||'http://127.0.0.1:3187';
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 try{
  for(const width of [390,1440])for(const variant of ['raggiana','wantok']){
   const page=await browser.newPage({viewport:{width,height:850},isMobile:width===390,hasTouch:width===390});
   const errors=[];page.on('pageerror',e=>errors.push(String(e)));
   await page.goto(base+'/'+variant,{waitUntil:'networkidle'});
   const button=(name,scope=page)=>scope.getByRole('button',{name,exact:true});
   const heading=name=>page.getByRole('heading',{name,exact:true}).waitFor({state:'visible',timeout:7000});
   const nav=name=>button(name,page.getByRole('navigation',{name:'Self-Care',exact:true}));
   const dialog=name=>page.getByRole('dialog',{name,exact:true}).or(page.getByRole('region',{name,exact:true}));
   const backBrowser=()=>page.evaluate(()=>window.history.back());
   const forwardBrowser=()=>page.evaluate(()=>window.history.forward());
   await nav('Plans').click();await heading('Plans');
   await page.getByRole('searchbox',{name:'Search plans',exact:true}).fill('K50');
   await nav('More').click();await heading('Menu');
   await page.getByRole('button',{name:/Help centre FAQs/}).click();await heading('Help centre');
   await button('Back').click();await heading('Menu');
   await button('Back').click();await heading('Plans');
   assert.equal(await page.getByRole('searchbox',{name:'Search plans',exact:true}).inputValue(),'K50');
   await forwardBrowser();await heading('Menu');
   await backBrowser();await heading('Plans');

   await button('K50 Gutpela Data · K50.00').click();await heading('K50 Gutpela Data');
   await button('Recharge this service').click();await heading('Top up airtime');
   const amount=dialog('Recharge').getByLabel('Amount (K)');
   await button('K5.00',dialog('Recharge')).click();
   await button('Review transaction',dialog('Recharge')).click();await heading('Review Airtime top-up');
   await backBrowser();await heading('Top up airtime');
   assert.equal(await amount.inputValue(),'5');
   await forwardBrowser();await heading('Review Airtime top-up');
   await button('Back to details',dialog('Review transaction')).click();await heading('Top up airtime');
   assert.equal(await amount.inputValue(),'5');
   await page.keyboard.press('Escape');await heading('K50 Gutpela Data');
   await page.getByText('Airtime shortfall:',{exact:false}).waitFor({state:'visible'});
   await button('Back').click();await heading('Plans');
   assert.equal(await page.getByRole('searchbox',{name:'Search plans',exact:true}).inputValue(),'K50');


   await nav('Recharge').click();await heading('Top up airtime');
   await button('K5.00',dialog('Recharge')).click();
   await button('Review transaction',dialog('Recharge')).click();await heading('Review Airtime top-up');
   await button('Confirm transaction',dialog('Review transaction')).click();await heading('Airtime top-up receipt');
   await backBrowser();await heading('Top up airtime');
   await forwardBrowser();await heading('Airtime top-up receipt');
   assert.equal(await button('Confirm transaction',dialog('Transaction receipt')).count(),0,'Back/Forward must not reopen a completed review');
   await button('Done',dialog('Transaction receipt')).click();await heading('Plans');
   await nav('Activity').click();await heading('Activity');
   assert.equal(await button('Open receipt').count(),1,'only one receipt after navigation');
   await button('Open receipt').click();await heading('Airtime top-up receipt');
   await backBrowser();await heading('Activity');
   assert.equal(await page.getByRole('dialog').count(),0);
   await backBrowser();await heading('Plans');
   assert.deepEqual(errors,[]);
   console.log(variant,width+'px','screen Back, browser Back/Forward, Escape, form and plan preserved, no resubmission');
   await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
