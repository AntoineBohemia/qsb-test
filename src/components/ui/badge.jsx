/* eslint-disable react-refresh/only-export-components */
import { cva } from "class-variance-authority"
import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-[9px] py-[2px] text-[11.5px] font-medium leading-none font-sans whitespace-nowrap transition-colors",
  {
    variants: {
      variant: {
        default: "border-border-default bg-surface-card text-ink2",
        brand: "border-transparent bg-brand-soft text-positive",
        destructive: "border-transparent bg-danger-bg text-danger",
        outline: "border-border-default bg-surface-card text-ink2",
        counter: "min-w-[18px] h-[18px] px-[5px] text-[10px] font-semibold bg-zinc-100 text-ink2 justify-center",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({ className, variant, ...props }) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }
