export default function Switch({ checked, onChange, id }) {
  return (
    <label className="relative inline-flex shrink-0 cursor-pointer items-center">
      <input
        type="checkbox"
        id={id}
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="peer sr-only"
      />
      <span
        className="h-6 w-10 rounded-full bg-border transition-colors
          after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full
          after:bg-white after:transition-transform after:content-['']
          peer-checked:bg-accent peer-checked:after:translate-x-4
          peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent"
      />
    </label>
  );
}
