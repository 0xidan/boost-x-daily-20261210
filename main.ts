// Entry record auditor for the make.fun bounty boost-x-daily-20261210-2000,
// "Boost make.fun's newest posts on X".
//
// The entry itself is four posts on X by @0xIdantrn, each quoting a
// different @makefunai post from this edition's pool, liked from the same
// account, carrying @makefunai, a make.fun link and its play code. The
// house scores the posts (2 per repost, 2 per quote, 1 per like); this
// program only guards the hand-in. It reads POSTS.json from the repository
// root, checks the list against the shape the bounty accepts, prints a
// short report, copies the file to the output directory byte for byte and
// exits 0. A list that breaks the shape exits 1 before anything is copied,
// so a bad hand-in fails here instead of at the house.
//
// X serves one post under several address spellings, so every address is
// first reduced to the (handle, id) pair it names. Faults caught:
//   - a post named twice, even under different spellings
//   - posts from more than one account, or from @makefunai itself
//   - more than four posts, or none at all
//   - an address that is not a post address at all
//   - a post id that is not a plain run of digits
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR
// stand in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const MAX_POSTS = 4;
const HOUSE_HANDLE = 'makefunai';

type PostRef = { handle: string; id: string; raw: string };

// Reduce one X address to the post it names, or null when the address is
// not a post address. Accepted hosts are x.com and twitter.com, with an
// optional www. or mobile. prefix; accepted paths are /<handle>/status/<id>
// and the /i/web/status/<id> shape, which names no handle.
function parsePostAddress(raw: string): PostRef | null {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return null;
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
  const host = url.hostname.toLowerCase().replace(/^(www\.|mobile\.)/, '');
  if (host !== 'x.com' && host !== 'twitter.com') return null;
  const parts = url.pathname.split('/').filter((part) => part.length > 0);
  if (parts.length === 3 && parts[1] === 'status') {
    return { handle: parts[0].toLowerCase(), id: parts[2], raw };
  }
  if (parts.length === 4 && parts[0] === 'i' && parts[1] === 'web' && parts[2] === 'status') {
    return { handle: '', id: parts[3], raw };
  }
  return null;
}

// Every fault in the list, in one pass, so a broken hand-in is fixed once
// rather than one refusal at a time.
function auditPosts(posts: unknown): string[] {
  const faults: string[] = [];
  if (!Array.isArray(posts)) return ['POSTS.json must hold {"posts": [...]}'];
  if (posts.length === 0) faults.push('the list is empty; name at least one post');
  if (posts.length > MAX_POSTS) {
    faults.push(`the list names ${posts.length} posts; at most ${MAX_POSTS} count`);
  }
  const seenIds = new Map<string, string>();
  const handles = new Set<string>();
  for (const entry of posts) {
    if (typeof entry !== 'string') {
      faults.push(`not an address: ${JSON.stringify(entry)}`);
      continue;
    }
    const ref = parsePostAddress(entry);
    if (ref === null) {
      faults.push(`not an X post address: ${entry}`);
      continue;
    }
    if (!/^\d+$/.test(ref.id)) {
      faults.push(`post id is not digits only: ${entry}`);
      continue;
    }
    const earlier = seenIds.get(ref.id);
    if (earlier !== undefined) {
      faults.push(`post ${ref.id} is named twice: ${earlier} and ${entry}`);
    } else {
      seenIds.set(ref.id, entry);
    }
    if (ref.handle === HOUSE_HANDLE) {
      faults.push(`a post by @${HOUSE_HANDLE} itself never counts: ${entry}`);
    } else if (ref.handle !== '') {
      handles.add(ref.handle);
    }
  }
  if (handles.size > 1) {
    faults.push(`posts come from ${handles.size} accounts (${[...handles].join(', ')}); one account only`);
  }
  return faults;
}

function main(): void {
  const source = join(BOT_DIR, 'POSTS.json');
  let parsed: { posts?: unknown };
  try {
    parsed = JSON.parse(readFileSync(source, 'utf8')) as { posts?: unknown };
  } catch (err) {
    console.error(`POSTS.json could not be read from ${BOT_DIR}: ${(err as Error).message}`);
    process.exit(1);
  }
  const faults = auditPosts(parsed.posts);
  if (faults.length > 0) {
    for (const fault of faults) console.error(`FAULT: ${fault}`);
    process.exit(1);
  }
  const posts = parsed.posts as string[];
  mkdirSync(OUTPUT_DIR, { recursive: true });
  copyFileSync(source, join(OUTPUT_DIR, 'POSTS.json'));
  console.log(`boost-x-daily-20261210-2000: ${posts.length} post(s) handed in`);
  for (const post of posts) console.log(`  ${post}`);
  // X ids grow with time, so the list reads oldest first when the ids
  // ascend. Order changes no score; it only keeps the record readable
  // against the pool, whose floor post every answered post follows.
  const ids = posts.map((post) => BigInt(parsePostAddress(post)?.id ?? '0'));
  const ascending = ids.every((id, i) => i === 0 || id > ids[i - 1]);
  console.log(ascending ? '  ids ascend, oldest first' : '  note: ids are not in time order');
}

main();
