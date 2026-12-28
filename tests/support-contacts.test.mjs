import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../app/selfcare/support.jsx',import.meta.url),'utf8');

test('Support never presents an emergency number or unverified contact as routine assistance',()=>{
 for(const unsafe of ['tel:111','Directory Assistance','Directory assistance','7600 1555','67576001555','wa.me/','Mobile_Support@','Section 144','maps.app.goo.gl','telikom-frontend.onrender.com']){
  assert.ok(!source.includes(unsafe),'unsupported Support value: '+unsafe);
 }
 assert.ok(source.includes('tel:1555'));
 assert.ok(source.includes('tel:+67576003555'));
 assert.ok(source.includes('customercare@telikom.com.pg'));
 assert.ok(source.includes('https://www.telikom.com.pg/contact/'));
 assert.ok(source.includes('https://www.telikom.com.pg/locations/retail/'));
});
