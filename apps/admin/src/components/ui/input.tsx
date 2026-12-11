import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { cn } from "cn"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        "h-8 w-full min-w-0 rounded-md border border-input bg-background px-3 text-13 transition-[border-color,box-shadow] outline-none placeholder:text-gray-400 hover:border-gray-300 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/24 disabled:cursor-not-allowed disabled:bg-muted disabled:text-gray-400 aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive/20",
        className
      )}
      {...props}
    />
  )
}

export { Input }
