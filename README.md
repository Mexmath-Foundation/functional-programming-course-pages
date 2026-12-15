# Functional Programming: course site

The public site of the course "Functional Programming: Yet Another Way of Thinking about Programming", Kyiv School of Economics, spring semester 2026/2027.

The site is built with [Quarto](https://quarto.org).

## Contents

| File | What it is |
|---|---|
| `_quarto.yml` | Site configuration: title, navigation, theme |
| `index.qmd` | Home page |
| `syllabus.qmd` | The syllabus. This file is its source |
| `theme.scss` | The look of the site: fonts, colours, menu, tables, home page banner |
| `theme-dark.scss` | Colours of the dark mode |
| `styles.css` | Layout rules that do not depend on the colour theme |
| `diagrams.html` | A short script that keeps diagram text readable on small screens |
| `publish-workflow.yml` | GitHub Actions workflow that builds and publishes the site. Not active until it is moved (see Publishing) |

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

The site is published with GitHub Pages. There are two ways; pick one.

**From your computer.** Run:

```sh
quarto publish gh-pages
```

Quarto renders the site and pushes it to the `gh-pages` branch. In the repository settings on GitHub, Pages must use the `gh-pages` branch as the source.

**Automatically on every push.** Move the workflow into place and commit it:

```sh
mkdir -p .github/workflows
git mv publish-workflow.yml .github/workflows/publish.yml
```

In the repository settings on GitHub, set Pages to "GitHub Actions" as the source. After that every push to `main` publishes the site.
