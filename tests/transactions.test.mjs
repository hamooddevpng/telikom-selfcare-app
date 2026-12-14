import {test} from 'node:test';
import assert from 'node:assert/strict';
import {seed, review, confirm} from '../app/selfcare/model.mjs';
const prepaid='70000001', work='70000002';
const tx=(state,kind,fields={},outcome='completed')=>confirm(state,review(state,{kind,service:prepaid,...fields}),outcome);
test('weekly data debits airtime; monthly shortfall and top up preserve service',()=>{
 const start=seed();
 let next=tx(start,'plan',{plan:'weekly'}); assert.equal(next.services[0].balance,950); assert.equal(next.receipts[0].method,'Airtime');
 let monthly=review(start,{kind:'plan',service:prepaid,plan:'monthly'}); assert.equal(monthly.shortfall,2550);
 next=tx(start,'topup',{amount:'50',method:'Card',returnPlan:'monthly'}); assert.equal(next.receipts[0].returnPlan,'monthly');
 next=tx(next,'plan',{plan:next.receipts[0].returnPlan}); assert.equal(next.services[0].balance,2450);
});
test('topup, one-use voucher, loan repayment and transfer',()=>{
 let s=tx(seed(),'topup',{amount:'12.50',method:'BSP Pay'}); assert.equal(s.services[0].balance,3700);
 s=tx(s,'voucher',{code:'111122223333'}); assert.equal(s.services[0].balance,4700);
 assert.throws(()=>tx(s,'voucher',{code:'111122223333'}),/already/);
 s=tx(s,'loan',{amount:'3',terms:true}); assert.equal(s.services[0].debt,330); assert.throws(()=>tx(s,'loan',{amount:'3',terms:true}),/outstanding/);
 s=tx(s,'topup',{amount:'10',method:'Card'}); assert.equal(s.receipts[0].credited,670);
 s=tx(s,'transfer',{amount:'4.25',recipient:'70000009'}); assert.equal(s.receipts[0].recipient,'70000009');
 assert.throws(()=>tx(s,'transfer',{amount:'4.25',recipient:prepaid}),/different/);
});
test('GetPawa and paying the Work bill create matching receipts',()=>{
 let s=tx(seed(),'power',{amount:'50',meter:'12345678901',method:'USSD'}); assert.equal(s.receipts[0].total,5150);
 s=tx(s,'bill',{service:work,method:'Card'}); assert.equal(s.receipts[0].total,8500); assert.equal(s.services[1].balance,0);
});
test('validation and offline record nothing; declined and pending never apply',()=>{
 const s=seed(); assert.throws(()=>tx(s,'topup',{amount:'12.345',method:'Card'}),/two decimal/);
 assert.throws(()=>tx({...s,offline:true},'topup',{amount:'10',method:'Card'}),/Offline/);
 assert.equal(s.receipts.length,0);
 const d=tx(s,'topup',{amount:'10',method:'Card'},'declined'); assert.equal(d.services[0].balance,2450);
 let p=tx(d,'topup',{amount:'10',method:'Card'},'pending'); assert.equal(p.services[0].balance,2450); assert.equal(p.receipts[0].status,'pending');
 assert.throws(()=>tx(p,'topup',{amount:'10',method:'Card'}),/already pending/);
});
