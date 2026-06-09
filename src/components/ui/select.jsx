import { cn } from "@/lib/utils"

const chevronSvg = "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%238a929c' stroke-width='2' stroke-linecap='round'><path d='m6 9 6 6 6-6'/></svg>\")";

function NativeSelect({ className, children, ...props }) {
  return (
    <select
      className={cn(
        "h-[38px] w-full box-border px-3 rounded-md appearance-none cursor-pointer font-normal text-sm leading-none font-sans text-ink outline-none bg-surface-card border border-border-input bg-no-repeat focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-0",
        className
      )}
      style={{ backgroundImage: chevronSvg, backgroundPosition: 'right 12px center' }}
      {...props}
    >
      {children}
    </select>
  )
}

function FilterSelect({ label, value, onChange, options, className }) {
  const on = !!value;
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={cn(
        "appearance-none h-9 pl-3 pr-[30px] rounded-md border font-medium text-[13px] leading-none font-sans cursor-pointer outline-none bg-no-repeat",
        on ? "border-brand bg-brand-soft text-positive" : "border-border-input bg-surface-card text-ink2",
        className
      )}
      style={{ backgroundImage: chevronSvg, backgroundPosition: 'right 10px center' }}
    >
      <option value="">{label}</option>
      {options.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  )
}

export { NativeSelect, FilterSelect }
