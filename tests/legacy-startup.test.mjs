import assert from 'node:assert/strict';
import test from 'node:test';
import { GET } from '../app/legacy/route.js';

test('legacy preview emits its mount element before the synchronous React bootstrap', async () => {
  const response = await GET();
  assert.equal(response.headers.get('content-type'), 'text/html; charset=utf-8');
  const html = await response.text();
  const root = html.indexOf('<div id="root"></div>');
  const startup = html.indexOf('createRoot)(document.getElementById(`root`))');
  const bridge = html.indexOf('window.parent.location.assign');
  assert.ok(root !== -1 && startup !== -1, 'expected the mount and React bootstrap');
  assert.ok(root < startup, 'React must start after the mount div has been parsed');
  assert.ok(startup < bridge && bridge < html.lastIndexOf('</body>'), 'keep the concept navigation bridge');
});
