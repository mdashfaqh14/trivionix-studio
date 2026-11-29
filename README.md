# Trivionix Studio — website

> **Proprietary — all rights reserved.** See [LICENSE](LICENSE). Not for copying, reuse or redistribution.

A studio portfolio website with scroll animations, a project archive, case-study pages, a
contact form that saves enquiries to a database, and a private admin panel to read them.

- **Front end:** Vue 3, Vue Router, GSAP (ScrollTrigger), Lenis smooth scroll, built with Vite
- **Back end:** a small Node.js server (no framework) with SQLite — serves the site, receives the
  contact form, and runs the admin panel on a separate port
- **Tests:** Vitest

> **Line numbers in this guide** match this version of the code. If you edit a file and lines
> move, search for the quoted text instead — every entry below shows the exact text to look for.

---

## Contents

1. [Run it](#1-run-it)
2. [Project map](#2-project-map)
3. [New client in 10 steps](#3-new-client-in-10-steps)
4. [Business details — one file](#4-business-details--one-file)
5. [Page-by-page text reference](#5-page-by-page-text-reference)
6. [Case studies (projects)](#6-case-studies-projects)
7. [Colours, fonts and cursors](#7-colours-fonts-and-cursors)
8. [Images, video and animation](#8-images-video-and-animation)
9. [Contact form, admin panel and server](#9-contact-form-admin-panel-and-server)
10. [Legal pages](#10-legal-pages)
11. [SEO and sharing](#11-seo-and-sharing)
12. [Deploying](#12-deploying)
13. [Tests and troubleshooting](#13-tests-and-troubleshooting)

---

## 1. Run it

Requires **Node.js 22.13 or newer**.

```sh
npm ci                        # install
cp .env.example .env.local    # local settings
npm run build                 # build site + admin
COOKIE_SECURE=false npm start # start the server
```

- Site: http://127.0.0.1:8787/
- Admin: http://127.0.0.1:8788/admin/

While developing, keep `npm start` running (it handles the contact form) and in a second
terminal run `npm run dev` for live reload. Vite prints the address to open; it forwards
`/api` calls to the server on port 8787 (`vite.config.js`, line 7).

**Create an admin login** (asks for a password; none are stored in the project):

```sh
npm run admin -- add owner
```

| Command | What it does |
|---|---|
| `npm run dev` | Live-reload development server |
| `npm run build` | Builds the site to `dist/` and the admin to `dist-admin/` |
| `npm start` | Runs the Node server (site, contact endpoint, admin) |
| `npm run admin -- add <name>` | Adds an admin user |
| `npm test` | Runs all tests |

---

## 2. Project map

```
index.html                     Page shell for the public site
admin/index.html               Page shell for the admin panel
public/                        Copied as-is: favicon.ico, og-cover.webp, cursors/
server/                        Node server: config, contact endpoint, admin API, database
src/
  content/
    site.config.js             ← ALL business details (name, email, phone, legal info)
    projects.data.js           ← Case studies
    legal/terms.data.js        ← Terms of Use text
    legal/privacy.data.js      ← Privacy Policy text
  seo/site.js                  ← Page titles and descriptions
  components/
    header/Header.vue          Top navigation
    sections/                  One folder per homepage section (hero, brand, result,
                               services, archive, process, team, why-us, cta)
    footer/                    Pixel village footer
    ui/                        Contact form, buttons, logo
    notice/                    Cookie banner, "message sent" notice
  pages/                       Home, project page, legal page, 404
  admin/                       Admin panel (login, enquiries list, enquiry detail)
  assets/
    styles/variables.css       ← Colours, fonts, cursors
    images/, icons/, fonts/    All media
tools/brand_assets.py          Regenerates favicon and share image
assets-catalog.csv             Every media file: size, where it is used, whether it shows the brand
my-projects/PROJECTS.md        Template for collecting a client's case studies
```

Homepage section order (top to bottom): **Hero → Brand statement → Results → Services →
Archive (projects) → Process → Team → Why us → Contact (keyboard) → Footer**.

---

## 3. New client in 10 steps

| # | Change | Where |
|---|---|---|
| 1 | Name, tagline, email, phone, legal details | `src/content/site.config.js` lines 10–33 ([§4](#4-business-details--one-file)) |
| 2 | Browser tab title before the app loads | `index.html` line 2 (`<title>`) and `admin/index.html` line 9 |
| 3 | Favicon and share image | run `python tools/brand_assets.py --name "Client" --tagline "…"` ([§8](#8-images-video-and-animation)); the footer cloud lettering updates by itself |
| 4 | Logo mark | `src/components/ui/AppLogo.vue` lines 3–4 + the three logo SVGs in [§8](#8-images-video-and-animation) |
| 5 | Colours | `src/assets/styles/variables.css` lines 7–57 ([§7](#7-colours-fonts-and-cursors)) |
| 6 | Homepage text | [§5](#5-page-by-page-text-reference), section by section |
| 7 | Case studies | `src/content/projects.data.js` + `src/seo/site.js` line 43 ([§6](#6-case-studies-projects)) |
| 8 | Team members (names, photos) | `src/components/sections/team/members.js` ([§5 Team](#team--srccomponentssectionsteam)) |
| 9 | Images that contain the brand name | the files marked **yes** in `assets-catalog.csv` ([§8](#8-images-video-and-animation)) |
| 10 | Legal pages | fill the legal fields in step 1, then review [§10](#10-legal-pages) |

Then `npm run build`, open the site and click through every section.

---

## 4. Business details — one file

**`src/content/site.config.js`** — everything here flows automatically into the header,
footer, page titles, admin panel, "Why clients stay with …" heading, footer speech bubble
and both legal pages.

| Line | Field | Used for |
|---|---|---|
| 10 | `brand` | Header logo text, page titles, "Why clients stay with ___", footer bubble, admin, legal pages (`[BRAND]`) |
| 11 | `studioName` | Footer copyright, legal pages (`[STUDIO NAME]`) |
| 12 | `tagline` | Hero subtitle and the homepage `<title>` / description |
| 15 | `email` | Footer, legal pages, privacy contact (unless `privacyEmail` is set) |
| 16 | `privacyEmail` | Privacy Policy contact; `null` = use `email` |
| 17 | `phone` | Footer and legal pages; `null` = hidden everywhere |
| 18 | `address` | Legal pages; `null` = line removed |
| 21 | `siteUrl` | Legal pages |
| 22 | `legalEntity` | Legal pages (registered company name) |
| 23 | `country` | Legal pages (country of registration) |
| 24 | `jurisdiction` | Terms — governing law |
| 25 | `courts` | Terms — which courts handle disputes |
| 26 | `invoiceTerms` | Terms — payment term |
| 29 | `dataProcessors` | Privacy — services that process personal data |
| 30 | `formServices` | Privacy — CRM / form / booking tools |
| 31 | `analytics` | Privacy — analytics provider (or "none") |
| 32 | `adTracking` | Privacy — advertising / tracking services |
| 33 | `retention` | Privacy — how long enquiries are kept |
| 35 | `year` | Footer copyright year (automatic) |
| 39–57 | `LEGAL_TOKENS` | Maps `[PLACEHOLDER]` words in the legal texts to the fields above |

Any legal field left as `null` stays visible on the legal page as a highlighted
`[PLACEHOLDER]`, so missing details are easy to spot before launch.

---

## 5. Page-by-page text reference

### Header (top navigation) — `src/components/header/Header.vue`

| Line | What | Current text |
|---|---|---|
| 22 | Logo text | `{{ SITE.brand }} studio` (name comes from site.config) |
| 75, 82 | Header button | `Start a Project` |
| 157–163 | Menu items and the section each jumps to | `About → #brand`, `Services → #services`, `Projects → #archive`, `Process → #process`, `Contact → #cta` |

### Hero — `src/components/sections/hero/HeroSection.vue`

| Line | What | Current text |
|---|---|---|
| 69–70 | Headline | `What does your` / `business` (highlighted) / `need?` |
| 78 | Subtitle | `{{ SITE.tagline }}` (from site.config line 12) |
| 84 | Mobile button | `Start a Project` |
| 123–126 | Background images and monitor video | see [§8](#8-images-video-and-animation) |

Floating tags around the headline — `src/components/sections/hero/HeroTags.vue`
lines 51, 59, 67, 75: `Advertising`, `Branding`, `UI Design`, `AI Video`.

"NEW CASE" card (bottom-right) — label at `src/components/projects/ProjectCard.vue` line 20;
it shows the **first** project in `projects.data.js` automatically.

### Brand statement — `src/components/sections/brand/brand.data.js`

The big sentence with animated stickers between words. Each line is
`before` text → sticker → `after` text.

| Lines | Layout |
|---|---|
| 25–61 | Desktop: 7 lines |
| 62–98 | Mobile: 10 shorter lines |
| 1–7 | The 7 sticker GIFs (`brand-1.gif` … `brand-7.gif`) |

Keep each desktop line about the same length as now (≤ ~20 characters including the
sticker gap) — the font size is calculated from the widest line.

### Results — `src/components/sections/result/ResultSection.vue`

| Line | What | Current text |
|---|---|---|
| 7–8 | Heading | `Real work.` / `Real numbers.` |
| 11–12 | Subheading | `The launches, partners and long-term clients behind the numbers.` |
| 28 / 30 / 32 | Card 1 label / number / text | `project delivered` / `250+` / `Sites and digital products shipped…` |
| 39 / 40 / 42 | Card 2 label / number / text | `CLIENT SUCCESS` / `98%` / `Clients who would hire us again` |
| 46–70 | Card 2 avatars | `images/result/avatar-1…4.webp` |
| 79–80 | Testimonial quote | `"They turned a messy brief into a clear launch plan…"` |
| 83 | Quote author | `— Head of Growth, demo client` |
| 89 / 91 / 93 | Card 3 label / number / text | `CAMPAIGN PERFORMANCE` / `3.2X` / `Average return on ad spend` |
| 97 | Card 3 footnote | `Measured across 200+ paid campaigns over the past year.` |
| 109 / 111 | Contact card | `Have a project in mind?` / `contact us` |
| 127, 191 | Card 1 background video / still | `images/result/card-bg.mp4`, `card-bg.webp` |

> The numbers (250+, 98%, 3.2X) are examples — replace them with the client's real figures.

### Services — `src/components/sections/services/services.data.js`

| Lines | Service title | Colour | Floating GIFs |
|---|---|---|---|
| 19–21 | `AI-POWERED` / `VIDEO` | `--blue-100` | `video-1…3.gif` (lines 1–3) |
| 31–33 | `WEB` / `INTERFACES` | `--orange-200` | `web-1…3.gif` (lines 5–7) |
| 43–45 | `TYPOGRAPHY` / `SYSTEMS` | `--pink-400` | `typography-1…3.gif` (lines 9–11) |
| 55–57 | `VISUAL` / `IDENTITIES` | `--lime-100` | `visual-1…2.gif` (lines 13–14) |

Each entry also lists its GIFs with position, size and rotation right below the title.
The label above the list (`What we create`) is in `ServicesSection.vue`.

### Archive (project list) — `src/components/sections/archive/`

| File : line | What | Current text |
|---|---|---|
| `ArchiveSection.vue` : 16 | Intro headline (desktop) | `See what` / `we’ve` / `shipped.` |
| `ArchiveSection.vue` : 58 | Intro headline (mobile) | same text |
| `ArchiveSection.vue` : 139–140 | Intro paragraph | `Selected launches, campaigns and brand systems…` |
| `ArchiveSection.vue` : 72–74 | Computer screen (mobile) | `ENTER THE ARCHIVE` / `Scroll to explore` |
| `ArchiveSection.vue` : 94–96 | Computer screen at the end (mobile) | `LIKE WHAT YOU’VE SEEN?` |
| `ArchiveList.vue` : 13, 20 | List heading | `Archive` |

On desktop the computer zoom and the "LOADING ARCHIVE" screen are **image sequences**
(`images/archive/opening/` and `ending/`) — the text is part of the pictures.

### Process — `src/components/sections/process/ProcessSection.vue`

| Lines | Stage | Title | Description starts with |
|---|---|---|---|
| 65–78 | 01/04 | `Discovery` (68) | `We dig into your market…` (69) |
| 79–91 | 02/04 | `Strategy` (82) | `Findings become a plan…` (83) |
| 92–104 | 03/04 | `Execution` (95) | `Design, code and content come together…` (96) |
| 105–117 | 04/04 | `Guardianship` (108) | `Launch is the start, not the finish…` (109) |

Each stage also has `label: 'Process'`, `date: '0X/04'` (the counter), its colour, and two
images (lines 53–60): the illustration and the big faint word behind it
(`discovery-text.webp` etc.). **If you rename a stage, also replace its `-text.webp` image.**

### Team — `src/components/sections/team/`

| File : line | What | Current text |
|---|---|---|
| `TeamSection.vue` : 6–7 | Heading | `Every skill you need,` / `under one roof.` |
| `TeamSection.vue` : 10–11 | Paragraph | `Brand, product, code, AI video and paid media — specialists who plan together and ship together.` |
| `TeamSection.vue` : 43 | Centre logo | `icons/team-logo.svg` |
| `members.js` : 1–2 | Team photos | `images/team/md-ashfaq.webp`, `images/team/claude-ai.webp` (400 × 400, shown in a circle) |
| `members.js` : 17 / 34 | Names shown under the photos | `Md Ashfaq` / `Claude AI` |
| `members.js` : 18 / 35 | Name-tag colour | `blue` / `orange` (styles in `src/assets/styles/tags.css`) |
| `members.js` : 22–31 / 39–48 | Position and size (wide screens: `x, y, size, label`; smaller screens: `nx, ny, nsize, nlabel…`) | |
| `arrows.data.js` : 30, 54 / 96, 132 / 150 | Light beams from the logo to each member (wide-screen beams / smaller-screen beams / `SHOWN` = which beams are drawn). A beam belongs to the member with the same name in its `role` field | |
| `TeamSection.vue` : 97 | Order the portraits appear in during the entrance animation (line 104: which portrait gets the pulse ring) | |

**Adding or renaming a member:** change the name in `members.js` **and** the matching `role:`
in `arrows.data.js` (once in the wide list, once in the narrow list) and in `SHOWN` — the
beam only appears when the names match. Put the photo in `src/assets/images/team/`.
| `options.js` : 12–93 | Service tags (`text:`) | `Brand Strategy`, `UI/UX Design`, `Websites` … `…and more` |
| `options.js` : 1–6 | Tag illustrations | `images/team/option-1…6.webp` |

### Why us — `src/components/sections/why-us/`

| File : line | What | Current text |
|---|---|---|
| `WhyUsSection.vue` : 70–74 | Heading | `Why clients stay with` + brand (automatic) + `studio` |
| `WhyUsSection.vue` : 83 | Card buttons | `Start a Project` |
| `why-us.data.js` : 11 / 12 / 14 | Card 1 title / text / button note | `All together` / `Strategy, design and build in one team.` / `No hand-offs between agencies…` |
| `why-us.data.js` : 20 / 21 / 23 | Card 2 | `Clear process` / `Four stages, no surprises along the way.` / `You always know what stage we are in…` |
| `why-us.data.js` : 31 / 32 / 34 | Card 3 | `30+ skill sets` / `Specialists for every part of a launch.` / `Design, engineering, AI video and media buying…` |
| `why-us.data.js` : 40 / 41 / 43 | Card 4 | `Built for you` / `No templates. Work shaped to your goals.` / `Every project starts from your goals…` |
| `skills.data.js` : 26–130 | Tool/skill chips (`name:`) | `SEO`, `After Effects`, `GitHub`, `Figma`, `Weavy`, `Content marketing`, `Claude`, `Webflow`, `AI development`, `Framer`, `Graphic design`, `Google Ads` |
| `network.data.js` | Icons on the network graphic | `images/why-us/node-1…8.webp` |

### Contact (keyboard) — `src/components/sections/cta/CtaSection.vue`

| Line | What | Current text |
|---|---|---|
| 20–23 | Heading | `Ready to` / `make it` / `real?` |
| 28 | Hint | `Press «Enter» to start a project.` |

### Contact form — `src/components/ui/`

| File : line | What | Current text |
|---|---|---|
| `ContactForm.vue` : 41 | Title | `Drop us a message` |
| `ContactForm.vue` : 43–44 | Intro | `Tell us what you’re planning. A real person replies within one working day.` |
| `ContactForm.vue` : 232 | Send button | `Start a Project` |
| `contact-form.data.js` : 4, 7 | Name field label / example | `Your name` / `e.g. Alex Morgan` |
| `contact-form.data.js` : 11, 14 | Email field label / example | `Email` / `e.g. alex@morgandesign.com` |
| `contact-form.data.js` : 18, 20 | Project type label / prompt | `Project type` / `Select a project type` |
| `contact-form.data.js` : 24, 27 | Details label / prompt | `Project details` / `Tell us about your goals…` |
| `contact-form.data.js` : 31–39 | Project type options | `Website Design & Development` … `I need a consultation` |
| `contact-form.data.js` : 43+ | Error messages | per field |

### Footer (pixel village) — `src/components/footer/`

| File : line | What | Current text |
|---|---|---|
| `Footer.vue` : 17–23 | Brand name written in pixel clouds (live, animated) | uses `SITE.brand` automatically — see below |
| `Footer.vue` : 88–89 | Phone, email | from site.config (automatic) |
| `Footer.vue` : 91 | Copyright | `© {year} {studioName}. All rights reserved.` (automatic) |
| `Footer.vue` : 93–94 | Legal links | `Terms of Use`, `Privacy Policy` |
| `scene.data.js` : 20 | Main cabin bubble | `Welcome to {brand}.` / `Pull up a chair by the fire.` |
| `scene.data.js` : 29 | Cabin by the stream | `Good work is simple to use` / `and easy to grow.` |
| `scene.data.js` : 38 | Cabin on the hill | `Made carefully, tested often` / `and built to last.` |
| `scene.data.js` : 55 | Campfire | `So, what are we making?` / `Tell us where you’re headed.` |
| `scene.data.js` : 64 | House in the trees | `Every big launch starts small.` |
| `scene.data.js` : 73 | House on the cliff | `You can see the next quarter from here.` |
| `scene.data.js` : 82 | Mailbox (opens the form) | `Leave a note in the mailbox` / `and we’ll write back.` |

Lines 7–88 (`WIDE_SCENE`) are the desktop footer; lines 89–169 (`NARROW_SCENE`) repeat the
same bubbles for the **mobile** layout (e.g. line 102) — change both.

**Cloud wordmark** — `src/components/footer/CloudWordmark.vue` draws the brand name as
pixel-art clouds on a canvas that covers the whole footer (no image), so it always matches
`SITE.brand`. While the visitor scrolls down through the footer the name **bursts** — letter by
letter, left to right — and its pieces settle into fluffy clouds floating above the village.
Scrolling back up pulls them back together into the name. Moving the mouse over the clouds
makes them ripple and tilt. It pauses while off-screen and shows the still name to visitors who
turn off motion in their system settings.

| File : line | Setting |
|---|---|
| `CloudWordmark.vue` : 30–40 | Props: `text`, `burst` (0 = name, 1 = clouds), `wordWidth`, `wordY`, `cloudBand`, `hoverStrength` (`0` = no hover effect) |
| `CloudWordmark.vue` : 50 | `LETTER_STRETCH` — letter height (1.4 = 40% taller than the font) |
| `CloudWordmark.vue` : 51–52 | Letter size; first letter is 1.24× taller |
| `CloudWordmark.vue` : 53 | Font used to shape the letters |
| `CloudWordmark.vue` : 55 | Cloud colours (white → sky-blue shadow) |
| `CloudWordmark.vue` : 61–76 | Where the burst clouds settle and how big each is — desktop list, then phone list (`x` across the width, `y` from top to bottom of the cloud band, `s` = size) |
| `CloudWordmark.vue` : 196–197 | The two small floating clouds above the word |
| `CloudWordmark.vue` : 298 | Burst timing per pixel (left-to-right stagger) |
| `CloudWordmark.vue` : 390 | Smoothing of the scroll value (higher = snappier, lower = softer) |
| `CloudWordmark.vue` : 399 | How far the mouse "wind" reaches |
| `CloudWordmark.vue` : 410 | How much the finished clouds drift |
| `CloudWordmark.vue` : 426 | Strength of the outward "pop" during the burst |
| `Footer.vue` : 20–21 | Word size and height in the sky (phone / desktop) |
| `Footer.vue` : 125–133 | Cloud band: the strip of sky still visible at the bottom of the page, ending above the rooftops (line 130: rooftop height, phone / desktop) |
| `Footer.vue` : 243–244 | When the burst happens: starts when the footer top reaches 15% of the screen, finishes at the bottom of the page |

Names up to 14 characters are supported.

### Cookie banner — `src/components/notice/SiteNotice.vue`

| Line | What | Current text |
|---|---|---|
| 14 | Message | `This website uses cookies.` |
| 16 | Link | `Learn more` (opens the Privacy Policy) |
| 29 / 40 | Buttons | `Accept all` / `Reject all` |
| 54 | Browser storage key | `trivionix:cookie-consent` — change the prefix for a new client |

---

## 6. Case studies (projects)

**`src/content/projects.data.js`**

| Line | What |
|---|---|
| 1–20 | Image imports for each project (files in `src/assets/images/projects/<slug>/`) |
| 24 | Default "AI tools" line on case pages |
| 25 | Default "Design tools" line |
| 28–65 | Project 1 — `site-director` |
| 66–99 | Project 2 — `kalk-studio` |
| 100–137 | Project 3 — `tidewright` |
| 138–155 | Three empty "Your project name" slots |
| 158–165 | Project titles (`TITLES`) |

Each project has:

| Field | Meaning |
|---|---|
| `slug` | Web address part: `/project/<slug>` |
| `heroServices` | Subtitle on the hero "NEW CASE" card |
| `gallery` | 3 images used by the archive gallery |
| `thumb` | Thumbnail in the archive list (first image) |
| `url` | "Visit live site" link on the case page (empty = hidden) |
| `page.index` / `screeningDate` / `type` / `focus` | Number, date, type and focus shown in the list and on the case page |
| `page.panels` | Case page: one entry per image; `text` = paragraph shown after it (empty = image only) |

**Adding / replacing a project**

1. Put images in `src/assets/images/projects/<slug>/` (case images are **1980 × 2094 px**).
2. Import them at the top of `projects.data.js` and add a record (copy an existing one).
3. Add the title to `TITLES` (line 158).
4. Add the slug to `PROJECT_SLUGS` in **`src/seo/site.js` line 43** (a test checks this).
5. Delete one of the empty `no-project` slots if you want to keep 6 rows in total.

The first project in the list is the one featured on the hero "NEW CASE" card.
`my-projects/PROJECTS.md` is a fill-in template for collecting project details from a client.

---

## 7. Colours, fonts and cursors

**`src/assets/styles/variables.css`**

| Line | Variable | Value | Used for |
|---|---|---|---|
| 2 | `--font-primary` | Array | Headings |
| 3 | `--font-mono` | IBM Plex Mono | Body text, buttons |
| 4 | `--font-display` | VT323 | Archive / computer screen text |
| 5 | `--font-logo` | Montserrat | Small "studio" next to the logo |
| 7 | `--blue-100` | `#0079e4` | Main brand blue (headings, links, hero sky) |
| 10 | `--blue-600` | `#add8ff` | Pale blue (brand statement start colour) |
| 19–22 | `--archive-*` | navy / lavender | Archive list |
| 23 | `--pixel-orange` | `#f34e01` | Archive buttons, accents |
| 28 | `--lime-400` | `#d7ff3f` | Buttons, logo accent block |
| 32–36 | `--pink-*` | | Process, cards |
| 38–40 | `--orange-*` | | Services, cards |
| 48–57 | black / grey / white | | Text and backgrounds |
| 96–108 | `--cursor-default`, `--cursor-pointer` | | Custom pixel cursors (`public/cursors/`) |

Font files: `src/assets/fonts/`, declared in `src/assets/styles/fonts.css` (lines 1–58).
All fonts are free for commercial use (Array: Indian Type Foundry free licence; IBM Plex
Mono, VT323, Montserrat: SIL Open Font License).

---

## 8. Images, video and animation

**`assets-catalog.csv`** lists every media file with its size, frame count or video length,
which component uses it, and whether it **shows the brand name or logo** (column F).
Keep each replacement at the **same file name, pixel size and format** and it drops in
with no code change.

### Files that contain the brand name or logo

| File | What it shows | How to change for a new client |
|---|---|---|
| `public/favicon.ico` | Logo mark | `tools/brand_assets.py` |
| `public/og-cover.webp` | Name + tagline (link previews) | `tools/brand_assets.py` |
| `src/components/ui/AppLogo.vue` lines 3–4 | Header logo mark (three blocks forming a "T") | Edit the `rect` positions (11 × 10 grid) |
| `src/assets/icons/archive/logo-pixel.svg` | Logo in the dark archive header | Same mark as SVG |
| `src/assets/icons/team-logo.svg` | Logo tile in the team diagram | Same mark on a blue tile |
| `src/assets/images/why-us/network-logo.svg` | Logo in the network graphic | Same mark |
| `src/assets/images/hero-screen.mp4` (+ `-poster.webp`) | Showreel on the hero monitor: opening title "TRIVIONIX STUDIO", a large "T", posters "TRIVIONIX VIDEO" | Replace with the client's own 1280 × 720 video (≈ 20 s loop, H.264, can have sound) and a matching poster frame |
| `src/assets/images/process/discovery.webp` | Computer screen + badge + sticker with the name | Edit in an image editor (1448 × 1086, transparent) |
| `src/assets/images/process/execution.webp` | Big "T" letter + pencil "TRIVIONIX STUDIO" | Edit (1254 × 1254, transparent) |
| `src/assets/images/process/strategy.webp` | Mug "TRIVIONIX STUDIO" | Edit (1254 × 1254, transparent) |
| `src/assets/images/why-us/built.mp4` (+ `built-poster.webp`) | Logo mark on a card and shop sign | Replace (960 × 960, 2.8 s loop, no sound; poster 420 × 420) |

```sh
pip install pillow
python tools/brand_assets.py --name "Client Name" --tagline "Their tagline."
```

(On macOS/Linux add `--heavy-font /path/to/bold.ttf --mono-font /path/to/mono.ttf`.)

### Other media (no brand name — replace only if you want new artwork)

| Folder | Contents | Sizes |
|---|---|---|
| `images/hero-bg.webp`, `hero-bg-mobile.webp` | Meadow landscape with the monitor | 1920 × 1086, 390 × 844 |
| `images/archive/opening/`, `ending/` | Computer zoom animations (77 + 49 frames) | 1920 × 1080 each, `frame_0001.webp` … |
| `images/archive/mobile-device.webp` | Computer for mobile | 390 × 350 |
| `images/brand/brand-1…7.gif` | Brand statement stickers | 126 × 126 |
| `images/services/*.gif` | Floating service tiles | 200–370 px square |
| `images/process/*-text.webp` | Faint stage words | 1440 × 504 |
| `images/process/guardianship.webp` | Stage 4 illustration | 1254 × 1254 |
| `images/team/md-ashfaq.webp`, `claude-ai.webp` | Team photos | 400 × 400 |
| `images/team/option-1…6.webp` | Service tag pictures | 192 × 108 |
| `images/result/avatar-1…4.webp`, `card-bg.mp4/.webp` | Results card avatars and video | 74 × 74, 1080 × 1350 |
| `images/why-us/process.mp4`, posters, `node-*`, `skill-*` | Why-us animations and icons | 960 × 960, 48 × 48, 18 × 18 |
| `images/cta/keyboard*.webp` | Contact keyboard (normal / hover / pressed) | 1158 × 541, 2316 × 1180, 2316 × 1090 |
| `images/footer/scene*.webp`, `elements*.webp` | Footer village and glowing hotspots | 1920 × 1799, 1254 × 1254, mobile 941 × 1959 |
| `public/cursors/` | Pixel mouse cursors | 25 × 40, 33 × 42 (+ @2x) |

Footer hotspot positions (which cabin glows, where the bubble appears) are in
`src/components/footer/scene.data.js`.

---

## 9. Contact form, admin panel and server

The form sends messages one of two ways, picked automatically (`src/api/contact.js`):

| Hosting | How messages arrive | Setup |
|---|---|---|
| **GitHub Pages / any static host** | Emailed to you by **Web3Forms** (free) | Put your access key in `src/content/site.config.js` line 23 (`web3formsKey`) |
| **Own Node server** (`npm start`) | Stored in the database and shown in the admin panel | Set `VITE_CONTACT_ENDPOINT=/api/contact` (see `.env.example`) — this takes priority over Web3Forms |

With neither configured, the form tells the visitor it is not connected yet and shows the
studio email — it never pretends a message was sent.

**Web3Forms key:** create it at https://web3forms.com (enter the email that should receive
enquiries). The key is meant to be public, so it is fine in the code. Messages arrive with
the subject `New enquiry: <project type> — <brand>`; replying answers the visitor directly.
The hidden "Leave this field empty" field is passed to Web3Forms as its bot check.

### Own server and admin panel

**How it works:** the form posts to `/api/contact` → the server checks it (required fields,
spam filters, rate limit) → saves it in `data/leads.sqlite` → it appears in the admin panel.
Email notifications are not built in.

| File : line | Setting |
|---|---|
| `server/config.js` : 14–15 | Site port / host (`SERVER_PORT`, `SERVER_HOST`; default `127.0.0.1:8787`) |
| `server/config.js` : 19–20 | Admin port / host (`ADMIN_PORT`, `ADMIN_HOST`; default `127.0.0.1:8788`) |
| `server/config.js` : 23 | Database file (`DATABASE_PATH`; default `data/leads.sqlite`) |
| `server/config.js` : 28 | Number of reverse proxies in front (`TRUST_PROXY`) |
| `server/config.js` : 32 | Secure cookies (`COOKIE_SECURE`; keep on for HTTPS) |
| `server/auth.js` : 9 | Admin login cookie name (`tx_admin`) |
| `.env.example` | `VITE_CONTACT_ENDPOINT` — where the form sends (default `/api/contact`) |
| `src/admin/api.js` : 10 | Admin role labels |
| `src/admin/LeadDetail.vue` : 169 | Reply email subject (`Re: <project type> — <brand> studio`) |

Admin texts: `src/admin/LoginView.vue` line 4, `LeadsView.vue` line 4 (brand name automatic).

**Data:** keep `data/leads.sqlite` on a persistent disk and back it up separately — it is
not in git (see `.gitignore`).

---

## 10. Legal pages

- Terms of Use — `src/content/legal/terms.data.js` (461 lines); title line 3, effective date line 4
- Privacy Policy — `src/content/legal/privacy.data.js` (476 lines); title line 3, effective date line 4
- Pages: `/terms` and `/privacy-policy` (`src/router/index.js` lines 24–31)

Words in square brackets such as `[BRAND]`, `[STUDIO NAME]`, `[CONTACT EMAIL]`,
`[LEGAL ENTITY NAME]` are filled automatically from `site.config.js`
(`LEGAL_TOKENS`, lines 39–57; the code that does it is `src/content/legal/legal.data.js`).
Lines marked "— or delete this line" (phone, address) disappear when the field is `null`.

These texts are a general template. Have them checked for the client's country before launch.

---

## 11. SEO and sharing

**`src/seo/site.js`** — titles are built from the brand name automatically.

| Line | What |
|---|---|
| 3 | `SITE_NAME` = brand + " studio" |
| 5–12 | Homepage title, description, share image (`/og-cover.webp`) |
| 17–33 | Terms, Privacy and 404 page titles / descriptions |
| 36–41 | Empty project slot page |
| 43 | List of published project slugs |

Case-page titles: `src/pages/ProjectPage.vue` line 124 (`<project> — <type> | <brand> studio`).

---

## 12. Deploying

The site **needs a host that runs Node.js 22.13+** (a VPS, or a Node app host), because the
contact form and admin panel run on the built-in server.

1. `npm ci && npm run build`
2. Run `npm start` under a process manager (pm2, systemd…).
3. Point the domain's reverse proxy (nginx, Caddy…) at port **8787**.
4. Keep the admin port **8788** private (VPN, SSH tunnel, or a protected sub-domain).
5. Set `TRUST_PROXY=1` if one proxy sits in front; keep `COOKIE_SECURE` on with HTTPS.

`.github/workflows/deploy.yml` publishes a **static preview to GitHub Pages** on every push to
`main` (repo **Settings → Pages → Source** must be set to **GitHub Actions**) (line 39 sets the address path: `--base=/trivionix-studio/` — change it to your
repository name). GitHub Pages cannot run the server, so on that preview the contact form
does not send.

---

## 13. Tests and troubleshooting

```sh
npm test
```

- On Windows one test (`database file is readable by its owner only`) fails because Windows
  does not use Unix file permissions; it passes on Linux/macOS servers.
- If you add or rename a project and tests fail, check `PROJECT_SLUGS` in `src/seo/site.js`.
- Admin login says "unknown user": create one with `npm run admin -- add <name>`.
- Admin login works on http://localhost only with `COOKIE_SECURE=false`.
- Changed text not showing: restart `npm run dev`, or rebuild (`npm run build`) before `npm start`.
