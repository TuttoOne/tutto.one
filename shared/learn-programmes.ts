/**
 * The modules a student works through on /learn, one list per programme.
 *
 * A cohort points at one of these by `programmeKey`. The dates, the call link
 * and the timezone belong to the cohort (in the database); what each session
 * covers belongs here, so it is edited like the rest of the site's copy and
 * reviewed against VOICE.md.
 *
 * Copy sources, so the dashboard says what the client was sold:
 * - `ai-fluent-team`: the sessions on /praxis-programme
 *   (client/src/pages/praxis-programme.tsx) and the artefacts in the HSA quote.
 * - `background-italia`: the 8 sessions in Alice Cappiello's proposal
 *   (30 September 2026), which is what Quote 00103 refers to.
 * - `solo-fast-track`: Alex Boshoff's 4 sessions, from our call on 2 October
 *   and her WhatsApp of 7 October (her own tools first, then the business idea).
 * - `hsa-content-team`: the 6 sessions in the HSA training plan (21 October 2026),
 *   as sent to Christine Venter.
 * - `finsbury-month-end`: the scope of work for Finsbury Estate (3 December 2026).
 */
import { PI_VIDEOS, PI_VIDEOS_AVAILABLE, piVideoHref } from "./pi-videos";

/** `claude` is the tool's Markdown version: the same steps, run with any AI assistant. */
export type Material = { label: string; href: string; claude?: string };

/** The private-investigator videos under one Background Italia session, once synced (scripts/sync-pi-videos.mjs). */
const piVideosFor = (session: number): Material[] =>
  PI_VIDEOS.filter((v) => v.module === session && PI_VIDEOS_AVAILABLE.includes(v.slug))
    .map((v) => ({ label: `Video: ${v.title.charAt(0).toLowerCase()}${v.title.slice(1)}`, href: piVideoHref(v.slug) }));

/** The hand-drawn icon for a session, drawn in client/src/components/learn/ModuleIcon.tsx. */
export type ModuleIcon = "rules" | "scorecard" | "signpost" | "pencil" | "plug" | "magnifier" | "gear" | "robot"
  // Drawn for the /rieuzal evenings: the launch, the bonus, accounts, front desk and sales.
  | "terminal" | "question" | "calculator" | "chat";

export const MODULE_ICONS: ModuleIcon[] = ["rules", "scorecard", "signpost", "pencil", "plug", "magnifier", "gear", "robot", "terminal", "question", "calculator", "chat"];

export type Module = {
  number: number;
  title: string;
  icon: ModuleIcon;
  what: string;
  /** The thing they take away. Some sessions are about practice and have none. */
  leaveWith?: string;
  /** The short task between this session and the next. */
  practice: string;
  materials: Material[];
  /** A note from us, shown on the dashboard once the session is marked done. One string per paragraph. */
  afterNote?: string[];
  /** Links that go with the note. */
  afterLinks?: Material[];
};

export type Programme = {
  key: string;
  /** Reads after "your": "Welcome to your Praxis programme". */
  name: string;
  modules: Module[];
};

// Shared reading, so the links are spelt once.
const M = {
  startHere: { label: "Start here", href: "/courses/00-praxis-start-here.html" },
  limits: { label: "What AI can and can't do", href: "/courses/10-praxis-ai-capabilities-and-limitations.html" },
  claude101: { label: "Claude 101", href: "/courses/01-praxis-claude-101.html" },
  claudeCode101: { label: "Claude Code 101", href: "/courses/02-praxis-claude-code-101.html" },
  cowork: { label: "Claude Cowork", href: "/courses/03-praxis-introduction-to-claude-cowork.html" },
  claudeCodeInAction: { label: "Claude Code in action", href: "/courses/04-praxis-claude-code-in-action.html" },
  fluency: { label: "AI fluency: the foundations", href: "/courses/05-praxis-ai-fluency-framework-foundations.html" },
  api: { label: "Building with the Claude API", href: "/courses/06-praxis-claude-with-the-anthropic-api.html" },
  mcp: { label: "Connecting tools with MCP", href: "/courses/07-praxis-introduction-to-model-context-protocol.html" },
  skills: { label: "Agent skills", href: "/courses/08-praxis-introduction-to-agent-skills.html" },
  subagents: { label: "Subagents", href: "/courses/09-praxis-introduction-to-subagents.html" },
  skillFile: { label: "Writing your skill file", href: "/skill-file" },
  evals: { label: "Evals: proving the output is good", href: "/evals" },
  charterTool: { label: "AI charter tool", href: "/ai-charter", claude: "/ai-charter/praxis-ai-charter.md" },
  charterToolMe: { label: "AI charter tool (just me)", href: "/ai-charter?for=me", claude: "/ai-charter/praxis-ai-charter.md" },
  scorecardTool: { label: "Agent scorecard tool", href: "/agent-scorecard", claude: "/agent-scorecard/praxis-agent-scorecard.md" },
  handoverTool: { label: "Hand-over check", href: "/handover-list", claude: "/handover-list/praxis-handover-check.md" },
  session2: { label: "Session 2 handout: what good looks like", href: "/session-2" },
  toolkit: { label: "The Claude toolkit: extensions, tools and libraries", href: "/toolkit" },
  session3: { label: "Session 3 handout: is the work good?", href: "/session-3" },
  hsaSession2: { label: "Session 2 handout: getting your content ready", href: "/hsa-session-2" },
  hsaSession4: { label: "Session 4 handout: where Claude looks for your rules", href: "/hsa-session-4" },
  hsaSession5: { label: "Session 5 handout: share it, schedule it", href: "/hsa-session-5" },
  hsaSession6: { label: "Session 6 handout: bring it to life", href: "/hsa-session-6" },
  hsaBringToLife: { label: "Handout: from a paragraph to a clip", href: "/hsa-bring-to-life" },
  hsaAiTutor: { label: "Handout: a tutor that doesn't give the answer", href: "/hsa-ai-tutor" },
  hsaMakeItOnce: { label: "Handout: make it once, use it many times", href: "/hsa-make-it-once" },
  hsaTeachSystems: { label: "Handout: teach Claude your systems", href: "/hsa-teach-claude-your-systems" },
  hsaAiMarking: { label: "Handout: marking with AI and a moderator", href: "/hsa-ai-marking" },
  biWeek1: { label: "Week 1 page: rules first", href: "https://claude.ai/artifact/S7dHFnALQxEY3GWG8SmWC3" },
  // Finsbury's two public pages, both on example data.
  finsburyDemo: { label: "The month-end desk, with example data", href: "https://claude.ai/artifact/SbWZM5kMFWJipnryceLVZw" },
  finsburyTestKit: { label: "Pastel test import: the steps", href: "https://claude.ai/artifact/R4bRuQ2TVQMDRo3yPgh3Ra" },
  biSession4: { label: "Session 4 handout: write it down once", href: "/bi-session-4" },
  biSpecialistTools: { label: "Handout: which AI for which specialist job", href: "/bi-specialist-tools" },
  biTeamFiles: { label: "Handout: one set of files the whole team uses", href: "/bi-team-files" },
  biGithub: { label: "Handout: one GitHub repository or several", href: "/bi-github" },
  biSession5: { label: "Session 5 handout: what we covered, and corrections", href: "/bi-session-5" },
  biGithubSetup: { label: "Handout: GitHub for the team, step by step", href: "/bi-github-setup" },
  biSharedSkills: { label: "Handout: skills the whole team shares", href: "/bi-shared-skills" },
  biBrowser: { label: "Handout: Claude in your browser, safely", href: "/bi-browser" },
  biConnectors: { label: "Handout: connectors, and a mailbox for Claude", href: "/bi-connectors" },
  biOnboarding: { label: "Onboarding kit: your first 30 minutes, with a glossary", href: "/bi-onboarding" },
  biClaudeAccounts: { label: "Handout: Claude accounts for a team", href: "/bi-claude-accounts" },
  biSocialScreening: { label: "Handout: from profiles to a searchable archive", href: "/bi-social-screening" },
  biMediaForAi: { label: "Handout: images, audio and video for AI", href: "/bi-media-for-ai" },
  biMcp: { label: "Handout: MCP, how Claude reaches your systems", href: "/bi-mcp" },
  mediaSearch: { label: "Handout: search your case photos and video", href: "/media-search" },
  aiOnDemandCosts: { label: "Handout: what on-demand AI costs to run", href: "/ai-on-demand-costs" },
  designSystem: { label: "Design system guide: brief Claude on your brand", href: "/design-system", claude: "/design-system/praxis-design-system.md" },
  workspaces: { label: "Workspaces guide: share folders without copying them", href: "/workspaces", claude: "/workspaces/praxis-workspaces.md" },
  claudePrivacy: { label: "Privacy guide: stop Claude training on your chats", href: "/claude-privacy", claude: "/claude-privacy/praxis-claude-privacy.md" },
  claudeSchedules: { label: "Scheduled tasks guide: let Claude do the weekly jobs", href: "/claude-schedules", claude: "/claude-schedules/praxis-claude-schedules.md" },
  labToLive: { label: "Handout: from your lab to something customers use", href: "/lab-to-live" },
  eriBefore: { label: "Before session 1: bring your ChatGPT history across", href: "/eri-before-session-1" },
  eriSession1: { label: "Session 1 handout: your AI, working in a folder on your computer", href: "/eri-session-1" },
  eriSession2: { label: "Session 2 handout: your ChatGPT history, turned into skills", href: "/eri-session-2" },
  eriSession3: { label: "Session 3 handout: the Claude app, connected to your work", href: "/eri-session-3" },
  // Natalie's own handout, after our call on 15 December 2026.
  intercityCms: { label: "Session 1 handout: your case system, lock it down, then let Claude in", href: "/intercity-cms" },
  // Malume's own handout, after our call on 22 December 2026. Served to their cohort only.
  malume: { label: "Your handout: an AI core for Malume", href: "/malume" },
  opsManager: { label: "Handout: build the ops manager one role at a time", href: "/blog/build-the-ops-manager-one-role-at-a-time" },
  mcpBlog: { label: "MCP: how Claude reaches your systems", href: "/blog/mcp-how-claude-reaches-your-systems" },
  vscodeSetup: { label: "VS Code setup guide", href: "/vscode-setup" },
  folderBuilder: { label: "Folder builder", href: "/folder-builder" },
  // The client-free blog versions of the client handouts (server/blog-handouts.ts), for programmes
  // that must not show another client's name, even in a link.
  defineGood: { label: "Handout: define good before you hand a job to AI", href: "/blog/define-good-before-you-hand-it-over" },
  writeOnce: { label: "Handout: write it down once", href: "/blog/write-it-down-once" },
  whereRules: { label: "Handout: where Claude looks for your rules", href: "/blog/where-claude-looks-for-your-rules" },
  contentReady: { label: "Handout: getting your content ready for AI", href: "/blog/getting-your-content-ready-for-ai" },
  shareSchedule: { label: "Handout: share it, schedule it", href: "/blog/share-it-schedule-it" },
  teamFiles: { label: "Handout: one set of files the whole team uses", href: "/blog/one-set-of-files-the-whole-team-uses" },
  specialistTools: { label: "Handout: which AI for which specialist job", href: "/blog/which-ai-for-which-specialist-job" },
} satisfies Record<string, Material>;

/**
 * The standard team path (25 Nov 2026), from the sweep of what actually ran with three teams
 * (Tutto.One-private/strategy/SWEEP - what we actually taught (Nov 2026).md). Fixed sessions a
 * champion can lead, one artefact made in the room in every session, accounts set up with IT
 * before session 1. Materials are client-free only. Sessions 8 and 9 are the optional Builder tier.
 */
const TEAM_PATH: Programme = {
  key: "praxis-team-path",
  name: "team programme",
  modules: [
    {
      number: 1,
      title: "Scoping",
      icon: "question",
      what: "Where your week goes: what repeats, what's manual, what's costly when it's wrong. Each person picks one real task and makes it concrete: what starts it, what goes in, what comes out, who checks it and which parts stay with you.",
      leaveWith: "Your use case card",
      practice: "Note the last time you did your task: which files you used, how long it took and where the time went.",
      materials: [M.startHere],
    },
    {
      number: 2,
      title: "Foundations and rules",
      icon: "rules",
      what: "How these tools work and where they go wrong, what they're good at and why context changes the answer. Then the first page of your rules: what may go in, which tools are approved and who signs off.",
      leaveWith: "The first page of your AI charter",
      practice: "Try one first step on your task with the approved tool, and note what it got wrong.",
      materials: [M.limits, M.charterTool, M.claudePrivacy, M.claude101],
    },
    {
      number: 3,
      title: "Define good",
      icon: "scorecard",
      what: "What good output looks like for your task, written as about five checks a colleague could tick without asking you. No invented facts is always the first.",
      leaveWith: "A scorecard for your task",
      practice: "Score one piece of your own recent work against the scorecard and note where it falls short.",
      materials: [M.defineGood, M.session2, M.scorecardTool],
    },
    {
      number: 4,
      title: "Write it down once",
      icon: "pencil",
      what: "What stays the same every time and what changes. A brief in six parts: context, task, inputs, output, checks and boundaries. Where the standing instructions live so the assistant reads them every time.",
      leaveWith: "Standing instructions for your task",
      practice: "Use your standing instructions on a real run this week and write down what you still had to correct.",
      materials: [M.writeOnce, M.whereRules, M.skillFile, M.fluency],
    },
    {
      number: 5,
      title: "Build and check",
      icon: "magnifier",
      what: "Build, test, check, refine, on your real task. Four safety checks on the actual file: should I use it, do I need all of it, can I trust the output, who decides. When it falls short, fix the instructions and leave the draft alone.",
      leaveWith: "A tested first version and a log of what you corrected",
      practice: "Run it twice more and add each correction to the instructions, with the reason.",
      materials: [M.evals, M.contentReady, M.session3],
    },
    {
      number: 6,
      title: "Share and hand over",
      icon: "signpost",
      what: "Turn what works into something your team can use, share it and schedule the jobs that repeat. Check it's ready to run without you.",
      leaveWith: "A shared project or skill and your hand-over list",
      practice: "Ask a colleague to use it and tell you where it tripped them up.",
      materials: [M.shareSchedule, M.teamFiles, M.handoverTool, M.claudeSchedules, M.skills],
    },
    {
      number: 7,
      title: "Wrap-up",
      icon: "chat",
      what: "How you used to do the task, how you do it now, what improved and what you still check yourself. Then the team's list of what to build next.",
      leaveWith: "Your before-and-after note and the team's use case register",
      practice: "For the next 30 days, send one piece of work a week for review.",
      materials: [M.toolkit],
    },
    {
      number: 8,
      title: "Builder: folders you own",
      icon: "plug",
      what: "Optional. Rules and files in folders you own, any model on the same folder including ones hosted in Europe, and connecting the tools you already use.",
      leaveWith: "A working folder for your task",
      practice: "Run your task from the folder with a second model and compare the results against your scorecard.",
      materials: [M.workspaces, M.specialistTools, M.mcp, M.claudeCodeInAction],
    },
    {
      number: 9,
      title: "Builder: from lab to live",
      icon: "robot",
      what: "Optional. A first job that runs on its own, checked against its scorecard, built in your team's lab and ready for IT to review before it goes to more teams.",
      leaveWith: "A first job that runs on its own and a lab-to-live checklist",
      practice: "Write down what IT would need to see before this goes live.",
      materials: [M.labToLive, M.subagents],
    },
  ],
};

const AI_FLUENT_TEAM: Programme = {
  key: "ai-fluent-team",
  name: "team course",
  modules: [
    {
      number: 1,
      title: "Rules first",
      icon: "rules",
      what: "What goes in, which tools and connections are allowed, what never leaves the building and what happens when the rule is broken. We set up your assistant safely while we write it.",
      leaveWith: "Your AI Use Charter",
      practice: "Pick one real task from your week that you'd like AI to help with, and bring it to session 2.",
      materials: [M.charterTool, M.claudePrivacy, M.startHere, M.limits],
    },
    {
      number: 2,
      title: "Define good",
      icon: "scorecard",
      what: "Pick the jobs that repeat. For each one, write down what good output looks like and how you'd score it. These are your evals: the standard every piece of AI work gets judged against.",
      leaveWith: "A KPI Scorecard per role",
      practice: "Score one piece of your own work against the scorecard and note where it falls short.",
      materials: [M.session2, M.toolkit, M.scorecardTool],
    },
    {
      number: 3,
      title: "Decide what to hand over",
      icon: "signpost",
      what: "Which jobs AI should do, which it shouldn't and what each one needs to run without you: the inputs, the rules, the check at the end.",
      leaveWith: "Your hand-over list",
      practice: "Run one more of your jobs through the hand-over check.",
      materials: [M.session3, M.handoverTool, M.claude101],
    },
    {
      number: 4,
      title: "Brief it once",
      icon: "pencil",
      what: "Turn each job on the list into standing instructions: the audience, the constraints, an example of good. Written once, read by the assistant every time, so nobody explains the same job twice.",
      leaveWith: "Standing briefs for your top three jobs",
      practice: "Use your standing brief on a real job this week and write down what you still had to correct.",
      materials: [M.fluency, M.skillFile, M.designSystem],
    },
    {
      number: 5,
      title: "Tools",
      icon: "plug",
      what: "Connect the assistant to your files and the apps you already use. Build the first small tools that do a job end to end, with you in control of what they can touch.",
      practice: "Use your first tool on a real job and keep a note of anything it got wrong.",
      materials: [M.cowork, M.mcp],
    },
    {
      number: 6,
      title: "Check it before it ships",
      icon: "magnifier",
      what: "Score the output against your KPIs. Where it falls short, fix the brief and leave the draft alone. Agree who signs off and what gets checked before anything leaves.",
      leaveWith: "Your Verification Protocol",
      practice: "Put one piece of AI work through the protocol before it goes out.",
      materials: [M.evals],
    },
    {
      number: 7,
      title: "Skills and automation",
      icon: "gear",
      what: "Package what works into skills the whole team can call, and schedule the jobs that should run without anyone asking.",
      practice: "Ask a colleague to use one of your skills and tell you where it tripped them up.",
      materials: [M.skills],
    },
    {
      number: 8,
      title: "Agents, and a clean handover",
      icon: "robot",
      what: "Your first agent: a job that runs on its own, on your data, checked against your scorecard. Then hand it over cleanly, so it is still changeable in a year.",
      practice: "For the next 30 days, send one piece of work a week for review.",
      materials: [M.subagents, M.claudeCodeInAction, M.labToLive],
    },
  ],
};

const BACKGROUND_ITALIA: Programme = {
  key: "background-italia",
  name: "Tutto Applied AI programme",
  modules: [
    {
      number: 1,
      title: "Rules first",
      icon: "rules",
      what: "What may go into the tools (client names, personal data, bank details, contracts), which connections are allowed (email, Google Drive or SharePoint) and what never leaves the office. We check the settings on each account, including switching off training on your data, and write it the way you'd brief a new hire.",
      leaveWith: "Your AI use policy, first draft",
      practice: "Pick one real task from your week and bring it to week 2. Until the policy is agreed, use a redacted or dummy version.",
      materials: [M.biWeek1, M.charterTool, M.claudePrivacy, M.startHere, M.limits, ...piVideosFor(1)],
    },
    {
      number: 2,
      title: "Define good",
      icon: "scorecard",
      what: "Pick the jobs that repeat, starting with the client reports that follow the same standard every time. For each one, write down what good looks like and how you'd score it: complete, correct data, no invented facts, no typos, sounds like you.",
      leaveWith: "A scorecard for each recurring job",
      practice: "Score one of your own recent reports against the scorecard and note where it falls short.",
      materials: [M.session2, M.toolkit, M.scorecardTool, ...piVideosFor(2)],
    },
    {
      number: 3,
      title: "Which tool, and what to hand over",
      icon: "signpost",
      what: "Claude, ChatGPT, Mistral or a model that runs on your own machine: which fits your policy and your clients, and which subscription makes sense for the team. Then which jobs AI should do, which it shouldn't and what each one needs.",
      leaveWith: "A tool and subscription recommendation, and your hand-over list",
      practice: "Run one more of your jobs through the hand-over check.",
      materials: [M.session3, M.handoverTool, M.claude101, ...piVideosFor(3)],
    },
    {
      number: 4,
      title: "Brief it once",
      icon: "pencil",
      what: "Teach it to write like you and stop sounding like Claude. We take samples of your own writing, have it describe your style and put that where it's read every time. Your report-review prompt becomes standing instructions for the whole team.",
      leaveWith: "Standing instructions for your 3 key jobs",
      practice: "Use the standing instructions on a real job this week and write down what you still had to correct.",
      materials: [M.biSession4, M.designSystem, M.workspaces, M.fluency, M.skillFile, ...piVideosFor(4)],
    },
    {
      number: 5,
      title: "Tools",
      icon: "plug",
      what: "Connect the assistant to your files within the rules from week 1. Replace copy and paste for the recurring client work with structured input from your own templates: report data, contract drafts with placeholders instead of real names, new landing pages from your existing structure.",
      leaveWith: "Your first small tools, set up on your own machines",
      practice: "Use your first tool on a real job and keep a note of anything it got wrong.",
      materials: [M.biSession5, M.biGithubSetup, M.biSharedSkills, M.biBrowser, M.biConnectors, M.biOnboarding, M.biClaudeAccounts, M.biSocialScreening, M.biMediaForAi, M.biMcp, M.mediaSearch, M.aiOnDemandCosts, M.biTeamFiles, M.biGithub, M.labToLive, M.biSpecialistTools, M.workspaces, M.cowork, M.mcp, ...piVideosFor(5)],
    },
    {
      number: 6,
      title: "Check it before it ships",
      icon: "magnifier",
      what: "How every AI draft gets checked before a client sees it: sources, figures, names and dates, anything it may have made up. Where the output falls short, fix the brief rather than the draft. Agree who signs off.",
      leaveWith: "Your checking routine and sign-off",
      practice: "Put one AI draft through the checking routine before it goes to a client.",
      materials: [M.evals, ...piVideosFor(6)],
    },
    {
      number: 7,
      title: "Skills and automation",
      icon: "gear",
      what: "Package what works into skills the whole team can call (translation, polishing, report review) and schedule the jobs that should run without anyone asking.",
      leaveWith: "Shared skills your team can use",
      practice: "Ask a colleague to use one of your skills and tell you where it tripped them up.",
      materials: [M.skills, ...piVideosFor(7)],
    },
    {
      number: 8,
      title: "Agents, and what comes next",
      icon: "robot",
      what: "Your first agent: one recurring job that runs on its own, on your data, checked against your scorecard. Then we go through the list of bigger jobs that came up along the way and agree which are worth building in January.",
      leaveWith: "A working agent and your list of next builds",
      practice: "For the next 30 days, send one piece of work a week for review.",
      materials: [M.subagents, M.claudeCodeInAction, ...piVideosFor(8)],
    },
  ],
};

const SOLO_FAST_TRACK: Programme = {
  key: "solo-fast-track",
  name: "one-to-one programme",
  // Built with the end in mind: the pieces of her own tools (figures in, UK tax
  // rules, a check, an alert) are the pieces of the app she wants to build for others.
  modules: [
    {
      number: 1,
      title: "Set up, and your first tools",
      icon: "rules",
      what: "We set up your UK-hosted machine so your financial data stays in the UK, get Claude working on it and move across the prompts you've built up in ChatGPT. We agree your own rules: what goes in, what stays out and where it all runs. Then we build your first tool: a watch on the stocks you follow that alerts you to big price moves and news.",
      leaveWith: "A working setup, your personal AI rules and a stock alert",
      practice: "Let the stock alert run for a fortnight and note every alert that was useless or missing.",
      materials: [M.charterToolMe, M.claudePrivacy, M.startHere, M.limits],
    },
    {
      number: 2,
      title: "Your tax year, and the business idea",
      icon: "pencil",
      what: "We build the tool that collects your figures as the year goes on, so the year-end return is mostly done when it arrives. The UK tax rules we write down for it become standing instructions your app will use too. Then we start on the business idea: who it's for, what it does for them and what a good answer looks like.",
      leaveWith: "A tax-year tool, your first skill file and a one-page brief for the app",
      practice: "Write down three people the app is for and the one question each of them would ask it.",
      materials: [M.session2, M.toolkit, M.skillFile, M.scorecardTool, M.fluency],
    },
    {
      number: 3,
      title: "Build the app with Claude Code",
      icon: "plug",
      what: "We build the first version of the app for others, one piece at a time, reusing what already works in your own tools. At each step we explain how and why, so you can carry on without us.",
      leaveWith: "A first working version of the app on your own machine",
      practice: "Add one small feature on your own and bring what went wrong.",
      materials: [M.claudeCode101, M.claudeCodeInAction, M.labToLive],
    },
    {
      number: 4,
      title: "Agents, and AI inside your app",
      icon: "robot",
      what: "Your first agent, checked against what we agreed a good answer looks like. Then how to call Claude from inside your own app. We look at where the FCA draws the line between guidance and advice, what that means for the app and what comes next.",
      leaveWith: "A working agent and a plan for the app",
      practice: "For the next 30 days, send one piece of work a week for review.",
      materials: [M.api, M.mcp, M.evals],
    },
  ],
};

const HSA_CONTENT_TEAM: Programme = {
  key: "hsa-content-team",
  name: "AI training programme",
  modules: [
    {
      number: 1,
      title: "Foundations and ground rules",
      icon: "rules",
      what: "How these tools work and where they go wrong. What you can and can't share: learner data, your IP, Council rules and your own policy. We set up Copilot with Claude inside your own account, so your content stays with you. As a first try, we summarise a section of Stock Receiving.",
      leaveWith: "A one-page AI use policy and a working setup",
      practice: "Summarise one more section of Stock Receiving on your own and note where the summary needed correcting.",
      materials: [M.charterTool, M.claudePrivacy, M.startHere, M.limits],
      afterNote: [
        "Thank you for your time in our first session.",
        "I know you're feeling overwhelmed at this point. That's completely normal. As you use the tools during the course you'll gain more confidence in the things we discussed today, and we keep coming back to the concepts, so don't feel you need to remember everything (or even anything) from today.",
        "Your first task is to install VS Code using the setup guide below. It takes about 30 minutes and the steps are all there with pictures.",
        "We've recommended a Claude Pro account for each of you for the first month, at least while you're learning. It helps with the work you need to do after that too. Christine and I are sorting out the accounts this week, so check with her before you sign up for anything.",
        "I'm offering 15-minute calls this week for anyone who needs help with the setup. Let Christine or me know when you have time and I'll fit around you.",
        "The other thing to start this week is your AI policy, with the charter tool below. It doesn't need to be finished, just started.",
        "Again, I know it's a lot. Nobody expects you to have it all after one session. Today was the start of upskilling and improving the way we work with AI, and that takes time.",
        "Daniel",
      ],
      afterLinks: [{ label: "VS Code setup guide", href: "/vscode-setup" }, M.charterTool],
    },
    {
      number: 2,
      title: "Getting your content ready",
      icon: "pencil",
      what: "Turning the Word guides into clean text the AI can work with, and tagging each part by module, unit, outcome, assessment criteria, credits and notional hours. We build the tagging scheme together on Stock Receiving.",
      leaveWith: "A tagging template and a tagged pilot module",
      practice: "Tag one more unit with the template and bring anything that didn't fit.",
      materials: [M.hsaSession2, M.session2, M.toolkit, M.claude101],
    },
    {
      number: 3,
      title: "Remapping the curriculum, part 1",
      icon: "signpost",
      what: "We load the old and new curriculum side by side and have the AI draft the crosswalk: old unit to new module, credits and hours moved, and what shifts between basic, post-basic and technician. Then we learn how to check every line of it against the source.",
      leaveWith: "A draft mapping document and a way to check it",
      practice: "Check 10 lines of the draft mapping against the source documents and mark any that are wrong.",
      materials: [M.scorecardTool],
    },
    {
      number: 4,
      title: "Your rules, written down",
      icon: "magnifier",
      what: "Show and tell on real work: a question mapping, the HSA format, a Moodle question bank and a year plan. Then where Claude looks for your rules: CLAUDE.md at each level, where the files live, voice and format files and a settings rule for web searches. How to check Claude's work and share your rules with the team.",
      leaveWith: "A CLAUDE.md for your work and the HSA format shared with the team",
      practice: "Write your CLAUDE.md, check one batch of Claude's work line by line and note what was wrong.",
      materials: [M.hsaSession4, M.scorecardTool, M.session2, M.evals, M.skillFile, M.workspaces],
    },
    {
      number: 5,
      title: "The Claude app: share it, schedule it",
      icon: "robot",
      what: "We step up from folders into the Claude app. Turn a risk register and a year plan into artifacts you can share, keep board work in a Project and set up a scheduled task that checks for new regulations every week.",
      leaveWith: "Two artifacts from your own work and one scheduled task",
      practice: "Run your scheduled task a few times by hand, check what it finds, then put it on a timetable.",
      materials: [M.hsaSession5, M.claudeSchedules, M.designSystem, M.handoverTool],
    },
    {
      number: 6,
      title: "Bring it to life",
      icon: "gear",
      what: "Short digital chunks for a blended lesson, on Stock Receiving. Storyboard and build a short animated clip, write a narration rules file from your own scripts so Claude can draft the next one, and decide what to do with a video you didn't make. Then where these fit in a lesson and what happens after the programme.",
      leaveWith: "An animated clip, a narration rules file and a plan for January",
      practice: "Narrate one more deck with your rules file and note every line you had to change.",
      materials: [M.hsaSession6, M.hsaBringToLife, M.hsaAiTutor, M.hsaMakeItOnce, M.hsaTeachSystems, M.hsaAiMarking, M.labToLive],
    },
  ],
};

/**
 * Julian Rozario's Solo Fast Track (ERI Recoveries), from our kick-off call on 7 December 2026:
 * a ChatGPT user new to Claude, mornings only. Session 3 was to be shared with Natalie, his
 * joint-venture partner, but 07:30 doesn't suit her, so after session 2 (17 December 2026) it
 * became his statements of service. Materials are client-free apart from his own handouts.
 */
const JULIAN_FAST_TRACK: Programme = {
  key: "julian-fast-track",
  name: "one-to-one programme",
  modules: [
    {
      number: 1,
      title: "Your AI, working in a folder",
      icon: "rules",
      what: "VS Code on your computer with ChatGPT's Codex extension, so the AI works on the files in a folder you've trusted, the same way Claude will. We installed Python so it can read PDFs, set how often it asks permission and switched off training on your chats. Then the habits: copy the exact path of a file, start a new chat for each job and save how you worked into the folder.",
      leaveWith: "VS Code working with Codex on a trusted folder, Python installed and training switched off",
      practice: "Sign up for Claude and sign in to its extension. Add a few files to your test folder, ask for one name across all of them and have it put what it finds in an Excel file.",
      materials: [M.eriSession1, M.vscodeSetup, M.eriBefore, M.claudePrivacy, M.charterToolMe, M.startHere, M.limits],
    },
    {
      number: 2,
      title: "Your ChatGPT history, turned into skills",
      icon: "pencil",
      what: "Claude set up in VS Code next to Codex, and its desktop app. Auto mode and plan mode, then Claude read your ChatGPT history and wrote down how you work as skills it reads by itself: step by step help, your voice, legal admin, contracts and prospecting. Where skills live, how to change them and why jobs with people's details in them wait until we've decided how to keep those details out.",
      leaveWith: "Claude working in your AI projects folder, with five skills built from how you already work",
      practice: "Try the prospecting skill on one firm, read your five skills and fix what's wrong. Decide how the personal details in your statements should be handled.",
      materials: [M.eriSession2, M.skillFile, M.writeOnce, M.defineGood, M.scorecardTool, M.folderBuilder, M.claudePrivacy, M.claude101, M.fluency],
    },
    {
      number: 3,
      title: "The Claude app, connected to your work",
      icon: "plug",
      what: "A tour of the Claude app: chat and code, projects, the library and plugins. We connected your Microsoft account and Slack, set what Claude may do without asking, and set up a task that ranks your new emails every weekday morning. Then Claude inside Excel with a log of everything it does, memory switched on and your first artifact.",
      leaveWith: "Email, calendar, Slack and Excel connected, a daily inbox triage and memory on",
      practice: "Tell the inbox triage what urgent means to you, ask your jobs spreadsheet what's open and unbilled, and fill in the grid of what Claude may see.",
      materials: [M.eriSession3, M.claudeSchedules, M.biConnectors, M.claudePrivacy, M.skillFile, M.limits],
    },
    {
      number: 4,
      title: "Pull it all together",
      icon: "question",
      what: "Your questions from the break and what got in the way. Then your work email, and your first statement skill, built from your own examples with the names kept out. Last, where to look when you've forgotten how, and what's next for you and the business.",
      leaveWith: "Answers to your questions, a first statement skill and a plan for what's next",
      practice: "For the next 30 days, use Claude for one job a week and email me anything that gets stuck.",
      materials: [M.claudeSchedules, M.toolkit, M.claudeCode101, M.skills, M.evals, M.limits],
    },
  ],
};

/**
 * Natalie McCullins's one-to-ones on the case system she built with Claude, from our call on
 * 15 December 2026. Securing it and MCP come first. Session 3 is the joint one with Julian
 * (his session 3). Dates for 2 and 4 are agreed as we go.
 */
const NATALIE_CASE_SYSTEM: Programme = {
  key: "natalie-case-system",
  name: "one-to-one programme",
  modules: [
    {
      number: 1,
      title: "Your case system, and what's next",
      icon: "rules",
      what: "You showed me the case system you built and what's stopping you rolling it out. We went through where everything lives, the two halves that each need a lock and a backup (the code and the case data), passkeys, keys, backups, retention and the pen test. Then MCP, so your analysts can work on it from Claude, and some boundaries so new ideas wait their turn.",
      leaveWith: "A handout with your system on one page, the security layers and the now, next, later and parked board",
      practice: "Install VS Code, run the map prompt in your case system's folder and send me the answers. Then tick off the Now column.",
      materials: [M.intercityCms, M.vscodeSetup, M.claudePrivacy],
    },
    {
      number: 2,
      title: "MCP, read-only first",
      icon: "plug",
      what: "We go through the map of your system together, then plan a read-only MCP server for you alone: three tools, every rule in the server's code, each call logged. You build it on an invented case and try it from Claude.",
      leaveWith: "A plan for your MCP server, and the first tool working on an invented case",
      practice: "Use the read-only tools on invented cases for a week and write down what you wished they could do.",
      materials: [M.mcpBlog, M.mcp, M.evals],
    },
    {
      number: 3,
      title: "Working with Julian",
      icon: "signpost",
      what: "A joint session with Julian on the work you share. He sees the case system from start to finish, so he can explain it to clients, and we agree how you keep an eye on each other's work.",
      leaveWith: "Julian able to explain the system, and a shared way of working",
      practice: "Walk Julian through one invented case on his own and note what he got stuck on.",
      materials: [M.teamFiles, M.workspaces, M.handoverTool],
    },
    {
      number: 4,
      title: "Ready for the first batch",
      icon: "gear",
      what: "The January list: a retention schedule, the DPIA, Claude's security review and the pen test. Then a test batch of invented cases to see how the system copes, and a plan for your analysts and the Claude Team plan.",
      leaveWith: "A go-live checklist for the first real batch",
      practice: "Run the test batch end to end and time each step.",
      materials: [M.labToLive, M.evals, M.handoverTool],
    },
  ],
};

/**
 * Finsbury Estate's month-end desk and AI programme, from the scope of work (3 December 2026,
 * quote QUO0013551): sessions 1 and 2 are the foundations, 3 to 8 build on the estate's own
 * system with the farm office, fuel and electricity first. Dates agreed on 14 December 2026.
 * No names, prices or member details here, as the repo is public. The demo and the test kit
 * use example data only, and so does the lab the sessions run on.
 */
const FINSBURY_MONTH_END: Programme = {
  key: "finsbury-month-end",
  name: "month-end programme",
  modules: [
    {
      number: 1,
      title: "Rules first",
      icon: "rules",
      what: "What may go into the AI and what never does. Members' names, bank details and invoices stay on the estate's own system unless your rules say otherwise. We write the charter together, set up each Claude account and switch off training on your chats.",
      leaveWith: "Finsbury's AI use charter, and every account set up safely",
      practice: "Take a phone photo of one slip of each kind that comes into the office at month-end: fuel, electricity, gas, firewood, garden and gate.",
      materials: [M.charterTool, M.claudePrivacy, M.startHere, M.limits],
    },
    {
      number: 2,
      title: "How AI works, and the month-end map",
      icon: "signpost",
      what: "What the AI does well and where it goes wrong, tried on your own slips. Then we follow every charge from the slip to the invoice in Pastel and write down what right looks like: every line priced from the price list, a photo behind every line and the totals agreeing.",
      leaveWith: "The month-end map and your checklist of what right looks like",
      practice: "Check last month's batch against the checklist and note where it would have failed.",
      materials: [M.defineGood, M.scorecardTool, M.claude101, M.limits],
    },
    {
      number: 3,
      title: "Fuel on the phone",
      icon: "plug",
      what: "The first charge on the new system, in the lab with example data. Scan the QR code on a vehicle, say who's using it, photograph the slip and, on a farm vehicle, the odometer too. The phone works with no signal and sends everything once it's back in range.",
      leaveWith: "Fuel captured on the phone and showing in the farm office",
      practice: "Do five fills in the lab with the test labels, one of them with the signal switched off.",
      materials: [M.finsburyDemo],
    },
    {
      number: 4,
      title: "Electricity and the checks",
      icon: "magnifier",
      what: "Meter photos read on the phone, then the checks that run before anything is issued: a reading lower than last month, a meter nobody scanned, a slip nobody allocated, a fill bigger than the tank and the same slip twice. Every line is priced from the price list, with the service fee worked out per line.",
      leaveWith: "Fuel and electricity priced and checked",
      practice: "Clear the checks on the example month and write down any that didn't make sense.",
      materials: [M.finsburyDemo, M.evals],
    },
    {
      number: 5,
      title: "Into Pastel",
      icon: "calculator",
      what: "The import file in the farm office's own layout, with litres and kWh on every line and Pastel's own codes, so stock moves the way it does today. We import it into a copy company first, and the control sheet shows whether the invoice total, the file total and the Pastel batch agree. Your auditor checks this test import before the first live month-end.",
      leaveWith: "A test import in the copy company with totals that agree",
      practice: "Run the test import again on your own and tick off the control sheet line by line.",
      materials: [M.finsburyTestKit, M.finsburyDemo],
    },
    {
      number: 6,
      title: "Build it yourself",
      icon: "pencil",
      what: "The system starts about 80% built and the rest is yours to add. You add gas or firewood by describing what you need in plain English, then try it in the lab copy before it goes anywhere near the live one.",
      leaveWith: "One charge you added yourself, tested in the lab",
      practice: "Add the next charge on your own and bring whatever went wrong to session 7.",
      materials: [M.writeOnce, M.skillFile, M.labToLive],
    },
    {
      number: 7,
      title: "Gate entries, and teaching the team",
      icon: "chat",
      what: "Gate check-ins on the phone, then how the farm office teaches the foreman, the gate and the garden staff. We write a one-page phone guide for each job together, so nobody has to remember how it works.",
      leaveWith: "A one-page phone guide for each job",
      practice: "Walk one person through their guide on the phone and change anything that tripped them up.",
      materials: [M.writeOnce, M.whereRules],
    },
    {
      number: 8,
      title: "Lab to live",
      icon: "gear",
      what: "Getting ready for the first live month-end, which runs alongside your usual one. Who signs off what, what happens when a total doesn't agree and who to call. Then the list of what to build next, like the driver log, fish feed and the leave register.",
      leaveWith: "A go-live checklist and the next things to build, in order",
      practice: "Run February's month-end on both systems and compare the totals before anything goes into Pastel.",
      materials: [M.labToLive, M.claudeSchedules, M.evals],
    },
  ],
};

/**
 * Malume (Damian, Malcolm and Sam), after our opening call on 22 December 2026. They teach
 * themselves from the portal first, so the whole team path is open before they buy anything:
 * what they buy is the live sessions, not this content. Their own handout (/malume, cohort
 * sign-in only) and the setup guides sit in session 1.
 */
const MALUME: Programme = {
  key: "malume",
  name: "Malume programme",
  modules: TEAM_PATH.modules.map((m) =>
    m.number === 1 ? { ...m, materials: [M.malume, M.opsManager, ...m.materials, M.vscodeSetup, M.folderBuilder] } : m),
};

export const PROGRAMMES: Record<string, Programme> = {
  [MALUME.key]: MALUME,
  [AI_FLUENT_TEAM.key]: AI_FLUENT_TEAM,
  [BACKGROUND_ITALIA.key]: BACKGROUND_ITALIA,
  [SOLO_FAST_TRACK.key]: SOLO_FAST_TRACK,
  [JULIAN_FAST_TRACK.key]: JULIAN_FAST_TRACK,
  [NATALIE_CASE_SYSTEM.key]: NATALIE_CASE_SYSTEM,
  [HSA_CONTENT_TEAM.key]: HSA_CONTENT_TEAM,
  [TEAM_PATH.key]: TEAM_PATH,
  [FINSBURY_MONTH_END.key]: FINSBURY_MONTH_END,
};

export function getProgramme(key: string): Programme | undefined {
  return PROGRAMMES[key];
}
