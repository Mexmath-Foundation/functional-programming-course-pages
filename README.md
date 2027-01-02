# Functional Programming: course site

The public site of the course "Functional Programming: Yet Another Way of Thinking about Programming", Kyiv School of Economics, spring semester 2026/2027.

The site is built with [Quarto](https://quarto.org).

## Writing for the site

Read [CONTRIBUTING.md](CONTRIBUTING.md) first: the structure of a track, the labels, the writing rules, and how a change gets to the site (a branch and a pull request, never a commit to `main`).

## Contents

| File or folder | What it is |
|---|---|
| `_quarto.yml` | Site configuration: title, navigation, theme, how drafts are shown |
| `index.qmd` | Home page |
| `syllabus.qmd` | The syllabus. This file is its source |
| `opening/`, `tracks/` | The opening lectures and the tracks, one folder per track (added as they are written) |
| `_templates/track/` | Templates of a track page, a lecture page, a synopsis and a homework page |
| `CONTRIBUTING.md` | The guide for authors |
| `AGENTS.md` | Rules for AI agents that work in this repository |
| `.agents/skills/course-authoring/` | The agent skill with the step-by-step flow |
| `pull_request_template.md` | The checklist shown in every pull request |
| `.github/workflows/publish.yml` | Builds and publishes the site on every push to `main`, and removes the published branches of closed pull requests |
| `.github/workflows/publish-branch.yml` | Publishes the branch of a pull request after the comment "publish branch" |
| `.github/workflows/deploy.yml` | The last step of both: puts the branch `gh-pages` on the web |
| `.github/workflows/check.yml` | Build check for pull requests |
| `_ci/deploy-pages.sh`, `_ci/test-deploy-pages.sh` | The script that stores a built site in `gh-pages`, and its tests |
| `_quarto-preview.yml`, `_ci/preview-head.html` | What a published branch adds to every page: a "do not index" mark and a "Draft preview" note |
| `theme.scss`, `theme-dark.scss` | The look of the site: fonts, colours, menu, tables, labels, home page banner |
| `styles.css` | Layout rules that do not depend on the colour theme |
| `diagrams.html` | A short script that keeps diagram text readable on small screens |
| `menu.html` | A short script for the left menu: the section names are in capitals, but λ stays λ |

## Preview on your computer

```sh
quarto preview
```

## Build

```sh
quarto render
```

The result is written to `_site/`, which is not kept in git.

## Publishing

The site is published with GitHub Pages at <https://mexmath-foundation.github.io/functional-programming-course-pages/>. The workflow "Publish site" rebuilds it on every push to `main`, in about two minutes.

A deployment to GitHub Pages replaces everything that is on the web. So the built pages are kept in the branch `gh-pages`, and every deployment sends the whole branch:

| Folder in `gh-pages` | What it holds | Who writes it |
|---|---|---|
| the root | the site of `main` | `publish.yml`, on every push to `main` |
| `branch/<name>/` | one published branch | `publish-branch.yml`, after the comment "publish branch" |
| `branch/index.html` | the list of the published branches | both, through `_ci/deploy-pages.sh` |

Nobody edits `gh-pages` by hand. In the repository settings on GitHub, Pages keeps "GitHub Actions" as the source.

## Publishing a branch

To read a branch on the web before it is merged, write this comment in its pull request:

```
publish branch
```

1. The comment gets an 👀 reaction: the work has started.
2. In about two minutes `github-actions` answers with the address, or with a link to the run if the build failed.
3. After new commits, write the comment again. The address stays the same. A browser may show the old version for up to 10 minutes: reload the page without the cache.
4. After the merge the published branch is removed, together with the publication of `main`. If the pull request is closed without a merge, it stays until the next publication of `main`. To remove it at once, run "Publish site" by hand: Actions, "Publish site", "Run workflow".

The address is the address of the site, then `branch/`, then the name of the branch with every `/` replaced by `-`. For example, `track/untyped-lambda-calculus` is published at `branch/track-untyped-lambda-calculus/`. Inside it the pages have the same paths as on the site. All published branches are listed at <https://mexmath-foundation.github.io/functional-programming-course-pages/branch/> (the page exists while there is at least one).

What to keep in mind:

- **A published branch is public.** Anyone with the address can read the draft. Every page carries a "Draft preview" note with a link to the course site and asks search engines not to index it. Rule 2 of `AGENTS.md` holds for branches too: no exam task, solution or internal note in any branch of this repository.
- **Who can do it.** Only people with write access to the repository. The same comment from anyone else does nothing.
- **What is published** is the last commit of the branch as it is, not merged into `main`. A branch with merge conflicts can be published too.
- **The comment must begin with "publish branch"**, in capital or small letters, and it must be a comment in the conversation of an open pull request, not a comment on a line of a file.
- **A branch of a fork is not published.** Its build can be downloaded from the check (below).
- **Two branches can give the same folder name** (`fix/a-b` and `fix-a/b`). Then the later one overwrites the earlier one. Rename one of the branches.
- The site itself cannot have a top-level folder named `branch`: the publishing stops with an error if such a folder appears.
- GitHub takes `publish-branch.yml` from `main` only. A change to it starts to work after the merge.

### Testing the deploy script

The script has its own tests; they need only git and take a few seconds:

```sh
bash _ci/test-deploy-pages.sh
```

It can also be run by hand against any git repository, without GitHub:

```sh
git init --bare /tmp/pages.git
quarto render
PAGES_REMOTE=/tmp/pages.git bash _ci/deploy-pages.sh publish _site
quarto render --profile preview
PAGES_REMOTE=/tmp/pages.git bash _ci/deploy-pages.sh preview _site my/branch
PAGES_REMOTE=/tmp/pages.git bash _ci/deploy-pages.sh remove my/branch
```

## Checks on pull requests

The workflow in `.github/workflows/check.yml` builds the site for every pull request into `main`. The built site can be downloaded from the run of the check (artifact `site-preview`, kept for 7 days); this also works for pull requests from forks.

To make the review a rule and not a habit, protect `main` in the repository settings on GitHub: require a pull request before merging, and require the check "Check that the site builds" to pass.
