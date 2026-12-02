# Sakiko's Starfield v2 — Master Art Direction & Engineering Bible

> Role of this document: Authoritative aesthetic, content-integrity, and architectural specification for the complete UI overhaul of **《乐团世界书 · sakiko's starfield》** (BanG Dream! MyGO!!!!! × Ave Mujica × sumimi).

---

## 1. Non-Negotiable Content & Contract Invariants

1. **ZERO text mutations in `content/**/*.md`**:
   - Every word of prose, heading, timestamp, wikilink (`[[...]]`), alias, diary entry, chronicle slice, memory archive, world info, and creator note inside `content/` MUST be rendered **verbatim**.
   - Never rewrite, summarize, truncate, or paraphrase `content/**/*.md`.
2. **100% Sync & Runtime Compatibility**:
   - Keep `scripts/sync_gdrive.py` and `scripts/export_runtime.py` intact and working against `content/`.
   - Build output (`dist/`) must preserve:
     - `dist/static/runtime/` generated via `python3 scripts/export_runtime.py --content-dir content --out-dir dist/static/runtime`
     - `dist/static/version.json` live-update contract + `<meta name="build-sha" content="BUILD_SHA_PLACEHOLDER">`
     - Build-time time-gate sanitization of the client search index so no future slice body (`🔒 星轨观测锁定` / `<div class="time-gate" data-unlock="...">`) ever leaks into search JSON.
   - Support both root (`/`) and GitHub Pages subpath (`/sakikos-starfield/` or configured `VITE_BASE_PATH`) cleanly via hash or base-aware routing.
3. **Client-Side Time-Gating**:
   - Any `<div class="time-gate" data-unlock="ISO(JST)">` block MUST stay visually sealed behind a frosted astrolabe veil (`🔒 星轨观测锁定`) until `Date.now() >= Date.parse(data-unlock)`, unlocking smoothly in real time every 60s / on tab focus without page reload.

---

## 2. Visual Identity: 「星轨歌剧院 · Nocturnal Observatory × Tactile Grimoire」

Avoid generic neon-purple dark-mode templates, generic SaaS cards, and visual clutter. Craft a bespoke, museum-grade **Tokyo Celestial Observatory & Classical Stage Playbill** aesthetic:

### Color Tokens
- **Observatory Night (Default Theme)**:
  - `--bg-void`: `#070a14` (deep celestial ink)
  - `--bg-surface`: `#0e1322` (velvet midnight panel)
  - `--bg-elevated`: `#141b2f` (card / drawer surface)
  - `--bg-glass`: `rgba(11, 16, 30, 0.78)` with `backdrop-filter: blur(16px)`
  - `--border-hairline`: `rgba(214, 178, 103, 0.20)` (antique brass hairline)
  - `--border-strong`: `rgba(214, 178, 103, 0.48)`
  - `--ink-primary`: `#f2ece1` (warm starlight ivory — comfortable for long reading)
  - `--ink-secondary`: `#9aa8c4` (soft slate)
  - `--ink-muted`: `#667594`
  - `--gold`: `#d6b267` (antique champagne gold — astrolabe lines, active indicators)
  - `--gold-soft`: `rgba(214, 178, 103, 0.14)`
  - `--mygo`: `#67a5dc` (twilight cerulean)
  - `--mujica`: `#b83c4c` (velvet stage crimson)
  - `--sumimi`: `#eb8b6c` (warm apricot rose)
- **Conservatory Parchment (Light Theme)**:
  - `--bg-void`: `#f6f1e7` (warm Japanese washi paper)
  - `--bg-surface`: `#fcf9f3`
  - `--bg-elevated`: `#ffffff`
  - `--ink-primary`: `#1e2330`
  - `--ink-secondary`: `#545e73`
  - `--gold`: `#9c7429`
  - `--border-hairline`: `rgba(156, 116, 41, 0.22)`

### Character Accent Palette (11 Members)
| Member | Slug Key | Band | Accent Hex | Secondary Hex |
|---|---|---|---|---|
| 丰川祥子 | `sakiko` | Ave Mujica | `#7ba7d7` | `#d6b267` |
| 三角初华 | `uika` | Ave Mujica / sumimi | `#d8b25c` | `#f4d58d` |
| 若叶睦 | `mutsumi` | Ave Mujica | `#68a885` | `#9ed2b4` |
| 八幡海铃 | `umiri` | Ave Mujica | `#3f8a94` | `#74b8c1` |
| 祐天寺若麦 | `nyamu` | Ave Mujica | `#ce6190` | `#f094ba` |
| 高松灯 | `tomori` | MyGO!!!!! | `#83a9cf` | `#b8d4ee` |
| 千早爱音 | `anon` | MyGO!!!!! | `#eb8aa7` | `#f7b7ca` |
| 长崎素世 | `soyo` | MyGO!!!!! | `#d9b578` | `#eed6a8` |
| 椎名立希 | `taki` | MyGO!!!!! | `#8370ba` | `#b4a5e0` |
| 要乐奈 | `rana` | MyGO!!!!! | `#79b970` | `#a9d9a2` |
| 纯田真奈 | `mana` | sumimi | `#ef9b59` | `#f7c08e` |

### Typography
- Display / Literary Titles: `"Cormorant Garamond", "Cinzel", "Noto Serif SC", "Songti SC", Georgia, serif`
- Editorial Prose: `"Noto Sans SC", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif`
- Clocks / JST Timestamps / Coordinates: `"JetBrains Mono", ui-monospace, SFMono-Regular, monospace` (`font-variant-numeric: tabular-nums`)
- Reading ergonomics: `16px–16.5px` body size, `line-height: 1.88`, `max-width: 68ch` measure, crisp vertical rhythm.

---

## 3. Source Asset & Art Direction Specification

### External Reference Sources (Read-Only)
1. **Official Character Standees & Portraits**: `D:\VideoProject\素材库\bangdream`
   - `Avemujica_立绘/`: Uniform (`形态1_制服`) & Stage Costume (`形态2_演出服`) for Ave Mujica + Uniform for MyGO!!!!! & sumimi + `头像_nav_*.jpg` avatars.
   - `MyGO_立绘/`: High-res full-body standees (`*_body_*.png`) for MyGO!!!!! 5 members.
   - `蓝底证件照/`: Clean portraits for reference.
2. **Chibi Style & Action Reference**: `F:\AI4Entertainment\Sakiko_windows_v0.8_recon`
   - `assets/images/assets/sakiko_front.png`, `sakiko_left.png`
   - `assets/images/assets/frames/` (Sakiko real animated chibi frames: bow, audio_player, etc.)
   - `assets/images/dolls/images/` (stage backgrounds & iconic miniature items)

### Bespoke Generated Art Suite (Created via Codex `image_gen`)
All project assets saved cleanly under `public/assets/generated/` (optimized WebP/PNG):
1. `hero-starfield.png` (16:9 landscape): Nocturnal Tokyo observatory skyline beneath a delicate gold-leaf celestial dome and faint grand-piano silhouette light beams; deep midnight indigo + antique champagne gold palette; NO text, generous calm negative space on the left for editorial typography.
2. `map-tokyo-astral.png` (16:9 landscape, high-res): Painterly anime twilight-night cartographic canvas of central/western Tokyo (subtle Sumida/Kanda waterways, soft glowing urban blocks, faint Meiji-era golden compass grid lines, lush park silhouettes) designed specifically as an atmospheric illustrated backdrop under the interactive Tokyo Sandbox vectors, railways, and chibi characters. NO text labels baked into the image.
3. **10 Unified Transparent Q-Version Chibi Sprites** (`chibi-tomori.png`, `chibi-anon.png`, `chibi-soyo.png`, `chibi-taki.png`, `chibi-rana.png`, `chibi-uika.png`, `chibi-mutsumi.png`, `chibi-umiri.png`, `chibi-nyamu.png`, `chibi-mana.png`) + extracted authentic `chibi-sakiko.png` (plus idle/walk frames from `Sakiko_windows_v0.8_recon`!):
   - **STRICT STYLE LOCK**: Every chibi MUST match `sakiko_front.png` — 2-head-tall rounded chibi proportions, warm dark-brown hand-drawn ink outlines, soft pastel anime cel shading, gentle rosy cheek ovals, front 3/4 adorable standing pose, **genuinely transparent alpha background**, ZERO drop shadow baked onto white, ZERO text.
   - **STRICT IDENTITY LOCK**: Hair color, hairstyle, bangs, ribbons/accessories, eye color, and school/signature outfit strictly matching each character's official reference from `D:\VideoProject\素材库\bangdream`.
4. **4 Subtle Editorial Chapter Banners** (`banner-world.png`, `banner-chronicles.png`, `banner-diary.png`, `banner-creator.png`, wide 21:9/16:9): Atmospheric, restrained art pieces without text (astronomy conservatory brass orrery; nocturnal Tokyo train window in rain; open cream leather notebook with fountain pen & pressed ginkgo leaf & chamomile tea; starlit stage grand piano keys).

---

## 4. Application Architecture & Page Designs

**Tech Stack**: Vite + React 19 + TypeScript + CSS Modules / custom design-token CSS (zero bloated UI kit lock-in), build-time Markdown content compiler (`scripts/build-content.mjs`) reading `content/**/*.md` into typed JSON bundles (`src/generated/content-bundle.json`, `src/generated/search-index.json`, `src/generated/graph-data.json`).

### Unified Navigation Shell
- Sleek, translucent **Observatory Top Rail** (desktop) / bottom dock (mobile) with golden hairline border:
  - Brand mark: `✦ sakiko's starfield`
  - Primary views: `沙盘 Sandbox` · `导览 Atlas` · `世界书 World` · `编年史 Chronicles` · `共享日记 Diary` · `成员档案 Members` · `星轨图谱 Graph`
  - Utilities: `⌘K 搜索` · `日/夜主题` · Live Tokyo JST mini-clock
- On the **Sandbox (`/`)** route, the nav collapses into a sleek floating glass Observatory Pill so the interactive Tokyo map breathes at 100% full-bleed viewport!

### Bespoke View Specifications
1. **Astral Tokyo Sandbox (`/`)**:
   - Native React + HTML5 Canvas component (NO iframe!).
   - Preserves 100% of `TokyoSandbox_v2.5.1` features: real-time JST clock + 24h time scrub/preview, live/simulated weather + dynamic day/dusk/night sky & streetlighting shaders, JR Yamanote / Toden Arakawa / subway animated trains, all Tokyo landmarks (羽丘, 月之森, 花咲川, Livehouse RiNG, Stellar Hall, 目白, 池袋, 新宿, 涉谷, 目黑, 飞鸟山, etc.), 24h character routines, sleep `Zzz` bubbles, bond threads toggle, terrain/snap toggles, search, off-map dock, ambient vocal audio toggle (`/audio/yidong_vocals.wav`), and clickable Character Inspect Drawer.
   - **Major Visual Elevation**:
     - Illustrated painterly Tokyo backdrop (`map-tokyo-astral.png`) blended subtly with crisp gold-hairline districts, glowing transit tracks, and delicate landmark markers.
     - All **11 unified Q-version chibi sprites** animated on the map with smooth walking bob, shadow ellipse, floating speech/activity pills, and sleep `Zzz` drift!
     - Click any character → Glass-and-gold **Character Inspect Drawer** displays their full-body official standee (from `bangdream/`), live JST location & activity, band badge, bonds, and a direct button `翻阅长期记忆档案 →` navigating straight to their Dossier!
2. **Starfield Atlas (`/atlas`, `/导览`)**:
   - Cinematic full-bleed Hero (`hero-starfield.png`) with serif title, subtitle quote, live Tokyo JST clock + latest unlocked chronicle pulse teaser, and dual CTAs (`进入全景沙盘` / `开启世界书`).
   - 6-Pillar Archive Bento Grid (each pillar styled with delicate brass corner ornaments, live entry counts, and subtle hover shimmer).
   - **11-Member Cast Matrix** grouped cleanly into **MyGO!!!!!**, **Ave Mujica**, and **sumimi** — rich portrait cards combining official standee crop, Q-version chibi stamp, band color hairline, and verbatim role line from `导览.md`, plus a clean collapsible/full rendering of `导览.md` verbatim prose.
3. **Character Dossiers (`/members` & `/members/:slug`)**:
   - Member directory overview + individual bespoke Character Dossier page.
   - Cinematic **Character Stage Header**: character's signature radial ambient glow, full-body high-res standee on the right (with `制服 / 演出服` toggle for Ave Mujica members who have 2 forms!), Q-version chibi emblem, band crest, tags/aliases, and quick chapter jump pills.
   - Below: clean 2-column reading layout (68ch editorial prose + sticky TOC + Backlinks + Related Characters). All `content/04-成员记忆档案/*.md` text rendered verbatim!
4. **The Shared Diary (`/diary`)**:
   - Tactile **Hardcover Notebook** presentation of `content/03-乐团共享日记/乐团共享日记本.md`.
   - Collapsible "协议与使用规范" prologue card so readers get straight into the entries while keeping 100% of the verbatim protocol text intact.
   - Interactive **Character Filter Bar** (click any chibi avatar to filter entries by author; toggle Newest-First / Chronological).
   - Every `### 【timestamp | character】` entry renders as a tactile stationery card with a colored bookmark left-border, that member's Q-version chibi stamp, JST timestamp, and full verbatim prose + working wikilinks + time-gate veil on future entries!
5. **Astral Chronicles (`/chronicles` & `/chronicles/:slug`)**:
   - Volume tab switcher (`编年史卷宗索引`, `2026年10月卷`, `2026年11月卷`, `2026年12月卷`, dynamically discovered from `content/02-主世界编年史/`).
   - Vertical starlight timeline rail with clickable date/slice jump index.
   - Each `### 【timestamp | title】` slice framed as a refined archival block with JST badge + verbatim body; locked future slices display the **Celestial Astrolabe Time-Gate Veil** with live JST countdown!
6. **World Info (`/world`), Creator Notes (`/creator`), Sandbox Log (`/sandbox-log`)**:
   - Magazine-grade editorial reader with subtle section banner art, sticky TOC, stylized tables & blockquotes, interactive `[[wikilink]]` hover preview popovers, and backlinks section.
7. **Constellation Graph (`/graph`)**:
   - Interactive full-viewport star-chart (Canvas/D3 force simulation) of all documents, 11 character nodes (showing circular avatars), bands, and Tokyo landmarks connected by wikilinks. Hover highlights connected constellation; click opens the document.

---

## 5. Quality Bar & Verification Checklist
- Zero console errors, zero broken images, zero broken `[[wikilinks]]`.
- Every single `content/**/*.md` file compiles cleanly and renders verbatim.
- `python3 scripts/export_runtime.py --content-dir content --out-dir dist/static/runtime` succeeds cleanly.
- Search index passes the exact time-gate leak assertion (`"🔒 星轨观测锁定"` never leaks future body text).
- Responsive across Desktop (`1440×900`), Tablet (`1024×768`), and Mobile (`390×844`).
- Fast Vite production build (`npm run build`).


---

## 6. JRPG Aesthetic & Interaction Directive (HIGHEST PRIORITY)

The entire website MUST feel like a **prestige Nocturnal Japanese RPG (JRPG) World-Book & Overworld Terminal** (inspired by *Octopath Traveler*, *Persona 5 Royal* HUD elegance, *Vanillaware / Atelier* grimoires, and *Ave Mujica*'s Gothic Opera Starfield):

1. **Ornate JRPG Double-Bevel Framing**:
   - Panels, dialogue drawers, status cards, and quest-log entries use subtle double-border observatory frames (outer `1px solid rgba(214, 178, 103, 0.34)` + inner `inset 0 0 0 3px` or SVG corner filigree diamonds `◆`) — crisp, refined, never gaudy or chunky.
   - Active tabs/buttons show a delicate diamond cursor indicator (`◆`) and subtle golden sheen sweep on hover.
2. **Overworld Map (`/`) as True JRPG World Map**:
   - Top-left **JRPG Calendar & Weather Crest**: JST Date, Weekday, Live Clock, Weather Icon & Phase (`DAWN / DAY / DUSK / NIGHT / MIDNIGHT`), plus smooth 24h Time-Travel dial.
   - Bottom **JRPG Party Roster Bar**: Compact horizontal strip of all 11 members with their Q-version chibi / portrait badge, band indicator, live zone name, and click-to-focus camera + open JRPG Character Inspector Drawer.
   - Character Inspector Drawer = **JRPG Dialogue / Status Box**: Full-body standee stepping cleanly in on the right, ornate nameplate with character accent color, current JST location & activity, bond links, and primary RPG command button `[ ✦ 打开角色档案 · STATUS ]`.
   - Interactive Map Chibis: All 11 unified Q-version chibis stand/walk/bounce gently on the illustrated painterly Tokyo Overworld map with soft oval ground shadows, subtle RPG speech/activity tags, and floating `Zzz` when sleeping at night.
3. **JRPG Camp Menu & Section Metaphors**:
   - Top/floating navigation styled as a sleek **JRPG Grimoire Command Bar**: `大地图 MAP` · `导览 ATLAS` · `世界典籍 CODEX` · `主线编年 CHRONICLE` · `营地日记 DIARY` · `成员档案 PARTY` · `羁绊星盘 BONDS` · `检索 ⌘K`.
   - **Members (`/members/:slug`)**: Framed as a **JRPG Party Member Status & Memory Screen** — dramatic full-body standee showcase (with `制服 / 演出服` toggle when 2 forms exist!), Q-version chibi mascot, band emblem, character aura, and seamless transition into the verbatim Memory Archive.
   - **Shared Diary (`/diary`)**: Framed as a **JRPG Camp Journal / Tactile Travelogue** with each entry stamped by the author's Q-version chibi avatar, colored ribbon, and JST timestamp.
   - **Chronicles (`/chronicles`)**: Framed as a **JRPG Main Scenario Quest Log** with chapter/volume tabs, starlight timeline rail, and **Sealed Prophecy Astrolabe Time-Gates** (`🔒 星轨观测锁定`).
   - **Constellation Graph (`/graph`)**: Framed as a **JRPG Celestial Bond Sphere Grid / Star Chart** with glowing star-links and character portrait nodes.
4. **Readability Discipline**:
   - RPG ornamentation frames the UI shell, headers, cards, HUD, and transitions — **NEVER** obstructs or clutters long-form Chinese prose! Inside reading columns (`68ch`), keep backgrounds calm, contrast immaculate, and typography serene.


---

## 7. Arknights Base-Style 2.5D Diorama Home System (明日方舟基建家园小人系统 — CORE FEATURE)

Reference UI screenshot saved at `assets-ref/ui/arknights_base_ref.jpg`. Codex MUST inspect this image via `view_image` before generating diorama room backgrounds and building the Base/Dormitory interface!

### Dual-Layer Architecture (Seamless Switch)
1. **Layer A — 星轨据点 · 2.5D 基建家园房间 (Arknights-Style Base Diorama Rooms — Default Interactive Showcase & Click-from-Map Destination)**:
   - **2.5D Cutaway Perspective**: Crisp front-facing side-view room cutaway with a clear perspective floor plane (`y` walk zone where chibi characters stroll left/right, sit on couches/chairs, interact with props, bob gently while walking, flip horizontally by facing direction, show subtle drop shadows, and float `Zzz` when resting).
   - **5 Bespoke Hand-Crafted Cutaway Diorama Rooms** (generated via Codex `image_gen` in cohesive 2.5D anime game interior style matching `arknights_base_ref.jpg`'s perspective & clear walkable foreground floor, NO baked-in characters, NO baked-in text):
     1. `room-ring.png` — **Livehouse RiNG · 地下排练室 & 吧台** (Acoustic panels, drum kit & amp wall in back, cozy rehearsal lounge sofa, coffee table with notebook, vintage vinyl record player on left, glowing RiNG neon/brass emblem in center window).
     2. `room-haneoka.png` — **羽丘女子学园 · 走廊中庭与音乐室** (Warm wooden school floor, tall sunlit/twilight windows overlooking Tokyo sky, stone bench/desks, music stand & upright piano, bulletin board on right).
     3. `room-tsukinomori.png` — **月之森女子学园 · 玻璃温室琴房** (Elegant conservatory glass skylight, grand piano silhouette, potted cucumbers & botanical planters on right, afternoon black-tea table & plush chairs).
     4. `room-stellar.png` — **Stellar Hall · Ave Mujica 暗场剧场后台** (Deep obsidian-and-crimson velvet curtains, grand gilded starfield astrolabe emblem behind frosted stage glass, gothic vanity mirror with warm bulbs on right, Oblivionis keyboard stand & velvet lounge sofa).
     5. `room-mejiro.png` — **目白公寓 · 深夜乐谱书房 (祥子居所)** (Quiet atmospheric Japanese apartment room, large window looking out over nocturnal Tokyo lights, wooden floor, compact keyboard & neatly stacked musical scores, chamomile tea mug on low table, warm desk lamp).
   - **Arknights-Inspired Crisp Tactical-Observatory HUD**:
     - **Top Bar**: `[ < 切换全景大地图 ]` · `[ 🏠 据点总览 ]` · `[ 🏛️ 当前房间名 + 房间快切胶囊 ]` · Right-side status readout: Live JST Clock, Weather Icon, In-Room Occupancy (`X / 11`), Latest Chronicle Pulse.
     - **Left Vertical Icon Rail** (crisp translucent dark slate with gold hairline accents, matching `arknights_base_ref.jpg` left sidebar):
       - `设施信息` (Room lore, atmosphere & linked World Info snippet)
       - `实况分布` (Read-only Canon World-Line Occupancy Drawer: shows where all 11 members canonically are at the current JST time, and lets the visitor jump their observation camera to the room where a character actually is — NEVER teleporting or arbitrarily inviting characters out of canon!)
       - `互动热点` (Toggle glowing Arknights-style golden highlight outlines on room furniture props)
       - `世界书菜单` (Quick slide-out JRPG Codex Menu: 世界书 / 编年史 / 共享日记 / 成员档案 / 星轨图谱)
     - **STRICT CANON-FAITHFUL OCCUPANCY RULE (NON-NEGOTIABLE)**:
       - The website is an **observational World-Book**, NOT a doll-house game.
       - NEVER include any manual "invite / assign / teleport / gather all" control that puts a character into a room where she does not canonically belong at that JST time!
       - Room occupancy is 100% driven by the canonical JST time & world-line schedule (`sandboxData.ts`).
       - Each room tab in the top room switcher shows a live canonical resident count badge (e.g., `RiNG · 3`, `羽丘 · 2`, `目白 · 1`, `月之森 · 0`) so visitors immediately see where characters actually are at this hour and can travel their camera there.
       - When a room is canonically empty at the current JST hour (e.g., school at midnight), display the atmospheric quiet room with a poetic status tag (`此时段无人驻留 · 静谧观测中`) and quick buttons to jump to currently active Tokyo locations or scrub the 24h JST observation clock.
     - **Interactive Glowing Room Hotspots** (Arknights yellow/gold highlight outline + floating circular icon badge like the turntable in `arknights_base_ref.jpg`!):
       - 🎵 Record Player / Audio Console → Toggle live ambient vocal/BGM (`/audio/yidong_vocals.wav`)
       - 📖 Open Diary on Coffee Table → Open **乐团共享日记 (`/diary`)**
       - 📜 Score / Grimoire Shelf → Open **乐团世界书 (`/world`)**
       - 🗓️ Wall Board / Clock → Open **主世界编年史 (`/chronicles`)**
       - ✦ Star Emblem / Astrolabe → Open **星轨关系图谱 (`/graph`)**
     - **Bottom-Left Resident Portrait Strip** (exact Arknights square portrait cards with corner reticle brackets `[ ]`!):
       - Shows ONLY the characters canonically present in the current room at the current JST time (NO `+ 进驻` / manual invite button!). Clicking a portrait or clicking their chibi opens the **Character Observation & Status Drawer** (full-body official standee, canonical current location/activity & quote, and `[ ✦ 查看长期记忆档案 ]` button!).
     - **Bottom-Right Eye Toggle (`👁️`)**: One-click pure diorama hide-HUD viewing mode (just like the bottom-right eye icon in `arknights_base_ref.jpg`!).
   - **Chibi AI Behavior Inside Rooms**:
     - Smooth autonomous walking along the room floor plane with horizontal facing flip (`scaleX(-1)`), gentle walking bounce animation (and authentic multi-frame walk/idle/bow animation for Sakiko using her extracted frames from `Sakiko_windows_v0.8_recon`!), occasional pause/sit near sofa or props, occasional short in-character speech bubbles, draggable/clickable chibis (pat/tap triggers a cute hop + sparkle + quote!).
2. **Layer B — 东京星轨全景大地图 (Tokyo Overworld Sandbox)**:
   - Full Tokyo conceptual map (`map-tokyo-astral.png`) with animated JR/Toden trains, 24h JST lighting & weather, bond constellations, and all 11 Q-version chibis moving across Tokyo districts.
   - Clicking any of the 5 core Base Landmarks on the Overworld Map shows an action button `[ 🚪 进入据点房间 · ENTER ROOM ]` that zooms smoothly straight into its 2.5D Arknights-style Diorama Room!
