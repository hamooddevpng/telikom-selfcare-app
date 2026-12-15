// Run against a built Next server with PLAYWRIGHT_MODULE and CHROMIUM_PATH set
// if playwright-core or Chromium is installed outside the project.
const assert = require('node:assert/strict');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright-core');
const base = process.env.DEMO_BASE || 'http://127.0.0.1:3187';
const variants=['raggiana','wantok'];
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined,headless:true,args:['--no-sandbox']});
 try{
  for(const width of [360,390,1280]){
   for(const variant of variants){
    const page=await browser.newPage({viewport:{width,height:width<600?844:950},isMobile:width<600,hasTouch:width<600, reducedMotion:'reduce'});
    const failures=[];page.on('pageerror',e=>failures.push(String(e)));
    const button=(name,scope=page)=>scope.getByRole('button',{name,exact:true});
    const nav=name=>button(name,page.getByRole('navigation',{name:'Self-Care',exact:true}));
    const show=loc=>loc.waitFor({state:'visible',timeout:7000});
    const artwork=()=>page.locator('[data-artwork] img').evaluateAll(nodes=>nodes.every(i=>i.complete&&i.naturalWidth>0));
    const text=txt=>page.getByText(txt,{exact:true});
    const dialog=()=>page.getByRole('dialog');
    await page.goto(base+'/'+variant,{waitUntil:'networkidle'});
    await show(page.getByRole('heading',{name:variant==='wantok'?'Wantok':'Raggiana',exact:true}));
    assert.equal(await artwork(),true,variant+' artwork loaded');
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'no horizontal overflow');
    for(const tab of ['Home','Recharge','Plans','Activity','More']){const box=await nav(tab).boundingBox();assert.ok(box&&box.y>=0&&box.y+box.height<=page.viewportSize().height,tab+' fixed and visible');}
    if(process.env.SCREEN_OUT&&width===390)await page.screenshot({path:process.env.SCREEN_OUT+'/'+variant+'-home.png'});
    await button('Top up').click(); await show(dialog());await show(dialog().getByRole('heading',{name:'Top up airtime',exact:true}));
    assert.match(await dialog().getByRole('list',{name:'Transaction progress'}).locator('[aria-current=step]').innerText(),/1\s*Details/);
    await button('K5.00',dialog()).click();
    if(process.env.SCREEN_OUT&&width===390)await page.screenshot({path:process.env.SCREEN_OUT+'/'+variant+'-top-up.png'});
    await button('Review transaction',dialog()).click();await show(dialog().getByRole('heading',{name:'Review Airtime top-up',exact:true}));
    await button('Back to edit',dialog()).click();assert.equal(await dialog().getByLabel('Amount (K)').inputValue(),'5');
    await button('Review transaction',dialog()).click();await button('Confirm transaction',dialog()).click();
    await show(dialog().getByRole('heading',{name:'Airtime top-up receipt',exact:true}));
    await button('Done',dialog()).click();await show(text('K29.50'));
    await nav('More').click();await show(page.getByRole('heading',{name:'Menu',exact:true}));await page.getByRole('button',{name:/Help centre FAQs/}).click();
    await show(page.getByRole('heading',{name:'Help centre',exact:true}));await button('Back').click();await show(page.getByRole('heading',{name:'Menu',exact:true}));
    await nav('Plans').click();await button('Monthly Data · K50.00').click();await show(text('K20.50'));await button('Recharge this service').click();
    await show(dialog());await button('Review transaction',dialog()).click();await button('Confirm transaction',dialog()).click();await button('Return to selected plan',dialog()).click();
    await show(button('Review plan purchase'));await button('Review plan purchase').click();await show(dialog().getByRole('heading',{name:'Review Monthly Data',exact:true}));
    await button('Confirm transaction',dialog()).click();await show(dialog().getByRole('heading',{name:'Monthly Data receipt',exact:true}));await button('Done',dialog()).click();
    await nav('Home').click();await show(text('K29.50'));
    if(width===390){
     await button('Your services').click();await show(text('My services'));
     await button('Link a service').click();
     await page.getByLabel('Service number',{exact:true}).fill('70000007');
     await page.getByLabel('Nickname',{exact:true}).fill('Family mobile');
     await button('Get demo code').click();
     await page.getByLabel('Verification code',{exact:true}).fill('123456');
     await button('Verify and link').click();await show(text('Service linked and active.'));
     await button('Unlink Family mobile').click();await button('Cancel').click();
     await button('Unlink Family mobile').click();await button('Unlink service').click();
     await page.getByText('Test settings',{exact:true}).click();
     await page.getByRole('checkbox',{name:'Enable checkout test controls'}).check();
     await nav('Recharge').click();await button('Review transaction',dialog()).click();
     await dialog().getByRole('combobox',{name:'Simulated outcome'}).selectOption('declined');
     await button('Confirm transaction',dialog()).click();await show(text('Declined · No charge').first());
     await button('Review retry',dialog()).click();
     await dialog().getByRole('combobox',{name:'Simulated outcome'}).selectOption('pending');
     await button('Confirm transaction',dialog()).click();await show(text('Not applied'));
     await button('Find in Activity',dialog()).click();await show(text(/Awaiting confirmation/).first());
     await nav('Home').click();await show(text('K29.50'));
     await button('Your services').click();await button('Sign out').click();
     await button('Get demo code').click();await page.getByLabel('Demo code',{exact:true}).fill('123456');
     await button('Verify and continue').click();await show(text('My services'));
     console.log(variant,'390px account verification, decline/retry and pending receipts');
    }
    assert.deepEqual(failures,[],variant+' has no client exceptions');
    console.log(variant,width+'px','artwork, five fixed tabs, More and Back; top up/edit/receipt; recharge and return to plan');
    await page.close();
   }
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
