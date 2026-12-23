const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const base=process.env.DEMO_BASE||'http://127.0.0.1:3187';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true,args:['--no-sandbox']});
 try{
  for(const [width,variant] of [[390,'wantok'],[1440,'raggiana']]){
   const p=await browser.newPage({viewport:{width,height:870},isMobile:width<600,hasTouch:width<600,reducedMotion:'reduce'});
   const btn=n=>p.getByRole('button',{name:n,exact:true});
   const h=n=>p.getByRole('heading',{name:n,exact:true}).waitFor({state:'visible',timeout:6500});
   await p.goto(base+'/'+variant,{waitUntil:'networkidle'});
   await p.getByRole('navigation',{name:'Self-Care',exact:true}).getByRole('button',{name:'Plans',exact:true}).click();
   await h('Plans');await btn('Gutpela Data').click();await btn('Compare').click();
   const boxes=['Compare K3 Gutpela Data K3.00','Compare K5 Gutpela Data K5.00'].map(name=>p.getByRole('checkbox',{name,exact:true}));
   for(const box of boxes)await box.check();
   await p.getByText('2 of 3 selected',{exact:true}).waitFor();
   await btn('K3 Gutpela Data · K3.00').focus();await btn('K3 Gutpela Data · K3.00').press('Enter');await btn('Choose plan K3 Gutpela Data · K3.00').click();await h('K3 Gutpela Data');
   await btn('Back').click();await h('Plans');
   for(const box of boxes)assert.ok(await box.isChecked(),'Back from a card must restore the comparison picks');
   await btn('Compare selected').click();await h('Compare plans');
   await btn('Choose K5 Gutpela Data').click();await h('K5 Gutpela Data');
   await p.evaluate(()=>window.history.back());await h('Compare plans');
   assert.equal(await btn('Choose K5 Gutpela Data').count(),1);
   assert.equal(await btn('Choose K3 Gutpela Data').count(),1);
   await btn('Back').click();await h('Plans');
   for(const box of boxes)assert.ok(await box.isChecked(),'Back from comparison must restore both picks');
   await btn('Filters').click();
   await p.getByLabel('Validity',{exact:true}).selectOption('7 Days');
   assert.equal(await p.locator('[data-catalogue-card="plan"]').count(),2);
   await btn('Filters').click();
   assert.equal(await p.getByLabel('Validity',{exact:true}).count(),0,'collapsed controls keep the card grid dominant');
   await btn('Compare selected').click();await h('Compare plans');
   await btn('Remove K3 Gutpela Data from comparison').click();
   assert.equal(await btn('Choose K3 Gutpela Data').count(),0);
   await btn('Back').click();await h('Plans');
   await btn('Filters').click();
   await p.getByLabel('Validity',{exact:true}).selectOption('Any');
   assert.equal(await boxes[0].isChecked(),false,'removal is reflected in the restored catalogue');
   assert.equal(await boxes[1].isChecked(),true);
   console.log(variant,width+'px: Back restores the comparison screen and selections; filters collapse without clearing');
   await p.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
