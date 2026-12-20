import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { getReport } from '@/lib/reports';
import { appUrl } from '@/lib/http';
import { money } from '@/lib/engine';
import { Brand, Footer } from '@/components/brand';
import { ReportView } from '@/components/report-view';
export const dynamic = 'force-dynamic';
type Props = { params: Promise<{ id: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const report = await getReport(id);
  if (!report) return { title: 'Report not found' };
  const title = `${money(report.savings)}/month in potential LLM savings`;
  return {
    metadataBase: new URL(appUrl()),
    title,
    description: `${report.percent.toFixed(1)}% less LLM spend across ${report.results.length} workloads. Explore the transparent cost breakdown.`,
    openGraph: {
      title,
      type: 'website',
      url: `/report/${id}`,
      images: [{ url: `/report/${id}/opengraph-image`, width: 1200, height: 630 }],
    },
    twitter: { card: 'summary_large_image', title, images: [`/report/${id}/opengraph-image`] },
    robots: { index: false, follow: true },
  };
}
export default async function SharedReport({ params }: Props) {
  const { id } = await params;
  const report = await getReport(id);
  if (!report) notFound();
  return (
    <>
      <header className="topbar">
        <Brand />
        <span className="tag">PUBLIC REPORT</span>
        <Link href="/" className="button dark small">
          Optimize your own stack <ArrowUpRight size={14} />
        </Link>
      </header>
      <main id="main" className="main-wrap public-main">
        <h1 className="report-title">Shared cost estimate</h1>
        <p className="muted public-subtitle">
          {report.results.length} {report.results.length === 1 ? 'workload' : 'workloads'}. Prices
          checked {report.priceChecked}.
        </p>
        <ReportView report={report} publicReport />
        <section className="share-growth">
          <h2>Estimate your own costs</h2>
          <Link className="button green" href="/">
            Find my savings <ArrowRight size={15} />
          </Link>
        </section>
        <Footer />
      </main>
    </>
  );
}
