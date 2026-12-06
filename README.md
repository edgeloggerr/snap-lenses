# Snap Lenses Workspace

Complete Snapchat Camera Lens & Web Lens Game workspace powered by the **EasyLens CLI** (`@snap/easylens-cli`) and `@snap/web-lens-api`.

## Folder Structure

```text
.
├── .agents/
│   └── easylens-skill.md          # EasyLens CLI guide & workspace rules for AI agents
├── 00-templates/
│   └── web-game-starter/          # Vite + Vanilla JS/Canvas Web Lens starter & zip packager
├── 01-filter-lenses/              # Camera filter & beauty/color Lenses (each with notes.txt)
├── 02-ar-track-lenses/            # Face/hand/body/world tracking AR Lenses (each with notes.txt)
├── 03-ar-game-lenses/             # Camera-based AR game Lenses (each with notes.txt)
├── 04-game-lenses/                # Static Web Lens games (no camera feed, each with notes.txt)
├── app/                           # Astro + React portfolio app (reads root lenses.json)
├── scripts/
│   └── sync-game.mjs              # Copies built Web Lens game dist/ into app/public/games/
├── lenses.json                    # Master log & portfolio database
└── README.md
```

## EasyLens CLI Commands

### Auth & Diagnostics
```bash
easylens --version
easylens doctor
easylens auth status --check --no-browser --json
easylens auth login
```

### Camera Lenses (Recipes)
```bash
easylens blocks list --json
easylens generators list --json
easylens docs recipe-spec
easylens docs coding-instructions
easylens recipe validate recipe.json --online
easylens lens build recipe.json --watch --json
```

### Web Lenses (Games & Non-Camera Experiences)
```bash
easylens docs web-lenses
easylens lens upload --zip ./web-lens.zip --name "My Game" --json
easylens lens upload --zip ./web-lens.zip --conversation "$CONV" --json
easylens lens push --conversation "$CONV" --json
easylens lens publish --conversation "$CONV" --name "My Game" --icon ./media/icon.png --preview ./media/preview.mp4 --wait --json
```

## Web Lens Game Sync Workflow

1. **Scaffold a new game** by copying `00-templates/web-game-starter/` into `04-game-lenses/<game-folder-name>/`, adding a `notes.txt`, and installing dependencies (`npm install`).
2. **Develop & test locally**:
   ```bash
   cd 04-game-lenses/<game-folder-name>
   npm run dev
   ```
3. **Build & package the Snapchat Web Lens ZIP** (verifies `index.html` is at root, forward slashes are used, `snap-api.js` is copied beside `index.html`, and the ZIP is under 8 MB):
   ```bash
   npm run zip
   ```
4. **Sync the production build to the portfolio**:
   ```bash
   node scripts/sync-game.mjs <game-folder-name>
   ```
   This copies `04-game-lenses/<game-folder-name>/dist/` into `app/public/games/<game-folder-name>/` so it can be played live at `/games/<game-folder-name>/index.html`.
5. **Update `lenses.json`** with the project metadata, status, and `playableEmbedPath`.
