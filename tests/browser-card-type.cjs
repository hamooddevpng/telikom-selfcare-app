const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const base=process.env.DEMO_BASE||'http://127.0.0.1:3187';
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true,args:['--no-sandbox']});
 try{
  for(const width of [360,390,1440])for(const variant of ['raggiana','wantok']){
   const p=await b.newPage({viewport:{width,height:880},isMobile:width<600,hasTouch:width<600,reducedMotion:'reduce'});
   await p.goto(base+'/'+variant,{waitUntil:'networkidle'});
   await p.getByRole('navigation',{name:'Self-Care',exact:true}).getByRole('button',{name:'Plans',exact:true}).click();
   const sample=p.getByRole('button',{name:'K3 Gutpela Data · K3.00',exact:true});
   await sample.waitFor({state:'visible',timeout:5000});
   if(process.env.TYPE_SCREEN)await sample.screenshot({path:process.env.TYPE_SCREEN+'/'+variant+'-'+width+'-bundle.png'});
   const face=await sample.evaluate(el=>{
    const title=el.querySelector('strong');
    return {family:getComputedStyle(title).fontFamily,wordSpacing:parseFloat(getComputedStyle(title).wordSpacing),letterSpacing:parseFloat(getComputedStyle(title).letterSpacing)};
   });
   assert.match(face.family,/^"?Gibson"?[, ]/,'card uses the website family stack, not dashboard typography');
   assert.ok(!face.wordSpacing||face.wordSpacing>=0,'card headings cannot squeeze word spaces');
   assert.ok(face.letterSpacing>=-.7,'card headings cannot use overly tight letter spacing');
   // The website-style reverse face opens without leaving Plans.
   await sample.focus();await sample.press('Enter');
   const choose=p.getByRole('button',{name:'Choose plan K3 Gutpela Data · K3.00',exact:true});
   await choose.waitFor({state:'visible'});
   assert.equal(await p.locator('[data-flipped="true"]').count(),1);
   await p.getByRole('button',{name:'Show card artwork for K3 Gutpela Data',exact:true}).click();
   await sample.waitFor({state:'visible'});
   await p.getByRole('button',{name:'Airtime cards',exact:true}).click();
   const large=p.getByRole('button',{name:'K100 RaitKad',exact:true});
   await large.waitFor({state:'visible'});
   if(process.env.TYPE_SCREEN)await large.screenshot({path:process.env.TYPE_SCREEN+'/'+variant+'-'+width+'-rait100.png'});
   const denomination=await large.locator('[data-price-digits="3"]').evaluate(el=>{
    const [prefix,digits]=el.children;
    const a=prefix.getBoundingClientRect(),b=digits.getBoundingClientRect(),card=el.closest('button').getBoundingClientRect();
    return {spacing:b.left-a.right,inside:b.right<card.right-2,prefixStyle:getComputedStyle(prefix).fontStyle,digitStyle:getComputedStyle(digits).fontStyle,digitWidth:b.width,surface:getComputedStyle(el).backgroundColor};
   });
   assert.equal(denomination.surface,'rgb(255, 255, 255)','digits cannot disappear onto their matching card colour');
   assert.equal(denomination.prefixStyle,'normal');
   assert.equal(denomination.digitStyle,'italic');
   assert.ok(denomination.inside&&denomination.spacing>=2&&denomination.digitWidth>50,'K100 stays legible inside the card');
   console.log(variant,width+'px: website type stack, word spacing, and K100 fit');
   await p.close();
  }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
