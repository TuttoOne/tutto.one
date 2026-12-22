/**
 * The Library view on /learn: every handout, guide, tool and course a student
 * has been given, in one searchable list.
 *
 * Which items a student sees comes from their programme (the materials in
 * shared/learn-programmes.ts, plus EVERYONE below). This file only says what
 * each item is: its kind, its topic and one line about it. The searchable text
 * comes from server/learn-index.json, built by scripts/build-learn-index.mjs.
 */
import { PI_VIDEOS, piVideoHref } from "./pi-videos";

export type LibraryKind = "Handout" | "Guide" | "Tool" | "Course" | "Video";

export type LibraryTopic = { id: string; name: string; blurb: string };

export const LIBRARY_TOPICS: LibraryTopic[] = [
  { id: "rules", name: "Rules and privacy", blurb: "What can go into an AI tool, which accounts and who checks." },
  { id: "setup", name: "Getting set up", blurb: "Accounts, VS Code and the basics of working with Claude." },
  { id: "brief", name: "Writing it down once", blurb: "Instructions, scorecards and your house style, so you don't explain a job twice." },
  { id: "check", name: "Checking the work", blurb: "What good looks like and how a draft gets checked before anyone sees it." },
  { id: "tools", name: "Tools for the job", blurb: "Which AI for which task, connectors and automation." },
  { id: "team", name: "Working as a team", blurb: "Shared files, linked folders and GitHub." },
];

export type LibraryInfo = { kind: LibraryKind; topic: string; summary: string };

const VIDEO_INFO: Record<string, LibraryInfo> = Object.fromEntries(
  PI_VIDEOS.map((v) => [piVideoHref(v.slug), { kind: "Video" as const, topic: v.topic, summary: v.summary }]),
);

/** Keyed by href without its query string. */
export const LIBRARY_INFO: Record<string, LibraryInfo> = {
  ...VIDEO_INFO,
  "/courses/00-praxis-start-here.html": { kind: "Course", topic: "setup", summary: "How the programme works and how to talk to an AI like a colleague." },
  "/courses/10-praxis-ai-capabilities-and-limitations.html": { kind: "Course", topic: "check", summary: "Where AI is reliable, where it breaks and how to tell which you're looking at." },
  "/courses/01-praxis-claude-101.html": { kind: "Course", topic: "setup", summary: "What Claude is, the apps it comes in and how to work with it day to day." },
  "/courses/02-praxis-claude-code-101.html": { kind: "Course", topic: "setup", summary: "Claude working in your folders: reading, writing and running things for you." },
  "/courses/03-praxis-introduction-to-claude-cowork.html": { kind: "Course", topic: "tools", summary: "Handing whole tasks to Claude on your desktop, with your files." },
  "/courses/04-praxis-claude-code-in-action.html": { kind: "Course", topic: "tools", summary: "Claude Code on real jobs, from the brief to the finished files." },
  "/courses/05-praxis-ai-fluency-framework-foundations.html": { kind: "Course", topic: "brief", summary: "Delegating well, describing the job and checking what comes back." },
  "/courses/06-praxis-claude-with-the-anthropic-api.html": { kind: "Course", topic: "tools", summary: "Building your own tools on top of Claude." },
  "/courses/07-praxis-introduction-to-model-context-protocol.html": { kind: "Course", topic: "tools", summary: "How connectors work, so Claude can reach your apps and data." },
  "/courses/08-praxis-introduction-to-agent-skills.html": { kind: "Course", topic: "tools", summary: "Packaging what works into skills the whole team can call." },
  "/courses/09-praxis-introduction-to-subagents.html": { kind: "Course", topic: "tools", summary: "Handing a big job to a helper agent with its own instructions." },
  "/skill-file": { kind: "Guide", topic: "brief", summary: "How to write a standing brief Claude reads every time it does that job." },
  "/evals": { kind: "Guide", topic: "check", summary: "Scoring AI output against your scorecard before anything leaves." },
  "/ai-charter": { kind: "Tool", topic: "rules", summary: "Writes your AI charter from your answers. Your answers stay in your browser." },
  "/agent-scorecard": { kind: "Tool", topic: "check", summary: "Builds a scorecard for one recurring job: the checks every draft has to pass." },
  "/handover-list": { kind: "Tool", topic: "brief", summary: "For one task: what AI does, what it shouldn't do and what it needs to run without you." },
  "/use-case-card": { kind: "Tool", topic: "brief", summary: "Turns one real task into a card we can work on: what starts it, what goes in, what comes out." },
  "/vscode-setup": { kind: "Guide", topic: "setup", summary: "From a fresh install to a first task with Claude and Mistral, with a screenshot for every step." },
  "/session-2": { kind: "Handout", topic: "check", summary: "Writing down what good output is for each recurring job, so it can be scored." },
  "/toolkit": { kind: "Guide", topic: "tools", summary: "Extensions, tools and libraries that make Claude more useful, and when to use each." },
  "/session-3": { kind: "Handout", topic: "tools", summary: "Choosing your tool, and deciding which jobs AI should take." },
  "/hsa-session-2": { kind: "Handout", topic: "brief", summary: "Getting your content ready for Claude: what to convert, and how." },
  "/hsa-session-4": { kind: "Handout", topic: "brief", summary: "Where Claude looks for your rules, and how to write them once." },
  "/hsa-session-5": { kind: "Handout", topic: "tools", summary: "Sharing your work as artifacts, and scheduling the jobs that repeat." },
  "/hsa-session-6": { kind: "Handout", topic: "tools", summary: "What the team made, where each session 6 handout fits and the narration rules file." },
  "/hsa-bring-to-life": { kind: "Handout", topic: "tools", summary: "From a section of the learner guide to a clip: storyboard, tools, voices, video style and copyright." },
  "/hsa-ai-tutor": { kind: "Handout", topic: "check", summary: "Hint ladders that lead a learner to the answer, written once for every learner." },
  "/hsa-make-it-once": { kind: "Handout", topic: "brief", summary: "Keep the recipe, run heavy jobs on your computer, and what AI costs once learners use it." },
  "/hsa-teach-claude-your-systems": { kind: "Handout", topic: "tools", summary: "Real Moodle files as templates, Claude in your browser and what to ask IT." },
  "/hsa-ai-marking": { kind: "Handout", topic: "check", summary: "Claude as first marker on portfolios, moderation that comes down with evidence, and the case for the Council." },
  "/bi-session-4": { kind: "Handout", topic: "brief", summary: "One folder per job, CLAUDE.md, scorecards and turning PDFs into text." },
  "/bi-specialist-tools": { kind: "Handout", topic: "tools", summary: "Picture searches, finding where a photo was taken, faces, scans and the office machine." },
  "/bi-team-files": { kind: "Handout", topic: "team", summary: "One team library for instructions and scorecards, and pointing to it from each case." },
  "/bi-github": { kind: "Handout", topic: "team", summary: "Why we start with one team repository, when a tool gets its own and how to set up your account." },
  "/bi-session-5": { kind: "Handout", topic: "tools", summary: "What session 5 covered, corrections to what was said and what to do before January." },
  "/bi-github-setup": { kind: "Handout", topic: "team", summary: "The organisation, an account each, the repository and how a skill update reaches everyone." },
  "/bi-shared-skills": { kind: "Handout", topic: "brief", summary: "One skill per report type on a shared trunk, and a skill that proposes its own corrections." },
  "/bi-browser": { kind: "Handout", topic: "tools", summary: "Claude in Chrome in its own profile, approving each step and a case record of every capture." },
  "/bi-connectors": { kind: "Handout", topic: "rules", summary: "Which connectors to use, making them ask first, and a mailbox of Claude's own." },
  "/bi-onboarding": { kind: "Guide", topic: "setup", summary: "The first 30 minutes for new staff and freelancers, and a glossary of the words you'll hear." },
  "/six-questions": { kind: "Handout", topic: "check", summary: "Six questions to ask when an agent does the work, each with examples, a diagram and a prompt to copy." },
  "/eri-session-1": { kind: "Handout", topic: "setup", summary: "VS Code with ChatGPT or Claude on a folder of yours: trust, Python, permissions, exact paths and a new chat for each job." },
  "/eri-session-2": { kind: "Handout", topic: "setup", summary: "Claude in VS Code, auto and plan mode, your ChatGPT history turned into skills, where skills live and keeping personal details out." },
  "/eri-session-3": { kind: "Handout", topic: "setup", summary: "The Claude app: projects, library and plugins, connectors and their permissions, a scheduled inbox triage, Claude in Excel, memory, artifacts and deciding what Claude may see." },
  "/intercity-cms": { kind: "Handout", topic: "rules", summary: "Your case system on one page, the security layers, MCP for your analysts and what to do now, next and later." },
  "/malume": { kind: "Handout", topic: "tools", summary: "Malume as a managed agency, what goes to AI and what stays human, building the ops manager one role at a time, and the course." },
  "/blog/build-the-ops-manager-one-role-at-a-time": { kind: "Handout", topic: "brief", summary: "Break the ops manager into the jobs it does, build and test each one, then add a coordinator over the top." },
  "/blog/mcp-how-claude-reaches-your-systems": { kind: "Handout", topic: "tools", summary: "What an MCP server is, when you need one and how to build a safe one." },
  "/eri-before-session-1": { kind: "Handout", topic: "setup", summary: "Export your ChatGPT history, copy what it remembers and keep it all in one folder on your computer." },
  "/bi-claude-accounts": { kind: "Handout", topic: "setup", summary: "Shared login, an account each or a Team plan, and extra usage for busy weeks." },
  "/bi-social-screening": { kind: "Handout", topic: "tools", summary: "Social media screening as a pipeline: capture, store, search, check, report and delete." },
  "/bi-media-for-ai": { kind: "Handout", topic: "tools", summary: "Picture formats, cutting video into clips, transcripts with Voxtral and keeping originals." },
  "/bi-mcp": { kind: "Handout", topic: "tools", summary: "What an MCP server is, when you need one, the mcp-builder skill and environment variables." },
  "/media-search": { kind: "Handout", topic: "tools", summary: "Searching photos and video by describing them, with Mistral's open media model." },
  "/ai-on-demand-costs": { kind: "Handout", topic: "tools", summary: "What an on-demand graphics card and a small server cost to run, line by line." },
  "/lab-to-live": { kind: "Handout", topic: "team", summary: "Building tools without touching live systems: the team lab, the check before going live and who signs it off." },
  "/design-system": { kind: "Guide", topic: "brief", summary: "Set up your brand in Claude so what it makes looks like yours." },
  "/workspaces": { kind: "Guide", topic: "team", summary: "Link a shared folder into each project instead of copying it." },
  "/claude-privacy": { kind: "Guide", topic: "rules", summary: "Where the training switch is in each Claude app, and what it does and doesn't cover." },
  "/claude-schedules": { kind: "Guide", topic: "tools", summary: "Let Claude run the weekly jobs on a timetable, and check what it did." },
  "/folder-builder": { kind: "Tool", topic: "brief", summary: "Six questions build a rules folder for any AI." },
  "/blog/define-good-before-you-hand-it-over": { kind: "Handout", topic: "check", summary: "Writing down what good output is for a job, so it can be scored." },
  "/blog/write-it-down-once": { kind: "Handout", topic: "brief", summary: "One folder per job, standing instructions and scorecards, so it's right every time." },
  "/blog/where-claude-looks-for-your-rules": { kind: "Handout", topic: "brief", summary: "Where Claude looks for your rules, and how to write them once at the right level." },
  "/blog/getting-your-content-ready-for-ai": { kind: "Handout", topic: "brief", summary: "Turning documents into clean, tagged text AI can work with." },
  "/blog/share-it-schedule-it": { kind: "Handout", topic: "tools", summary: "Sharing your work as artifacts, and scheduling the jobs that repeat." },
  "/blog/one-set-of-files-the-whole-team-uses": { kind: "Handout", topic: "team", summary: "One team library for instructions and scorecards, pointed to from each job." },
  "/blog/which-ai-for-which-specialist-job": { kind: "Handout", topic: "tools", summary: "Picture searches, scans, location and other specialist jobs, and which tool fits." },
  "https://claude.ai/artifact/S7dHFnALQxEY3GWG8SmWC3": { kind: "Handout", topic: "rules", summary: "The 10 questions your AI rules answer, the 8 steps and how to finish the charter." },
  "https://claude.ai/artifact/SbWZM5kMFWJipnryceLVZw": { kind: "Tool", topic: "tools", summary: "The month-end desk on example data: the phone, the farm office, the checks and the Pastel file." },
  "https://claude.ai/artifact/R4bRuQ2TVQMDRo3yPgh3Ra": { kind: "Guide", topic: "check", summary: "Importing a test month into a Pastel copy company and checking the totals." },
};

/** On every student's dashboard whatever the programme, so in every Library. Listed under session 1. */
export const EVERYONE: { label: string; href: string }[] = [
  { label: "VS Code with Claude and Mistral", href: "/vscode-setup" },
  { label: "Use case card", href: "/use-case-card" },
  { label: "Six questions to ask when agents do the work", href: "/six-questions" },
];

export function hrefKey(href: string): string {
  return href.split(/[?#]/)[0].replace(/\/$/, "") || href;
}

export function libraryInfo(href: string): LibraryInfo {
  return LIBRARY_INFO[hrefKey(href)] ?? { kind: "Guide", topic: "tools", summary: "" };
}

/** What /api/learn/library sends. */
export type LibraryItem = {
  label: string;
  href: string;
  claude?: string;
  kind: LibraryKind;
  topic: string;
  summary: string;
  /** The first session it belongs to. */
  session: number;
  /** True for sessions that haven't happened yet: there to read ahead. */
  upcoming: boolean;
  sections: { h: string; id: string; t: string }[];
};
