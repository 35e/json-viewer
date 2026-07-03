import { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { stringify } from '../lib/json.js';
import { copyText } from './clipboard.js';

export default function CopyButton({ value, label, title = 'Copy value' }) {
  const [copied, setCopied] = useState(false);

  function onClick(e) {
    e.stopPropagation();
    copyText(stringify(value)).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 900);
    });
  }

  if (label) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="cursor-pointer rounded-md border border-border bg-btn px-2.5 py-1 text-xs hover:border-accent"
      >
        {copied ? 'Copied' : label}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-label={title}
      className={`ml-2 shrink-0 cursor-pointer px-0.5 opacity-0 transition-opacity
        group-hover/row:opacity-75 hover:!opacity-100 focus-visible:opacity-75
        ${copied ? 'text-string !opacity-100' : 'text-muted hover:text-accent'}`}
    >
      {copied ? <Check size={14} /> : <Copy size={14} />}
    </button>
  );
}
