// A template remounts on every navigation (a layout doesn't), so each page
// fades in once. Server refreshes from AutoRefresh keep the same instance and
// don't replay it.
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="animate-[page-in_260ms_var(--ease-out-strong)]">{children}</div>;
}
