import { ScrollToTop } from "@/components/scroll-to-top";

// A template remounts on every navigation (a layout doesn't), so each page
// fades in once and starts at the top. Server refreshes from AutoRefresh keep
// the same instance and don't replay either.
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <div className="animate-[page-in_260ms_var(--ease-out-strong)]">
      <ScrollToTop />
      {children}
    </div>
  );
}
