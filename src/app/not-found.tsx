import Link from 'next/link';
import { Brand } from '@/components/brand';
export default function NotFound() {
  return (
    <>
      <header className="topbar">
        <Brand />
      </header>
      <main id="main" className="main-wrap empty-state">
        <h1>This report isn’t here.</h1>
        <p>The link may be incomplete, or the report may no longer be available.</p>
        <Link className="button green" href="/">
          Create a new report →
        </Link>
      </main>
    </>
  );
}
