import test from 'node:test';
import assert from 'node:assert/strict';
import {sendAndroidReceipt} from '../app/selfcare/receipt-platform.mjs';

test('native WebView receives only the requested demo receipt action',()=>{
 const received=[];
 const env={navigator:{userAgent:'Chrome/120 TelikomSelfCareDemo/1'},TelikomReceipt:{postMessage:m=>received.push(JSON.parse(m))}};
 const receipt={action:'save',name:'DEMO-00001.txt',text:'Airtime top-up'};
 assert.equal(sendAndroidReceipt(env,receipt),'sent');
 assert.equal(sendAndroidReceipt(env,{action:'copy',reference:'DEMO-00001'}),'sent');
 assert.deepEqual(received,[receipt,{action:'copy',reference:'DEMO-00001'}]);
});

test('regular browsers keep their existing clipboard and download behavior',()=>{
 const env={navigator:{userAgent:'Chrome/120'},TelikomReceipt:{postMessage:()=>assert.fail('non-app bridge')}};
 assert.equal(sendAndroidReceipt(env,{action:'copy'}),'browser');
});

test('outdated WebViews receive a clear fallback instead of a silent download',()=>{
 const navigator={userAgent:'Chrome/120 TelikomSelfCareDemo/1'};
 assert.equal(sendAndroidReceipt({navigator},{action:'save'}),'unavailable');
 assert.equal(sendAndroidReceipt({navigator,TelikomReceipt:{postMessage(){throw Error();}}},{action:'save'}),'unavailable');
});
