# How to write for this site

This guide is for everyone who prepares course materials: the lecturer, the teaching assistants and the AI agents they work with. It defines what a track looks like on the site and how a change gets there.

If something here disagrees with the [syllabus](syllabus.qmd), the syllabus is right and this guide has to be fixed.

## 1. What this repository is

This is the public site of the course. Students read it. Every change merged into `main` is published within a few minutes.

Three things never go into this repository:

- exam tasks, in any form;
- reference solutions of the homework;
- notes on how homework and exams are checked, and any other internal note.

They live in the internal repository. Worked examples and "check yourself" questions with their answers are part of the lecture notes and do belong here.

## 2. Folders

```
index.qmd, syllabus.qmd        home page and syllabus
opening/                       the opening lectures, which belong to no track
tracks/<track>/                one folder per track
    _metadata.yml              settings for every page of the track (draft status)
    index.qmd                  the track page
    01-<lecture>.qmd           one page per lecture, numbered in the order of the track
    synopsis.qmd               the synopsis: all the theory of the track in compact form
    homework.qmd               the homework statement
    <picture files>            pictures sit next to the page that uses them
_templates/track/              the templates: copy this folder to start a track
```

The opening lectures that have a page are numbered from 1. The first lecture of the course, "Introduction to the course", is about the syllabus. It has no page and is not counted.

Folder names of the tracks: `algebraic-data-types`, `recursive-functions`, `untyped-lambda-calculus`, `typed-lambda-calculus`, `computability`, `turing-machines`, `lean`, `compilers`.

The path of a file is the address of the page. Once a page is published, do not rename or move it.

The menu on the left is built from the folders: a new track or lecture appears in it by itself. Two places have to be updated by hand when a track is added: the "Tracks" menu of the top bar in `_quarto.yml`, and the list of published tracks on the home page, `index.qmd`. When a lecture is added, link it in two places: in the section "Lectures" of its track page, and under its track in the same list on the home page. Its part of the synopsis (section 5) comes in the same pull request or later, before the release of the track. Then replace the marks "TBD: link to the track" for this track on the other pages by real links.

## 3. The track page

Start from `_templates/track/index.qmd`. The sections, in this order:

| Section | What it holds | Always present |
|---|---|---|
| Track card | Status, required or optional, lectures, homework, exam, Capstone Project, prerequisites, what the track opens | yes |
| After this track you can | The skills the exam asks for, one per line, each labelled required or optional | yes |
| The question of this track | A gentle introduction: one question or puzzle that a school student can follow, and why it matters. No formal definitions | yes |
| A short history | Five to seven lines: who, when, what changed. Links to the historical overview in `opening/` | when it helps |
| Lectures | The lectures of the track with their labels | yes |
| Synopsis | One sentence and a link to `synopsis.qmd`; a TBD mark until that page exists | yes |
| Homework | One paragraph and a link to `homework.qmd` | if the track has homework |
| Capstone Project | One paragraph and a link | if the track has one |
| Applications and where it goes next | What the fundamentals are used for, in the course and outside it. The opening question is answered here | when it helps |
| Common mistakes | Mistakes students make often, each with a correction | when it helps |
| Change log | Changes made after the release | after release |
| Sources and references | Sources used on the track page itself, for example in "A short history". The sources of a lecture are listed on the lecture page | if the page uses a source |

Compilers (no homework, no exam) and Algebraic data types (no exam) use the short form: leave out what does not apply.

"After this track you can" is the contract for the exam: it says what the exam asks a student to do. The synopsis (section 5) holds the theory that these skills need. With the list and the synopsis a student must be able to prepare for the exam without attending a lecture. Write each skill as something a student does on paper: "reduce a λ-term to its normal form", not "understand reduction".

## 4. The lecture page

Start from `_templates/track/01-lecture.qmd`. At the top: the label, the estimated time, the link to the recording and the skills the lecture trains. Then the subtopics. Each subtopic repeats one block:

1. **Motivation.** Why the next definition is needed. Two or three sentences.
2. **Definition** or statement, in a "Definition" box, ending with a `*Source: ...*` line naming the exact section, definition or theorem number.
3. **Worked example.** A problem with its full solution, shown at once, ending with a `*Source: ...*` line (the exact example/exercise, or `Course notes` citing the definition or theorem it applies).
4. **Try it.** An interactive widget, when one exists for the subtopic.
5. **Check yourself.** A question with the answer hidden until the reader opens it, ending with a `*Source: ...*` line (the exact example/exercise, or `Course notes` citing the definition or theorem it applies).

Not every subtopic needs all five. A subtopic with a definition and no worked example is not finished.

Every lecture page ends with the section "Sources and references". It lists the learning materials, resources and references of that lecture: one line per source, with the author, the title, the year, a link where one exists, and what the lecture takes from it. The syllabus has no list of learning materials and sends students to this section, so it is always present and always has this name. It carries no Required or Optional label.

The three kinds of practice have fixed names. Use these names and no others:

| Name | The solution is | Purpose |
|---|---|---|
| Worked example | shown at once | to show how it is done |
| Try it | computed by the page | to experiment |
| Check yourself | hidden until opened | to test oneself before the homework |

The site is static: it cannot receive or store an answer. Do not promise students that anything on a page is "submitted" or "checked by the lecturer".

## 5. The synopsis

Every track has one synopsis: the page `tracks/<track>/synopsis.qmd`. Start from `_templates/track/synopsis.qmd`.

The synopsis holds all the theory of the track in compact form. By the amount of material it is enough to prepare for the exam. It does not explain: the explanations, the examples with solutions and the side thoughts are in the lectures, and every part of the synopsis links to its lecture.

**What goes in**

| Item | Form |
|---|---|
| Notation | One table at the top of the page: every symbol of the track and what it means |
| Definition | The definition in full, in the same words as in the lecture |
| Theorem, lemma, law | The exact statement, with its name. The proof only if a skill of the track asks to prove it, and then as numbered steps |
| Method or algorithm | Numbered steps |
| Formula or rule | The formula, with the conditions under which it holds |
| Example | At most one short example for an item, without commentary, and only where the item is hard to read without it |
| Code | Only where the code is the theory itself, for example the Lean 4 form of a definition |

**What stays out:** motivation, history, anecdotes, comparisons, side remarks, explanations of why something holds, worked examples, "Try it" widgets, "Check yourself" questions, pictures that only illustrate. The test for a sentence: if it answers "why do we need this?" or "how did people come to this?", it belongs to the lecture.

**Rules**

1. **One section per lecture, one subsection per subtopic**, in the order of the lectures. Each section starts with a link to its lecture page.
2. **Required means "can be on the exam".** Every subsection carries one label. The Required subsections together are exactly the theory that the required skills of "After this track you can" need: nothing that the exam can ask is missing, and nothing is labelled Required that the exam does not ask. The Optional subsections are the condensed theory of the optional skills and subtopics. The label of a subsection agrees with the label of the subtopic it condenses.
3. **Nothing new.** Every item of the synopsis is on a lecture page of the track. The synopsis and the lecture say the same thing: a change of a definition or of a statement is made on both pages in one pull request.
4. **Complete on paper.** Students print the synopsis. Nothing is hidden behind a click and nothing is interactive: no collapsed blocks, no widgets.
5. **Short.** As a guide, the part of one lecture fits on one or two printed pages. If it is longer, it explains.
6. **Ready by the release.** The part of a lecture comes in the pull request of the lecture or later, and the synopsis is complete before the track is released (section 9). Once a lecture has its part, a pull request that changes the lecture changes that part too. A lecture that has no page yet has no part in the synopsis.

The synopsis has no "Sources and references" section: it takes everything from the lecture pages, and they list the sources.

The synopsis covers its track only. The topics of the opening lectures that can appear in an exam (section 6) are not repeated in it.

A track without an exam has a synopsis too. Its labels are those of its lectures.

## 6. Labels

**Required and optional.** Every skill in "After this track you can", every lecture, every subtopic and every subsection of the synopsis carries one label:

```
[Required]{.label .required}
[Optional]{.label .optional}
```

Put the label on its own line right under the heading, not inside the heading. A label on a subtopic must agree with the label of the skill it trains. Which tracks and parts are required is decided in the syllabus, not here.

**Topics for required exams.** The opening lectures belong to no track and have no exam of their own, so they are neither required nor optional. An opening lecture with topics that can appear in the exams on the required tracks carries this label in its first line:

```
[Topics for required exams]{.label .required}
```

Right under that line the page lists these topics, each with a link to its section. The full list and the expected level are in the syllabus, under "Topics of the opening lectures", and the lists on the pages must agree with it. Whoever prepares an exam on a required track (Recursive functions, Untyped λ-calculus, Typed λ-calculus) may include these topics, although they are not in the "After this track you can" list of the track.

**Draft and release.** The status belongs to the track as a whole.

| Status | Meaning | How it is set |
|---|---|---|
| Draft | The track is being written. Students can read it, every page shows a "Draft" banner, and the track is not open for exams | `draft: true` in `tracks/<track>/_metadata.yml`, and "Draft" in the track card |
| Release | The lecture notes and the homework statement are published. By the syllabus, the track is open for exams from the release date | `draft: true` removed, and "Released on <date>" in the track card |

Only the lecturer releases a track. See section 9.

## 7. Writing rules

- **Language.** English.
- **Words.** Use the words of the syllabus: track, lecture, homework, exam, exam slot, main part, optional tasks, Capstone Project, Wolkov points, office hours. A unit of the course is a track, never a "topic" or a "module".
- **Rules of the course.** Do not restate a rule of the course on a track page. Link to the section of the syllabus.
- **Own words.** Write the text yourself. Nothing is copied from a book or a paper, except a short quote that is marked as a quote and has its source.
- **Sources.** A source goes into a page only if you opened it and read the part you use. Sources are in English or Ukrainian. List every source in "Sources and references" on the page that uses it, and name the sources that are new to the course in the pull request: the lecturer approves each of them in the review. Do not cite a source for something it does not say.
- **Facts.** Check every date, name and statement of a theorem against a source. If you cannot check something, write a TBD mark and do not guess.
- **Not decided yet.** Mark it: `[\[TBD: what is missing\]]{.tbd}`.
- **Formulas.** LaTeX: `$...$` in a line, `$$...$$` on its own line.
- **Code.** Python and Lean 4 only, in fenced blocks with the language name. Code in the notes must run.
- **Diagrams.** Mermaid. A decision is a hexagon. For each decision write the "no" line and its box before the "yes" ones, so that "yes" is drawn on the right.
- **Links.** Link to other tracks with relative paths, for example `../recursive-functions/index.qmd`. A link to a page that does not exist yet is replaced by a TBD mark.
- **Pictures.** Next to the page that uses them, with a text description for readers who cannot see the picture.
- **Widgets.** Plain HTML and JavaScript inside the page. A widget works without any outside service and collects no data.

## 8. How a change gets to the site

Nothing is committed to `main` directly.

1. **Branch.** Start from the current `main`. Name the branch `track/<track>/<what>` for new material (for example `track/computability/lecture-1`) or `fix/<what>` for a fix.
2. **Write.** One pull request holds one lecture (its part of the synopsis may come with it), or the synopsis of one or more lectures, or one track page, or one fix. Small pull requests are reviewed quickly.
3. **Preview.** Run `quarto preview` and read your pages in the browser, in light and in dark mode, at a desktop width and at a phone width. Run `quarto render` once at the end: it must finish without errors. To read the pages on the web, or to show them to someone, write the comment "publish branch" in the pull request (see [README.md](README.md), "Publishing a branch").
4. **Pull request.** Push the branch and open a pull request into `main`. Fill in the checklist that appears in it.
5. **Review and merge.** The lecturer reviews and merges. A teaching assistant may merge a small fix without waiting for a review.
6. **Published.** A few minutes after the merge the change is on the site.

A small fix is one of these: a typo, a broken link, formatting, wording that does not change the meaning, an obvious slip in a formula or in a code example. Everything else is not a small fix. In particular: a change of a label, of the "After this track you can" list, of the status of a track, a new or removed section, or a change in the synopsis that changes what a definition or a statement says.

## 9. Releasing a track

The lecturer releases a track when all of this is true:

- every required lecture of the track has its page, and every subtopic has its label;
- every skill in "After this track you can" is trained by at least one subtopic;
- the synopsis has the part of every lecture of the track, its Required subsections cover every required skill, and it agrees with the lecture pages;
- the homework statement is published, if the track has homework;
- no TBD mark is left in the required parts;
- the reference solutions and the exam tasks exist in the internal repository.

The release is one pull request: remove `draft: true` from `_metadata.yml`, write "Released on <date>" in the track card, and add the first line of the change log.

After the release the exam is written against the published notes; the synopsis is part of them. Every later change, a small fix included, gets a line in the change log of the track page: the date and what changed.

## 10. Working with an AI agent

Agents may be used to draft and to check. The person who opens the pull request has read every line of it and answers for it.

- `AGENTS.md` in the repository root holds the rules an agent follows in every session.
- `.agents/skills/course-authoring/SKILL.md` is the skill with the step-by-step flow. It refers to this guide and does not repeat it.

If the guide and the skill disagree, the guide is right and the skill has to be fixed.
