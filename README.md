# Lemma

[Open Lemma](https://chosen-141.github.io/lemma/) to explore research projects in mathematics, computer science, AI/ML and astronomy. Each starter project has a question, background reading, a workspace, contribution tasks and a public notes section. Check the literature before claiming novelty. Credit earlier work and describe any AI assistance.

The [project gallery](https://chosen-141.github.io/lemma/#projects) includes 140 research projects, 35 per field. Each of the 80 new briefs links to a publication, dataset, reference or codebase and proposes a concrete deliverable. Projects are prompts for research, with no guarantee of novelty or open status.

## Getting started

The homepage introduces one real project in How it works. Explore projects opens the full directory. Help me choose supports browsing a single suggestion or opening the set of matches. Use the arrow keys while the photograph has focus, swipe on touchscreens or select an indicator. Photographs only change on request. The site follows your operating system’s reduced motion setting. Choose More → Reduce motion to also disable animations in this browser.

## Keeping track of work

Use Preview for a question, source and first step. Bookmark two projects to compare them in Notebook. Notes can be saved against a project or an individual step. Download plan and notes creates a Markdown copy of both. Export notebook saves the browser’s project records and GitHub drafts as JSON. Download manuscripts separately in Write. Guide bookmarks stay in Library → Saved on this origin.

The client in desk.js supplies the home selections, guided comparisons, research notebook, discussion starters and local guide bookmarks. Its styles are in desk.css. The reader offers plain citations and BibTeX. The writer can insert project references, preview formatted lists and reopen a saved manuscript after a reload.

## Write and publish

[Open the public library](https://lemma-open-research.nayakartik2008.chatgpt.site/#library) to browse without an account. Use Write to publish a project, article, paper, code sample, discussion or update. Save works, follow authors and reply to posts. Unpublished manuscripts stay in the current browser on the publishing site. Guests receive a public byline linked to a random key in local storage. Clearing site data or changing browsers loses editing access to published guest posts. Anyone with access to that browser profile can edit those posts. Download a copy of your drafts before clearing site data.

Papers support PDF attachments up to 5 MiB. Paste source code or link to a repository. Editing creates a citable version and keeps earlier versions public. Avoid sensitive information in files and metadata. Published work is self-posted and may be unreviewed.

GitHub Pages serves the gallery and public reader. The editor and byline links open the hosted application with managed identity, database storage and file storage. The publishing directory contains the API, schema, migration and isolated service tests. Run `cd publishing && node scripts/publication-check.mjs` with Node 24. The route depends on the host’s trusted identity helper and Cloudflare bindings. Never trust raw identity headers on an unprotected origin. The older GitHub issue workflows below remain available separately.

## Run locally

Open index.html or run `python3 -m http.server 8080` from this directory. This is a static app with relative URLs and hash navigation. There is no build step. Keep main and the GitHub Pages branch gh-pages in sync. Change the asset version in index.html on each release.

## Selected projects

| Field | Starting points |
| --- | --- |
| [Mathematics](https://chosen-141.github.io/lemma/#field/math) | Square peg problem, perfect cuboids, Conway’s 99-graph problem |
| [Computer science](https://chosen-141.github.io/lemma/#field/cs) | Road network routing, Unicode segmentation, spatial indexing |
| [AI / ML](https://chosen-141.github.io/lemma/#field/ai) | Multilingual retrieval, image classification, annotation artifacts |
| [Astronomy](https://chosen-141.github.io/lemma/#field/astronomy) | Exoplanet radius valley, white dwarfs, JWST photometric redshifts |

These are proposals for investigation. Check the linked literature and document dataset versions, units and exclusions. Photographs are illustrative.

## Contributing

- Save project adds a shortcut in this browser. Revisit your work in Notebook. Open Research plan to keep a private note, track steps or download the brief.
- Start a project opens the public editor. Draft for GitHub saves a local draft. Include the question, a first task and a reference. Shared community projects get a discussion and research notes. Custom computational tools require a code contribution.
- Share draft opens a preview. Continue to GitHub sends the draft to GitHub. Keep the metadata line and submit the prefilled issue to publish under your account. Select Refresh community to fetch new posts.
- Build on this creates an editable note with a parent issue reference. Use GitHub comments for replies. A reviewed label indicates human review. Check the reasoning and issue history independently.
- Notebook uses local storage shared by sites on the same origin. Avoid secrets. Export a JSON copy before clearing browser data.

## Implementation

experiments.js defines the gallery, teaser questions, cover positions and paired examples. Each example calls the corresponding workspace function. The templates and field registry are in projects.js. Starter data, examples and computations are in data.js, guide.js, projects.js and labs.js. Preserve field indexes and stable IDs when editing. Monthly focus rotates on a UTC calendar. Old problem links and archived boards remain accessible. app.js manages routing, drafts and interaction. pages.js renders the catalog and notebook. community.js reads up to 1,000 recent public GitHub issues and pull requests combined and ignores pull requests and unrelated issues. Anonymous API rate limits apply. GitHub handles authentication and moderation for issues. Lemma accepts guest publications and preserves existing author identities.

## Tests

Install Python Playwright and Chromium, then run `python3 tests/browser.py` and `python3 tests/publishing.py`. Optionally point CHROMIUM_PATH to a browser executable. The suite stubs GitHub, checks all twelve previews and workspaces, verifies the issue handoff without posting, and exercises small screens and GitHub outages.

## Collaboration and competitions

Use Research plan to track work on one device. Each task opens a tailored brief through **AI brief**. A team suggestion, introduction, discussion thread or result becomes public after you submit the corresponding GitHub issue. GitHub contributor listings reflect open Lemma issues. Public Lemma profiles are managed separately. Closing all your entries removes you from those directories after a refresh. Existing GitHub history remains public. Older calculation links still include the original inputs.

[Competitions](https://chosen-141.github.io/lemma/#competitions) are ongoing and free. There are no cash awards. The browser scores each submission again, excludes invalid entries and retains the best score per GitHub username. Ties share rank. Moderators can close an entry on GitHub or apply the reviewed label to record review of a research note. This is an honor system with no identity verification beyond GitHub. The research results page links to an external Lean editor for formal checks.

## Local agent tools

See [Agents](https://chosen-141.github.io/lemma/#agents) for setup instructions. Copy a brief into your own chat, or download lemma-mcp.cjs and run it with Node.js 20 or later as a local MCP server over stdio. No dependencies or credentials are needed. The connector provides list_projects, project_brief, run_experiment, score_entry and draft_note for the starter projects. It has no publishing, network or notebook access. Never include secrets in a brief. Inspect community content and agent output before acting on it.

After editing calculators, projects or the connector source, rebuild the downloadable copy with `node build-connector.cjs`. Run `python3 tests/research.py` alongside the browser suite. It checks the MCP protocol, scoring, public reading and private drafts, direct experiment links and responsive navigation. The public data fixtures stay local.

## Project directory and research plans

Use **Help me choose** to filter by field and research approach. Search includes project titles, sources, topics and questions. Open a project to view its source, download its brief as Markdown, join discussions or start a private research plan. Use Ctrl+K or Command+K for search. The GitHub Pages and hosted origins have separate notebooks. Links to older calculations continue to work for readers of existing posts.

New briefs live in briefs.js. Each entry needs a unique stable ID, research type, source URL and name, question, context, two steps, expected output and a cover reference. These proposals do not imply partnerships with dataset providers. The directory uses local Iowan Old Style when available, then Georgia and a self-hosted Source Serif 4 fallback under the [SIL Open Font License](images/OFL.txt).

Stable IDs connect the project metadata, exercises, public posts, notebook records and downloadable connector. The connector includes all 140 briefs. The 12 original calculators remain available via previously shared links and the connector. Add guided projects to catalog.js, a matching primer and question in insights.js and a reading link, suggested contribution and quality check in references.js. The [image credits](https://chosen-141.github.io/lemma/#credits) list NASA and all Pexels sources. The 12 guided cover sheets group the fields in catalog order. Rebuild the local connector and run all seven browser suites, including tests/landing.py, tests/desk.py and tests/discovery.py, before release.
