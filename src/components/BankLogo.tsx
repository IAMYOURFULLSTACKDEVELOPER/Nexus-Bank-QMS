interface BankLogoProps {
  size?: number;
}

/** Nexus Bank's monogram mark. */
export function BankLogo({ size = 44 }: BankLogoProps) {
  return (
    <img 
      src="/nexus-bank-logo.png" 
      alt="Nexus Bank Logo" 
      style={{
        width: size,
        height: size,
        objectFit: 'contain',
        flexShrink: 0,
      }}
    />
  );
}
