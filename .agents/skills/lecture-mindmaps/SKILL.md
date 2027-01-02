---
name: lecture-mindmaps
description: Create, edit, or redesign interactive JSON Canvas 1.0 lecture mindmaps (NN-mindmap.canvas) for this Functional Programming course site. Use whenever asked to add, update, simplify, or fix a mindmap or concept overview diagram for a lecture or track.
---

# Lecture Mindmaps

Build clean, interactive **JSON Canvas 1.0** mindmaps (Obsidian Canvas–compatible) powered by the site's shared `canvas-viewer.html`.

## 1. Core Philosophy: Macro Overview, Not a Cheat Sheet

A mindmap shows the **big picture** of what the lecture studies — **subtopics and the conceptual connections between them**.

- **Do:** Use compact, **title-only cards** (one `### ...` heading per card, `height: 54–56`).
- **Don't:** Turn cards into cheat sheets. Do **not** cram definitions, bullet lists, rule sets, formulas, or examples into nodes.
- **Exception:** Only add extra detail or group boxes if the user explicitly asks for them.

## 2. Architecture & Placement

- Store the canvas next to its lecture page as `tracks/<track>/NN-mindmap.canvas` (e.g. `tracks/untyped-lambda-calculus/01-mindmap.canvas`).
- The site already wires up `canvas-viewer.html` and `resources: ["**/*.canvas"]` in `_quarto.yml`. Do **not** duplicate viewer CSS/JS inside lecture `.qmd` files.
- Place the section right **after** `## Check yourself` and **before** `## Sources and references`.
- Put **no explanatory prose paragraph** under `## Mindmap` — embed the canvas directly below the heading:

```markdown
## Mindmap

```{=html}
<div class="canvas-view" data-src="NN-mindmap.canvas" role="region" aria-label="Interactive mindmap of Lecture N"></div>
```
```

- Reference example: `tracks/untyped-lambda-calculus/01-mindmap.canvas`.

## 3. LaTeX & Section Links

- `canvas-viewer.html` normalizes `$...$`, `$$...$$`, `\(...\)`, and `\[...\]` into MathJax-compatible delimiters and falls back to KaTeX.
- Always write mathematical symbols in LaTeX (double-escaped inside JSON strings), e.g.:
  - `"### $\\lambda$-terms ($\\Lambda$)"`
  - `"### $\\alpha$-conversion"`
  - `"### $\\beta$-reduction & conversion"`
  - `"### $\\beta$-normal forms"`
- Give every card an `"href": "#exact-section-anchor"` linking to its exact section heading in the rendered HTML. Always verify anchors against `_site/.../NN-<lecture>.html` — do not guess slugs (especially with Unicode symbols like `λ`, `α`, `β`).

## 4. Layout & Visual Rules

- **Aspect ratio:** Aim for a wide ~`2:1` footprint (roughly `860–1000` × `420–500`) so it fits comfortably inside the `canvas-view` box at a readable zoom without shrinking text.
- **Flow:** Prefer a clean **2-row S-flow** (left → right on row 1, drop down, right → left on row 2) with small side-leaf nodes placed neatly above row 1 or below row 2.
- **No cramped groups:** Do **not** wrap columns in group boxes unless asked.
- **No scrollbars:** Size card `width` generously (`175–260px`) for the rendered title + LaTeX, and use `height: 54–56` for single-line `###` headings.
- **Spacing & routing:**
  - Leave generous gaps (`70–150px`) between connected cards so edge labels have breathing room.
  - Specify `fromSide` and `toSide` explicitly on every edge.
  - Ensure **zero overlapping node rectangles** and **zero edge crossings**.
- **Edge labels:** Keep labels short (1–2 words) describing *why* one subtopic leads to the next (e.g. `syntax`, `scope`, `rename safely`, `avoid capture`, `contracts`, `stops`, `loops`).
- **Color semantics (Obsidian codes `"1"`–`"6"`):**
  - `"3"` (amber/gold): framing / opening concept (e.g. *What is a calculus?*)
  - `"5"` (blue): syntax, structure, and scope
  - `"6"` (purple): renaming, conventions, and substitution
  - `"4"` (green): computation, reduction, and terminating outcomes
  - `"1"` (red): divergence, non-termination, or failure/looping outcomes
  - Keep colors consistent within each thematic cluster across lectures.
- **Visual tuning:** Use `quarto preview` and append `?edit=1` to the page URL to drag cards, resize them, and click **`Copy .canvas JSON`** for fine-tuning coordinates.

## 5. Verification Checklist

Before handing over, always run all of these checks:

1. **JSON validity & integrity:** Parse `NN-mindmap.canvas`, confirm no duplicate node IDs, confirm every edge's `fromNode` and `toNode` exist, and programmatically confirm **0 overlapping node bounding boxes**.
2. **Build:** Run `quarto render` — must exit with code `0` and no errors.
3. **Asset copy:** Confirm `_site/tracks/<track>/NN-mindmap.canvas` exists.
4. **Anchor check:** Parse all `id="..."` attributes from `_site/tracks/<track>/NN-<lecture>.html` and assert every `#anchor` in `NN-mindmap.canvas` exists.
5. **Repo rules:** Follow `AGENTS.md` — never commit or push to `main`. Report plainly what was checked and what was not checked (e.g. live browser preview, MathJax sizing, light/dark mode).
