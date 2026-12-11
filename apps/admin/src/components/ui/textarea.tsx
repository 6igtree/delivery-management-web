import * as React from "react"
import { cn } from "cn"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-16 w-full resize-none rounded-md border border-input bg-background px-3 py-1.5 text-13 transition-[border-color,box-shadow] outline-none placeholder:text-gray-400 hover:border-gray-300 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/24 disabled:cursor-not-allowed disabled:bg-muted disabled:text-gray-400 aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive/20",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
