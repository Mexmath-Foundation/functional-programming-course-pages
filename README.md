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
| `.github/workflows/publish.yml` | Builds and publishes the site on every push to `main` |
| `.github/workflows/check.yml` | Build check for pull requests |
| `publish-workflow.yml`, `preview-workflow.yml` | Drafts of the workflows that publish through the branch `gh-pages` and give every pull request a preview. Not active until they are moved (see "Switching the previews on") |
| `_ci/deploy-pages.sh`, `_ci/test-deploy-pages.sh` | The script that both workflows use to write a built site into `gh-pages`, and its tests |
| `_quarto-preview.yml`, `_ci/preview-head.html` | What a preview adds to every page: a "do not index" mark and a "Draft preview" note |
| `theme.scss`, `theme-dark.scss` | The look of the site: fonts, colours, menu, tables, labels, home page banner |
| `styles.css` | Layout rules that do not depend on the colour theme |
| `diagrams.html` | A short script that keeps diagram text readable on small screens |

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

The site is published with GitHub Pages at <https://mexmath-foundation.github.io/functional-programming-course-pages/>.

**Now.** The workflow in `.github/workflows/publish.yml` rebuilds and publishes the site on every push to `main`, in about a minute. In the repository settings on GitHub, Pages uses "GitHub Actions" as the source. This way of publishing replaces the whole site every time, so only `main` can be published.

**After "Switching the previews on" (below).** The built site is kept in the branch `gh-pages`, and Pages serves that branch:

| Folder in `gh-pages` | What it holds | Who writes it |
|---|---|---|
| the root | the site of `main` | `publish.yml`, on every push to `main` |
| `branch/<name>/` | the preview of one open pull request | `preview.yml`, on every push to the branch of the pull request |
| `branch/index.html` | the list of the previews that exist now | both, through `_ci/deploy-pages.sh` |

Nobody edits `gh-pages` by hand.

## Previews of pull requests

Every open pull request into `main` from a branch of this repository gets its own copy of the site, built from the branch merged into `main`.

### Where the render of a branch is

The address is the address of the site, then `branch/`, then the name of the branch with every `/` replaced by `-`:

| Branch | Address of its render |
|---|---|
| `track/untyped-lambda-calculus` | <https://mexmath-foundation.github.io/functional-programming-course-pages/branch/track-untyped-lambda-calculus/> |
| `fix/lecture-4-review` | <https://mexmath-foundation.github.io/functional-programming-course-pages/branch/fix-lecture-4-review/> |

The exact rule: every run of characters other than letters, digits, `.`, `_` and `-` becomes one `-`. To get the name for a branch, run `bash _ci/deploy-pages.sh slug <branch>`.

Three more ways to find it:

1. **In the pull request.** After the first build, `github-actions` writes a comment with the address. The address does not change while the pull request is open.
2. **The list of all previews:** <https://mexmath-foundation.github.io/functional-programming-course-pages/branch/>.
3. **In the repository:** the folder [`branch/` of `gh-pages`](https://github.com/Mexmath-Foundation/functional-programming-course-pages/tree/gh-pages/branch) has one folder per preview.

Inside a preview the pages have the same paths as on the site: the lecture `tracks/untyped-lambda-calculus/01-terms-and-reduction.qmd` is at `branch/<name>/tracks/untyped-lambda-calculus/01-terms-and-reduction.html`.

### When it appears and when it goes away

- A preview is built when the pull request is opened and after every push to its branch. It is on the site a few minutes after the run "Preview of a pull request" is green.
- It is deleted when the pull request is merged or closed. A reopened pull request gets it back.
- A branch without a pull request has no preview.

### What to keep in mind

- **Previews are public.** Anyone with the address can read a draft. Every page of a preview carries a "Draft preview" note with a link to the course site and asks search engines not to index it. Rule 2 of `AGENTS.md` holds for branches too: no exam task, solution or internal note in any branch of this repository.
- **A pull request with merge conflicts gets no preview.** GitHub does not start the workflow until the conflicts with `main` are resolved.
- **A pull request from a fork gets no preview.** Its build can still be downloaded from the check (below).
- **Two branches can give the same folder name** (`fix/a-b` and `fix-a/b`). Then the later build overwrites the earlier one. Rename one of the branches.
- The site itself cannot have a top-level folder named `branch`: the name is kept for the previews, and the publishing stops with an error if such a folder appears.

### Switching the previews on

Done once, by a person with admin rights. Until then the two workflow drafts in the root do nothing.

1. On a branch, move the drafts into place and merge the pull request:

   ```sh
   git mv -f publish-workflow.yml .github/workflows/publish.yml
   git mv preview-workflow.yml .github/workflows/preview.yml
   git commit -m "Publish through gh-pages and add previews of pull requests"
   ```

2. Wait for the run "Publish site" on `main` to finish. It creates the branch `gh-pages` with the site in its root. The site on the web does not change yet.
3. In the repository settings on GitHub, open Pages and set the source to "Deploy from a branch", branch `gh-pages`, folder `/ (root)`. From this moment Pages serves `gh-pages`.
4. If the run "pages build and deployment" fails with the message that `gh-pages` is not allowed to deploy, open Settings, Environments, `github-pages`, and add `gh-pages` to the deployment branches.
5. Open pull requests get their preview after their next push, or after they are closed and reopened.

To go back: set the Pages source to "GitHub Actions" again and restore the old `publish.yml` from the history.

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
