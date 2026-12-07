# Portfolio Sync & Lens Publishing Guide

Follow this checklist whenever a new Snapchat Camera Lens, AR Game, or Web Lens Game is created, tested, or published so a single instruction from the user cleanly updates the entire portfolio (`app/`), analytics, and GitHub repo.

## 1. Project Folder, `notes.txt` & Phone-First Testing Flow
Place every project inside its matching numbered category folder:
- `01-filter-lenses/<slug>/`
- `02-ar-track-lenses/<slug>/`
- `03-ar-game-lenses/<slug>/`
- `04-game-lenses/<slug>/`

Always create or update `<category>/<slug>/notes.txt` with:
- Lens name, category, status (`draft` | `testing` | `published`)
- Conversation ID & Checkpoint ID (from EasyLens CLI)
- Hosted WebAR URL (`https://lens.snap.com/experience/...`), Snapchat unlock URL, and YouTube Shorts demo link (if recorded)

### Phone-First Preview Rule (No Local Heavy Renders)
- **NEVER** run heavy local real-time preview renders on the PC (such as local Playwright/Chromium video captures, local simulators, or local preview transcodes) unless the user explicitly asks for a short video file.
- Whenever a Lens or Web Lens is built or updated, **automatically push the test build directly to the paired phone** (Snapchat signed into the same account as the EasyLens CLI):
  - **Camera Lenses (after `lens build --watch --json`):**
    ```bash
    easylens lens push --conversation <CONVERSATION_ID> --json
    ```
  - **Web Lens Games (after `npm run zip`):**
    ```bash
    easylens lens push --zip ./<slug>.zip --name "<Name>" --json
    # For subsequent edits in the same draft:
    easylens lens push --zip ./<slug>.zip --conversation <CONVERSATION_ID> --json
    ```
- **Portfolio Gate:** Only add the Lens to the portfolio app (`lenses.json` and `app/src/data/data.tsx`) **when the user confirms `"yes it's perfect"` after testing on their phone and publishing the Lens in Snapchat**.

## 2. Web Lens Games Sync (`04-game-lenses/`)
If the project is a Web Lens game:
```bash
cd 04-game-lenses/<slug>
npm run zip
cd ../..
node scripts/sync-game.mjs <slug>
```
This builds `dist/`, creates `<slug>.zip` (< 8 MB, `index.html` at root), and copies `dist/` to `app/public/games/<slug>/` so `/games/<slug>/index.html` renders live inside both `/game-lenses` and `/try`.

## 3. Update `lenses.json` AND `app/src/data/data.tsx`
Add or update the Lens entry in **both** root `lenses.json` and `LENSES_REGISTRY` inside `app/src/data/data.tsx`.
Remember: **latest items appear first** (`date` + `updatedAt` in ISO format).

Required fields per entry:
```ts
{
  id: 'lens-005',
  slug: 'my-new-lens',
  name: 'My New Lens',
  title: 'My New Lens',
  category: 'filter-lenses', // | 'ar-track-lenses' | 'ar-game-lenses' | 'game-lenses'
  shortDescription: 'One-line hook shown on cards and hero.',
  description: 'Full description shown on category cards.',
  fullDescription: 'Full description shown on category cards.',
  howToUse: 'Clear 1-sentence instruction for the Try Shorts overlay and Snapcode modal.',
  videoLink: 'https://youtube.com/shorts/VIDEO_ID', // or null; auto-embeds on /try & cards
  hostedLensLink: 'https://lens.snap.com/experience/...', // Snap Hosted WebAR URL or null
  snapchatUrl: 'https://www.snapchat.com/unlock/?type=SNAPCODE&uuid=...', // or null
  snapcodeImage: '/assets/snapcodes/my-new-lens.png',
  coverImage: '/assets/covers/my-new-lens.jpg',
  previewVideo: '/assets/previews/my-new-lens.mp4',
  date: '2026-12-07',
  day: 'Monday',
  createdAt: '2026-12-07T10:00:00Z',
  updatedAt: '2026-12-07T10:00:00Z',
  status: 'published', // 'draft' | 'testing' | 'published'
  featuredInHero: true,
  featuredOnHome: true,
  isPlayableWebGame: false, // true only for 04-game-lenses web builds
  playableEmbedPath: null, // '/games/<slug>/index.html' when isPlayableWebGame is true
  tags: ['tag1', 'tag2'],
}
```

### How fields map to the UI automatically
- **Try Button & `/try` Shorts Feed:** Every Lens automatically gets a **Try** button linking to `/try?lens=<slug>`. If `hostedLensLink` is set, `/try` embeds Snap's Hosted WebAR Lens inside the centered 9:16 mobile screen with auto camera access. If `isPlayableWebGame` is true, `/try` runs `playableEmbedPath`.
- **YouTube Shorts Demo (`videoLink`):** Any `youtube.com/shorts/...`, `youtu.be/...`, or `watch?v=...` URL is auto-converted via `getYouTubeEmbedUrl()` and embedded inside both the card's **Demo Short** modal and the `/try` feed's video toggle.
- **Sorting:** All Home sections, Category pages, `/try`, and `/blog` default to **Latest First** (`date` / `updatedAt` descending) and include **Latest / Oldest** sort controls.
- **Analytics (GA4 `G-K9K7LBP3XN` + GTM `GTM-TDCFSS9D`):** `AnalyticsTracker.tsx` automatically tracks daily page views, every button click (`button_click`), `/try` impressions (`lens_try_view`), and blog views/full-scrolls/reading duration—no manual per-page analytics setup needed.

## 4. Adding a New Blog Post (Optional)
Create `app/src/content/blog/<slug>.mdx` with frontmatter:
```mdx
---
title: "Post Title"
description: "Short summary"
pubDate: 2026-12-07
category: "AR Engineering"
readTime: "4 min read"
featured: true
tags: ["snapchat", "ar"]
---
```
`blog/[slug].astro` automatically renders `data-blog-article` attributes so GA4 captures per-post views, full scroll views (`blog_full_view`), and average reading duration (`blog_read_duration`).

## 5. GitHub Push Policy (Ask Before Pushing)
- **NEVER** run `git push` automatically. Ask the user if they want to push, or let the user tell you explicitly before committing/pushing (or push on their own).

## 6. Build, Verify & Manual Push to `main` (Only When Approved)
Always run `npm run build` inside `app/` first to verify zero errors before committing/pushing when the user instructs you to push:
```bash
cd app
npm run build
cd ..
git add .
git commit -m "feat(lens): add <slug> to portfolio"
git push origin main
```
