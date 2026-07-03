import { useEffect, useState } from 'react';
import { DEFAULTS, getOptions, setOptions } from '../lib/options.js';
import { clamp } from '../lib/json.js';
import { useStatus } from '../ui/useStatus.js';
import Switch from '../ui/Switch.jsx';
import Row from '../ui/Row.jsx';

const MB = 1024 * 1024;
const CODE = 'rounded bg-hover px-1 py-px font-mono text-[0.9em]';
const NUM_INPUT = 'w-[90px] rounded-md border border-border bg-card px-2 py-1.5 text-fg';

const toForm = (o) => ({
  enabled: o.enabled,
  sniffPlainText: o.sniffPlainText,
  linkifyUrls: o.linkifyUrls,
  theme: o.theme,
  expandDepth: o.expandDepth,
  maxMb: +(o.maxAutoFormatBytes / MB).toFixed(2),
});

function toOptions(form) {
  return {
    enabled: form.enabled,
    sniffPlainText: form.sniffPlainText,
    linkifyUrls: form.linkifyUrls,
    theme: form.theme,
    expandDepth: clamp(parseInt(form.expandDepth, 10), 0, 20, DEFAULTS.expandDepth),
    maxAutoFormatBytes: Math.round(clamp(parseFloat(form.maxMb), 0.1, 200, DEFAULTS.maxAutoFormatBytes / MB) * MB),
  };
}

export default function Options() {
  const [form, setForm] = useState(null);
  const [status, flash] = useStatus();

  useEffect(() => {
    getOptions().then((o) => setForm(toForm(o)));
  }, []);

  if (!form) return null;

  function save(next) {
    const opts = toOptions(next);
    setOptions(opts).then((ok) => {
      if (ok) setForm(toForm(opts));
      flash(ok ? 'Saved' : 'Error saving');
    });
  }

  const commit = (patch) => save({ ...form, ...patch });
  const edit = (patch) => setForm((f) => ({ ...f, ...patch }));

  function reset() {
    setForm(toForm(DEFAULTS));
    setOptions(DEFAULTS).then(() => flash('Reset to defaults'));
  }

  return (
    <main className="mx-auto max-w-[620px] rounded-xl border border-border bg-card px-6 pb-5 pt-2">
      <header className="flex items-center gap-2.5 py-4">
        <img src={chrome.runtime.getURL('icons/icon128.png')} alt="" width={20} height={20} className="shrink-0 rounded-[4px]" />
        <h1 className="text-lg font-semibold">JSON Viewer Settings</h1>
      </header>

      <section className="border-t border-border py-1.5">
        <Row title="Auto-format JSON pages" desc="Automatically render pages served as JSON as a formatted tree.">
          <Switch id="enabled" checked={form.enabled} onChange={(v) => commit({ enabled: v })} />
        </Row>
        <div className="border-t border-border" />
        <Row
          title="Detect JSON served as text/plain"
          desc={<>Some APIs mislabel JSON. Sniff plain-text responses that look like JSON.</>}
        >
          <Switch id="sniffPlainText" checked={form.sniffPlainText} onChange={(v) => commit({ sniffPlainText: v })} />
        </Row>
        <div className="border-t border-border" />
        <Row title="Linkify URLs" desc={<>Turn <code className={CODE}>http(s)</code> string values into clickable links.</>}>
          <Switch id="linkifyUrls" checked={form.linkifyUrls} onChange={(v) => commit({ linkifyUrls: v })} />
        </Row>
      </section>

      <section className="border-t border-border py-1.5">
        <Row title="Theme" desc="Colors for the viewer.">
          <select
            value={form.theme}
            onChange={(e) => commit({ theme: e.target.value })}
            className="rounded-md border border-border bg-card px-2 py-1.5 text-fg"
          >
            <option value="auto">Auto (match system)</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </Row>
        <div className="border-t border-border" />
        <Row title="Expand depth on load" desc="How many levels of the tree open automatically.">
          <input
            type="number"
            min="0"
            max="20"
            step="1"
            value={form.expandDepth}
            onChange={(e) => edit({ expandDepth: e.target.value })}
            onBlur={() => save(form)}
            className={NUM_INPUT}
          />
        </Row>
        <div className="border-t border-border" />
        <Row title="Max auto-format size" desc="Skip auto-formatting payloads larger than this (MB).">
          <input
            type="number"
            min="0.1"
            max="200"
            step="0.5"
            value={form.maxMb}
            onChange={(e) => edit({ maxMb: e.target.value })}
            onBlur={() => save(form)}
            className={NUM_INPUT}
          />
        </Row>
      </section>

      <footer className="flex items-center justify-between border-t border-border pt-4">
        <button onClick={reset} className="cursor-pointer text-accent hover:underline">
          Reset to defaults
        </button>
        <span className="text-[13px] text-muted" role="status" aria-live="polite">
          {status}
        </span>
      </footer>
    </main>
  );
}
