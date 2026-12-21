import {initialSectionForPath,pathForView} from './routes.mjs';
const marker='__telikomView';
const storageKey=(scope,session)=>'telikom-tab-v1:'+scope+':'+session;
const sampleCode=x=>x==='111122223333'?x:'';
const sampleMeter=x=>x==='12345678901'?x:'';
const sampleNumber=x=>/^700000\d\d$/.test(x??'')?x:'';

// Persist only the demo view for this tab. No account credentials, actual
// voucher entries or arbitrary meter numbers are copied into it.
function safeView(view){
 const {form,receipt,tx}=view;
 return {...view,form:{...form,code:sampleCode(form.code),meter:sampleMeter(form.meter),recipient:sampleNumber(form.recipient)},
  tx:tx?{kind:tx.kind,service:sampleNumber(tx.service),method:tx.method,amount:tx.amount,plan:tx.plan,
   returnPlan:tx.returnPlan,terms:tx.terms,code:sampleCode(tx.code),meter:sampleMeter(tx.meter),recipient:sampleNumber(tx.recipient)}:null,
  receipt:receipt?{reference:receipt.reference,date:receipt.date}:null,
 };
}

export function connectNavigation(initial,show,{scope,restore}){
 const previousMarker=window.history.state?.[marker];
 let saved=null;
 try{if(previousMarker?.scope===scope){
  const record=JSON.parse(sessionStorage.getItem(storageKey(scope,previousMarker.session))??'null');
  if(record?.entries?.some(([id])=>id===previousMarker.id))saved=record;
 }}catch{}
 const session=saved?previousMarker.session:Math.random().toString(36).slice(2);
 const path=window.location.pathname;
 const direct=path==='/recharge'||new URLSearchParams(window.location.search).get('screen')==='recharge';
 const initialView={...initial,section:direct?'Recharge':initialSectionForPath(path)};
 let current=saved?previousMarker.id:0,serial=saved?saved.serial:0,moving=false,restoring=Boolean(saved||direct);
 const views=saved?new Map(saved.entries.map(([id,entry])=>[id,{...entry,view:restore(entry.view)}])):
  new Map([[0,{previous:null,view:initialView}]]);
 const state=id=>({...window.history.state,[marker]:{scope,session,id}});
 const url=view=>{
  const next=new URL(window.location.href);
  next.pathname=pathForView(view,next.pathname);
  next.searchParams.delete('screen');
  return next.pathname+next.search+next.hash;
 };
 let lastWritten;
 const persist=()=>{
  try{
   const packed=JSON.stringify({serial,entries:[...views].map(([id,entry])=>[id,{previous:entry.previous,view:safeView(entry.view)}])});
   if(packed!==lastWritten){sessionStorage.setItem(storageKey(scope,session),packed);lastWritten=packed;}
  }catch{}
 };
 window.history.replaceState(state(current),'',url(views.get(current).view));
 const oldScroll=window.history.scrollRestoration;
 window.history.scrollRestoration='manual';
 if(restoring)show(views.get(current).view);
 const onPop=event=>{
  const entry=event.state?.[marker];
  if(entry?.scope!==scope||entry.session!==session||!views.has(entry.id))return;
  current=entry.id;
  moving=false;
  show(views.get(current).view);
 };
 window.addEventListener('popstate',onPop);
 return {
  save(view){
   if(restoring){restoring=false;return;}
   if(!moving){views.get(current).view=view;persist();}
  },
  open(view,{replace=false}={}){
   if(moving)return;
   if(replace){
    views.get(current).view=view;
    window.history.replaceState(state(current),'',url(view));
   }else{
    const next=++serial;
    for(const id of views.keys())if(id>current)views.delete(id);
    window.history.pushState(state(next),'',url(view));
    views.set(next,{previous:current,view});
    current=next;
   }
   persist();
   show(view);
  },
  updatePrevious(patch){
   const id=views.get(current).previous;
   if(id!==null){views.get(id).view={...views.get(id).view,...patch};persist();}
  },
  back(count=1){
   if(moving)return;
   let target=current,steps=0;
   while(steps<count&&views.get(target).previous!==null){target=views.get(target).previous;steps++;}
   if(!steps){
    if(views.get(current).view.section!=='Overview')this.open({...initial,section:'Overview'},{replace:true});
    return;
   }
   moving=true;
   window.history.go(-steps);
  },
  disconnect(){window.history.scrollRestoration=oldScroll;window.removeEventListener('popstate',onPop);},
 };
}
