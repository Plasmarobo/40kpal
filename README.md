# 40K PAL — Battle Companion

A local, no-install web app that turns a **NewRecruit** / **BattleScribe** roster
export into two things for *Warhammer 40,000* (11th edition by default; 10th edition
data is still bundled and selectable):

1. **Checklist & Flow** — a turn-by-turn list of the triggers your army actually
   cares about (Oath of Moment, the Gladius **Combat Doctrines** choice, “at the
   start of your Command phase…” abilities, Scouts/Infiltrators, reactive plays),
   so you never forget to declare something.
2. **Cards** — compact, datasheet-style reminder cards (text only — no images),
   printable **2×2** on plain paper or cardstock, with stats, weapons, fully
   elaborated rules, and a highlight of anything that **changes when an attached
   leader is slain**.

Inspired by the dearly-departed *40K Companion* app, with the data of NewRecruit
and the presentation language of a Games Workshop datasheet.

---

## Repository layout

This is a monorepo of related Warhammer 40,000 tools that share one engine and one
rules database.

```
apps/pal/          40K PAL — roster checklist, reminder cards, and the game tracker
apps/crusade/      Crusade tracker & builder
apps/horde/        Horde Mode virtual decks
apps/organizer/    Model/print library organizer (Python + Flask)
packages/core/     engine, rules database, sync, modal, utilities
packages/data/     copyright-safe rules seed, split by edition (10e/, 11e/, homebrew/)
packages/ui/       shared stylesheets
services/relay/    peer sync relay (Node)
deploy/            container + systemd units for the always-on services
tools/             build and smoke-test scripts
```

### No build step — on purpose

There is no bundler. Every browser module attaches to the `window.Pal` global and each
app's `index.html` lists its scripts in dependency order, mixing app-local files with
`../../packages/...`. That is what keeps the app runnable three ways with no toolchain:
double-clicked from disk, served statically, or wrapped in Electron. ES modules would
break the double-click case (`file://` blocks them), so please keep new shared code in
the same global-attach style.

Because the script list is hand-ordered, a moved file or a bad ordering fails silently
in a browser. Guard against both:

```sh
npm run smoke        # replays each app's <script> list and asserts what registered
```


## Quick start

**Option A — double-click (works offline):**
Open `apps/pal/index.html` in a modern browser, click **Load roster…** (or drag & drop your
export anywhere on the page), and pick your NewRecruit `.json` / BattleScribe
`.ros` / `.rosz` file.

**Option B — local server (enables the one-click *Load sample* button):**

```powershell
cd 40kpal
python -m http.server 8099
# then browse to http://localhost:8099/apps/pal/
```

A sample roster (`GottaBlast.json`, a 2000-pt Dark Angels Gladius Task Force) is
included so you can try everything immediately.

### Supported exports
- **NewRecruit** → *Export → JSON* (recommended) — richest data.
- **BattleScribe** `.ros` (XML) or `.rosz` (zipped XML). `.rosz` is unzipped in the
  browser with the built-in `DecompressionStream` (no dependencies).

---

## Desktop app (one-click, offline)

Prefer a real app over opening `apps/pal/index.html`? Grab a standalone build from the repo's
**[Releases](https://github.com/Plasmarobo/40kpal/releases)** page:

| OS | Download | Run |
|----|----------|-----|
| Windows | `40K-PAL-<version>-portable.exe` | Double-click — no install. (Or `-setup.exe` to install.) |
| macOS | `40K-PAL-<version>-<arch>.dmg` | Open, drag to Applications. First launch: right-click → **Open**. |
| Linux | `40K-PAL-<version>-<arch>.AppImage` | `chmod +x`, then run. |

Each build bundles its own runtime (Chromium, via Electron), so it is fully
self-contained: **one-click, portable, and fetches nothing at runtime.** Everything
still runs locally — no roster ever leaves your machine.

> These builds are **unsigned**, so Windows SmartScreen (*More info → Run anyway*)
> and macOS Gatekeeper (*right-click → Open*) will warn on first launch.

---

## Printing the cards

Cards are **landscape**, sized to **exactly a quarter page**, and laid out **4 per
sheet (2×2)** so a printed page can be physically cut into four discrete cards.

1. Go to the **Cards** tab.
2. Pick **Paper** (US Letter / A4). The page prints **landscape**; each card is a
   quarter of it (≈5.25×4 in on Letter, 140×96 mm on A4).
3. **Density** sets the starting text size. Each card then **auto-compacts** to fit
   its quarter-page box.
4. Click **Print / Save PDF**. In the print dialog: margins **Default**, scale
   **100%**, and enable **Background graphics** for the faction colours.

**Overflow is never clipped.** A card first shrinks its text to fit; if a unit still
has too much (e.g. a big multi-leader blob), the remainder flows onto a discrete
**“(cont.)” continuation card** in the next cell — itself a full quarter-page card,
so every physical cut yields a complete card.

---

## Filling the gaps (Rules Editor)

NewRecruit exports don’t always include stratagems or enhancement text. The
**Rules Editor** lets you:

- **Add** custom reminders / stratagems (with phase + turn) — they appear in the
  checklist and are tagged *Custom*.
- **Re-file** any auto-detected trigger to a different phase, or **Hide** it.
- Jot a per-unit **note** (e.g. “loses Azrael’s Sustained Hits if he dies”) that
  prints on that unit’s card.

Everything you add is saved in **your browser only** (localStorage). Use
**Export notes** / **Import notes** to move your edits between machines or back
them up as JSON.

---

## Updating the rules database (missions, secondaries, detachments…)

`packages/data/<edition>/*.js` is the copyright-safe seed (names + original-worded
summaries; official card text is never bundled — see [Filling the gaps](#filling-the-gaps-rules-editor)
and the header comment in `packages/core/rulesdb.js`). It ships with every build, so
the app works fully offline with no setup.

On top of that, the **Play** tab has a **"Check for rules updates"** button
(`packages/core/remotedb.js`) that fetches a small JSON *mechanics pack* — the same
format `Export mechanics` produces — from this repo's `main` branch and merges it in.
It only runs when you click it (never automatically, and never a background poll,
to keep the app's no-analytics/local-first stance), and whatever it last fetched is
cached in this browser's `localStorage`, so an install stays updated across sessions
without hitting the network again until you check.

To publish an update: edit the seed files, then

```sh
npm run build:remote-pack   # regenerates packages/data/remote/mechanics-pack.json
git add packages/data && git commit -m "..." && git push
```

Every existing install can then pull it in with one click, without a new release.

---

## How it works

| File | Responsibility |
|------|----------------|
| `js/unzip.js` | Dependency-free `.rosz` (ZIP) reader via `DecompressionStream`. |
| `js/parser.js` | NewRecruit JSON **and** BattleScribe XML → one normalized model (units, statlines, weapons, abilities, core rules, leaders, damage brackets). |
| `js/reminders.js` | Classifies army/detachment rules + unit abilities into turn phases; merges shared core rules; applies your overlay. |
| `js/cards.js` | Renders the datasheet-style cards + leader-dependency highlights. |
| `js/checklist.js` | Sequence bar + phase sections with checkable, expandable triggers. |
| `js/editor.js` | The Rules Editor UI. |
| `js/overlay.js` | localStorage persistence + JSON import/export. |
| `js/app.js` | Controller: loading, tabs, print, drag-drop. |
| `css/app.css`, `css/print.css` | Grimdark app chrome; datasheet cards; 2×2 print. |

**Leader attachment:** if your export has Characters **attached** to their bodyguard
units (NewRecruit nests the Character, with its *Leader* ability, inside the unit),
the app reads that automatically and renders a single **combined card** — squad +
leader statlines, merged weapons/abilities, summed points. Anything the leader
grants is shown in place (blue enhanced numbers, sourced keywords) and ends if that
Character is slain. You can override any attachment from the **Attachments** bar
above the cards. If a list has *no* attachments set, each unit prints on its own and
its card lists which Characters could join it.

---

## Building & releasing

Desktop builds are produced by GitHub Actions ([.github/workflows/build.yml](.github/workflows/build.yml)):

- **Tag a version** to build Windows/macOS/Linux and publish a Release with the
  artifacts attached:
  ```bash
  npm version patch        # bumps package.json and creates a git tag
  git push --follow-tags
  ```
- Or use **Run workflow** on the Actions tab to get downloadable artifacts without
  cutting a release.

Build locally:

```bash
npm install
npm start        # open the app in a dev window
npm run dist     # build portable/installer artifacts into dist/ for your OS
```

CI fetches Electron at build time; the resulting binaries fetch nothing at runtime.

---

## Privacy

100% local. Your roster is never uploaded; there is no backend and no analytics.

---

## Notes & limitations

- Phase classification is heuristic (keyword-based). It’s usually right; when it
  isn’t, re-file the trigger in the Rules Editor.
- Reminder/ability **text on cards comes from your own export**. Built-in labels
  are short, original-worded memory joggers — this is an unofficial fan tool and
  is not affiliated with or endorsed by Games Workshop.
