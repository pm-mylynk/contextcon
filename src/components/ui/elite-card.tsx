"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface EliteCardProps extends React.HTMLAttributes<HTMLDivElement> {
  intent?: boolean;
}

const EliteCard = React.forwardRef<HTMLDivElement, EliteCardProps>(
  ({ className, intent = true, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "bg-surface-lowest rounded-md transition-all duration-200",
          intent && "intent-bar-container",
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);
EliteCard.displayName = "EliteCard";

export { EliteCard };
