// ─────────────────────────────────────────────────────────────────────────────
// Praxis handouts, rewritten as blog posts (17 Nov 2026).
//
// Each one starts life as a handout for a client cohort on /learn. The blog
// version keeps the teaching and takes out everything about the client: names,
// their cases and files, session dates and places. Before adding another,
// grep the content for client names, people's names and dates.
//
// Spread into BLOG_SEED_DATA in seed-blog.ts, so the same backtick rule applies:
// a literal backtick inside `content` must be written as \` .
// ─────────────────────────────────────────────────────────────────────────────

const HANDOUT_DATE = "Nov 17, 2026";

export const HANDOUT_POSTS = [
  {
    // From /lab-to-live, which is written for any team and has no client detail.
    slug: "from-lab-to-live",
    title: "From your lab to something customers use",
    excerpt: "Teams can build their own tools now. The question we hear in every company is how to do that without breaking the systems everyone already relies on. Build in one place and use in another, with someone who checks each tool before it moves across.",
    date: HANDOUT_DATE,
    readTime: "5 min read",
    introCard: null as string | null,
    published: true,
    content: `Your team can build its own tools now. The worry we hear in every company is how to do that without breaking the systems everyone already relies on. The answer is to build in one place and use in another, with someone who checks each tool before it moves across.

## The four places a tool lives

Two places to build and try things, then one check and the live system. A tool only ever moves left to right.

[VISUAL:four-places]

## The words we use, and IT's words

Engineers say development and production. Most of the people building tools now aren't engineers, so we use plain names. We call the first two a lab, the way R&D teams and the AI labs do: a place to experiment. Keep this list for when you talk to IT or a supplier.

- **My lab** is what IT calls local development: folders on your computer where you try things with Claude.
- **Team lab** is a development or staging server: a shared copy the whole team can open, use and test, inside the company.
- **The check** is review, QA or release approval: someone who didn't build the tool looks at it and signs it off.
- **Live** is production: the version customers and colleagues rely on every day, with real information in it.

## What happens in each place

The further right, the more people depend on it, so the more care it gets.

- **In your lab** you use samples and the documents you're allowed to use. If it breaks you start again and nobody notices. The work is a folder on your computer and you look after it.
- **In the team lab** real documents can be used, and they stay inside the organisation. Nothing is public. If it breaks the team waits while it's fixed. The work is kept in a GitHub repository in your organisation's account, and each tool has one named owner.
- **Live** has real customers, real workflows and real information. If it breaks, customers notice. It runs the signed-off version from that same repository, and your IT team looks after it, or we do until you have someone.

## Where the team lab runs

As soon as a tool is for more than one person, it needs somewhere shared to run. There are two ways to do it, and the code lives in your GitHub organisation either way.

### A private server online

A server rented in Europe, only reachable with your team's logins, paid monthly. It works from home, other offices and on the road, and there's nothing to buy. Your documents sit with a hosting company, so it goes in your data records.

### A machine in the office

A box such as an NVIDIA DGX Spark or a Mac Studio, on your own network. It can run AI models itself and it's bought once. Sensitive documents never leave the building and the whole team shares one machine. You have hardware to buy and a cupboard to lock.

## The check before anything goes live

Five questions. A tool goes live when all five have a yes and someone has signed for it.

1. **Data.** What does it read, where does that go and who can see it? Does it match your AI charter?
2. **Security.** Logins for each person, no passwords or keys inside the code, and only the right people can change it.
3. **Connections.** If it touches an older system (accounts, stock, the CRM), it has been tested on a copy first and it reads before it ever writes.
4. **It does the job.** It passes its scorecard on real examples, checked by the people who'll use it.
5. **An owner and a way back.** One named person looks after it, and if something goes wrong we can switch back to the last good version in minutes.

## Who signs it off

If you have an IT team, they sign. We prepare the sign-off pack with your team (what the tool does, the five answers, the test results) so IT can review it quickly and say yes or ask for changes.

If you don't, I take responsibility for the sign-off. When a tool needs more than I can check, I bring in a specialist in security or data protection, or someone who knows your older systems inside out.

The person who signs is never someone who built the tool. They come to it fresh from outside the team and check what it does with real information before your customers see it.

## Step by step, from idea to live

Step 1 is what we do in the Praxis programme. Steps 2 to 6 are where you might want a hand.

[VISUAL:road-to-live]

## Why it's worth setting up

Building on laptops is where every team starts, and it works for one person. The moment a tool is shared without a team lab, it runs on one laptop and stops when that person is away. Copies get emailed round and nobody knows which one is right. A quick fix goes straight to the people using it, and IT finds out last and says no.

With a team lab and a check, everyone uses the same version from wherever they work. Every change has a name, a reason and a way back. Testing happens where customers can't see it, and IT gets a pack they can say yes to.

We set up the team lab with you, run the check and the move to live for each tool, find specialists when you need them and look after it monthly if you want. The first step is to pick the one tool your team most wants to share. We look at it together for an hour, and I come back with a quote for the team lab and its first sign-off. [Get in touch](/contact).`,
  },
  {
    // From /session-2. The firm in it, Fenwick & Rowe, is made up.
    slug: "define-good-before-you-hand-it-over",
    title: "Define good before you hand a job to AI",
    excerpt: "Before you hand a job to AI, you need to know what a good result looks like. Point Claude at the right file, write your brand down once, check a PDF, a workbook and a Word letter the way you'd check a new colleague's work, then turn what you checked into a scorecard.",
    date: HANDOUT_DATE,
    readTime: "6 min read",
    introCard: null as string | null,
    published: true,
    content: `Before you hand a job to AI, you need to know what a good result looks like. In session 2 of the Praxis programme we watch Claude make real files in VS Code (a PDF, a spreadsheet, a Word letter and a chart) and check each one the way you'd check a new colleague's work. You leave with a brand file Claude reads every time, and a scorecard for one job that repeats.

The working example is Fenwick & Rowe, a made-up advisory firm.

## Point Claude at the file

"Summarise the Q3 accounts" makes Claude guess which file you mean. Name the file and it reads that one, and it can tell you which page each number came from. In VS Code there are three ways to do it:

- **Type @ and the file name.** Start typing @q3 in the Claude box and pick the file from the list. It works for folders too: @sources/
- **Send the open file.** With a file open, press Option K on a Mac or Alt K on Windows. Select some lines first and it sends just those.
- **Copy the path.** Right-click any file, choose Copy Relative Path and paste it into your message.

Then give the folder a rules file, \`CLAUDE.md\`. Claude reads it at the start of every conversation in that folder, so the rules apply to every job without you typing them again. Fenwick & Rowe's says:

> Before you make any document, read brand/BRAND.md and follow it.
> Every number says the file and page it came from.
> Can't find it? Write [NOT IN SOURCE]. Not sure? Write [CHECK].
> Save finished files in output/. Never write over a file in sources/.
> Write like our past letters in brand/examples.

## Your brand, written down once

A design system sounds grand. For us it's one file, brand/BRAND.md, that says what your documents look like and how you write: colours as hex codes, fonts, where the logo goes, page layout, how charts look and your voice. Claude builds it from documents you already have, and every PDF, sheet and chart after that comes out in your colours.

> Look at the documents in @brand/examples/ and write brand/BRAND.md: our colours as hex codes, fonts, where the logo goes, page layout, how charts should look and how we write. Ask me about anything you can't tell from the files.

## Three files, and what good looks like

Claude can read and make PDFs, Excel workbooks and Word documents. A file that opens isn't the same as a file you'd send, so here's what we check before it goes anywhere.

### Read a PDF, make a PDF

> Read @sources/q3-accounts.pdf. Give me revenue, margin and cash, each with its page number. Then make a one-page summary following @brand/BRAND.md.

Good looks like: every number has a page and the page says that number, anything missing says [NOT IN SOURCE], and it fits on one page in your colours. Watch for numbers rounded differently from the accounts, and text cut off at the bottom.

### Build a workbook

> Turn @sources/q3-transactions.csv into a workbook: a tab per month, a summary tab with formulas, headers in our brand green.

Good looks like: click a total and you see a formula like =SUM, the total matches the accounts and a Notes tab says where the data came from. Watch for totals typed in as plain numbers, and #REF! or #VALUE! anywhere.

### Draft in your template

> Draft the Q3 client letter in @templates/client-letter.docx using the summary. Keep our styles. Put anything you're unsure of in a comment.

Good looks like: headings use the template's styles, it reads like your past letters and doubts sit in comments, out of the text. Watch for "I hope this finds you well" and bold or font sizes typed in by hand.

To make Excel and Word files, Claude writes a short script and asks to run it. Read what it says it will do, then say yes. Open every file before you trust it.

## The same chart, twice

Same data, same request, one with the brand file and a clear brief. The first try, "make a chart of the report hours", came back titled "Chart 1", in six colours, with an axis starting at 2 that made one bar look 24 times shorter than another when the real gap was about 3 times.

[VISUAL:same-chart-twice]

The second follows five rules:

- The title says what happened: "Report time down from 6.5 to 2.2 hours".
- Colours mean something: grey for before, green for after.
- Values sit on the bars, so nobody reads numbers off an axis.
- The axis starts at zero.
- A source line says where it's from, so anyone can check it.

> Make a bar chart of report hours by month from @output/run-log.xlsx. Follow @brand/BRAND.md. Title it with what the data shows, put the value on each bar, start the axis at zero and add a source line underneath. Save it as a PNG in output/.

## From examples to a scorecard

Everything we checked becomes a scorecard: the standard every piece of AI work on that job gets judged against. Each check is something a colleague could tick without asking you. Here's the one for Fenwick & Rowe's monthly client summary:

[VISUAL:scorecard]

"No invented facts" is always check number one.

> I do this job every [week / month]: [describe it]. Here's a good example I made: @[file]. Help me write 5 checks for a good result. Each check needs a way to test it and a clear pass. "No invented facts" is check 1.

Build your own with the [agent scorecard tool](/agent-scorecard), and use redacted or dummy files until your AI policy is agreed.`,
  },
  {
    // From /hsa-session-2, with the client, its course and its people taken out.
    slug: "getting-your-content-ready-for-ai",
    title: "Getting your training content ready for AI",
    excerpt: "Before AI can help you remap a course or match old material to a new curriculum, it needs to know what each part of a guide is. Three steps: from the guide as it is, to clean text, to tagged parts you can check.",
    date: HANDOUT_DATE,
    readTime: "3 min read",
    introCard: null as string | null,
    published: true,
    content: `Training teams keep asking the same thing: can AI help us move our old material onto a new curriculum? It can, but before it helps with the remap it needs to know what each part of a guide is. We do this with every content team we train, and it starts with the guides you already have.

## Three steps

[VISUAL:three-steps]

The guide as it is means the resource guide, learner guide and memo in Word. For the clean text, tables become plain lists and page furniture comes out. Each tagged part carries a label saying where it sits in the qualification, what it teaches and how much it's worth.

Once every part is tagged, the AI can match old units to new modules and you can check each match.

## The six tags

Two say where a part sits, two say what it teaches and two say what it's worth.

- **module:** the old and new code.
- **unit:** the topic or unit inside the module.
- **outcome:** what the learner can do after it, in the curriculum's words.
- **assessment:** the criteria it's assessed against, and how (multiple choice, activity, workplace).
- **credits:** from the curriculum document.
- **hours:** notional hours, usually 10 per credit.

Agree the final list as a team. If something in your guides doesn't fit a tag, write it down, because that's what you need to talk about.

## What a tagged part looks like

One label per part, then the guide's own words underneath, exactly as they are. A tag that isn't in the guide says MISSING. That's a good sign: it means the AI didn't guess. Every part also carries its source, the guide and the pages it came from, so anyone can go back and check.

[VISUAL:tagged-part]

## Three prompts, in order

Swap [X] for the section you're on.

> Summarise section [X] of the resource guide in about 150 words. After each point, quote the sentence from the guide it comes from.

> Split this guide into its units. Give each part these tags: module, unit, outcome, assessment, credits, hours, source page. Use only what is in the guide and the curriculum. If a tag isn't there, write MISSING.

> For every tag you filled in, show me the exact sentence in the guide or curriculum it came from, with the page number. Mark any tag you can't back up.

## Before you trust it

- Open the page it quotes and read the line yourself.
- Check credits and hours against the curriculum, every time.
- Keep learner names, ID numbers and marks out of it.
- Mark anything the AI drafted as AI-assisted. You stay responsible for it.

The next step is the remap itself: load the old and new curriculum and have the AI draft the crosswalk from your tagged parts, with every match pointing back to its source. If your team has a remap coming, [get in touch](/contact).`,
  },
  {
    // From /bi-session-4 (the folder, voice, scorecard and PDF parts), client cases taken out.
    slug: "write-it-down-once",
    title: "Write it down once, so it's right every time",
    excerpt: "The result is as good as what you put in the folder and what you write down once. One folder per job, a CLAUDE.md with your voice, scorecards from simple to measured, and PDFs turned into text before Claude works on them.",
    date: HANDOUT_DATE,
    readTime: "6 min read",
    introCard: null as string | null,
    published: true,
    content: `In every team we train, the first tools people build show the same thing. The result is as good as what you put in the folder and what you write down once.

A sample report does most of the work. Put all the documents for a job in one folder, add one past report as the example and ask Claude to copy the format and write in your style, and the first draft usually gets the style and the layout right. Then two things go wrong. Asking it to "check your work" still leaves small mistakes, because a general check isn't enough: the checks need writing down one by one. And when you ask it to add something, it often writes far more than you need. Both are fixed by writing things down.

## One folder per job

The case folder changes every time. The starting context and your design system stay in one place and get linked in, so you only keep one copy of each.

[VISUAL:one-folder-per-job]

Don't worry about getting the layout perfect. Use it, change it and tidy it with Claude when it gets messy.

## CLAUDE.md and your voice

Claude reads \`CLAUDE.md\` on its own before it does anything in that folder, in every new chat. Keep the name exactly, and copy it into each folder where you want the same rules.

Whatever you keep correcting by hand belongs in this file. If it writes too much, have it describe a short piece of your writing and turn that description into instructions for itself. It understands its own words best, so let it write them and you approve them.

> Read the short report in examples/. Describe how it's written: sentence length, how much detail, how it opens and closes. Then write instructions for yourself that make your writing as short as this, and add them to CLAUDE.md for me to approve.

> When you add anything to a report I've written, highlight it so I can see what's yours. Add this rule to CLAUDE.md.

When results start to get worse in a long chat, start a new one. It begins again from \`CLAUDE.md\` with a clean head. Every few months, give your old .md files back to Claude and ask it to make them shorter and easier to use. The tools change, so your files should too.

## Scorecards, from simple to measured

A scorecard is the job description you'd give a new hire, with the KPIs you'd judge them on. It's as small or as big as the job needs.

[VISUAL:scorecard-ladder]

A list is one to ten things a good draft has, and you check it yourself as you read. Checks with a number are for review work where a client will spot a gap: give it a threshold and a way to count. A table it fills in first (counting the documents, listing the key facts, flagging the holes) is what an agent runs on its own across several cases.

How hard you check depends on the report. On a long report, check the key issues and findings. On a short one, check every detail, because the client accepts fewer mistakes.

The best scorecards come from your own corrections. Give back the revised version and say why you changed it, the way you'd brief a subcontractor. You can dictate it.

> My corrected version is in output/final.docx. Compare it with your draft. I changed it because <say why>. Update SCORECARD.md so the next draft passes these checks without me making the same changes.

The [agent scorecard tool](/agent-scorecard) walks you through your first one.

## PDFs into text

PDFs are messy underneath, so Claude has to guess at what's in them and can leave things out. They're also heavy, and copying them into every case folder adds up fast. Have Claude convert each one to a text (.md) file once, then check the text against the original.

> Convert every PDF in sources/ to a .md file with the same name. Keep the tables as tables. Then compare each .md with its PDF and list anything missing: pages, tables, numbers, footnotes.

For work that has to be complete, like litigation, put the comparison in your scorecard so it runs every time.

## Link it, don't copy it

A workspace in VS Code lets each case see your starting-context folder without copying it. Open the case folder, drag starting-context/ into the side panel and choose Add Folder to Workspace. Save the workspace when you close. Change a file in starting-context/ and every case that links it sees the change. The [workspaces guide](/workspaces) has a screenshot for every step, and the [design system guide](/design-system) does the same for your brand.

Use redacted, dummy or public material until your AI policy is agreed.`,
  },
  {
    // From /hsa-session-4 (the architecture, paths, voice.md and settings parts), people and their work taken out.
    slug: "where-claude-looks-for-your-rules",
    title: "Where Claude looks for your rules",
    excerpt: "Rules sit at different levels, like a company handbook, a department's way of working and the brief for one job. The level you put a rule at decides which work it applies to. Here's the map, where each file lives and when a rule belongs in settings.",
    date: HANDOUT_DATE,
    readTime: "6 min read",
    introCard: null as string | null,
    published: true,
    content: `Once a team has used Claude for a few weeks, the same questions come up. Why did it follow this rule in one folder and not another? Why does a new chat still remember things? Where do I put a rule so I stop repeating it? This is the map I draw for them.

Rules sit at different levels, like a company handbook, a department's way of working and the brief for one job. The level you put a rule at decides which work it applies to.

[VISUAL:rule-levels]

## Two places, same account

**The Claude app** (claude.ai and the desktop app) has chats, projects, skills, artifacts and scheduled tasks. Your settings and skills there apply to all your chats in the app. It's a separate place from your folders in VS Code. A skill you make in the app can show up in VS Code when you're signed in to the same account (type /skills to see which ones). To be sure, keep a copy in your personal .claude folder.

**Claude in VS Code** works on the folder you open, and reads rules at three levels:

1. **You, in every folder.** The \`CLAUDE.md\` in the .claude folder in your user folder. How you like answers: short, in your language, ask before guessing. Only you see it.
2. **All the team's work.** A \`CLAUDE.md\` at the top of the team folder. The house rules: your format, trusted sources, no personal data. Shared with the team.
3. **One job.** A \`CLAUDE.md\` in each job folder: the question bank's format, "quote the source line" for a gap analysis, "score a draft against the rules" for a proofreader.

When you open a job folder, Claude reads your rules, then the team rules, then the job's rules.

Folders side by side don't see each other: the question bank folder doesn't see the proofreader's rules. A folder above does reach down, though. Put the team rules in the team folder once and every job folder inside it gets them.

If two files say different things, Claude may follow either one. Keep each rule in one place, at the highest level it's true for.

Claude doesn't make a \`CLAUDE.md\` for you. Type /init, or ask it: "make a CLAUDE.md for this folder from what we've agreed so far." After that it adds to it when you ask, so tell it when something's worth keeping.

Claude also keeps its own notes about each project as you work, in your personal .claude folder. That's why a new chat still remembers things. Type /memory to read or clear them.

## Where each file lives

On Windows your user folder is C:\\Users\\<your name>. On a Mac it's your home folder, shown as ~.

- **Your rules, every folder:** ~/.claude/CLAUDE.md
- **Your skills, every folder:** ~/.claude/skills/<name>/SKILL.md (type /name to use one)
- **Team rules:** CLAUDE.md at the top of the team folder
- **Team skills:** .claude/skills/<name>/SKILL.md inside the team folder
- **One job's rules:** CLAUDE.md in the job folder (open this folder in VS Code)
- **Settings, such as a web rule:** .claude/settings.json inside the team folder
- **Claude's own notes:** ~/.claude/projects/…/memory/

Folders that start with a dot are hidden. On Windows, in File Explorer choose View, Show, Hidden items. On a Mac, press Cmd + Shift + full stop in Finder. When you share the team folder, check the .claude folder goes with it, or your skills stay behind.

## CLAUDE.md is the one Claude reads by itself

\`CLAUDE.md\` is the only file Claude reads at the start of every chat. A voice.md, a style guide or a format file is read when \`CLAUDE.md\` points to it. Keep \`CLAUDE.md\` short and point to the rest.

There are two ways to point. Write @house-style.md and the file is loaded every time. Write "follow house-style.md when you write learner material" and Claude opens it when the job needs it. Skills work the second way: Claude uses one when the job matches, or straight away when you type its name after a slash.

> Make a CLAUDE.md for this folder from what we've agreed so far. Keep it under 40 lines. Include: keep answers short, a summary first and the detail only if I ask. Use our format skill for any learner material. Only use the documents in this folder unless I say otherwise, and if you need an outside source, use official ones and tell me each time. Never put personal data in a file. Point to other files instead of copying them in. Show me the file before you save it.

## A request in CLAUDE.md, a rule in settings

Claude reads \`CLAUDE.md\` and tries to follow it. Settings are rules the program enforces, so Claude can't talk its way round them.

[VISUAL:request-vs-rule]

You don't need to type the file. Ask Claude: "In this folder's .claude settings, make Claude ask me before any web search or web page." For a hard stop, change ask to deny. Use both together: the \`CLAUDE.md\` rule says which sources are good, and the setting makes sure you see each one.

## Sharing your rules, and keeping them tidy

A shared channel or drive is a good place to start: put the team folder (with its .claude folder) there, and each person copies it to their laptop. Copies drift, so agree one owner per file. When several of you edit the same rules, move to a private GitHub repository, where every change is saved with who, when and why.

Start a new chat for each new piece of work. It forgets the last conversation and goes back to your \`CLAUDE.md\`. Then put a reminder in your calendar for two or three months from now, and ask Claude to do the first pass of the tidy-up:

> Read every CLAUDE.md in these folders and list anything that clashes or is out of date.`,
  },
  {
    // From /hsa-session-5, with the client's board work and people taken out.
    slug: "share-it-schedule-it",
    title: "Share it, schedule it: the Claude app",
    excerpt: "Folders are for content you build up. The Claude app is for things you show people and things that repeat: artifacts you can share by link, projects that hold the files for one area, and scheduled tasks that do a job for you every week.",
    date: HANDOUT_DATE,
    readTime: "6 min read",
    introCard: null as string | null,
    published: true,
    content: `Most of the Praxis programme happens in folders, one job at a time. Then we step up a level into the Claude app, where you can turn work into a page others can open and set Claude to do a job for you every week.

## Which place for which job

[VISUAL:which-place]

If the Word and Excel add-ins aren't available to you, the app is also the easiest way to work on a spreadsheet: attach it to a chat.

## Artifacts: work you can open and share

An artifact is a page Claude builds next to the chat: a chart, a table, a calendar or a small tool. It opens in its own panel, you can keep changing it in the chat, and you can share it as a link. Use the word "artifact" in your request and Claude knows what you mean.

### A risk register for the board

As an artifact, a risk register becomes one page: what's most likely and most serious, who owns it and what happens next.

> Attached is our risk register. Make an artifact for the board.
> - A heat map of likelihood against impact, with each risk as a numbered dot.
> - The 5 highest risks with owner, next action and due date.
> - What changed since the last version, if the file shows it.
> Use only what is in the file. If a field is empty, show it as empty instead of filling it in. Keep it to one screen, in plain English for board members.

[VISUAL:risk-heat-map]

Then pick two dots and check them against the spreadsheet. Are they in the right square? Would a board member understand it without you in the room?

### A year plan you can change

A plan in a chat tells you there's a clash. As an artifact you can see where it happens, try a different number of intakes or an extra room, and watch the clashes move.

> Attached are our venues spreadsheet and an example timetable. Build an interactive artifact that plans next year.
> - One row per venue, one column per month, coloured by intake.
> - Any clash or over-booking in red, with a list underneath.
> - Controls to change the number of intakes and add a room, so I can see what changes.
> Use only the venues and capacities in the spreadsheet. Tell me any assumption you had to make.

## Sharing an artifact, and when not to

An artifact starts private. You choose who sees it, with the Share button at the top right.

- **Invite by email.** Choose view, comment or edit. They need a Claude account with that address, and editors can ask their own Claude to change it.
- **Share a link.** Set General access to Anyone with the link, then Copy link. Most artifacts open without a Claude account, so it works for people outside your organisation too.
- **Export or make a file.** Export gives you a web page, a Markdown file or a PDF. For someone without Claude, ask for a Word or PowerPoint version.
- **Keep it private.** A link can be forwarded. Don't share a link to anything board-confidential, any personal data or anything with salaries in it. Use the file instead.

## Projects: the app's version of a folder

In VS Code your rules live in a \`CLAUDE.md\`. In the app the same idea is a Project: you give it instructions and files once, and every chat inside it starts with them. A Board project could hold the risk register, last quarter's minutes and an instruction like "write for board members, one page, plain English, never guess a number". You stop attaching the same files every time.

## Scheduled tasks: a job Claude does every week

You write the job once and pick how often. Claude runs it and the result waits for you under Scheduled.

1. Open the Claude desktop app and choose Scheduled in the left sidebar.
2. Choose New task, then Create with Claude. Describe the job and how often. (In the newest version you can just ask for it in any chat.)
3. Answer Claude's questions, check the name, timing and instructions, then choose Schedule.
4. Under Scheduled you can see past runs, edit, pause, delete or run it now.

It runs even if your laptop is asleep, unless the job needs files that are only on your computer. Start with "Only when I click" and run it a few times before you put it on a timetable. Better still, do the job once in an ordinary chat first, and schedule it when the result is something you'd be happy to get every week.

> Every Monday at 7:00, search [the official sites for your sector] for anything published in the last 7 days about [your subject]: notices, rules, regulations and calls for comment. For each one give the date, title, link and one line on what it could mean for us. Only list items you found on those official sites. If there's nothing new, say "Nothing new this week" and stop.

Other good first jobs: before each board meeting, summarise what changed in the risk register. Every Friday, a short list of what's due next week. Monthly, a reminder to check your privacy setting and tidy your \`CLAUDE.md\` files. The [scheduled tasks guide](/claude-schedules) has every step with a drawing of each screen.

## The same rules apply

- Check two numbers in every chart against the spreadsheet before anyone else sees it.
- Open the link for every item the weekly check finds and read it yourself before you act on the summary.
- No personal data in a chat, a project or an artifact.
- Your name goes on the board paper, so you sign it off.`,
  },
  {
    // From /bi-specialist-tools, with the client's cases, people and proposal taken out.
    slug: "which-ai-for-which-specialist-job",
    title: "Which AI for which specialist job",
    excerpt: "Claude stays the everyday tool. For a few jobs another tool does better: finding where a picture appears, where a photo was taken, getting text out of scans and keeping sensitive documents in Europe or in the office.",
    date: HANDOUT_DATE,
    readTime: "6 min read",
    introCard: null as string | null,
    published: true,
    content: `Each of the big AI companies trained its models on different material, and each is better at different things. You don't need a subscription to all of them. For research and investigation teams, Claude stays the everyday tool, and for a few jobs another tool does better. Most of what's below is free, or works on a free account.

## The short version

[VISUAL:tool-map]

For specialist geolocation there's also Raven (the old GeoSpy), for vetted companies. It's only worth it if it becomes a weekly job.

## Find where a picture appears

A profile picture on a selling platform or a social network, and you want to know where else it's been used. Each search engine has its own index, so four engines find far more than one.

1. **Save it at full size.** Right-click and save. No screenshot.
2. **Google Lens.** In Chrome, right-click the picture and choose Search with Google. Crop to the face, then the background, then an object. Each crop gives different results.
3. **Yandex and Bing.** Upload the same file at yandex.com/images and bing.com/visualsearch. Yandex is strong on faces, Bing on social media copies.
4. **TinEye.** At tineye.com, sort the results by Oldest. The first time a picture appeared online is often the most useful thing you'll find: a stock photo, a stolen picture or the person's first account.
5. **Log each hit,** with the link and the date found, like any source.

Photos on social platforms usually have their hidden details (camera, date, GPS) removed. A photo someone sends you as an original file may still have them. Check it on your own computer, so the file stays with you. On a Mac, open it in Preview and choose Tools, Show Inspector. On Windows, right-click the file, Properties, Details.

## Where was this photo taken

Use the AI for the leads and a map for the proof. Ask ChatGPT and Gemini separately, for three candidates each with its clues. Where the two agree, start there. Then check on the map: Google Earth in 3D for the coastline and terrain, Street View or Mapillary from the ground, SunCalc for the shadows and time of day, PeakVisor for a skyline. The AI's guess never goes in the report. The photo and the map side by side, with the matching features marked, does.

> Where could this photo have been taken? First list every clue you can see: rock type, plants, colour of the water, the light and the sun, buildings, boats, anything written. Then give me your three best guesses, each with the clues that support it and how sure you are. I need places to check, so don't give me just one answer.

> I think this photo was taken at <place>. What should I look for in Google Earth or Street View to confirm it or rule it out? List the features in the photo that should match.

Use ChatGPT with thinking switched on. The AI tools sometimes refuse to locate a photo of a private person or their home. Upload only pictures you're allowed to share with that company, and check the training setting on any account you use for work.

## Faces: check before you search

There are search engines that look for a face rather than a picture, such as PimEyes and FaceCheck.ID. They work, and in Europe they're a legal risk for you.

A picture search finds copies of that one picture, and you can use it freely within your AI policy. A face search finds the person in other photos. That's biometric data, a special category under GDPR. The Italian data protection authority fined Clearview AI €20 million in 2022 for collecting faces of people in Italy.

Before anyone on the team uses a face search, agree when it's allowed, on what legal basis and who signs it off, and add that to your AI policy.

## Text out of scans and images

Get the text out once, check it against the original, then work from the text. Mistral and Gemini are best on stamps, tables and handwriting. Claude is fine for clean scans.

> Turn this scan into text. Keep the layout and the tables. Where you can't read a word or a number, write [unreadable] instead of guessing. At the end, list every place you weren't sure.

## Cloud, Europe or your own machine

Three levels, for three kinds of work. Decide which level a job needs before you start it, the same way you'd decide who on the team should see a file.

1. **Everyday: Claude.** Reports, proposals, translation, your instructions and scorecards, redacted case files, public sources and templates. Most of your work stays here.
2. **Stays in Europe: Mistral.** A specialist that only reads the sensitive documents, for a client who wants their data processed in the EU. You build the system with Claude.
3. **Never leaves the office: a machine of your own.** For a list of people with personal details, the office machine takes the names out and puts codes in, with no internet. The clean version, where no one can be identified, goes to Claude for the analysis and the chart. The key that turns the codes back into names stays on the office machine.

[VISUAL:names-stay-in-the-office]

## Added in December

- **Research with sources: Perplexity.** It can work inside Claude in VS Code through Perplexity's own MCP server. You sign in with a Perplexity API account, and searches are billed to it at API prices, separately from a Perplexity Pro subscription. Try it on a closed case and compare before you rely on it.
- **Speech into text: Voxtral.** Mistral's speech model, for interviews, voice notes and the sound from video. A fraction of a cent a minute through Mistral in Europe, or an open version on your own machine.
- **Search photos and video by describing them: Mistral Multimodal Embed.** Released on 30 November 2026 and still being tested, so don't rely on it for real work yet. Open and free, with no hosted service: it runs on a machine you set up. More in [Search your photos and video by describing them](/blog/search-photos-and-video-by-describing-them).
- **A Claude skill in another AI.** A skill is a text file, so attach it in Mistral's Le Chat and say "follow these instructions". Scripts in it won't run there.

If your team needs the second or third level set up, [get in touch](/contact).`,
  },
  {
    // From /bi-team-files, with the client's people, paths and timeline taken out.
    slug: "one-set-of-files-the-whole-team-uses",
    title: "One set of files the whole team uses",
    excerpt: "Each person starts their own instructions and scorecards. The ones that work belong in one team library, so anyone can run a job to the same standard and nothing is lost when someone leaves. Point to it from each case instead of copying it.",
    date: HANDOUT_DATE,
    readTime: "4 min read",
    introCard: null as string | null,
    published: true,
    content: `A few weeks into a programme, each person has started their own instructions and scorecards. Now the ones that work go in one place, so anyone can run a job to the same standard, and nothing is lost when someone leaves.

## One team library

Put a folder called team-library on the shared drive you already use (Google Drive or SharePoint) and sync it to everyone's computer. It holds how you do the work. Client documents stay in the case folders, and the library never holds them.

[VISUAL:team-library]

There's one folder under jobs/ for each job you repeat, such as report review, translation or interview reports. Each holds the standing brief, the scorecard and a log of what changed and why, plus a good past report as text, redacted.

Each job has one owner who looks after its files. Anyone can use them.

## Point to it, don't copy it

When you copy the files into each case, you end up with ten versions and nobody knows which is right.

[VISUAL:copy-vs-point]

There are two ways to point.

### Add it to your workspace

Open the case folder in VS Code, drag team-library into the side panel and choose Add Folder to Workspace. Save the workspace when you close. The [workspaces guide](/workspaces) has a screenshot for every step.

### One line in CLAUDE.md

In the case folder's \`CLAUDE.md\`, write @ and the full path to the library file. Claude reads it every time, as if it were in the folder. Get the path with right-click, Copy Path, because it's different on each computer.

> This case is a report review.
> Follow @/Users/<you>/Google Drive/team-library/jobs/report-review/INSTRUCTIONS.md
> Check every draft against @/Users/<you>/Google Drive/team-library/jobs/report-review/SCORECARD.md
> Write the way @/Users/<you>/Google Drive/team-library/VOICE.md describes.

The first time, Claude asks whether it may read files from outside the folder. Say yes.

Don't use a Mac alias or a Windows shortcut. Claude sees it as a small file of its own and can't see inside the folder it points to. That's the most likely reason it didn't work when you tried.

## Keep it up to date

The files only get better if your corrections go back into them. When you make the last small changes by hand in a final report, they need to go into the instructions so the next report has them too.

- **The owner makes the changes.** Anyone else adds a note to LOG.md or tells the owner.
- **Watch for conflict copies.** Two people editing the same file at once on a shared drive makes a second copy. Give both to Claude and ask it to merge them.
- **Tidy every couple of months.** Ask Claude to make the files shorter and easier to read.

> My final version is <paste the path>. Compare it with your draft and list what I changed. Then update INSTRUCTIONS.md in the team library so the next draft has these changes without me making them. Add a line to LOG.md with today's date, what changed and why.

## Before someone leaves

When a colleague who built instructions and prompts that work is moving on, their files go into the library before they leave, so the team keeps them.

> List every instructions file, prompt, scorecard and example I've made in this folder. For the ones another person could use, copy them into team-library/jobs/<job name>/ and write a short README.md: what the job is, how to start it and what to watch out for. Leave out anything with client names or personal details.

When several people start editing the library at once, the next step is a GitHub repository, which keeps every version and who changed what.`,
  },
  {
    // From /bi-github, with the client's organisation, tool names and people taken out.
    slug: "one-github-repository-or-several",
    title: "One GitHub repository or several?",
    excerpt: "When people start building tools they want to share, GitHub keeps every version and lets several people work on the same files. The first question is whether everything goes in one place or each tool gets its own. Start with one.",
    date: HANDOUT_DATE,
    readTime: "4 min read",
    introCard: null as string | null,
    published: true,
    content: `Once a few people in a team are building tools they want to share, GitHub keeps every version and lets several people work on the same files. The first question is whether everything goes in one place or each tool gets its own.

## Four words you'll need

That's all the vocabulary. Claude does the rest when you ask in plain words.

[VISUAL:four-words]

## One repository or several

Both work. They suit different stages.

[VISUAL:one-or-several]

## Start with one

A small team with tools that are a few weeks old is better off in one repository. Each tool gets a folder. A tool moves into its own repository when it needs to, and keeps its history when it does. Client documents stay on the shared drive, never on GitHub.

The organisation belongs to your company. If we help set it up, we join while we work together and leave when you're ready. Two of you are owners, so it never depends on one person.

## When a tool gets its own repository

If none of these is true, the tool stays a folder. If one is, ask Claude to move it out.

1. **Different people.** Only some of you should see it, or a freelancer needs it and nothing else.
2. **It runs on its own.** It becomes a website, a service or something on an office machine.
3. **It leaves the firm.** You hand it to a client or a partner.
4. **It's slowing everyone down.** Big files, or lots of changes nobody else needs.

> Move tools/<tool name> into its own repository in our organisation, with its history. Give it a CLAUDE.md that points to our library, then remove the folder here and say where it went in the README.

## Your account

Ten minutes each. Use your work email.

1. **Sign up at github.com** with your work email. The free plan is all you need.
2. **Add a passkey** under Settings, Password and authentication. It's your fingerprint or face, so no extra code to type.
3. **Send your username** to whoever owns the organisation. They add you and you accept the email.
4. **Sign in to VS Code with GitHub:** the person icon at the bottom left.

## Bring your project in

Put the repository in a plain folder such as Documents/GitHub. Not in Google Drive, OneDrive, Dropbox or iCloud: the sync and GitHub both write to the same hidden files and damage each other.

> Clone our team repository <name> into Documents/GitHub and open it.

> Copy my project from <paste the path> into tools/<tool name>/. Before you save anything, check it for client names, personal details, passwords, API keys and files over 50 MB, and show me what you found. Write a short README.md: what the tool does, how to start it and who looks after it. Then save and share with the message "Add <tool name>".

If Claude finds something, it goes on the shared drive or on the list of files GitHub ignores, and the tool reads it from there. Every day after that, say "get latest" when you start and "save and share: <what you changed>" when you're done. If two of you changed the same lines, Claude says so and suggests how to combine them. Read it, then say which version to keep.

When a tool in the repository is ready for people outside the team, it goes through a check before it goes live. That's in [From your lab to something customers use](/blog/from-lab-to-live).`,
  },
  {
    // Bundles the media search handouts (/media-search, /media-search-industry, /media-search-nature,
    // /media-search-distribution, /hsa-media-search, /ai-on-demand-costs). The sector buttons are
    // MediaSearchGuide.tsx; each sector has its own link: /blog/<slug>#investigations, #production,
    // #nature, #distribution, #training.
    slug: "search-photos-and-video-by-describing-them",
    title: "Search your photos and video by describing them",
    excerpt: "Mistral has released an open model that puts photos, short video clips and words in the same space. Type what you're looking for or show it one photo and find it across years of pictures, on a machine you control. What that means for investigators, production sites, reserves and lodges, distributors and training providers, and what it costs to run.",
    date: "Dec 2, 2026",
    readTime: "7 min read",
    introCard: null as string | null,
    published: true,
    content: `On 30 November Mistral released Mistral Multimodal Embed, an open model that puts photos, short video clips and words in the same space. Investigators, factories, reserves, distributors and trainers all take far more pictures than they can ever find again. With this, you type what you're looking for or show it one photo and get the closest matches from years of pictures and footage.

Choose your work below. Each button changes the examples, the limits and the rule to agree first.

[VISUAL:sector-guide]

## How it works

The model reads each photo and each short clip and gives it a position on a map. Things that look alike, or match the same words, land close together, whether they're a photo, a clip or a sentence in English, French or any of the 36 languages Mistral tested. A search puts your words, or your example photo, on the map and shows what's nearest.

[VISUAL:one-map]

You index the pictures once. After that every search is quick. Every new question is just another search over the same index, so one index can serve several teams.

## What it is, in numbers

- **Open licence (Apache 2.0).** You can run it yourself, for client work, with no fee to Mistral.
- **Small: 1.24 billion parameters.** It runs on an ordinary computer's processor, and much faster on a graphics card.
- **No cloud service yet.** Mistral doesn't sell it as a service, so you run it in your office or on a server rented in Europe.
- **Short clips.** It looks at 16 frames spread across each clip and was trained on clips up to about a minute, so long footage is cut into 10 to 20 second pieces first.
- **Mistral's own tests.** Top of 14 open models of its size for photo and video search. Test it on your own pictures before you rely on it.

## What it can't do anywhere

- Read text: number plates, labels, barcodes, scans. That's OCR.
- Say who someone is. And searching for a named person by their photo is face search, with its own legal rules.
- Count things exactly or make a decision. It finds and sorts. A person checks every hit before it goes in a report.

## What it costs to run

The model runs on a graphics card rented by the hour in Paris, switched on only when there's a batch to index, with a small server beside it that's always on for the search page.

[VISUAL:cost-summary]

Switched off properly, from outside the machine, the card costs nothing. Shut down from inside, it goes on standby and bills as if it were running, so we always add a job that switches it off when it's idle. The summary a Mistral model writes from the hits costs a few cents, whether it runs on the same card or through Mistral's service in Europe.

## Three ways to run it

- **A machine in your office.** Nothing leaves the building. The only choice when a client says no cloud.
- **A graphics card rented by the hour, in Europe.** Cheapest for work that comes in batches. We use a French provider with data centres in Paris.
- **A server that's always on.** Worth it when it also runs your other AI jobs every day.

## Start with one question

Ask each team for the one question about pictures they'd ask every week, if they could. Index a month of photos, try the questions and write down which ones work and which need examples of your own. That list is your first set of small tools.`,
  },
  {
    // From /bi-github-setup, with the client's organisation, people and tool names taken out.
    slug: "github-for-a-team-step-by-step",
    title: "GitHub for a team, step by step",
    excerpt: "Someone on the team builds a skill and installs it on three laptops. Then they improve it. How does the new version reach everyone without reinstalling by hand? A company organisation on GitHub, an account each and one habit.",
    date: "Dec 2, 2026",
    readTime: "5 min read",
    introCard: null as string | null,
    published: true,
    content: `Someone on the team builds a skill and installs it on three laptops. Then they improve it. How does the new version reach everyone without reinstalling by hand? This is the setup, in the order you do it. If you haven't decided between one repository and several, start with [One GitHub repository or several?](/blog/one-github-repository-or-several)

## How a change reaches everyone

GitHub is the library. It keeps every version and who changed what. Each laptop holds a copy, and the copies only meet when someone sends or fetches.

1. Someone changes the skill on their laptop.
2. They "save and share", with a one-line reason.
3. The new version waits on GitHub.
4. Each of the others says "get latest" when they start the day.
5. Claude uses the new version from the next chat.

Claude doesn't check GitHub for new versions on its own. Nothing arrives until someone on that laptop gets the latest. So make it the first thing you say each morning. If you'd rather it happened by itself every time Claude starts, that's a small setting you can add later.

## The owner, once

About 20 minutes, for whoever looks after it. The organisation belongs to the company, never to one person's account.

1. **Make your own account first**, then on github.com choose Your organizations, New organization. The Free plan is enough. Say it belongs to a business.
2. **Add a second owner**, so the company still has the keys if one person leaves.
3. **Create one private repository** for the team, with a README.
4. **Set the base permission to Write** in the organisation's member privileges. Everyone can save and share. Only owners can delete or change settings.
5. **Invite the team** by username once each person has an account.

## Each person, once

About 15 minutes. An account each, with your work email. GitHub logs who changed what, which only works if nobody shares an account.

1. **Sign up at github.com** with your work email and add a passkey.
2. **Send the owner your username** and accept the invitation.
3. **Install Git.** On Windows, ask Claude to do it. On a Mac, Claude offers the first time it's needed.
4. **Sign in to VS Code with GitHub**, then ask Claude to clone the repository into Documents/GitHub.

Keep the repository in a plain folder like that, never inside Google Drive, OneDrive or Dropbox. The sync and Git both write the same hidden files and damage each other.

## What goes in

How you work goes in: a README, a CLAUDE.md, a skills folder with one folder per skill, a library with your voice, rules and scorecards, plus a tools folder for scripts. Client documents stay on the shared drive.

> Copy the team folder from <paste the path> into this repository: skills into skills/, instructions and scorecards into library/. Before you save anything, check every file for client names, personal details, passwords, API keys and files over 50 MB, and show me what you found.

## Skills from the repository

Claude looks for skills in your own skills folder on each laptop. The repository is where they're kept and changed. A small install script copies them across, so after a change everyone says "get latest and run the installer".

## Every day

> Get latest.

> Save and share: <what you changed and why>.

For a bigger change to a skill everyone uses, ask Claude to make a branch: a side copy for work in progress, merged back when you're happy. One per change you're trying, never one per person. If something breaks, ask Claude to show you the last few changes and put back the version from before.`,
  },
  {
    // From /bi-shared-skills, with the client's people, report names and cases taken out.
    slug: "skills-the-whole-team-shares",
    title: "Skills the whole team shares",
    excerpt: "The same client should get the same report whoever writes it. Skills do that: what's common is written once, each report type gets a short skill of its own, and every correction can make the skill better if someone approves it.",
    date: "Dec 2, 2026",
    readTime: "4 min read",
    introCard: null as string | null,
    published: true,
    content: `The same client should get the same report whoever writes it. Skills are how a team gets there.

## What a skill is

A folder with a file called SKILL.md in it: a name, one line on when to use it, then the instructions. It can hold examples, templates and scripts too. Claude reads the one line every time and the rest only when the job comes up, so twenty skills don't slow anything down.

A skill in your user skills folder works for you in every project. A skill the team shares is kept in a GitHub repository and installed on each laptop. In the Claude app, you upload the folder as a zip under Skills in settings.

## One trunk, a skill per report

What's common to every report is written once, in a library: how you write, your house rules, your scorecards. Each report type has a short skill of its own that points to the library and adds its own steps and checks. Fix the voice once and every report gets it. Change one report type and the others aren't touched.

Because skills get copied onto each laptop, a skill should name the library by its full path, and stop and say so if it can't find it.

## A skill that learns from you

When you correct Claude, the skill can change so you never make that correction again. With one rule: Claude proposes and the owner decides, so the skill doesn't drift with every chat.

> When I correct something you wrote for this job, ask me whether the correction should apply every time. If I say yes, show me the exact change you'd make to this SKILL.md, before and after. Change the file only when I say so, raise the version number, add a line to CHANGELOG.md with the date and the reason, then save and share.

Only the owner of a skill says yes. Anyone else asks Claude to write the proposed change into the changelog as a suggestion, and the owner looks once a week. Put a version line and the owner's name at the top of every skill: when two laptops behave differently, the first question is which version each has.

## Before you share one

1. Run it on a closed case you know well, in a new chat.
2. Score the draft against the scorecard. Fix the skill and leave the draft.
3. Ask a colleague to use it without explaining anything. Where they get stuck, the skill needs a line.
4. Save and share, and tell the team in one line what changed.

## The same skill in another AI

A skill is a text file, so any AI that reads a file can follow it. In Mistral's Le Chat, attach the SKILL.md and the files it points to and say "follow these instructions". For a job you run often, save the text as the instructions of a Le Chat agent (called a skill in newer versions), so you don't attach it each time. Scripts in the skill won't run in a chat, and each AI follows the same words a bit differently, so score the first few drafts before you trust it.`,
  },
  {
    // From /bi-browser, with the client's cases and people taken out.
    slug: "claude-in-your-browser-safely",
    title: "Claude in your browser, safely",
    excerpt: "Claude in Chrome reads and clicks through pages in a tab of your own browser, so the setup decides what it can reach. A separate profile, approving each step and a case record of every capture.",
    date: "Dec 2, 2026",
    readTime: "4 min read",
    introCard: null as string | null,
    published: true,
    content: `Claude in Chrome is an extension that lets Claude open pages, scroll, click, read and take screenshots in a tab of your own browser, then report back. You ask from the side panel or from Claude in VS Code. It needs a paid Claude plan. Because it works in your browser, the setup decides what it can reach.

## Set it up in its own profile

1. **Make a separate Chrome profile** for Claude work. Sign in there only to the sites the work needs. Your personal email, bank and admin pages stay in your normal profile.
2. **Install the extension in that profile only**, and sign in with your Claude account.
3. **Choose to approve each step** for your first weeks. Claude shows what it's about to do and waits.
4. **Allow sites one at a time.** Choose "this time only" until you know how it behaves on a site. Even on a site you've allowed, it asks before downloading a file or typing in anything sensitive.
5. **Look at the list now and then** in the extension's settings, and take off the sites you no longer need.

## What it can see

It sees what you see: every page it opens, with whatever you're signed into in that profile. What it reads goes to Anthropic, the same as anything you paste into a chat.

Pages can also talk to it. A web page can hide text meant for an AI. Claude is trained to spot it and the extension has its own checks, but none of that is perfect. That's why it asks before acting, and why the separate profile matters.

## Good jobs, and not for it

Good first jobs: checking which links on a list are still live, collecting the same details from a run of public pages into a table, screenshotting public search results that match a description, looking through a public gallery for a pattern you have a reference photo of.

Not for it: banking, payments or passwords. Sending messages or accepting anything on the company's behalf. Anything your AI policy keeps out of AI tools. Hundreds of pages in one go.

## A case record of every capture

A screenshot in a chat isn't evidence. Each capture goes into an originals folder, untouched, with the link, the date and time, who captured it, one line on why it matters and a SHA-256 hash: a fingerprint that changes if anyone changes a pixel.

> For every file in originals/, add a row to capture-log.csv: file name, the link it came from, date and time captured, SHA-256 hash, captured by <your name>. Don't change or move the files. Tell me if any file has no link.`,
  },
  {
    // From /bi-connectors, with the client's people and their test taken out.
    slug: "connectors-and-a-mailbox-for-claude",
    title: "Connectors, and a mailbox for Claude",
    excerpt: "A connector sees whatever the account that signed in can see. Which connectors to start with, how to make each one ask first and why Claude should get a mailbox of its own instead of yours.",
    date: "Dec 2, 2026",
    readTime: "4 min read",
    introCard: null as string | null,
    published: true,
    content: `A connector lets Claude search, read and sometimes write in another system: Google Drive, a calendar, email. Underneath, it's an MCP server someone else runs, so you sign in instead of installing anything ([how MCP works](/blog/mcp-how-claude-reaches-your-systems)).

The part that matters: a connector sees whatever the account that signed in can see. It doesn't know which mails are work and which are personal, or which folders belong to which client.

## Where to start

In the Claude app, Settings, Connectors, then Browse connectors for the directory.

- **Google Drive, or SharePoint and OneDrive:** read only, and only the team's shared folders until your policy says otherwise.
- **Calendar:** read only.
- **Email:** only through a mailbox of Claude's own (below).
- **GitHub:** read only, so Claude in the app can read your skills and library.

Claude in VS Code mostly doesn't need these: it already works on the files on your computer.

## Make it ask first

Each connector is a set of tools: search, read, draft, send, delete. Open the connector in settings and look at the list. Switch off anything that sends, deletes, shares or changes permissions. Set the rest to ask you before each use. When it asks, read what it's about to do before you click Allow.

## What a connected mailbox sees

Connect your own mailbox and Claude can search and read every mail and attachment in it, from any year, for as long as it's connected. A mail from a stranger can also carry instructions meant for an AI. For work mail full of client names, that's a decision for your AI policy, and the answer is usually no.

## A mailbox of Claude's own

Claude never gets your inbox. It gets its own, and you decide what goes in.

1. **Create a user** in your Google Workspace or Microsoft 365 admin, for example assistant@ your domain. It's a paid seat. An alias or a group isn't enough: neither has a mailbox of its own, and the connector would end up signed in as a person.
2. **Each person forwards what Claude should see**, with a filter or by hand.
3. **Connect the mail connector signed in as the assistant user**, with send switched off.
4. **Ask for a morning brief:** what needs an answer today, what you're waiting on, dates in mail that aren't in the calendar. Drafts come to you to send.

The mailbox is also your record, since everything Claude saw is in it. Delete the user and it all stops.

## Switching one off

Disconnect it in Claude's settings, and remove Claude on the other side too: in your Google account's third-party connections, or through IT for Microsoft.`,
  },
  {
    // From /bi-onboarding, with the client's people, repository and report names taken out.
    slug: "your-first-30-minutes-with-the-teams-ai",
    title: "Your first 30 minutes with the team's AI",
    excerpt: "For new staff and freelancers: ten minutes in the Claude app for a quick win, twenty in VS Code where the team's skills live, what freelancers get and keep to, and a glossary of the words you'll hear.",
    date: "Dec 2, 2026",
    readTime: "4 min read",
    introCard: null as string | null,
    published: true,
    content: `For anyone joining a team that already works with Claude, and for freelancers who need to produce work to the same standard. Ten minutes in the app for a quick win, then twenty in VS Code.

## Before you start

- Your own Claude account, on a paid plan, in your name.
- Training switched off in its privacy settings.
- The team's AI policy, read and signed.

## Minutes 0 to 10: the app

1. **Make a project** and add two files to its knowledge: the team's voice file and the instructions for one report type.
2. **Give it a closed or redacted report** and ask it to review it against the instructions: what's missing, what's unclear, what doesn't sound like the team.
3. **Check one point it raised** against the source. That habit matters more than anything else here.

The app has upload limits, a number of files per chat and a size per file, so check Anthropic's help page for today's numbers. A case with dozens of documents is what VS Code is for: Claude reads the folder on your computer.

## Minutes 10 to 30: VS Code

1. Install VS Code and the Claude extension, and sign in.
2. Get the team's files: the GitHub repository for staff, the folder you're given for freelancers.
3. Install the team's skills.
4. Ask Claude to show you round: what's in the folder, which skills you have, how you'd start a new job.
5. Run one skill on a practice case and compare the draft with the real report.

## Freelancers

You get the skills and library for the jobs you do, the documents for your case and nothing else, and the AI policy your contract refers to. You keep to your own Claude account with training off, never a team login. Case documents are deleted from your computer when the case closes, and corrections to a skill go to its owner, who updates it for everyone.

## Glossary

- **Skill:** a folder of instructions for one job. Claude uses it when that job comes up.
- **CLAUDE.md:** a file Claude reads at the start of every chat in that folder.
- **Scorecard:** the checks every draft of a job has to pass.
- **Repository:** a folder on GitHub that keeps every version and who changed what.
- **Get latest (pull):** bring the team's changes onto your computer.
- **Save and share (commit and push):** keep a version with a reason and send it to GitHub.
- **Branch:** a side copy for a change you're trying.
- **Connector:** Claude signed in to another system, as you.
- **MCP server:** a small program that lets Claude use a tool.
- **Environment variable:** a labelled value kept on your computer, like a path or a key, so it stays out of shared files.
- **Embedding:** a position on a map of meaning. Photos and words that match land close together.
- **Usage limit:** how much you can use Claude in a few hours or a week.`,
  },
  {
    // From /bi-claude-accounts, with the client's people and setup taken out.
    slug: "claude-accounts-for-a-team",
    title: "Claude accounts for a team",
    excerpt: "Small teams often start by sharing one Claude login. Here's why that stops working, what an account each and a Team plan change, and how to handle the odd week when you run out of usage.",
    date: "Dec 2, 2026",
    readTime: "3 min read",
    introCard: null as string | null,
    published: true,
    content: `Small teams often start with one Claude login shared between a few people. It's cheap, and it works for a while. Here are the three ways to do it.

## One shared login

One subscription, but everyone sees everyone's chats and projects, three people's work comes out of one usage limit, and a connector one person adds is there for everyone. Anthropic's consumer terms also say a login isn't to be shared, and the account holder answers for everything done with it.

## An account each

Your own chats, limits and settings. Skills are shared through GitHub anyway, so nobody loses anything. The downside is a subscription and an invoice per person, and when someone leaves, the account leaves with them.

## A Team plan

A seat each and one bill, and the company owns the accounts. Business terms mean your chats aren't used for training. Skills and connectors can be set once for everyone, and removing someone takes a click. It costs a little more per person. When we checked in December 2026 it needed at least two seats, with standard seats listed at $25 a month billed monthly or $20 billed yearly, and premium seats with more usage at $125 monthly or $100 yearly. Both seat types include Claude Code, so Claude in VS Code works on either.

## For the busy weeks

- **Extra usage:** in your Claude settings, switch on paying for what you use past the limit, with a monthly cap.
- **Shorter chats:** a new chat for each part of a long research job. A long chat costs more with every message.
- **The right model:** a quicker one for simple jobs, the strongest for analysis.

## What we recommend

Move off a shared login. For a handful of people, an account each is fine. Move to a Team plan when freelancers start using your skills, or when you'd rather the company owns the accounts. Either way, GitHub is one account each.`,
  },
  {
    // From /bi-social-screening, with the client's people, sector and cases taken out.
    slug: "from-profiles-to-a-searchable-archive",
    title: "From profiles to a searchable archive",
    excerpt: "Screening someone's public social media means many profiles, every post read by hand. Here it is as a pipeline, with Claude as a second pair of eyes today and a searchable archive of every capture once the new media search models prove themselves.",
    date: "Dec 2, 2026",
    readTime: "4 min read",
    introCard: null as string | null,
    published: true,
    content: `Screening someone's public social media means many profiles per person, every post read by hand, in work that comes in peaks. Here it is as a pipeline, with a person deciding at the start and at the end.

## The pipeline

1. **Scope.** The request, the accounts in scope, the period and how long you keep the captures, written down before anything is collected.
2. **Capture.** Claude in Chrome opens each public profile, scrolls through the period and screenshots the posts ([setting it up safely](/blog/claude-in-your-browser-safely)).
3. **Store.** Screenshots go into an originals folder, untouched, with a capture log: link, date, hash.
4. **Index.** A media search model puts every capture on a map of meaning.
5. **Search.** By description, or with one example photo.
6. **Check.** A person opens every hit and decides.
7. **Report and delete.** The report is written from confirmed hits only, and the captures are deleted at the end of the period you set.

## What works today

Steps 1, 2, 3, 6 and 7 work with Claude alone, and for a few hundred posts that's enough. Claude goes through the screenshots with a skill of examples and flags anything that might fit a category, with the reason and how sure it is. Its flag never goes into a report on its own.

The examples skill has a folder per category, and one more for the near misses: a toy gun, a cooking video. That last folder does as much as the others. It's how Claude learns where your line is.

> Use the screening-examples skill on every image in originals/. For each one that might fit a category, add a row to flags.csv: file name, category, what you see and why it fits, and how sure you are. Don't skip near misses: list them with "unsure". Don't open any links.

## What we're still testing

Steps 4 and 5 need a model like Mistral Multimodal Embed, released on 30 November 2026. We're testing it on public pictures before we recommend it for real work. Mistral's own tests put it top among open models of its size. It hasn't been compared with Claude or ChatGPT, and the only test that matters is on your own pictures. It finds and sorts. It doesn't read text in pictures, say who someone is or decide anything. More in [Search your photos and video by describing them](/blog/search-photos-and-video-by-describing-them).

It's open and free to use, with no hosted service yet, so it runs on a machine you set up. Rented by the hour in Paris, that's about €43 a month for a small server at rest, plus about €0.79 an hour for a graphics card while it indexes.

## Start with one past case

Take a closed screening where you know the answer. Write the examples skill from what you flagged, run it and compare: what did Claude flag that you didn't, and what did it miss?`,
  },
  {
    // From /bi-media-for-ai, with the client's people and cases taken out.
    slug: "images-audio-and-video-for-ai",
    title: "Images, audio and video for AI",
    excerpt: "JPG is fine. The rules that matter are about video, sound and keeping the original safe while the AI works on a copy. Folders, formats, cutting video into clips, transcripts with Voxtral and three prompts.",
    date: "Dec 2, 2026",
    readTime: "3 min read",
    introCard: null as string | null,
    published: true,
    content: `People often ask whether their screenshots need converting before Claude can use them. JPG is fine. The rules that matter are about video, sound and the original.

## Originals and copies

The AI only ever works on a copy. Keep an originals folder that's never edited, with a capture log of the link, date and hash of each file. Converted, cut and cropped files go in a working folder, transcripts in their own. If a finding is ever questioned, you go back to the original and its hash.

## Pictures

- **JPG and PNG** are both fine. Keep screenshots of text as PNG.
- **iPhone photos (HEIC):** convert a copy to JPG.
- **Big photos:** Claude shrinks large pictures before it looks, so crop a copy to the part that matters.
- **Scans with text:** get the text out first and check it against the original.

For a format that causes trouble, ask Claude for a small script that converts a whole folder, and keep it for next time.

## Video

Claude doesn't watch video. It looks at still frames, or reads a transcript. So long video gets cut up first: clips of 10 to 20 seconds, a frame every few seconds, the sound to a transcript, and a table of what's in each clip. Claude does the cutting with a free tool called ffmpeg.

> Copy @originals/interview.mp4 into working/ and cut the copy into 15-second clips with ffmpeg, named by start time. Save one frame every 3 seconds as JPG. Don't touch the original. Make a table of the clips with their start and end times.

## Sound and speech

Voxtral, Mistral's speech model, turns interviews, voice notes and the sound from video into text for a fraction of a cent a minute, processed in Europe. There's also an open version you can run on your own machine for recordings that mustn't leave the office. Ask for a time on every line, so Claude can match a script to the speech or point you to the exact second. Check names and numbers against the recording.

> @transcripts/interview.txt has a time on every line. Match each paragraph of @script.md to the line where it's spoken and give me a table: paragraph, start time, and anything said differently from the script.

## Getting video from a website

Avoid converter websites. They keep a copy of what you give them, they're full of ads and worse, and they may re-encode the file so it's no longer what was online. Use the platform's own download where there is one, or record the screen on your own computer. Log the link, the date and the hash, and check the platform's terms.`,
  },
  {
    // From the MCP handout (/bi-mcp), with the client's people and example data taken out.
    slug: "mcp-how-claude-reaches-your-systems",
    title: "MCP: how Claude reaches your systems",
    excerpt: "An MCP server lets Claude ask another system a question, and whoever builds it decides what comes back. When you need one, local or shared, the mcp-builder skill, and keeping paths and keys out of your code.",
    date: "Dec 2, 2026",
    readTime: "5 min read",
    introCard: null as string | null,
    published: true,
    content: `An MCP server lets Claude ask another system a question. Whoever builds it decides which questions Claude can ask and what comes back. Our teaching example is a list of former employees: a small server with one tool, "count by reason", opens the list and hands back totals. The names never come back, because the tool doesn't return them.

Whatever a tool hands back goes to Anthropic, like anything else Claude reads. The names stay put only if Claude can't open the list another way, so keep it outside the folders Claude may open.

## Do you need one?

- **Files in a folder:** Claude in VS Code already reads them. No MCP needed.
- **A step that's the same each time:** a script.
- **A way of working:** a skill.
- **A system Claude asks again and again,** like a register with an API, or a list you only want totals from: an MCP server.

Check first whether someone already makes the connector. Build your own when nobody does, or when you want it to hand back less. For paid databases, read the terms before connecting anything.

## Local or shared

A local server is started by VS Code on your laptop when Claude needs it, and stops when you close it. No website, no password, and no computer that has to stay on. A remote server runs on a machine that's always on and you sign in to it. That's the kind a team shares.

Two questions we hear a lot. Can it run on GitHub? No: GitHub keeps the code so everyone has the same version, and the server runs on a laptop or a server. Is an MCP the same as an API? Close. An API is the door a system offers to other programs. An MCP server is a standard way for an AI to use a tool, and that tool often goes through the API.

## The mcp-builder skill

Anthropic publishes a skill that takes Claude through building a server: plan the tools, write the server, test it, then ask it ten questions with known answers. Download it from the anthropics/skills repository on GitHub and copy the mcp-builder folder into your skills folder.

> Use the mcp-builder skill. Build a local, read-only MCP server in Python with the current v2 MCP SDK. One tool only. It answers: <your question>. It must never return: <names, dates of birth...>. Read every path and key from an environment variable and tell me clearly if one is missing. Plan it first, build it on invented data and write a test I can run.

Say "v2" when you ask. When we checked in December 2026, the skill's Python guide still used the older v1 code, and the two don't mix.

## What your computer needs

- **VS Code with Claude, up to date.** Type /mcp in the Claude panel to add and manage servers.
- **uv,** for Python servers. It fetches Python and the MCP kit for you.
- **Node.js 20 or later,** only for TypeScript servers.
- **Permission to install.** Company settings may block it, so check first.
- **An Anthropic API key,** only for the skill's own evaluation script. You can ask the ten questions by hand instead.

## Paths and keys stay out of the code

An environment variable is a labelled value kept on your computer. The code holds the label, so you can share the code and everyone keeps their own value. The server's code and its .mcp.json file hold the label and can be shared. The real path or key lives in your user environment variables and is never shared. Claude doesn't load a .env file by itself. If a label has no value, Claude still starts the server with the label as plain text, so a good server notices and says what to fix.

A Windows or Mac environment variable isn't a safe: any program you run can read it. Where a service offers sign-in, use that instead of a key, with read-only access. Never paste a key in a chat. If it happens, cancel it and make a new one.

## Before you connect anything

1. Who made it? A server runs with your access to your files.
2. What can it hand back, and may that go to Anthropic under your AI policy?
3. Does it only read? "Read-only" is a label its author wrote, so check what the code does and what the key allows.
4. Does it bring in outside text? Web pages and emails can carry instructions meant for Claude.
5. Who looks after it, and how do you switch it off?`,
  },
  {
    // From the before-session-1 handout (/eri-before-session-1), with the client, his work, his
    // partner and the session dates taken out.
    slug: "bring-your-chatgpt-history-to-claude",
    title: "Bring your ChatGPT history to Claude",
    excerpt: "Moving from ChatGPT to Claude? Ask for your export first, copy what ChatGPT remembers about you, keep it all in one folder and let Claude help you sort what's worth bringing across.",
    date: "Dec 7, 2026",
    readTime: "3 min read",
    introCard: null as string | null,
    published: true,
    content: `If you've used ChatGPT for a while, you've built up a lot in there and some of it is worth keeping. Ask for your export before you start with Claude, because it can take up to a day to arrive. Then you sort it with Claude and bring across only what's useful.

## Ask ChatGPT for your export

1. Open ChatGPT on your computer and sign in. The phone app can do it too, but the file is easier to deal with on a computer.
2. Click your name or picture in the bottom-left corner, then Settings.
3. Choose Data controls, then Export data. Click Export, then confirm.
4. Wait for the email from OpenAI. The download link only works for 24 hours, so download the file the same day.
5. Save the zip file. Inside are all your chats (open chat.html to read them in your browser) and the files and pictures you've uploaded.

Menus move, so if yours look different, ask ChatGPT where the export is.

## Copy what ChatGPT remembers

ChatGPT keeps a few notes about you, and any standing instructions you've given it. They're the quickest context to bring across, so copy them by hand as well.

- **Memory:** Settings, Personalization, then Memory. Copy the list.
- **Custom instructions:** Settings, Personalization, Custom instructions. Copy whatever is there.

Paste both into one document called "What ChatGPT knows about me".

## Put it all in one folder

Make a folder called Claude in your Documents and put the unzipped export and that document in it. Then open Claude, give it the folder and ask what's in there. You decide what comes across. You'll probably find a lot of early test chats you don't need.

> Read the ChatGPT export in this folder. List the topics I've come back to more than once, the instructions I've given more than once, and anything that looks like a test I can leave behind. Don't copy anything with someone's name or address in it.

## Keep it on your computer

Your chats probably hold other people's details: names, addresses, the odd case or client. Keep the export on your own computer, don't email it around and don't upload the whole thing anywhere. Decide what goes into Claude, and leave anything with personal details out. While you're in Claude's settings, switch off training on your chats.

## When you forget how

If you only use a feature every few months, you'll forget how it works. Ask Claude. It knows its own menus and can tell you what's changed.

> I haven't used projects in Claude for a few months. Remind me how to start one, step by step, and tell me what's changed since.`,
  },
  {
    // From the session 1 handout (/eri-session-1), with the client, his files, his accounts, his
    // partner and the session dates taken out.
    slug: "your-ai-working-in-a-folder",
    title: "Your AI, working in a folder on your computer",
    excerpt: "Set up VS Code so ChatGPT or Claude works on the files in a folder you own: trusting the folder, installing Python, permissions, exact file paths and a new chat for each job.",
    date: "Dec 15, 2026",
    readTime: "5 min read",
    introCard: null as string | null,
    published: true,
    content: `In the ChatGPT or Claude app, your work sits in the app. Where are the files? What happens if the service goes down, or you stop paying? Work in a folder on your own computer instead and every file is there to see, in File Explorer or Finder, whatever happens to the subscription. VS Code is the free program that makes that easy, with ChatGPT (its extension is called Codex) or Claude in a panel on the right.

## Your screen in three parts

VS Code is made for programmers, so it starts in dark mode and looks a bit scary. Switch to a light theme first (File, Preferences, Theme) and it feels like any other program. You only need three parts of it:

- **Your files,** on the left. The folder you're working in.
- **A preview,** in the middle. Click a file to see it, PDFs included.
- **Your AI,** on the right. You type in the box at the bottom, like in the app.

The terminal at the bottom is where typed commands run. The AI uses it to install things and you can watch.

## A new folder, step by step

1. File, then Open Folder. Make a new folder for the job and select it.
2. VS Code asks whether you trust the folder. Say yes only for a folder that's yours and where you know what's in it. The AI can only work in folders you've trusted.
3. Drag files into the left panel. VS Code puts a copy in the folder.
4. Open the AI panel on the right and ask: "What's in this folder?"

## Why you need Python

The first time you ask about a PDF, the AI may say it can't read it because there's no Python on your computer. Python is the language ChatGPT and Claude use to write small programs, called scripts, that do jobs like pulling the text out of a PDF.

This matters because the two work differently. A script works like a calculator: same input, same answer, every time. The AI works like very good predictive text, so ask twice and you get two different answers, sometimes a wrong one. You want the AI for the thinking and the writing, and scripts for the jobs that have to come out the same every time.

Install the Python extension from Extensions (the cubes icon), let it install Python, restart VS Code and ask the AI to install what it needs to read your PDFs. It writes the script and keeps it in your folder, so it's yours. You do this once per computer. After that, if it can't open a file type, ask what it needs and let it install it.

## You decide what it may do

It asks before it installs anything or changes a file. A setting in the chat box decides how often: always ask, only ask when something looks unsafe, or full access to your computer and the internet without asking. Start with the first, move to the middle one once you're used to it, and leave full access alone. Press Esc and it stops.

## Point it at the exact file

In a folder of two files you can say "the land registry search". In a case folder with a thousand, the AI has to guess and it can guess wrong. Right-click the file, choose Copy Path, paste the path into the chat and then say what you want.

> C:\\Users\\you\\Cases\\land-registry-search.pdf  Read this file and tell me who the registered owner is, the title number and the date of the search.

## A new chat for each job

The context window is everything the AI holds in mind during one chat. Think of a new intern in a 30-minute briefing: by minute 30, what you said in minute 5 is hazy. Start a new chat for each new job and it begins with a clear head. Your old chats are still there to search.

## Save how you worked

When a chat goes well, ask it to write down how you did it, in the folder. Next time it reads that first and does the job your way.

> Go through the steps we took in this chat and save the way we worked into this folder as a skill, so you can do it the same way next time.

Over time each folder becomes a small app for one kind of work, with its files, its rules and the way you like it done.

## Keep your work private

Your files stay on your computer, but the thinking happens on OpenAI's or Anthropic's computers. On a personal plan, switch off training on your chats: in ChatGPT it's Settings, Data controls, Improve the model for everyone. Check the extension is signed in to the account you pay for. And type chatgpt.com or claude.ai straight into the address bar, because a search for "ChatGPT login" can take you to a lookalike site.`,
  },
  {
    // From the session 2 handout (/eri-session-2), with the client, his business, his skills'
    // names, his partner and the session dates taken out.
    slug: "chatgpt-history-into-claude-skills",
    title: "Turn your ChatGPT history into Claude skills",
    excerpt: "Months of ChatGPT chats already say how you like to work. Let Claude read them in plan mode and write that down as skills it reads by itself, then keep improving them.",
    date: "Dec 17, 2026",
    readTime: "6 min read",
    introCard: null as string | null,
    published: true,
    content: `If you've used ChatGPT for a few months, your chats already say a lot about how you work: the jobs you keep asking for, the tone you like, the sources you trust. Moving to Claude doesn't mean starting from scratch. Export your ChatGPT history, give it to Claude in a folder and ask it to turn what repeats into skills.

## Three things called Claude

People say "Claude" for three different things:

- **The brain:** Anthropic's computers, where the thinking happens. Other companies' apps can rent it, so seeing Claude's name in an app doesn't mean you're paying Anthropic. Sign up at claude.ai and nowhere else.
- **The app:** the desktop app, like the ChatGPT app. Good for quick questions across everything you do.
- **Claude Code in VS Code:** works on one folder at a time. Use this one for work.

In the app, Claude works across all your chats and subjects, so it fills gaps with guesses. In a folder it only sees that job's files and instructions, so it stays on the job.

## One folder where your AI work starts

Make a folder in Documents, something like AI projects, open it in VS Code with File, Open Folder and trust it. Keep it on your computer and back it up separately: a folder that syncs to the cloud as you work can get in the way. Drag your ChatGPT export (the zip file ChatGPT emails you) into it.

## Plan mode for big jobs

At the bottom of the Claude panel, next to the send arrow, you choose how much Claude asks before it acts. Auto mode gets on with it and still asks before anything big, like installing something. Plan mode asks you questions first and writes a plan before it does anything, so use it for big jobs. Turning a chat history into skills is a big job.

> Extract the zip file in this folder. It's my ChatGPT history. Look for how I like to work and the tasks I keep repeating, and propose skills you could write for me. Ask me which ones to build before you write anything.

Claude asks back with tick boxes: which skills, and where to save them. Then it shows the plan. You can say yes and let it run, approve each step or keep planning.

Two keys help here. Shift and Enter makes a new line, where Enter on its own sends the message. And the microphone lets you talk instead of typing: Claude copes well with the ums and stray words.

## Where skills live

A skill is a text file called SKILL.md in its own folder: instructions for one thing you do again and again. Claude reads it when what you ask matches what the skill is for.

- **Personal skills** live in your user folder, under .claude, then skills. Claude reads them in every session. Good for how you like answers, your writing voice or how you look up contacts.
- **Folder skills** live inside one project folder and only apply there. Your OSINT steps aren't needed when you're doing the accounts.

Above the skills sits CLAUDE.md, the file Claude reads at the start of every session. It's the place for standing notes, like "use Python whenever a job needs it, without me asking".

On Windows, press Windows and R, paste %USERPROFILE%\\.claude\\skills and press Enter to open your personal skills. Or ask Claude where they are.

## Read them, then change them

Open a SKILL.md and switch to Markdown Preview (the Text Editor drop-down at the top right of the middle panel) so the # headings and ** bold are easier to read. A prospecting skill might list where to look for contacts and what to give back. Add a website to that list and Claude looks there every time. It's your file: type into it like a Word document.

## Skills get better as you use them

Claude doesn't learn on its own between sessions. It learns when you tell it to.

> I liked how we worked just now. Save what you learned into the skill, show me the change, then save it.

> That's wrong: [what]. Fix the skill so it doesn't happen again.

Fixing the skill fixes every job after this one. Fixing the answer by hand only fixes this one.

The same idea works for anything you do. Put a year-end financial return, the exports from your accounting system and your letterhead in a folder, and ask Claude to describe how you do your accounts. That's what people mean by context: showing Claude what good looks like.

## Before real files go in

Your best examples are probably full of other people's names and addresses. Think of Claude as a subcontractor you'd be handing them to, one who can't sign an NDA. What would you need in place before you gave those files to a person?

Switching off training and keeping files in folders on your own computer is a start. For files full of personal details, the stronger answer is redaction that runs on a computer you control: names and addresses are swapped for placeholders like [PERSON 1] before Claude sees anything, and put back afterwards. Until that's in place, keep real case files out.`,
  },
  {
    // From the session 3 handout (/eri-session-3), with the client, his business, his accounts,
    // his mail provider, his spreadsheet and the session dates taken out.
    slug: "connect-claude-to-email-calendar-excel",
    title: "Connect Claude to your email, calendar and Excel",
    excerpt: "Connectors let Claude read your inbox and calendar, a scheduled task can rank your emails before you sit down, and Claude can work inside Excel. Start by deciding what it may see.",
    date: "Dec 21, 2026",
    readTime: "6 min read",
    introCard: null as string | null,
    published: true,
    content: `Claude is only as good as what you show it. Folders on your computer are one way in. The other is connecting it to the programs your work already lives in: email, calendar, chat and spreadsheets. Before you connect anything, it helps to know your way round the app and what each connection allows.

## Finding your way round the app

Everything is in the left panel of the Claude app:

- **Chat and Code.** The switch at the top. Chat works like ChatGPT. Code is folder work on your own computer.
- **Projects.** The app's version of folders: one per kind of work, with its own files and instructions.
- **Library.** What you've made (artifacts), your past conversations (chats) and jobs that run on a timer (scheduled).
- **Plugins.** Connectors link Claude to other programs. Skills are ready-made instructions you can switch on. The Small Business plugin alone has dozens, from invoice chasing to finding leads.

## Two kinds of agent

An agent is AI that does something: writes a file, reads your email, makes a spreadsheet. The first kind works when you ask: you type a request and it does the job there and then. The second kind runs without you: a scheduled task starts at the time you set and leaves you a summary to read.

Think of each one as a subcontractor. An admin assistant gets your inbox. An investigator might get your case system. You decide who gets what.

## Connectors, and what they're allowed to do

Go to Plugins, Connectors, pick one (Microsoft 365, Gmail, Slack) and add it. Then open its Permissions. Reading tools, such as reading email and your calendar, can be always allowed. Writing tools (drafting, sending, creating events, deleting) are set to ask you first, so a button appears in the chat before anything is sent or deleted. Leave it that way until you trust it.

To use a connector, say which program you mean:

> Use my email. What came in today, and is there anything I need to answer straight away?

> What meetings have I got this week?

## Which inbox Claude can see

Claude only sees the account you connect. A personal Microsoft account often connects straight away. A work address hosted elsewhere may not, unless it sits in Microsoft 365 or Google Workspace.

The cleanest setup is an address that only ever had work in it. If nothing about your tax, bank or family goes there, you can let Claude read all of it without worrying what else it might find.

## Your inbox, checked every weekday

In Library, Scheduled, you can set up an inbox triage: every weekday morning Claude looks at new emails, sums each up in a line and ranks them by urgency. Set the time to before you sit down, and use Run now to see it work.

The first run often finds nothing urgent, because it doesn't know what urgent means to you. Neither would a new assistant on day one. Add it to the task's instructions:

> Urgent means: a client waiting on a report, a deadline this week, a new instruction or a payment problem. Not urgent: newsletters, marketing and receipts.

Each time it ranks something wrongly, add a line.

## Claude in Excel

In Excel, open Add-ins, search for Claude, add it and sign in. The Claude button then sits in the ribbon and works on the workbook you have open. In its settings, switch on session logging: it adds a Claude Log sheet with every question and every change, so you can check or undo anything. The same add-in works in Word, PowerPoint and Outlook.

> Which jobs are still open but more than 30 days old? List them, don't change anything.

> Which finished jobs haven't I invoiced yet?

## Your bank: a copy, never a connection

Don't connect your bank. If you want help matching payments, export a statement for the last week and give Claude that, with your list of invoices:

> Here's my bank export for the last week and my list of invoices. Which have been paid and which are still outstanding? Don't change any files.

Claude will see the numbers in that export, so only do it if you're happy with that.

## Memory and artifacts

With memory on, a new chat no longer starts blank: Claude remembers what you've worked on and can search past chats. Turn it on under your name, Settings, Memory. Saving sensitive topics, such as health, is a separate switch.

Say "create an artifact" and Claude makes a document, spreadsheet, slides or a small website you can edit. You find them under Library, then Artifacts. Export them to Word or PDF, or share them by link. "Anyone with the link" means anyone, so nothing with a client's details goes into a shared link.

## Decide what's okay to connect

For each system, pick one of three answers:

- **Connect it:** your work inbox and calendar, team chat, a spreadsheet with logging on.
- **A copy only:** bank exports, and files full of personal details once the names have been taken out.
- **Keep it out:** anything you wouldn't hand to a subcontractor.

The answer can change as you build trust. What matters is that you made the decision, rather than finding out later what Claude could see.`,
  },
  {
    // From the handout every Praxis student gets (/six-questions). It names no client, so the
    // blog version is the same teaching with the diagrams written out as lists.
    slug: "six-questions-when-agents-do-the-work",
    title: "Six questions to ask yourself when agents do the work",
    excerpt: "You can hand an agent the work and a lot of the checking. You still answer for what comes out. Six questions, each with an example and a prompt to copy.",
    date: "Dec 15, 2026",
    readTime: "8 min read",
    introCard: null as string | null,
    published: true,
    content: `You can hand an agent the work, and a lot of the checking too. You still answer for what comes out. I saw these six questions on a slide this week and they're the best short list I've seen for keeping your own head in the job while the agent does the typing. Here they are with the examples and prompts I give my students.

They follow a job from start to finish. One comes before you ask, three when the agent says it's done, one before anything leaves your hands and the last one every month or so.

## 1. Did I estimate the answer before I asked?

Before you send the prompt, write down what you expect the answer to look like. You already know a lot about your own work: roughly how many customers pay late, what a normal month brings in, which files are old scans. Use that to estimate the answer, as a number, a range or just its shape. Without it, whatever comes back looks reasonable, because you have nothing to hold it up against. With an estimate, an answer that's off jumps out at you, and that's where you find out something about the work or about the agent.

Keep your estimate to yourself until it has answered. If you put it in the prompt, the agent tends to lean towards it.

An example from month end. You ask which customers are more than 60 days overdue. From who is usually late, you estimate four or five. The agent says eleven. You ask how it got there: it counted from the invoice date, and your terms count from the due date, 30 days later. Now the prompt says "60 days after the due date" and the answer is five.

> I expected [your estimate, and why]. Your answer is quite different. Walk me through how you got there, step by step, and show me the rows or pages you used.

## 2. What would have to be true for this to be wrong?

Ask an agent "are you sure?" and you'll get a yes. Its confidence is about how sure the sentence sounds. So turn the question round: list the ways the answer could be wrong and turn each one into a check the agent runs, with a result you can see.

Say the claim is "Q3 revenue is €412,300". It's wrong if:

- Some invoices are counted twice. Test: count unique invoice numbers against the number of rows.
- Credit notes weren't taken off. Test: list the credit notes on their own and reconcile the total to the bank.
- Some are in another currency. Test: list every currency in the file and how many of each.
- The dates are off. Test: show the earliest and latest invoice date it used.

In this example the second test finds two credit notes it didn't take off, €2,450. "Are you sure?" would never have found them.

> Before you give me your final answer, list three things that would have to be true for it to be wrong. For each one, run a check that would show it and give me the result. Don't tell me how confident you are.

## 3. The agent checked its own work. What did it check, and what did it miss?

Agents check their own work now and they'll tell you "all checks passed". Ask which checks. There are three levels:

- **It ran.** No errors, a file was saved.
- **It has the right shape.** Every column, every month, no blanks.
- **It's right.** The figures match the source you trust.

Most self-checks stop at the second level. An agent sorts a bank statement into categories and its test, "every row has a category", passes. But 80% of the rows are in "Other". Or it summarises a 40-page contract, checks that all 12 clauses are covered and gives the notice period as 30 days, when the amendment on page 38 makes it 90.

Two habits help. First, the chat that did the work is the worst one to check it, because it reads its own answer and agrees with it. Open a new chat, give it the output, the source and your scorecard, and ask it to say pass or fail on each check with the evidence. Second, test the test: copy a source file, change one figure, run the check on the copy and see if it notices. If it passes anyway, the check is only for show.

> List every check you ran. For each one, say what it proves and what kind of mistake it would not catch.

> You didn't write this. Check the output against the source using the checks in scorecard.md. For each check, say pass or fail and quote the evidence. Look hardest for mistakes that would get past a quick read.

## 4. What did the agent decide for me?

Every prompt leaves gaps and the agent fills them without telling you. "Write a friendly reminder to customers who are late paying" hides at least six decisions: which customers, late by how many days and from which date, partly paid or not, whether to mention the late payment fee, which language and whether it drafts the emails or sends them.

Ask it to list what it decided and where each decision came from. The ones marked "my guess" are the ones to read. When you'd want the same choice every time, put it in your rules file (AGENTS.md, or CLAUDE.md for Claude), so next time there's less to guess.

> List every decision and assumption you made in this work. Mark each one as from my instructions, from the files or your own guess.

For a big job, ask before it starts:

> Before you start, list the decisions this job needs. Ask me the ones that would change the result, and tell me what you'll assume for the rest.

## 5. Would I bet on this in front of the person who has to live with it?

That person might be the colleague who runs your spreadsheet next month, the client who reads your report, an auditor or you in six months. Before you hand it over, make sure you can answer four things without the agent: what it does, where the figures come from, what would break it and how to fix or re-run it.

The easiest way is to let it teach you back. It explains, then it quizzes you, and what you get wrong goes into a README in the folder for whoever comes next. Picture the spreadsheet that works out the VAT from the bank export. In August the bank adds a column, every figure shifts by one and your colleague is on their own. With a README that says "if the figures look odd, check the column order first", they fix it in ten minutes.

> Explain what you built as if I'll have to fix it on my own at month end. Then ask me three questions to check I understood. Don't give me the answers until I've tried.

## 6. What am I no longer practising?

Skills you hand over fade. That's fine for a lot of them. The risk is losing, without noticing, the skill you need to spot when the agent is wrong. Once a month, sort what you've handed over with two questions:

- If the agent got this wrong, would I notice? If not, keep doing it yourself.
- Will I need to do it on a day the agent can't? If so, practise it now and then. If not, let it go.

Reading the clause the whole deal turns on stays with you. Writing a formula or finding why something broke is worth a practice hour once a month: do it yourself first, then let the agent do it and compare. Formatting slides and renaming files can go.

> Look at what we've done together this month. List the kinds of task I've handed you. For each one, tell me what skill I'm no longer using, so I can decide which ones I want to keep.

## Start with one

Pick one question and ask it every time you get work back this week. I'd start with question 4, because it's one prompt and what comes back usually surprises people.`,
  },
  {
    // From a handout written for one company after a call (15 Dec 2026). The blog version drops
    // the company, its structure, its offices and its people, and keeps the teaching.
    slug: "ai-at-every-level-of-a-company",
    title: "AI at every level of a company",
    excerpt: "Your people already use AI, some of it on the side. Train the teams that do the work, give them one safe lab they have a say over and let the keen ones build, with a clear route from their lab to live.",
    date: "Dec 15, 2026",
    readTime: "7 min read",
    introCard: null as string | null,
    published: true,
    content: `Your people already use AI at work, and some of them use it on the side. In Microsoft's 2024 Work Trend Index, 75% of office workers said they use AI at work and 78% of those bring their own tools. So whatever your company has approved, a lot of work is already going into tools you can't see. Here's how I'd bring AI to every level of a company instead, from the programmes I run.

## Why now

- **People use it already.** Banning it pushes it further out of sight.
- **The law asks for it.** Since 2 February 2025, Article 4 of the EU AI Act asks every company that uses AI to make sure its people know enough about it for the way they use it. Training that's recorded is something you can show.
- **Your customers ask about it.** People who use AI every day talk about it from experience, and customers hear the difference.

## Train the teams that do the work

AI used to land in IT as a project. The tools now are made for people who write, sell, plan and answer questions all day, and the person who knows a job best is the one who can teach it to an AI. So the training goes to the teams, and IT's job changes.

- **The teams** use AI on their own work every day, write down how the job is done so AI can follow it, build small tools for their own team and teach the next team.
- **IT and legal** run the lab and the sign-on, write the data rules and check a tool before it goes live.
- **Leaders and managers** set one AI goal per team, protect the time to learn and show what worked, out loud.

The best tools I've seen built in my programmes came from someone in finance, operations or sales who was tired of doing a job by hand, with IT helping them get it live.

## One lab, safe and sovereign

A lab is where people try AI on real work without risk. The company runs it, on its own accounts, with rules everyone can read on one page. Sovereign here means three practical things.

- **You decide where the data lives.** Business plans that don't train on your data, kept in the EU where the vendor offers it.
- **You own the know-how.** The instructions, skills and examples people write are plain files in your own storage. Change the model next year and they come with you.
- **You can see what's used.** One sign-on and one list of approved tools, so you know who uses what and what it costs.

The data rules fit on one page as three colours:

- **Green, go ahead:** public information, your own drafts, general questions.
- **Amber, in the lab only:** internal plans, customer names and order history. Never in a personal account.
- **Red, ask first:** personal data about people, anything under an NDA, deal pricing, credit files. Only with a tool that's been through the check.

## Give people a say, and AI on the side goes away

People use their own AI at work when the approved one can't do what they need, or when it takes months to get anything approved. What works is a lab that's better than what they'd use at home, and a quick, open way to ask for more.

Set up a small AI group with one person from each team. Anyone who finds a tool or a job AI could do posts it in one shared channel. The group looks at requests every two weeks (the data, the cost, who benefits) and answers yes, or "not yet" with the reason and what would change it. A yes goes into the lab for everyone, with a short how-to from the person who found it.

Start with an amnesty. In week one, ask everyone which AI tools they already use and what for, with no blame attached. That list is the AI group's first agenda, and it tells you where the lab has to be better than what people use now.

## From lab to live: citizen developers

Some people go further than using AI and build tools for their team. Let them, with a clear route. A tool only ever moves forward through four places: my lab, the team lab, the check (someone who didn't build it signs it off) and live. More on that in [From your lab to something customers use](/blog/from-lab-to-live).

- **Everyone uses:** chat, the shared skills, the team's prompts, green and amber data in the lab.
- **One or two per team build:** small tools for their own team in the team lab, with a few hours a week protected and written into their goals.
- **With the check, tools go live:** IT and the owner of the job sign it off, and it gets a named owner.

## Goals for the first 90 days

Start with one team and measure from day one. Pick three jobs that take too long and time them now, by hand.

- **Week 1:** the amnesty, the lab open on company accounts, three jobs timed.
- **Day 30:** the first team trained, the AI group's first meeting, the data rules on one page.
- **Day 60:** one tool each person uses weekly, five shared skills in the team lab, the first tool through the check.
- **Day 90:** results shown to leadership, the second team starts, taught by the first.

How you'd know it's working: weekly users in the lab from the sign-on logs, requests answered within two weeks, tools live with a named owner, fewer tools on the amnesty list each month and hours saved on the three timed jobs.

## Help everyone say it

Every level should be able to say what AI does for them in thirty seconds, from their own work. A salesperson: "My team built a tool last month that cut our account prep from [an hour] to [ten minutes]. I can show you how." A colleague: "We've got our own lab now, so you can try it on real work without worrying about the data." The board: "We're training our own people first, with the time saved measured team by team." Put in your own numbers once you have them.`,
  },
  {
    // From a handout written for an investigator after a call about the case system she built
    // with Claude (15 Dec 2026). The blog version drops her, her firm, her clients, her
    // colleagues, her host and her sources, and keeps the teaching.
    slug: "secure-a-case-system-you-built-with-claude",
    title: "You built a case system with Claude. Lock it down, then let Claude in",
    excerpt: "An investigator built a system that does a day's searching in half an hour. Here's how I'd secure it layer by layer, and why an MCP server beats another screen for the analysts who use it.",
    date: "Dec 15, 2026",
    readTime: "7 min read",
    introCard: null as string | null,
    published: true,
    content: `More and more of the people I teach have built something real with Claude. This week it was an investigator with a case system for due diligence: cases come in by secure link, the system runs the searches, an analyst decides which profiles are really the subject, the report builds itself and gets hashed, sealed and checked by a second person before it goes to the client. A day's work becomes half an hour, with a person deciding at every step that matters.

What stops her rolling it out is the question every self-taught builder asks: have I covered everything? Here's what I told her.

## Two halves, two locks

Your system has two halves. The code is the machine, and GitHub keeps every version of it. The data is everything the machine finds about people, and it lives on your host, away from GitHub. People often think GitHub is their backup. It's a backup of the machine only. Lose the database and the cases are gone, however safe the code is.

## Lock it down, layer by layer

Work from the front door inwards.

- **Who can get in.** Two-factor sign-in at least. Passkeys are better: a fingerprint or face, nothing to type and nothing to phish. One account per person, never shared, so the log shows who did what. Then roles, so an analyst only sees the cases given to them.
- **The keys.** API keys are passwords for your paid accounts. They belong in your host's secrets store or a \`.env\` file on your laptop, never in the code. Check \`.gitignore\` keeps them and any case files out of GitHub, and ask Claude Code to search the whole git history, because a key committed once stays there. Any key you've ever pasted in a chat: cancel it and make a new one.
- **The server.** Know the region your app and database run in, keep your host's security report (most offer a SOC 2 report) in an offline compliance folder and check the database disk is encrypted.
- **The data itself.** A lawful basis for every case, a retention schedule where a person decides at 30 and 90 days whether to keep a case and why, and a DPIA. The ICO expects one before any biometric recognition such as a face search, and health details from a solicitor are special category data too. Later, encrypt the most sensitive fields inside the database.
- **Backups.** A daily backup of the database and the files, kept away from your host. An old spare computer is a good place for a second copy. Then restore it once into a test copy, because a backup you've never restored is a hope.
- **Testing.** Ask Claude Code to review the code for security in a separate folder first. That clears most of the easy problems cheaply. Then pay a professional for a penetration test with a written scope, because Claude checking its own work only goes so far.

## Stop building screens

Every analyst who joins has to learn your front end, and every new idea means another tab. An MCP server is a small program beside your app that gives Claude a short list of things it may do, such as "list my cases", "show me this case" or "check which sources are reachable". The analyst asks in plain English inside Claude, Claude asks your server and your server decides what comes back.

On a Claude Team plan the owner adds the connector once for the business and each analyst connects with their own login. A new idea is then often a new instruction to Claude, with no code to write.

## Make MCP safe for case data

An MCP server is a new door into your system, so it gets the same care as the front door.

- **The rules live in the server.** If "analysts only see their own cases" is only written in Claude's instructions, someone can talk Claude out of it. Put every rule in the server's code.
- **Everyone signs in as themselves,** with no shared key.
- **Read first, write later.** Start with tools that only read. Add tools that change things one at a time, each asking the analyst before it saves. Sealing a report or changing a sealed one stays with a person in the front end.
- **Hand back as little as the job needs.** Everything a tool returns goes to Anthropic, like anything else Claude reads.
- **Web pages are evidence, never instructions.** Investigation tools pull in pages written by strangers, and text on a page can be aimed at an AI. Keep the tools that fetch web content away from the tools that change or send things.
- **Log every call:** who, which tool, which case, when. It sits beside your hashes, so your provenance covers the AI steps too.
- **Case work on a business account,** under commercial terms with no training on your data.

When you're ready, open the project in VS Code and ask Claude Code to plan first:

> Use the mcp-builder skill. Plan, and don't build yet, a read-only MCP server for this case system with three tools. Each analyst signs in as themselves and only sees the cases assigned to them. Every rule is enforced in the server's code, never in instructions. Every call is logged. Tools hand back the least the job needs. Explain the plan in plain English, list the risks and tell me how I'd test it on an invented case.

More on how MCP works in [MCP: how Claude reaches your systems](/blog/mcp-how-claude-reaches-your-systems).

## Testing at scale without real cases

You can't test on real people's data just to see if the system copes. Split the test in two. For speed and the pipeline, ask Claude Code for a batch of invented cases and fake API answers, so nothing touches a real person and nothing costs credits. For the quality of the searches, use people who've agreed in writing (you, your team, friends), then the first real batch under a client's contract, checked case by case.

## Give every idea a place to wait

Self-taught builders get ideas from every podcast. Keep four columns: now, next, later and parked. Work on the first column only. A new idea goes on the parked list and stays out of the code until you've talked it through with someone. An always-on agent, a server at home, a fancier report builder: they'll all still be good ideas once the basics hold.`,
  },
  {
    // From a handout written for a new agency after an opening call (22 Dec 2026). The blog
    // version drops the agency, its founders, their countries, their projects and the prices,
    // and keeps the teaching.
    slug: "build-the-ops-manager-one-role-at-a-time",
    title: "Build the ops manager one role at a time",
    excerpt: "\"You are our operations manager\" is too big a job to hand an AI in one go. Break it into the jobs an ops manager does, build and test each one, then add something over the top to coordinate them.",
    date: "Dec 22, 2026",
    readTime: "5 min read",
    introCard: null as string | null,
    published: true,
    content: `This week I spoke to three people starting a small agency together. They want to run it lean from day one, with AI doing the back office so they can spend their time with clients and on the creative work. One of them said what a lot of people say to me: "I want an AI that's our operations manager." It's a good goal and a bad first prompt. Here's how I'd build it.

## Hand AI the back office, keep the creative work

People can tell when creative work comes from AI, and clients pay for the person behind it. So I use AI mostly for operations, and that gives the creative people more time for the work only they can do. A marketing team I work with still does its own design, then uses AI to upscale images or take one asset they got right and repeat it across 70 or 80 formats for another platform.

- **Hand it to AI:** sorting and drafting routine email, invoices and receipts, the bank balance and the weekly spend report, scheduling and reminders, notes from every call, resizing and translating work you've already signed off.
- **Keep it human:** the strategy and the first idea, the client relationship, the voice of the writing, deciding what's good enough to send and anything signed off in your name.

## Know the process first

A friend once took over the books of a small organisation that had fallen apart when the one person who ran them got ill. Piles of bank statements and invoices became numbered files matched to each line on the statement, then a shared folder the auditors could sample on their own, with no requests. Nobody would ever have asked AI for that system, and AI couldn't have known to build it. Once you know the process, AI can do much more of it for you. You still have to know it and set it up with care.

## Break the job into roles

An ops manager does different things at different times of the day, the month and the year. Write those down first. For a small agency the list might be:

- **Inbox:** sort, draft replies, flag what needs a person.
- **Money:** invoices in and out, receipts, the bank, what was spent last week.
- **Schedule:** meetings, reminders, what to prepare before each one.
- **Freelancers:** briefs, hours, who gets paid what and when.
- **Reports:** the week on one page, and the answer to "how much is in the bank?"

Build each role on its own, in its own folder, with its own instructions and a few examples of good. Test it on real work until it does the job every time. Only then add a coordinator over the top: something that can see every role and knows which one to call. If you start with the coordinator, every problem is tangled up with every other problem and you can't tell which part went wrong.

## Write the job description

If you hired a freelancer for one of those roles, you'd write a brief, say what good looks like and check the work as it comes in. Plenty of people have never had to manage anyone, so they skip all of that with an AI and the answers come back thin. Writing the job description is most of what I teach, and it works with whichever AI you use: ChatGPT, Claude, Mistral or a model on your own computer.

## Folders, then chats

Chat threads pile up. You ask a good question in one, ten weeks later you can't find it, and the AI has forgotten everything in it. I set people up with a folder on their own computer for each project and VS Code, the free program engineers use, so the AI reads the instructions, examples and files in that folder every time. A project in the Claude app does the same job with a limit on how much you can put in it. A folder has no limit, and it stays yours if you change AI next year.

## What you need

Less than you'd think. A normal laptop, a paid AI account and one folder per project. If you later want models running at home, a mid-range Mac already does a lot, a desktop with a good Nvidia card is a strong setup and plenty runs locally without a graphics card at all.

## Try it this week

Pick one role from your list. Write down how you do it today, step by step, the way you'd explain it to a new starter. Then put that page in a folder with two examples of good, and ask your AI:

> Read the instructions and examples in this folder. Before doing anything, tell me what you'd need from me to do this job every week, what you'd check before handing it back and where you think my instructions are unclear.`,
  },
];
