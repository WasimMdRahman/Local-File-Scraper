export function BrandMark({ className = 'h-6 w-6' }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      className={className}
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="14" fill="#0F172A" />
      <rect x="15" y="17" width="22" height="5" rx="2.5" fill="#94A3B8" />
      <rect x="15" y="29" width="34" height="7" rx="2" fill="#14B8A6" />
      <rect x="15" y="43" width="26" height="5" rx="2.5" fill="#94A3B8" />
    </svg>
  );
}
