# Working on this repository

A personal profile page and a small blog, published on GitHub Pages under `/Profile/`.

## Privacy comes first

- The repository and its full history are public. Commit nothing that Rona has not approved for publication.
- Never commit contact details, personal or family details, information about other people, documents, drafts, or anything copied from a private chat or file.
- Show Rona the exact list of files and any new text before you commit, and wait for her yes.
- Run `npm run check` before each commit. Do not bypass the hook, and do not loosen `lib/private.mjs` to make a check pass.
- Never write a real private value into a test, a pattern, a commit message or an issue.
- Commit with the account's GitHub noreply address.

## Content

- Use the words Rona wrote. Do not invent facts, numbers, dates, quotes or posts.
- `site/index.html` is the profile. Do not reword or restyle it unless she asks.
- Posts live in `posts/`; the format is in `PUBLISHING.md`. Once a post is public, keep its file name.

## Commands

- `npm run check`: privacy check and tests
- `npm run build`, then `npm run check:built`: build into `dist/` and check local links
- `npm run dev`: build and preview on this computer
