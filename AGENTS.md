# Rules for AI agents in this repository

This repository is the public site of the university course "Functional Programming". Students read everything that is merged into `main`.

Read `CONTRIBUTING.md` before you change anything. It is the source of truth for the structure of a track, the labels, the writing rules and the flow of a change. For a task on course materials, use the skill in `.agents/skills/course-authoring/`.

Rules that hold in every session:

1. Never commit to `main` and never push to `main`. Work on a branch; a person opens and merges the pull request.
2. Never put into this repository: exam tasks, reference solutions of homework, notes on how work is checked, or any internal note.
3. Do not change `syllabus.qmd`, a required or optional label, the "After this track you can" list or the status of a track unless the person asked for exactly that change.
4. Do not invent facts. A date, a name, a quote, a source or the statement of a theorem that you cannot check is written as `[\[TBD: what is missing\]]{.tbd}` and reported to the person.
5. Write the text in your own words, in English, with the words of the syllabus (track, exam slot, main part, Capstone Project). Copy nothing from books or papers except a short marked quote with its source.
6. Use only sources that you opened and read yourself, in English or Ukrainian. List them in "Sources and references" on the page that uses them. Tell the person about every source that is new to the course; the lecturer approves it in the review. Do not add a source silently.
7. Start a new track or lecture from `_templates/track/`. Do not rename or move a published page.
8. Before you say the work is done, run `quarto render`. It must finish without errors. Say plainly what you did not check.
9. One branch holds one lecture (its part of the synopsis may come with it), one synopsis, one track page or one fix.
