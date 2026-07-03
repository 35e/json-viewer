import { createRoot } from 'react-dom/client';
import viewerCss from './content.css?inline';
import { getOptions } from '../lib/options.js';
import {
  isJsonContentType,
  isPlainContentType,
  looksLikeJson,
  parseJson,
} from '../lib/json.js';
import Viewer from './Viewer.jsx';

function log(...args) {
  try {
    console.debug('%c[JSON Viewer]', 'color:#4f46e5;font-weight:bold', ...args);
  } catch {
  }
}

function getRawFromDom() {
  const pre = document.querySelector('pre');
  if (pre && pre.textContent) return pre.textContent;
  if (document.body && document.body.children.length === 0) {
    return document.body.textContent || '';
  }
  return '';
}

function injectStyles() {
  const style = document.createElement('style');
  style.textContent = viewerCss;
  (document.head || document.documentElement).appendChild(style);
}

function mount(value, { raw, opts, jsonp, overBudget }) {
  injectStyles();
  while (document.body.firstChild) document.body.removeChild(document.body.firstChild);
  const container = document.createElement('div');
  document.body.appendChild(container);
  createRoot(container).render(
    <Viewer json={value} raw={raw} opts={opts} jsonp={jsonp} overBudget={overBudget} />,
  );
}

function start() {
  if (window.__jsonViewerActive) return;

  const contentType = (document.contentType || '').toLowerCase();
  const isJsonType = isJsonContentType(contentType);
  const isPlainType = isPlainContentType(contentType);

  if (!isJsonType && !isPlainType) return;

  if (isPlainType && !isJsonType) {
    const pre = document.querySelector('pre');
    if (!pre || !looksLikeJson(pre.textContent || '')) return;
  }

  window.__jsonViewerActive = true;
  log('content-type:', contentType || '(none)', '| treated as JSON:', isJsonType);

  getOptions().then(async (opts) => {
    if (!opts.enabled) return log('auto-format disabled - leaving page untouched');
    if (isPlainType && !isJsonType && !opts.sniffPlainText) {
      return log('text/plain sniffing is off - leaving page untouched');
    }

    let raw = getRawFromDom();
    let parsed = raw ? parseJson(raw) : { ok: false };

    if (!parsed.ok && isJsonType) {
      try {
        log('no parseable JSON in the DOM (Chrome native viewer?) - fetching source');
        const resp = await fetch(location.href, { credentials: 'include' });
        const body = await resp.text();
        const fetched = parseJson(body);
        if (fetched.ok) {
          parsed = fetched;
          raw = body;
        }
      } catch (e) {
        log('fetch fallback failed:', (e && e.message) || e);
      }
    }

    if (!parsed.ok) return log('body is not valid JSON - leaving page as-is');
    if (!document.body) return;

    const overBudget = raw.length > opts.maxAutoFormatBytes;
    mount(parsed.value, { raw, opts, jsonp: parsed.jsonp || null, overBudget });
  });
}

start();
