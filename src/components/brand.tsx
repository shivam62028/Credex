import { ArrowUpRight, AudioLines } from 'lucide-react';
import Link from 'next/link';
export function Brand() {
  return (
    <Link href="/" className="brand" aria-label="Meterline home">
      <span className="brand-mark">
        <AudioLines size={23} strokeWidth={2.6} />
      </span>
      meterline<span className="brand-dot">®</span>
    </Link>
  );
}
export function Footer() {
  return (
    <footer className="footer">
      <span>Less spend. More possibility.</span>
      <span>
        Built for builders. <ArrowUpRight size={13} />{' '}
        <span className="muted">Meterline is a fictional company.</span>
      </span>
    </footer>
  );
}
