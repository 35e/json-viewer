import { useEffect, useRef, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { typeOf, pluralize, pathKey, HEX_COLOR_RE } from '../lib/json.js';
import { useViewer } from './context.js';
import CopyButton from './CopyButton.jsx';

const URL_RE = /^https?:\/\/[^\s"]+$/i;

const VALUE_COLOR = {
  string: 'text-string',
  number: 'text-number',
  boolean: 'text-boolean',
  null: 'text-null italic',
};

function Swatch({ hex }) {
  return (
    <span
      title={hex}
      style={{ backgroundColor: hex }}
      className="mr-[0.4em] inline-block h-[0.85em] w-[0.85em] shrink-0 rounded-[3px] border border-[rgba(128,128,128,0.4)] align-[-0.15em]"
    />
  );
}

function KeyLabel({ label }) {
  return (
    <>
      <span className="shrink-0 whitespace-nowrap text-key">{JSON.stringify(String(label))}</span>
      <span className="ml-[0.05em] mr-[0.4em] shrink-0 text-punct">:</span>
    </>
  );
}

export default function JsonNode({ value, keyLabel, path, depth, isLast }) {
  const { opts, overBudget, command, reveal } = useViewer();
  const t = typeOf(value);
  const pk = pathKey(path);
  const isActive = reveal.activeKey === pk;
  const rowRef = useRef(null);

  useEffect(() => {
    if (isActive) rowRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, [isActive, reveal.id]);

  const isContainer = t === 'object' || t === 'array';
  const isArray = t === 'array';
  const pairs = isContainer ? (isArray ? value.map((v, i) => [i, v]) : Object.entries(value)) : [];
  const count = pairs.length;

  const initialExpanded = isContainer && count > 0 && depth < opts.expandDepth && !(depth === 0 && overBudget);
  const [userExpanded, setUserExpanded] = useState(initialExpanded);

  useEffect(() => {
    if (command.type === 'expand') setUserExpanded(true);
    else if (command.type === 'collapse') setUserExpanded(depth === 0);
  }, [command.id]);

  const forcedOpen = reveal.keys.has(pk);
  const expanded = count > 0 && (userExpanded || forcedOpen);

  const rowClass = `group/row relative flex rounded py-px ${isActive ? 'bg-highlight' : ''}`;

  if (!isContainer) {
    let valueNode;
    if (t === 'string') {
      const isUrl = opts.linkifyUrls && URL_RE.test(value);
      valueNode = (
        <>
          {HEX_COLOR_RE.test(value) && <Swatch hex={value} />}
          {'"'}
          {isUrl ? (
            <a href={value} target="_blank" rel="noopener noreferrer" className="text-link underline">
              {value}
            </a>
          ) : (
            value
          )}
          {'"'}
        </>
      );
    } else {
      valueNode = t === 'null' ? 'null' : String(value);
    }

    return (
      <div ref={rowRef} className={`${rowClass} items-start`}>
        <span className="w-[1.1em] shrink-0" />
        {keyLabel !== null && <KeyLabel label={keyLabel} />}
        <span className={`min-w-0 whitespace-pre-wrap [overflow-wrap:anywhere] ${VALUE_COLOR[t]}`}>
          {valueNode}
          {!isLast && <span className="text-punct not-italic">,</span>}
        </span>
        <CopyButton value={value} />
      </div>
    );
  }

  const open = isArray ? '[' : '{';
  const close = isArray ? ']' : '}';
  const unit = isArray ? 'item' : 'key';

  function toggle(e) {
    e?.stopPropagation();
    if (count > 0) setUserExpanded((v) => !v);
  }
  function onHeaderClick(e) {
    if (e.target.closest('a, button')) return;
    toggle();
  }

  return (
    <div className="relative">
      <div
        ref={rowRef}
        onClick={count > 0 ? onHeaderClick : undefined}
        className={`${rowClass} items-center ${count > 0 ? 'cursor-pointer hover:bg-hover' : ''}`}
      >
        <button
          type="button"
          onClick={toggle}
          tabIndex={count > 0 ? 0 : -1}
          aria-label={isArray ? 'Toggle array' : 'Toggle object'}
          aria-expanded={expanded}
          className={`flex w-[1.1em] shrink-0 items-center justify-center border-0 bg-transparent p-0 text-muted ${
            count > 0 ? 'cursor-pointer' : 'invisible'
          }`}
        >
          <ChevronRight size={13} className={`transition-transform duration-100 ${expanded ? 'rotate-90' : ''}`} />
        </button>
        {keyLabel !== null && <KeyLabel label={keyLabel} />}
        <span className="text-punct">{open}</span>
        {!expanded && count > 0 && <span className="text-muted"> … </span>}
        {!expanded && <span className="text-punct">{close}</span>}
        {!expanded && count > 0 && <span className="ml-[0.6em] text-[0.85em] text-muted">{pluralize(count, unit)}</span>}
        {!expanded && !isLast && <span className="text-punct">,</span>}
        <CopyButton value={value} />
      </div>

      {expanded && (
        <div className="ml-[0.55em] border-l border-guide pl-[0.9em]">
          {pairs.map(([k, v], i) => (
            <JsonNode
              key={k}
              value={v}
              keyLabel={isArray ? null : k}
              path={[...path, k]}
              depth={depth + 1}
              isLast={i === count - 1}
            />
          ))}
        </div>
      )}
      {expanded && (
        <div className="flex items-center py-px">
          <span className="w-[1.1em] shrink-0" />
          <span className="text-punct">{close}</span>
          {!isLast && <span className="text-punct">,</span>}
        </div>
      )}
    </div>
  );
}
