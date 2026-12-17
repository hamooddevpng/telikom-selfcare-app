import {websitePlans} from './website-catalogue.mjs';
const prepaid='Prepaid mobile', postpaid='Postpaid mobile', fixed='Fixed broadband';
export const types=[prepaid,postpaid,fixed];
export const plans=[
 {id:'weekly',name:'Weekly Data',category:'Data',days:7,data:'5 GB',price:1500},
 {id:'monthly',name:'Monthly Data',category:'Data',days:30,data:'20 GB',price:5000},
 ...websitePlans
];
export const money=n=>'K'+(n/100).toFixed(2);
export function planFunding(plan,service){
 const shortfall=Math.max(0,plan.price-service.balance);
 const loanRepayment=shortfall?service.debt:0;
 return {shortfall,loanRepayment,topup:shortfall?Math.max(100,shortfall+loanRepayment):0};
}
export function service(number,name,type,billing='Online') {
 return {number,name,type,billing,balance:type===prepaid?2450:type===postpaid?8500:12000,debt:0,usage:type===fixed?'84 GB remaining':type===postpaid?'12 GB remaining':'2.8 GB remaining',addOns:[]};
}
export function seed() {
 return {services:[service('70000001','My mobile',prepaid),service('70000002','Work mobile',postpaid),service('70000003','Home internet',fixed)],active:'70000001',signedIn:true,profile:{name:'Demo customer',email:''},dark:false,test:false,offline:false,receipts:[],vouchers:[]};
}
function demand(test,message){if(!test) throw new Error(message);}
export function link(s,{number,name,type,billing,code}) {
 demand(/^700000\d\d$/.test(number),'Use an eight-digit sample service number starting with 700000.');
 demand(types.includes(type)&&name.trim(),'Choose a type and enter a nickname.');
 demand(!s.services.some(a=>a.number===number),'This service is already linked.');
 demand(code==='123456','Enter the displayed demo code.');
 return {...s,active:number,services:[...s.services,service(number,name.trim(),type,billing)]};
}
export function unlink(s,number) {
 demand(number!=='70000001','You cannot unlink the primary service.');
 return {...s,active:s.active===number?'70000001':s.active,services:s.services.filter(a=>a.number!==number)};
}
export function review(s,input) {
 const {kind,service:number,method,recipient,meter,returnPlan}=input;
 const a=s.services.find(a=>a.number===number);
 demand(a,'Select a linked service.');
 const t={kind,service:number,name:a.name,fee:0,method,amount:0,shortfall:0};
 const amount=(min,max,whole=false)=>{
   const value=String(input.amount).trim();
   demand((whole?/^\d+$/:/^\d+(\.\d{1,2})?$/).test(value),whole?'Enter an amount in whole kina.':'Enter an amount with up to two decimal places.');
   const cents=Math.round(Number(value)*100);
   demand(cents>=min && cents<=max,'Enter an amount from '+money(min)+' to '+money(max)+'.'); return cents;
 };
 const chooseMethod=(list=['Card','BSP Pay'])=>demand(list.includes(method),'Choose a payment method.');
 if (['plan','topup','voucher','loan','transfer'].includes(kind)) demand(a.type===prepaid,'Choose a prepaid service.');
 switch(kind) {
 case 'plan': {
  const p=plans.find(p=>p.id===input.plan); demand(p,'Select a plan.');
  Object.assign(t,{plan:p.id,label:p.name,amount:p.price,method:'Airtime',shortfall:Math.max(0,p.price-a.balance),details:[p.data,p.validity||(p.days?p.days+' days':'')].filter(Boolean).join(' · ')});
  break; }
 case 'topup':
  chooseMethod();
  Object.assign(t,{label:'Airtime top-up',amount:amount(100,30000),returnPlan});break;
 case 'voucher':
  demand(input.code==='111122223333','Use the displayed sample voucher.');
  demand(!s.vouchers.includes(input.code),'This voucher was already redeemed.');
  Object.assign(t,{label:'Voucher credit',amount:1000,code:input.code,method:'Voucher'});break;
 case 'loan':
  demand(!a.debt,'An advance is already outstanding.'); demand(input.terms,'Accept the repayment terms.');
  t.amount=amount(300,1000); demand([300,500,700,1000].includes(t.amount),'Select a listed advance.');
  Object.assign(t,{label:'Loan Me advance',fee:t.amount/10,method:'Loan Me',terms:true});break;
 case 'power':
  chooseMethod(['Card','BSP Pay','USSD']); demand(/^\d{11}$/.test(meter),'Enter an 11-digit demo meter number.');
  Object.assign(t,{label:'GetPawa',amount:amount(500,50000,true),meter,fee:150});break;
 case 'transfer':
  demand(/^700000\d\d$/.test(recipient)&&recipient!==number,'Enter a different sample mobile number.');
  t.amount=amount(100,5000); demand(t.amount<=a.balance,'Not enough airtime.');
  Object.assign(t,{label:'Airtime transfer',recipient,method:'Airtime'});break;
 case 'bill':
  demand(a.type!==prepaid && a.balance>0,'No bill to pay for this service.'); chooseMethod();
  Object.assign(t,{label:'Bill payment',amount:a.balance});break;
 default: throw new Error('Select a transaction.');
 }
 return {...t,total:t.amount+t.fee,key:JSON.stringify([kind,number,t.amount,t.method,t.plan,t.meter,t.recipient,t.code])};
}
export function confirm(s,t,outcome='completed') {
 demand(!s.offline,'Offline. Switch to Normal in Test settings before trying again.');
 demand(['completed','pending','declined'].includes(outcome),'Choose a valid outcome.');
 demand(!s.receipts.some(r=>r.status==='pending' && (r.key===t.key || (t.code && r.code===t.code))),'A matching transaction is already pending.');
 const i=s.services.findIndex(a=>a.number===t.service);
 demand(i!==-1,'This service is no longer linked.');
 const a=s.services[i], p=plans.find(p=>p.id===t.plan);
 demand(!['plan','transfer'].includes(t.kind)||a.balance>=t.amount,'Not enough airtime.');
 demand(t.kind!=='bill'||a.balance===t.amount,'The balance changed. Review again.');
 demand(t.kind!=='voucher'||!s.vouchers.includes(t.code),'This voucher was already redeemed.');
 demand(t.kind!=='loan'||!a.debt,'An advance is already outstanding.');
 const services=[...s.services], vouchers=[...s.vouchers];
 const receipt={...t,status:outcome,reference:'DEMO-'+String(s.receipts.length+1).padStart(5,'0'),date:new Date().toISOString(),applied:outcome==='completed'};
 if (outcome==='completed') {
   let balance=a.balance, debt=a.debt, addOns=a.addOns;
   if(t.kind==='plan'){balance-=t.amount; addOns=[...addOns,{...p,expires:p.days?new Date(Date.now()+p.days*864e5).toISOString().slice(0,10):null}];}
   if(t.kind==='topup'){const paid=Math.min(debt,t.amount); debt-=paid; receipt.repaid=paid; receipt.credited=t.amount-paid;balance+=receipt.credited;}
   if(t.kind==='voucher'){balance+=t.amount; vouchers.push(t.code);}
   if(t.kind==='loan'){balance+=t.amount;debt=t.total;}
   if(t.kind==='transfer'){balance-=t.amount;const recipientIndex=services.findIndex(x=>x.number===t.recipient&&x.type===prepaid); if(recipientIndex!==-1)services[recipientIndex]={...services[recipientIndex],balance:services[recipientIndex].balance+t.amount};}
   if(t.kind==='bill')balance=0;
   services[i]={...a,balance,debt,addOns};
 }
 return {...s,services,vouchers,receipts:[receipt,...s.receipts]};
}
