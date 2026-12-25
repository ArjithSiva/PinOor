# PinOor: detailed project plan

Status: **draft for approval**. Items marked (proposed) are recommendations, not yet agreed.

## 1. What it is
PinOor is a map-first civic issue PWA for Chennai. A citizen pins a problem, neighbours back it, the ward fixes it, and the people affected confirm the fix. If they disagree, the Municipality decides.

Agreed: name PinOor, map-first design, Vercel for frontend and backend, Chennai, light and dark mode, no time limit.

## 2. Roles
This replaces the earlier four-role idea with a structure like HarvQ's centres (proposed).

| Role | Login | Can do |
|---|---|---|
| Public | none | View map, statistics, ward board; track by complaint ID |
| Citizen | mobile OTP, simulated (proposed) | Report, upvote, follow, verify, appeal, history |
| Ward account | one per ward, temporary password changed at first login | Accept, forward, update, upload proof, handover notes |
| Municipality (admin) | admin login | All wards, appeals, escalations, analytics, ward accounts, categories, deadlines, alerts, moderation, audit log |

Field staff are names on a ward's task, not separate logins, in version 1 (proposed). Departments (roads, water and so on) are a field on each category and complaint.

## 3. Life of a complaint
1. Draft (saved on the device while offline, clearly shown as not submitted)
2. Submitted
3. Accepted and assigned, or Rejected / Duplicate with a reason
4. In progress
5. Resolution submitted with proof
6. Awaiting confirmation
7. Confirmed, or Under appeal
8. Appeal result: Reopened, or Closed with a written reason

Every step is a new record in `complaintEvents`; history is never overwritten.

## 4. Reporting
- Category, pin location, short description, photo where needed. Voice input in Tamil or English later.
- Before submitting, show open issues of the same category within about 50 m and offer **Upvote** instead.
- The ward is worked out from the pin, not typed.

### Photos and geotags
Do not rely on the GPS stored inside photo files: phones and browsers often remove it. Capture in the app and record the device location, accuracy and server time at that moment. Location can be faked, so treat it as supporting evidence, not proof.

| Issue type | Citizen report | Ward proof |
|---|---|---|
| Visible (pothole, garbage, broken light) | photo and location required | after-photo taken near the pin |
| Not visible (no water, power cut, service delay) | location and description; photo optional | note, plus confirmation by neighbours |
| Poor GPS or no camera (IVR, indoors) | manual pin or landmark code, marked "location unverified" | ward verifies first |

For a proof photo, allow roughly 50 m plus the reported GPS accuracy (proposed). Outside that, accept with a warning flag for the Municipality.

## 5. Upvotes and map pins
- One upvote per verified user per issue, removable. No downvotes.
- Pins are SVG: category icon inside, status colour and ring, **vote count badge** on the corner (99+ cap).
- Pins grow one size at 10 votes and again at 25 (proposed).
- Clusters look different from vote badges, so "12 issues here" is never read as "12 votes".
- Priority = category severity + votes (capped) + time overdue. A safety hazard always outranks a popular minor issue.
- Spam controls: rate limits, one account per mobile, a flag button and a moderation queue.

## 6. Verification and appeal
- On resolution, the reporter and upvoters get a notification with before and after photos.
- **Yes** confirms. **No** needs a reason and, where possible, a new photo.
- The reporter's "No", or "No" from 3 upvoters, opens an appeal (proposed).
- The Municipality reviews both sides and either reopens (with a new deadline) or closes with a reason everyone can read. It can also send an inspector.
- No reply in 7 days: closed as "not contested", with 14 more days to appeal (proposed).

## 7. Analytics
**Municipality:** open and resolved counts, average and median resolution time, overdue count, on-time percentage, reopen and appeal rates, complaints by category, ward and department, heatmap, repeat locations, monthly trend, CSV export.

**Ward:** today's new items, deadlines due, overdue, own averages and reopen rate.

**Public:** totals and ward comparison, with no personal data.

Show the number of reports beside any ward score. Few reports does not mean a healthy ward.

## 8. AI helper for citizens
It is an **extra module**: the core loop works without it. Your HarvQ model registry and failover cover much of the work. Free API tiers have limits, so set a daily quota and keep manual reporting always available.

It can:
- Suggest category, department and priority from a photo or description
- Draft the report and find a likely duplicate
- Explain what happens next, the deadline, and how to appeal
- Give safe first steps (for example, checking with neighbours whether a power cut is local)

It must not: guide repairs on electrical, sewer or structural hazards, close or reject complaints, or promise dates. Hazards get a "stay away" message and the emergency contact set by the admin.

## 9. Other features
| Feature | Notes |
|---|---|
| Location-checked proof | Section 4 |
| Monsoon mode | Heavy-rain forecast (Open-Meteo) raises drain and flooding priority |
| Complaint slip and QR | Track without login |
| Ward display board | Public screen of open and recently fixed issues |
| Follow an area | Alerts for a street or ward |
| Keypad (IVR) reporting | Simulated, with landmark codes |
| Emergency alerts | Posted by Municipality, shown on map |
| Planned works on map | Stops duplicate reports during known work |
| Recurring issues | Flags the same category returning to one spot |
| Civic asset registry | Poles and bins with QR and repair history |
| Public works tracker | Larger projects and progress |
| "Still there?" prompt | Asks a nearby upvoter about old open issues |

Parked: voice assistant beyond voice input, ward rankings game, community voting, satellite view, digital twin.

## 10. Data
- **Ward boundaries:** open data from OpenCity, which lists a public-domain GCC ward map (2022). Check each file's licence.
- **Structure:** Chennai runs on 15 zones and 200 wards. A 20-zone plan has been approved, so keep zones as editable data.
- **Complaints:** use clearly labelled sample data. Real complaint records contain personal details, so do not scrape them. Do not copy official logos or present PinOor as a GCC service.
- **Officials:** no real officer names or phone numbers.

## 11. Technical design
- React, Vite, TypeScript, Tailwind, Leaflet; Express on Vercel Functions; MongoDB Atlas with a 2dsphere index.
- Cloudinary (compress on the device, direct signed upload, face blurring on public images). No automatic deletion of evidence.
- Web push with VAPID keys; on iPhone it needs the installed PWA. Resend for receipts, appeals and escalations (verified domain needed to mail other people).
- Bhashini for translation and read-aloud.
- Updates by polling. "Overdue" is calculated on read; a daily cron handles escalation and auto-close.

Collections: `users`, `wards`, `zones`, `departments`, `categories`, `complaints`, `complaintEvents`, `votes` (unique per user and complaint), `evidence`, `appeals`, `notifications`, `follows`, `alerts`, `assets`, `auditLogs`.

Privacy and security: role checks on the server, hashed passwords, rate limits, no reporter identity in public responses, upload type and size checks, secrets only in environment variables.

## 12. Phases
| Phase | Delivers | Done when |
|---|---|---|
| 0 | Design concepts, choice of direction | You pick one |
| 1 | Accounts, ward import, report, map, SVG pins | A report appears in the right ward |
| 2 | Ward panel, timeline, proof, notifications, history | An issue goes from report to resolved |
| 3 | Upvotes, duplicates, verification, appeals | A disputed fix reaches the Municipality |
| 4 | Analytics, deadlines, escalation, public portal, ward board, QR | Dashboards match sample data |
| 5 | AI helper, translation, monsoon mode, follow area | All work with AI switched off too |
| 6 | IVR, alerts, assets, recurring issues, works tracker | Each demoable |

Each phase ends with tests, a README and headsup update, and your approval.

## 13. Demo story
Report a pothole, a second user upvotes, the ward fixes it with a proof photo, the reporter rejects it, the Municipality reopens it, the ward fixes it again, the reporter confirms, and the dashboard updates.

## 14. Open decisions
1. Citizen login: simulated mobile OTP (proposed) or email
2. Field staff logins now or later
3. Appeal and auto-close numbers in section 6
4. AI helper in Phase 5, or earlier
