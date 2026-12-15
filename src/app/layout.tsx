import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = {
  title: { default: 'Meterline — Big ideas. Smaller AI bills.', template: '%s | Meterline' },
  description:
    'Find the right models, discover missed pricing levers, and get a clear plan for a smaller LLM bill. Free. No login required.',
  metadataBase: new URL(process.env.APP_URL || 'http://localhost:3000'),
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
