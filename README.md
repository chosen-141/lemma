# Lemma

[Open Lemma](https://chosen-141.github.io/lemma/) to explore research projects in mathematics, computer science, AI/ML and astronomy. Each starter project has a question, background reading, a workspace, contribution tasks and a public notes section. Check the literature before claiming novelty. Credit earlier work and describe any AI assistance.

The [project gallery](https://chosen-141.github.io/lemma/#projects) includes 60 starter projects, 15 per field. There are 48 guided investigations and 12 interactive labs. Projects are prompts for research, with no guarantee of novelty or open status.

## Write and publish

[Open the public library](https://lemma-open-research.nayakartik2008.chatgpt.site/#library) to browse without an account. Use Write to publish a project, article, paper, code sample, discussion or update. Save works, follow authors and reply to posts. Unpublished manuscripts stay in the current browser on the publishing site. Guests receive a public byline linked to a random key in local storage. Clearing site data or changing browsers loses editing access to published guest posts. Anyone with access to that browser profile can edit those posts. Download a copy of your drafts before clearing site data.

Papers support PDF attachments up to 5 MiB. Paste source code or link to a repository. Editing creates a citable version and keeps earlier versions public. Avoid sensitive information in files and metadata. Published work is self-posted and may be unreviewed.

GitHub Pages serves the gallery and public reader. The editor and byline links open the hosted application with managed identity, database storage and file storage. The publishing directory contains the API, schema, migration and isolated service tests. Run `cd publishing && node scripts/publication-check.mjs` with Node 24. The route depends on the host’s trusted identity helper and Cloudflare bindings. Never trust raw identity headers on an unprotected origin. The older GitHub issue workflows below remain available separately.

## Run locally

Open index.html or run `python3 -m http.server 8080` from this directory. This is a static app with relative URLs and hash navigation. There is no build step. Keep main and the GitHub Pages branch gh-pages in sync. Change the asset version in index.html on each release.

## Starter projects

| Field | Workspaces |
| --- | --- |
| [Mathematics](https://chosen-141.github.io/lemma/#field/math) | Distinct subset sums, Collatz trajectories, union closure |
| [Computer science](https://chosen-141.github.io/lemma/#field/cs) | Comparison sorting, network signatures, matrix multiplication counts |
| [AI / ML](https://chosen-141.github.io/lemma/#field/ai) | Answer revision, length generalization, inference budgets |
| [Astronomy](https://chosen-141.github.io/lemma/#field/astronomy) | Simulated transits, transit forecasts, orbital distances |

These are starting points for investigations. The tools run locally. AI workspaces accept evaluation counts and budgets. They do not run models. Astronomy uses an illustrative, deterministic signal and simplified estimates. For observational work, check the linked archive and document the dataset, units and time standard. All landscape illustrations are AI-generated.

## Contributing

- Save project adds a shortcut in this browser. Revisit your work in Notebook. Inputs persist while switching tabs in this session. Use Save as draft and then Save draft to store a calculation locally.
- Start a project opens the public editor. Draft for GitHub saves a local draft. Include the question, a first task and a reference. Shared community projects get a discussion and research notes. Custom computational tools require a code contribution.
- Share draft opens a preview. Continue to GitHub sends the draft to GitHub. Keep the metadata line and submit the prefilled issue to publish under your account. Select Refresh community to fetch new posts.
- Build on this creates an editable note with a parent issue reference. Use GitHub comments for replies. A reviewed label indicates human review. Check the reasoning and issue history independently.
- Notebook uses local storage shared by sites on the same origin. Avoid secrets. Export a JSON copy before clearing browser data.

## Implementation

experiments.js defines the gallery, teaser questions, cover positions and paired examples. Each example calls the corresponding workspace function. The templates and field registry are in projects.js. Starter data, examples and computations are in data.js, guide.js, projects.js and labs.js. Preserve field indexes and stable IDs when editing. Monthly focus rotates on a UTC calendar. Old problem links and archived boards remain accessible. app.js manages routing, drafts and interaction. pages.js renders the catalog and notebook. community.js reads up to 1,000 recent public GitHub issues and pull requests combined and ignores pull requests and unrelated issues. Anonymous API rate limits apply. GitHub handles authentication and moderation for issues. Lemma accepts guest publications and preserves existing author identities.

## Tests

Install Python Playwright and Chromium, then run `python3 tests/browser.py` and `python3 tests/publishing.py`. Optionally point CHROMIUM_PATH to a browser executable. The suite stubs GitHub, checks all twelve previews and workspaces, verifies the issue handoff without posting, and exercises small screens and GitHub outages.

## Collaboration and competitions

Use Tasks to track work on one device. Each task opens a tailored brief through **Use AI**. A team suggestion, introduction, discussion thread or result becomes public after you submit the corresponding GitHub issue. GitHub contributor listings reflect open Lemma issues. Public Lemma profiles are managed separately. Closing all your entries removes you from those directories after a refresh. Existing GitHub history remains public. Use **Share calculation** in any starter workspace to copy a reproducible link. This exposes the inputs to anyone with the link.

[Competitions](https://chosen-141.github.io/lemma/#competitions) are ongoing and free. There are no cash awards. The browser scores each submission again, excludes invalid entries and retains the best score per GitHub username. Ties share rank. Moderators can close an entry on GitHub or apply the reviewed label to record review of a research note. This is an honor system with no identity verification beyond GitHub. The research results page links to an external Lean editor for formal checks.

## Local agent tools

See [Agents](https://chosen-141.github.io/lemma/#agents) for setup instructions. Copy a brief into your own chat, or download lemma-mcp.cjs and run it with Node.js 20 or later as a local MCP server over stdio. No dependencies or credentials are needed. The connector provides list_projects, project_brief, run_experiment, score_entry and draft_note for the starter projects. It has no publishing, network or notebook access. Never include secrets in a brief. Inspect community content and agent output before acting on it.

After editing calculators, projects or the connector source, rebuild the downloadable copy with `node build-connector.cjs`. Run `python3 tests/research.py` alongside the browser suite. It checks the MCP protocol, scoring, public reading and private drafts, direct experiment links and responsive navigation. The public data fixtures stay local.

## Gallery and experiments

Open More beside How it works for fields, competitions, people, agents, results, search and the optional dark theme. On smaller screens these links are in the mobile menu. Use Ctrl+K or Command+K for quick search. The featured gallery supports swiping, mouse dragging and keyboard navigation. Project cover transitions use the browser View Transitions API where available. Reduced motion settings disable these effects.

**Pin for comparison** keeps a baseline in the current tab. Change a value, drag a slider or select another example, then restore the baseline to reproduce the first calculation. Hover or drag across the simulated transit and Collatz plots, or use their arrow keys, to read individual values. Run `python3 tests/interactions.py` for gallery, chart and comparison checks.

## Discovery and project learning

Use **Help me choose** for suggestions by field and activity, or switch the catalog between grid and list views. A guided project has a short concept check and a research plan. A lab has a browser calculator and a worked reading guide. Click **Tasks** to save a private note, download Markdown or use the hosted editor to prepare an update. A private note stays local until you deliberately publish. The GitHub Pages and hosted origins have separate local notebooks.

Stable IDs connect the project metadata, exercises, public posts, notebook records and downloadable connector. The connector includes all 60 briefs. Only the 12 labs accept calculator inputs. Add guided projects to catalog.js and a matching primer, question and answer in insights.js. The [image credits](https://chosen-141.github.io/lemma/#credits) list NASA and all Pexels sources. The 12 guided cover sheets group the fields in catalog order. Rebuild the local connector and run the five browser suites, including tests/discovery.py, before release.
