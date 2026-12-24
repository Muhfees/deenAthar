interface LogoProps {
  variant?: 'night' | 'light';
  size?: number;
  decorative?: boolean;
}

export function Logo({
  variant = 'night',
  size = 36,
  decorative = false,
}: LogoProps) {
  const outerStroke = variant === 'night' ? '#7F8FD6' : '#5767B8';
  const innerStroke = variant === 'night' ? '#FFFFFF' : '#1B2350';

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="-5 -7 110 110"
      width={size}
      height={size}
      aria-hidden={decorative ? 'true' : undefined}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : 'DeenAthar logo'}
      className="brand-logo"
    >
      <path
        d="M14 94V50C14 28 34 16 50 6C66 16 86 28 86 50V94"
        fill="none"
        stroke={outerStroke}
        strokeWidth="7"
      />
      <path
        d="M28 94V56C28 41 40 33 50 26C60 33 72 41 72 56V94"
        fill="none"
        stroke={innerStroke}
        strokeWidth="7"
      />
      <path
        d="M40 94V66C40 57 45 52 50 47C55 52 60 57 60 66V94Z"
        fill="#F4B740"
      />
    </svg>
  );
}
