<p align="center">
  <img src="./app/public/logo.svg" alt="SnapLens AR Studio" width="220" />
</p>

<h1 align="center">SnapLens AR Studio — Lenses, Web Games &amp; Portfolio</h1>

<p align="center">
  <strong>Live Portfolio:</strong> <a href="https://snaplens.edgecors.com">https://snaplens.edgecors.com</a>
  &nbsp;•&nbsp;
  <strong>Stack:</strong> Astro + React + Tailwind CSS v4 + MDX + EasyLens CLI
  &nbsp;•&nbsp;
  <strong>Hosting:</strong> Cloudflare Pages
</p>

---

Complete end-to-end workspace for designing, building, phone-testing, and publishing **Snapchat Camera Lenses**, **AR Games**, and **HTML5 Web Lens Games**—connected directly to the **SnapLens AR Studio** portfolio website at **[snaplens.edgecors.com](https://snaplens.edgecors.com)**.

---

## How Everything Connects

```mermaid
flowchart LR
  A["1. Build Lens<br/>(recipe.json or Web Starter)"] --> B["2. Phone-First Test<br/>easylens lens push"]
  B --> C["3. Verify on Snapchat Mobile<br/>(No heavy PC renders)"]
  C --> D["4. Publish on Snapchat<br/>+ Hosted WebAR & YT Short"]
  D --> E["5. Update Data<br/>lenses.json + app/src/data/data.tsx<br/>(+ sync-game.mjs for Web Games)"]
  E --> F["6. Build & Deploy to<br/>snaplens.edgecors.com<br/>(Cloudflare Pages)"]
  F --> G["7. Live Telemetry & Leads<br/>GA4 G-K9K7LBP3XN + GTM<br/>+ Beta Squad Google Form"]
```

1. **Create & Build:** Every Lens or Web Game lives in its numbered category folder (`01-` through `04-`) with a `notes.txt` tracking its `conversation_id`, `checkpoint_id`, and URLs.
2. **Phone-First Testing:** Instead of freezing your PC with local preview simulators, every build or edit is pushed straight to your Snapchat phone app using `easylens lens push`.
3. **Publish & Sync:** Once you test it on your phone, confirm it's ready, and publish it on Snapchat, its metadata (`howToUse`, `hostedLensLink`, `videoLink`, `snapchatUrl`, `date`, `day`) is added to `lenses.json` and `app/src/data/data.tsx`.
4. **Live Portfolio (`snaplens.edgecors.com`):** The Astro static site builds directly from `app/src/data/data.tsx` + `lenses.json` + `app/src/content/blog/*.mdx`, embeds playable Web Games from `app/public/games/`, and serves everything globally on Cloudflare Pages.

---

## Repository Structure

```text
.
├── .agents/
│   ├── easylens-skill.md              # EasyLens CLI contract & phone-first workspace rules
│   └── portfolio-sync-guide.md        # Step-by-step Lens publish & portfolio sync checklist
├── 00-templates/
│   └── web-game-starter/              # Vite + Canvas + @snap/web-lens-api + zip.mjs (<8 MB)
├── 01-filter-lenses/                  # Camera filter, LUT & blur Lenses (e.g., golden-mist-clock/)
├── 02-ar-track-lenses/                # Face, hand, body & gyro tracking AR Lenses
├── 03-ar-game-lenses/                 # Camera-based AR arcade Lenses (blink, head-tilt, etc.)
├── 04-game-lenses/                    # Static HTML5 Web Lens games (e.g., neon-pulse-tap/)
├── app/                               # Astro + React + Tailwind v4 + MDX portfolio (snaplens.edgecors.com)
│   ├── public/
│   │   ├── favicon.svg                # SnapLens prism favicon
│   │   ├── logo.svg                   # SnapLens AR Studio SVG brand mark
│   │   ├── assets/covers/             # Lens icons & cover artwork
│   │   └── games/                     # Synced playable Web Lens game builds
│   └── src/
│       ├── data/data.tsx              # Rich Lens registry, YouTube Shorts parser & sorting helpers
│       ├── lib/
│       │   ├── lenses.ts              # Re-exports unified data layer from data.tsx
│       │   └── analytics.ts           # GA4 (G-K9K7LBP3XN) & GTM (GTM-TDCFSS9D) helpers
│       ├── content/blog/              # MDX engineering articles (tracked for views & read time)
│       ├── components/
│       │   ├── BrandLogo.tsx          # Adaptive light/dark SnapLens SVG wordmark
│       │   ├── CustomCursor.tsx       # GSAP quickTo branded prism cursor (TRY / PLAY states)
│       │   ├── ThemeToggle.tsx        # Dark / Light mode switcher (saved in localStorage)
│       │   ├── Navbar.astro           # Top desktop pill / bottom thumb dock on mobile
│       │   ├── HeroShowcase.tsx       # 100dvh auto-scrolling curved-card Hero island
│       │   ├── HomeCategorySection.tsx# Homepage category preview with Latest/Oldest sort
│       │   ├── LensExplorer.tsx       # Filterable, sortable Lens grid + Snapcode/Video/Game modals
│       │   ├── TryShortsFeed.tsx      # Native fullscreen mobile / Shorts-style WebAR try feed
│       │   ├── BlogExplorer.tsx       # Sortable & category-filterable MDX blog index
│       │   ├── AnalyticsTracker.tsx   # Page views, button clicks & blog scroll/time telemetry
│       │   ├── SmoothScroll.tsx       # Lenis slowed smooth scroll + GSAP ScrollTrigger parallax
│       │   └── Footer.tsx             # Beta Squad Google Form + About + Socials + Legal links
│       ├── layouts/BaseLayout.astro   # Global layout, Google Fonts, GTM/GA4 & theme FOUC guard
│       └── pages/                     # Static routes (/, /try, 4 categories, /blog, /privacy, /terms)
├── scripts/
│   └── sync-game.mjs                  # Copies 04-game-lenses/<slug>/dist -> app/public/games/<slug>
├── lenses.json                        # Root master Lens database (merged with app/src/data/data.tsx)
└── README.md
```

---

## Website Architecture (`snaplens.edgecors.com`)

### Pages & Routes
| Route | Purpose |
| :--- | :--- |
| `/` | Full-viewport (`100dvh`) auto-scrolling curved Hero showcase, 4 sortable category previews (`Latest` / `Oldest`), and latest blog articles. |
| `/try` | YouTube Shorts-style WebAR Try feed. **Mobile:** full-screen native camera UX with top-left brand logo, top-right burger menu, on-camera action buttons, and a `"Scroll down"` prompt fading in every 10s for 5s. **Desktop:** centered 9:16 mobile frame on pure `#000000` with side rail. |
| `/filter-lenses` | Filterable & sortable (`Latest`, `Oldest`, `A–Z`) grid of `filter-lenses` with **Try**, **Demo Short**, **Open**, and **Snapcode** modal. |
| `/ar-track-lenses` | Spatial face-mesh, hand-tracking, and gyro AR Lenses with capability badges and **Try** feed links. |
| `/ar-game-lenses` | Blink/expression camera arcade Lenses highlighting high-score mechanics. |
| `/game-lenses` | HTML5 Canvas Web Lens games with **Play Now** (in-browser 9:16 iframe player), **Try**, and **Snapchat (Leaderboard)** launch links. |
| `/blog` & `/blog/[slug]` | MDX articles with custom animated `<Callout>` and `<ShowcaseFrame>` components, tag/sort filters, and reading telemetry. |
| `/privacy` & `/terms` | Legal pages covering Beta Squad sign-ups and in-browser Web Lens previews. |

### Branding, Cursor & Theme
- **Brand Identity:** Signature Snapchat Yellow (`#FFFC00`), Matte Black (`#0A0A0B`), Elevated Charcoal (`#141416`), `Plus Jakarta Sans` headings, `Inter` body, and custom prism SVG logos (`app/public/logo.svg`, `app/public/favicon.svg`, `BrandLogo.tsx`).
- **Branded Custom Cursor:** Desktop fine-pointer reticle powered by GSAP `quickTo` with an inner `#FFFC00` prism mark and context-aware `TRY` / `PLAY` badges.
- **Dark & Light Mode Switcher:** Available in the navbar (`ThemeToggle.tsx`) and `/try` burger drawer; persists in `localStorage` (`snaplens-theme`) with zero flash on load.

### Analytics & Beta Squad Lead Capture
- **Google Analytics 4 (`G-K9K7LBP3XN`) + Google Tag Manager (`GTM-TDCFSS9D`):**
  - **Daily & Page Views:** Automatic `page_view` tracking across all current and future routes.
  - **Every Button Click:** Global delegated click listener sends `button_click` events with button label, href, lens slug, and category.
  - **Try Feed Tracking:** Fires `lens_try_view` on every Lens viewed in `/try` plus `game_play_now`, `lens_snapcode_open`, and `lens_video_short_open`.
  - **Blog Telemetry:** Fires per-post `blog_view`, `blog_scroll_milestone` (`25%`, `50%`, `75%`, `90%`), `blog_full_view` (`>= 90%` scrolled), and `blog_read_duration` (`read_seconds` / `engagement_time_msec`) for average reading time.
- **Footer Beta Squad Form:** Submits **Email** (`entry.1511710147`) and **Snapchat Username** (`entry.1860188855`) directly to your connected Google Form (`formResponse`) with client-side validation and `beta_squad_submit` GA4 event tracking.

---

## EasyLens CLI & Phone-First Testing Workflow

> **Important Rule:** Never run heavy local preview renders on your PC unless you explicitly need a short video file. Always push test builds directly to your Snapchat mobile app signed into the same account.

### 1. Auth & Health Check
```bash
easylens --version
easylens doctor
easylens auth status --check --no-browser --json
```

### 2. Camera Lenses (`01-filter-lenses`, `02-ar-track-lenses`, `03-ar-game-lenses`)
```bash
# Discover blocks and inspect exact properties
easylens blocks list --json
easylens blocks info "Blur" "Post Process - Adjust" "Text On Screen" --pretty

# Validate recipe & syntax-check controller code
node --check controller.js
easylens recipe validate 01-filter-lenses/<slug>/recipe.json --online --json

# Build on EasyLens cloud & push directly to your paired phone
easylens lens build 01-filter-lenses/<slug>/recipe.json --watch --json
easylens lens push --conversation <CONVERSATION_ID> --json

# Download verified .lns and icon
easylens lens download <CHECKPOINT_ID> --dir 01-filter-lenses/<slug>/out --icon

# Publish only when explicitly approved
easylens lens publish --conversation <CONVERSATION_ID> --name "<Lens Name>" --wait --json
```

### 3. Web Lens Games (`04-game-lenses`)
1. **Scaffold** a game by copying `00-templates/web-game-starter/` into `04-game-lenses/<slug>/` with a `notes.txt` file and running `npm install`.
2. **Build & ZIP** (`index.html` at zip root, forward slashes, unbundled `snap-api.js`, verified `< 8 MB`):
   ```bash
   cd 04-game-lenses/<slug>
   npm run zip
   ```
3. **Push to your phone for live Snapchat testing:**
   ```bash
   easylens lens push --zip ./<slug>.zip --name "<Game Name>" --json
   # For updates in the same draft:
   easylens lens push --zip ./<slug>.zip --conversation <CONVERSATION_ID> --json
   ```
4. **Sync the build into the portfolio (`app/public/games/<slug>/`):**
   ```bash
   cd ../..
   node scripts/sync-game.mjs <slug>
   ```

---

## Adding a Published Lens to the Portfolio

Only add a Lens to the live portfolio **after testing it on your phone, confirming it's ready, and publishing it on Snapchat**:

1. Add/update the entry in both **`lenses.json`** and **`LENSES_REGISTRY`** inside **`app/src/data/data.tsx`** (latest items automatically render first across all pages and sections):
   - `name` / `title`, `category`, `shortDescription`, `description`
   - `howToUse` — displayed in the card tooltip, Snapcode modal, and `/try` info overlay
   - `hostedLensLink` — Snap Hosted WebAR URL (`https://lens.snap.com/experience/...`) embedded inside `/try`
   - `videoLink` — YouTube Shorts URL (`https://youtube.com/shorts/...`), auto-converted to an embed for cards and `/try`
   - `snapchatUrl`, `coverImage`, `snapcodeImage`, `date` (`YYYY-MM-DD`), `day` (`Monday`, etc.)
   - `isPlayableWebGame` + `playableEmbedPath` (`/games/<slug>/index.html`) for Web Lens games
2. If it's a Web Lens game, run `node scripts/sync-game.mjs <slug>`.
3. Verify the static production build:
   ```bash
   cd app
   npm run build
   ```

---

## Local Development & Cloudflare Pages Deployment

### Run Portfolio Locally
```bash
cd app
npm install
npm run dev
```

### Production Build Check
```bash
cd app
npm run build
```
Runs `astro check && astro build` and outputs the static site to `app/dist/`.

### Cloudflare Pages Settings (`snaplens.edgecors.com`)
- **Production branch:** `main`
- **Root directory:** `app`
- **Build command:** `npm run build`
- **Build output directory:** `dist`
- **Custom domain:** `snaplens.edgecors.com`
