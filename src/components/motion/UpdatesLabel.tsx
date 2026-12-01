import { RefreshCw } from "lucide-react";

export function UpdatesLabel() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
      <RefreshCw className="size-3" aria-hidden /> Updates when you change inputs
    </span>
  );
}
