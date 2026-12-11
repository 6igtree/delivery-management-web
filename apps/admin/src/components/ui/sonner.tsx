import { Toaster as Sonner, type ToasterProps } from "sonner"
import { CheckIcon, InfoIcon, TriangleAlertIcon, OctagonXIcon, Loader2Icon, XIcon } from "lucide-react"
import { cn } from "cn"

import { buttonVariants } from "@/components/ui/button"

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="light"
      className="toaster group"
      icons={{
        success: <CheckIcon />,
        info: <InfoIcon />,
        warning: <TriangleAlertIcon />,
        error: <OctagonXIcon />,
        loading: <Loader2Icon className="animate-spin" />,
        close: <XIcon />,
      }}
      style={{ "--width": "360px" } as React.CSSProperties}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            "flex min-h-12 w-(--width) items-center gap-3 rounded-lg bg-popover py-2 pr-2 pl-3 text-13 text-popover-foreground shadow-pop",
          icon: "flex shrink-0 text-gray-500 [&_svg]:size-3.5",
          content: "flex flex-1 flex-col",
          description: "text-12 text-muted-foreground",
          actionButton: buttonVariants({ variant: "ghost", size: "sm" }),
          cancelButton: buttonVariants({ variant: "ghost", size: "sm" }),
          closeButton: cn(buttonVariants({ variant: "ghost", size: "icon-sm" }), "order-last"),
          error: "[&_[data-icon]]:text-destructive",
          warning: "[&_[data-icon]]:text-destructive",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
