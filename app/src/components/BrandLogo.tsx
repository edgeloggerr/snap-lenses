interface BrandLogoProps {
  compact?: boolean;
  className?: string;
}

export default function BrandLogo({ compact = false, className = '' }: BrandLogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="h-8 w-8 shrink-0"
      >
        <rect width="64" height="64" rx="18" fill="#FFFC00" />
        <path d="M32 13L47 21.5V42.5L32 51L17 42.5V21.5L32 13Z" fill="#0A0A0B" />
        <circle cx="32" cy="32" r="7.5" fill="#FFFC00" />
        <circle cx="32" cy="32" r="3" fill="#0A0A0B" />
        <path
          d="M49 14L50.5 17.5L54 19L50.5 20.5L49 24L47.5 20.5L44 19L47.5 17.5L49 14Z"
          fill="#0A0A0B"
        />
      </svg>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-sm font-extrabold tracking-tight text-white">
            SnapLens
          </span>
          <span className="mt-0.5 text-[9px] font-bold tracking-[0.2em] text-[#FFFC00] uppercase">
            AR Studio
          </span>
        </span>
      )}
    </span>
  );
}
