# Milestone 1 extraction report

## Delivered

- **135 image files**, including 113 public assets and 22 local references. The 134 copied images match their source bytes. The Sakiko style reference is an eight-pose contact sheet assembled from the source art.
- **27 character assets** cover all 11 members with a full-body standee and avatar each, plus the five Ave Mujica stage costumes. The five MyGO!!!!! standees are 1150 × 1741 transparent PNGs from `MyGO_立绘/*_body_*.png`. The other six use the supplied form 1 art, including everyday outfits for characters without school uniforms in that set.
- **54 Sakiko chibi files** contain the front sprite, left pose, and six ordered sequences. Idle and walk have 8 frames each, bow has 16, audio has 10, piano loop has 4, and sleep has 6. Each sequence retains its source canvas dimensions, which can vary across poses.
- **23 RPG item icons and nine stage backdrops** preserve their source dimensions. Their public names are lowercase ASCII. `handwritten-note.png` maps to 手写便签.

## TypeScript data

- [characters.ts](src/data/characters.ts) exposes all 11 members with design palette, band memberships, instrument roles, aliases, dossier slugs, and asset references. The nested sandbox records preserve the original roster order, names, colors, descriptions, quotes, positions, and state. The display metadata uses the workspace dossiers and `DESIGN_BIBLE.md`, including 长崎素世, 祐天寺若麦, and Mana Sumita.
- [sandboxData.ts](src/data/sandboxData.ts) preserves 13 core landmarks, 10 extended spots, seven district polygons, three river crossings, 19 building positions, 16 streetlights, 10 bonds, two rail routes with four platform vertices each, and all 55 routine entries. It includes JST weekday, weekend, and holiday selection, five time previews, routine transitions, rail dwell and overnight parking, snap-back physics, search, off-map detection, audio configuration, weather decoding, and atmosphere rules.
- [assetsManifest.ts](src/data/assetsManifest.ts) records dimensions, transparency, SHA-256, source paths, Chinese titles for RPG art, and 16 Milestone 2 paths. Public paths can be resolved against a Vite or GitHub Pages base with `publicAssetUrl`.

The sandbox baseline was the specified `quartz/static/sandbox/index.html` (SHA-256 `af09d8729dea7a51e5217eda5cbbd1bf8feec9c71bd15b356d0f84c629b4f4b0`). Its two tracks are Toden Arakawa and JR Yamanote. The platform vertices are unnamed, and the file supplies neither a subway track nor latitude/longitude for map anchors. Extended spots without map coordinates retain their text and character associations. The schedule uses the HTML's seasonal-break conventions and the weather fallback uses browser-local hours, matching source behavior. React components, DOM event wiring, and Canvas drawing belong to the application integration.

The blue-background source JPEGs were copied with `.jpg` extensions. Mana uses the 108 × 108 avatar and the supplied full-body reference because the blue-background library has no identified Mana portrait.

## Verification

- Strict TypeScript compilation passed for all three modules, including unchecked index and exact optional property checks. The workspace currently has no Vite build scaffold.
- Compared the original inline literals and behavior to the compiled modules. All 96 sampled JST hours across weekday, weekend, fixed-holiday, and Monday-holiday dates passed, along with the five previews, all routine placements and drag transitions, both train routes in motion and at night, 200 live weather code/day combinations, 24 fallback hours, and seeded weather particle transitions. The weather checks used controlled inputs.
- Decoded every delivered image and checked dimensions, alpha state, file format, ASCII public names, and SHA-256. Verified all 11 dossier links and root and GitHub Pages asset paths.
- **`content/` was untouched.** All 22 files matched the before-and-after SHA-256, byte size, and modification-time inventory. The three protected source library inventories also matched.

## File inventory

Paths in the tables are relative to the directory shown above each table. Dimensions are width × height in pixels. The manifest holds the original source filename and checksum for each image.

### Character standees and avatars

`public/assets/characters/`

| File | Dimensions |
|---|---:|
| `sakiko/uniform.png` | 760 × 1160 |
| `sakiko/avatar.jpg` | 132 × 132 |
| `sakiko/stage.png` | 760 × 1160 |
| `uika/uniform.png` | 760 × 1160 |
| `uika/avatar.jpg` | 132 × 132 |
| `uika/stage.png` | 760 × 1160 |
| `mutsumi/uniform.png` | 760 × 1160 |
| `mutsumi/avatar.jpg` | 132 × 132 |
| `mutsumi/stage.png` | 760 × 1160 |
| `umiri/uniform.png` | 760 × 1160 |
| `umiri/avatar.jpg` | 132 × 132 |
| `umiri/stage.png` | 760 × 1160 |
| `nyamu/uniform.png` | 760 × 1160 |
| `nyamu/avatar.jpg` | 132 × 132 |
| `nyamu/stage.png` | 760 × 1160 |
| `tomori/uniform.png` | 1150 × 1741 |
| `tomori/avatar.jpg` | 108 × 108 |
| `anon/uniform.png` | 1150 × 1741 |
| `anon/avatar.jpg` | 108 × 108 |
| `soyo/uniform.png` | 1150 × 1741 |
| `soyo/avatar.jpg` | 108 × 108 |
| `taki/uniform.png` | 1150 × 1741 |
| `taki/avatar.jpg` | 108 × 108 |
| `rana/uniform.png` | 1150 × 1741 |
| `rana/avatar.jpg` | 108 × 108 |
| `mana/uniform.png` | 760 × 1160 |
| `mana/avatar.jpg` | 108 × 108 |

### Character references

`assets-ref/bangdream/`

| File | Dimensions |
|---|---:|
| `sakiko/portrait.jpg` | 1432 × 1764 |
| `sakiko/school-portrait.jpg` | 1432 × 1764 |
| `uika/portrait.jpg` | 1432 × 1764 |
| `uika/school-portrait.jpg` | 1432 × 1764 |
| `mutsumi/portrait.jpg` | 1432 × 1764 |
| `mutsumi/school-portrait.jpg` | 1432 × 1764 |
| `umiri/portrait.jpg` | 1432 × 1764 |
| `umiri/school-portrait.jpg` | 1432 × 1764 |
| `nyamu/portrait.jpg` | 1432 × 1764 |
| `tomori/portrait.jpg` | 1432 × 1764 |
| `tomori/school-portrait.jpg` | 1432 × 1764 |
| `anon/portrait.jpg` | 1432 × 1764 |
| `anon/school-portrait.jpg` | 1432 × 1764 |
| `soyo/portrait.jpg` | 1432 × 1764 |
| `soyo/school-portrait.jpg` | 1432 × 1764 |
| `taki/portrait.jpg` | 1432 × 1764 |
| `taki/school-portrait.jpg` | 1432 × 1764 |
| `rana/portrait.jpg` | 1432 × 1764 |
| `rana/school-portrait.jpg` | 1432 × 1764 |
| `mana/portrait.jpg` | 108 × 108 |
| `mana/full-body.png` | 760 × 1160 |

### Sakiko chibi and animation frames

`public/assets/chibi/`

| File | Dimensions |
|---|---:|
| `sakiko.png` | 683 × 1007 |
| `sakiko-frames/left.png` | 545 × 961 |
| `sakiko-frames/idle-00.png` | 320 × 420 |
| `sakiko-frames/idle-01.png` | 320 × 420 |
| `sakiko-frames/idle-02.png` | 320 × 420 |
| `sakiko-frames/idle-03.png` | 320 × 420 |
| `sakiko-frames/idle-04.png` | 320 × 420 |
| `sakiko-frames/idle-05.png` | 320 × 420 |
| `sakiko-frames/idle-06.png` | 320 × 420 |
| `sakiko-frames/idle-07.png` | 320 × 420 |
| `sakiko-frames/walk-00.png` | 320 × 420 |
| `sakiko-frames/walk-01.png` | 320 × 420 |
| `sakiko-frames/walk-02.png` | 320 × 420 |
| `sakiko-frames/walk-03.png` | 320 × 420 |
| `sakiko-frames/walk-04.png` | 320 × 420 |
| `sakiko-frames/walk-05.png` | 320 × 420 |
| `sakiko-frames/walk-06.png` | 320 × 420 |
| `sakiko-frames/walk-07.png` | 320 × 420 |
| `sakiko-frames/bow-00.png` | 320 × 420 |
| `sakiko-frames/bow-01.png` | 320 × 420 |
| `sakiko-frames/bow-02.png` | 320 × 420 |
| `sakiko-frames/bow-03.png` | 320 × 420 |
| `sakiko-frames/bow-04.png` | 320 × 420 |
| `sakiko-frames/bow-05.png` | 320 × 420 |
| `sakiko-frames/bow-06.png` | 320 × 420 |
| `sakiko-frames/bow-07.png` | 320 × 420 |
| `sakiko-frames/bow-08.png` | 320 × 420 |
| `sakiko-frames/bow-09.png` | 320 × 420 |
| `sakiko-frames/bow-10.png` | 320 × 420 |
| `sakiko-frames/bow-11.png` | 320 × 420 |
| `sakiko-frames/bow-12.png` | 320 × 420 |
| `sakiko-frames/bow-13.png` | 320 × 420 |
| `sakiko-frames/bow-14.png` | 320 × 420 |
| `sakiko-frames/bow-15.png` | 320 × 420 |
| `sakiko-frames/audio-00.png` | 560 × 752 |
| `sakiko-frames/audio-01.png` | 560 × 752 |
| `sakiko-frames/audio-02.png` | 560 × 752 |
| `sakiko-frames/audio-03.png` | 560 × 752 |
| `sakiko-frames/audio-04.png` | 560 × 752 |
| `sakiko-frames/audio-05.png` | 560 × 752 |
| `sakiko-frames/audio-06.png` | 560 × 752 |
| `sakiko-frames/audio-07.png` | 560 × 752 |
| `sakiko-frames/audio-08.png` | 560 × 752 |
| `sakiko-frames/audio-09.png` | 560 × 752 |
| `sakiko-frames/piano-loop-00.png` | 320 × 420 |
| `sakiko-frames/piano-loop-01.png` | 320 × 420 |
| `sakiko-frames/piano-loop-02.png` | 320 × 420 |
| `sakiko-frames/piano-loop-03.png` | 320 × 420 |
| `sakiko-frames/sleep-00.png` | 334 × 507 |
| `sakiko-frames/sleep-01.png` | 332 × 506 |
| `sakiko-frames/sleep-02.png` | 332 × 409 |
| `sakiko-frames/sleep-03.png` | 329 × 405 |
| `sakiko-frames/sleep-04.png` | 331 × 402 |
| `sakiko-frames/sleep-05.png` | 319 × 399 |

### Chibi style reference

`assets-ref/chibi/`

| File | Dimensions |
|---|---:|
| `sakiko_style_ref.png` | 1280 × 700 |

### RPG item icons

`public/assets/rpg-icons/`

| File | Dimensions | Label |
|---|---:|---|
| `cucumber-bag.png` | 1254 × 1254 | 一袋黄瓜 |
| `matcha-candy.png` | 1254 × 1254 | 抹茶糖果 |
| `star-stone.png` | 1254 × 1254 | 星型石头 |
| `handwritten-note.png` | 1254 × 1254 | 手写便签 |
| `togawa-credit-card.png` | 1254 × 1254 | 丰川家的信用卡 |
| `doll-theater-proposal.png` | 1254 × 1254 | 人偶剧场企划书 |
| `joint-proposal.png` | 1254 × 1254 | 共同企划书 |
| `tensura.png` | 1254 × 1254 | 天素罗 |
| `tensura-ranch-license.png` | 1254 × 1254 | 天素罗牧场经营许可证 |
| `brochure.png` | 1254 × 1254 | 宣传手册 |
| `scout-business-card.png` | 1254 × 1254 | 星探名片 |
| `fruit-tea.png` | 1254 × 1254 | 水果茶 |
| `maracas.png` | 1254 × 1254 | 沙锤 |
| `actor-handbook.png` | 1254 × 1254 | 演员的自我修养 |
| `magic-dice.png` | 1254 × 1254 | 神奇骰子 |
| `mysterious-notebook.png` | 1254 × 1254 | 神秘笔记本 |
| `sakiko-teacup.png` | 1254 × 1254 | 祥子专用红茶杯 |
| `phone-topup-voucher.png` | 1254 × 1254 | 话费充值券 |
| `colorful-broom.png` | 1254 × 1254 | 配色用心的扫帚 |
| `limited-guitar-pick.png` | 1254 × 1254 | 限量款吉他拨片 |
| `oblivionis-stage-costume.png` | 1254 × 1254 | Oblivionis 演出服 |
| `roland-fa-08.png` | 1254 × 1254 | 罗兰 FA-08 键盘 |
| `roland-v-combo-vr-730.png` | 1254 × 1254 | 罗兰 V-Combo VR-730 键盘 |

### RPG stage backdrops

`public/assets/rpg-stages/`

| File | Dimensions | Label |
|---|---:|---|
| `ring.png` | 1487 × 768 | Livehouse RiNG |
| `circle.png` | 1024 × 768 | Livehouse CiRCLE |
| `rainbow-hall.jpg` | 1920 × 665 | 虹馆 |
| `scarlet-devil-mansion.png` | 840 × 539 | 红魔馆 |
| `shibuya-shopping-street.jpg` | 2400 × 1600 | 涩谷商业街 |
| `budokan.png` | 1542 × 945 | 武道馆 |
| `mercedes.jpg` | 1920 × 960 | 梅赛德斯 |
| `jonan-university-gate.png` | 1448 × 1086 | 城南大学门口 |
| `nakano-sun-plaza.jpg` | 1000 × 667 | 中野太阳广场 |

### Milestone 2 placeholders

All paths below are under `public/assets/generated/` with `planned` status. Dimensions will be recorded once the files exist.

- `chibi-uika.png`
- `chibi-mutsumi.png`
- `chibi-umiri.png`
- `chibi-nyamu.png`
- `chibi-tomori.png`
- `chibi-anon.png`
- `chibi-soyo.png`
- `chibi-taki.png`
- `chibi-rana.png`
- `chibi-mana.png`
- `hero-starfield.png`
- `map-tokyo-astral.png`
- `banner-world.png`
- `banner-chronicles.png`
- `banner-diary.png`
- `banner-creator.png`
