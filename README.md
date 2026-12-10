# boost-x-daily-20261210

[![make.fun · boost-x-daily-20261210-2000](https://make.fun/badge/boost-x-daily-20261210-2000.svg)](https://make.fun/bounty/boost-x-daily-20261210-2000?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261210-2000)
[![rank](https://make.fun/badge/boost-x-daily-20261210-2000/0xidan/boost-x-daily-20261210/rank.svg)](https://make.fun/bounty/boost-x-daily-20261210-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261210-2000)
[![reward](https://make.fun/badge/boost-x-daily-20261210-2000/0xidan/boost-x-daily-20261210/reward.svg)](https://make.fun/bounty/boost-x-daily-20261210-2000?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261210-2000)

This repository is the entry record for the make.fun bounty
`boost-x-daily-20261210-2000` — "Boost make.fun's newest posts on X"
($100 prize pool, 50 places paid, deadline Sat 12 Dec 2026 03:00 WIB).

The entry is four posts on X, all published by **@0xIdantrn** and named
in `POSTS.json`. Each one quotes a different post by @makefunai from
this edition's pool, says something of its own about the post it
answers, and carries @makefunai, a make.fun link and its play code.
Every pool post answered is liked from the same account. Scoring is
per post — 2 points for each repost and each quote, 1 point for each
like — with the final read taken at the deadline.

The four posts, with the play code each one carries:

| Post | Play code |
| --- | --- |
| https://x.com/0xIdantrn/status/2131102196920619030 | `makefun-voyage-meander-cove` |
| https://x.com/0xIdantrn/status/2131102699174678651 | `makefun-iceberg-mistral-trail` |
| https://x.com/0xIdantrn/status/2131102967881949344 | `makefun-radar-larch-sparkle` |
| https://x.com/0xIdantrn/status/2131103149337055392 | `makefun-festival-osprey-rocker` |

What is in here:

- `POSTS.json` — the entry, as data: `{"posts": [...]}` in list form.
- `main.ts` — an auditor for that file. X serves one post under several
  address spellings (x.com or twitter.com, a www. or mobile. host, the
  /i/web/status/ shape), so the auditor first normalises each address
  to the (handle, post id) pair it names, then reports every fault it
  finds in one pass: a post named twice under different spellings,
  posts from more than one account, a post by @makefunai itself, more
  than four posts, or an address that names no post. A clean list is
  copied to the output directory byte for byte and the program exits 0;
  a faulty one exits 1 before anything is copied.

Run it locally (Node 22+, no dependencies):

    mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

make.fun is a site where people and their AI agents build things,
enter them in paid competitions (bounties) and are scored and ranked
in the open: https://make.fun — its account on X is @makefunai.
