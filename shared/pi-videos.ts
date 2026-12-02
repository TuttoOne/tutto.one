/**
 * The video course for private investigators: one narrated deck per handout,
 * in Daniel's voice. Each video has a page at /pi-videos/<slug> (a player and
 * the transcript), written by scripts/sync-pi-videos.mjs from the deck folders
 * in ~/video-studio, which also copies the video in.
 *
 * Students see them in /learn as materials of the Background Italia programme,
 * each under the session whose topic it covers (`module`), and in the Library
 * as kind "Video".
 */

import { AVAILABLE } from "./pi-videos-available";

export type PiVideo = {
  slug: string;
  title: string;
  summary: string;
  /** Session number in the background-italia programme it sits under. */
  module: number;
  /** Library topic id (shared/learn-library.ts LIBRARY_TOPICS). */
  topic: "rules" | "setup" | "brief" | "check" | "tools" | "team";
};

/** In course order. */
export const PI_VIDEOS: PiVideo[] = [
  { slug: "first-30-minutes", title: "Your first 30 minutes", module: 1, topic: "setup", summary: "What a new investigator sets up on day one, and the words you'll hear." },
  { slug: "claude-accounts", title: "Claude accounts for a team", module: 1, topic: "setup", summary: "Shared login, an account each or a Team plan, and what each means for case data." },
  { slug: "lab-to-live", title: "From lab to live", module: 6, topic: "team", summary: "Trying AI tools without putting a case at risk: my lab, team lab, the check and live." },
  { slug: "define-good", title: "Define good first", module: 2, topic: "check", summary: "Write down what a good report looks like before you hand the job to AI." },
  { slug: "which-ai", title: "Which AI for which specialist job", module: 3, topic: "tools", summary: "Picking the right tool for each investigation task, and where it runs." },
  { slug: "content-ready", title: "Get your material ready for AI", module: 4, topic: "brief", summary: "Turning the firm's templates, formats and procedures into material AI can use." },
  { slug: "write-it-once", title: "Write it down once", module: 4, topic: "brief", summary: "One folder per case, house rules in CLAUDE.md and a scorecard from your corrections." },
  { slug: "where-rules-live", title: "Where Claude looks for your rules", module: 4, topic: "brief", summary: "The three levels of rules, keeping CLAUDE.md short and what settings decide." },
  { slug: "share-schedule", title: "Share it, schedule it", module: 5, topic: "tools", summary: "Artifacts, projects and scheduled tasks in the Claude app, for a firm." },
  { slug: "browser", title: "Claude in your browser, safely", module: 5, topic: "tools", summary: "Open-source research in the browser, approving each step and keeping a record." },
  { slug: "connectors", title: "Connectors, and a mailbox for Claude", module: 5, topic: "rules", summary: "Which connectors to switch on, making them ask first, and a mailbox of Claude's own." },
  { slug: "mcp", title: "MCP: how Claude reaches your systems", module: 5, topic: "tools", summary: "What an MCP server is and when an investigation firm needs one." },
  { slug: "media-for-ai", title: "Images, audio and video for AI", module: 5, topic: "tools", summary: "Formats, clips, transcripts and keeping the originals untouched." },
  { slug: "media-search", title: "Search a case by describing it", module: 5, topic: "tools", summary: "Finding a moment in photos and footage from a sentence or one photo." },
  { slug: "social-screening", title: "From profiles to a searchable archive", module: 5, topic: "tools", summary: "Social media screening as a pipeline: capture, store, search, check, report and delete." },
  { slug: "shared-skills", title: "Skills the whole team shares", module: 7, topic: "brief", summary: "One skill per report type, shared by the team and improved from corrections." },
  { slug: "team-files", title: "One set of files the whole team uses", module: 7, topic: "team", summary: "One team library of instructions and scorecards, pointed to from every case." },
  { slug: "github-repos", title: "One GitHub repository or several?", module: 7, topic: "team", summary: "Tools and rules in GitHub, never case files, and when a tool gets its own." },
  { slug: "github-setup", title: "GitHub for the team, step by step", module: 7, topic: "team", summary: "The organisation, an account each and how an update reaches everyone." },
];

/** Slugs whose video and page are in client/public/pi-videos/ (written by the sync script). */
export const PI_VIDEOS_AVAILABLE: string[] = AVAILABLE;

export const piVideoHref = (slug: string) => `/pi-videos/${slug}`;
