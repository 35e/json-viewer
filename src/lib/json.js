export const HEX_COLOR_RE = /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

const JSON_TYPE_RE = /^(?:application|text)\/(?:[\w.+-]*\+)?json\b/i;

export function isJsonContentType(contentType) {
  const ct = (contentType || '').toLowerCase();
  return JSON_TYPE_RE.test(ct) || ct === 'application/x-json';
}

export function isPlainContentType(contentType) {
  const ct = (contentType || '').toLowerCase();
  return /^text\/plain\b/.test(ct) || ct === '';
}

export function looksLikeJson(text) {
  const head = text.slice(0, 1024).replace(/^\s+/, '');
  return /^[[{"]/.test(head) || /^-?\d/.test(head) || /^(?:true|false|null)\b/.test(head);
}

export function typeOf(v) {
  if (v === null) return 'null';
  if (Array.isArray(v)) return 'array';
  return typeof v;
}

export function pluralize(n, word) {
  return `${n} ${word}${n === 1 ? '' : 's'}`;
}

export function formatBytes(n) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

export function clamp(n, min, max, fallback) {
  if (Number.isNaN(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

const SEP = '\u0001';
export function pathKey(path) {
  return path.join(SEP);
}

export function parseJson(text) {
  let s = text.replace(/^\uFEFF/, '');
  const trimmed = s.replace(/^\s+/, '');
  const guards = [")]}'\n", ")]}'", 'while(1);', 'for(;;);', ")]}',\n"];
  for (const guard of guards) {
    if (trimmed.indexOf(guard) === 0) {
      s = trimmed.slice(guard.length);
      break;
    }
  }

  try {
    return { ok: true, value: JSON.parse(s) };
  } catch {
  }

  const m = s.match(/^\s*([\w$][\w$.[\]"']*)\s*\(([\s\S]*?)\)\s*;?\s*$/);
  if (m) {
    try {
      return { ok: true, value: JSON.parse(m[2]), jsonp: m[1] };
    } catch {
    }
  }
  return { ok: false };
}

export function describe(value, raw) {
  const t = typeOf(value);
  const kind = t === 'array' ? 'Array' : t === 'object' ? 'Object' : t[0].toUpperCase() + t.slice(1);
  let count = '';
  if (t === 'array') count = ` · ${pluralize(value.length, 'item')}`;
  else if (t === 'object') count = ` · ${pluralize(Object.keys(value).length, 'key')}`;
  const size = raw ? ` · ${formatBytes(raw.length)}` : '';
  return kind + count + size;
}

export function stringify(value) {
  return typeOf(value) === 'string' ? value : JSON.stringify(value, null, 2);
}

export function collectMatches(rootValue, rawQuery, limit = 2000) {
  const query = rawQuery.trim().toLowerCase();
  const matches = [];
  if (!query) return matches;

  (function collect(value, path, keyLabel) {
    if (matches.length >= limit) return;
    if (keyLabel != null && String(keyLabel).toLowerCase().includes(query)) {
      matches.push(path);
    }
    const t = typeOf(value);
    if (t === 'object' || t === 'array') {
      const keys = t === 'array' ? value.map((_, i) => i) : Object.keys(value);
      for (const k of keys) {
        collect(value[k], path.concat(k), t === 'array' ? null : k);
      }
    } else if (String(value === null ? 'null' : value).toLowerCase().includes(query)) {
      const last = matches[matches.length - 1];
      if (!last || pathKey(last) !== pathKey(path)) matches.push(path);
    }
  })(rootValue, [], null);

  return matches;
}
