import * as React from "react"

import { cn } from "@/lib/utils"

function Badge({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border border-border/80 bg-secondary/70 px-3 py-1 text-xs font-semibold tracking-[0.18em] text-secondary-foreground uppercase",
        className
      )}
      {...props}
    />
  )
}

export { Badge }
