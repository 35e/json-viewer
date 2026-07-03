import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';
import { describe, collectMatches, pathKey } from '../lib/json.js';
import { ViewerContext } from './context.js';
import JsonNode from './JsonNode.jsx';
import CopyButton from './CopyButton.jsx';

const EMPTY_SET = new Set();

function Btn({ onClick, active, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`cursor-pointer rounded-md border bg-btn px-2.5 py-1 text-xs hover:border-accent ${
        active ? 'border-accent text-accent' : 'border-border text-fg'
      }`}
    >
      {children}
    </button>
  );
}

function IconBtn({ onClick, title, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-label={title}
      className="flex cursor-pointer items-center justify-center rounded-md border border-border bg-btn px-2 py-1.5 text-fg hover:border-accent"
    >
      {children}
    </button>
  );
}

export default function Viewer({ json, raw, opts, jsonp, overBudget }) {
  const [showRaw, setShowRaw] = useState(false);
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [matchIndex, setMatchIndex] = useState(0);
  const [command, setCommand] = useState({ type: 'none', id: 0 });
  const [reveal, setReveal] = useState({ keys: EMPTY_SET, activeKey: null, id: 0 });
  const revealId = useRef(0);
  const inputRef = useRef(null);

  useEffect(() => {
    const id = setTimeout(() => setDebouncedQuery(query), 180);
    return () => clearTimeout(id);
  }, [query]);

  const matches = useMemo(() => collectMatches(json, debouncedQuery), [json, debouncedQuery]);

  useEffect(() => setMatchIndex(0), [matches]);

  useEffect(() => {
    const id = (revealId.current += 1);
    if (!matches.length || matchIndex < 0 || matchIndex >= matches.length) {
      setReveal({ keys: EMPTY_SET, activeKey: null, id });
      return;
    }
    const p = matches[matchIndex];
    const keys = new Set();
    for (let j = 0; j < p.length; j++) keys.add(pathKey(p.slice(0, j)));
    setReveal({ keys, activeKey: pathKey(p), id });
  }, [matches, matchIndex]);

  useEffect(() => {
    function onKey(e) {
      if (e.defaultPrevented) return;
      const typing = e.target === inputRef.current;
      if (!typing && e.key === '/' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        inputRef.current?.focus();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
      }
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  function gotoMatch(dir) {
    if (matches.length) setMatchIndex((i) => (i + dir + matches.length) % matches.length);
  }
  function onInputKeyDown(e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      gotoMatch(e.shiftKey ? -1 : 1);
    } else if (e.key === 'Escape') {
      setQuery('');
    }
  }

  const searching = debouncedQuery.trim() !== '';
  const countText = !searching
    ? ''
    : matches.length
      ? `${Math.max(matchIndex, 0) + 1} / ${matches.length}${matches.length >= 2000 ? '+' : ''}`
      : 'No matches';

  const ctx = useMemo(() => ({ opts, overBudget, command, reveal }), [opts, overBudget, command, reveal]);
  const meta = describe(json, raw) + (jsonp ? ' · JSONP' : '');

  return (
    <div
      lang="en"
      data-theme={opts.theme}
      className="jv-root fixed inset-0 flex flex-col bg-bg font-mono text-[13px] leading-normal text-fg antialiased"
    >
      <div className="flex flex-wrap items-center gap-3 border-b border-border bg-toolbar px-3 py-2 font-sans">
        <div className="flex items-center gap-2 font-semibold">
          <img src={chrome.runtime.getURL('icons/icon128.png')} alt="" className="h-4 w-4 shrink-0 rounded-[3px]" />
          <span>JSON Viewer</span>
          <span className="text-xs font-normal text-muted">{meta}</span>
        </div>

        <div className="flex max-w-[460px] flex-1 basis-[220px] items-center gap-1">
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onInputKeyDown}
            placeholder="Search keys & values…"
            aria-label="Search keys and values"
            className="min-w-[120px] flex-1 rounded-md border border-border bg-input px-2.5 py-1.5 text-[13px] text-fg outline-none focus:outline-2 focus:-outline-offset-1 focus:outline-accent"
          />
          <span className="min-w-[42px] whitespace-nowrap text-right text-xs text-muted">{countText}</span>
          {searching && (
            <>
              <IconBtn onClick={() => gotoMatch(-1)} title="Previous match">
                <ChevronUp size={14} />
              </IconBtn>
              <IconBtn onClick={() => gotoMatch(1)} title="Next match">
                <ChevronDown size={14} />
              </IconBtn>
            </>
          )}
        </div>

        <div className="ml-auto flex flex-wrap gap-1.5">
          <Btn onClick={() => setCommand((c) => ({ type: 'expand', id: c.id + 1 }))}>Expand all</Btn>
          <Btn onClick={() => setCommand((c) => ({ type: 'collapse', id: c.id + 1 }))}>Collapse all</Btn>
          <CopyButton value={json} label="Copy" />
          <Btn onClick={() => setShowRaw((s) => !s)} active={showRaw}>
            {showRaw ? 'Formatted' : 'Raw'}
          </Btn>
        </div>
      </div>

      <div className="flex-1 overflow-auto px-3.5 pt-3 pb-[40vh]">
        {overBudget && (
          <div className="mb-2.5 rounded-md bg-hover px-2.5 py-2 font-sans text-xs text-muted">
            Large document - collapsed for performance. Use “Expand all” to expand everything.
          </div>
        )}
        {showRaw ? (
          <pre className="m-0 whitespace-pre-wrap break-words text-fg">{raw}</pre>
        ) : (
          <ViewerContext.Provider value={ctx}>
            <JsonNode value={json} keyLabel={null} path={[]} depth={0} isLast />
          </ViewerContext.Provider>
        )}
      </div>
    </div>
  );
}
