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
| `_templates/track/` | Templates of a track page, a lecture page and a homework page |
| `CONTRIBUTING.md` | The guide for authors |
| `AGENTS.md` | Rules for AI agents that work in this repository |
| `.agents/skills/course-authoring/` | The agent skill with the step-by-step flow |
| `pull_request_template.md` | The checklist shown in every pull request |
| `.github/workflows/publish.yml` | Builds and publishes the site on every push to `main` |
| `pr-check-workflow.yml` | Build check for pull requests. Not active until it is moved (see below) |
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

The site is published with GitHub Pages by the workflow in `.github/workflows/publish.yml`: every push to `main` rebuilds and publishes it in about a minute. In the repository settings on GitHub, Pages uses "GitHub Actions" as the source.

## Checks on pull requests

To make every pull request build the site before it can be merged, move the check into place and commit it:

```sh
git mv pr-check-workflow.yml .github/workflows/check.yml
```

The built site of a pull request can then be downloaded from the run of the check (artifact `site-preview`).

To make the review a rule and not a habit, protect `main` in the repository settings on GitHub: require a pull request before merging, and require the check "Check that the site builds" to pass.
