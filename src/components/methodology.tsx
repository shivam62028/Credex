import { ArrowUpRight } from 'lucide-react';
import { MODELS, PROVIDERS, PRICE_CHECKED } from '@/lib/catalog';
export function Methodology() {
  return (
    <div className="prose">
      <p>
        Prices are a checked snapshot from <b>{PRICE_CHECKED}</b>, in USD per million tokens.
        Baseline is uncached, realtime list pricing unless you tick existing discounts.
      </p>
      <ol>
        <li>
          <b>Model replacement or routing.</b> Compare a full switch with a mixed route. Use the
          cheaper eligible strategy. No frontier workloads route to lower tiers.
        </li>
        <li>
          <b>Prompt caching.</b> Use the selected models’ read and write rates, with one write per
          20 uses. Conservative minimum prefixes: OpenAI/DeepSeek 1,024 tokens; other providers
          4,096. Actual cache hits depend on traffic and TTL.
        </li>
        <li>
          <b>Batch processing.</b> Apply published discounts to delay-tolerant traffic at list
          price. Do not stack cache discounts on batch traffic. Skip batch if it would cost more
          than caching.
        </li>
        <li>
          <b>Committed capacity.</b> Show the brief’s assumed 20% Meterline discount separately.
          This is not a real offer.
        </li>
      </ol>
      <p>
        Routing assumes easy shares of chat 30%, extraction 60%, summarisation 40%, code 15%, RAG
        20%, and agents 10%. These are scenarios to validate using your own evaluations.
      </p>
      <h3>Six providers, official sources</h3>
      <div className="source-links">
        {PROVIDERS.map((p) => (
          <a
            key={p}
            href={MODELS.find((m) => m.provider === p)!.source}
            target="_blank"
            rel="noreferrer"
          >
            {p} pricing <ArrowUpRight size={13} />
          </a>
        ))}
      </div>
      <p>
        DeepSeek currently publishes two distinct model families; we include both rather than invent
        a third. Together hosts the open-weight Qwen options. Capability tiers are documented
        judgments based on provider documentation. The calculator limits inputs to 80k input / 16k
        output tokens, excluding long-context pricing bands.
      </p>
      <h3>Is my data stored?</h3>
      <p>
        The editor is saved in this browser. AI intake sends your description to OpenAI when
        requested. Creating a public link stores models, volumes, and costs in the backend; custom
        workload names are replaced. Email details are stored separately when you submit the email
        form. Anyone with a public link can view its workload volumes.
      </p>
      <h3>How accurate is this?</h3>
      <p>
        The arithmetic is deterministic; realized savings depend on cache hit rates, model
        tokenization, task quality, and migration costs. Run an evaluation before switching. No
        production prompt is tested or executed by this tool.
      </p>
    </div>
  );
}
