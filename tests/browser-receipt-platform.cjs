const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const base=process.env.DEMO_BASE||'http://127.0.0.1:3189';
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 try{
  for(const mode of ['bridge','old-wrapper','browser']){
   const page=await browser.newPage({
    viewport:{width:390,height:850},isMobile:true,acceptDownloads:true,
    ...(mode==='browser'?{}:{userAgent:'Chrome/130 TelikomSelfCareDemo/1'})
   });
   if(mode==='bridge')await page.addInitScript(()=>{
    window.demoMessages=[];
    window.TelikomReceipt={postMessage:raw=>window.demoMessages.push(JSON.parse(raw))};
   });
   await page.goto(base+'/wantok?screen=recharge',{waitUntil:'networkidle'});
   const button=name=>page.getByRole('button',{name,exact:true});
   await button('Review transaction').click();
   await button('Confirm transaction').click();
   await page.getByRole('heading',{name:'Airtime top-up receipt',exact:true}).waitFor({state:'visible'});
   if(mode==='bridge'){
    await button('Copy reference').click();
    await button('Save receipt').click();
    const [copy,save]=await page.evaluate(()=>window.demoMessages);
    assert.deepEqual(copy,{action:'copy',reference:'DEMO-00001'});
    assert.equal(save.name,'DEMO-00001.txt');
    assert.match(save.text,/Airtime top-up/);
   }else if(mode==='old-wrapper'){
    await button('Save receipt').click();
    await page.getByText('Update Android System WebView or Chrome to save a receipt.',{exact:true}).waitFor({state:'visible'});
   }else{
    const [download]=await Promise.all([page.waitForEvent('download'),button('Save receipt').click()]);
    assert.equal(download.suggestedFilename(),'DEMO-00001.txt');
   }
   console.log(mode+': receipt works as expected');
   await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
