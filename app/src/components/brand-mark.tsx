// The Tradepit mark: a T whose right arm rises into an arrow, on the accent
// tile. src/app/icon.svg and src/app/apple-icon.png use the same artwork.
export function BrandMark({ className = "size-9" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 64 64" className={`shrink-0 ${className}`}>
      <rect width="64" height="64" rx="16" className="fill-accent" />
      <path fill="#fff" d="M12 22h21l10-6-4-4h13l-2 13-4-4-11 8v21H25V30H12z" />
    </svg>
  );
}
