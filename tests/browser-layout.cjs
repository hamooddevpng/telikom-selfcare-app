// Run against a built Next server with PLAYWRIGHT_MODULE and CHROMIUM_PATH set
// if playwright-core or Chromium is installed outside the project.
const assert = require('node:assert/strict');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright-core');
const base = process.env.DEMO_BASE || 'http://127.0.0.1:3187';
const variants=['raggiana','wantok'];
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined,headless:true,args:['--no-sandbox']});
 try{
  for(const width of [360,390,1024,1440]){
   for(const variant of variants){
    const page=await browser.newPage({viewport:{width,height:width<600?844:950},isMobile:width<600,hasTouch:width<600, reducedMotion:'reduce'});
    const failures=[];page.on('pageerror',e=>failures.push(String(e)));
    const button=(name,scope=page)=>scope.getByRole('button',{name,exact:true});
    const nav=name=>button(name,page.getByRole('navigation',{name:'Self-Care',exact:true}));
    const show=loc=>loc.waitFor({state:'visible',timeout:7000});
    const artwork=()=>page.locator('[data-artwork] img').evaluateAll(nodes=>nodes.length>0&&nodes.every(i=>i.complete&&i.naturalWidth>0));
    const text=txt=>page.getByText(txt,{exact:true});
    const dialog=()=>page.getByRole('dialog').or(page.getByRole('region',{name:/^(Recharge|Review transaction|Transaction receipt)$/}));
    await page.goto(base+'/'+variant,{waitUntil:'networkidle'});
    await show(page.getByRole('heading',{name:'Wantok',exact:true}));
    assert.equal(new URL(page.url()).pathname,'/','old route redirects to the sole portal');
    assert.equal(await page.locator('header').evaluate(el=>getComputedStyle(el).backgroundColor),'rgba(0, 0, 0, 0)','navbar is transparent');
    assert.equal(await page.locator('header').evaluate(el=>el.parentElement.querySelector('img[src="/demo-art/wide"]')!==null),'navbar shares wide Wantok banner');
    assert.equal(await artwork(),true,variant+' artwork loaded');
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'no horizontal overflow');
    for(const tab of ['Home','Recharge','Plans','Activity','More']){const box=await nav(tab).boundingBox();assert.ok(box&&box.y>=0&&box.y+box.height<=page.viewportSize().height,tab+' fixed and visible');}
    if(width>=1024){
     const n=await page.getByRole('navigation',{name:'Self-Care',exact:true}).boundingBox();
     const h=await page.getByRole('heading',{name:'Wantok',exact:true}).boundingBox();
     assert.ok(n.width>=170&&n.width<=260&&n.y>=h.y+h.height,'desktop has a dedicated navigation sidebar');
     const balance=await page.getByRole('region',{name:'Service balance'}).boundingBox();
     const quick=await page.getByRole('heading',{name:'Quick actions'}).boundingBox();
     assert.ok(balance.x+balance.width<quick.x&&Math.abs(balance.y-quick.y)<42,'desktop balance and quick actions are side by side');
    }
    if(process.env.SCREEN_OUT&&(width===390||width===1440))await page.screenshot({path:process.env.SCREEN_OUT+'/'+variant+'-'+width+'-home.png'});
    await button('Top up').click(); await show(dialog());await show(dialog().getByRole('heading',{name:'Top up airtime',exact:true}));
    assert.match(await dialog().getByRole('list',{name:'Transaction progress'}).locator('[aria-current=step]').innerText(),/1\s*Details/);
    const picks=[['Top up','topup'],['Voucher','voucher'],['Loan Me','loan'],['GetPawa','power'],['Transfer','transfer']];
    const drawn=new Set();
    for(const [name,key] of picks){
     await button(name,dialog()).click();
     const art=dialog().locator('[data-recharge-art="'+key+'"]');
     await show(art);
     const box=await art.boundingBox();
     assert.ok(box.width>=300&&box.height>=85,'service photo fills the banner');
     assert.equal(await art.locator('img').count(),0,'Recharge must not use a raster photo');
     const artScene=art.locator('svg [data-motion-scene="'+key+'"]');
     await show(artScene);
     drawn.add(await artScene.evaluate(el=>el.innerHTML));
    }
    assert.equal(drawn.size,5,'all five services have distinct vector illustrations');
    await button('Top up',dialog()).click();
    assert.equal(await page.getByRole('dialog',{name:'Recharge',exact:true}).count(),0,'Recharge is a page, not a modal');
    assert.ok(await nav('Home').evaluate(el=>{
     const r=el.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
     return hit===el||el.contains(hit);
    }),'site navigation is not covered by the Recharge page');
    await button('K5.00',dialog()).click();
    if(process.env.SCREEN_OUT&&(width===390||width===1440))await page.screenshot({path:process.env.SCREEN_OUT+'/'+variant+'-'+width+'-top-up.png'});
    await button('Review transaction',dialog()).click();await show(dialog().getByRole('heading',{name:'Review Airtime top-up',exact:true}));
    await show(dialog().locator('[data-recharge-art="topup"]'));
    await button('Back to edit',dialog()).click();assert.equal(await dialog().getByLabel('Amount (K)').inputValue(),'5');
    await button('Review transaction',dialog()).click();await button('Confirm transaction',dialog()).click();
    await show(dialog().getByRole('heading',{name:'Airtime top-up receipt',exact:true}));
    await show(dialog().locator('[data-recharge-art="topup"]'));
    await button('Done',dialog()).click();await show(text('K29.50'));
    await nav('More').click();await show(page.getByRole('heading',{name:'Menu',exact:true}));await page.getByRole('button',{name:/Help centre FAQs/}).click();
    await show(page.getByRole('heading',{name:'Help centre',exact:true}));await button('Back').click();await show(page.getByRole('heading',{name:'Menu',exact:true}));
    await nav('Plans').click();await button('K50 Gutpela Data · K50.00').click();await show(text('K20.50'));await button('Recharge this service').click();
    await show(dialog());await button('Review transaction',dialog()).click();await button('Confirm transaction',dialog()).click();await button('Return to selected plan',dialog()).click();
    await show(button('Review plan purchase'));await button('Review plan purchase').click();await show(dialog().getByRole('heading',{name:'Review K50 Gutpela Data',exact:true}));
    await button('Confirm transaction',dialog()).click();await show(dialog().getByRole('heading',{name:'K50 Gutpela Data receipt',exact:true}));await button('Done',dialog()).click();
    await nav('Home').click();await show(text('K0.00'));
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
     await nav('Home').click();await show(text('K0.00'));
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
