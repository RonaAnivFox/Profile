# Publishing

## Add a post

Create `posts/my-post-name.md`. The file name becomes the address, so use lowercase English letters, digits and hyphens.

```
---
title: The title
description: One sentence for the list and for link previews
date: 2027-01-05
lang: en
---

The text, in Markdown.
```

Optional settings: `tags: one, two`, `cover: media/my-post-name/cover.png` and `coverAlt: what the cover shows`. The cover appears above the title and in link previews.

Use `lang: he` for a Hebrew post; it is laid out right to left. Put images in `posts/media/my-post-name/` and write `![what the picture shows](media/my-post-name/photo.jpg)`.

The first post also creates the Blog page and a link to it at the bottom of the profile.

## Before every commit

This repository is public, and so is its history. Deleting a file later does not remove it from the history.

1. Keep drafts, CVs and notes outside this folder.
2. Run `npm run check`. It stops on emails, phone numbers, ID numbers, access keys, private document links, documents such as PDF and Word, and photos with hidden camera details.
3. Read the change yourself. The check cannot recognise a home address, a salary, or another person's story.

After `npm ci`, git runs the privacy check before each commit. **Files uploaded through the GitHub website skip that step**: the check then runs only after they are already public.

## Analytics

Off by default. Set `analyticsId` in `site.config.mjs` to turn it on. The page then shows a short note, and visitors from Europe get no analytics cookies.
