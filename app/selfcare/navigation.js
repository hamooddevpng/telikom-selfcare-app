const marker='__telikomView';

// Browser history stores only a key; editable forms and receipt views are
// held for this tab session and never written to the address bar or storage.
export function connectNavigation(initial,show){
 const session=Math.random().toString(36).slice(2);
 let current=0,serial=0,moving=false;
 const views=new Map([[0,{previous:null,view:initial}]]);
 const state=id=>({...window.history.state,[marker]:{session,id}});
 window.history.replaceState(state(current),'');
 const onPop=event=>{
  const entry=event.state?.[marker];
  if(entry?.session!==session||!views.has(entry.id))return;
  current=entry.id;
  moving=false;
  show(views.get(current).view);
 };
 window.addEventListener('popstate',onPop);
 return {
  save(view){if(!moving)views.get(current).view=view;},
  open(view,{replace=false}={}){
   if(moving)return;
   if(replace){
    views.get(current).view=view;
   }else{
    const next=++serial;
    window.history.pushState(state(next),'');
    views.set(next,{previous:current,view});
    current=next;
   }
   show(view);
  },
  back(count=1){
   if(moving)return;
   let target=current,steps=0;
   while(steps<count&&views.get(target).previous!==null){
    target=views.get(target).previous;
    steps++;
   }
   if(!steps)return;
   moving=true;
   window.history.go(-steps);
  },
  disconnect(){window.removeEventListener('popstate',onPop);},
 };
}
