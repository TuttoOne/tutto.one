import { Layout } from "@/components/layout/Layout";
import { Link, useParams } from "wouter";
import { ArrowLeft } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { usePreferences } from "@/lib/preferences";
import { BLOG_FR } from "@/lib/blog-fr";
import { POST_FR } from "@/lib/fr/posts";
import { BLOG_VISUALS_FR } from "@/lib/fr/blog-visuals";
import { usePageTr } from "@/lib/page-fr";
import { copy, useT } from "@/lib/i18n";
import type { BlogPost } from "@shared/schema";
import capabilityGapImg from "@assets/c1952c81bca02a7c8cc05ef7801e67ca60831c55-4096x4096_1773827088246.webp";
import { HANDOUT_VISUALS } from "@/components/blog/HandoutVisuals";
import { MEDIA_SEARCH_VISUALS } from "@/components/blog/MediaSearchGuide";

// ── Visual components ────────────────────────────────────────────────────────

function TaskBreakdownChart() {
  const tr = usePageTr(BLOG_VISUALS_FR);
  const bars = [
    { label: "Software & Coding", pct: 37, color: "bg-primary" },
    { label: "Writing & Editing", pct: 17, color: "bg-primary/75" },
    { label: "Data & Analysis", pct: 12, color: "bg-primary/60" },
    { label: "Research & Learning", pct: 11, color: "bg-primary/50" },
    { label: "Creative Work", pct: 8, color: "bg-primary/40" },
    { label: "Business & Finance", pct: 7, color: "bg-primary/35" },
    { label: "Other", pct: 8, color: "bg-muted-foreground/40" },
  ];

  return (
    <div className="my-8 rounded-2xl border border-border/60 bg-secondary/20 p-6 not-prose">
      <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-5">{tr("Share of Claude conversations by task category")}</p>
      <div className="space-y-3">
        {bars.map((b) => (
          <div key={tr(b.label)} className="flex items-center gap-3">
            <span className="w-40 shrink-0 text-sm text-muted-foreground text-right leading-tight">
              {tr(b.label)}
            </span>
            <div className="flex-1 h-6 bg-muted/40 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${b.color} transition-all`}
                style={{ width: `${(b.pct / 37) * 100}%` }}
              />
            </div>
            <span className="w-10 shrink-0 text-sm font-mono font-medium text-foreground">
              {b.pct}%
            </span>
          </div>
        ))}
      </div>
      <p className="text-xs text-muted-foreground mt-5 italic">{tr("Source: Anthropic Economic Index - approximate shares based on published research")}</p>
    </div>
  );
}

function WageExposureChart() {
  const tr = usePageTr(BLOG_VISUALS_FR);
  const bands = [
    { label: "Top 25%\n(>$80k)", score: 88, example: "Software engineers, lawyers, analysts" },
    { label: "50–75%\n($50–80k)", score: 64, example: "Nurses, technicians, educators" },
    { label: "25–50%\n($30–50k)", score: 42, example: "Admin assistants, sales reps" },
    { label: "Bottom 25%\n(<$30k)", score: 24, example: "Retail, food service, manual labour" },
  ];

  return (
    <div className="my-8 rounded-2xl border border-border/60 bg-secondary/20 p-6 not-prose">
      <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-5">{tr("AI exposure index by wage quartile (higher = more exposure)")}</p>
      <div className="space-y-5">
        {bands.map((b) => (
          <div key={tr(b.label)}>
            <div className="flex items-end gap-3 mb-1">
              <span className="w-32 shrink-0 text-sm text-muted-foreground whitespace-pre-line leading-tight text-right">
                {tr(b.label)}
              </span>
              <div className="flex-1 h-8 bg-muted/40 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{ width: `${b.score}%` }}
                />
              </div>
              <span className="w-8 shrink-0 text-sm font-mono font-semibold text-foreground">
                {b.score}
              </span>
            </div>
            <p className="text-xs text-muted-foreground pl-36">{tr(b.example)}</p>
          </div>
        ))}
      </div>
      <p className="text-xs text-muted-foreground mt-5 italic">{tr("Source: Anthropic Economic Index - index values are illustrative of relative ordering reported in research")}</p>
    </div>
  );
}

function AugmentationSplitChart() {
  const tr = usePageTr(BLOG_VISUALS_FR);
  const augPct = 57;
  const autoPct = 43;

  return (
    <div className="my-8 rounded-2xl border border-border/60 bg-secondary/20 p-6 not-prose">
      <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-5">{tr("How AI is being used: augmentation vs automation")}</p>
      <div className="flex gap-4 items-stretch">
        <div className="flex-1 rounded-xl bg-primary/15 border border-primary/30 p-5 text-center">
          <p className="text-4xl font-serif font-bold text-primary mb-2">{augPct}%</p>
          <p className="text-sm font-semibold text-foreground mb-1">{tr("Augmentation")}</p>
          <p className="text-xs text-muted-foreground leading-relaxed">{tr("AI assists the human - the person remains in control and directs the output")}</p>
        </div>
        <div className="flex-1 rounded-xl bg-muted/40 border border-border/60 p-5 text-center">
          <p className="text-4xl font-serif font-bold text-muted-foreground mb-2">{autoPct}%</p>
          <p className="text-sm font-semibold text-foreground mb-1">{tr("Automation")}</p>
          <p className="text-xs text-muted-foreground leading-relaxed">{tr("AI handles the task end-to-end with minimal ongoing human direction")}</p>
        </div>
      </div>
      <p className="text-xs text-muted-foreground mt-5 italic">{tr("Source: Anthropic Economic Index - based on task classification across sampled conversations")}</p>
    </div>
  );
}

function CapabilityGapImage() {
  const tr = usePageTr(BLOG_VISUALS_FR);
  return (
    <div className="my-8 rounded-2xl border border-border/60 bg-secondary/20 p-4 not-prose">
      <img
        src={capabilityGapImg}
        alt={tr("Radar chart: Theoretical AI capability vs observed AI usage by occupational category")}
        width={3840}
        height={3840}
        loading="lazy"
        decoding="async"
        className="w-full rounded-xl"
      />
      <p className="text-xs text-muted-foreground mt-3 italic text-center">{tr("Source: Anthropic Economic Index - theoretical AI coverage (blue) vs observed AI usage (red) by occupational category")}</p>
    </div>
  );
}

function McpArchitectureDiagram() {
  const tr = usePageTr(BLOG_VISUALS_FR);
  const tools = ["SharePoint", "Power Automate", "Salesforce", "GitHub", "PostgreSQL", "Slack"];
  return (
    <div className="my-8 rounded-2xl border border-border/60 bg-secondary/20 p-6 not-prose">
      <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-6">{tr("How MCP connects AI to your business tools")}</p>
      <div className="flex flex-col md:flex-row items-center gap-4 md:gap-0">
        <div className="flex flex-col gap-2 w-full md:w-auto">
          {["Claude", "ChatGPT", "Other AI"].map((ai) => (
            <div key={tr(ai)} className="flex items-center justify-center rounded-lg border border-primary/40 bg-primary/8 px-4 py-2 text-sm font-semibold text-primary w-36 mx-auto md:mx-0">
              {tr(ai)}
            </div>
          ))}
        </div>

        <div className="flex flex-col items-center mx-6 w-full md:w-auto">
          <div className="hidden md:block w-16 h-px bg-border/60" />
          <div className="rounded-xl border-2 border-primary/60 bg-primary/10 px-5 py-3 text-center my-3 md:my-0">
            <p className="text-xs font-mono text-muted-foreground mb-0.5">{tr("open standard")}</p>
            <p className="text-base font-bold text-primary">MCP</p>
            <p className="text-xs text-muted-foreground">{tr("Model Context Protocol")}</p>
          </div>
          <div className="hidden md:block w-16 h-px bg-border/60" />
        </div>

        <div className="grid grid-cols-2 gap-2 w-full md:w-auto">
          {tools.map((tool) => (
            <div key={tool} className="flex items-center justify-center rounded-lg border border-border/60 bg-muted/30 px-3 py-2 text-xs text-muted-foreground font-medium">
              {tool}
            </div>
          ))}
          <div className="col-span-2 flex items-center justify-center rounded-lg border border-dashed border-border/40 px-3 py-2 text-xs text-muted-foreground/60 italic">
            + 500 more platforms
          </div>
        </div>
      </div>
      <p className="text-xs text-muted-foreground mt-5 italic">{tr("One standard protocol - one bridge - works across all MCP-compatible AI platforms")}</p>
    </div>
  );
}

function LegalRagArchitectureDiagram() {
  const tr = usePageTr(BLOG_VISUALS_FR);
  const layers = [
    {
      label: "Interface",
      items: ["Chat Q&A", "Semantic Search", "Interactive Timeline"],
      color: "border-primary/40 bg-primary/8 text-primary",
    },
    {
      label: "AI & Search",
      items: ["Local LLM (Ollama)", "Vector Search (pgvector)", "OCR Engine"],
      color: "border-border/60 bg-secondary/30 text-foreground",
    },
    {
      label: "Data",
      items: ["Document Corpus", "PostgreSQL", "Embeddings Store"],
      color: "border-border/60 bg-muted/30 text-muted-foreground",
    },
    {
      label: "Hardware",
      items: ["NVIDIA DGX Spark", "128GB Unified Memory", "NVMe Storage"],
      color: "border-border/40 bg-muted/20 text-muted-foreground",
    },
  ];

  return (
    <div className="my-8 rounded-2xl border border-border/60 bg-secondary/20 p-6 not-prose">
      <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2">{tr("System architecture - everything runs on-premise")}</p>
      <div className="flex items-center gap-2 mb-5">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-green-700 bg-green-50 border border-green-200 rounded-full px-3 py-1">
          <span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block" />{tr("Zero data leaves the device")}</span>
      </div>
      <div className="space-y-2">
        {layers.map((layer, i) => (
          <div key={layer.label}>
            <div className={`rounded-xl border p-4 ${layer.color}`}>
              <p className="text-xs font-mono uppercase tracking-wider opacity-60 mb-2">{layer.label}</p>
              <div className="flex flex-wrap gap-2">
                {layer.items.map((item) => (
                  <span key={item} className="text-xs font-medium bg-background/50 border border-current/20 rounded-lg px-3 py-1.5">
                    {item}
                  </span>
                ))}
              </div>
            </div>
            {i < layers.length - 1 && (
              <div className="flex justify-center my-1">
                <div className="w-px h-4 bg-border/60" />
              </div>
            )}
          </div>
        ))}
      </div>
      <p className="text-xs text-muted-foreground mt-5 italic">{tr("Each client receives their own DGX Spark unit, deployed and configured on-premises by Tutto")}</p>
    </div>
  );
}

function DecisionModelFlow() {
  const tr = usePageTr(BLOG_VISUALS_FR);
  const questions = [
    { type: "Choice", q: "What kind of email is this?", options: "New enquiry · Support · Invoice · Spam", answer: "Support", conf: 0.94 },
    { type: "Score", q: "How urgent is it?", options: "1 Can wait · 2 This week · 3 Today · 4 Now", answer: "3 Today", conf: 0.71 },
    { type: "Noul", q: "Is the sender an existing client?", options: "Yes or no", answer: "Yes", conf: 0.97 },
  ];
  const routes = [
    { range: "0.9 +", label: "Act automatically", color: "border-green-300 bg-green-50 text-green-800" },
    { range: "0.5 – 0.9", label: "Act, but flag for a check", color: "border-amber-300 bg-amber-50 text-amber-800" },
    { range: "< 0.5", label: "Hand it to a person", color: "border-border/60 bg-muted/40 text-muted-foreground" },
  ];
  return (
    <div className="my-8 rounded-2xl border border-border/60 bg-secondary/20 p-6 not-prose">
      <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-5">{tr("One incoming email, three decisions")}</p>

      <div className="rounded-xl border border-border/60 bg-background/60 p-4">
        <p className="text-xs font-mono uppercase tracking-wider text-muted-foreground mb-2">{tr("1 · You send the context")}</p>
        <p className="text-sm text-foreground leading-relaxed">{tr("The email itself, the sender's address, any attachment names, and a line saying what your business does.")}</p>
      </div>

      <div className="flex justify-center my-1"><div className="w-px h-4 bg-border/60" /></div>

      <div className="rounded-xl border border-primary/40 bg-primary/5 p-4">
        <p className="text-xs font-mono uppercase tracking-wider text-primary mb-3">{tr("2 · You ask fixed questions, it picks from your answers")}</p>
        <div className="space-y-3">
          {questions.map((q) => (
            <div key={q.type} className="grid gap-2 sm:grid-cols-[5rem_1fr_auto] sm:items-center">
              <span className="text-xs font-mono font-semibold text-primary">{q.type}</span>
              <div>
                <p className="text-sm font-medium text-foreground">{tr(q.q)}</p>
                <p className="text-xs text-muted-foreground">{tr(q.options)}</p>
              </div>
              <div className="flex items-center gap-2 sm:justify-end">
                <span className="text-xs font-semibold bg-background border border-primary/30 rounded-lg px-2.5 py-1 text-foreground">{tr(q.answer)}</span>
                <span className="text-xs font-mono text-muted-foreground w-10 text-right">{q.conf.toFixed(2)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-center my-1"><div className="w-px h-4 bg-border/60" /></div>

      <div className="rounded-xl border border-border/60 bg-background/60 p-4">
        <p className="text-xs font-mono uppercase tracking-wider text-muted-foreground mb-3">{tr("3 · Your software decides what happens, based on confidence")}</p>
        <div className="grid gap-2 sm:grid-cols-3">
          {routes.map((r) => (
            <div key={r.range} className={`rounded-lg border px-3 py-2 ${r.color}`}>
              <p className="text-xs font-mono font-semibold">{r.range}</p>
              <p className="text-xs">{tr(r.label)}</p>
            </div>
          ))}
        </div>
      </div>

      <p className="text-xs text-muted-foreground mt-5 italic">{tr("Illustrative example. Answer types and confidence bands follow TypeSafe's documentation; set your own thresholds on your own data.")}</p>
    </div>
  );
}

function FourKindsOfTool() {
  const tr = usePageTr(BLOG_VISUALS_FR);
  const kinds = [
    { name: "Assistant", verb: "Writes", example: "Drafts the reply to a client", highlight: false },
    { name: "Agent", verb: "Acts", example: "Books the meeting and updates the CRM", highlight: false },
    { name: "Decision model", verb: "Chooses", example: "Decides which inbox the email belongs in", highlight: true },
    { name: "Plain code", verb: "Calculates", example: "Adds up the invoice and checks the due date", highlight: false },
  ];
  return (
    <div className="my-8 rounded-2xl border border-border/60 bg-secondary/20 p-6 not-prose">
      <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-5">{tr("Four jobs, four kinds of tool")}</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {kinds.map((k) => (
          <div
            key={k.name}
            className={`rounded-xl border p-4 ${k.highlight ? "border-primary/50 bg-primary/10" : "border-border/60 bg-background/60"}`}
          >
            <p className={`text-2xl font-serif font-bold mb-1 ${k.highlight ? "text-primary" : "text-foreground"}`}>{tr(k.verb)}</p>
            <p className="text-sm font-semibold text-foreground">{tr(k.name)}</p>
            <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{tr(k.example)}</p>
          </div>
        ))}
      </div>
      <p className="text-xs text-muted-foreground mt-5 italic">{tr("Most useful systems combine all four. The mistake is asking one of them to do another's job.")}</p>
    </div>
  );
}

function SmeFitMap() {
  const tr = usePageTr(BLOG_VISUALS_FR);
  const rows = [
    { task: "Sorting the shared inbox", fit: "Strong", who: "Decision model", tone: "text-green-700 bg-green-50 border-green-200" },
    { task: "Qualifying website enquiries", fit: "Strong", who: "Decision model", tone: "text-green-700 bg-green-50 border-green-200" },
    { task: "Matching a question to the right help article", fit: "Strong", who: "Decision model", tone: "text-green-700 bg-green-50 border-green-200" },
    { task: "Spotting an unusual clause in a supplier contract", fit: "Partial", who: "Decision model flags, a person reads", tone: "text-amber-700 bg-amber-50 border-amber-200" },
    { task: "Checking an invoice total or VAT", fit: "No", who: "Plain code", tone: "text-muted-foreground bg-muted/40 border-border/60" },
    { task: "Writing a proposal", fit: "No", who: "Assistant", tone: "text-muted-foreground bg-muted/40 border-border/60" },
    { task: "Approving a large discount", fit: "No", who: "A person decides", tone: "text-muted-foreground bg-muted/40 border-border/60" },
  ];
  return (
    <div className="my-8 rounded-2xl border border-border/60 bg-secondary/20 p-6 not-prose">
      <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-5">{tr("Everyday small-business decisions: is a decision model the right tool?")}</p>
      <div className="divide-y divide-border/50">
        {rows.map((r) => (
          <div key={r.task} className="py-3 grid gap-1 sm:grid-cols-[1fr_5.5rem_12rem] sm:items-center sm:gap-4">
            <p className="text-sm text-foreground">{tr(r.task)}</p>
            <span className={`justify-self-start text-xs font-semibold border rounded-full px-2.5 py-0.5 ${r.tone}`}>{tr(r.fit)}</span>
            <p className="text-xs text-muted-foreground">{tr(r.who)}</p>
          </div>
        ))}
      </div>
      <p className="text-xs text-muted-foreground mt-5 italic">{tr("Tutto's assessment for typical small-business workflows.")}</p>
    </div>
  );
}

function DecisionModelPitfalls() {
  const tr = usePageTr(BLOG_VISUALS_FR);
  const items = [
    { trap: "Asking it to count, add up or compare dates", fix: "Do the maths in code and send it the result." },
    { trap: "Sending everything you have", fix: "Send only what a colleague would need. Extra noise lowers accuracy." },
    { trap: "No way to say \"none of these\"", fix: "Add an \"other\" or \"not sure\" answer so it isn't forced to guess." },
    { trap: "One question doing two jobs", fix: "Split it into two questions and combine the answers in your software." },
    { trap: "Copying someone else's thresholds", fix: "Set your own cut-offs on a few hundred of your own labelled examples." },
    { trap: "Letting the model version float", fix: "Pin the exact version and re-test before you upgrade." },
  ];
  return (
    <div className="my-8 rounded-2xl border border-border/60 bg-secondary/20 p-6 not-prose">
      <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-5">{tr("Six mistakes to avoid")}</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {items.map((it) => (
          <div key={it.trap} className="rounded-xl border border-border/60 bg-background/60 p-4">
            <p className="text-sm font-semibold text-foreground mb-1">{tr(it.trap)}</p>
            <p className="text-xs text-muted-foreground leading-relaxed">{tr(it.fix)}</p>
          </div>
        ))}
      </div>
      <p className="text-xs text-muted-foreground mt-5 italic">{tr("Based on TypeSafe's published notes on where Jev 1.13 is weak, and on our own practice.")}</p>
    </div>
  );
}

function BiasNotIsolated() {
  const tr = usePageTr(BLOG_VISUALS_FR);
  const cases = [
    { sector: "Recruitment", figure: "10 years", text: "of mostly male CVs trained Amazon's sorting tool. It marked women's applications down (2015 to 2018)." },
    { sector: "Dermatology", figure: "Light skin", text: "is what skin cancer models learned from. They do worse on dark skin (Daneshjou et al., 2021)." },
    { sector: "Face recognition", figure: "0.8% and 34.7%", text: "The error rate for light-skinned men and for dark-skinned women (Gender Shades, MIT, 2018)." },
    { sector: "Diagnosis", figure: "22%", text: "of cases where GPT-4o was less accurate for women, across 10,000 clinical prompts (2025 study)." },
  ];
  return (
    <div className="my-8 rounded-2xl border border-border/60 bg-secondary/20 p-6 not-prose">
      <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-5">{tr("Four sectors, the same gap in the data")}</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {cases.map((c) => (
          <div key={c.sector} className="rounded-xl border border-border/60 bg-background/60 p-4">
            <p className="text-xs font-mono uppercase tracking-wider text-primary mb-2">{tr(c.sector)}</p>
            <p className="text-2xl font-serif font-bold text-foreground mb-1">{tr(c.figure)}</p>
            <p className="text-xs text-muted-foreground leading-relaxed">{tr(c.text)}</p>
          </div>
        ))}
      </div>
      <p className="text-xs text-muted-foreground mt-5 italic">{tr("Figures as presented by Céline Chantry-Daron, Toulouse, 2 October 2026.")}</p>
    </div>
  );
}

function AiActDeadlines() {
  const tr = usePageTr(BLOG_VISUALS_FR);
  const steps = [
    { date: "2 August 2026", title: "Transparency", text: "Obligations for certain AI systems and for content generated or changed by AI (Article 50).", live: true },
    { date: "2 December 2026", title: "End of the transition", text: "Article 50(2) for systems already on the market, and the new prohibitions in Article 5.", live: false },
    { date: "2 December 2027", title: "High risk, Annex III", text: "Biometrics, critical infrastructure, education, employment, essential services including credit, law enforcement, migration and justice.", live: false },
    { date: "2 August 2028", title: "High risk, Annex I", text: "AI built into products that are already regulated, including some medical devices.", live: false },
  ];
  return (
    <div className="my-8 rounded-2xl border border-border/60 bg-secondary/20 p-6 not-prose">
      <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-5">{tr("AI Act: the next deadlines")}</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {steps.map((s) => (
          <div
            key={s.date}
            className={`rounded-xl border p-4 ${s.live ? "border-primary/50 bg-primary/10" : "border-border/60 bg-background/60"}`}
          >
            <p className={`text-xl font-serif font-bold mb-1 ${s.live ? "text-primary" : "text-foreground"}`}>{tr(s.date)}</p>
            {s.live && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-green-700 bg-green-50 border border-green-200 rounded-full px-2.5 py-0.5 mb-2">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block" />{tr("Already applies")}</span>
            )}
            <p className="text-sm font-semibold text-foreground">{tr(s.title)}</p>
            <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{tr(s.text)}</p>
          </div>
        ))}
      </div>
      <p className="text-sm font-medium text-foreground mt-5">{tr("Compliance is built in from the design, long before the date it applies.")}</p>
      <p className="text-xs text-muted-foreground mt-2 italic">{tr("Dates from the speaker's slide: Article 113 of the AI Act, as amended by Regulation (EU) 2026/1744 of 8 July 2026 (the Digital Omnibus on AI).")}</p>
    </div>
  );
}

const VISUALS: Record<string, Record<string, React.ReactNode>> = {
  "legalrag-on-premise-ai": {
    "legalrag-architecture": <LegalRagArchitectureDiagram />,
  },
  "mcp-bridge-sharepoint": {
    "mcp-architecture": <McpArchitectureDiagram />,
  },
  "anthropic-labor-market-research": {
    "task-breakdown": <TaskBreakdownChart />,
    "wage-exposure": <WageExposureChart />,
    "augmentation-split": <AugmentationSplitChart />,
    "capability-gap": <CapabilityGapImage />,
  },
  "the-model-that-only-decides": {
    "decision-flow": <DecisionModelFlow />,
    "four-kinds-of-tool": <FourKindsOfTool />,
    "sme-fit-map": <SmeFitMap />,
    "pitfalls": <DecisionModelPitfalls />,
  },
  "who-is-missing-from-the-room": {
    "not-an-isolated-case": <BiasNotIsolated />,
    "ai-act-deadlines": <AiActDeadlines />,
  },
  ...HANDOUT_VISUALS,
  ...MEDIA_SEARCH_VISUALS,
};

// Partner looks for the intro card, taken from the partner's own site.
const COBRANDS = {
  altiplane: {
    background: "#0b2f5c", // Altiplane navy
    accent: "#ff9e5e", // Altiplane orange
    text: "#fffef0",
    subtext: "rgba(255,254,240,0.72)",
    logo: "/blog/rentree-ia/tutto-x-altiplane-light.png",
    logoAlt: "Tutto × Altiplane",
  },
};

// ── Markdown renderer ────────────────────────────────────────────────────────

function renderMarkdown(content: string, visuals?: Record<string, React.ReactNode>) {
  const lines = content.split("\n");
  const elements: React.ReactNode[] = [];
  let key = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (visuals) {
      const visualMatch = line.match(/^\[VISUAL:(.+?)\]$/);
      if (visualMatch) {
        const visualKey = visualMatch[1];
        if (visuals[visualKey]) {
          elements.push(<div key={key++}>{visuals[visualKey]}</div>);
          continue;
        }
      }
    }

    // ![caption](src) on its own line: a screenshot with its caption underneath.
    const imageMatch = line.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (imageMatch) {
      const [, caption, src] = imageMatch;
      elements.push(
        <figure key={key++} className="my-8">
          <img
            src={src}
            alt={caption}
            loading="lazy"
            className="w-full rounded-xl border border-border/60 shadow-sm"
          />
          {caption && (
            <figcaption className="text-xs text-muted-foreground mt-3 italic font-sans">{caption}</figcaption>
          )}
        </figure>
      );
      continue;
    }

    // [VIDEO:url] on its own line: a responsive YouTube or Vimeo embed. With no
    // URL yet it renders nothing, so the slot can sit in a post before the
    // video is uploaded.
    const videoMatch = line.match(/^\[VIDEO:(.*)\]$/);
    if (videoMatch) {
      const embed = toEmbedUrl(videoMatch[1].trim());
      if (embed) {
        elements.push(
          <div key={key++} className="my-8 aspect-video w-full overflow-hidden rounded-xl border border-border/60 bg-black">
            <iframe
              src={embed}
              title="Video"
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        );
      }
      continue;
    }

    if (line.startsWith("> ")) {
      const quoted: string[] = [];
      let j = i;
      while (j < lines.length && lines[j].startsWith("> ")) {
        quoted.push(lines[j].slice(2));
        j++;
      }
      elements.push(
        <blockquote key={key++} className="my-6 rounded-xl border border-border/60 bg-secondary/30 px-5 py-4 font-mono text-sm leading-relaxed text-foreground space-y-2">
          {quoted.map((q, idx) => (
            <p key={idx}>{renderInline(q)}</p>
          ))}
        </blockquote>
      );
      i = j - 1;
      continue;
    }

    if (line.startsWith("## ")) {
      elements.push(
        <h2 key={key++} className="text-2xl font-serif font-bold text-foreground mt-12 mb-4">
          {line.slice(3)}
        </h2>
      );
    } else if (line.startsWith("### ")) {
      elements.push(
        <h3 key={key++} className="text-xl font-serif font-semibold text-foreground mt-8 mb-3">
          {line.slice(4)}
        </h3>
      );
    } else if (line.startsWith("- ")) {
      const items: string[] = [];
      let j = i;
      while (j < lines.length && lines[j].startsWith("- ")) {
        items.push(lines[j].slice(2));
        j++;
      }
      elements.push(
        <ul key={key++} className="list-disc list-outside pl-6 space-y-2 my-4">
          {items.map((item, idx) => (
            <li key={idx} className="text-muted-foreground leading-relaxed">
              {renderInline(item)}
            </li>
          ))}
        </ul>
      );
      i = j - 1;
    } else if (/^\d+\.\s/.test(line)) {
      const items: string[] = [];
      let j = i;
      while (j < lines.length && /^\d+\.\s/.test(lines[j])) {
        items.push(lines[j].replace(/^\d+\.\s/, ""));
        j++;
      }
      elements.push(
        <ol key={key++} className="list-decimal list-outside pl-6 space-y-2 my-4">
          {items.map((item, idx) => (
            <li key={idx} className="text-muted-foreground leading-relaxed">
              {renderInline(item)}
            </li>
          ))}
        </ol>
      );
      i = j - 1;
    } else if (line.trim() === "") {
      continue;
    } else {
      elements.push(
        <p key={key++} className="text-muted-foreground leading-relaxed mb-6">
          {renderInline(line)}
        </p>
      );
    }
  }

  return elements;
}

function toEmbedUrl(url: string): string | null {
  if (!url) return null;
  const youtube = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([\w-]{11})/);
  if (youtube) return `https://www.youtube-nocookie.com/embed/${youtube[1]}`;
  const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`;
  return null;
}

function renderInline(text: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  const regex = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)]+)\)|`([^`]+)`/g;
  let lastIndex = 0;
  let match;
  let key = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(<span key={key++}>{text.slice(lastIndex, match.index)}</span>);
    }
    if (match[1] !== undefined) {
      parts.push(
        <strong key={key++} className="text-foreground font-semibold">
          {match[1]}
        </strong>
      );
    } else if (match[2] !== undefined) {
      const href = match[3];
      const isExternal = href.startsWith("http");
      parts.push(
        <a
          key={key++}
          href={href}
          target={isExternal ? "_blank" : undefined}
          rel={isExternal ? "noopener noreferrer" : undefined}
          className="text-primary underline underline-offset-2 hover:opacity-80 transition-opacity"
        >
          {match[2]}
        </a>
      );
    } else if (match[4] !== undefined) {
      parts.push(
        <code key={key++} className="font-mono text-sm bg-secondary/60 px-1.5 py-0.5 rounded text-foreground">
          {match[4]}
        </code>
      );
    }
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    parts.push(<span key={key++}>{text.slice(lastIndex)}</span>);
  }

  return parts.length > 0 ? parts : [text];
}

// ── Page component ───────────────────────────────────────────────────────────

export default function BlogPost() {
  const params = useParams<{ slug: string }>();

  const { locale } = usePreferences();
  const t = useT();
  const { data: post, isLoading, isError } = useQuery<BlogPost>({
    queryKey: [`/api/blog/${params.slug}`],
  });

  if (isLoading) {
    return (
      <Layout>
        <div className="max-w-3xl mx-auto px-6 py-12 animate-pulse">
          <div className="h-4 bg-muted rounded w-24 mb-8" />
          <div className="h-8 bg-muted rounded w-3/4 mb-4" />
          <div className="h-4 bg-muted rounded w-1/2 mb-12" />
          <div className="space-y-4">
            {[1,2,3,4,5].map(i => <div key={i} className="h-4 bg-muted rounded" />)}
          </div>
        </div>
      </Layout>
    );
  }

  if (isError || !post) {
    return (
      <Layout>
        <div className="max-w-3xl mx-auto px-6 py-12 text-center">
          <h1 className="text-4xl font-serif font-bold mb-4">{t(copy.blogPost.notFound)}</h1>
          <p className="text-muted-foreground mb-8">{t(copy.blogPost.notFoundBody)}</p>
          <Link href="/blog" className="text-primary font-medium hover:underline">
            {t(copy.blogPost.back)}
          </Link>
        </div>
      </Layout>
    );
  }

  // Title, standfirst, date and read time come from the listing overlay; the
  // article body and intro card come from the per-post overlay. Either may be
  // absent, in which case that part falls back to the English from the database.
  const fr = locale === "fr" ? BLOG_FR[post.slug] : undefined;
  const frPost = locale === "fr" ? POST_FR[post.slug] : undefined;

  const introCard = (() => {
    if (!post.introCard) return null;
    try {
      const parsed = JSON.parse(post.introCard);
      return frPost?.introCard ? { ...parsed, ...frPost.introCard } : parsed;
    } catch {
      return null;
    }
  })();
  const visuals = VISUALS[post.slug];

  // A post run with a partner can carry `cobrand` in its intro card: the card
  // then takes the partner's colours and a joint logo. Only Altiplane so far.
  const cobrand = introCard?.cobrand === "altiplane" ? COBRANDS.altiplane : null;

  const ROBOTO = "'Roboto', -apple-system, sans-serif";
  const INTER = "'Inter', -apple-system, sans-serif";

  return (
    <Layout>
      <article className="max-w-3xl mx-auto px-6 py-12">
        <Link href="/blog" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary transition-colors mb-8">
          <ArrowLeft className="w-4 h-4 mr-1" />
          {t(copy.blogPost.back)}
        </Link>

        {introCard ? (
          <>
            <div style={{ borderRadius: 12, background: cobrand?.background ?? "#1a1a1a", padding: "clamp(28px, 5vw, 52px)", marginBottom: 40 }}>
              {cobrand && (
                <img src={cobrand.logo} alt={cobrand.logoAlt} style={{ display: "block", height: "clamp(26px, 4vw, 34px)", width: "auto", maxWidth: "100%", marginBottom: 28 }} />
              )}
              {introCard.tagline && (
                <p style={{ fontFamily: INTER, fontSize: 9, textTransform: "uppercase", letterSpacing: "0.14em", color: cobrand?.accent ?? "#d97706", marginBottom: 18 }}>
                  {introCard.tagline}
                </p>
              )}
              <h1 style={{ fontFamily: ROBOTO, fontSize: "clamp(24px, 4.5vw, 44px)", fontWeight: 900, lineHeight: 1.15, color: cobrand?.text ?? "#f6f1ea", letterSpacing: "-0.3px", marginBottom: introCard.sub ? 16 : 0 }}>
                {introCard.headline}
              </h1>
              {introCard.sub && (
                <p style={{ fontFamily: INTER, fontSize: 15, lineHeight: 1.8, color: cobrand?.subtext ?? "rgba(246,241,234,0.65)", marginTop: 16, maxWidth: 520 }}>
                  {introCard.sub}
                </p>
              )}
            </div>
            <div className="flex items-center gap-4 text-sm text-muted-foreground mb-10 font-mono">
              <span>{fr?.date ?? post.date}</span>
              <span className="text-border">|</span>
              <span>{fr?.readTime ?? post.readTime}</span>
            </div>
          </>
        ) : (
          <header className="mb-12">
            <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4 font-mono">
              <span>{fr?.date ?? post.date}</span>
              <span className="text-border">|</span>
              <span>{fr?.readTime ?? post.readTime}</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-serif font-bold leading-tight mb-4">
              {fr?.title ?? post.title}
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed">
              {fr?.excerpt ?? post.excerpt}
            </p>
          </header>
        )}

        <div className="border-t border-border/40 pt-10 font-serif text-[17px]">
          {renderMarkdown(frPost?.content ?? post.content, visuals)}
        </div>

      </article>
    </Layout>
  );
}
