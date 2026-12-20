import { AudioLines } from 'lucide-react';
import Link from 'next/link';
export function Brand() {
  return (
    <Link href="/" className="brand" aria-label="Meterline home">
      <span className="brand-mark">
        <AudioLines size={23} strokeWidth={2.6} />
      </span>
      meterline
    </Link>
  );
}
export function Footer() {
  return (
    <footer className="footer">
      <span>Meterline · Credex web development assignment</span>
    </footer>
  );
}
