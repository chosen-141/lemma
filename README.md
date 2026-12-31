# Lemma

An open research workspace for mathematics, computer science and AI/ML.
Find an open question, investigate a small case, submit a conjecture or build on an existing approach. Partial results and counterexamples are welcome. Credit prior work and describe any AI assistance.

## Start

Open index.html or run `python3 -m http.server 8080` in the project directory. No build, credentials or environment variables are required. The app uses relative assets and hash routes, so it works in the /lemma/ subdirectory.

## Publishing

Use the public chosen-141/lemma repository with Issues enabled. Push the site files at the root of main, then select Settings → Pages → Deploy from a branch → main → / (root). Check the deployment at https://chosen-141.github.io/lemma/ and test Refresh community. Updating the repository name also requires updating the repository constant and Pages link in app.js.

## Research workflow

- Problems contains nine starting questions, with references and suggested methods in data.js. Read the cited material and check current literature before claiming novelty. The AI experiments are proposed investigations.
- Conjectures and approaches are local drafts until you choose Share draft and submit the issue on GitHub. GitHub receives the draft when you follow the prefilled link. The first line is structured metadata. Keep it intact. Anyone can read public posts.
- Forking creates an editable note with a parent issue reference. Discussion takes place on GitHub. A reviewed label signals human review, not formal proof. Check the edit history after changes. Add the label only after reviewing the content.
- Grid challenge ranks valid point placements for each grid size. The browser rechecks all triples by their integer determinant. Small examples are practice, not new bounds on the general problem.
- Monthly project rotates across the index by UTC month. Work on the underlying problem persists across months.
- Notebook saves local data in browser storage on the same origin. Export JSON to keep a copy. Other sites on the same GitHub Pages origin may access that storage. Do not store secrets.

## Scope

The app reads the latest 1,000 public issues and pull requests combined, skips pull requests and ignores unrelated issues. Anonymous GitHub API rate limits apply. Refresh after publishing. GitHub handles authentication, moderation, account attribution and comments. The site does not execute submitted code. Posts are plain text. Use links for larger artifacts. There is no paid infrastructure, hosted inference, or server-side proof checker.

## Tests

Install Python Playwright and its Chromium browser, then run `python3 tests/browser.py` from the repository root. Optionally set CHROMIUM_PATH to the Chrome executable. Tests stub GitHub requests, never submit issues, and exercise responsive layout, validation, drafts, forks and offline behavior.

## Interface structure

The home page offers a short guided example or direct access to the problem list. Each of the nine starter problems has a plain-language introduction, an interactive example and a separate technical question. A correct example never counts as a research result.

The site uses deferred scripts in dependency order to support local files and GitHub Pages without a bundler. The index loads the animation, starter data, guided examples, page templates, grid checker and community integration before app.js starts routing. Keep the stable problem IDs in data.js and guide.js in sync. Existing hash links, notebook data and the GitHub issue format remain compatible.

Run the browser suite before release. The tests cover all nine examples, mobile navigation, preserving a selected example on refresh, conflict lines, hints and the GitHub publication handoff. Bump the asset versions in index.html when releasing a change.
