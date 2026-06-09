import { cn } from "@/lib/utils"
import { Label } from "./label"

function Field({ label, req, error, hint, className, children }) {
  return (
    <label className={cn("flex flex-col gap-[7px] min-w-0", className)}>
      <Label>
        {label}{req && <span className="text-danger"> *</span>}
      </Label>
      {children}
      {error ? (
        <span className="font-medium text-xs leading-[1.3] font-sans text-danger">{error}</span>
      ) : hint ? (
        <span className="font-normal text-xs leading-[1.4] font-sans text-ink3">{hint}</span>
      ) : null}
    </label>
  )
}

function Eyebrow({ children, className }) {
  return (
    <div className={cn("font-semibold text-[11px] leading-none font-sans tracking-[0.05em] uppercase text-eyebrow mb-[14px]", className)}>
      {children}
    </div>
  )
}

function StatusDot({ color, className }) {
  return <span className={cn("w-[6px] h-[6px] rounded-full", className)} style={{ background: color }} />
}

export { Field, Eyebrow, StatusDot }
