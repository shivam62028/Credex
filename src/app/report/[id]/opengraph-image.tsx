import { ImageResponse } from 'next/og';
import { getReport } from '@/lib/reports';
import { money } from '@/lib/engine';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const alt = 'Meterline LLM cost optimization report';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const report = await getReport((await params).id);
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        background: '#152b24',
        color: '#f4f8ee',
        display: 'flex',
        flexDirection: 'column',
        padding: '62px 76px',
        fontFamily: 'sans-serif',
      }}
    >
      <div style={{ display: 'flex', fontSize: 32, fontWeight: 700 }}>
        <svg width="34" height="38" viewBox="0 0 34 38" style={{ marginRight: 12 }}>
          <path
            d="M5 13v12M13 7v24M21 11v16M29 3v32"
            stroke="#d2f78b"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </svg>
        meterline{' '}
        <span style={{ fontSize: 18, marginLeft: 'auto', color: '#b4c5bc' }}>
          THE LLM COST REPORT
        </span>
      </div>
      <div style={{ display: 'flex', marginTop: 72, fontSize: 22, color: '#d0dfcf' }}>
        BIG IDEAS. SMALLER AI BILLS.
      </div>
      <div
        style={{
          display: 'flex',
          fontSize: report && money(report.savings).length > 12 ? 72 : 104,
          letterSpacing: -5,
          fontWeight: 700,
          color: '#d2f78b',
          marginTop: 12,
        }}
      >
        {report ? money(report.savings) : 'Smarter spend.'}
        <span
          style={{
            fontSize: 30,
            letterSpacing: 0,
            alignSelf: 'flex-end',
            marginBottom: 20,
            marginLeft: 18,
          }}
        >
          {report ? '/ month saved' : ''}
        </span>
      </div>
      <div style={{ display: 'flex', marginTop: 24, fontSize: 26 }}>
        {report
          ? `${report.percent.toFixed(1)}% less spend · ${report.results.length} workloads · Transparent math`
          : 'Find headroom in your LLM budget.'}
      </div>
      <div style={{ display: 'flex', marginTop: 'auto', color: '#a2b5aa', fontSize: 18 }}>
        Potential savings, before commitments. Validate quality before switching.
      </div>
    </div>,
    size,
  );
}
