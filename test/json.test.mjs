import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  isJsonContentType,
  isPlainContentType,
  looksLikeJson,
  typeOf,
  pluralize,
  formatBytes,
  clamp,
  parseJson,
  describe,
  stringify,
  collectMatches,
} from '../src/lib/json.js';
import { DEFAULTS, mergeOptions } from '../src/lib/options.js';

test('isJsonContentType recognises JSON media types', () => {
  for (const ct of ['application/json', 'application/JSON; charset=utf-8', 'application/ld+json', 'text/json', 'application/x-json']) {
    assert.ok(isJsonContentType(ct), `${ct} should be JSON`);
  }
  for (const ct of ['text/html', 'text/plain', 'application/javascript', '']) {
    assert.ok(!isJsonContentType(ct), `${ct} should not be JSON`);
  }
});

test('isPlainContentType matches text/plain and empty types', () => {
  assert.ok(isPlainContentType('text/plain'));
  assert.ok(isPlainContentType('text/plain; charset=utf-8'));
  assert.ok(isPlainContentType(''));
  assert.ok(!isPlainContentType('application/json'));
});

test('looksLikeJson sniffs leading tokens', () => {
  for (const s of ['  {"a":1}', '[1,2]', '"hi"', '-42', 'true', 'null']) {
    assert.ok(looksLikeJson(s), `${JSON.stringify(s)} looks like JSON`);
  }
  assert.ok(!looksLikeJson('<html>'));
  assert.ok(!looksLikeJson('hello world'));
});

test('typeOf distinguishes null, array, and object', () => {
  assert.equal(typeOf(null), 'null');
  assert.equal(typeOf([1]), 'array');
  assert.equal(typeOf({}), 'object');
  assert.equal(typeOf('x'), 'string');
  assert.equal(typeOf(1), 'number');
  assert.equal(typeOf(true), 'boolean');
});

test('pluralize and formatBytes', () => {
  assert.equal(pluralize(1, 'item'), '1 item');
  assert.equal(pluralize(3, 'key'), '3 keys');
  assert.equal(formatBytes(512), '512 B');
  assert.equal(formatBytes(2048), '2.0 KB');
  assert.equal(formatBytes(3 * 1024 * 1024), '3.0 MB');
});

test('clamp bounds values and falls back on NaN', () => {
  assert.equal(clamp(5, 0, 10, 2), 5);
  assert.equal(clamp(-1, 0, 10, 2), 0);
  assert.equal(clamp(99, 0, 10, 2), 10);
  assert.equal(clamp(NaN, 0, 10, 2), 2);
});

test('parseJson parses plain JSON', () => {
  assert.deepEqual(parseJson('{"a":1}'), { ok: true, value: { a: 1 } });
  assert.deepEqual(parseJson('42'), { ok: true, value: 42 });
});

test('parseJson strips XSSI guard prefixes', () => {
  assert.deepEqual(parseJson(")]}'\n{\"secure\":1}").value, { secure: 1 });
  assert.deepEqual(parseJson('while(1);[1,2]').value, [1, 2]);
  assert.deepEqual(parseJson("for(;;);{\"x\":true}").value, { x: true });
});

test('parseJson unwraps JSONP and reports the callback name', () => {
  const r = parseJson('callback({"ok":true, "n":42});');
  assert.equal(r.ok, true);
  assert.equal(r.jsonp, 'callback');
  assert.deepEqual(r.value, { ok: true, n: 42 });
});

test('parseJson returns { ok:false } on invalid input', () => {
  assert.deepEqual(parseJson('{not valid'), { ok: false });
});

test('describe summarises kind, count, and size', () => {
  assert.equal(describe({ a: 1, b: 2 }, '{"a":1,"b":2}'), 'Object · 2 keys · 13 B');
  assert.equal(describe([1], '[1]'), 'Array · 1 item · 3 B');
  assert.equal(describe(42, '42'), 'Number · 2 B');
});

test('stringify copies strings raw and pretty-prints the rest', () => {
  assert.equal(stringify('hi'), 'hi');
  assert.equal(stringify({ a: 1 }), '{\n  "a": 1\n}');
});

test('collectMatches finds keys and values, and returns paths', () => {
  const data = { level1: { level2: { target: 'find-me-needle' } }, other: 5 };
  const matches = collectMatches(data, 'needle');
  assert.equal(matches.length, 1);
  assert.deepEqual(matches[0], ['level1', 'level2', 'target']);

  assert.deepEqual(collectMatches(data, 'level2'), [['level1', 'level2']]);
  assert.deepEqual(collectMatches(data, ''), []);
  assert.deepEqual(collectMatches(data, '5'), [['other']]);
});

test('collectMatches respects the result limit', () => {
  const big = Array.from({ length: 50 }, (_, i) => `needle-${i}`);
  assert.equal(collectMatches(big, 'needle', 10).length, 10);
});

test('mergeOptions applies defaults and drops unknown keys', () => {
  assert.deepEqual(mergeOptions(null), DEFAULTS);
  const merged = mergeOptions({ theme: 'dark', bogus: 1 });
  assert.equal(merged.theme, 'dark');
  assert.equal(merged.enabled, DEFAULTS.enabled);
  assert.ok(!('bogus' in merged));
});
