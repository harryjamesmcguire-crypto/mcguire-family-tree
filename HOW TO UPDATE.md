# How to update the McGuire family tree

This is the master. It lives at https://github.com/harryjamesmcguire-crypto/mcguire-family-tree and the website, https://harryjamesmcguire-crypto.github.io/mcguire-family-tree/, is made from it by `build.py`. Change things here and never in `site`.

Saving to `main` rebuilds the website by itself, usually within five minutes. If a check fails the website stays as it was, and the reason is under Actions on GitHub.

The old Claude artifact "McGuire family tree master" is retired. Nothing saved there reaches this tree.

## For a Claude chat
1. Add the repository to the chat with push access and clone it, or pull if it is already there. Always start from the newest `main`.
2. Make the change (below), run `python3 build.py`, and fix anything it stops on.
3. Commit with a line saying who was changed and why, `git pull --rebase`, build again if anything came in, and push to `main`. Several chats may be working at once: each person has their own file, so they rarely clash. Never force a push.
4. Wait for the Action to finish, then open the person on the website and look: `.../#p-ROW`, or `.../#p-ROW-lives` for a full life.

## What is where
- `stories/`: one text file for each person with a story or a picture. The number at the front of the name is their row number, which never changes.
- `pictures/`: every picture, once. The file name without its ending is the picture's name.
- `people.json`: the tree itself, one person per line: [row, name, dates or detail, certainty, sex, row of their child]. Certainty is d Documented, p Probable, b Published but not checked, u Not yet proven, l no label. Sex C is a couple.
- `records/`: the research records shown under Records. `links.json` says which passages belong to whom.
- `settings.json`: the website's address, which rows are kings, the family names on the whole-tree view, and the list of records.
- `page/`: the look and the workings of the page.
- `tools/`: what was used to bring everything over from the old Claude artifact on 29 December 2026.

## A story file

    # 36 Lt-Col. Henry S. C. Richardson

    Full life: yes
    Portrait: 36a
    Summary: The description on the Full lives page. See below.

    ## Who Henry was

    A paragraph, all on one line, with a blank line after it.

    [picture 36cr]
    Kind: O
    Caption: What the picture shows.
    Credit: Who made it and where it is kept.
    Source: https://the-page-it-came-from

    The next paragraph.

- A picture appears under whatever it follows in the file. Put it straight after the paragraph it belongs to.
- `## ` starts a chapter.
- A letter or a document set apart from the story has `> ` at the front of every line, with a bare `>` for an empty line. It is shown indented, with its line breaks kept.
- `Full life: yes` puts the person on the Full lives page and marks them everywhere. It needs a Summary, and should have chapters. Harry decides who has a full life.
- **The Summary is for somebody who has never heard of the person.** In plain sentences and in order: who they were, what they did, and the one or two things that matter most in the life, with enough said for each to make sense. No teasers, no neat last line, and nothing that only makes sense once the life has been read. Every statement in it must be in the life. Harry, 2 January 2027, called the first set of them “AI slop nonsense”.
- The chart on the Full lives page is made by itself from `people.json`. A new full life takes its place on it, and the line of the family it belongs to is joined up, without any other change.
- `Portrait` is the picture used on their card. Leave it out and the first suitable picture is used.
- Kind is L made in their lifetime, T tomb or monument, S seal or coin, M not from life, H their house, P a place, O an object or document, N from a newspaper.

### Notes and sources

**Everything that is added to the website says where it comes from.** Harry, 1 January 2027: “I just want that to be a feature for everything added to the website.”

- **Any new or changed paragraph, on any person's page, long or short, gets its note in the same push.** When a paragraph is corrected, its note is corrected too, and the list at the end if there is one.
- **A life written whole, full or short,** also ends with its list of sources. A page that only has a few notes does not need the list.
- A picture carries its own source, in its Credit and Source lines.
- `build.py` names every new or changed paragraph that has no note, under SOURCES. It does not stop, because a few need none: general history, a link between two scenes, or a paragraph that the note before it covers (say so in that note).
- Pages written before 1 January 2027 are not gone back over, except the full lives.

How a note is written:

    A paragraph of the story.

    [note]
    John to his mother, 3 June 1790, printed in *Richardson of Rossfad*, p. 106. [The book](https://where-it-is-free).

    The next paragraph.

At the very end of the file:

    [sources Newspapers and magazines]
    *Freeman’s Journal*, 1797 to 1838.
    [*The Irish Magazine*, 1811](https://where-it-is-free).

- A note goes straight after the paragraph it belongs to, one note to a paragraph. It is all on one line.
- **Never type a number.** The build numbers the notes afresh in each chapter, puts them folded at the chapter’s foot, and puts the small number at the end of the paragraph. So paragraphs and chapters can be moved, and the note goes with them.
- Each `[sources ...]` block is one heading in the list at the end of the life, with one source to a line. A source ends with a full stop.
- `*italics*` work in both, and in the paragraphs and picture captions of a story. They do not work in a chapter heading, a credit or the Summary. `[words](https://link)` work in notes and sources only. Link only to what is free to read.
- Cite the record itself: paper, date and page; archive and reference; book and page. If a passage rests on one witness, a family account or an inference, say so. If no source can be named, leave the note out.
- Notes are not counted as words of the story, and are not read aloud.
- **If a life is replaced, carry its notes over.** The build stops if there are fewer notes than last time.

## To add something
1. New person: add a line to `people.json` with an unused row number.
2. New or changed story: edit or make their file in `stories`.
3. New picture: put the file in `pictures` (letters, numbers and hyphens in the name; about 1,000 pixels wide is plenty) and add its block to the story.
4. Run `python3 build.py` (it needs `pip install pillow`). If it prints STOP it says which file is wrong, and nothing has been changed. It also stops if there are fewer people, pictures or stories than last time. Commit `last-build.json` with the change.
5. A small correction can also be made on GitHub itself: open the person's file in `stories`, press the pencil, and save.

## Rules
- Living people are not named, apart from those Harry has already agreed to.
- Birth, marriage, death and will entries are not shown as pictures, because they show nothing. Put what they say into the story.
- Change only the people you were asked to change. Always start from the newest copy of this folder.
