'use client';
import Link from 'next/link';
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main id="main" className="main-wrap empty-state">
      <h1>We couldn’t load this report.</h1>
      <p>The storage service may be temporarily unavailable. Please try again.</p>
      <button className="button green" onClick={reset}>
        Try again
      </button>
      <Link href="/">Return to the calculator</Link>
    </main>
  );
}
