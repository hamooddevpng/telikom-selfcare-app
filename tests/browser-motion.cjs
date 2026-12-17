const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const base=process.env.DEMO_BASE||'http://127.0.0.1:3187';
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 try{
  for(const [width,variant] of [[390,'raggiana'],[1360,'wantok']]){
   for(const reducedMotion of ['no-preference','reduce']){
    const page=await browser.newPage({viewport:{width,height:850},isMobile:width===390,hasTouch:width===390,reducedMotion});
    const exceptions=[];
    page.on('pageerror',e=>exceptions.push(String(e)));
    await page.goto(base+'/'+variant);
    const motion=()=>page.evaluate(()=>document.getAnimations().filter(a=>a.id.startsWith('selfcare:')).map(a=>a.id));
    const capture=async(control,expected)=>{
     let result;
     if(expected==='amount'&&width>600){
      await control.press('Space');
     }else if(width===390){
      await control.tap();
     }else{
      await control.click();
     }
     result=await motion();
     if(reducedMotion==='reduce')assert.deepEqual(result,[]);
     else assert.ok(result.includes('selfcare:'+expected),'missing '+expected+' feedback: '+result);
    };
    const nav=page.getByRole('navigation',{name:'Self-Care',exact:true});
    await capture(nav.getByRole('button',{name:'Recharge',exact:true}),'recharge');
    const sheet=page.getByRole('dialog',{name:'Recharge',exact:true});
    await sheet.getByRole('heading',{name:'Top up airtime',exact:true}).waitFor({state:'visible'});
    const stage=()=>sheet.locator('[data-motion-stage]').evaluate(e=>getComputedStyle(e).animationName);
    assert.equal((await stage())==='none',reducedMotion==='reduce','stage honors reduced motion');
    for(const [label,id] of [['Voucher','voucher'],['Loan Me','loan'],['GetPawa','power'],['Transfer','transfer'],['Top up','topup']]){
     await capture(sheet.getByRole('button',{name:label,exact:true}),id);
     const scene=sheet.locator('[data-motion-scene="'+id+'"]');
     await scene.waitFor({state:'visible'});
     const animation=await scene.evaluate(el=>({name:getComputedStyle(el).animationName,duration:parseFloat(getComputedStyle(el).animationDuration)}));
     if(reducedMotion==='reduce')assert.equal(animation.name,'none');
     else assert.ok(animation.name!=='none'&&animation.duration>=.7,'illustration has a perceptible entrance');
    }
    await capture(sheet.getByRole('button',{name:'K5.00',exact:true}),'amount');
    await sheet.getByRole('button',{name:'Review transaction',exact:true}).click();
    const review=page.getByRole('dialog',{name:'Review transaction',exact:true});
    await review.getByRole('heading',{name:'Review Airtime top-up',exact:true}).waitFor({state:'visible'});
    await review.getByRole('button',{name:'Confirm transaction',exact:true}).click();
    const receipt=page.getByRole('dialog',{name:'Transaction receipt',exact:true});
    await receipt.getByRole('heading',{name:'Airtime top-up receipt',exact:true}).waitFor({state:'visible'});
    assert.equal(await receipt.getByText('K5.00',{exact:true}).count(),2);
    assert.deepEqual(exceptions,[]);
    console.log(variant,width+'px',reducedMotion,'feedback and uninterrupted checkout');
    await page.close();
   }
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
