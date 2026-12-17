const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const base=process.env.DEMO_BASE||'http://127.0.0.1:3187';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true,args:['--no-sandbox']});
 try{
  for(const [width,variant] of [[390,'wantok'],[1440,'raggiana']]){
   const p=await browser.newPage({viewport:{width,height:870},isMobile:width<600,hasTouch:width<600,reducedMotion:'reduce'});
   const button=(name,root=p)=>root.getByRole('button',{name,exact:true});
   const heading=name=>p.getByRole('heading',{name,exact:true}).waitFor({state:'visible',timeout:6500});
   const nav=name=>button(name,p.getByRole('navigation',{name:'Self-Care',exact:true}));
   const refresh=()=>p.reload({waitUntil:'networkidle'});
   const dialog=name=>p.getByRole('dialog',{name,exact:true}).or(p.getByRole('region',{name,exact:true}));
   await p.goto(base+'/'+variant,{waitUntil:'networkidle'});
   await nav('Plans').click();await heading('Plans');
   await button('Gutpela Data').click();
   await p.getByRole('searchbox',{name:'Search plans',exact:true}).fill('40 GB');
   await refresh();await heading('Plans');
   assert.equal(await p.getByRole('searchbox',{name:'Search plans',exact:true}).inputValue(),'40 GB');
   assert.equal(await p.locator('[data-catalogue-card="plan"]').count(),1);
   await button('K50 Gutpela Data · K50.00').click();await heading('K50 Gutpela Data');
   await refresh();await heading('K50 Gutpela Data');
   await button('Recharge this service').click();await heading('Top up airtime');
   await refresh();await heading('Top up airtime');
   assert.equal(new URL(p.url()).searchParams.get('screen'),'recharge');
   assert.ok(await nav('Home').evaluate(el=>{
    const r=el.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
    return hit===el||el.contains(hit);
   }),'bottom or desktop navigation remains tappable');
   assert.equal(await dialog('Recharge').getByLabel('Amount (K)',{exact:true}).inputValue(),'25.5');
   await button('Review transaction',dialog('Recharge')).click();await heading('Review Airtime top-up');
   await refresh();await heading('Review Airtime top-up');
   await button('Confirm transaction',dialog('Review transaction')).click();await heading('Airtime top-up receipt');
   await refresh();await heading('Airtime top-up receipt');
   assert.equal(await button('Confirm transaction').count(),0,'refresh never brings back an already-submitted confirmation');
   await button('Return to selected plan',dialog('Transaction receipt')).click();await heading('K50 Gutpela Data');
   await button('Back').click();await heading('Plans');
   assert.equal(await p.getByRole('searchbox',{name:'Search plans',exact:true}).inputValue(),'40 GB');
   await button('Clear filters').click();await button('Gutpela Data').click();await button('Compare').click();
   for(const name of ['Compare K3 Gutpela Data K3.00','Compare K5 Gutpela Data K5.00'])await p.getByRole('checkbox',{name,exact:true}).check();
   await button('Compare selected').click();await heading('Compare plans');
   await refresh();await heading('Compare plans');
   assert.equal(await button('Choose K3 Gutpela Data').count(),1);
   assert.equal(await button('Choose K5 Gutpela Data').count(),1);
   await p.evaluate(()=>window.history.back());await heading('Plans');
   await p.getByText('2 of 3 selected',{exact:true}).waitFor();
   await nav('Recharge').click();await heading('Top up airtime');
   await button('Voucher',dialog('Recharge')).click();await heading('Voucher');
   await dialog('Recharge').getByLabel('Voucher code',{exact:true}).fill('987654321098');
   await refresh();await heading('Voucher');
   assert.equal(await dialog('Recharge').getByLabel('Voucher code',{exact:true}).inputValue(),'','unrecognized voucher numbers must not be persisted');
   console.log(variant,width+'px: refresh preserves catalogue, checkout, receipt, comparison and Back');
   await p.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
