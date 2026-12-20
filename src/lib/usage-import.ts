import { MODELS } from './catalog';
import { exampleLines, reportInputSchema, type Workload } from './schema';

// A small, explicit export format. Provider dashboards use different columns, so
// importing an unknown export silently would produce a convincing wrong bill.
export function importUsageCsv(csv: string): Workload[] {
  const rows = csv
    .replace(/^\uFEFF/, '')
    .trim()
    .split(/\r?\n/)
    .map((row) => row.split(',').map((cell) => cell.trim()));
  const expected = ['model', 'requests', 'input_tokens', 'output_tokens'];
  if (rows.length < 2 || rows[0].join(',').toLowerCase() !== expected.join(',')) {
    throw new Error('Use a CSV with columns: model,requests,input_tokens,output_tokens.');
  }
  if (rows.length > 11) throw new Error('Import up to 10 model rows at a time.');
  const lines = rows.slice(1).map(([model, calls, input, output], index) => {
    if (rows[index + 1].length !== 4) throw new Error(`Row ${index + 2}: expected four columns.`);
    const match = MODELS.find(
      (item) => item.id === model || item.name.toLowerCase() === model.toLowerCase(),
    );
    if (!match) throw new Error(`Row ${index + 2}: model is not in the price catalogue.`);
    const numbers = [calls, input, output].map((value) => Number(value));
    if (numbers.some((value) => !Number.isSafeInteger(value) || value < 0) || numbers[0] === 0) {
      throw new Error(
        `Row ${index + 2}: enter positive requests and non-negative whole token totals.`,
      );
    }
    const [requests, inputTokens, outputTokens] = numbers;
    const base = exampleLines()[0];
    return {
      ...base,
      id: `import-${index + 1}`,
      name: `${match.name} usage`,
      modelId: match.id,
      requests,
      inputTokens: Math.round(inputTokens / requests),
      outputTokens: Math.round(outputTokens / requests),
      repeatedPrefix: 0,
      batchShare: 0,
      inferred: ['task', 'quality', 'repeatedPrefix', 'batchShare', 'cacheEnabled', 'batchEnabled'],
    } satisfies Workload;
  });
  const checked = reportInputSchema.safeParse({ lines });
  if (!checked.success) {
    throw new Error('The totals produce an out-of-range average. Check requests and token counts.');
  }
  return checked.data.lines;
}
