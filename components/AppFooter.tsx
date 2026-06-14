type AppFooterProps = {
  hint: string;
};

export function AppFooter({ hint }: AppFooterProps) {
  return (
    <footer className="flex h-10 shrink-0 items-center justify-between border-t border-line px-4 text-[11px] text-muted sm:px-5">
      <span>GasNonton</span>
      <span className="truncate px-3">{hint}</span>
      <span className="hidden sm:inline">v1</span>
    </footer>
  );
}
