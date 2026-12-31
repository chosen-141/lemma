# Lemma

[Open Lemma](https://chosen-141.github.io/lemma/) to explore research projects in mathematics, computer science, AI/ML and astronomy. Each starter project has a question, background reading, a workspace, contribution tasks and a public notes section. Check the literature before claiming novelty. Credit earlier work and describe any AI assistance.

The [project gallery](https://chosen-141.github.io/lemma/#projects) puts a short experiment on every starter project. Switch between two examples, then use **Edit these inputs** to continue in the workspace. The cover images are AI-generated illustrations and the charts use the inputs shown.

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

- Join project adds a shortcut in this browser. Revisit your work in Notebook. Inputs persist while switching tabs in this session. Use Save as draft and then Save draft to store a calculation locally.
- Start a project creates a draft. Include the question, a first task and a reference. Shared community projects get a discussion and research notes. Custom computational tools require a code contribution.
- Share draft opens a preview. Continue to GitHub sends the draft to GitHub. Keep the metadata line and submit the prefilled issue to publish under your account. Select Refresh community to fetch new posts.
- Build on this creates an editable note with a parent issue reference. Use GitHub comments for replies. A reviewed label indicates human review. Check the reasoning and issue history independently.
- Notebook uses local storage shared by sites on the same origin. Avoid secrets. Export a JSON copy before clearing browser data.

## Implementation

experiments.js defines the gallery, teaser questions, cover positions and paired examples. Each example calls the corresponding workspace function. The templates and field registry are in projects.js. Starter data, examples and computations are in data.js, guide.js, projects.js and labs.js. Preserve field indexes and stable IDs when editing. Monthly focus rotates on a UTC calendar. Old problem links and archived boards remain accessible. app.js manages routing, drafts and interaction. pages.js renders the catalog and notebook. community.js reads up to 1,000 recent public GitHub issues and pull requests combined and ignores pull requests and unrelated issues. Anonymous API rate limits apply. GitHub handles authentication and moderation.

## Tests

Install Python Playwright and Chromium, then run `python3 tests/browser.py`. Optionally point CHROMIUM_PATH to a browser executable. The suite stubs GitHub, checks all twelve previews and workspaces, verifies the issue handoff without posting, and exercises small screens and GitHub outages.

## Collaboration and competitions

Use Tasks to track work on one device. Each task opens a tailored brief through **Use AI**. A team suggestion, introduction, discussion thread or result becomes public after you submit the corresponding GitHub issue. The People and Team directories reflect contributors with open Lemma issues. Closing all your entries removes you from those directories after a refresh. Existing GitHub history remains public. Use **Share calculation** in any starter workspace to copy a reproducible link. This exposes the inputs to anyone with the link.

[Competitions](https://chosen-141.github.io/lemma/#competitions) are ongoing and free. There are no cash awards. The browser scores each submission again, excludes invalid entries and retains the best score per GitHub username. Ties share rank. Moderators can close an entry on GitHub or apply the reviewed label to record review of a research note. This is an honor system with no identity verification beyond GitHub. The research results page links to an external Lean editor for formal checks.

## Local agent tools

See [Agents](https://chosen-141.github.io/lemma/#agents) for setup instructions. Copy a brief into your own chat, or download lemma-mcp.cjs and run it with Node.js 20 or later as a local MCP server over stdio. No dependencies or credentials are needed. The connector provides list_projects, project_brief, run_experiment, score_entry and draft_note for the starter projects. It has no publishing, network or notebook access. Never include secrets in a brief. Inspect community content and agent output before acting on it.

After editing calculators, projects or the connector source, rebuild the downloadable copy with `node build-connector.cjs`. Run `python3 tests/research.py` alongside the browser suite. It checks the MCP protocol, scoring, public reading and private drafts, direct experiment links and responsive navigation. The public data fixtures stay local.

## Gallery and experiments

Open the four-square menu beside Notebook for competitions, discussions, people, agents, results, search and the optional dark theme. On smaller screens these links are in the mobile menu. Use Ctrl+K or Command+K for quick search. The featured gallery supports swiping, mouse dragging and keyboard navigation. Project cover transitions use the browser View Transitions API where available. Reduced motion settings disable these effects.

**Pin for comparison** keeps a baseline in the current tab. Change a value, drag a slider or select another example, then restore the baseline to reproduce the first calculation. Hover or drag across the simulated transit and Collatz plots, or use their arrow keys, to read individual values. Run `python3 tests/interactions.py` for gallery, chart and comparison checks.
