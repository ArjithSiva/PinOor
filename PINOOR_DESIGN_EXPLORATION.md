# PinOor: design exploration brief

Paste into Antigravity, with `PINOOR_PLAN.md` for context. This stage is **design mockups only**: no backend, database or login.

## 1. Settled
- PinOor: civic issue PWA for Chennai. Map-first: the map is the main view.
- Every concept has light and dark mode.
- Roles: public, citizen, ward account, Municipality admin.

## 2. Status and pins (identical in every concept)
| Status | Colour | Ring cue |
|---|---|---|
| Open | red | solid |
| In progress | yellow | half |
| Awaiting confirmation | green | dashed |
| Confirmed | green | tick |
| Under appeal | red | exclamation mark |
| Reopened | red | double |
| Rejected / duplicate | grey | hidden by default |

- Pins are hand-built inline SVG with a category icon, status ring and upvote count badge (99+ cap).
- Two size steps: 10 and 25 votes. Upvoting updates the number at once.
- Clusters have a different shape from vote badges.
- One icon set, one stroke width. No emoji as icons.
- Tap target at least 44px. Pins readable on light and dark tiles.

## 3. Concepts
Each needs its own layout, type and map treatment. Fonts are Google Fonts with Tamil support. Colours are starting points (main, accent); adjust for contrast and keep them distinct from status colours.

| Concept | Idea | Headings / body | Colours |
|---|---|---|---|
| 1 Civic Blue | side panel, bottom sheet on phones | Anek Tamil / Hind Madurai | #1E3A8A, #10B981 |
| 2 Night Ops | control room, live feed beside map | Catamaran / Catamaran | #0D1B2A, #4CC9F0 |
| 3 Warm Oor | neighbourhood noticeboard | Baloo Thambi 2 / Mukta Malar | #8C3B2A, #2F5D50 |
| 4 Transit Lines | departments as lines, timeline as stations | Anek Tamil condensed / Anek Tamil | #14213D, #6A4C93 |
| 5 Marina | full map, floating search and chips | Catamaran / Hind Madurai | #006D77, #E9D8A6 |
| 6 Public Ledger | map plus readable register | Tiro Tamil / Mukta Malar | #1B1B1E, #3D5A80 |
| 7 Field Kit | huge targets, outdoor, one hand | Anek Tamil expanded / Hind Madurai | #000000, #0057B8 |
| 8 Kolam Grid | kolam dot geometry for clusters and wards | Arima / Mukta Malar | #3A0CA3, #F1F1F6 |
| 9 Street Stories | before and after photos lead | Anek Tamil / Catamaran | #222831, #00818A |
| 10 Ward Atlas | choose a ward, then pins and record | Tiro Tamil / Hind Madurai | #344E41, #A3B18A |
| 11, 12 | your own, clearly different | your choice | your choice |

## 4. Avoid generic AI design
- No purple-to-blue gradients, glowing blobs or decorative glassmorphism.
- No grid of identical rounded cards with the same soft shadow. Vary hierarchy with size, spacing and rules.
- No Inter, Roboto, Poppins or system font as the design choice.
- No hero slogans such as "Empowering communities" on the app screens.
- No all-caps eyebrow labels, emoji icons, arrows stuck on button text or one highlighted word in a heading.
- No fake statistics, testimonials, logos or stock illustrations.
- No entrance animation on every element. Motion only answers an action (sheet opens, vote counts up). Respect reduced motion.
- Each concept has one memorable element; keep the rest quiet.

## 5. Type and layout rules
- At most two families per concept. Body 16px or larger; line height about 1.6 for Tamil.
- A defined type scale and 4px spacing scale, written as CSS variables.
- Left-align text. Numbers in lists use tabular figures.
- Buttons say what happens: "Report issue", "Upvote", "Not fixed".
- Design empty, loading, offline and error states.
- No horizontal scrolling at 375px. Contrast at least 4.5:1 for text. Visible keyboard focus.

## 6. Stage 1
For every concept, at 1440px and 375px, light and dark:
1. Map dashboard: pins with vote counts, clusters, filters, search, legend, "Report issue".
2. Complaint detail: photo, ward, date, age, status, timeline, upvote, confirm or "Not fixed".

Add `design/index.html`: thumbnails, theme and device switches, side-by-side compare, shortlist toggle.

## 7. Stage 2 (after I shortlist two or three)
Report flow, history, notifications, appeal, AI helper, ward panel, Municipality analytics and appeals, public portal, ward display board.

## 8. Build rules
- Plain HTML, CSS, JavaScript; one folder per concept (`design/01-civic-blue/`).
- Leaflet with OpenStreetMap tiles and attribution; CSS filter for dark tiles. Run with `npx serve design`.
- Shared `design/shared/data.js`: about 26 Chennai complaints, all statuses, varied votes, labelled sample data (moved from `design/data.js` into `design/shared/` alongside `icons.js`, `pins.js`, `engine.js`, `base.css`, and `components.css`).

## 9. Working rules
- Show the plan (palette, type, layout per concept) and wait for confirmation.
- Build three concepts at a time, then pause.
- Ask when unclear. Do not change a settled decision without telling me.
- Update `README.md`, `headsup.md` and `deployment.md` with every change.
