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
    Summary: One or two sentences for the Full lives page.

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
- `Full life: yes` puts the person on the Full lives page and marks them everywhere. It needs a Summary, and should have chapters. Harry decides who has a full life.
- `Portrait` is the picture used on their card. Leave it out and the first suitable picture is used.
- Kind is L made in their lifetime, T tomb or monument, S seal or coin, M not from life, H their house, P a place, O an object or document, N from a newspaper.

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
