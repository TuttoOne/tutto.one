/**
 * The sector picker for the blog post "search-photos-and-video-by-describing-them"
 * (server/blog-handouts.ts). One post bundles the media search handouts: buttons at the
 * top choose a sector and swap the content below. Each sector has its own link, the hash
 * (#investigations, #production, #nature, #distribution, #training), so a client can be
 * sent straight to theirs. Client-free: every example is made up or generic.
 * The full handouts these come from are link-only pages: /media-search, /media-search-industry,
 * /media-search-nature, /media-search-distribution, /hsa-media-search, /ai-on-demand-costs.
 */
import { useEffect, useState, type ReactNode } from "react";
import {
  Search, Factory, Leaf, Truck, GraduationCap, Image as ImageIcon, Video, Copy, LayoutGrid,
  Clock, Tag, Store, Pill, Package, Snowflake, Shield, PawPrint, MapPin, Wrench, ListChecks,
  AlertTriangle, Type, Globe, Check, X, Power, Server, ArrowRight, ArrowDown, type LucideIcon,
} from "lucide-react";

type Job = { icon: LucideIcon; title: string; eg: string; text: string };
type Sector = {
  id: string;
  label: string;
  icon: LucideIcon;
  headline: string;
  lede: string;
  sources: string[];
  jobs: Job[];
  notFor: string[];
  rule: string;
  cost: string;
};

const SECTORS: Sector[] = [
  {
    id: "investigations",
    label: "Investigations",
    icon: Search,
    headline: "Search a case's photos and video by describing them",
    lede: "Case files are full of photos, screenshots, phone exports and footage. The only way through them is opening every file. Type what you're looking for or drop in one photo and get the matching frames with their time in the video.",
    sources: ["Case photos", "Phone exports", "Site visit video"],
    jobs: [
      { icon: Type, title: "Search by describing", eg: "\"A red scooter outside a pharmacy\"", text: "Across every photo and clip in the case, in the language you think in." },
      { icon: Search, title: "Search with one photo", eg: "The logo on a delivery van", text: "Every other place the same car, logo, building or object appears." },
      { icon: Copy, title: "The same picture twice", eg: "One photo, cropped, on three profiles", text: "Near-duplicates land on top of each other, so reused images stand out." },
      { icon: Clock, title: "The moment in long footage", eg: "Hours of camera footage", text: "Cut into short clips first, then search for the moment and jump to its time." },
    ],
    notFor: ["Reading number plates or text in scans", "Telling you who someone is", "Proof: every hit is a lead a person checks"],
    rule: "Searching for a named person by their photo is a face search: biometric data under GDPR. Agree when it's allowed and who signs it off, before anyone tries it. Work on copies, hash every file and log each hit you use.",
    cost: "A case of 2,000 photos and 3 hours of video: about 20 minutes on a rented graphics card, €0.28.",
  },
  {
    id: "production",
    label: "Production",
    icon: Factory,
    headline: "Search your plant's photos and video by describing them",
    lede: "Quality checks, incoming goods, maintenance and line cameras produce thousands of pictures a month, and almost none of it can be found again. Search it in words, or show it one photo of the defect.",
    sources: ["Quality photos", "Line cameras", "Maintenance"],
    jobs: [
      { icon: Search, title: "Every case of one defect", eg: "One photo of a bad seal on a jar", text: "Every similar photo in the quality archive, with dates and lines." },
      { icon: Package, title: "Incoming goods", eg: "\"Bruised fruit in an open crate\"", text: "Reception photos by supplier and month, so a claim comes with its pictures." },
      { icon: Wrench, title: "Maintenance history", eg: "\"Corrosion on a valve\"", text: "Earlier photos of the same part, for planning and for new technicians." },
      { icon: Video, title: "The clip for each procedure step", eg: "\"Changing the filler nozzle\"", text: "Search training clips by step name and link the right one into the written procedure." },
    ],
    notFor: ["Rejecting product on the line in real time: that's calibrated machine vision", "Reading lot numbers or barcodes", "A quality decision on its own"],
    rule: "Use it for product, equipment and process, never to check on a person's work. In France a tool that could monitor staff goes to the CSE first, and video at work follows the CNIL rules. Bring HR, IT and the DPO in at the start.",
    cost: "8 hours of line footage a day: about half an hour of card time, €0.43, so about €9 a month for one line.",
  },
  {
    id: "nature",
    label: "Nature and security",
    icon: Leaf,
    headline: "Sort camera traps, patrol footage and site photos by describing them",
    lede: "Reserves, lodges and restoration projects collect more pictures than anyone can look at. Take out the empty frames, sort the rest into piles you name, and search years of cards in plain words.",
    sources: ["Camera traps", "Gate and fence cameras", "Plot photos"],
    jobs: [
      { icon: X, title: "Empty frames out", eg: "\"Grass moving, no animal\"", text: "Put aside with a score. A person spot-checks a sample before anything is deleted." },
      { icon: PawPrint, title: "Sort by animal group", eg: "Elephant, big cat, antelope, people, vehicle", text: "Broad groups work best. Close species stay with your trackers." },
      { icon: Shield, title: "The boundary at night", eg: "\"Person on foot at the fence at night\"", text: "The best matches with their time, for the head of security in the morning." },
      { icon: MapPin, title: "Evidence for carbon projects", eg: "The same plot, every season", text: "Group photos by plot and catch a photo filed for two plots before a verifier does." },
    ],
    notFor: ["Telling close species or individual animals apart", "Counting animals or trees for a report", "Reading number plates or ear tags"],
    rule: "Staff, guests and neighbours are on these cameras too. Use it for security events, never to track a named person. POPIA in South Africa and UK GDPR in the UK ask for the same basics: a written purpose, signs, who can search, how long it's kept.",
    cost: "20,000 photos and 10 hours of video a month: about an hour of card time, under €1.",
  },
  {
    id: "distribution",
    label: "Distribution",
    icon: Truck,
    headline: "One image index, many jobs across the business",
    lede: "A searchable image library usually gets built for one job. Once every picture has its place on the map, sales, marketing, the warehouse and product data can all search the same index, each with a small tool of its own.",
    sources: ["Store visit photos", "Brand library", "Warehouse"],
    jobs: [
      { icon: Store, title: "Is our display up?", eg: "One photo of the end display", text: "Every store visit photo where it's up, and the stores where no photo matches." },
      { icon: Tag, title: "Old packaging still out there", eg: "Last year's jar", text: "Stores still showing the old pack, months after the change." },
      { icon: ListChecks, title: "Wrong picture on a product", eg: "A spread listed with the sauce's photo", text: "Compare each product's picture with its description before a listing goes live." },
      { icon: ImageIcon, title: "The right asset, first time", eg: "\"Candle on a kitchen table, warm light\"", text: "Marketing searches years of shots in words, across every brand." },
    ],
    notFor: ["Reading prices, barcodes or shelf labels", "Counting facings exactly", "Telling two near-identical products apart without your own examples"],
    rule: "Store photos show shoppers and staff. Use it for products and displays, never to find or track a person. If your sales data is in a platform like Snowflake, the index sits on the same rows as store, brand and date, under the same access rules.",
    cost: "25,000 store photos a month: about 15 minutes of card time, well under €1.",
  },
  {
    id: "training",
    label: "Training",
    icon: GraduationCap,
    headline: "Find the right picture for every lesson, and sort the evidence",
    lede: "Training providers make material once and use it many times. The slow part is finding the right picture or clip for each outcome, and looking at every photo learners hand in. Both become a search.",
    sources: ["Course images", "Lesson videos", "Learner evidence"],
    jobs: [
      { icon: Search, title: "The right picture for each outcome", eg: "\"Cold chain box being unpacked into a fridge\"", text: "Search every image you've ever put in a module, instead of old slide decks." },
      { icon: LayoutGrid, title: "Sort learners' evidence", eg: "Receiving stock, fridge log, shelf rotation", text: "Uploads land in the pile for their task, so marking time goes on the judgement." },
      { icon: Copy, title: "Spot reused evidence", eg: "The same photo from two learners", text: "Near-duplicates show up. A facilitator looks before anything is said." },
      { icon: Pill, title: "In the industry you teach", eg: "Two medicine packs that look alike", text: "Group look-alike packaging so it's stored apart, a lesson in itself." },
    ],
    notFor: ["Reading labels, batch numbers or expiry dates", "Marking: it sorts, the facilitator assesses", "Languages nobody has tested yet"],
    rule: "Workplace photos can show patients, customers and their details. Learners' evidence is their own personal information. Ask for photos without people's details in the frame, and keep the index under the same retention rules as the evidence.",
    cost: "A year of course images: under an hour of card time, about €0.79.",
  },
];

function useSector(): [Sector, (id: string) => void] {
  const [id, setId] = useState(SECTORS[0].id);
  useEffect(() => {
    const read = () => {
      const h = window.location.hash.replace("#", "");
      if (SECTORS.some((s) => s.id === h)) setId(h);
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  const choose = (next: string) => {
    setId(next);
    window.history.replaceState(null, "", `#${next}`);
  };
  return [SECTORS.find((s) => s.id === id) ?? SECTORS[0], choose];
}

function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-xl border border-border/60 bg-background/60 p-4 ${className}`}>{children}</div>;
}

function SectorGuide() {
  const [s, choose] = useSector();
  return (
    <div className="my-8 rounded-2xl border border-border/60 bg-secondary/20 p-5 sm:p-6 not-prose" id="sectors">
      <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-4">Choose your work</p>
      <div role="tablist" aria-label="Choose a sector" className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {SECTORS.map((x) => {
          const on = x.id === s.id;
          return (
            <button
              key={x.id}
              role="tab"
              aria-selected={on}
              aria-controls="sector-panel"
              onClick={() => choose(x.id)}
              className={`flex flex-col items-center gap-1.5 rounded-xl border px-2 py-3 text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary ${
                on ? "border-amber-300 bg-amber-50 text-amber-900" : "border-border/60 bg-background/60 text-muted-foreground hover:text-foreground hover:border-border"
              }`}
            >
              <x.icon className="w-6 h-6" strokeWidth={1.8} />
              {x.label}
            </button>
          );
        })}
      </div>

      <div id="sector-panel" role="tabpanel" className="mt-6">
        <h3 className="text-xl font-bold text-foreground leading-snug">{s.headline}</h3>
        <p className="text-sm text-muted-foreground mt-2 max-w-prose">{s.lede}</p>

        <div className="flex flex-col sm:flex-row items-stretch gap-2 mt-5">
          <div className="flex-1 grid gap-2">
            {s.sources.map((src) => (
              <div key={src} className="rounded-lg border border-border/60 bg-background/60 px-3 py-2 text-sm text-foreground">{src}</div>
            ))}
          </div>
          <div className="flex items-center justify-center text-amber-700">
            <ArrowRight className="hidden sm:block w-5 h-5" /><ArrowDown className="sm:hidden w-5 h-5" />
          </div>
          <div className="flex-1 rounded-xl border border-green-200 bg-green-50 p-3 flex flex-col items-center justify-center text-center">
            <Server className="w-6 h-6 text-green-700" strokeWidth={1.8} />
            <p className="text-sm font-semibold text-foreground mt-1">Index once</p>
            <p className="text-xs text-muted-foreground">on a machine you control</p>
          </div>
          <div className="flex items-center justify-center text-amber-700">
            <ArrowRight className="hidden sm:block w-5 h-5" /><ArrowDown className="sm:hidden w-5 h-5" />
          </div>
          <div className="flex-1 rounded-xl border border-amber-200 bg-amber-50 p-3 flex flex-col items-center justify-center text-center">
            <Search className="w-6 h-6 text-amber-700" strokeWidth={1.8} />
            <p className="text-sm font-semibold text-foreground mt-1">Search in words or with a photo</p>
            <p className="text-xs text-muted-foreground">a person checks every hit</p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 mt-5">
          {s.jobs.map((j) => (
            <Card key={j.title} className="flex gap-3">
              <span className="w-10 h-10 rounded-full bg-amber-50 text-amber-700 grid place-items-center shrink-0"><j.icon className="w-5 h-5" strokeWidth={1.8} /></span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-foreground">{j.title}</p>
                <p className="text-sm italic text-foreground/80 mt-1">{j.eg}</p>
                <p className="text-xs text-muted-foreground mt-1">{j.text}</p>
              </div>
            </Card>
          ))}
        </div>

        <div className="grid gap-3 sm:grid-cols-2 mt-3">
          <div className="rounded-xl border border-red-200 bg-red-50 p-4">
            <p className="text-sm font-semibold text-foreground flex items-center gap-2"><X className="w-4 h-4 text-red-700" />Not for</p>
            <ul className="mt-2 space-y-1 text-xs text-muted-foreground list-disc pl-4">
              {s.notFor.map((n) => <li key={n}>{n}</li>)}
            </ul>
          </div>
          <div className="rounded-xl border border-border/60 bg-background/60 p-4">
            <p className="text-sm font-semibold text-foreground flex items-center gap-2"><Power className="w-4 h-4 text-amber-700" />What a job costs</p>
            <p className="text-xs text-muted-foreground mt-2">{s.cost}</p>
          </div>
        </div>

        <div className="mt-3 rounded-r-xl border-l-4 border-red-400 bg-red-50/60 p-4">
          <p className="text-sm font-semibold text-foreground flex items-center gap-2"><AlertTriangle className="w-4 h-4 text-red-700" />Agree this first</p>
          <p className="text-xs text-muted-foreground mt-1.5">{s.rule}</p>
        </div>
      </div>
    </div>
  );
}

function CostSummary() {
  const rows: { icon: LucideIcon; label: string; value: string; sub: string }[] = [
    { icon: Server, label: "Always on", value: "€43 a month", sub: "small server, disks, storage, an address" },
    { icon: Power, label: "Graphics card", value: "€0.79 an hour", sub: "only while it works, billed by the minute" },
    { icon: Check, label: "A typical job", value: "under €1", sub: "indexing plus a Mistral summary" },
    { icon: AlertTriangle, label: "Card left on", value: "€575 a month", sub: "why switching off matters" },
  ];
  return (
    <div className="my-8 rounded-2xl border border-border/60 bg-secondary/20 p-5 sm:p-6 not-prose">
      <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-4">Running costs, Scaleway Paris, 2 Dec 2026, without VAT</p>
      <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
        {rows.map((r) => (
          <Card key={r.label}>
            <r.icon className="w-5 h-5 text-amber-700" strokeWidth={1.8} />
            <p className="text-xs text-muted-foreground mt-2">{r.label}</p>
            <p className="text-lg font-bold text-foreground whitespace-nowrap">{r.value}</p>
            <p className="text-xs text-muted-foreground">{r.sub}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}

function OneMap() {
  const items: { icon: LucideIcon; t: string; near?: boolean }[] = [
    { icon: ImageIcon, t: "Photo of a white van at a gate", near: true },
    { icon: Video, t: "Night clip, van stops at a gate", near: true },
    { icon: Type, t: "\"white van at a gate, night\"", near: true },
    { icon: ImageIcon, t: "Office interior" },
    { icon: Snowflake, t: "Fridge full of boxes" },
    { icon: Globe, t: "\"camionnette blanche devant un portail\"", near: true },
  ];
  return (
    <div className="my-8 rounded-2xl border border-border/60 bg-secondary/20 p-5 sm:p-6 not-prose">
      <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-4">Photos, clips and words on one map</p>
      <div className="grid gap-2 sm:grid-cols-3">
        {items.map((i) => (
          <div key={i.t} className={`rounded-lg border px-3 py-2 text-sm flex items-center gap-2 ${i.near ? "border-amber-200 bg-amber-50 text-foreground" : "border-border/60 bg-background/60 text-muted-foreground"}`}>
            <i.icon className={`w-4 h-4 shrink-0 ${i.near ? "text-amber-700" : ""}`} strokeWidth={1.8} />
            {i.t}
          </div>
        ))}
      </div>
      <p className="text-xs text-muted-foreground mt-4 italic">The highlighted items land close together on the map, whether they're a photo, a clip or words in English or French. A search shows what's nearest.</p>
    </div>
  );
}

export const MEDIA_SEARCH_VISUALS: Record<string, Record<string, ReactNode>> = {
  "search-photos-and-video-by-describing-them": {
    "sector-guide": <SectorGuide />,
    "one-map": <OneMap />,
    "cost-summary": <CostSummary />,
  },
};
