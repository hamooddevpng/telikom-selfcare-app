const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const base=process.env.DEMO_BASE||'http://127.0.0.1:3187';
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 try{
  for(const width of [360,390,1024,1440])for(const variant of ['raggiana','wantok']){
   const page=await browser.newPage({viewport:{width,height:width<=390?760:900},isMobile:width<=390,hasTouch:width<=390,reducedMotion:'reduce'});
   const errors=[];page.on('pageerror',e=>errors.push(String(e)));
   const button=name=>page.getByRole('button',{name,exact:true});
   const visible=target=>target.waitFor({state:'visible',timeout:6500});
   const open=async(mode)=>{
    const response=await page.goto(base+'/'+variant+'/'+mode);
    assert.equal(response.status(),200,'direct '+mode+' route must render');
    await visible(page.getByRole('heading',{name:mode==='sign-up'?'Create your account':'Sign in',exact:true}));
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'no horizontal overflow');
    if(process.env.SCREEN_OUT&&[390,1440].includes(width))await page.screenshot({path:process.env.SCREEN_OUT+'/'+variant+'-'+width+'-'+mode+'.png'});
   };
   await open('sign-in');
   await button('Get demo code').click();
   await page.getByLabel('Demo code',{exact:true}).fill('000000');
   await button('Verify and continue').click();
   await visible(page.getByRole('alert').filter({hasText:'That does not match'}));
   await page.getByLabel('Demo code',{exact:true}).fill('123456');
   await button('Verify and continue').click();
   await visible(page.getByText('My services',{exact:true}));
   assert.equal(new URL(page.url()).pathname,'/'+variant);
   await open('sign-up');
   await page.getByLabel('Full name',{exact:true}).fill('Demo Reviewer');
   await button('Get demo code').click();
   await visible(page.getByRole('alert').filter({hasText:'Accept the demo terms first'}));
   await page.getByRole('checkbox',{name:'Accept demo terms'}).check();
   await button('Get demo code').click();
   await page.getByLabel('Demo code',{exact:true}).fill('123456');
   await button('Verify and continue').click();
   await visible(page.getByText('My services',{exact:true}));
   assert.equal(await page.getByLabel('Display name').inputValue(),'Demo Reviewer');
   assert.deepEqual(errors,[]);
   console.log(variant,width+'px: sign-in and sign-up, validation and simulated verification');
   await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
