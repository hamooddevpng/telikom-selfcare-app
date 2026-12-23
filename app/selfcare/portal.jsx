'use client';
import {useEffect,useRef,useState} from 'react';
import {seed,types,plans,money,link,unlink,review,confirm,planFunding} from './model.mjs';
import styles from './portal.module.css';
import {playControlFeedback} from './motion.js';
import {connectNavigation} from './navigation.js';
import {sendAndroidReceipt} from './receipt-platform.mjs';
import {Catalogue,CatalogueComparison,CardArt,cardPalette} from './catalogue.jsx';
import Support from './support.jsx';
import {categories as planCategories,initialFilters,websitePlans} from './website-catalogue.mjs';
import {Artwork,Icon,RechargeArt,rechargeIcons,Steps} from './design.jsx';
const primaryNav=[['Overview','Home'],['Recharge','Recharge'],['Plans','Plans'],['Activity','Activity'],['Help centre','Support'],['More','More']];
const menuRows=[['Account','My account','Switch, link and manage your services'],['Usage','Usage','See data and active bundles'],['Help','Help centre','FAQs and Telikom support']];
const sectionIcons=Object.fromEntries([
 ...primaryNav,
 ...menuRows.map(([icon,page])=>[page,icon]),
 ['Airtime cards','Voucher'],
]);
function MotionGlyph({name}){
 return <div className={name==='bird'?styles.flyingBird:styles.turningMask}>
  {name==='bird'?<svg viewBox="-110 -110 220 220"><path fill="#ff512a" d="M25 0Q-90-56-104 60Q-61-4-27 18Q-90 18-89 90Q-58 37-15 35Q-40 54-38 87Q6 46 25 0"/><path fill="#ffc32e" d="M-91 39Q-46-19 9 9Q-58 4-91 39"/><path fill="#802733" d="M-45 20Q0-25 44-27Q46 24-45 20"/><path fill="#ffd443" d="M21-13Q32-63 67-38L76-22 42 1Z"/><path fill="#00856c" d="M41-28L69-31 76-22 48-4Z"/><circle cx="57" cy="-32" r="4"/><path fill="white" d="M67-35L101-27 72-24"/><g className={styles.flightWing}><path fill="#532138" d="M16 0Q-4-78-83-86L-53-57-80-64-42-32-66-39Q-24 4 16 0"/><path fill="#ad4132" d="M10-5L-53-63Q-6-43 10-5"/></g></svg>:
   <svg viewBox="-100 -100 200 200"><g id="transitionMaskHalf"><path fill="#ffbe23" d="M0-88L63-55 47 38 0 90Z"/><path fill="#c53124" d="M0-75L52-48 40 33 0 77Z"/><path fill="#172542" d="M4-17L45-38Q41 14 9 6L23 32 4 47Z"/><path fill="white" d="M9-11L37-24Q29 3 9-11M6-55L39-39 6-45Z"/><circle cx="23" cy="-13" r="5"/></g><use href="#transitionMaskHalf" transform="scale(-1 1)"/><path fill="#ffce38" d="M0-40L9 26 0 35-9 26Z"/><path fill="white" d="M-16 48Q0 39 16 48Q0 61-16 48"/></svg>}
 </div>;
}
const fmtNumber=n=>'+675 '+n.slice(0,4)+' '+n.slice(4);
const kindNames={topup:'Top up',voucher:'Voucher',loan:'Loan Me',power:'GetPawa',transfer:'Transfer'};
const clean={amount:'10',method:'Card',code:'',meter:'',recipient:'',terms:false};
const authInitial={name:'',mode:'One-time code',number:'70000001',code:'',sent:false,terms:false,showTerms:false};
const questions=[
 ['How do I check my data?','Open Usage for the selected service to see data, active plans and expiry.'],
 ['How do I switch or link a service?','Choose Active service at the top or open My account to link one using a demo code.'],
 ['What happens if a payment is pending?','Open Activity and find the reference. The service change is not applied while the payment is pending.'],
 ['How do I recharge or buy a bundle?','Open Recharge to add airtime, or Plans to buy a bundle using your prepaid balance.']
];
const day=(iso)=>iso.slice(0,10);
const demoStorageKey='telikom-sample-v1';
function storedDemo(){
 try{const data=JSON.parse(localStorage.getItem(demoStorageKey)??'null');if(data?.services?.length&&data.profile)return data;}catch{}
 return seed();
}
function saveDemo(data){try{localStorage.setItem(demoStorageKey,JSON.stringify(data));}catch{}}
function restoreDemoView(view){
 // Old browser tabs may still contain screens removed from this demo.
 if(view.section==='Billing')return {...view,section:'Usage',tx:null,receipt:null,scroll:0};
 if(view.section==='Notifications')return {...view,section:'Activity',tx:null,receipt:null,scroll:0};
 const data=storedDemo();
 const receipt=view.receipt?data.receipts.find(r=>r.reference===view.receipt.reference&&r.date===view.receipt.date)??null:null;
 let tx=null;
 if(view.tx&&view.tx.kind!=='bill'&&!receipt){
  try{const proposal=review(data,{...view.tx,amount:String(view.tx.amount/100)});if(!proposal.shortfall)tx=proposal;}catch{}
 }
 return {...view,receipt,tx};
}
const labelStatus={completed:'Completed',declined:'Declined · No charge',pending:'Awaiting confirmation'};
function download(name,text){const url=URL.createObjectURL(new Blob([text],{type:'text/plain'}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),500);}
function Field({label,children}){return <label className={styles.field}><span>{label}</span>{children}</label>}
// Animate the displayed figure only; account state and calculations stay untouched.
function FeaturedPlanStack({offers,onChoose}){
 const [active,setActive]=useState(()=>Math.floor(offers.length/2));
 const [dealt,setDealt]=useState(false);
 const stack=useRef(null),timer=useRef(null);
 const cancel=()=>{if(timer.current!==null){clearTimeout(timer.current);timer.current=null;}};
 useEffect(()=>{
  const node=stack.current;
  if(!node)return;
  if(!('IntersectionObserver' in window)){setDealt(true);return;}
  const observer=new IntersectionObserver(([entry])=>{
   if(entry.isIntersecting){setDealt(true);observer.disconnect();}
  },{threshold:.18});
  observer.observe(node);
  return ()=>{observer.disconnect();if(timer.current!==null)clearTimeout(timer.current);};
 },[]);
 const offer=offers[active]??offers[0];
 if(!offer)return null;
 const select=i=>{cancel();setActive(i);};
 return <div ref={stack} className={styles.webPlanStack} data-dealt={dealt} aria-label="Featured plan cards">
  <div className={styles.webStackRail} aria-label="Choose a plan denomination" onPointerLeave={cancel}>
   {offers.map((item,i)=>{
    const [ink,fg,priceInk]=cardPalette(item.price);
    return <button key={item.id} type="button" className={styles.webStackPrice} aria-pressed={i===active} aria-label={'Show '+item.name+' '+money(item.price)} style={{'--stack-index':i,'--stack-ink':ink,'--stack-fg':fg,'--stack-price':priceInk}} onPointerEnter={e=>{
     if(e.pointerType!=='mouse')return;
     cancel();timer.current=setTimeout(()=>{timer.current=null;setActive(i);},150);
    }} onFocus={()=>select(i)} onClick={()=>select(i)}>
     <span><small>K</small><b>{item.price/100}</b></span>
    </button>;
   })}
  </div>
  <div className={styles.webStackStage}>
   <div key={offer.id} className={styles.webStackPreview} data-active-plan={offer.id}>
    <button type="button" className={styles.webStackArtwork} onClick={()=>onChoose(offer)} aria-label={'Explore '+offer.name}><CardArt offer={offer} isAirtime={false}/></button>
    <button type="button" className={styles.webStackChoose} onClick={()=>onChoose(offer)} aria-label={'Choose '+offer.name}>Choose plan <Icon name="Arrow" size={17}/></button>
   </div>
  </div>
 </div>;
}
function CountUp({value,format=String,ready=true}){
 const [shown,setShown]=useState(0);
 useEffect(()=>{
  if(!ready)return;
  const media=window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame=0;
  const finish=()=>{cancelAnimationFrame(frame);setShown(value);};
  if(media.matches||!Number.isFinite(value)){finish();return;}
  setShown(0);
  const start=performance.now(),duration=1150;
  const tick=now=>{
   const progress=Math.min(1,Math.max(0,(now-start)/duration));
   setShown(progress===1?value:value*(1-Math.pow(1-progress,3)));
   if(progress<1)frame=requestAnimationFrame(tick);
  };
  const motionChange=()=>{if(media.matches)finish();};
  media.addEventListener('change',motionChange);
  frame=requestAnimationFrame(tick);
  return ()=>{cancelAnimationFrame(frame);media.removeEventListener('change',motionChange);};
 },[value,ready]);
 return <><span className={styles.counterAccessible}>{format(value)}</span><span aria-hidden="true">{format(ready?shown:0)}</span></>;
}
function DataCount({usage,ready}){
 const label=usage.replace(' GB remaining','').replace(' remaining','');
 if(!/^\d+(?:\.\d+)?$/.test(label))return label;
 const digits=label.includes('.')?label.split('.')[1].length:0;
 return <CountUp value={Number(label)} format={n=>n.toFixed(digits)} ready={ready}/>;
}
export default function Portal({variant,access,initialSection='Overview'}){
 const title='Wantok';
 const [desktopWallpaper,setDesktopWallpaper]=useState(false);
 useEffect(()=>{
  const media=window.matchMedia('(min-width: 960px) and (any-hover: hover) and (any-pointer: fine)');
  const mobile=/Android|iPhone|iPad|iPod|TelikomSelfCareDemo\//i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  const update=()=>setDesktopWallpaper(!mobile&&media.matches);
  update();media.addEventListener('change',update);
  return ()=>media.removeEventListener('change',update);
 },[]);
 const [s,S]=useState(seed),[ready,Ready]=useState(false),[section,Section]=useState(initialSection),[error,ErrorText]=useState(''),[notice,Notice]=useState('');
 const navigation=useRef(null), scrollRestore=useRef(0);
 const pendingView=useRef(null);
 const visibleSection=useRef(initialSection);
 const [transition,setTransition]=useState(null);
 const [kind,Kind]=useState('topup'),[form,Form]=useState(clean),[tx,Tx]=useState(null),[receipt,Receipt]=useState(null),[outcome,Outcome]=useState('completed');
 const [plan,Plan]=useState(null),[returnPlan,ReturnPlan]=useState(null),[query,Query]=useState(''),[validity,Validity]=useState('Any'),[maxPrice,MaxPrice]=useState('Any'),[category,Category]=useState(initialFilters.category),[sort,Sort]=useState(initialFilters.sort);
 const [comparing,Comparing]=useState(false),[compareIds,CompareIds]=useState([]),[compareType,CompareType]=useState('plans'),[catalogueFilters,CatalogueFilters]=useState(false);
 const [filter,Filter]=useState('All statuses'),[scope,Scope]=useState('Current service');
 const [authOpen,AuthOpen]=useState(Boolean(access));
 const signedIn=s.signedIn&&!authOpen;
 const [auth,Auth]=useState(()=>({...authInitial,mode:access==='sign-up'?'Register':authInitial.mode})),[account,Account]=useState(s.profile),[draft,Draft]=useState(null),[ask,Ask]=useState(null);
 useEffect(()=>{const next=storedDemo();S(next);Account(next.profile);Ready(true);},[]);
 useEffect(()=>{if(ready)saveDemo(s);},[s,ready]);
 const a=s.services.find(x=>x.number===s.active)??s.services[0], prepaid=a.type===types[0];
 const view={section,kind,form,tx,receipt,outcome,plan,returnPlan,query,validity,maxPrice,category,sort,comparing,compareIds,compareType,catalogueFilters,filter,scope};
 function showView(next){
  visibleSection.current=next.section;
  scrollRestore.current=next.scroll??0;
  Section(next.section);Kind(next.kind);Form(next.form);Tx(next.tx);Receipt(next.receipt);
  Outcome(next.outcome);Plan(next.plan);ReturnPlan(next.returnPlan);Query(next.query);
  Validity(next.validity);MaxPrice(next.maxPrice);Category(next.category);Sort(next.sort);Comparing(next.comparing);CompareIds(next.compareIds);CompareType(next.compareType);CatalogueFilters(next.catalogueFilters);Filter(next.filter);
  Scope(next.scope);
  ErrorText('');Notice('');Ask(null);
 }
 useEffect(()=>{
   const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
   let listening=false;
   function onNavigate(next){
    if(!listening||reducedMotion.matches||visibleSection.current===next.section){
     pendingView.current=null;
     setTransition(null);
     showView(next);
     return;
    }
    pendingView.current=next;
    setTransition(previous=>previous?.phase==='cover' ? previous : {phase:'cover'});
   }
   const nav=connectNavigation(view,onNavigate,{scope:variant,restore:restoreDemoView});
   listening=true;
  navigation.current=nav;
   return ()=>{nav.disconnect();navigation.current=null;pendingView.current=null;};
 },[]);
 useEffect(()=>{if(!pendingView.current)navigation.current?.save(view);});
 function finishTransitionStage(){
  if(transition.phase==='cover'){
   const next=pendingView.current;
   pendingView.current=null;
   if(!next){setTransition(null);return;}
   showView(next);
   const icon=sectionIcons[next.section];
   const glyph=icon ? null : (Math.random()<0.5?'mask':'bird');
   setTransition({phase:'reveal',icon,glyph});
  }else{
   setTransition(null);
  }
 }
 const openView=(next,options)=>{
  if(transition)return;
  if(navigation.current){navigation.current.save({...view,scroll:window.scrollY});navigation.current.open({...next,scroll:0},options);}
  else showView(next);
 };
 const back=()=>{if(!transition)navigation.current?.back();};
 const go=(next,patch={})=>{
  if(next===section&&!tx&&!receipt&&!Object.keys(patch).length)return;
  openView({...view,section:next,tx:null,receipt:null,query:'',...patch});
 };
 const rechargePage=signedIn&&section==='Recharge';
 const inFlow=signedIn&&(!!tx||!!receipt||rechargePage);
 const overlay=inFlow&&!rechargePage;
 const flowName=receipt?'Transaction receipt':tx?'Review transaction':'Recharge';
 const doneWithReceipt=()=>navigation.current?.back(section==='Recharge'?2:1);
 const closeFlow=back;
 const recharge=(type='topup',patch={})=>go('Recharge',{returnPlan:null,kind:type,
  form:{...clean,amount:type==='power'?'50':type==='loan'?'3':'10'},...patch});
 useEffect(()=>{if(overlay){const prev=document.body.style.overflow;document.body.style.overflow='hidden';return ()=>{document.body.style.overflow=prev;};}},[overlay]);
 useEffect(()=>{if(!overlay&&ready)window.scrollTo(0,scrollRestore.current);},[section,overlay,ready,tx,receipt]);
 useEffect(()=>{if(!inFlow)return;const onKey=(e)=>{if(e.key==='Escape')closeFlow();};window.addEventListener('keydown',onKey);return ()=>window.removeEventListener('keydown',onKey);});
 useEffect(()=>{if(inFlow){const body=document.getElementById('transaction-content');if(body){body.scrollTop=0;body.focus({preventScroll:true});}}},[inFlow,tx,receipt,kind]);
 const select=(n)=>{S({...s,active:n});Tx(null);Receipt(null);ErrorText('');};
 const act=(fn)=>{ErrorText('');Notice(''); try{fn();}catch(e){ErrorText(e.message);}};
 const setField=(k,v)=>Form({...form,[k]:v});
 function start(input){act(()=>{const t=review(s,{service:a.number,...input});if(t.shortfall)throw new Error('Add '+money(t.shortfall)+' in airtime first.');openView({...view,tx:t,receipt:null,outcome:'completed'});});}
 function complete(){act(()=>{const next=confirm(s,tx,s.test?outcome:'completed');saveDemo(next);S(next);openView({...view,receipt:next.receipts[0],tx:null},{replace:true});});}
 const selectedPlan=plans.find(p=>p.id===plan);
 const funding=selectedPlan?planFunding(selectedPlan,a):null;
 const shortfall=funding?.shortfall??0;
 const button=(text,fn,extra={})=><button type="button" onClick={fn} {...extra}>{text}</button>;
 const primary=(text,fn)=>button(text,fn,{className:styles.primary,'data-feedback':'advance'});
 const input=(label,value,onChange,props={})=><Field label={label}><input value={value} onChange={e=>onChange(e.target.value)} {...props}/></Field>;
 const choice=(label,value,values,onChange)=><Field label={label}><select value={value} onChange={e=>onChange(e.target.value)}>{values.map(x=><option key={typeof x==='string'?x:x.value} value={typeof x==='string'?x:x.value}>{typeof x==='string'?x:x.label}</option>)}</select></Field>;
 const status=(r)=>labelStatus[r.status];
 const info=(r)=>[r.label,r.reference,r.name+' · '+r.service,money(r.total),r.method,status(r),r.applied?'Applied in demo':'Not applied',day(r.date),r.recipient?'Recipient: '+r.recipient:'',r.meter?'Meter: '+r.meter:''].filter(Boolean).join('\n');
 async function copyReference(){
  const result=sendAndroidReceipt(window,{action:'copy',reference:receipt.reference});
  if(result==='sent')return;
  try{await navigator.clipboard.writeText(receipt.reference);Notice('Reference copied.');}
  catch{ErrorText('Could not copy the reference. It is shown above.');}
 }
 function saveReceipt(){
  const name=receipt.reference+'.txt',text=info(receipt);
  const result=sendAndroidReceipt(window,{action:'save',name,text});
  if(result==='browser')download(name,text);
  if(result==='unavailable')ErrorText('Update Android System WebView or Chrome to save a receipt.');
 }
 const receiptPane=receipt&&<section className={styles.card}><div className={styles.receiptHead} data-status={receipt.status}><Icon name={receipt.applied?'Check':receipt.status==='pending'?'Activity':'Close'}/><span>{status(receipt)}</span></div><h2>{receipt.label} receipt</h2><p className={styles.checkoutTotal}>{money(receipt.total)}</p><dl><dt>Reference</dt><dd>{receipt.reference}</dd><dt>Service</dt><dd>{receipt.name} · {receipt.service}</dd><dt>Date</dt><dd>{day(receipt.date)}</dd><dt>Total</dt><dd>{money(receipt.total)}</dd>{receipt.details&&<><dt>Includes</dt><dd>{receipt.details}</dd></>}<dt>Payment method</dt><dd>{receipt.method}</dd><dt>Payment status</dt><dd>{status(receipt)}</dd><dt>Service status</dt><dd>{receipt.applied?'Applied in demo':'Not applied'}</dd>{receipt.meter&&<><dt>Meter</dt><dd>{receipt.meter} · No token issued</dd></>}{receipt.recipient&&<><dt>Recipient</dt><dd>{receipt.recipient}</dd></>}{!!receipt.repaid&&<><dt>Loan repayment</dt><dd>{money(receipt.repaid)} repaid; {money(receipt.credited)} added</dd></>}</dl>
 <div className={styles.actions}>{button('Copy reference',copyReference)}{button('Save receipt',saveReceipt)}{receipt.status==='declined'&&receipt.kind!=='bill'&&primary('Review retry',()=>openView({...view,tx:receipt,receipt:null,outcome:'completed'},{replace:true}))}{receipt.status==='pending'&&button('Find in Activity',()=>go('Activity',{scope:'All services',filter:'Pending'}))}{receipt.applied&&receipt.returnPlan&&primary('Return to selected plan',doneWithReceipt)}{button('Done',doneWithReceipt)}</div></section>;
 const reviewPane=tx&&<section className={styles.card}><h2>Review {tx.label}</h2><p className={styles.checkoutTotal}>{money(tx.total)}</p><dl><dt>Service</dt><dd>{tx.name} · {tx.service}</dd><dt>Payment method</dt><dd>{tx.method}</dd><dt>Amount</dt><dd>{money(tx.amount)}</dd>{!!tx.fee&&<><dt>Fee</dt><dd>{money(tx.fee)}</dd></>}{tx.details&&<><dt>Includes</dt><dd>{tx.details}</dd></>}{tx.recipient&&<><dt>Recipient</dt><dd>{tx.recipient}</dd></>}{tx.meter&&<><dt>Meter</dt><dd>{tx.meter}</dd></>}<dt>{tx.kind==='loan'?'Total repayable':'Total'}</dt><dd>{money(tx.total)}</dd></dl>
 <small className={styles.demoBadge}>Demo · No charge</small>{s.test&&choice('Simulated outcome',outcome,[{value:'completed',label:'Completed'},{value:'declined',label:'Declined'},{value:'pending',label:'Pending'}],Outcome)}
 {s.offline&&button('Offline settings',()=>go('My account'))}<div className={styles.flowActions}>{primary('Confirm transaction',complete)}{button('Back to edit',back)}</div></section>;
 const help=<Support selfCareFaqs={questions} signedIn={signedIn} onBack={back}/>;
 const registering=auth.mode==='Register';
 const recovering=auth.mode==='Recover access';
 const password=auth.mode==='Password';
 const setAuthMode=mode=>{Auth({...authInitial,mode,number:auth.number});ErrorText('');};
 const submitAuth=e=>{
  e.preventDefault();
  act(()=>{
   if(!/^700000\d\d$/.test(auth.number.trim()))throw new Error('Use a sample service number starting with 700000.');
   if(registering&&!auth.name.trim())throw new Error('Enter your name to create a demo account.');
   if(registering&&!auth.terms)throw new Error('Accept the demo terms first.');
   if(!password&&!auth.sent){Auth({...auth,sent:true});return;}
   if(auth.code.trim()!==(password?'TelikomDemo1':'123456'))throw new Error('That does not match the displayed demo '+(password?'password.':'code.'));
   const number=auth.number.trim();
   const matched=s.services.some(x=>x.number===number);
   if(!registering&&!matched)throw new Error('Use a linked sample number, such as 70000001.');
   let next=registering&&!matched?link(s,{number,name:'My mobile '+number.slice(-2),type:types[0],code:'123456'}):{...s,active:number};
   if(registering)next={...next,profile:{...next.profile,name:auth.name.trim()}};
   S({...next,signedIn:true});Account(next.profile);AuthOpen(false);Auth(authInitial);
   if(access)window.history.replaceState(window.history.state,'','/');
   go('My account');Notice(registering?'Demo account is ready.':'My services are ready.');
  });
 };
 const authPane=<div className={styles.access}>
  <aside className={styles.accessArt} aria-label="Telikom Self-Care">
   <Artwork variant={variant}/>
   <div><p>Self-Care</p></div>
  </aside>
  <section className={styles.accessPanel}>
   <nav className={styles.accessSwitch} aria-label="Account access">
    <a href="/sign-in" aria-current={!registering?'page':undefined}>Sign in</a>
    <a href="/sign-up" aria-current={registering?'page':undefined}>Sign up</a>
   </nav>
   <h1>{registering?'Create your account':recovering?'Recover access':'Sign in'}</h1>
   <form onSubmit={submitAuth} noValidate>
    {error&&<p role="alert" className={styles.error}>{error}</p>}
    {!registering&&!recovering&&!auth.sent&&<div className={styles.authMethods} aria-label="Sign-in method">
     {button('One-time code',()=>setAuthMode('One-time code'),{'aria-pressed':!password})}
     {button('Password',()=>setAuthMode('Password'),{'aria-pressed':password})}
    </div>}
    {registering&&input('Full name',auth.name,name=>Auth({...auth,name}),{autoComplete:'name',maxLength:60,readOnly:auth.sent})}
    {input('Sample service number',auth.number,number=>Auth({...auth,number,sent:false,code:''}),{inputMode:'numeric',maxLength:8,readOnly:auth.sent})}
    {registering&&!auth.sent&&<div className={styles.authTerms}>
     <label><input type="checkbox" checked={auth.terms} onChange={e=>Auth({...auth,terms:e.target.checked})}/> Accept demo terms</label>
     {button(auth.showTerms?'Hide demo terms':'Read demo terms',()=>Auth({...auth,showTerms:!auth.showTerms}))}
     {auth.showTerms&&<p>Use sample Telikom accounts only. No SMS is sent and no real account is created.</p>}
    </div>}
    {password?<><p className={styles.demoHint}>Sample password: <b>TelikomDemo1</b></p>{input('Demo password',auth.code,code=>Auth({...auth,code}),{type:'password',autoComplete:'off'})}</>:auth.sent&&<>
     <p className={styles.demoHint}>Demo code: <b>123456</b></p>
     {input('Demo code',auth.code,code=>Auth({...auth,code}),{inputMode:'numeric',maxLength:6,autoComplete:'one-time-code'})}
    </>}
    <button type="submit" className={styles.primary} data-feedback="advance">{auth.sent?'Verify and continue':password?'Sign in':'Get demo code'}<Icon name="Arrow" size={18}/></button>
   </form>
   <div className={styles.accessLinks}>
    {auth.sent?button('Change number',()=>setAuthMode(auth.mode)):recovering?button('Back to sign in',()=>setAuthMode('One-time code')):!registering&&button('Recover access',()=>setAuthMode('Recover access'))}
    {button('Get help',()=>go('Help centre'))}
   </div>
  </section>
 </div>;
 const servicePicker=<Field label="Active service"><select aria-label="Active service" value={a.number} onChange={e=>select(e.target.value)}>{s.services.map(x=><option key={x.number} value={x.number}>{x.name} · {fmtNumber(x.number)}</option>)}</select></Field>;
 const setCatalogueFilter=(field,value)=>({query:Query,category:Category,validity:Validity,maxPrice:MaxPrice,sort:Sort}[field])(value);
 const initialCatalogue={...initialFilters,comparing:false,compareIds:[],catalogueFilters:false};
 const showAirtime=()=>go('Airtime cards',{...initialCatalogue,compareType:'airtime'});
 const goPlans=()=>{if(section!=='Plans')go('Plans',{...initialCatalogue,plan:null,compareType:'plans'});};
 const chooseBundle=offer=>go('Plan details',{plan:offer.id,query});
 const chooseAirtime=offer=>recharge('topup',{form:{...clean,amount:String(offer.amount)}});
 const toggleCompare=id=>CompareIds(prev=>prev.includes(id)?prev.filter(i=>i!==id):prev.length<3?[...prev,id]:prev);
 const removeCompare=id=>{const next=compareIds.filter(k=>k!==id);CompareIds(next);navigation.current?.updatePrevious({compareIds:next});};
 const catalogueProps={filters:view,setFilter:setCatalogueFilter,onAirtime:showAirtime,service:servicePicker,onBack:back,
  comparing,selected:compareIds,onCompareMode:()=>{if(comparing)CompareIds([]);Comparing(!comparing);},onToggle:toggleCompare,
  filtersOpen:catalogueFilters,onFilters:()=>CatalogueFilters(!catalogueFilters),
  onComparison:()=>go('Comparison',{query,compareType:section==='Airtime cards'?'airtime':'plans'})};
 const filledCatalogue=signedIn&&prepaid&&['Plans','Airtime cards'].includes(section);
 const desktopPlans=['gutpela-1-day-k3','gutpela-3-day-k5','gutpela-7-day-k10','gutpela-14-day-k25','gutpela-30-day-k50'].map(id=>websitePlans.find(offer=>offer.id===id)).filter(Boolean);
 const overview=<>
  <div className={styles.dashboardContent}>
   <section className={styles.balanceBoard} aria-label="Service balance">
    <div className={styles.airtime}><div className={styles.servicePick}><Icon name="Account" size={16}/><span aria-hidden="true"><b>{a.name}</b><small>{fmtNumber(a.number)}</small></span><Icon name="Chevron" size={14}/>{servicePicker}</div> {prepaid?<><span>Airtime balance</span><strong><CountUp value={a.balance} format={n=>money(Math.round(n))} ready={ready}/></strong>
     <button className={styles.primary} type="button" data-feedback="topup" onClick={()=>recharge()}><Icon name="Arrow" size={18}/>Top up</button></>:
     <div className={styles.serviceType}><span>Service type</span><b>{a.type}</b></div>}
    </div>
    <button type="button" aria-label="View usage" data-feedback="usage" className={styles.dataCard} onClick={()=>go('Usage')}><span>{prepaid?'Weekly Data':a.type}<Icon name="Arrow" size={16}/></span><strong><DataCount usage={a.usage} ready={ready}/><small> GB left</small></strong><span className={styles.meterBar} aria-hidden="true"><i/></span><small className={styles.dataFoot}>{prepaid?<span>Renews in <CountUp value={3} format={n=>String(Math.round(n))} ready={ready}/> days</span>:'View data breakdown'}{prepaid&&<span><CountUp value={5} format={n=>String(Math.round(n))} ready={ready}/> GB total</span>}</small></button>
   </section>
   <section className={styles.quick}><h2>Quick actions</h2><div>
    <button type="button" data-feedback="plans" onClick={goPlans}><Icon name="Plans"/>Buy data</button>
    <button type="button" data-feedback="voucher" onClick={()=>recharge('voucher')}><Icon name="Voucher"/>Voucher</button>
    <button type="button" data-feedback="power" onClick={()=>recharge('power')}><Icon name="Recharge"/>GetPawa</button>
   </div></section>
   <section className={styles.recent}><div><h2>Activity</h2>{button('View all',()=>go('Activity'))}</div>{s.receipts.filter(r=>r.service===a.number).slice(0,2).length?s.receipts.filter(r=>r.service===a.number).slice(0,2).map(r=><button type="button" key={r.reference} onClick={()=>go('Activity',{receipt:r})}><span><b>{r.label}</b><small>{day(r.date)} · {r.method}</small></span><b><CountUp value={r.total} format={n=>money(Math.round(n))} ready={ready}/></b></button>):<p>No transactions yet.</p>}</section>
   {desktopWallpaper&&<>
    <section className={styles.webPanel+' '+styles.webServices} aria-label="Linked services">
     <div className={styles.webPanelHead}><h2>My services</h2><button type="button" onClick={()=>go('My account')}>Manage <Icon name="Arrow" size={16}/></button></div>
     <div className={styles.webServiceList}>{s.services.map(service=><button key={service.number} type="button" aria-label={'Switch to '+service.name} aria-pressed={a.number===service.number} onClick={()=>select(service.number)}><i><Icon name="Account" size={19}/></i><span><b>{service.name}</b><small>{fmtNumber(service.number)}</small></span>{a.number===service.number?<small>Selected</small>:<Icon name="Chevron" size={16}/>}</button>)}</div>
    </section>
    {prepaid&&<section className={styles.webPanel+' '+styles.webOffers} aria-label="Explore data plans">
     <div className={styles.webPanelHead}><h2>Find your next data plan</h2><button type="button" onClick={goPlans}>Browse all plans <Icon name="Arrow" size={16}/></button></div>
     <FeaturedPlanStack offers={desktopPlans} onChoose={chooseBundle}/>
    </section>}
    <section className={styles.webPanel+' '+styles.webSupport} aria-label="Support and more services">
     <div><small>HERE FOR YOU</small><h2>More ways to stay connected.</h2><p>Manage your services or get help from Telikom.</p></div>
     <div className={styles.webSupportActions}>
      {prepaid&&<button type="button" onClick={()=>recharge('transfer')}><Icon name="Transfer" size={22}/><span><b>Share airtime</b><small>Transfer to another service</small></span><Icon name="Chevron" size={17}/></button>}
      <button type="button" onClick={()=>go('Help centre')}><Icon name="Help" size={22}/><span><b>Get support</b><small>Explore FAQs and assistance</small></span><Icon name="Chevron" size={17}/></button>
      <a href="tel:1555"><Icon name="PhonePlus" size={22}/><span><b>Call 1555</b><small>Telikom customer care</small></span><Icon name="Arrow" size={17}/></a>
     </div>
    </section>
   </>}
  </div></>;
 const rechargePane=<section className={styles.card}><h2>{kind==='topup'?'Top up airtime':kindNames[kind]}</h2><p className={styles.screenHint}>{a.name} · {fmtNumber(a.number)}</p>{!returnPlan&&servicePicker}<div className={styles.rechargeTypes} aria-label="Recharge options">{Object.entries(kindNames).map(([k,v])=><button type="button" key={k} data-feedback={k} aria-pressed={kind===k} onClick={()=>{Kind(k);Form(k==='loan'?{...clean,amount:'3'}:k==='power'?{...clean,amount:'50'}:clean);ErrorText('');}}><Icon name={rechargeIcons[k]} size={17}/>{v}</button>)}</div>
 {kind==='topup'&&<><div className={styles.presets}>{['5','10','20','50'].map(v=><button type="button" key={v} data-feedback="amount" aria-pressed={form.amount===v} onClick={()=>setField('amount',v)}>{money(Number(v)*100)}</button>)}</div>{!returnPlan&&button('Browse airtime cards',showAirtime)}</>}
 {kind==='voucher'?<><p>Sample voucher: 111122223333</p>{input('Voucher code',form.code,v=>setField('code',v),{inputMode:'numeric'})}</>:kind==='loan'?<>{choice('Advance amount',form.amount,['3','5','7','10'],v=>setField('amount',v))}<p>{money(Number(form.amount)*10)} fee; {money(Number(form.amount)*110)} total repayable.</p><label><input type="checkbox" checked={form.terms} onChange={e=>setField('terms',e.target.checked)}/> Accept repayment terms</label></>:input('Amount (K)',form.amount,v=>setField('amount',v),{inputMode:'decimal'})}
 {kind==='power'&&<><p>Sample meter: 12345678901</p>{input('Meter number',form.meter,v=>setField('meter',v),{inputMode:'numeric'})}</>}
 {kind==='transfer'&&input('Recipient number',form.recipient,v=>setField('recipient',v),{inputMode:'numeric'})}
 {['topup','power'].includes(kind)&&choice('Payment method',form.method,kind==='power'?['Card','BSP Pay','USSD']:['Card','BSP Pay'],v=>setField('method',v))}
 <div className={styles.flowActions}><button type="button" className={styles.primary} data-feedback="advance" aria-label={kind==='power'?'Check meter':'Review transaction'} onClick={()=>start({...form,kind,returnPlan})}><span>{kind==='power'?'Check meter':kind==='topup'&&/^\d+(\.\d{1,2})?$/.test(form.amount)&&Number(form.amount)<=300?'Review '+money(Math.round(Number(form.amount)*100)):'Review transaction'}</span><Icon name="Arrow" size={18}/></button></div></section>;
 const mainNav=<nav className={styles.nav} aria-label="Self-Care">{primaryNav.map(([key,label])=><button key={key} type="button" data-feedback={label.toLowerCase()} aria-current={section===key||(key==='Plans'&&(section==='Plan details'||section==='Comparison'&&compareType==='plans'))||(key==='More'&&section!=='Help centre'&&menuRows.some(([,page])=>page===section))?'page':undefined} onClick={()=>key==='Recharge'?(section!=='Recharge'&&recharge()):key==='Plans'?goPlans():go(key)}><Icon name={label}/><span>{label}</span></button>)}</nav>;
 const flowContents=<>
  <div className={styles.sheetArt}>
   <RechargeArt variant={variant} kind={receipt?.kind??tx?.kind??kind}/>
   <button type="button" aria-label={tx?'Back to details':rechargePage?'Back to previous screen':'Close transaction'} data-feedback={tx||rechargePage?'back':'close'} onClick={closeFlow}><Icon name={tx||rechargePage?'Back':'Close'}/></button>
  </div>
  <div className={styles.sheetBody} data-motion-stage={receipt?'receipt':tx?'review':'details'} id="transaction-content" tabIndex={-1} key={receipt?'receipt':tx?'review':'details'}>
   <Steps step={receipt?2:tx?1:0}/>
   {error&&<p role="alert" className={styles.error}>{error}</p>}{notice&&<p role="status" className={styles.notice}>{notice}</p>}
   {reviewPane||receiptPane||rechargePane}
  </div>
 </>;
 return <main onClickCapture={playControlFeedback} className={styles.shell} data-theme={s.dark?'dark':'light'} data-variant={variant} data-desktop-wallpaper={desktopWallpaper}>
  {desktopWallpaper&&<div className={styles.glyphWallpaper} aria-hidden="true"><div className={styles.glyphField}/></div>}
  <div className={styles.appFrame} data-signed-in={signedIn} inert={overlay||undefined}>
   <div className={styles.topBanner} data-overview={signedIn&&section==='Overview'}>
    <div className={styles.bannerImage} data-artwork="wantok" aria-hidden="true"><picture>{signedIn&&section==='Overview'&&<>
      <source media="(min-width:1400px)" srcSet="/concept-art/wantok-banner-1498x343.webp"/>
      <source media="(min-width:960px)" srcSet="/concept-art/wantok-banner-1235x395.webp"/>
      <source media="(max-width:689px)" srcSet="/demo-art/mobile"/>
     </>}<img alt="" src="/demo-art/wide" fetchPriority="high"/></picture></div>
    <header className={styles.header}><button type="button" aria-label="Home" onClick={()=>go('Overview')}><picture><source media="(prefers-reduced-motion: reduce)" srcSet="/concept-art/logo-light.svg"/><img className={styles.brand} src="/concept-art/logo-light-animated.svg" alt="Telikom"/></picture></button><div>
    {signedIn&&<button className={styles.avatar} type="button" aria-label="Your services" data-feedback="account" onClick={()=>go('My account')}>{s.profile.name.trim().charAt(0).toUpperCase()||'T'}</button>}
   </div></header>
    {signedIn&&section==='Overview'&&<section className={styles.hero} data-variant="wantok">
     <div className={styles.heroText}><span>Your Telikom</span><h1>{title}</h1>{desktopWallpaper&&<div className={styles.webHeroCopy}><p>Stay close to your wantoks, wherever life takes you.</p><div>{prepaid&&<button type="button" onClick={goPlans}><Icon name="Plans" size={18}/> Explore data plans <Icon name="Arrow" size={17}/></button>}<button type="button" onClick={()=>go('My account')}><Icon name="Account" size={18}/> Manage my services</button></div></div>}</div>
     <span className={styles.artCaption}>Papua New Guinea</span>
    </section>}
   </div>
   {signedIn&&mainNav}
   <div className={styles.appContent}>
   {!signedIn&&section!=='Help centre'?authPane:rechargePage?<section className={styles.rechargePage} aria-label={flowName}>{flowContents}</section>:signedIn&&section==='Overview'?overview:
   <div className={styles.wrap} key={section}>
    {!filledCatalogue&&<div className={styles.innerTitle}>{section!=='Overview'&&<button type="button" aria-label="Back" data-feedback="back" onClick={back}><Icon name="Back"/></button>}</div>}
    {signedIn&&!filledCatalogue&&['Usage','Plans','Activity','Airtime cards'].includes(section)&&<div className={styles.serviceBar}>{servicePicker}</div>}
    {!inFlow&&error&&<div role="alert" className={styles.error}>{error}</div>}{!inFlow&&notice&&<p role="status" className={styles.notice}>{notice}</p>}
    {!signedIn?help:<>
    {section==='More'&&<section className={styles.card}><h2>Menu</h2><div className={styles.menuRows}>{menuRows.map(([icon,page,description])=><button key={page} type="button" onClick={()=>go(page)}><i><Icon name={icon}/></i><span><b>{page}</b><small>{description}</small></span><Icon name="Chevron" size={17}/></button>)}</div></section>}
 {section==='Usage'&&<section className={styles.card}><h2>Usage: {a.name}</h2><p>{a.usage}</p><h3>Active add-ons</h3>{a.addOns.length?a.addOns.map((p,i)=><p key={i}><b>{p.name}</b>{p.data&&' · '+p.data}{p.expires&&' · Expires '+p.expires}</p>):<p>No active add-ons.</p>}</section>}
 {section==='Plans'&&(prepaid?<Catalogue {...catalogueProps} onChoose={chooseBundle}/>:<section className={styles.card}><h2>Plans</h2><p>Select a prepaid service to see eligible bundles.</p></section>)}
 {section==='Airtime cards'&&(prepaid?<Catalogue {...catalogueProps} airtime onChoose={chooseAirtime}/>:<section className={styles.card}><h2>Airtime cards</h2><p>Select a prepaid service to top up.</p></section>)}
 {section==='Comparison'&&<CatalogueComparison airtime={compareType==='airtime'} selected={compareIds} onChoose={compareType==='airtime'?chooseAirtime:chooseBundle} onRemove={removeCompare}/>}
 {section==='Plan details'&&selectedPlan&&<section className={styles.card}>
  <p className={styles.eyebrow}>{planCategories[selectedPlan.category]}</p>
  <h2>{selectedPlan.name}</h2>
  <p className={styles.checkoutTotal}>{money(selectedPlan.price)}</p>
  <dl>
   {selectedPlan.data&&<><dt>Includes</dt><dd>{selectedPlan.data}</dd></>}
   {selectedPlan.validity&&<><dt>Validity</dt><dd>{selectedPlan.validity}</dd></>}
   <dt>Service</dt><dd>{a.name} · {fmtNumber(a.number)}</dd>
   <dt>Airtime balance</dt><dd>{money(a.balance)}</dd>
  </dl>
  {selectedPlan.features?.length>0&&<ul>{selectedPlan.features.map(f=><li key={f}>{f}</li>)}</ul>}
  {shortfall?<><p>Airtime shortfall: <b>{money(shortfall)}</b></p>{funding.loanRepayment>0&&<p>Outstanding Loan Me repayment: <b>{money(funding.loanRepayment)}</b></p>}{primary('Recharge this service',()=>recharge('topup',{returnPlan:selectedPlan.id,form:{...clean,amount:String(funding.topup/100)}}))}</>:primary('Review plan purchase',()=>start({kind:'plan',plan:selectedPlan.id}))}
 </section>}
 {section==='Activity'&&<section className={styles.card}><h2>Activity</h2><div className={styles.actions}>{choice('Service filter',scope,['Current service','All services'],Scope)}{choice('Status filter',filter,['All statuses','Completed','Pending','Declined'],Filter)}</div>{s.receipts.filter(r=>(scope==='All services'||r.service===a.number)&&(filter==='All statuses'||filter.toLowerCase()===r.status)).map(r=><article className={styles.subcard} key={r.reference}><b>{r.label} · {money(r.total)}</b><p>{r.reference} · {status(r)}</p>{button('Open receipt',()=>openView({...view,receipt:r}))}</article>)}{!s.receipts.some(r=>(scope==='All services'||r.service===a.number)&&(filter==='All statuses'||filter.toLowerCase()===r.status))&&<p>No matching transactions.</p>}</section>}
 {section==='My account'&&<section className={styles.card}><h2>My account</h2><h3>My services</h3>{s.services.map(x=><article className={styles.subcard} key={x.number}><b>{x.name}</b><p>{x.type} · {x.number}</p><div className={styles.actions}>{x.number===a.number?<span>Active service</span>:button('Use service',()=>select(x.number))}{x.number!=='70000001'&&button('Unlink '+x.name,()=>Ask({kind:'unlink',item:x}))}</div></article>)}{button('Link a service',()=>Draft({number:'',name:'',type:types[0],code:'',sent:false}))}
 {draft&&<article className={styles.subcard}><h3>Link a service</h3>{choice('Service type',draft.type,types,type=>Draft({...draft,type}))}{input('Service number',draft.number,number=>Draft({...draft,number,sent:false}),{inputMode:'numeric'})}{input('Nickname',draft.name,name=>Draft({...draft,name}))}{draft.sent?<><p>Demo code: 123456</p>{input('Verification code',draft.code,code=>Draft({...draft,code}),{inputMode:'numeric'})}{primary('Verify and link',()=>act(()=>{S(link(s,draft));Draft(null);Notice('Service linked and active.');}))}</>:primary('Get demo code',()=>act(()=>{link(s,{...draft,code:'123456'});Draft({...draft,sent:true});}))}{button('Cancel linking',()=>Draft(null))}</article>}
 {ask&&<article className={styles.subcard} role="group" aria-label="Confirm change">{ask.kind==='unlink'?<><h3>Unlink {ask.item.name}?</h3><p>{ask.item.number}. Past receipts stay under All services.</p>{primary('Unlink service',()=>act(()=>{S(unlink(s,ask.item.number));Ask(null);}))}</>:<><h3>Reset sample data?</h3><p>This removes all changes and demo receipts in this browser.</p>{primary('Confirm reset',()=>{S(seed());Account(seed().profile);go('Overview');})}</>}{button('Cancel',()=>Ask(null))}</article>}
 <h3>Profile</h3>{input('Display name',account.name,name=>Account({...account,name}),{maxLength:60})}{input('Optional email',account.email,email=>Account({...account,email}),{type:'email',maxLength:120})}{button('Save profile',()=>act(()=>{if(!account.name.trim()||(account.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(account.email)))throw new Error('Enter a display name and a valid optional email.');S({...s,profile:account});Notice('Profile saved.');}))}
 <p><label><input type="checkbox" checked={s.dark} onChange={e=>S({...s,dark:e.target.checked})}/> Dark appearance</label></p>
 <details open={s.offline||undefined}><summary>Test settings</summary><p><label><input type="checkbox" checked={s.test} onChange={e=>S({...s,test:e.target.checked})}/> Enable checkout test controls</label></p>{choice('Connection mode',s.offline?'Offline':'Normal',['Normal','Offline'],v=>S({...s,offline:v==='Offline'}))}{button('Reset sample data',()=>Ask({kind:'reset'}))}</details>
 <p>{button('Sign out',()=>{S({...s,signedIn:false});Auth(authInitial);go('Overview');})}</p></section>}
 {section==='Help centre'&&help}
    </>}
   </div>}
   <footer className={styles.footer}>Demo · No real payments or SMS</footer>
   </div>
  </div>
  {overlay&&<div className={styles.scrim} onClick={e=>{if(e.target===e.currentTarget)closeFlow();}}><section className={styles.sheet} role="dialog" aria-modal="true" aria-label={flowName}>{flowContents}</section></div>}
  {transition&&<div className={styles.pageTransition} data-phase={transition.phase} aria-hidden="true">
   <div className={styles.transitionPanel} data-side="left"/>
   <div className={styles.transitionPanel} data-side="right" onAnimationEnd={finishTransitionStage}/>
   {transition.glyph&&<MotionGlyph name={transition.glyph}/>}
   {transition.icon&&<div className={styles.transitionIcon}><Icon name={transition.icon} size={128}/></div>}
  </div>}
 </main>;
}
