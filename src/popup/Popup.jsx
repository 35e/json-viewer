import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { getOptions, setOptions } from '../lib/options.js';
import { useStatus } from '../ui/useStatus.js';
import Switch from '../ui/Switch.jsx';

const CODE = 'rounded bg-hover px-1 py-px font-mono text-[0.9em]';

function openOptions() {
  if (chrome.runtime.openOptionsPage) chrome.runtime.openOptionsPage();
  else window.open(chrome.runtime.getURL('options.html'));
}

export default function Popup() {
  const [opts, setOpts] = useState(null);
  const [status, flash] = useStatus();

  useEffect(() => {
    getOptions().then(setOpts);
  }, []);

  if (!opts) return null;

  function update(patch) {
    setOpts((o) => ({ ...o, ...patch }));
    setOptions(patch).then((ok) => flash(ok ? 'Saved' : 'Error saving'));
  }

  return (
    <div className="w-[300px] bg-card p-3.5 text-fg">
      <header className="mb-3 flex items-center gap-2">
        <img src={chrome.runtime.getURL('icons/icon128.png')} alt="" width={18} height={18} className="shrink-0 rounded-[4px]" />
        <h1 className="text-[15px] font-semibold">JSON Viewer</h1>
      </header>

      <div className="flex items-center justify-between gap-2.5 border-t border-border py-2.5">
        <div>
          <div className="font-semibold">Auto-format JSON pages</div>
          <div className="mt-0.5 text-[11.5px] text-muted">Formats responses served as JSON automatically.</div>
        </div>
        <Switch id="enabled" checked={opts.enabled} onChange={(v) => update({ enabled: v })} />
      </div>

      <div className="flex items-center justify-between gap-2.5 border-t border-border py-2.5">
        <span>Theme</span>
        <select
          value={opts.theme}
          onChange={(e) => update({ theme: e.target.value })}
          className="rounded-md border border-border bg-card px-2 py-1 text-fg"
        >
          <option value="auto">Auto</option>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select>
      </div>

      <p className="mt-3 text-xs text-muted">
        Open any <code className={CODE}>application/json</code> URL to see it formatted.
      </p>

      <footer className="mt-3.5 flex items-center justify-between border-t border-border pt-2.5">
        <button onClick={openOptions} className="inline-flex cursor-pointer items-center gap-1 text-accent hover:underline">
          All settings
          <ArrowRight size={14} />
        </button>
        <span className="text-xs text-muted" role="status" aria-live="polite">
          {status}
        </span>
      </footer>
    </div>
  );
}
