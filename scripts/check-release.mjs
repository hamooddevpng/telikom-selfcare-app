import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
for (const [route,title] of [['raggiana','Raggiana'],['wantok','Wantok']]) {
 const html=await readFile(new URL('../.next/server/app/'+route+'.html',import.meta.url),'utf8');
 assert.match(html,new RegExp('<h1[^>]*>'+title+'</h1>'), route+' must have visible dashboard markup');
 assert.match(html,/>Airtime balance</, route+' must render the account overview');
 const menu=html.match(/<nav[^>]+aria-label="Self-Care"[^>]*>[\s\S]*?<\/nav>/)?.[0]??'';
 for(const entry of ['Home','Recharge','Plans','Activity','More']) {
  assert.ok(menu.includes('<span>'+entry+'</span>'), route+' is missing '+entry+' in its primary menu');
 }
 assert.ok(html.includes('aria-label="Service balance"'),route+' must render the balance card');
 assert.ok(html.includes(route==='raggiana'?'/concept-art/raggiana-motifs.svg':'/demo-art/wide'),route+' must keep its reference artwork');
 assert.doesNotMatch(html,/Your transactions and receipts will appear here|Local guided help/,route+' must not show filler copy');
 assert.doesNotMatch(html,/<iframe\b/i, route+' cannot fall back to the legacy iframe');
}
console.log('Both Self-Care variants contain server-rendered dashboard content.');
for (const variant of ['raggiana','wantok']) {
 for (const [route,heading] of [['sign-in','Sign in'],['sign-up','Create your account']]) {
  const html=await readFile(new URL('../.next/server/app/'+variant+'/'+route+'.html',import.meta.url),'utf8');
  assert.match(html,new RegExp('<h1[^>]*>'+heading+'</h1>'),variant+'/'+route+' must render its own access screen');
  assert.match(html,/>Demo · No real payments or SMS</,variant+'/'+route+' must identify the simulation');
 }
}
console.log('Both concepts contain standalone sign-in and sign-up screens.');
for (const asset of ['logo','mobile','wide']) {
 const bytes=await readFile(new URL('../.next/server/app/demo-art/'+asset+'.body',import.meta.url));
 assert.ok(bytes.length>512,asset+' artwork must not be empty');
 assert.equal(bytes.toString('ascii',0,4),asset==='logo'?'<svg':'RIFF');
}
console.log('All three preview artwork assets are present.');

for(const file of ['logo-light','raggiana-motifs','raggiana-bird']){
 const svg=await readFile(new URL('../public/concept-art/'+file+'.svg',import.meta.url),'utf8');
 assert.ok(svg.startsWith('<svg')&&svg.includes('</svg>'),file+' reference artwork must render');
}

const art=await readFile(new URL('../app/selfcare/recharge-art.jsx',import.meta.url),'utf8');
for(const name of ['TopUp','Voucher','Loan','Power','Transfer']){
 assert.ok(art.includes('function '+name+'('),name+' is missing its vector illustration');
}
assert.doesNotMatch(art,/<image\b|<img\b/i,'Recharge illustrations must not embed photographs');
console.log('Five photo-free Recharge illustrations are present.');
