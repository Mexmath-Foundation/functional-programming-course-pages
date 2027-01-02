---
name: course-authoring
description: Write or change pages of the Functional Programming course site, namely track pages, lecture notes, synopses and homework statements, in the structure the course uses and through a branch and a pull request. Use when asked to start a track, add or edit a lecture, write or update a synopsis, add a homework page, fix a page, or prepare the release of a track.
---

# Course authoring

## Goal

Produce course pages that follow `CONTRIBUTING.md` exactly, on a branch that a person can review and merge.

`CONTRIBUTING.md` in the repository root is the source of truth. Read it at the start of every task. This skill gives the order of work; it does not repeat the rules.

## Before any task

1. Read `CONTRIBUTING.md` and `AGENTS.md`.
2. Read the "Tracks" and "Lecture plan" sections of `syllabus.qmd` for the track you work on: whether it is required, how many lectures it has, whether it has homework, an exam and a Capstone Project.
3. Check that you are not on `main`. If you are, create the branch first (names are in `CONTRIBUTING.md`, section 8).
4. Ask the person for what only they can give: the outline of the lecture, the list of skills for the exam, the sources to use. Do not make these up.

## Task: start a track

1. Copy `_templates/track/` to `tracks/<track>/`, with the folder name from `CONTRIBUTING.md`, section 2.
2. Keep `draft: true` in `_metadata.yml`.
3. Fill in the track card from the syllabus. Leave what is not decided as a TBD mark.
4. Write "After this track you can" from the list the person gave. Each skill is one action a student performs on paper, with its label and its own anchor.
5. Write "The question of this track". No formal definitions; a school student must be able to follow it.
6. List the lectures with their labels. A lecture that has no page yet is listed without a link.
7. Keep `synopsis.qmd` with its opening paragraph and an empty "Notation" table. Remove the sample lecture section: a lecture gets its part when its page is written.
8. Remove the sections that do not apply and every template comment.
9. If the line `- auto: tracks` in `_quarto.yml` is still commented out, uncomment it, so that the track appears in the menu.

## Task: write a lecture

1. Copy `_templates/track/01-lecture.qmd` to `tracks/<track>/NN-<short-name>.qmd`.
2. Fill in the top: label, estimated time, recording (a TBD mark until it exists), the skills trained, as links to the anchors on the track page.
3. For each subtopic of the outline write the block: motivation, definition, worked example, try it (only if a widget exists), check yourself — with a `*Source: ...*` line at the end of every definition/statement, worked example, and check-yourself box naming the exact section, definition, theorem, or exercise.
4. Give each subtopic its label. It must agree with the label of the skill it trains.
5. Solve every worked example and every "check yourself" question yourself and verify the result. For code, run it. For a reduction or a proof, check each step.
6. Add the lecture to the "Lectures" list of the track page.
7. Fill in "Sources and references" at the end of the lecture page: every source you used, each one opened and read by you. Tell the person which of them are new to the course.
8. Ask the person whether the part of this lecture in `synopsis.qmd` is written now or later. If now, do the next task. If the lecture already has its part there, bring it in line with the lecture in any case.

## Task: write or update the synopsis

The rules are in `CONTRIBUTING.md`, section 5. If the track has no `synopsis.qmd` yet, copy `_templates/track/synopsis.qmd`.

1. Read the lecture page. List its definitions, statements, methods, formulas and new notation, subtopic by subtopic. Take nothing from memory or from another source: the synopsis holds only what the lecture says.
2. Write one section for the lecture, with a link to its page, and one subsection per subtopic, with the label of that subtopic.
3. Write each item in its form: a definition in the words of the lecture, a statement exactly and with its name, a method as numbered steps, a formula with its conditions. A proof only if a skill of the track asks to prove the statement.
4. Add the new symbols to the "Notation" table.
5. Remove everything that explains: motivation, history, anecdotes, side remarks, worked examples. Keep at most one short example for an item, and only where the item is hard to read without it.
6. Check the Required part against "After this track you can": go through the required skills one by one and name the subsections that hold the theory each of them needs. Report every required skill that is not covered and every Required subsection that no required skill needs. Do not change a label to make the two agree: that is the lecturer's decision.
7. Check that nothing is collapsed or interactive and that the page reads when printed.
8. When a lecture that has its part in the synopsis changes later, change that part in the same pull request.

## Task: fix a page

1. Decide whether it is a small fix (the definition is in `CONTRIBUTING.md`, section 8). Tell the person which it is.
2. Make only the change asked for.
3. If the track is released, add a line to its change log.

## Task: prepare a release

1. Go through the conditions in `CONTRIBUTING.md`, section 9, one by one, and report each as met or not met. You cannot see the internal repository: ask the person about the reference solutions and the exam tasks.
2. If all are met and the person confirms, make the release change described there. Otherwise list what is missing and change nothing.

## Before you hand over

1. Run `quarto render`. Fix every error and every warning about a missing link or file.
2. Search your pages for leftover template comments and for TBD marks; list the TBD marks for the person.
3. Go through the checklist in `pull_request_template.md`.
4. Commit on the branch with a message that says what changed. Do not push to `main` and do not merge.
5. Report: the files you changed, what you verified and how, and what you could not verify.

## Constraints

- Do not commit to `main`.
- Do not write exam tasks or homework solutions into this repository, even when asked. Say that they belong in the internal repository.
- Do not change the syllabus, a label, a skill list or a status unless that is the task.
- Do not invent sources, dates, names, quotes or statements of theorems.
- Do not copy text from books or papers.
