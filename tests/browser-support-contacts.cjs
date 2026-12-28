const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const base=process.env.DEMO_BASE||'http://127.0.0.1:3187';
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage','--ignore-certificate-errors',...(base.startsWith('https:')&&process.env.HTTPS_PROXY?['--proxy-server='+process.env.HTTPS_PROXY]:[])]});
 try{
  for(const width of [390,1440]){
   const p=await browser.newPage({viewport:{width,height:850},isMobile:width<600,hasTouch:width<600,reducedMotion:'reduce',ignoreHTTPSErrors:true});
   p.setDefaultTimeout(20000);
   const section=p.getByRole('region',{name:'Telikom support'});
   const choices=section.getByRole('heading',{name:'How would you like to get help?'});
   const choose=label=>section.getByRole('button',{name:new RegExp("I'm more comfortable "+label)}).click();
   const verify=async(expected)=>{
    const hrefs=await section.locator('a[href]').evaluateAll(links=>links.map(a=>a.getAttribute('href')).sort());
    assert.deepEqual(hrefs,[...expected].sort());
    const text=await section.textContent();
    assert.doesNotMatch(text,/Directory assistance|7600 1555|Section 144|Mobile_Support@/i);
   };
   const call=['tel:1555','tel:+67576003555','tel:+6753004000'];
   const contact='https://www.telikom.com.pg/contact/';
   const customer='mailto:customercare@telikom.com.pg';
   await p.goto(base+'/',{waitUntil:'domcontentloaded',timeout:90000});
   await p.getByRole('navigation',{name:'Self-Care'}).getByRole('button',{name:'Support',exact:true}).click();
   await choices.waitFor();
   await choose('Calling');await section.getByRole('heading',{name:'Let’s get you talking.'}).waitFor();await verify(call);
   // Browser Back/Forward never activates a contact; on old history it may restore choices.
   await p.evaluate(()=>history.back());
   await p.waitForURL(base+'/');
   await p.evaluate(()=>history.forward());
   await choices.waitFor();await choose('Calling');await section.getByRole('heading',{name:'Let’s get you talking.'}).waitFor();await verify(call);
   await p.reload({waitUntil:'domcontentloaded'});await choices.waitFor();await choose('Calling');await section.getByRole('heading',{name:'Let’s get you talking.'}).waitFor();await verify(call);
   const change=async()=>{await section.getByRole('button',{name:'Change how I get help'}).click();await choices.waitFor();};
   await change();await choose('Emailing');await section.getByRole('heading',{name:'Let’s find the right inbox.'}).waitFor();await verify([customer,'mailto:Rumana.Reception@telikom.com.pg',contact]);
   await change();await choose('Texting');await section.getByRole('heading',{name:'Send us a message.'}).waitFor();await verify([contact,customer]);
   await change();await choose('Visiting a store');await section.getByRole('heading',{name:'Find help near you.'}).waitFor();await verify(['https://www.telikom.com.pg/locations/retail/',contact]);assert.match(await section.innerText(),/Section 136 Allotment 17/);
   await change();await choose('Finding answers myself');await section.getByRole('heading',{name:'Find the answer you need.'}).waitFor();await verify([]);
   assert.match(await section.textContent(),/7600 3555/);
   console.log(width+'px: official contact hrefs only, no call or message, safe after Back/Forward and refresh');
   await p.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
