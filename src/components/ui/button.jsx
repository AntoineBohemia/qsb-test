/* eslint-disable react-refresh/only-export-components */
import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 font-sans leading-none",
  {
    variants: {
      variant: {
        default: "bg-brand text-on-brand border border-brand hover:bg-brand-hover",
        destructive: "bg-transparent text-danger border border-danger hover:bg-danger-bg",
        "destructive-fill": "bg-danger text-white border border-danger",
        outline: "bg-surface-card text-ink2 border border-border-input hover:bg-surface-sunken",
        ghost: "bg-transparent text-ink3 border-none hover:bg-surface-sunken hover:text-ink2",
        link: "text-brand underline-offset-4 hover:underline border-none",
        "ghost-danger": "bg-transparent text-danger border-none hover:bg-danger-bg",
      },
      size: {
        default: "h-[38px] px-4 text-sm font-semibold",
        sm: "h-[34px] px-[14px] text-[13px]",
        xs: "h-[30px] px-[10px] text-xs",
        "2xs": "h-7 px-2 text-[11px]",
        lg: "h-11 px-8 text-sm",
        icon: "h-[38px] w-[38px]",
        "icon-sm": "h-[30px] w-[30px]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

const Button = React.forwardRef(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
