export function BrandMark({ className = 'h-6 w-6' }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      className={className}
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="14" fill="#0F172A" />
      <text
        x="27"
        y="35"
        dominantBaseline="middle"
        textAnchor="middle"
        fill="#FFFFFF"
        fontFamily="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
        fontSize="30"
        fontWeight="700"
      >
        R
      </text>
      <text
        x="45"
        y="35"
        dominantBaseline="middle"
        textAnchor="middle"
        fill="#14B8A6"
        fontFamily="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
        fontSize="30"
        fontWeight="700"
      >
        /
      </text>
    </svg>
  );
}
