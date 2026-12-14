import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
for (const [route,title] of [['raggiana','Raggiana'],['wantok','Wantok']]) {
 const html=await readFile(new URL('../.next/server/app/'+route+'.html',import.meta.url),'utf8');
 assert.match(html,new RegExp('<h1[^>]*>'+title+'</h1>'), route+' must have visible dashboard markup');
 assert.match(html,/>Airtime balance</, route+' must render the account overview');
 assert.match(html,/<button[^>]*>Recharge<\/button>/,route+' must render a Recharge control');
 assert.doesNotMatch(html,/<iframe\b/i, route+' cannot fall back to the legacy iframe');
}
console.log('Both Self-Care variants contain server-rendered dashboard content.');
for (const asset of ['logo','mobile','wide']) {
 const bytes=await readFile(new URL('../.next/server/app/demo-art/'+asset+'.body',import.meta.url));
 assert.ok(bytes.length>512,asset+' artwork must not be empty');
 assert.equal(bytes.toString('ascii',0,4),asset==='logo'?'<svg':'RIFF');
}
console.log('All three preview artwork assets are present.');
