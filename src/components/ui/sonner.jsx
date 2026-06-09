import { Toaster as Sonner } from "sonner"

function Toaster(props) {
  return (
    <Sonner
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            "group toast group-[.toaster]:bg-ink group-[.toaster]:text-white group-[.toaster]:border-none group-[.toaster]:shadow-lg group-[.toaster]:rounded-md group-[.toaster]:font-sans group-[.toaster]:text-[13px]",
          description: "group-[.toast]:text-white/70",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
