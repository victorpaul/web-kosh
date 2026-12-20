# web-kosh

Personal website. Angular app lives in `web/`. The previous plain HTML/CSS/JS
version is kept in `archive/` for reference only — never edit it, never wire
it into the build.

## Composition-first rule

The whole point of this app is that a new page is assembled from existing
pieces, not written from scratch. Before adding markup/logic to a page,
check whether it already exists as a component under `shared/components/`.
If similar-but-not-identical UI is needed, prefer extending an existing
component with an `@Input`/slot over copy-pasting its template.

A new page should read almost like a list of `<app-*>` tags in its template.

## Structure (`web/src/app/`)

- `core/` — singleton services, models, no UI. Injectable with `providedIn: 'root'`.
  - `theme/theme.service.ts` — current theme as a signal, persists to
    localStorage, applies `data-theme` on `<html>`.
  - `i18n/` — site-wide localisation (Ukrainian + English), used by every page.
    `I18nService.lang` is a signal (persisted, sets `<html lang>`), `t(key, params)`
    translates with `{placeholder}` filling; templates use the `t` pipe
    (`{{ 'nav.me' | t }}`). All strings live in `i18n/strings/uk.ts` and `en.ts`.
  - `storage/local-storage.ts` — try/catch wrappers around localStorage; use
    these instead of touching `localStorage` directly.
  - `timeline/timeline.service.ts` — fetches timeline data.
  - `models/` — plain interfaces/types shared across the app.
- `shared/components/` — presentational, reusable, standalone components.
  Each owns its own template + scss file (no inline templates/styles).
  Each is self-contained: state it needs (e.g. gallery open/closed) lives
  inside the component, not lifted to a parent unless truly shared.
  - `theme-toggle/` — button that reads/toggles `ThemeService`.
  - `typing-text/` — renders `[text]` input with a typewriter effect.
  - `image-gallery/` — takes `[images]: string[]`, renders a thumbnail grid;
    clicking an image opens a fullscreen viewer with a thumbnail rail and
    keyboard (Esc/←/→) navigation. Fully self-contained, reusable anywhere a
    list of image URLs needs to be browsable.
  - `timeline/` — fetches timeline items via `TimelineService`, renders the
    work/personal filter toggles and the timeline list, delegating any
    per-item images to `image-gallery`.
- **One page shape everywhere:** a full-height column on the left (home: photo
  and links; kid-tasks dashboard: intro, 320px; worksheet pages: the settings,
  320px, sticky) and the content on the right; it stacks on phones. New pages
  follow it. Exception: the CV, which is a centred sheet of paper.
- `layout/` — structural chrome shared across pages: the header with the nav,
  the language switch and the theme toggle. Every page, including kid tasks,
  gets language and theme from this one top panel — never add page-local
  language/theme pickers.
- `pages/` — one component per route. A page composes `layout` +
  `shared/components` + its own layout CSS. Avoid putting reusable logic
  directly in a page component — push it down into `shared/components` or
  `core` instead.
  - If a page has several distinct logical blocks (sections of a document,
    steps of a flow, etc.) and you expect to reshuffle/restyle them, split
    it into `pages/<name>/sections/<block>/` — one component per block,
    page-local (not under `shared/`, since they're only meaningful in this
    page's context). The top-level page component then does almost nothing
    but wire fetched data to `<app-*>` tags in a fixed order, so trying a
    different layout means reordering/restyling those tags, not rewriting
    markup. See `pages/cv/` for the pattern.

## My apps (`pages/project/`, route `/apps/:id`)

- One page renders every app (Chalk Watch, Namapi, RooTS, Owl); each has its own
  top-nav tab in `layout/header`. Content is data: `public/data/projects.json`
  (`core/models/project.model.ts`, `LocalizedText` everywhere), loaded by
  `core/projects/project.service.ts`. The text sells the outcome — what the
  user gets — never how it is built (no languages, frameworks, AI, hosting,
  architecture): the owner keeps that private. Adding an app = a JSON entry, its icon in
  `public/img/projects/`, a header tab and a `nav.` key — no new component.
  `"hidden": true` closes an app's page (its header tab is removed by hand): RooTS is hidden until its content is updated.
- Sections (`pages/project/sections/`): `project-summary` (left column: icon,
  tagline, status, platforms, links, facts) and `project-section` (heading +
  paragraphs/points); screenshots go through `image-gallery`.
- Platform labels are `project.platform.<id>`; their icons are a map in
  `project-summary`. `public/fonts/fontawesome.css` is a hand-picked subset —
  a new icon needs its `:before` codepoint added there (use `fas`/`fab`).

## CV (`pages/cv/`, route `/cv`, English only)

- Not in the top nav on purpose: it is reached from the small CV icon next to
  LinkedIn/GitLab/GitHub on the home page (the owner doesn't want the CV
  highlighted above the other resources).

- Data: `public/data/cv.json` (`core/models/cv.model.ts`) is structured, not
  prose blocks: jobs have `start`/`end` ("YYYY-MM", or "YYYY" if the month is
  unknown; `end: null` = current) and a short `stack` tag list; skills are
  `skillGroups` with `core: true` marking the short (sidebar) list. Durations are
  computed in `cv-period.ts` (inclusive months, LinkedIn-style) — never type them.
- Sections (`pages/cv/sections/`): one presentational component each, data in
  via signal inputs, all wrapped in the `cv-section` shell (spaced uppercase
  heading). Generic ones are reused: `cv-text` (about / AI / summary),
  `cv-list` (soft skills, languages, hobbies, domains), `cv-skills`
  (`variant: 'core' | 'all'`).
- Layouts (`cv-layouts.ts`) are config, not templates: areas holding ordered
  section slots (+ `printBreak`). `cv.component.html` renders any layout; its
  look is `.layout-<id>` in `cv.component.scss`, driven by CSS variables such as
  `--cv-heading-size` per area. Only `classic` (the PDF look) exists so far;
  planned: more layouts, a layout switcher, section variants (skill cloud,
  experience timeline) and cross-highlighting via the job `stack` tags.
- The CV is always black-on-white paper (both themes). Print uses the named
  `@page cv` with margins; check changes by printing to PDF (Classic = 5 A4
  pages, page 1 must keep both columns). Use `@media screen` for phone rules —
  an A4 print page is narrow enough to trigger plain `max-width` queries.

## Localisation

- **No hard-coded UI text** in templates or components: every string goes into
  both `core/i18n/strings/uk.ts` and `en.ts`. Missing keys fall back to English,
  then to the key itself. Ukrainian is the main language of kid tasks.
- Key prefixes: `nav.`, `site.`, `timeline.`, `theme.`, `app.` (site chrome);
  `kids.`, `common.`, `w.`, `m.`, `col.`, `learn.`, `ruler.`, `prob.`, `c.`, `wp.`, `a.`, `p.` (kid tasks:
  dashboard, shared, writing, math, column math, learn column adding, number line, word problems,
  colours, words & pictures, arrow paths, papers).
- In code use `I18nService.t()`; in templates the `t` pipe. Both read the
  `lang` signal, so OnPush views re-render on a language switch with no
  extra wiring. Don't cache translated text in state.
- Content data carries its own translations: in `public/data/timeline.json`
  every text field is either a plain string (same in all languages — years,
  company-name links) or `{ "en": …, "uk": … }` (`LocalizedText`). Render it
  with the `localize` pipe or `I18nService.localize()`. Company names are never
  translated; translate only the words around them. Entry titles stay English
  in every language (owner's choice), and so does the 1987 "Born" entry.
- Starter content of new kid sheets (e.g. the sample writing sheet) is created
  in the current language from `*.default.*` keys; once saved it is user text.

## Kid tasks (`pages/kid-tasks/`, route `/kid-tasks`, lazy-loaded)

Printable A4 worksheets for kids, generated in the browser ("Worksheet Press").
Ported from a standalone plain-JS app, behaviour kept 1:1.

- `kid-tasks.routes.ts` — dashboard + one route per worksheet page:
  `home/` (cards), `writing/`, `math/`, `number-line/` (sums on a ruler), `learn-add/` (learn column adding),
  `problems/` (word problems),
  `column/` (column math), `colors/`, `words/` (words & pictures), `paths/`
  (arrow paths), `papers/`.
- Each page = `<page>.model.ts` (types, defaults, **pure generator
  functions** returning data) + a component (state, actions) + a template
  that renders that data. Generators never produce text, only keys
  (colour, shape, operation), so saved sheets survive a language switch.
- **Phones (below 900px, `PHONE_LAYOUT_QUERY` in `kit/layout.ts`):** no sheet
  preview and no Generate button; Print generates fresh tasks and then prints
  (`sheet-actions`). Desktop prints exactly the preview. Pages where you edit
  inside the sheet (Writing) set `[previewOnPhones]="true"`. The preview is
  hidden with `@media screen` only, so it still prints.
- **A new task is assembled from the kit**, not hand-built: its rail is a list of
  `app-rail-group`s holding kit controls, then `app-sheet-actions`, then the
  saved list; page-per-puzzle sheets are `app-page-sheet`s. The page itself only
  owns its settings logic, generator (`<task>.model.ts`) and the sheet body.
  Never hand-write `.grp`, checkboxes, pill loops, print buttons or the storage
  note in a page — if a control is missing, add it to the kit.
- `components/` — the reusable worksheet kit:
  - `worksheet-layout` — rail + stage shell (`titleKey`, `taglineKey`,
    `[stacked]` for several sheets, `storageKey` for the note at the rail's end); rail content is projected with
    `<ng-container ngProjectAs="[rail]">`.
  - `toggle-pill.directive` (`button[wsTogglePill] [on]`), `level-picker`
    (1·2·3), `task-row` (pill + level + hint), `saved-list` (saved sheets),
    `shape` (coloured SVG shapes + the `COLORS`/`SHAPES` tables),
    `rail-group` (rail block: `titleKey`, content, `hintKey` + `hintParams`),
    `check-option` (checkbox + label + optional note),
    `toggle-group` (on/off pills from `ToggleOption[]`, optional colour dot,
    keeps `min` on and shows `minMessageKey` with `{n}`),
    `sheet-actions` (Generate? / Print / "save as" name / Save / hint; extra
    buttons projected; printing is handled inside),
    `page-sheet` (one A4 page: body, "Done!" box; owns
    the page break),
    `number-stepper` (field + big − / + buttons, optional `captionKey`, clamps to min/max itself and
    emits a clean number; `size="small"` for in-sheet toolbars — use it for
    every number setting, never a bare `<input type="number">`),
    `match-block` (two columns joined by pencil lines; the page passes
    `let-i` templates for each side — used by colours and words & pictures),
    `column-task` (one column sum/difference/product, one digit per square,
    sized by the parent's `--cell`; teaching extras: own squares, answer boxes,
    "start here" arrow, highlighted place, answer digits filled in, `blank` numbers — layout in
    `column-task.layout.ts`), `place-group` (one digit as counting pictures:
    ones = dots, tens = sticks, hundreds = squares; reserves room for 9 so rows
    line up, `fit` for a lone group).
- `kit/` — `WorksheetStore` (working state + saved library in localStorage),
  `random.ts` (`rnd`, `pick`, `shuffle`, `clone`, `fillDistinct`), `digits.ts`
  (`digitsOf`, `carriesInSum` …), `files.ts` (file picker, image downscale,
  `clampField` for number inputs).
- Shared worksheet CSS is global in `src/styles/_worksheets.scss`, scoped under
  `.ws` (tokens, rail, inputs, pills, the white A4 `.sheet`, print rules);
  page SCSS keeps only what is specific to that page. `.sheet.page` is the shared
  "exactly one A4 page" sheet (`.body`, `.done` box, page
  breaks) used by colours and arrow paths.
- Words & pictures: `words/vocabulary.ts` lists pictures (emoji) with ONE clear
  name; the words are i18n keys `v.<key>`, unique per language. Look-alikes (🚗/🚕, 🐭/🐀, 🐔/🐓) and second names of
  one picture (діамант/алмаз) point to one base word with `like`: such words never share a sheet, or it
  would have two right answers. A word without `enSyllables` is for Ukrainian sheets only (no `v.` key in `en.ts`).
  Things with no emoji (ґудзик, юла, акваріум…) are our own flat SVGs in `public/img/kid-tasks/words/<key>.svg`.
  Adding a picture set: new sets go last; `knownSets` then switches them on in sheets that had every set on. Length filters count
  letters only and use the current language; after a language switch only
  pages that no longer fit are regenerated. Every picture has a `set` (the
  math picture sets, plus ones used only here); the sheet uses only enabled sets. Look at a new picture as Windows
  draws it before adding it (the milk glass looks empty, the sponge like a potato). Words are also picked by syllables
  (1 · 2 · 3 · 4+), first letter and a part the word contains; a checkbox leaves out words with йо/ьо (`WordFilter`). Ukrainian syllables are counted from the vowels,
  English ones are given per word (`enSyllables`). The part is any letters in a row, not checked against syllable
  borders. Sheets printed together repeat a word only when there are no new ones left.
- Column math: one page per operation (+, −, ×), each with a level 1–3 (1 no
  carrying/borrowing, 2 with it, 3 bigger numbers: 2+ carries, borrowing across
  a zero, × a 2-digit number with two partial rows). Tasks are digits on squared
  "school notebook" paper; `column-layout.ts` measures everything in whole squares
  (8mm, a 23 × 29 grid) so digits, drawn signs and rules land on the grid lines.
  Slot size comes from the level, not the numbers, so a page looks the same each
  time; the sign sits left of the longer number and a longer answer goes under it
  (the block never hints how long the answer is).
  Two looks: cards (default; `card-layout.ts` picks columns and the biggest squares for the count, pale yellow
  answer squares, a small box for the carried digit from level 2, a different animal per card from
  `card-animals.ts`) and the squared sheet. "Only 2-digit numbers" has its own generators per level. Sheets saved
  before the cards existed open as squared sheets with any numbers.
- Number line: short sums, each a card with its own full-width ruler below it (0–10, can be set up to 0–20); no zeros,
  at most 9 jumps; one page per operation (+, −). At most 5 rows, 4 with the worked example on top:
  the child draws the same arrows, so rows need room between sum and ruler (fewer rows = more, `plainRowHeight`). The ruler looks like a
  real wooden one (pale yellow, marks hanging from the upper edge, faint tenths). The example
  links the sum to the ruler: blue = the first number and its place, coral = the second number, split into an
  arrow per jump (jumps carry no numbers, owner's choice), green = the result, its arrow going into the box from the right side. Only the example has coloured lines.
  Every ruler has grey dashed arcs to trace (`jumpPlaceholders`), over every gap: only the needed ones would give the answer
  away. The example skips the arc under its hero. The same grey marks link the sum to the ruler: a dot under the first number
  and over every ruler number (step 1: mark the start), an arc over the second number (step 2: that many jumps); the
  example has them coloured in. Geometry in mm is in
  `ruler-row/ruler-row.layout.ts`. `heroes.ts`: who jumps and the treat beside the answer box
  (frog–fly, bunny–carrot, dino–chicken); every row gets a random one of the enabled heroes,
  never the same twice in a row. On the ruler the hero appears only in the example, behind the first number — never at 0, a child would count from there. Adding has no crossing lines; taking away has exactly one, which is why its
  example starts in the right part of the ruler (`exampleStarts`).
- Learn column adding: the teaching page for a child who finds maths hard and can hardly read (the
  owner's real goal; column math is the practice page). Addition only, never a carry, no zeros; levels are
  just number size (43 + 5 · 43 + 25 · 243 + 315). **No words on the sheet**: one sum is a
  strip of picture cards top to bottom (`step-strip/`): "12 + 1 =" → the same column with arrows showing
  where each number goes → one card per place (column highlighted, "2 + 1 = 3" beside it, the missing digit
  of a shorter number is an empty box; amber arrows carry the column's top digit over and its bottom digit
  under into that little sum) → "12 + 1 = 13" with an arrow from the column's answer. Two strips side by
  side, split by a line: the example done (left) and the same cards with empty boxes (right); example off =
  two empty strips. Sticks & dots under each step's sum are a switch. Geometry is in squares
  (`step-strip.layout.ts`); the square size is the biggest that fits two strips across (`cellMmFor`).
- Word problems (`problems/`): compound problems from the school book — the whole and two parts are known,
  find the third. The sheet is the book's table: Задача · Вид задачі («Складена задача.») · Розв'язання.
  The whole solution cell is notebook squares (5mm, 18 across) and everything in it takes whole squares:
  the short record (three lines of two squares, text in the lower square), written out only in the first
  row as the example, then labelled room for «I спосіб» and «II спосіб». Levels: 1 up to 50, 2 up to 100,
  no crossing a ten; 3 up to 100 with crossing (`problems.model.spec.ts`). 2–3 problems a page (more do
  not fit). Stories are i18n keys `prob.s.<story>.*`; nouns after numbers are `one|few|many` forms
  picked by `core/i18n/plural.ts`. Themes are toggles: everyday and Minecraft (the owner's daughter loves
  it). Minecraft stories pick three different things (`prob.thing.*`: 20 blocks to mine, building blocks,
  hostile mobs only — near the base or attacking the player, forest and farm animals with the owner's
  cute names: овечки, курочки, свинки; gems for a necklace) and, where the story has one, an actor (player, villager, trader) per problem —
  all in `STORY_DEFS`; the spec checks every story's keys exist in both languages. A thing key is either counted with a unit or
  by its own forms, never both (`diamond` the block vs `diamondGem`). The short record must fit 18 squares:
  keep labels and units short (necklace uses «к.»).
  Every Minecraft story has a picture under its type (`icon` in `STORY_DEFS`): items from the Kenney
  Voxel Pack (CC0, from OpenGameArt) in `public/img/kid-tasks/problems/`; `tree.svg` is its leaves and
  trunk tiles put together.
- Arrow paths: difficulty is only the number of steps (3–14, default 6; the
  grid's width and longest step grow with it — `gridFor()`). No pre-drawn example step:
  the owner found it confusing. Field height is a setting in rows
  (`height` on the puzzle, missing = square in old saves — `heightOf()`): from
  square up to the whole A4 page (`maxHeightFor()` in `paths.scenery.ts`; the
  drawing is always 150mm wide, its height follows the rows). The generator's guarantees (start on the left
  edge, no point visited twice, no repeated/reversed direction, end on the
  top/right/bottom border) are what make the answer unique — keep them.
  Obstacles (0–12, default 4, shown as stones) go only in squares that share
  not even a corner with the path (`placeObstacles`), so the correct path never
  touches one — the sheet promises that. Changing the count keeps each path.
  The grid is drawn as dots (the path goes over them) on a pale grass field
  ringed by trees: layout in `paths.scenery.ts`, sprites in
  `public/img/kid-tasks/paths/` (first frames cropped from the Tiny Swords free
  pack). The grass stays pale so a pencil line shows on it. Every sheet is a
  knight (Blue Warrior) walking to his castle (Blue Castle), drawn big as the
  reward at the end. The castle keeps clear of the end dot. The drawing's
  margins are sized so the castle fits even right of the field.
  Enemies (0–8, default 3; land enemies from the Tiny Swords Enemy Pack, files
  `enemy-*.png`) follow the same rule as stones (`placeObstacles` with the
  stones as `taken`, so two never share a square). Each square always gets the
  same stone or enemy, picked from its position.
  Items (coins and meat, 0–6, default 3; both kinds whenever there are two or
  more) lie only where a step of the right path ends and it turns, never on
  the start or end (`placeItems`, `turnPoints`), so a kid finishes counting a step
  before picking one up (meat mid-step made kids lose count). Dots are drawn over every picture on the field, so a kid
  sees an item sits on a dot to walk through, not where the path stops. Under the field is one empty box per item, so the kid ticks
  them off and sees whether the path found them all. `paths.model.spec.ts`
  checks these rules: `npx ng test --watch=false --browsers=ChromeHeadless`.
- **Never rename a page's storage key** (`worksheet-press-*`): that loses the
  user's saved sheets. Merge loaded state with defaults so new options appear
  in old saves.
- Page state is a plain mutable object changed only in event handlers (which
  trigger OnPush change detection); after async work (file reads) call
  `markForCheck()`.

Worksheet design rules (audience: kids 8+, including autistic kids):
- One task type per page, same layout every time. **No instruction text on any
  sheet** — never add one (owner: the tasks are obvious without it). No title and
  no "Name: ____" either.
- Every task must have **exactly one correct answer**; no trick questions.
  When changing a generator, run it many times (uniqueness, answer present,
  no duplicates) before calling it done.
- Task types are toggles, each with its own difficulty 1–3; the level changes
  parameters, not the wording.
- The sheet is always paper-white with dark ink, even in dark theme. Say in
  the rail when a page needs a colour printer.
- Check changes by printing to PDF: each sheet must fit one A4 page.

## Conventions

- Standalone components only (no NgModules). Every component sets
  `changeDetection: ChangeDetectionStrategy.OnPush`.
- State: Angular `signal()`/`computed()`, not RxJS `BehaviorSubject`, unless
  the data is inherently a stream (HTTP calls use `HttpClient` + `Observable`
  as usual, converted to state via `.subscribe()` into a signal, or
  `toSignal()`).
- Styling: SCSS, one file per component, scoped to that component. Global
  theme variables (colors) live in `src/styles.scss` under `:root` and
  `[data-theme='dark']` — components consume them via `var(--token)`, never
  hardcode colors.
- New components use signal inputs/outputs (`input()`, `output()`); older
  ones still use `@Input` — convert them when touching them.
- Static assets (images, fonts, pdfs, JSON data files) go in `web/public/`
  and are referenced with an absolute path (`/img/...`, `/data/...`).
- Do not reach into `document`/`localStorage` from components directly for
  anything already wrapped by a `core` service (e.g. theme) — go through the
  service.

## Adding a new page

1. Create `pages/<name>/<name>.component.ts` (+ html/scss), standalone,
   composed from existing `shared/components` where possible.
2. Register its route in `app.routes.ts`.
3. If the page needs a new nav entry, add it to `layout/header`.
4. Only create a new `shared/components/*` piece if the page needs UI that
   doesn't exist yet — and build it generic enough (via `@Input`) that other
   pages could reuse it too.

## Planned

- Firebase integration is planned (likely hosting + maybe Firestore/Auth
  later). Don't hardcode assumptions that preclude adding a `core/firebase/`
  service later.
