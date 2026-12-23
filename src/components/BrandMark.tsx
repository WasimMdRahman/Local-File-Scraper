export function BrandMark({ className = 'h-6 w-6' }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      className={className}
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="8" fill="#141413" />
      <rect x="9" y="9" width="46" height="46" fill="none" stroke="#9E9B95" strokeWidth="2.4" />
      <path
        d="M18 19 H33.5 V35 H26.2 L32.2 42.5 L41.8 19 H47.5 L35.2 47 H29.5 L22.5 37.8 V47 H18 Z M22.5 23.5 V30.5 H29 V23.5 Z"
        fill="#FFFFFF"
        fillRule="evenodd"
      />
    </svg>
  );
}
