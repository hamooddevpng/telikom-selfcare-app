import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const art='public/concept-art/';
test('adjacent diagonal rows have separate, varied motif sets and a seamless repeat',()=>{
 const a=readFileSync(art+'wantok-wallpaper-row.svg','utf8');
 const bPath=art+'wantok-wallpaper-row-alt.svg';
 assert.ok(existsSync(bPath),'adjacent rows must use separate artwork');
 const b=readFileSync(bPath,'utf8');
 const motifs=s=>[...s.matchAll(/data-glyph="([^"]+)"/g)].map(m=>m[1]);
 for(const row of [a,b]){
  assert.match(row,/viewBox="0 0 2520 112"/);
  const values=motifs(row);
  assert.equal(values.length,18);
  assert.equal(new Set(values).size,18);
 }
 assert.equal(motifs(a).filter(name=>motifs(b).includes(name)).length,0);
 const css=readFileSync('app/selfcare/portal.module.css','utf8');
 assert.match(css,/\.glyphField::after\{[^}]*wantok-wallpaper-row-alt\.svg/);
 assert.match(css,/background-size:2520px 112px/);
 assert.match(css,/to\{background-position:2520px 0\}/);
 assert.match(css,/to\{background-position:-2450px 56px\}/);
});
