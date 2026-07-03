export default function Row({ title, desc, children }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3.5">
      <div className="min-w-0">
        <div className="font-semibold">{title}</div>
        {desc && <div className="mt-0.5 text-xs leading-snug text-muted">{desc}</div>}
      </div>
      {children}
    </div>
  );
}
