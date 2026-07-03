import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { JSDOM } from 'jsdom';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const BUNDLE = join(ROOT, 'dist/content.js');
const hasBuild = existsSync(BUNDLE);
const CONTENT_SRC = hasBuild ? readFileSync(BUNDLE, 'utf8') : '';

const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const root = (doc) => doc.querySelector('.jv-root');

function activate(rawText, { contentType = 'application/json', storage = {}, bodyHtml } = {}) {
  const inner = bodyHtml != null ? bodyHtml : `<pre>${escapeHtml(rawText)}</pre>`;
  const dom = new JSDOM(`<!DOCTYPE html><html><head></head><body>${inner}</body></html>`, {
    url: 'https://api.example.com/data.json',
    pretendToBeVisual: true,
    runScripts: 'outside-only',
  });
  const { window } = dom;
  Object.defineProperty(window.document, 'contentType', { value: contentType, configurable: true });
  window.HTMLElement.prototype.scrollIntoView = function () {};

  const store = { ...storage };
  window.navigator.clipboard = { writeText: () => Promise.resolve() };
  window.fetch = () => Promise.reject(new Error('network disabled in test'));
  window.chrome = {
    runtime: { lastError: null, getURL: (p) => p, openOptionsPage: () => {} },
    storage: {
      sync: {
        get: (defaults, cb) => cb({ ...defaults, ...store }),
        set: (obj, cb) => { Object.assign(store, obj); cb && cb(); },
      },
    },
  };

  window.eval(CONTENT_SRC);
  return { doc: window.document, window };
}

async function waitForRoot(doc, ms = 1500) {
  const start = Date.now();
  while (Date.now() - start < ms) {
    if (root(doc)) return root(doc);
    await sleep(15);
  }
  return null;
}

const skip = !hasBuild && 'run `npm run build` first';

test('mounts the viewer and renders every syntax type', { skip }, async () => {
  const { doc } = activate(JSON.stringify({
    name: 'Ada', age: 36, admin: true, note: null, tags: ['x', 'y'], meta: { active: false },
  }));
  const r = await waitForRoot(doc);
  assert.ok(r, 'viewer root mounted');
  for (const cls of ['text-key', 'text-string', 'text-number', 'text-boolean', 'text-null']) {
    assert.ok(r.querySelector(`.${cls}`), `expected a .${cls} node`);
  }
  assert.ok([...r.querySelectorAll('.text-key')].some((k) => k.textContent === '"name"'), 'renders the "name" key');
});

test('toolbar actions are present', { skip }, async () => {
  const { doc } = activate(JSON.stringify({ a: 1 }));
  const r = await waitForRoot(doc);
  const labels = [...r.querySelectorAll('button')].map((b) => b.textContent);
  for (const label of ['Expand all', 'Collapse all', 'Copy', 'Raw']) {
    assert.ok(labels.includes(label), `toolbar has "${label}"`);
  }
});

test('parses JSONP and notes it in the meta line', { skip }, async () => {
  const { doc } = activate('callback({"ok": true, "n": 42});');
  const r = await waitForRoot(doc);
  assert.ok(r, 'JSONP payload formatted');
  assert.ok(r.textContent.includes('JSONP'), 'meta notes JSONP');
});

test('is non-destructive on invalid JSON', { skip }, async () => {
  const { doc } = activate('{not valid json');
  await sleep(250);
  assert.equal(root(doc), null, 'no viewer for unparseable body');
  assert.ok(doc.querySelector('pre'), 'original content untouched');
});

test('honours the master enabled switch', { skip }, async () => {
  const { doc } = activate('{"a":1}', { storage: { enabled: false } });
  await sleep(250);
  assert.equal(root(doc), null, 'disabled -> no formatting');
});

test('large payloads render collapsed with a notice', { skip }, async () => {
  const big = JSON.stringify({ items: Array.from({ length: 50 }, (_, i) => ({ i })) });
  const { doc } = activate(big, { storage: { maxAutoFormatBytes: 10 } });
  const r = await waitForRoot(doc);
  assert.ok(r, 'still renders');
  assert.ok(r.textContent.includes('Large document'), 'shows large-document notice');
});
