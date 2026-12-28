const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const base=process.env.DEMO_BASE||'http://127.0.0.1:3189';
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 try{
  for(const width of [390,1440])for(const variant of ['raggiana','wantok']){
   const page=await browser.newPage({viewport:{width,height:850},isMobile:width===390,hasTouch:width===390});
   const errors=[];page.on('pageerror',e=>errors.push(String(e)));
   await page.goto(base+'/'+variant,{waitUntil:'networkidle'});
   const button=name=>page.getByRole('button',{name,exact:true});
   const heading=name=>page.getByRole('heading',{name,exact:true}).waitFor({state:'visible',timeout:7000});
   const nav=name=>page.getByRole('navigation',{name:'Self-Care',exact:true}).getByRole('button',{name,exact:true});
   assert.equal(await button('Notifications').count(),0,'Empty notification bell must not be shown');
   const picker=page.getByRole('combobox',{name:'Active service',exact:true});
   for(const number of ['70000002','70000003']){
    await picker.selectOption(number);
    assert.equal(await button('View bill').count(),0,'Non-prepaid dashboards must not link to fake bills');
    assert.equal(await page.getByText('Outstanding balance',{exact:true}).count(),0);
    await button('View usage').click();await page.getByRole('heading',{name:/^Usage: /}).waitFor({state:'visible'});
    await button('Back').click();
   }
   await picker.selectOption('70000001');
   await nav('More').click();await heading('Menu');
   const rows=await page.getByRole('button',{name:/^(My account|Usage|Help centre|Billing) /}).allTextContents();
   assert.equal(rows.length,3);
   assert.ok(rows.every(text=>!text.includes('Billing')));
   await page.getByRole('button',{name:/^Help centre FAQs/}).click();await heading('Help centre');
   assert.equal(await button('Open guided help').count(),0,'FAQs should not be duplicated by a simulated bot');
   await heading('How would you like to get help?');
   await page.getByRole('button',{name:/I'm more comfortable Calling/}).click();
   await heading('Let’s get you talking.');
   assert.equal(await page.getByRole('link',{name:'Call 1555',exact:true}).getAttribute('href'),'tel:1555');
   assert.equal(await page.locator('a[href^="mailto:"]').count(),0);
   await button('Change how I get help').click();
   await page.getByRole('button',{name:/I'm more comfortable Emailing/}).click();
   await heading('Let’s find the right inbox.');
   assert.equal(await page.locator('a[href="mailto:customercare@telikom.com.pg"]').count(),1);
   assert.equal(await page.locator('a[href^="tel:"]').count(),0);
   await button('Change how I get help').click();
   await page.getByRole('button',{name:/I'm more comfortable Texting/}).click();
   assert.equal(await page.getByRole('link',{name:'Open enquiry form',exact:true}).getAttribute('href'),'https://www.telikom.com.pg/contact/');
   await button('Change how I get help').click();
   await page.getByRole('button',{name:/I'm more comfortable Visiting a store/}).click();
   await page.getByRole('link',{name:'Open store locator',exact:true}).waitFor({state:'visible'});
   await button('Change how I get help').click();
   await page.getByRole('button',{name:/I'm more comfortable Finding answers myself/}).click();
   await page.getByRole('searchbox',{name:'Search help'}).fill('pending');
   await page.getByText('What happens if a payment is pending?',{exact:true}).waitFor({state:'visible'});
   await button('Back').click();await heading('Menu');
   await page.getByRole('button',{name:/^My account Switch/}).click();await heading('My account');
   await button('Link a service').click();
   assert.equal(await page.getByLabel('Billing preference').count(),0);
   await button('Cancel linking').click();
   await nav('Recharge').click();await heading('Top up airtime');
   await nav('Plans').click();await heading('Plans');
   await nav('Activity').click();await heading('Activity');
   // A tab left open before deployment can contain removed views in its history.
   for(const [retired,replacement] of [['Notifications','Activity'],['Billing','Usage: My mobile']]){
    await page.evaluate(({retired,variant})=>{
     const {session,id}=history.state.__telikomView;
     const key='telikom-tab-v1:'+variant+':'+session;
     const record=JSON.parse(sessionStorage.getItem(key));
     record.entries.find(entry=>entry[0]===id)[1].view.section=retired;
     sessionStorage.setItem(key,JSON.stringify(record));
    },{retired,variant});
    await page.reload({waitUntil:'networkidle'});await heading(replacement);
    assert.equal(await page.getByRole('dialog').count(),0);
   }
   assert.deepEqual(errors,[]);
   console.log(variant,width+'px','only useful menu entries; service switching, usage, help, account, Recharge, Plans and Activity');
   await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
