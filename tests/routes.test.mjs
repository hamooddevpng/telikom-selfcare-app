import test from 'node:test';
import assert from 'node:assert/strict';
import {sectionPaths,initialSectionForPath,pathForView} from '../app/selfcare/routes.mjs';
import config from '../next.config.mjs';
test('all primary sections have clean round-trip routes',()=>{for(const [section,path] of Object.entries(sectionPaths)){assert.equal(initialSectionForPath(path),section);assert.equal(pathForView({section},'/'),path);}});
test('comparison and detail routes remain refreshable',()=>{assert.equal(pathForView({section:'Plan details'},'/'),'/plans');assert.equal(pathForView({section:'Comparison',compareType:'airtime'},'/'),'/airtime-cards');assert.equal(pathForView({section:'Overview'},'/sign-in'),'/sign-in');});
test('old links resolve to clean Wantok routes',async()=>{const redirects=await config.redirects();for(const variant of ['wantok','raggiana']){assert.ok(redirects.some(x=>x.source==='/'+variant+'/recharge'&&x.destination==='/recharge'));assert.ok(redirects.some(x=>x.source==='/'+variant&&x.destination==='/'&&!x.has));}});
