import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const onFill =
  "[&_[data-slot=kbd]]:border-transparent [&_[data-slot=kbd]]:bg-primary-foreground/16 [&_[data-slot=kbd]]:text-primary-foreground/84"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-md border border-transparent text-13 font-medium whitespace-nowrap transition-colors outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/24 disabled:cursor-not-allowed disabled:border-border disabled:bg-muted disabled:text-gray-400 disabled:shadow-none disabled:[&_[data-slot=kbd]]:border-border disabled:[&_[data-slot=kbd]]:bg-transparent disabled:[&_[data-slot=kbd]]:text-gray-400 [&>[data-slot^=kbd]:last-child]:-mr-1 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: `bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-press ${onFill}`,
        secondary:
          "border-input bg-background text-foreground shadow-control hover:bg-muted active:bg-accent aria-expanded:bg-muted",
        ghost:
          "text-gray-700 hover:bg-muted hover:text-foreground active:bg-accent aria-expanded:bg-muted aria-expanded:text-foreground",
        destructive: `bg-destructive text-primary-foreground hover:bg-destructive-hover ${onFill}`,
      },
      size: {
        default: "h-7 gap-1.5 px-3 [&_svg:not([class*='size-'])]:size-3.5",
        sm: "h-6 gap-1 px-2 text-12 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-8 gap-1.5 px-3 [&_svg:not([class*='size-'])]:size-4",
        icon: "size-7 [&_svg:not([class*='size-'])]:size-4",
        "icon-sm": "size-6 [&_svg:not([class*='size-'])]:size-3.5",
        "icon-lg": "size-8 [&_svg:not([class*='size-'])]:size-4",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
