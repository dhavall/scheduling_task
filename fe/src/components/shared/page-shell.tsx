import type { PropsWithChildren, ReactNode } from "react";
import { cn } from "@/lib/utils";

type PageShellProps = PropsWithChildren<{
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  className?: string;
}>;

export function PageShell({ title, subtitle, actions, className, children }: PageShellProps) {
  return (
    <main className={cn("mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 py-8 md:px-8", className)}>
      <header className="mb-8 flex flex-col gap-4 border-b border-border pb-6 md:flex-row md:items-end md:justify-between">
        <div className="space-y-2">
          <p className="text-sm font-medium uppercase tracking-[0.24em] text-muted-foreground">Scheduling System</p>
          <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">{title}</h1>
          {subtitle ? <p className="max-w-2xl text-sm text-muted-foreground md:text-base">{subtitle}</p> : null}
        </div>
        {actions ? <div className="flex items-center gap-3">{actions}</div> : null}
      </header>
      {children}
    </main>
  );
}
