# Metanoia Advisory — Website Blueprint

*Strategy, architecture, design, functional and technical specification for the corporate website. Version 1.0, 24 October 2026. Prepared from the Integrated Consulting Group feasibility study, the business plan and website framework, the Website Strategy & Design Roadmap, the Build Prompt for the IT Team, and the Indonesia Market-Entry feasibility study (v2).*

---

## 1. How to read this document

This blueprint does two things. It translates the business documents into a website specification, and it records what has already been built in this repository against that specification. Every statement is tagged where it matters:

- **Fact** — stated in the source documents or verifiable (regulation, published data).
- **Recommendation** — my proposal; adopt, adapt or reject.
- **Assumption** — something I had to decide to proceed; needs your confirmation (collected in section 13).

The site in this repository is a complete, working implementation of the blueprint: 23 static pages per language plus three CMS-style collections, bilingual, accessible, fast, deployable to any static host. What it does not contain is anything that would need to be invented: no client names, testimonials, outcome figures, portraits or credentials. Those slots exist, are validated by the build, and are filled only when real, permissioned material exists.

---

## 2. Assessment of the source documents: gaps and inconsistencies

The five documents are consistent on positioning, audience, tone, design direction and most of the architecture. Six points needed resolving before building.

| # | Issue | What the documents say | Resolution in this build | Status |
| --- | --- | --- | --- | --- |
| 1 | **Two practices or three?** | All five documents fix **two** practices, with market entry inside Strategy & Investment Advisory. The build prompt lists it under "decisions already made (do not reopen)". Your brief names **three**: Market-Entry Consulting as its own area | Built to your brief: **three practice hubs**. This maps cleanly onto the three "situations" already in the IA (entering → Market Entry; raising → Advisory; reporting → Presentation), so the home-page router becomes stronger, not weaker. Navigation grows from six to seven items, which fits at 1280 px. Collapsing back to two hubs would take one afternoon: delete one hub entry and re-parent four service files | **Decision needed (D1)** |
| 2 | **Platform** | Webflow (preferred) or Framer; "no custom back end"; the firm must publish content without the IT team | Built as a **static site on Eleventy**: plain HTML/CSS, 12 KB of JavaScript, no framework, no back end, hosted on any static CDN. This meets the performance, accessibility, SEO and bilingual requirements more precisely than a no-code tool and costs nothing to host. The trade-off is editor experience: content is JSON files in Git, not a visual CMS. Section 10 gives three ways to close that gap, including using this build as the exact reference for a Webflow rebuild | **Decision needed (D2)** |
| 3 | **Brand name** | The documents use "[Group]"; the brand-name decision is listed for week 0. The repository is named Metanoia-Advisory | Used **Metanoia Advisory** as the working name throughout (wordmark, metadata, legal pages). It reads as advisory, not creative, which the brand principles require. Changing it is a one-line edit in `site.config.json` plus the wordmark component | **Assumption (A1)** |
| 4 | **Phase 1 interim one-pager vs full site** | The roadmap wants a one-page site live in week 1–2 and the full site by week 10 (or month 6 in the business plan) | Both are the same codebase. `npm run build:phase1` renders Home as the interim one-pager (hero, three practices, founder card, contact, legal) and hides Work and Insights; `npm run build` renders the full site. Nothing is thrown away between phases | Built |
| 5 | **Proof without a track record** | "Nothing goes live that is not backed by a real engagement, person or artefact"; yet the templates need cases, people and before/after pairs to be designed and reviewed | Collections support a `draft` flag. Preview builds include drafts, label them *Illustrative* or *Draft* on every surface, and exclude them from search engines; production builds exclude them entirely and **fail** if placeholder text remains. The two illustrative cases, the draft founder profile and the three draft insights exist only to let you review the templates | Built |
| 6 | **Pricing on the site** | "No published rate card"; an optional "engagements from" floor on hubs is "a test, not a commitment" | No prices anywhere. The "engagements from" line exists behind a switch (`engagementsFromLine`), off by default, with the figures from the feasibility studies ready if you turn it on | **Decision needed (D5)** |

Smaller inconsistencies, resolved without needing a decision: the roadmap's template count (eleven) versus the build prompt's (thirteen), built as thirteen; the roadmap's type scale (Display 44/52) versus the build prompt's (52/58), built to the build prompt; the outcome numeral size (44–56 vs 56–72), built to 56–72 with 44 on mobile; the second-order fact in the hero artefact (a draft headline claimed Singapore's FDI exceeded Hong Kong and China combined, which the data does not support; corrected to "45% of the top four source countries combined", which it does).

---

## 3. What is established, what is recommended, what is assumed

**Established facts used on the site** (each with its source line where it appears):

- Indonesia realised Rp900.9 trillion of FDI in 2025, 46.6% of Rp1,931.2 trillion total realisation (BKPM via Jawa Pos, 16 Jan 2026).
- FDI by source, Jan–Sep 2025: Singapore USD 12.6 bn, Hong Kong 7.3 bn, China 5.4 bn, Malaysia 2.7 bn (BKPM via Bisnis, 17 Oct 2025).
- BKPM Regulation 5/2025 cut PT PMA minimum paid-up capital from Rp10 bn to Rp2.5 bn, in force October 2025 (ASEAN Briefing).
- US tariff on Indonesian goods set at 19%; Indonesia–EU CEPA concluded 23 September 2025.
- PSPK 1/2 effective 1 January 2027; SEOJK 16/2021 and POJK 51/2017 govern annual and sustainability reporting.
- The firm's structure: one brand, Jakarta, PT PMDN (KBLI 70209 primary), founder-led, bootstrapped, pre-launch; the design practice lead not yet identified; no engagements closed.

**Recommendations I have made** (adopt, adapt or reject): the three-hub architecture (if you confirm three practices); the Journal creative route as default (section 8.1); a static build instead of Webflow (section 10); the five process-step names; the engagement-ladder wording; the CTA labels; all copy in both languages; the GA4 event schema; the consent model; and the content-validation rules.

**Assumptions requiring confirmation** are listed in section 13.

**Deliberately not done:** no testimonials, client names or logos; no outcome figures presented as real; no partner biographies beyond what the documents state about the founder's background (investment, commercial partnerships, property); no named ecosystem partners (categories only); no office address beyond "Jakarta, Indonesia"; no email, phone or calendar link (configuration slots, hidden until filled).

---

## 4. Positioning and messaging

### 4.1 Brand narrative (one paragraph)

A decision in corporate Indonesia is made twice: once in the analysis and once in the room where it is presented. Most advisors own the first and hand off the second; most design studios own the second and never see the first. Metanoia Advisory owns both, and stays accountable through implementation. Three practices, one bench, one quality gate, one confidentiality regime: the partner who builds the case presents it to the board; the designer who builds the equity story produces the quarterly deck. The numbers in the model are the numbers in the room.

### 4.2 Key lines (both languages are on the site)

| Element | English | Bahasa Indonesia |
| --- | --- | --- |
| Positioning line (hero, 12 words) | We build the case, win the room, and *stay until it is done*. | Kami menyusun kajian, memenangkan ruang, dan *mendampingi hingga tuntas*. |
| Supporting sentence | Market-entry consulting, strategy and investment advisory, and presentation design for leadership teams making high-stakes decisions in Indonesia. One senior team, so the numbers in the model are the numbers in the room. | Konsultansi masuk pasar, advisory strategi dan investasi, serta desain presentasi untuk tim kepemimpinan yang mengambil keputusan berisiko tinggi di Indonesia. |
| Primary CTA | Talk to a partner | Bicara dengan partner |
| Closing band | Start with a 45-minute working session with a partner. | Mulai dengan sesi kerja 45 menit bersama partner kami. |
| Deck-review CTA | Request a review of your last public-expose deck | Minta tinjauan dek public expose terakhir Anda |
| Three situations | Entering or expanding in Indonesia · Raising, investing or restructuring · Reporting to the market | Memasuki atau memperluas bisnis di Indonesia · Menggalang dana, berinvestasi, atau merestrukturisasi · Melapor kepada pasar |

### 4.3 Practice promises

| Practice | Hero line | Differentiator stated on the hub |
| --- | --- | --- |
| Market-Entry Consulting | Enter Indonesia on a decision your board can defend. | From "should we?" to first local revenue; partner and site chosen on diligence; a senior local presence until your team is in place |
| Strategy & Investment Advisory | Decision-grade analysis for the decisions that carry the most money. | Feasibility studies, models and business cases built by the people who will present them |
| Presentation Design & Corporate Communications | Investor materials that say what the numbers mean. | One chart and storytelling standard, reconciled to your model, inside the disclosure rules (POJK, SEOJK, IDX, PSPK) |

### 4.4 Tone rules enforced in the copy

Senior, specific, calm. No superlatives, no exclamation marks, no agency vocabulary ("unlimited revisions", "24/7", "every industry", "free"), no consultancy abstractions ("synergies", "holistic"). Regulatory terms stay in official form in both languages. The word "free" does not appear; the working session is framed as senior time.

### 4.5 How the three practices read as one firm

- Home leads with one promise and routes by **situation**, not by practice.
- The "One firm, three practices" section shows the three doors side by side with identical structure.
- Every service page links to the most relevant service **in another practice**; every case lists the practices involved.
- One process strip (frame the decision → build the evidence → make the case → win the room → stay through delivery), re-worded per practice but structurally identical.
- One engagement ladder on About (working session → project → implementation), one confidentiality statement, one footer statement.

---

## 5. Audiences and the three journeys the site must complete

| Journey | Entry | Path on the site | Exit | Built behaviour |
| --- | --- | --- | --- | --- |
| Referred CFO (priority 1) | Introducer's link with UTM → Home or a case | Situation card → hub → service or case → partner face | Calendar booking | Primary CTA in header, hero and closing band on every page; Contact `#book` lists partners with calendar buttons; UTM captured into forms; booking reachable in two clicks from any page |
| Foreign entrant / fund partner (priority 1) | LinkedIn or chamber → Market-Entry hub (EN) | Service → case → entry note | Download + booking | English written for Singapore and European readers; "Download the Indonesia entry note" appears on the hub automatically once the flagship PDF exists |
| Head of IR / corporate secretary (priority 2) | LinkedIn → Presentation hub (ID) | Before/after → service → deck-review offer | Review request | Before/after slider on the hub; four-field deck-review form on Contact `#deck-review`, linked from the hub hero and every Presentation service |

Secondary audiences (referral partners, candidates, analysts) are served by About, People, the credentials PDF link and Insights.

---

## 6. Sitemap and URL structure

Two parallel trees with translated slugs. Bahasa Indonesia is the default for Indonesian browsers; the root `/` negotiates language (server redirect rule for Netlify/Cloudflare, with a client-side fallback and a visible chooser for no-JS). Every page carries `hreflang` id-ID / en / x-default and a language switch that preserves the page.

| Level | Page | EN path | ID path | Template | Source |
| --- | --- | --- | --- | --- | --- |
| 0 | Home | `/en/` | `/id/` | T1 | static |
| 1 | About and people | `/en/about/` | `/id/tentang/` | T2 | static + People |
| 2 | Person | `/en/people/{slug}/` | `/id/tim/{slug}/` | T3 | People |
| 1 | Market-Entry Consulting | `/en/market-entry/` | `/id/masuk-pasar/` | T4 | static |
| 2 | 4 services | `/en/market-entry/{slug}/` | `/id/masuk-pasar/{slug}/` | T5 | Services |
| 1 | Strategy & Investment Advisory | `/en/advisory/` | `/id/strategi-investasi/` | T4 | static |
| 2 | 4 services | `/en/advisory/{slug}/` | `/id/strategi-investasi/{slug}/` | T5 | Services |
| 1 | Presentation & Corporate Communications | `/en/presentation/` | `/id/presentasi/` | T4 | static |
| 2 | 3 services | `/en/presentation/{slug}/` | `/id/presentasi/{slug}/` | T5 | Services |
| 1 | Work | `/en/work/` | `/id/karya/` | T6 | Cases |
| 2 | Case | `/en/work/{slug}/` | `/id/karya/{slug}/` | T7 | Cases |
| 1 | Insights | `/en/insights/` | `/id/wawasan/` | T8 | Insights |
| 2 | Note / flagship | `/en/insights/{slug}/` | `/id/wawasan/{slug}/` | T9 / T10 | Insights |
| 1 | Contact | `/en/contact/` | `/id/kontak/` | T11 | static |
| — | Privacy · Terms · Conflicts | `/en/legal/{slug}/` | `/id/legal/{slug}/` | T12 | static |
| — | 404 | `/en/404.html`, `/404.html` | `/id/404.html` | T13 | static |

**Services (11):** Market assessment and entry strategy · Partner, distributor and site search · Localisation and go-to-market · Market representation and implementation · Feasibility studies and financial modelling · Business cases and investment analysis · Strategic planning and strategy refresh · Investment-grade documentation and capital-raise readiness · Investor and results decks · Equity story, strategy and board decks · Annual and sustainability reports.

**At launch:** 23 static pages per language (46), plus one page per person, case and insight in each language. Every page is within two clicks of Home.

---

## 7. Page-by-page content structure

Section order is fixed; copy limits are enforced in the content model.

**T1 Home.** Hero (positioning line, supporting sentence, primary and secondary CTA, one artefact: a deck page in the firm's chart standard) → three situation cards → three practice doors (name, three bullets, practice lead, link) → featured case band on tint (situation, what we built, outcome numeral with source, artefact) → people row (2–4) → flagship piece + newsletter → closing CTA. Phase 1 variant: hero, three practices, partner card(s), footer.

**T2 About.** Hero statement → one firm, three practices (≤ 250 words) → how we work (senior through implementation; the numbers match; confidential by design) → engagement ladder (working session 45 min → project 4–10 weeks fixed fee → implementation 6+ months retainer) → partners then associates → partner ecosystem (categories until agreements and permissions exist) → credentials PDF (ungated; hidden until the file exists).

**T3 Person.** Portrait 4:5 (initials tile until the portrait exists) · name · role · practices · 60-word track record · three representative engagements · languages · calendar and email buttons · LinkedIn · previous/next · schema.org Person.

**T4 Practice hub.** Hero (situation kicker, who it is for, promise, primary CTA, secondary: deck review or entry note) → service blocks with four labelled rows → five-step process strip → proof (Market Entry: sourced chart; Advisory: board-pack page; Presentation: before/after slider) → two featured cases → practice lead card → closing CTA. Optional "Engagements from" line.

**T5 Service.** Breadcrumb · title · promise · CTAs → who it is for (3) / what you get (list) / how long and what happens next → optional week-by-week strip → optional artefact with caption → related case → related service in another practice → closing CTA · schema.org Service.

**T6 Work.** Filters (practice, situation, sector) as toggle buttons, URL-reflected, no reload → card grid (3:2 artefact, sector tag, outcome title, one line, hover "Read case") → empty states in the firm's voice.

**T7 Case.** Breadcrumb · outcome title · meta row (sector, situation, practices, year, client only with permission) → situation (two sentences) → the decision at stake → what we built with 2–4 artefacts → outcome band (numeral, caption, source note) → practices and people involved → "Similar situation?" CTA with the situation pre-selected on Contact → next case · schema.org Article.

**T8 Insights.** Featured flagship (cover chart, summary, download or outline) → notes list (title, author chip, reading time, date) → newsletter.

**T9 Article / T10 Flagship.** Breadcrumb · kicker · title · summary · author chip · date · reading time · (flagship: three findings + download or "forthcoming") · optional chart · body with styled headings, tables that stack on mobile · sources · related services · share (LinkedIn, email, copy link) · newsletter.

**T11 Contact.** Hero → book a working session (partner cards with calendar and email) → four-field form (name, company, work email, situation; message optional; consent) → deck-review form (name, company, email, deck link; consent) → office and confidentiality statement. Honeypot, client-side rate limit, inline validation in words, success state with calendar link, no CAPTCHA.

**T12 Legal.** Privacy (UU 27/2022 and GDPR), Terms, Conflicts and confidentiality statement; each with last-updated date and a counsel-review notice until approved. **T13 404.** One line, three links, language-aware.

---

## 8. Design specification

### 8.1 Creative routes

Both routes are implemented as token sets and can be switched at build time (`SITE_ROUTE`) or live in preview builds.

| | Route 1 — The Journal (**recommended default**) | Route 2 — The Boardroom |
| --- | --- | --- |
| Headline face | Fraunces (variable, with italics) | Inter Tight (variable) |
| Text face | Inter | Inter |
| Paper / ink / accent | #FAF8F4 / #14161A / Prussian blue #1F3A5F | #F7F8FA / #101418 / deep teal #0E5B5B |
| Signature | Italic emphasis in the hero, serif outcome numerals, hairlines | Accent-coloured emphasis, tabular numerals, visible rule motif |
| Why recommend | It is the most visibly different from both reference sites (one is bold geometric sans, the other page-builder sans) and from Indonesian agency sites generally. The serif signals judgement and editorial restraint. | Cleaner for data-heavy pages; closer to Massoni in register, so the distinctiveness test is harder to pass |

The G2 decision stands: show both to three target users and choose.

### 8.2 Tokens, type, spacing (as built)

- Greys derived from ink: 66 / 30 / 10% (the brief said 60%; 66% is needed to keep ≥ 4.5:1 contrast on the tint bands). Tint = accent at 7%. Status colours for charts only; caution darkened to #7A6128 for AA on small text.
- Type scale per the build prompt: Display 52/58 (36/42 mobile), H1 40/48, H2 30/38, H3 22/30, body 17/28 (16/26), small 14/22, outcome numeral 64 (44 mobile). Max measure 68 characters. Two families, self-hosted, Latin + Latin Extended subsets, `font-display: swap`, preloaded. Payload: 115 KB regular (Journal) or 93 KB (Boardroom); italics add 81 KB only when used.
- 8 px spacing scale; 12 columns, 24 px gutters, 1200 px max, 16 px side gutters on mobile; breakpoints 1280 / 1024 / 768 / 390; 8 px radius on buttons and cards, 4 px on tags and inputs, 0 on images (hairline instead); section rhythm 96 px desktop / 64 px mobile.
- Motion: fade-up 200 ms / 8 px once; hover and underline transitions; nothing else. Disabled under `prefers-reduced-motion`.

### 8.3 Components built

Header (72 → 56 px on scroll, practice hover menus with child services and a featured case, text language toggle, persistent primary button, full-screen mobile menu with focus trap and pinned CTA) · primary and secondary buttons · situation card · practice door · service block · five-step process strip (vertical on mobile) · engagement ladder · case card · person card (initials fallback) · outcome figure · chart wrapper (title, source line) · before/after slider (range input: keyboard, touch, reduced-motion safe) · filters · forms with inline validation · newsletter field · contact card · statement block · notice (draft/illustrative) · consent banner · footer (four columns, statement, partner names, language switch).

### 8.4 Imagery and charts

Every image on the site is an artefact, a face or a chart. Built-in charts are inline SVG with the finding in the title, one accent, grey context, labelled values and a source line, in both languages: FDI by source country; PT PMA capital threshold; FDI share of total investment; indicative issuer calendar. The before/after pair and the board-pack page are **synthetic** and labelled as such on every surface. Portrait slots render an initials tile until real photographs exist (one photographer, one session, 4:5, mid-grey background). The wordmark is the name set in the headline face; a monogram SVG favicon and PNG fallbacks are generated from the tokens, as are the 1200×630 Open Graph images per template type.

---

## 9. Functional requirements (as built)

| Area | Behaviour |
| --- | --- |
| Bilingual | Two trees, translated slugs, `hreflang`, switch preserves the page, preference persisted (strictly necessary storage), root negotiates by browser language with a server rule and a visible chooser; `lang` attributes per page and per inline switch |
| Content model | Collections People, Cases, Insights, Services; every text field `{en, id}`; an item publishes only when all required fields are complete in both languages; character limits enforced (title ≤ 90, summary ≤ 120, meta ≤ 155, promise ≤ 180); outcome figure requires a source note; client name renders only when `permission` is true; `draft` keeps items out of production; production build fails on placeholder text |
| Navigation | Seven items + CTA + toggle; practice menus on hover/focus; breadcrumbs with BreadcrumbList on service, case, article and legal pages; every service cross-links to another practice; every case links to its services and a situation-preselected contact |
| Conversion | One solid-accent button per screen ("Talk to a partner"); CTA within one viewport of the end of every page; calendar links per partner or firm-wide; forms ≤ 4 fields + consent; success states carry the calendar link |
| Forms | Posted client-side to the HubSpot Forms API (portal and form GUIDs in config) with UTM parameters, page language and consent text; honeypot; client-side rate limit; inline errors in words; bilingual labels; hidden until HubSpot is configured |
| Work filters | Practice, situation, sector; URL query reflected; empty state with "clear filters" and a contact link |
| Consent | Bottom banner, two equal actions plus granular settings (analytics, marketing), stored choice, reopenable from the footer; GA4 and LinkedIn Insight Tag load only after the matching consent; nothing third-party loads before consent |
| Analytics | GA4 events: `cta_click {location}`, `form_submit {type}`, `download {asset}`, `language_switch {to}`, `outbound_calendar`, `newsletter_signup`, `case_view {slug}`; UTM convention per the brief captured into HubSpot hidden fields |
| Downloads | Credentials PDF ungated (hidden until the file exists); flagship reports direct in phase 2, with a `gated` toggle reserved for phase 3 |
| Phases | `SITE_PHASE=1` renders the interim one-pager from the same tokens and content |

---

## 10. Technical architecture and measured results

**Stack.** Eleventy 3 static site; Nunjucks templates; content as JSON; one CSS file (36 KB), one script (12.7 KB, no dependencies); inline SVG; self-hosted variable fonts. Output is plain HTML in `_site/`, deployable to Netlify, Cloudflare Pages, Vercel or any CDN; `netlify.toml`, `_headers` (HSTS, CSP, nosniff, referrer policy, frame denial, immutable asset caching) and `_redirects` (language negotiation, legacy 301 map) are included.

**Measured on this build.**

| Check | Result |
| --- | --- |
| Pages | 61 (preview) / 49 (production, drafts excluded); 23 static pages per language |
| Internal links | 2,995 checked, 0 broken |
| Bilingual parity | 100%: every `/id/` page has an `/en/` alternate and vice versa, one `h1` per page |
| Accessibility (axe-core, WCAG 2.1 A/AA + best practice) | 0 critical or serious issues on 15 representative templates; remaining notes are "heading-order" moderates where a card grid follows a kicker |
| Page weight (Home, EN, Journal) | HTML 23 KB; CSS + JS 52 KB; fonts 115 KB (Latin); no raster images; total under 200 KB against a 1.5 MB budget |
| Scripts before consent | None third-party |
| Structured data | Organization/ProfessionalService, Person, Service, Article, BreadcrumbList, ContactPage, AboutPage |
| SEO | Unique title and description per page and language; canonical; `hreflang`; OG and Twitter cards; sitemap with alternates; robots; translated slugs |

Core Web Vitals are not measured in this environment; with no render-blocking third-party code, preloaded subset fonts and sub-200 KB pages, LCP under 2.0 s on 4G is expected, and must be confirmed on staging from a Jakarta or Singapore node (PageSpeed Insights, WebPageTest).

**Editing without the IT team: three options (D2).**

1. **Keep this build; add a Git-based CMS** (Decap CMS or Pages CMS): a visual editor over the same JSON files, hosted free, with the bilingual validation still enforced at build. One or two days of configuration. *Recommended if cost and performance matter most.*
2. **Keep this build; edit JSON directly** in GitHub's web editor with the README as the guide. Zero cost; acceptable for a founder-run firm publishing one item a month.
3. **Rebuild in Webflow** using this site as the pixel-exact reference, design tokens and content model. Buys the editor the brief describes at USD 30–50/month plus the localisation add-on and the 4–6 developer days the roadmap budgeted.

**Security and privacy.** HTTPS only with HSTS; no server-side code, so no injection surface; form data stored in HubSpot only; privacy policy lists processors; consent compliant in structure with UU 27/2022 and GDPR (counsel review required); 2FA and account ownership are operational items in the launch checklist.

---

## 11. Inputs required from the firm (what the build cannot supply)

| Input | Where it goes | Needed for |
| --- | --- | --- |
| Confirmed brand name, legal entity name, domain | `site.config.json`, wordmark | Launch |
| Email, calendar URL, LinkedIn page, office address | `site.config.json` | Phase 1 |
| HubSpot portal ID and three form GUIDs; GA4 ID; LinkedIn partner ID | `site.config.json` | Phase 1 (forms, measurement) |
| Founder biography: track record ≤ 60 words, three representative engagements, portrait, calendar link | `content/people/reza.json` (currently draft) | Phase 1 |
| Design practice lead profile (when appointed) | new file in `content/people/` | Phase 2 |
| Three real case studies with permissions on file, outcome figures with source notes, 2–4 anonymised artefacts each (≥ 1600 px) | `content/cases/` (replace the two illustrative drafts) | Phase 2 |
| Two real before/after pairs | `content/pages/hubs.json` → presentation.proof | Phase 2 |
| Flagship PDFs (entry note; investor-communication study) | `content/insights/` + `src/assets/downloads/` | Phase 2/3 |
| Credentials PDF (8 pages, bilingual) | `src/assets/downloads/` | Phase 1 |
| Native Bahasa review of all copy | `content/`, `src/_data/ui.json` | Phase 1 |
| Counsel review of privacy, terms, conflicts statement | `content/pages/legal.json` | Launch |
| Named ecosystem partners with permission | `content/pages/about.json` | When signed |

---

## 12. Implementation priorities and launch plan

**Phase 1 — interim site (weeks 1–2).** Confirm D1–D3; fill `site.config.json`; complete the founder profile; commission portraits; connect HubSpot, calendar, GA4 and Search Console; native Bahasa review; deploy `npm run build:phase1` to the domain; submit the sitemap. *Everything else is already built.*

**Phase 2 — full site (by week 10 / month 6).** Replace illustrative drafts with three real cases and two before/after pairs; publish the first note and the flagship outline; add the design practice lead; counsel-approved legal pages; staging review against the 90-second test with two users; usability test with five participants (two IR, two foreign-entrant, one introducer); Core Web Vitals confirmed from Jakarta; deploy `npm run build`.

**Phase 3 — months 4–6 (separate scope).** Switch the `gated` toggle on flagship reports (adds a four-field form before download, already specified); newsletter archive; public-expose scorecard tool; partner page; corridor pages under Market Entry (Singapore, EU, GCC) when a named lead exists.

**Launch checklist (from the brief, mapped to this build).** Content: every page both languages (enforced); claims traced (source lines on every chart and outcome); no placeholder text (enforced in production build); legal reviewed. Technical: redirects from the interim URLs (`_redirects`); 404; HSTS; canonical; sitemap and robots; structured data validated with Google's Rich Results test; forms tested end to end to HubSpot; test booking; GA4 DebugView; consent blocks tags; staging `noindex`. Quality: LCP < 2.0 s and CLS < 0.1 on 4G; Lighthouse ≥ 90/95/95/100; axe zero critical/serious (met); keyboard and screen-reader pass (NVDA + Chrome, VoiceOver + Safari) documented; cross-browser matrix. Ownership: firm is admin on hosting, registrar, DNS, HubSpot, GA4, Search Console, email tool; 2FA on everywhere; repository ownership transferred.

**Post-launch.** Weekly checks in weeks 10–14; monthly: conversion by entry page and language, add one case or note; quarterly: claims audit, performance re-test, two-user mini usability check.

---

## 13. Decisions required

| # | Decision | Options | My recommendation | By |
| --- | --- | --- | --- | --- |
| D1 | Three practices (your brief) or two (all source documents) | Keep three hubs as built; or fold Market Entry back into Advisory | Three, as built: it matches your brief, the three situations and the market-entry study's own ambitions. Confirm that the business plan and credentials deck are updated to match | Week 0 |
| D2 | Platform | Keep this static build (+ Git CMS); or rebuild in Webflow from this reference | Keep this build and add Decap/Pages CMS when publishing frequency justifies it | Week 1 |
| D3 | Brand name "Metanoia Advisory" | Confirm, or supply the final name and domain | Confirm; it reads as advisory | Week 0 |
| D4 | Creative route | Journal or Boardroom (both built) | Journal; test both with three users at G2 | Week 3 |
| D5 | "Engagements from" line on hubs | On (USD 20k / USD 30k / Rp20m per month, from the studies) or off | Off at launch; test after the first five proposals | Week 5 |
| D6 | Calendar and email tools | HubSpot Meetings or Cal.com; Beehiiv or Mailchimp | HubSpot Meetings (one system) and Beehiiv | Week 3 / 6 |
| D7 | Singapore entity details | Show at launch or add later | Add later; the slot exists | Week 4 |
| D8 | Founder's public name and pronouns for biography copy | — | Supply; copy currently avoids pronouns | Week 1 |

**Assumptions to confirm (A).** A1 brand name; A2 "Advisory" kept as an English loanword in the Indonesian practice name (common in Jakarta professional services; a native reviewer may prefer "Penasihat"); A3 Indonesian slugs (`tentang`, `tim`, `masuk-pasar`, `strategi-investasi`, `presentasi`, `karya`, `wawasan`, `kontak`); A4 the five process-step names; A5 the retention periods in the privacy policy (five years; 14 months analytics); A6 the founder's background sentence (investment, commercial partnerships, property) taken from the feasibility study.

---

## 14. Status

| Item | Status |
| --- | --- |
| Strategy, IA, messaging, design system, 13 templates, 23 pages × 2 languages, 11 services, 3 collections with validation, charts, forms, consent, analytics hooks, SEO, structured data, security headers, OG images, favicons, phase-1 and phase-2 builds, QA scripts | Built and passing |
| Real people, cases, insights, artefacts, portraits, credentials PDF | Slots built; content to be supplied (drafts labelled and excluded from production) |
| Integrations | Code complete; IDs to be supplied in `site.config.json` |
| Core Web Vitals from Jakarta; screen-reader pass; usability test; counsel review; native Bahasa review | To be run on staging |
| Phase 3 (gating, scorecard tool, partner page, corridor pages) | Specified, not built |

---

## 15. Revision 1.1 — design and content refinement (24 October 2026)

Implemented from the founder's nine-point refinement brief. Where a point departs from the original build prompt, the departure is recorded here so the two documents stay reconcilable.

| # | Brief point | What changed | Departure from the original brief, if any |
| --- | --- | --- | --- |
| 1 | New colour palette | Tokens replaced across the whole site: paper `#FAF8F4`, sand `#EEE7DA` (bands, tint), gold `#EAB200` (buttons, bars, rules, chart accent), dark gold `#C09200` (hover), black `#000000` (ink). The second creative route and the live route toggle were removed; one palette now applies everywhere, including Open Graph images and favicons | Ink is pure black (the brief said never `#000`). Gold on cream is 1.9:1, so **gold never carries small text**: buttons use black text on gold, links are black with a gold underline. The focus ring is black for the same reason |
| 2 | Hero redesigned after the Aimo reference | Utility strip (location, email, LinkedIn, language) above a floating pill navigation; centred headline, sub-heading and supporting copy; five fanned artefact cards; a curved sand band carrying the flagship statement. Subtle grid lines and paper grain on a radial gold tint | The reference uses a purple gradient, AI-generated faces and heavy drop shadows. The build takes its **structure** and renders it with the firm's own artefacts; shadows appear only on the hero cards; the grain and tint are the only "mood" elements on the site |
| 3 | Presentation Design & Corporate Communications as the flagship | Practice order is now Presentation → Market Entry & Localization → Strategy & Investment in navigation, home, hubs and footer. Home opens with the supplied headline, sub-heading and supporting copy, then the flagship statement, the eleven-service portfolio, the AI-powered band, complementary services, the working approach, and only then the two advisory practices | The original architecture routed by situation; the three situation cards are folded into the two advisory doors and the flagship band ("reporting to the market") |
| 4 | AI-powered presentation design | New service page and a dark band on Home and the Presentation hub: "Professional presentations, ready in hours." Three steps (brief → draft → review and deliver), three guardrails (your template, no consumer AI tools, not for market disclosure) and an "express brief" call to action | The original brief banned "AI-powered, ready in hours" as agency vocabulary. It is now a deliberate offer, framed with a senior review on every page. **Assumption A7:** same-working-day delivery for decks up to about 20 pages from a brief received in the morning, Jakarta time; confirm before launch |
| 5 | Expanded Presentation portfolio | Eleven service pages on one template, with an icon set and a tile grid on Home and the hub: Board & executive decks · Consulting presentations · Sales proposals · Company newsletters · Corporate presentation templates · Investor pitch decks · Earnings call presentations & investor reports · Educational materials · Marketing presentations · Annual and sustainability reports · AI-powered presentation design | Two earlier pages were renamed and re-cut (equity story → board & executive decks; investor and results decks → earnings call presentations & investor reports). Annual and sustainability reports were kept from the business plan |
| 6 | Complementary services | Section on Home and the Presentation hub with the supplied introduction and four services (Social Media Strategy & Management; Corporate Branding; Business Plan Development; Event Brochures & Marketing Collateral), presented as cards without their own pages so they do not compete with the core navigation | The integration study listed media relations and video among services the firm "does not do"; social-media management is new scope. **Decision D9:** confirm delivery capacity (in-house or partner) before the first proposal |
| 7 | Working approach | New section on Home and About: "What you see" (client team ↔ senior engagement lead) and "What works in the background" (engagement manager → strategy and content, design, reconciliation and QA, translation and regulatory review), followed by the five stages from engagement and requirements to final delivery | None |
| 8 | Rename | "Market-Entry Consulting" is now "Indonesia Market Entry & Localization Strategy" in practice names, headings, metadata, footer and URLs (`/en/indonesia-market-entry/`, `/id/masuk-pasar-indonesia/`). The navigation label is the shorter "Market Entry & Localization" so the pill fits at 1280 px | Navigation label is abbreviated; everywhere else uses the full name |
| 9 | Institutional identity | The founder profile was deleted; people sections, partner cards, author chips and footer names disappear automatically because the People collection is empty. Contact offers a firm-wide booking button and email; insights are bylined "Metanoia Advisory"; About replaces the team grid with the working-approach section. Credibility rests on the method, the standard, the artefacts and the conflicts statement | The original brief's "partner faces" principle is suspended for launch. Re-introducing the team is a matter of adding files to `content/people/` |

**Measured after the revision.** 75 pages in preview (61 in production); 4,251 internal links checked, none broken; bilingual parity 100%; axe-core zero critical or serious issues on the 14 templates tested. Page weight on Home rises slightly with the five inline artefacts and remains well under 300 KB.

**Updated decisions list.** D1–D8 stand (D4, creative route, is now closed: one palette). New: **D9** complementary-services delivery capacity; **A7** the express turnaround commitment; **A8** the headline "Global Perspective. Proven Expertise." and its Indonesian rendering "Perspektif Global. Keahlian Teruji." (a native reviewer may prefer "Keahlian yang Terbukti").

---

## 16. Revision 1.2 — homepage design refinement and motion (24 October 2026)

Implemented from the founder's nine-point design-refinement feedback, with the supplied mock-ups as references.

| # | Feedback point | What changed | Note |
| --- | --- | --- | --- |
| 1 | Hero motion | Headline, sub-heading, copy and buttons rise in a staggered sequence on load; the five artefact cards fan out from a stack with a 0.5–0.7 s stagger, then carry a slow light sheen; cards lift on hover; the curved band rises after the cards. All motion is CSS, disabled under `prefers-reduced-motion`, and the page is complete at rest without JavaScript | Purposeful and short: one orchestrated load sequence, no parallax or scroll-jacking |
| 2 | Remove "Jakarta · Presentation Design and Advisory" | The hero kicker is gone. The location was also removed from the utility strip and the footer line; the office address remains on Contact only | Scope read as "location and descriptor" per the heading |
| 3 | "Services We Offer" | Renamed in both languages on Home and the hub. Section head now pairs the title with three value pillars (Strategy-led, Institutional quality, Fast and reliable). Tiles are numbered 01–11 with icon, title, line, arrow button and a diagonal cut panel on the right; the AI tile is dark and spans two columns. Tiles reveal with a stagger on scroll and lift on hover, with the cut panel sliding | The reference's photographs are replaced by the firm's own artefacts inside the cut panel; the panel accepts a photograph later |
| 4 | AI-powered band | Headline with the gold word, three numbered steps with icons, "What stays the same" list with icon discs and the express-brief button on the right, and a floating three-card artefact stack in place of the laptop photograph; the gold glow drifts slowly | Matches the reference's composition without imagery |
| 5 | Complementary services | Left intro with gold word ("further."), right 2 × 2 cards with icon, title, text, arrow button and diagonal cut panel | — |
| 6 | How we work with you | Rebuilt as a dark band after the Storyfiner "Our unique approach" layout: "What you see" (your team ↔ engagement lead) and "What works in the background" (engagement manager → four teams) with connector nodes, a dashed divider and icons in every box, followed by the five stages. Applied on Home and About | — |
| 7 | Advisory practices | Two large cards with gold kicker, title, intro, three icon-disc bullets, gold button and a dark-gold diagonal panel carrying the tagline ("Local insights. Real opportunities." / "Clear analysis. Stronger decisions.") and an artefact | Taglines are new copy; confirm |
| 8 | Illustrative case section | Removed from Home. Cases remain on Work and the hubs (preview only) | — |
| 9 | Closing call to action | Headline with "45-minute" in gold, three mini-pillars (Focused discussion, Partner-level perspective, No proposal required), gold button, and a diagonal gold panel on the right carrying a working-session agenda artefact. The band is shared by every page | The reference's office photograph is replaced by the agenda artefact |

**Colour note.** Gold display words use `--gold-text #9A7200` on paper (≥ 4:1) rather than the palette's `#C09200`, which fails contrast even at display sizes; on the dark bands the palette gold `#EAB200` is used as supplied.

**Measured after the revision.** 75 pages (preview), no broken links, bilingual parity 100%, axe-core zero critical or serious issues on the tested templates.

---

## 17. Revision 1.3 — video hero, live slides and photography (24 October 2026)

| # | Feedback point | What changed | Note |
| --- | --- | --- | --- |
| 1 | Video background and animated slides | The uploaded 10-second clip is transcoded to two silent H.264 files (1280 px, 1.1 MB; 854 px, 0.4 MB) with a WebP poster. The browser loads the video only on screens 768 px and wider, when reduced motion is off and data-saver is off; otherwise the poster shows. A paper-coloured veil keeps the headline and copy at full contrast. After the load sequence the five artefact cards cycle through the fan positions every 4.2 seconds with a 1.2-second easing, and the centre card floats | Page weight on Home with video is about 1.6 MB on desktop; the mobile build stays under 600 KB |
| 2 | Uploaded images mapped to sections | Eleven service tiles, four complementary cards and the intro visual, the two advisory cards, the AI tile and band, and the closing call to action now carry the matching uploaded image as WebP (82 quality). Originals are kept in `assets-src/photos/` | The tile crops are small (about 255 × 150 px) and will look soft on high-density screens; higher-resolution versions of the same images would help. **Three uploads were not used:** the "AI-powered · Ready in hours" pictures 1–3 are other companies' published materials (an stc/MAGNiTT report cover and two pages from Grab's 2023 ESG report). Presenting them as the firm's work would misrepresent authorship and infringe copyright; they are set aside in `assets-src/excluded-third-party/` |
| 3 | How we work with you | Photo boxes for "Your team", "Metanoia engagement lead" and "Engagement manager", photo strips on the four background teams, and five stage cards with photographs, all cut from the supplied reference composite; section intros added as in the reference | The crops come from a 1536 × 1024 composite, so they are low resolution; replace with the originals when available |

**Licensing note.** The Jakarta skyline and LRT photographs supplied for the advisory cards are used as directed; their licences are the firm's responsibility to confirm before launch.

---

## 18. Revision 1.4 — visual defects and "How we work" (24 October 2026)

| # | Feedback point | What changed | Note |
| --- | --- | --- | --- |
| 1 | Slides obscured; video position | The hero's content layer now sits above the curved band, so the five cycling slides render in front of everything; the band gained headroom so the slides never cover its kicker. The video frame is shifted up by 18% (10% on phones) so the landmarks in the lower part of the footage show behind the slides; the readability veil fades towards the bottom | No scaling is applied to the video, so the uncovered strip at the bottom sits under the sand band |
| 2 | Blurry images | Every source under 700 px wide is re-exported at 2× with Lanczos resampling and an unsharp mask, so the browser scales from a cleaner image. Phones show tile photos as a top band instead of a cropped diagonal | The uploads are still small (about 255 × 150 px); the only full fix is higher-resolution originals |
| 3 | AI-section images | The three "v2" uploads replace the artefact stack in the AI-powered band, in the order supplied, as floating cards with cover fit | They remain third-party published materials (an stc/MAGNiTT report cover and Grab ESG report pages). The firm must hold the right to display them, or credit the owners, before launch |
| 4 | How we work | Rebuilt on the reference: photo cards with an icon badge overlapping the photograph for "Your team", the engagement lead (gold outline and glow) and the engagement manager; a gold spine with connector ticks and dots linking the manager to four photo strips; icon bullets; five stage cards with photographs. Motion: cards rise in sequence, the spine draws top to bottom and the ticks and strips follow, the arrow between client and lead nudges, cards lift on hover; all disabled under reduced motion | — |
| 5 | Text visibility | Text columns in every cut-panel card now stop at 56% of the card and sit above the gold stripe; long words wrap; advisory bullets no longer run under the panel. The navigation collapses into the menu below 1200 px, which removes a 190 px overflow on 1024 px tablets. An automated check now measures elements wider than the viewport at 1440, 1024 and 390 px | Zero overflow on all three widths; axe-core zero critical or serious on 14 templates |

---

## 19. Revision 1.5 — navigation, language selector and hero assets (24 October 2026)

| # | Feedback point | What changed | Note |
| --- | --- | --- | --- |
| 1 | Top utility bar | Removed from every page. The email, LinkedIn and language links it carried are already in the footer; the header is now a single pill with the wordmark, navigation, language selector and the "Talk to a partner" button | The `.topbar` styles are retired, not deleted, so the bar can be restored if a later phase needs it |
| 2 | Flag-based language selector | A new `lang-select` component: a pill button showing the current flag (Indonesia or United Kingdom) and code (ID / EN) that opens a two-row list of flag, code and language name, with the current language ticked. The alternate row links to the same page in the other language, so the switch is a real page change, not a cosmetic toggle. It appears in the desktop header, at the top of the mobile menu and in the footer; keyboard-reachable, closes on Escape or an outside click, and announced as "Language: EN" to screen readers | The United Kingdom flag stands for English as in the reference; a US or generic icon can be swapped in without touching the markup |
| 3 | Hero slides | The five "Hero section - pic 1–5" uploads replace the generated slides, in the order supplied (1200 px WebP, 16:9 cards). They keep the same fan layout and 4.2-second rotation | Originals kept in `assets-src/photos/` |
| 4 | Hero background | The "Metanoia Advisory - Hero Section Background" upload replaces the video as a static image (1672 px and 960 px WebP with `srcset`), anchored to the bottom so the skyline sits behind the slide fan, with a paper-coloured veil over the top half so the headline keeps its contrast. First-paint cost drops from 1.1 MB of video to 180 KB of image | The transcoded video files and loader remain in the repo should the firm want to return to a motion background |
| 5 | "Services We Offer" image quality | The supplied tile photographs are 254–355 px wide. Rather than stretching them to fill the panel (which is what made them soft), each is now rendered as a tilted card at or below its native width inside the diagonal panel; the complementary cards and the AI tile use the same treatment. Phones keep the full-width top band | This is as sharp as these sources allow. For crisp rendering on high-density screens the firm should supply originals of at least 800 px on the long side; the pipeline will pick them up without code changes |
| 6 | Cross-device testing | Fixed three defects found in testing: the mobile menu collapsed to the header height on all phones and tablets (the header's blur made it the containing block for the fixed menu; the blur now lives on a pseudo-element); the "How we work" band rendered as two cramped columns on phones because a tablet rule overrode the phone rule; and the strips' entry animation caused a 2 px horizontal scroll on phones | Tested at 1440, 1024, 768 and 390 px in both languages |

**Measured after the revision.** 75 pages (preview), no broken links, bilingual parity 100%, axe-core zero critical, serious, moderate or minor issues on the fourteen tested templates, no horizontal overflow at any tested width.

---

## 20. Revision 1.6 — header fit, hero background, tile layout, dark closing band (24 October 2026)

| # | Feedback point | What changed | Note |
| --- | --- | --- | --- |
| 1a | Header alignment | The pill's content (wordmark, seven links, selector, button) needed about 1,290 px but the pill was capped at 1,200 px, so the button overflowed on every desktop. The header may now span up to 1,320 px, the desktop navigation is set tighter (14 px gaps, 14.5 px links, a 40 px button) and the full navigation collapses into the menu below 1,280 px instead of 1,200 px. Measured in both languages at 1,600 / 1,440 / 1,366 / 1,280 px: the button ends inside the pill in every case | Indonesian labels are about 25 px wider than English, so the fit is checked in both |
| 1b | Circular flags | The two flag glyphs are now drawn inside a 20 px circle with a hairline ring, in the header pill, the dropdown, the mobile menu and the footer | Same inline SVG, no image requests |
| 2 | Hero background missing | The site build was correct; the preview export left the responsive `srcset` attribute with absolute paths, so the hosted preview could not find the image. The exporter now rewrites `srcset` as it does `src`, and the background renders on the preview link. Positioning, bottom anchoring and the contrast veil are unchanged | Verified at 1,440 / 1,024 / 390 px |
| 3 | "Services We Offer" layout | The tilted-card treatment from 1.5 is removed; the cards are back to the 1.4 layout with the photograph filling the diagonal panel edge to edge. To make that layout sharp from 254–355 px sources, every tile and complementary photo is now upscaled 4× with Real-ESRGAN (a learned super-resolution model) and delivered at 1,000 px (tiles) and 720 px (complementary), so the browser scales down rather than up | Upscaled images reconstruct detail plausibly rather than exactly; for product photographs the firm should still prefer true high-resolution originals when it has them |
| 4 | Dark closing call to action | The band is now near-black with the gold rule, white headline with "45-minute" in gold, muted supporting copy, three pillars with gold-ringed icons and hairline dividers, and a wide gold button with the arrow set to the right. The photograph fills the right half behind a gold diagonal with a soft gold glow fading into the dark. On phones the photograph becomes a band above the copy and the button spans the width | Contrast: white and gold on near-black exceed 10:1; the muted copy exceeds 7:1 |

**Measured after the revision.** 75 pages (preview), no broken links, bilingual parity 100%, axe-core zero issues of any severity on the fourteen tested templates, no horizontal overflow at 1,600 / 1,440 / 1,366 / 1,280 / 1,024 / 390 px.

---

## 21. Revision 1.7 — header button, hero landmarks, dark-band icons (24 October 2026)

| # | Feedback point | What changed | Note |
| --- | --- | --- | --- |
| 1 | Header navigation and button | The header button now reads "Contact Us" / "Hubungi Kami" (new `cta.contact` string; the hero and closing-band buttons keep "Talk to a partner"). The Indonesian label had still been 7 px too wide for the pill in revision 1.6; the shorter label leaves 13 px of clearance in both languages at 1,600 / 1,440 / 1,366 / 1,280 px, the button no longer shrinks, and the pill clips anything that would ever overflow it. The same label is used in the mobile menu | — |
| 2 | Hero landmarks | The hero stage is much taller than the background's aspect ratio, so cover-fitting stretched the image to the full stage and pushed the skyline beneath the slides and the next section. The background now occupies only the upper 820 px of the stage (800 / 740 / 700 px on smaller screens), anchored to the bottom, so the Eiffel Tower, Mount Fuji, Marina Bay Sands and the Statue of Liberty sit between the buttons and the slide fan. The veil is heavier over the headline and copy, fades out over the landmarks and returns to paper at the image's foot; the hero copy carries a soft paper halo so it stays legible where a landmark rises behind it | Verified at 1,440 / 1,024 / 390 px in both languages |
| 3 | "How we work" icons | The badge and strip icons were drawn in black on the near-black circles (the icon component's default colour won over the circle's), so only each glyph's single gold accent path was visible, which read as broken or blurred icons. All line work in that band is now gold with the accent path in paper, the stroke is heavier (2.25 units) so 26–28 px renders crisp, and the badges and strip icons are a size larger | Same vector icon set as the rest of the site; no raster assets |

**Measured after the revision.** 75 pages (preview), no broken links, bilingual parity 100%, axe-core zero issues of any severity on the fourteen tested templates, header button inside its pill in both languages at every desktop width tested.

---

## 22. Revision 1.8 — Strategic Storytelling, practice-page heroes, four-service cards, Work retired (24 October 2026)

| # | Feedback point | What changed | Note |
| --- | --- | --- | --- |
| 1 | Terminology | "Presentation Design & Corporate Communications" is now "Strategic Storytelling & Corporate Communications" in the practice name (header, footer, Home flagship section, page titles, structured data), the navigation label is "Strategic Storytelling", and the AI express tile and summary open with "Strategic Storytelling & Corporate Communications, ready in hours". References to "the Presentation practice" in service copy now read "the Strategic Storytelling practice" | Indonesian keeps "Strategic Storytelling" as a proper name ("Strategic Storytelling & Komunikasi Korporat"), as the firm does with "Advisory"; a translated form such as "Penceritaan Strategis" can be substituted in `site.js` and `ui.json` if preferred |
| 2 | Page rename and URLs | The hub moves from `/en/presentation/` and `/id/presentasi/` to `/en/strategic-storytelling/` and `/id/storytelling-strategis/`; its eleven service pages move with it. Permanent redirects for the old hub and every old service path are in `_redirects` | Internal links come from the route table, so nothing else needed editing |
| 3, 4, 7 | Practice-page heroes | All three practice pages open with a full-bleed photograph under a dark veil, the practice name as a gold kicker over a gold rule, a large paper headline, the lede and two buttons (gold primary, paper outline secondary), after the supplied reference. Strategic Storytelling gets new hero copy that draws the line against conventional presentation design: "Strategy first. Then the deck." with a lede on building the argument before the layout | Hero photographs: the boardroom at dusk (Storytelling), the Jakarta skyline (Market Entry) and the two advisers at the window (Strategy & Investment), each upscaled with Real-ESRGAN for full-width use |
| 5, 8 | Four-services sections | Rebuilt as four numbered photo cards after the references: photograph with a gold numeral, gold icon disc and title, four labelled rows (who it is for, what you get, how long, what happens next) each with a gold line icon, and an outline button carrying the service name. The eight photographs were cut from the supplied references, their baked-in numerals painted out, and upscaled 4× to 1,200 px. The section head carries the gold rule, the title with gold emphasis and the intro behind a hairline | Two columns on tablets, one on phones |
| 6 | Market Entry sections | "What a market assessment page looks like" and "Related cases" are removed; the services section flows straight into the five-step process | Strategy & Investment keeps its "What the board receives" chart section, which was not in scope |
| 9 | Work page | The Work page, the two illustrative case studies, their navigation and footer links, the "Related cases" and "Related work" blocks on practice and service pages, and the 404 page's Work button are removed. `/en/work/*` and `/id/karya/*` redirect permanently to the language home. The footer column is now "Insights and resources" | The illustrative case content is deleted from the repository; the case-study template can be rebuilt from the blueprint when the firm has reference engagements to publish |

**Measured after the revision.** 69 pages (preview), no broken links, bilingual parity 100%, axe-core zero issues of any severity on the twelve tested templates, header button inside its pill in both languages at 1,600 / 1,440 / 1,366 / 1,280 px.

---

## 23. Revision 1.9 — refined header, "Talk to Our Team", About page (24 October 2026)

| # | Feedback point | What changed | Note |
| --- | --- | --- | --- |
| 1 | Header navigation | The pill loses its grey border for a soft lift and a faint gold hairline along its base; the wordmark is larger with "ADVISORY" letter-spaced in dark gold; links sit in a quieter ink and gain a gold underline that draws from the left on hover and stays on the active page; a hairline separates the links from the language selector, which now sits on a tinted pill; the button is a rounded pill with a sliding arrow that inverts to black-and-gold on hover. On phones and tablets the menu links are numbered in dark gold with a gold dot on the active page, and the Menu and Contact buttons are rounded. Measured in both languages at 1,600 / 1,440 / 1,366 / 1,280 px: the button clears the pill everywhere | Applied through the shared header component, so every page carries it |
| 2 | Call-to-action wording | "Talk to a partner" is now "Talk to Our Team" ("Bicara dengan Tim Kami") in the shared string used by the hero, practice-page heroes, service pages, the closing band and the contact page | The closing band's headline, "Start with a 45-minute working session with a partner", describes the session rather than naming the button and is unchanged |
| 3 | About page | Rebuilt after the reference, in the site's palette and type: a hero with the kicker, the headline with its second clause in gold and the skyline photograph fading in from the right; "One firm, one standard, three practices" with the mountain photograph under the title, the three practice paragraphs behind a gold rule and three numbered practice cards linking to the practice pages; "How we work" as three pillars with gold icon discs and a photograph each; the engagement ladder as three numbered steps on a gold line with tinted icon discs and the ridge photograph fading in below; the partner ecosystem as five cards (two by two plus one wide) with gold icon discs and photographs fading in from the right; and a credentials band with the gold rule, kicker, title and download button. The dark "How we work with you" diagram, which repeats the Home section, is no longer on About | All twelve photographs were cut from the three references and upscaled 4× with Real-ESRGAN (skyline 1,400 px, pillar photographs 1,200 px, ecosystem cards 800 px, ridge 2,400 px). The references still named "Presentation Design"; the page uses "Strategic Storytelling" throughout |

**Measured after the revision.** 69 pages (preview), no broken links, bilingual parity 100%, axe-core zero issues of any severity on the twelve tested templates, no horizontal overflow at 1,440 / 1,024 / 390 px.

---

## 24. Revision 2.0 — dropdown navigation, Indonesia band, hero photograph, footer (24 October 2026)

| # | Feedback point | What changed | Note |
| --- | --- | --- | --- |
| 1 | Dropdown navigation | Each practice link opens a panel the width of the header pill, after the SKHA reference: a gold accent line, the practice name with an "All services" link, the service list (two columns for the eleven storytelling services) with a gold marker on the active item, a description column that follows the pointer or keyboard focus with a "Learn more" link, and a third column that shows up to two insights for that practice with dates and "Read more", or, when none is published, the practice tagline, situation line and "Talk to Our Team". The panel opens on hover and on keyboard focus, closes on Escape, and the links show a chevron from 1,366 px (the 1,280 px header has no room for it). On phones and tablets each practice gets a round chevron button that expands the service list inside the menu | Panels are rendered in the HTML, so the links work without JavaScript; the hover and keyboard behaviour are CSS, with a few lines of script for the description swap and the accordion |
| 2 | Indonesia band on Home | New section between "Advisory practices" and the flagship note: the supplied heading (with "Succeed in Indonesia" in gold) and subheading verbatim, three proof points drawn from the practice's services, "Explore the practice" and "Talk to Our Team" buttons, and the Jakarta skyline photograph in a framed card with a gold outline on a paper-to-sand gradient | Indonesian copy supplied alongside |
| 3 | Strategy & Investment hero | The uploaded 7,360 px photograph (night skyline with light trails) replaces the previous hero image, delivered at 2,560 and 1,600 px with `srcset`, focal point set on the towers, under the existing dark veil so the headline and copy keep their contrast | Original kept in `assets-src/photos/`; the earlier hero file is removed |
| 4 | Footer | Rebuilt over the Golden Indonesian Archipelago panorama (2,048 and 1,280 px WebP, bottom-anchored) under a paper veil that is near-opaque at the top and clears over the islands: a brand row with the large wordmark, the tagline, the office line and a "Talk to Our Team" button; four columns with gold letter-spaced headings; the independence statement on a frosted panel; and the legal strip with the language selector. Phones stack the brand row and columns | The Metanoia Labs footer reference named in the brief was not attached and no public Metanoia Labs site could be found, so the composition follows the brief's description; it can be aligned to the reference once supplied |

**Measured after the revision.** 69 pages (preview), no broken links, bilingual parity 100%, axe-core zero issues of any severity on the twelve tested templates, header button inside its pill in both languages at 1,600 / 1,440 / 1,366 / 1,280 px, no horizontal overflow at 1,440 or 390 px.

---

## 25. Revision 2.1 — footer, text clearance, imagery and copy (24 October 2026)

| # | Feedback point | What changed | Note |
| --- | --- | --- | --- |
| 1 | Footer | Gold rule above a larger wordmark, the tagline set larger with tighter letter-spacing, column headings with a short gold hairline, roomier links with a gold underline that draws in on hover, the independence statement on a gold-edged frosted panel, and the legal strip on a frosted bar. The placeholder email line is removed; the footer carries no contact address until the firm's real one is set in `site.config.json` (the contact page still uses the configured address) | — |
| 2 | Text visibility | Root cause: on the diagonal-panel cards the copy column ran to 56% of the card while the gold stripe's foot sat at about 50%, so the lowest lines of longer paragraphs ran under the stripe (the "Earnings call", "Annual and sustainability reports" and "Business Plan Development" cards in the screenshots). Body copy now stops at 48%, the stripe's foot moves right to about 54%, and titles, which sit where the stripe is further right, may run to 58% so words no longer break mid-word. Verified with a geometry check that measures every text line against the stripe's edge at that line's height on every card of Home and the Strategic Storytelling page at 1,440 / 1,280 / 1,024 / 700 / 390 px, in both languages: no overlap, no mid-word breaks | The check is a Playwright script run during QA, not shipped code |
| 3 | "How we work" images | The twelve photographs (three people, four background-team strips, five stage cards) are upscaled 4× with Real-ESRGAN and delivered at roughly twice their rendered size, so they are sharp on high-density screens | Rendered sizes unchanged |
| 4 | AI tagline | "Professional presentations, ready in hours." is now "Professional Strategic Storytelling, Delivered in Hours." in the AI band title, the express tile line and the service promise | Indonesian: "Strategic Storytelling Profesional, Siap dalam Hitungan Jam." |
| 5 | Before and after | The slider now shows the uploaded Before (two paragraphs beside a field photograph) and After ("From Equipment to Intelligence") images, at 1,600 and 1,000 px, with descriptive alt text and a caption. The section copy describes the pair and marks it as an illustrative example built on public information about John Deere | Earlier synthetic chart pair retained in the repo as components but no longer used |
| 6 | "What the board receives" | The uploaded LNG demand-nodes page replaces the synthetic slide, at 1,600 and 1,000 px, with alt text and a caption; the copy marks it as illustrative and drawing on a published industry scenario | This section lives on the Strategy & Investment page, where the brief's "What the board receives" heading appears |
| 7 | "Jakarta" on About | Removed from the story ("Metanoia Advisory is an advisory firm for leadership teams…") and the page description ("…is an advisory firm with strategic storytelling…"); the footer's "Jakarta, Indonesia" line, which also appeared on About, is removed with the email line | The contact page, privacy notice and the express service's "Jakarta time" line are outside the About page and unchanged |

**Measured after the revision.** 69 pages (preview), no broken links, bilingual parity 100%, axe-core zero issues of any severity on the twelve tested templates, no copy under a gold stripe on any card at any tested width.

---

## 26. Revision 2.2 — service pages, footer legal strip (31 October 2026)

| # | Feedback point | What changed | Note |
| --- | --- | --- | --- |
| 1 | Footer legal strip | The independence statement and the copyright line now share one frosted bar at the foot of the footer: the statement left behind a gold hairline at 13 px, the copyright and the language selector right, on a single row that stacks on phones | Replaces the two separate frosted blocks of revision 2.1 |
| 2–5 | Service pages | The service template is rebuilt for all nineteen service pages, after the four references: a hero with the breadcrumb, a gold rule, the title with its tail in gold (per-service word count), the promise and two buttons, and a photograph fading in from the right; four numbered facts (who it is for, what you get, how long, what happens next) with tinted icon discs, gold bullets and, where supplied, a photograph under the first two; the artefact band (the investor calendar on Earnings calls) as a framed white card beside the title with a skyline fading in below the copy; and the "Related in the other practice" block as a tinted band with the related service's photograph fading in from the right. The four referenced pages carry the photographs cut from their references (eleven images, baked-in reference text painted out or trimmed, upscaled 4× to 1,600 / 1,400 / 1,000 px). Other service pages use their existing tile photograph in the hero and the related service's photograph in the band | Heroes crop from the right on tablets and move above the copy on phones; the facts stack in one column below 900 px |

**Measured after the revision.** 70 pages (preview), no broken links, bilingual parity 100%, axe-core zero issues of any severity on the twelve tested templates, no horizontal overflow on the four referenced pages at 1,440 / 390 px.

---

## 27. Revision 2.3 — service sections re-aligned to the references (31 October 2026)

| Section | Change | Note |
| --- | --- | --- |
| Hero | Two true columns: the copy sits on the page grid at the left, the photograph fills the right half of the viewport to its edge with a short fade at its inner edge. Both buttons share one row at desktop widths. The gold emphasis follows each reference word for word (Board & *executive decks*; Sales *proposals*; Corporate *presentation* templates; Earnings call presentations *& investor reports*), set per service in `heroTitle`. The boardroom reference's tagline, "One story. Many audiences. Greater alignment.", is restored as live gold italic text over the photograph with a short gold rule | The emphasis fallback for services without `heroTitle` stays the last word |
| Four facts | Each column opens with its number and a long gold hairline on one baseline, then a large tinted disc with the icon beside a 28 px heading, gold-dot lists, and the photograph at the foot of the first two columns; thin vertical dividers separate the columns; the third column stacks "How long" and "What happens next", each with its own numbered rule | The 2.2 border-top treatment is removed |
| The year, planned | The white card sits beside the title at the reference proportions, the chart inside with no inner frame, the caption on a tinted pill with a bar-chart icon; the skyline photograph sits under the copy at the foot of the left column, fading in from above | — |
| Related in the other practice | Sand band; kicker with the gold rule beneath it; title, practice line, promise and a bold link with a gold arrow; the photograph fills the right half to the viewport edge with a short inner fade | — |

Verified at 1,440 / 1,280 / 1,024 / 390 px on the four referenced pages: copy aligned to the page grid at every width, buttons on one row from 1,100 px, no horizontal overflow; links, parity and accessibility checks pass.

---

## 28. Revision 2.4 — stale stylesheet after deploys (31 October 2026)

**Defect.** The hosting headers cached everything under `/assets/` for a year as immutable, while the stylesheet and script kept the same file names on every deploy. Browsers that had visited the site once kept drawing new pages with the first stylesheet they had cached, so revisions 2.2 and 2.3 appeared broken or unchanged to returning visitors (the footer, for example, showed its revision 2.1 form over the revision 2.2 markup).

**Fix.** The stylesheet and script URLs now carry a ten-character hash of their contents (`main.css?v=…`), computed at build time, so a change always produces a new URL. The cache rules are split: fonts, CSS and JS stay cached for a year (their URLs change with their content); images and video revalidate on each visit, which Netlify answers with a cheap 304 when unchanged. Visitors who cached the old stylesheet see the new one on their next page load without any action, because the URL differs.

---

## 29. Revision 2.5 — three more service pages, site-wide image audit (31 October 2026)

| # | Feedback point | What changed | Note |
| --- | --- | --- | --- |
| 1–3 | Marketing, Consulting, Investor pitch decks | Each page carries the hero photograph cut from its reference (booklet compositions), the gold emphasis on the reference's words, and the reference's facts layout: four equal columns for Investor pitch decks and Marketing presentations (new `factsLayout: four`), three for Consulting. Investor pitch decks also gets the reference's related-band photograph (the adviser writing over charts) | The booklet text in the photographs is the reference's own |
| 4 | Image audit | Every image on the three practice pages and all nineteen service pages was measured at 2× density against its natural size, then inspected at 2×. Defects found and fixed: the eleven "Services We Offer" tile photographs (built from 254 px originals, visibly soft) are replaced with portrait slices of the reference-derived photographs; the four complementary-card photographs likewise; the closing-band photograph upscaled from 960 to 1,400 px; the garbled chart page on the Board decks facts replaced with a clean chart-page crop; the Bali gate (Localisation card and Marketing related band) replaced with the clean version from the marketing reference. The SVG charts, the advisory hero photographs and the hub cards passed | Third-party AI-band images unchanged, per the firm's earlier decision |
| 5 | "Powered by Netlify" badge | Not generated by the site code; it is a Free-plan setting Netlify applies to projects created after 19 August 2026. Turn it off in Netlify under Project configuration → General → Powered by Netlify badge. The change takes effect on the next request with no redeploy and no effect on hosting | Per Netlify's documentation |

**Measured after the revision.** 70 pages (preview), no broken links, bilingual parity 100%, axe-core zero issues on the twelve tested templates, no horizontal overflow on the three redesigned pages at 1,440 / 390 px.

---

## 30. Revision 2.6 — contact page, consistent service facts, durations, artefact pages (31 October 2026)

| # | Feedback point | What changed | Note |
| --- | --- | --- | --- |
| 1 | "Talk to Our Team" | Rebuilt to the two references: a two-column hero with the boardroom photograph; card 01 "Book a working session" with the copy, four icon rows (45-minute session, senior team member, bring your deck, confirmation within five minutes) and a "Book a time" button; card 02 "Or write to us" with a compact two-column form; a trust strip (Confidential, Global team, Fast response); the deck-review band with its laptop photograph, "Send your deck" button, "Response within two working days" and three numbered observations on a tinted panel; and Office and Confidentiality cards with the Monas skyline fading in. Until the HubSpot IDs are set the forms render as a preview with the "not connected" note linking to email and calendar; "Book a time" falls back to the email address until a calendar link is configured | Photographs cut from the references and upscaled; the forms keep their validation, honeypot and consent handling |
| 2 | Fact photographs | Every service (nineteen) now carries a photograph under "Who it is for" and "What you get", drawn from the reference-derived library so each pair relates to the service (template guide and investment-readiness booklets for templates, chart pages for newsletters, the Jakarta skyline and plant for market entry and feasibility, and so on) | Pairs listed in each service's `factPhotos` |
| 3 | Duration wording | Fourteen services with fixed estimates now read "Scoped to the engagement. Smaller pieces of work are typically complete within a week; larger engagements take longer, and we agree the timeline with you before we start." The five that describe a cadence or retainer term rather than an estimate (AI express same-day, earnings-call 12-month retainer, newsletter retainer, reports season, market representation minimum) are unchanged | Indonesian supplied |
| 4 | Facts layout | The four-column variant on Investor pitch decks and Marketing presentations is removed; all services use the three-column layout with "How long" and "What happens next" stacked | — |
| 5–7 | Artefact pages | The three uploaded board pages replace the generated charts on Market assessment ("A page from the evidence"), Feasibility studies ("Regulation as an input, not a footnote") and Business cases ("The same numbers, in the room"), at 1,536 and 1,000 px with descriptive alt text; the captions and the market-assessment intro are rewritten to describe the new pages | Originals kept in `assets-src/photos/` |

**Measured after the revision.** 70 pages (preview), no broken links, bilingual parity 100%, axe-core zero issues on the twelve tested templates, no horizontal overflow on the contact page at 1,440 / 1,024 / 390 px.

---

## 31. Revision 2.7 — phone experience (31 October 2026)

All changes sit inside a single `max-width: 767.98px` block, so tablets and desktops render exactly as before.

| # | Feedback point | What changed | Note |
| --- | --- | --- | --- |
| 1 | Overall phone experience | Hero and practice-page buttons stack full-width and wrap cleanly; the flagship section's button sits inside the margins and its three points become a gold-ruled list; section headings and ledes step down one size; the "How we work" people cards become photo-left rows with the badge tucked in the corner; the four-service cards on Market Entry and Strategy & Investment become a swipe carousel (one card at 84% width, snapping), which cuts those pages from about 7,000 to 5,100 px | Phone pages were measured before and after: Home 20,400 → 15,000 px |
| 2 | "Our Services" folder | On phones the eleven tiles are replaced by a folder view after the reference: a horizontally scrolling tab strip (icon and short label, the active tab lifted in white with a gold icon), a counter ("02/11") with previous and next buttons, a pill with the service's short label, the service title with its gold emphasis, the one-line description and a photograph card with the number and "Learn more". Tabs respond to tap, arrow keys and swipe. Used on Home and the Strategic Storytelling page | Short labels added to each service (`shortLabel`, bilingual) |
| 3 | Complementary services | Each card becomes a compact row: 92 px photograph thumbnail, title, one line of copy and the arrow; the intro photograph is hidden on phones | — |
| 4 | Service pages | Facts section with smaller discs and headings and tighter gaps; hero headline and lede one size down; the boardroom tagline smaller; related-service heading one size down | Content unchanged |

**Measured after the revision.** Desktop grid confirmed hidden only below 768 px; no broken links, bilingual parity 100%, axe-core zero issues on the twelve tested templates, no horizontal overflow at 390 px.

---

## 32. Revision 2.8 — phone refinements, second pass (31 October 2026)

All rules sit inside the phone-only block (`max-width: 767.98px`); tablets and desktops are unchanged. The three reference sites named in the brief could not be fetched from the build environment (their hosts are outside its network allow-list), so the pass applies the patterns those firms are known for: a persistent conversion action, one idea per screen, compact list rows instead of tall cards, and quieter type.

| Area | Change | Why |
| --- | --- | --- |
| Sticky action bar | After the hero, a frosted bar pins to the bottom with "45-minute working session" and the "Talk to Our Team" button; it hides while the menu is open, near the closing band and in the footer, and is not rendered on the contact page | The conversion action is always one tap away, as on Rocket Capital's phone layout |
| Hero | Headline 34 px, sub-line 19 px, lede 15.5 px; buttons 46 px | Fits the headline, sub-line and both buttons in the first screen |
| Services head | The three value props become a horizontal row of chips | Saves about 300 px before the folder |
| Advisory cards | Tighter padding, 24 px titles, smaller list icons | Two cards fit in less than two screens |
| About | The story collapses behind a "Read more" button on phones (expands in place); the partner-ecosystem cards become icon-left rows without the decorative arrow | A 1,900 px block of prose becomes a choice |
| Flagship note and newsletter | The newsletter sits on a tinted card | Separates the two columns that stack on phones |
| Footer | Four link groups in two columns, smaller headings and links; the wordmark 30 px; room above the sticky bar | Footer height 1,344 → 1,022 px |
| Touch targets | Complementary-row arrows 40 px; every button at least 46 px tall | Comfortable thumbs |

**Measured after the revision.** No broken links, bilingual parity 100%, axe-core zero issues on the twelve tested templates; the sticky bar is confirmed hidden on desktop and at the foot of every page.

---

## 33. Revision 2.9 — positioning in search, copy review (1 November 2026)

| # | Feedback point | What changed | Note |
| --- | --- | --- | --- |
| 1 | Search positioning | Home title is now "Metanoia Advisory — Strategic Storytelling & Corporate Communications"; the description names the advisory capabilities (strategic advisory, financial modelling, feasibility studies, investor relations). The same text feeds the Open Graph and Twitter tags. The ProfessionalService structured data gains `slogan` and a `knowsAbout` list of the seven capabilities. Service-page titles are now "Service — Metanoia Advisory" (the practice name made them overrun Google's 70-character display). The practice-page Open Graph image text and the AI express service description are reworded; the conflicts statement names the Strategic Storytelling practice | Google re-crawls on its own schedule; use Search Console → URL inspection → Request indexing on the home page to hurry it. The snippet shown in search can take days to update after a crawl |
| 2 | Hero button | "All presentation services" is now "All storytelling services" (shared string) | Indonesian: "Semua layanan storytelling" |
| 3 | Take the story further | Intro rewritten around strategic storytelling as the core expertise, with the same strategic thinking and design standard carried into wider content and brand communications | Hero and advisory intros reworded to the same positioning |
| 4 | How we work photographs | Design team, Content structuring and Design execution use the three uploaded photographs, cropped to the cards' ratios and upscaled to 2× their rendered size | Originals in `assets-src/photos/` |
| 5 | Company newsletters hero | The uploaded photograph is the page's hero, with the title emphasis on "newsletters" | 1,600 px WebP |
| 6 | Content review | Every visible English string on the 29 production pages was extracted and read. Corrections: "organizations" → "organisations" (the site is British English; "Localization" in the practice name is kept as the firm's chosen proper noun and the Localization service title now matches it); the About page's "design practice" → "storytelling practice"; the "For counsel review" draft notices on the three legal pages no longer appear on the production site (they still show in previews, as a reminder to have counsel sign them off); the practice-name repetition in service titles removed. No spelling errors found; headings are one `h1` per page with ordered `h2`/`h3`; no broken links; no placeholder text | The legal pages remain drafts in substance: counsel should confirm the controller's legal name, processors and governing law before the firm relies on them |

**Measured after the revision.** 68 pages, no broken links, bilingual parity 100%, axe-core zero issues on the twelve tested templates.

---

## 34. Revision 2.10 and the brand-identity trial (1 November 2026)

**2.10, cut cards.** The city photographs on the tilted cards now meet the gold stripe exactly: the photo panel's clip-path starts 1% inside the stripe's edge, on the home tiles and the advisory cards alike, so no paper wedge shows at the foot.

**Brand trial.** The updated corporate identity (`Metanoia_Advisory_Logo.html`, concept A "The Imprint") is applied across the site for evaluation. The layout and content are untouched; only the typefaces, the lockups and the icon changed. The commit before the trial is tagged `pre-brand-trial`, so the previous identity can be restored with one command (`git revert <trial commit>` keeps history; `git reset --hard pre-brand-trial` discards it).

| Element | Before | Now |
| --- | --- | --- |
| Display face | Fraunces 500–600 | Cormorant Garamond 600 (wordmark, headlines, every display-face element); letter-spacing −2% |
| Text face | Inter 400–600 | Manrope 200–800 (navigation, body, labels, numbers, buttons) |
| Type sizes | — | Cormorant's x-height is lower than Fraunces', so the heading scale and every fixed display-face size are 10% larger to hold the same visual weight; line-heights unchanged |
| Header lockup | "Metanoia" + small "ADVISORY" | Horizontal lockup: Metanoia · deep-gold (#C09200) vertical bar · ADVISORY in Manrope capitals tracked 42%, black (gold is never used for lettering under 24 px) |
| Footer lockup | Same as header, larger | Stacked primary lockup: Metanoia with ADVISORY beneath between two bright-gold rules; the old gold bar above the brand is removed |
| Favicon and app icon | Gold tile, black M | Monogram seal: black tile, paper keyline inset 6%, Cinzel "M" at 56% of the tile; 32 px and 180 px PNGs regenerated |
| Open Graph images | Fraunces + Inter | Regenerated with the horizontal lockup in Cormorant Garamond and Manrope |
| Chart SVGs | Fraunces / Inter font stacks | Cormorant Garamond / Manrope font stacks |
| Fonts shipped | Fraunces, Inter, Inter Tight (8 files, 548 KB) | Cormorant Garamond regular and italic, Manrope (6 files, 185 KB), Latin and Latin Extended, variable |

**Measured after the trial.** Header fits with no overflow at 1280, 1366, 1440 and 1600 px in both languages; no broken links; bilingual parity 100%; axe-core zero issues on the twelve tested templates.

---

## 35. Brand trial outcome — typography restored, lockups and icon kept (1 November 2026)

The firm kept the Fraunces and Inter typography from before the trial, judging it to have more character, and approved the new lockups and monogram. The site therefore runs as follows.

| Element | Decision |
| --- | --- |
| Headlines, body, navigation, numbers, charts, Open Graph text | Fraunces and Inter, at the pre-trial sizes (the 10% enlargement is undone) |
| Header lockup | Kept: Metanoia · deep-gold bar · ADVISORY, in Cormorant Garamond and Manrope |
| Footer lockup | Kept: the stacked lockup with gold rules |
| Favicon, app icon | Kept: the black monogram seal |
| Open Graph images | Lockup in the brand faces, headline in Fraunces |
| Fonts shipped | Fraunces, Inter, Inter Tight as before, plus one Cormorant Garamond file and one Manrope file (Latin only, 62 KB) for the lockups |

The tag `pre-brand-trial` still marks the state before either change.

---

## 36. Revision 2.11 — phone experience, third pass (2 November 2026)

Phones only (≤767 px). The desktop build was screenshotted before and after at 1,440 and 1,024 px on six pages and compared pixel by pixel: no difference.

| # | Brief point | What changed | How it is built |
| --- | --- | --- | --- |
| 1 | Streamline content | Fifty-eight passages carry a shorter phone version in both languages: the home hero, every home section intro, the AI steps, the closing band, the three practice-page heroes and intros, the About and Contact heroes, and on every service page the promise, duration, "how" and "what happens next" lines (also on the four-service cards). Essential facts, figures and regulatory references are kept; connective wording goes | Content fields ending in `M` (e.g. `textM`, `promiseM`) next to the originals; the `mc` filter renders both, and the stylesheet shows the short one on phones. Home page height 14,187 → 12,356 px |
| 2 | Motion | Scroll reveal with sibling stagger on section intros, lists, cards, facts and the footer brand; drawn gold kicker rules; hero parallax (background drifts at 0.28×, text lifts and fades); slow photo settle on the practice tiles, the Indonesia band and the service folder; press feedback on buttons and cards. All of it honours `prefers-reduced-motion` and uses transforms and opacity only | Phone-gated script block and stylesheet block; elements already animated by the existing fade-up and stagger groups are left alone |
| 3 | Advisory practices | The two long cards are replaced by full-bleed navigation tiles in the Rocket Capital pattern: photograph, dark gradient, situation kicker in gold, practice name in Fraunces, tagline, circular arrow; the intro gains a gold rule. Each tile is one link to the practice page | `.adv-nav` markup rendered on every build, shown only on phones; the desktop cards are hidden there |
| 4 | Hero | Eyebrow "Strategic Storytelling & Corporate Communications" between two gold ticks; headline at 40 px with "Proven Expertise." in gold; the subline with a drawn gold rule beneath; a shorter lede; one full-width pill button with a soft gold shadow and the secondary action as an underlined text link; the slide fan beneath | Phone stylesheet block; the eyebrow is the last child of the hero text so desktop animation timing is unchanged |

Also on phones: the five "From first conversation to delivery" stages are numbered rows without photographs.

**Measured after the revision.** No broken links, bilingual parity 100%, axe-core zero issues on the twelve tested templates, no horizontal overflow on any tested phone page.

---

## 37. Revision 2.12 — phone refinements, fourth pass (2 November 2026)

Phones only (≤767 px); the desktop build was compared pixel by pixel before and after on four pages at 1,440 and 1,024 px.

| # | Brief point | What changed | How it is built |
| --- | --- | --- | --- |
| 1 | Hero slides | The three slides (FDI chart, EBITDA chart, investor calendar) stay as a fixed composition and breathe: each scales between 1 and 1.05 over 7.5–9 seconds, offset so they never move together. The left-to-right cycling is switched off on phones only | The fan script skips its rotation timer on phones; a `fan-breathe` keyframe replaces the cycle in the phone block |
| 2 | Core-practice principles | "Consulting structure · Executive-grade design · Numbers that match" are white numbered cards (01–03 in Fraunces gold) with a short gold accent that draws in on reveal. One card at a time is lit with a gold border and lift; the light moves every 2.8 s while the section is on screen, and a tap pins it | CSS counters for the numerals; a small phone script drives the highlight and stops on tap; reduced-motion safe |
| 3 | How we work with you | The two columns become two tabs, "What you see" and "What works in the background", with a gold underline that slides. Panel one shows the client team and engagement lead side by side with the three checkpoints beneath; panel two shows the engagement manager and a 2×2 grid of the four background teams. The five stages form a vertical timeline on a gold spine that draws down the list as it reveals | `approach2__tabs` bar rendered on every build, shown and wired on phones only; stage photographs hidden on phones |
| 4 | Advisory practices | Rebuilt on the Rocket Capital pattern: a two-tab bar (Market Entry · Strategy & Investment) with uppercase tracked labels and a deep-gold underline, then a sand panel with the practice name as a kicker, the practice tagline as the headline with its second sentence in gold italic, a gold rule, the short practice description, a full-width "Explore the practice" button and a full-bleed photograph. Switching tabs fades the panel in with a short stagger. Tabs are keyboard-operable with roles and `aria-selected` | `adv-tabs` markup on the home page; tab labels in `advisory.tabs`, emphasised taglines in `hubs.*.taglineM` |
| 5 | Footer | Centred stacked lockup and tagline, a full-width "Talk to Our Team" pill, a hairline, two tidy link columns with smaller tracked headings, a lighter legal strip, and a bottom row with the copyright, the language flag and a "Back to top" pill | Phone stylesheet block; the back-to-top link is rendered on every build and shown on phones only |

**Measured after the revision.** No broken links, bilingual parity 100%, axe-core zero issues on the twelve tested templates, no horizontal overflow.

---

## 38. Revision 3.0 — platform audit, working forms, finder, FAQ, credentials, automation (15 November 2026)

A full audit of the production build (findings, measurements and next steps in `docs/audit-2026-11.md`) followed by the fixes and features below. Day-to-day operation is described in `docs/operations-playbook.md`.

| Area | What changed |
| --- | --- |
| Forms | Provider-agnostic pipeline: Netlify Forms (default, no keys), Formspree or HubSpot via `site.config.json` → `forms.provider`. Contact, deck review (file upload to 10 MB), newsletter and credentials forms are live; hidden context fields carry page, referrer, UTM values, language and `topic`; thank-you pages at `/en/contact/thank-you/` and `/id/kontak/terima-kasih/` (noindex); service-page CTAs pass `?topic=<service>` which pre-selects the situation |
| Service finder | `content/pages/finder.json`; `components/finder.njk`; shown on the Strategic Storytelling page and the Contact page; linked from the home services head |
| FAQ | `content/pages/faq.json` with `general` (Contact) and `storytelling` (practice page) sets; accordion plus FAQPage JSON-LD |
| Credentials | `scripts/credentials-pdf.mjs` renders eight A4 pages per language from the content files into `src/root/downloads/`; About page offers the PDF behind an email form; footer links to it |
| AI and automation | `netlify/functions/deck-diagnostic.mjs` (visitor-facing, flag `ai.deckDiagnostic`) and `netlify/functions/submission-created.mjs` (lead triage on every submission); both use the Anthropic SDK with `claude-opus-5-5`, structured JSON output and server-side fallbacks; all delivery targets are environment-variable gated |
| Analytics | Plausible support (`analytics.plausibleDomain`) next to GA4; events mirrored to both; UTM capture into forms |
| Performance | Build-time minification (`scripts/postbuild.mjs`, esbuild); 600 px hero-slide variants with `srcset`; hero background preload on the home page; unused video and Inter Tight fonts removed |
| Security and reliability | CSP without `'unsafe-inline'` for scripts (site config moved to a `data-site` attribute); `/.well-known/security.txt`; `favicon.ico`; `site.webmanifest`; forced root language redirects (`302!`); build stamp (`/version.txt`, build meta); GitHub Actions CI (`npm test` with html-validate) keeping the build as an artifact |
| Accessibility | Insights heading order fixed; `[hidden]` always wins over component display rules; tab labels darkened to pass contrast at small sizes |

**Measured after the revision.** 59 pages valid HTML; no broken links; bilingual parity 100%; axe-core zero issues on thirteen templates; no overflow at 320–1920 px; Lighthouse accessibility, best-practices and SEO at 97–100.

---

## 39. Magic Layers — local layer-separation tool (16 November 2026)

A desktop tool for the Strategic Storytelling practice, kept in `tools/magic-layers/` and separate from the website (it is not built or deployed with the site; pushes that touch only `tools/` or `docs/` skip the Netlify build). It converts flattened slides into editable layers, with Canva's Magic Layers as the reference. User instructions are in `tools/magic-layers/README.md`.

| Area | How it is built |
| --- | --- |
| Shape | A dependency-free Node server (`server.mjs`) serves the app on `127.0.0.1:4517` only; all processing happens in the browser, so files never leave the computer. Launchers for Windows, macOS and Linux |
| Input | Images; PDF (pdf.js 6, every page, the file's own text and type sizes); PowerPoint files whose slides are pictures (JSZip); saved `.mlayers` projects |
| Text | Tesseract OCR (English and Indonesian bundled) in three passes; per-word ink masks; typeface, weight, size and tracking chosen by drawing candidates at real size and comparing pixels and ink density; paragraphs, colour runs, sibling labels harmonised; unsure short readings stay in their picture |
| Objects | A Web Worker (`app/js/analyze-worker.js`) removes text, models the background (solid, gradient, complex, photo), and segments the rest into rectangles with corner radii, ellipses, lines, frames and cut-out pictures; charts are decomposed into bars and gridlines; the background is repaired behind everything lifted |
| Editor | Select, move with snapping, resize, in-place text editing, add text and shapes, Lift tool for anything missed, layer list, undo/redo, compare with original, one-click brand fonts (`app/brand.json`) |
| Output | Editable PowerPoint (PptxGenJS: live text boxes, native shapes, pictures), layered PSD (ag-psd), SVG, PNG, project file |
| Optional AI | `ai-assist.mjs`: with an Anthropic API key in `.env`, Claude corrects misreadings, recovers missed text and names layers. Off by default; only then is a slide image sent out |
| Checks | `npm test` in the tool folder: server checks, and with Playwright a full run over the sample slide, a picture deck and an eight-page PDF, verifying every export |

**Verified.** 38 automated checks pass on Linux with Chromium. Exported PowerPoint files were opened with python-pptx and rendered with LibreOffice against the originals. The Windows and macOS launchers and the live AI assist call could not be exercised in the build environment.

---

## 40. Deck Auditor — pre-delivery checks and version compare (16 November 2026)

A second tool in the same local app as Magic Layers (`tools/magic-layers/`, tab "Deck Auditor", page `app/auditor.html`). It reads a finished PowerPoint or PDF and checks it against the three promises of the storytelling practice, and compares two versions of a deck. User instructions are in the tool's README.

| Area | How it is built |
| --- | --- |
| Readers | `app/js/audit/pptx.js` parses the file in the browser (JSZip + XML): slide order, placeholder roles and inherited positions, text runs with resolved typeface, size (including PowerPoint's shrink-to-fit scale) and colour, tables, chart data caches, pictures with pixel size and crop. `pdfdeck.js` builds the same model from pdf.js text with inferred titles |
| Numbers that match | `numbers.js`: every figure with its unit, currency, period and the words that describe it (English and Indonesian number formats); figures describing the same metric and period are grouped and compared; table total rows and columns, shares and pie charts, growth rates against their own figures, headline figures against the exhibit, missing source lines |
| Consulting structure | `checks.js`: each title classified as action title, label or standard page, by slide language; missing, duplicate and long titles; executive summary and decision page; density; language mix |
| Executive-grade design | Draft markers, stray typefaces (or anything but the house fonts on request), title size and position drift, stretched and low-resolution pictures, small type, content off the slide, margin breaks, empty placeholders, page numbers |
| Version compare | `compare.js`: slides paired by a global alignment on text similarity (added, removed and moved pages), line and word differences, changed figures, replaced pictures and moved objects; change log as text |
| Output | Findings by pillar and priority with "set aside"; slide view with the area outlined; storyline table; figures ledger; HTML report that prints to PDF, CSV of findings, change log |
| Optional AI | `ai-storyline.mjs` (`/api/storyline`): with an API key, a partner-style review of the argument from titles and slide text. Off by default |

**Verified.** `npm test` in the tool folder now runs 65 checks. The sample deck carries thirteen planted flaws; the audit reports exactly those thirteen, and the same result on the deck re-saved by LibreOffice. Not exercised: decks authored in PowerPoint itself beyond the python-pptx and LibreOffice files available in the build environment, and the live AI review.

---

## 41. Chart Builder — native PowerPoint charts from spreadsheet data (17 November 2026)

A third tool in the local app (`tools/magic-layers/`, tab "Chart Builder", page `app/charts.html`). It turns a range pasted from Excel, an `.xlsx` workbook or a CSV file into native, editable PowerPoint charts in the house style. User instructions are in the tool's README.

| Area | How it is built |
| --- | --- |
| Data in | `app/js/charts/data.js`: delimited text (tab, comma, semicolon) and a small `.xlsx` reader (JSZip + XML: cached cell values, percent and date formats, sheet picker); English and Indonesian number formats via the Auditor's parser; an editable grid with paste, add row and column, swap |
| Chart types | Columns, bars, stacked, 100% stacked, line, pie and doughnut, bridge. Highlight one point or series in gold, order by size, number format and unit, growth note (change or CAGR) |
| Preview | `render.js` draws the chart as SVG in the house palette; the same colour and scale rules feed the export. PNG and SVG export come from this renderer |
| PowerPoint | `pptx.js`: PptxGenJS native charts with embedded workbooks (Edit Data works), action title, unit line, growth note and source line on a 16:9 slide. The chart XML is patched afterwards for what the library cannot express: the invisible base of a bridge, per-series label formats, stack totals carried by a hidden series capped by the axis, last-point labels on multi-line charts |
| Checks | Warnings under the preview: a figure in the title that is not in the data, shares short of 100%, a bridge that does not add up to its stated total, missing title or source |
| Storage | The chart set is kept in the browser's local storage and can be saved to a `.mcharts` file |

Building it also tightened the Deck Auditor: series and row names alone ("Consumer", "Total") no longer pair figures across unrelated charts and tables, and the action-title share is computed on judged titles only.

**Verified.** `npm test` in the tool folder now runs 79 checks: a workbook is read, five chart types are exported, the chart parts are inspected, and the exported deck passes the Deck Auditor with its chart data read. Exports were rendered with LibreOffice and compared with the preview. Not exercised: opening the exported charts in PowerPoint itself, including Edit Data.

---

## 42. Source Check — the deck reconciled against its model (17 November 2026)

An extension of the Deck Auditor (`tools/magic-layers/app/js/audit/sources.js`, tab "Sources"). It checks every figure in a deck against a source of truth: the client's Excel model or a CSV export, or a second document (PDF, Word, PowerPoint).

| Area | How it is built |
| --- | --- |
| Sources | Workbooks through the Chart Builder's `.xlsx` reader, now also returning the stored number behind each cell and its address; every numeric cell is labelled by the text to its left and the headers above it (rows of years count as headers). CSV the same way. PDF and PowerPoint through the Auditor's readers; Word through a small `document.xml` reader (paragraphs and tables) |
| Matching | A deck figure matches a source number when the source, rounded to the deck's precision, equals it; amounts are tried across scales (thousands to trillions), percentages against both 0.14 and 14. Labels and periods must agree for "confirmed" |
| Statuses | Confirmed; differs (same metric and period, another value); derived (growth along a row, share of the total row); value found (number present, labels unmatched); not found |
| Output | A Sources view with filters and cell references; "differs" as high-priority findings; a "not traced" finding; a section in the audit report |

**Verified.** `npm test` runs 86 checks. On the sample deck and model: 24 figures, 16 confirmed, 2 different (with the cell reference), 2 derived, 4 not found, as planted; a Word press release as source gives 7 confirmed and 3 different. Not exercised: a real client model. Models with terse or coded row labels will confirm less.

---

## 43. One-click fixes — a corrected copy from the audit (17 November 2026)

The Deck Auditor can now repair the findings whose remedy is mechanical (`tools/magic-layers/app/js/audit/fix.js`, button "Fix…"). It writes a corrected copy of the PowerPoint file; the original is never changed.

| Finding | Fix written into the slide XML |
| --- | --- |
| Stray typefaces | `a:latin` typefaces in the stray set are replaced by the deck's body typeface (title typeface in titles), or the house fonts when the deck is marked as a Metanoia deck |
| Title in another size | Explicit `sz` on the title's runs is set to the dominant title size; titles shrunk by PowerPoint's autofit are left alone |
| Title out of place | The title's `a:off` is set to the most common title position |
| Stretched pictures | `a:srcRect` is set so the picture is cropped to its frame's proportions instead of being scaled unevenly |
| Empty placeholders | The shape is removed |

Only the slide parts that change are re-serialised; masters, media, charts and notes are carried over untouched. After saving, the app audits the corrected copy and keeps the original as the "previous version", so the Compare tab shows what moved. Findings that need a decision (wording, figures, sources, draft markers, low-resolution pictures) are not touched.

The sample deck now carries fifteen planted flaws (an empty placeholder and a title out of place were added).

**Verified.** `npm test` runs 92 checks: the five mechanical findings are offered, the corrected file contains the described changes, its audit shows exactly the ten remaining findings. The same flow was run on the deck re-saved by LibreOffice; both corrected files open in python-pptx and convert in LibreOffice. Not exercised: opening a corrected file in PowerPoint itself.

---

## 44. Host-independent build: Cloudflare Pages and Web3Forms (23 November 2026)

Netlify's free plan pauses production deploys, and in the end the site itself, when its monthly credits run out. The site can now be served from Cloudflare Pages' free plan from the same repository, with Netlify left working as a fallback during the move. Steps for the owner are in `docs/operations-playbook.md`, section 7.

| Area | What changed |
| --- | --- |
| Forms | New provider `web3forms` (`components/form-attrs.njk`, `form-hidden.njk`, `main.js`): JSON post to `api.web3forms.com/submit` with the access key, the form's name in the subject, a `botcheck` honeypot, and success read from the response. The key comes from `WEB3FORMS_KEY` or `forms.web3forms.accessKey` |
| Host detection | `src/_data/site.js`: on Cloudflare Pages (`CF_PAGES`) the configured `netlify` provider becomes `web3forms`; with no key it becomes `none` (email link) and the build warns |
| Redirects | `scripts/postbuild.mjs` removes the Netlify-only rules (forced status, language condition) from `_redirects` on Cloudflare; the root page's own script redirects by browser language; the plain 301 rules are kept |
| Headers | `_headers`: `api.web3forms.com` added to `connect-src` and `form-action` (and `formspree.io` to `form-action`, which was missing) |
| Build | `.node-version` (22) for hosts that read it; the build stamp also reads `CF_PAGES_COMMIT_SHA` |
| Fix | The service finder's `data-finder` attribute now uses double quotes; it had been failing HTML validation |

**Verified.** `npm test` passes on the default build (62 pages, links, parity, HTML validity). A build with `CF_PAGES=1` and a test key was submitted in a browser against a stubbed Web3Forms API: contact (both languages), deck review and newsletter show the success state, a refused submission shows the error. Not exercised: a real Cloudflare Pages build and a real Web3Forms delivery, neither of which is reachable from the build environment.

## 45. Deck Audit: client report and offer page (24 November 2026)

The Deck Auditor produced a working list for the person doing the review. This adds the document that is handed to a client, and a page on the site that sells the review as a fixed-fee offer.

| Area | What changed |
| --- | --- |
| Client report (tool, v1.5.0) | `app/js/audit/report.js`: `clientReportHtml` and `ACTIONS` (one "what to do" sentence per finding type). Cover, the reviewer's view, the points to fix before the deck goes out, the page to rebuild first, every open finding by pillar with what to do and the reviewer's note, the source reconciliation, the storyline, changes since the previous version, and a closing section on how the review was done and what it does not cover. One HTML file, printed to PDF on A4 |
| Reviewer input (tool) | `app/js/audit/ui.js`: a note field in each opened finding; **Report → Client report…** asks who it is for, the overall view and the page to rebuild first. Notes and details are kept per file name in the browser's storage; findings set aside are left out of the report |
| Sample report | `src/root/downloads/deck-audit-sample-en.pdf`, produced by the tool from its sample deck (an invented company with planted errors) and marked as a sample on the cover and in the page copy |
| Offer page | `src/pages/deck-audit.njk`, content in `content/pages/deckAudit.json`, FAQ set `deckAudit` in `content/pages/faq.json`. Routes `/en/strategic-storytelling/deck-audit/` and `/id/storytelling-strategis/audit-dek/`. Sections: hero, what is checked (the tool's three pillars), the sample report, how it runs and the terms, what a Deck Audit is not, questions, request form (`formKey` `deckAudit`, works with every form provider; an email button when forms are off) |
| Price | `site.config.json` → `offers.deckAudit.price` (`en`, `id`). Empty by default: the page then says the fee is fixed and confirmed in writing before work starts |
| Links in | Footer, the storytelling hub's hero (a text link under the buttons) and the free deck-review section on the contact page |

**Decisions.** The page states what the review is not (not an audit of the accounts, assurance or legal advice), in line with the footer statement that the firm does not practise audit. The free three-observation review stays as the entry offer and the two are cross-linked. The written report is in English only for now; the page and the questions say so.

**To confirm by the owner.** The terms on the page (three working days, a 45-minute readout, one deck per audit) come from the business plan's working assumptions; edit `terms` and the questions in the content files if they change. The confidentiality answer says the software runs on the firm's own computers and the deck is not uploaded to an outside AI service, which holds as long as the tool's optional AI assist stays off for client files.

**Verified.** Tool self-test: 97 checks, including the client report's contents, escaping of the reviewer's text, set-aside findings left out, notes kept between sessions and the saved file. Site: `npm test` passes (66 pages, links, bilingual parity, HTML validity); the page was checked at 1440, 900 and 390 px in both languages; the form was submitted in a browser on a Cloudflare-style build against a stubbed Web3Forms API and showed the success state in both languages. Not exercised: a real submission on the live site.

## 46. Indonesian client report and a wider rule test (24 November 2026)

The Deck Audit is sold to Indonesian boards and finance teams, and its report existed in English only.

| Area | What changed |
| --- | --- |
| Indonesian report (tool, v1.6.0) | `app/js/audit/id.js` restates every finding type in Indonesian from its code, slide list and quoted figures, with an Indonesian "what to do" line for each. `clientReportHtml` takes its words from a per-language table (`REPORT.en`, `REPORT.id`); the form has a **Report language** choice. Wording the module does not recognise falls back to English, so a report is never left with a gap |
| Rule coverage | `test/messy-deck.mjs` builds a deliberately bad deck in the auditor's own model. It exercises fourteen rules the sample deck did not reach (titles missing, repeated or too long, dense pages, no summary, no decision page, total columns, chart totals, shares in a table, rounding, page numbers, small type, content past the edge, margins) |
| Title judgement | A title with an irregular verb ("held", "stood", "sold", "kept" and others) was read as a label. The verb list now covers them; found by the bad-deck test |
| Site | The offer page serves the sample in the visitor's language (`deck-audit-sample-id.pdf` added, with its own preview image); the terms and the language question now say the report is written in Indonesian or English |

**Verified.** Tool self-test: 103 checks. Both sample reports were regenerated from the tool and the Indonesian one was read through in full. Site `npm test` passes.

**Still open.** The auditor has not yet been run on real client or published decks; that needs files from the owner.


## 47. Free deck check in the browser (24 November 2026)

A lead tool for the Deck Audit: a visitor drops a PowerPoint or PDF and sees the counts by pillar and the three findings to look at first; the rest of the list is the paid audit. The deck is read in the visitor's own browser and is never uploaded.

| Area | What changed |
| --- | --- |
| Page | `src/pages/deck-check.njk`, content `content/pages/deckCheck.json`. Routes `/en/strategic-storytelling/deck-check/` and `/id/storytelling-strategis/cek-dek/`. Drop area, result (headline, three pillar tiles, three findings with what to do, the count of the rest, a link to the Deck Audit and its sample report), and what the check can and cannot see |
| Engine | `src/assets/deck-check/check.js` imports the Deck Auditor's own modules, copied at build from `tools/magic-layers/app/js/audit/` to `/assets/deck-check/audit/`, so the site and the desktop tool always apply the same rules. JSZip and pdf.js come from `node_modules` and are served at `/vendor/…`. A PDF is read as text only (`readPdf(..., { render: false })`); pdf.js is loaded only when a PDF is dropped |
| Indonesian | On the Indonesian page the findings and actions are restated by the tool's `id.js` |
| Switch | `site.config.json` → `tools.deckCheck`: `preview` (built, but `noindex`, out of the sitemap and not linked from anywhere), `live` (linked from the Deck Audit page and the footer, indexed) or `off` (not built). `DECK_CHECK` in the environment overrides it for a build |
| Headers | `_headers`: `blob:` added to `img-src`, so pictures inside the visitor's file can be measured locally for the stretched and low-resolution checks |
| Test | `npm run test:deck-check` drives the built page in a browser under the site's own Content-Security-Policy: a PowerPoint, the sample button on the Indonesian page at phone width, a PDF, three kinds of unreadable file, and a check that no request leaves the browser once a file is chosen. It needs Playwright and is skipped without it |

**Decision.** It ships as `preview`. The rules have only been proven on generated decks; a prospect who sees a wrong finding on their own deck would think less of the firm, not more. In preview the owner can try real decks at the page's address without sending the files to anyone. Switch to `live` once the findings on real decks look right.

**Verified.** `npm test` passes; `npm run test:deck-check` passes (7 checks); the page was viewed at 1440 and 390 px in both languages; the three modes were each built and checked for the page, its `noindex` tag, the sitemap entry and the inbound links. Not exercised: the page on the live host.

## 48. Proposal and engagement-letter kit (24 November 2026)

A fourth tab in the desktop tool suite (v1.7.0), so an enquiry becomes a signed, fixed-fee engagement in one sitting. It is a local tool, not part of the website: client names and fees stay on the firm's computer.

| Area | What changed |
| --- | --- |
| Offers | `app/js/proposals/offers.js`: Deck Audit, board and executive deck, earnings-call retainer, corporate template system, annual and sustainability report, custom. Scope, steps, client inputs, assumptions and exclusions follow the wording of the matching service pages, in English and Indonesian. Fees are never pre-filled; the business plan's working price appears only as a hint |
| Terms | `app/js/proposals/terms.js`: fourteen standard clauses. Conflicts, confidentiality, disclosure sign-off, no success fee and "we do not practise law, tax or audit" repeat the site's published policy. Liability, tax, language and governing law are flagged for counsel |
| Document | `doc.js` builds the proposal as blocks per language; a bilingual letter pairs them (Indonesian left, English right, Indonesian prevailing). Fee table with optional VAT, amount in words in both languages, payment schedule or monthly invoicing, signature blocks with room for *meterai* |
| Output | Print / PDF from the live preview; Word (`docx.js`, Office Open XML written directly, with footer, page numbers and the bilingual two-column layout) for counsel and clients who mark up |
| Safeguards | Word and print are blocked until the client, the fee and the firm's signatory are in and the schedule adds up to 100%. Warnings for a missing legal entity name, a missing client signatory, an English-only letter to an Indonesian party, and untranslated text. Until counsel review is ticked in Settings, the cover and footer say the document is a draft |

**Verified.** Tool self-test: 116 checks (13 new: amounts in words, bilingual completeness and parity for every offer, problems, draft marking, escaping, retainer totals with VAT, Word parts and well-formed XML, and a browser run that fills a proposal, saves the Word file and parses every part). The Word files were opened with python-docx and converted with LibreOffice; not opened in Microsoft Word itself.

**For the owner.** Counsel review of the terms; the firm's legal entity name; whether the firm is registered to charge VAT.

## 49. Deck Audit every results season (24 November 2026)

A recurring version of the Deck Audit for investor relations teams that build their own results decks: each quarter's deck audited before release and compared with last quarter's.

| Area | What changed |
| --- | --- |
| Rule (tool v1.8.0) | `app/js/audit/quarter.js`: figures for periods that both decks report are matched; a value that changed is a finding (code `restated`, to fix) unless the slide says it was restated, revised or reclassified. Opened from **Compare → Last quarter's deck**; a previous version of the same deck is still compared as before, without this rule |
| Reader | `numbers.js`: in a sentence that names two or more periods, each figure takes the period written next to it, and a comparative with no words of its own takes the metric of the figure before it. Sentences with one period are read as before. This also sharpens the within-deck mismatch rule and reaches the website's deck check at the next deploy |
| Client report | With last quarter's deck loaded: a **Since last quarter** section (automatic findings last quarter against this quarter, and the restated figures), the change section retitled, and an optional results period on the cover. English and Indonesian |
| Proposal kit | New offer "Deck Audit every results season": four results decks a year, annual fee in four instalments before each season |
| Site | Deck Audit page: an "Every results season" section with its own fee line (`offers.deckAuditQuarterly.price`, empty by default), a "What you need" choice on the request form that the section's button pre-selects (`?topic=deck-audit-quarterly`), and a question in the FAQ |

**Verified.** Tool self-test: 120 checks (new: period-by-figure reading, a silent restatement found while unchanged and disclosed figures are not, Indonesian wording, and the app flow with the sample decks). Site `npm test` and `npm run test:deck-check` pass; the section and the pre-selected form were checked in a browser in both languages at desktop and phone width.

**For the owner.** The fee for the quarterly audit; whether to publish a turnaround per review (the page and proposal say it is agreed with the results calendar).

## 50. Benchmark of published decks (24 November 2026)

The tool to produce the flagship insight: a set of published decks (for example the year's public-expose decks) audited one by one and counted together. It is the fifth tab of the desktop tool suite (v1.9.0). No study has been run yet: it needs the decks, collected by the owner.

| Area | What changed |
| --- | --- |
| Figures | `app/js/audit/benchmark.js`: one row of numbers per deck (slides, figures, words per slide, share of titles stating a conclusion, findings by severity, which kinds of finding occurred). Nineteen measures group the finding codes for "share of decks with …"; checks that need PowerPoint, or eight slides or more, are counted only against decks they apply to |
| Privacy | Decks are read and dropped; only their figures are kept, in the browser. The report and the figures CSV carry codes (D01…) in an order unrelated to file names; a separate key CSV links codes to files for the firm |
| Report | A4 HTML in English or Indonesian: headline figures, a bar list per pillar (single hue #A07C00, which passes the 3:1 contrast check; value and "n of N" beside each bar, so the list is its own table), the spread of action titles, the sample's profile, and the method and limits. "How the decks were chosen" is required and printed; the owner's reading is optional and printed as written |
| Network | A personal cloud environment "Metanoia-Advisory" was created for this repository (IDX and the live site allowed; dependency install saved as its setup script). Downloading decks from IDX from the build environment was then refused by the session's safety checks, so the decks are collected by hand |

**Verified.** Tool self-test: 124 checks (new: every finding code is counted, applicability, stable shuffled codes, no names in the report or the figures in either language, and the screen with three files including an unreadable one).

**Next.** The owner collects the decks and writes down how they were chosen; the study is run in the tool; the report becomes an insight article and a PDF on the site, with the figures as published.

## 51. Measurement, the AI diagnostic retired, and the free headline check (28 November 2026)

| Area | What changed |
| --- | --- |
| Analytics | Cloudflare Web Analytics: `analytics.cloudflareToken` in `site.config.json` loads its beacon (cookieless, no consent needed, like Plausible). `_headers` now allows `static.cloudflareinsights.com` (script) and `cloudflareinsights.com` (connect), so the beacon also works when the owner turns on automatic setup in the Cloudflare dashboard; before, the site's policy would have blocked it |
| Privacy policy | Adds the cookieless analytics paragraph and lists Cloudflare (hosting, analytics) and Web3Forms (form delivery) among processors, in both languages; updated date 28 November 2026. HubSpot is still listed although it is not configured; the owner decides whether to keep it |
| AI diagnostic | Removed: the contact-page section, its script, styles and strings, the `ai.deckDiagnostic` setting and `netlify/functions/deck-diagnostic.mjs`. It ran only on Netlify. The Netlify lead-triage function is kept but documented as inactive on Cloudflare |
| Headline check | `src/pages/headline-check.njk`, `content/pages/headlineCheck.json`, `src/assets/headline-check/check.js`. Routes `/en/strategic-storytelling/headline-check/` and `/id/storytelling-strategis/cek-judul/`. The visitor pastes slide titles; each is marked as a conclusion, a topic, a standard page or the cover, with repeats and over-long titles flagged; the conclusions are shown in order as what a skimming reader takes away; a summary and a decision page are checked on lists of eight or more; three illustrative before-and-after examples; a link to the Deck Audit. Nothing leaves the browser. Switch: `tools.headlineCheck` (`live`) |
| Shared rule | `tools/magic-layers/app/js/audit/titles.js` (copied into the site at build) reviews a list of titles with the Deck Auditor's `classifyTitle`. Each line is judged in its own language when its words show one, otherwise in the list's language; an Indonesian reading is accepted for a silent line only on an unmistakable verb |
| Rule fix | `classifyTitle` no longer counts a period, a year or a date ("9M 2025", "FY26", "30 September 2025") as a finding, so "Solid financial performance in 9M 2025" is a topic, not a conclusion. This applies to the Deck Auditor too |

**Verified.** 71 realistic titles from board, results and public-expose decks (41 English, 30 Indonesian) are read as a reviewer would, singly and as pasted lists in either language or mixed; this list is now part of the tool's self-test (127 checks). `npm test` passes (68 pages); `npm run test:deck-check` adds three headline-check checks under the site's own security policy, including that nothing is requested once titles are pasted. Checked at 1440 and 390 px in both languages. Not exercised on the live host until the deploy.

**For the owner.** A booking link for `calendarUrl`; turning on Cloudflare Web Analytics; the `hello@` email routing.

## 52. Online brief and proposal acceptance (28 November 2026)

From enquiry to signed engagement without email back and forth. Both pages send through the existing form provider (Web3Forms on Cloudflare), at no cost.

| Area | What changed |
| --- | --- |
| Brief | `src/pages/brief.njk`, `content/pages/brief.json`: `/en/contact/brief/`, `/id/kontak/brief/`, linked from the contact page. About you (with "registered in Indonesia"), what you need (offer, deck, audience, the decision it must support, key message, sources, deadline, language), confidentiality (a box for information not yet public, which shows a note asking for no such figures and promising a conflict check and NDA first), notes |
| Brief code | `tools/magic-layers/app/js/proposals/brief.js`, copied into the site as `/assets/brief/brief-code.js`. The page script keeps a hidden `brief_code` field current: `MAB1-` + the answers as UTF-8 JSON in base64url + a full stop that ends it. Decoding ignores the line breaks and quote marks email clients add, stops at the full stop, and refuses a cut or edited code. It is an encoding, not encryption; it carries only what the client typed |
| Proposals (tool v1.10.0) | **Import brief** reads the code and starts a proposal: offer, client and contact, subject, language mode, Indonesian-party flag and a situation drafted from the answers in the brief's language. A brief marked as involving non-public information adds a warning to run the conflict check and send the NDA |
| Acceptance | `src/pages/accept.njk`, `content/pages/accept.json`: `/en/contact/accept/`, `/id/kontak/terima-proposal/`, `noindex` and out of the sitemap. Reference (filled from `?ref=`), who accepts and their title, optional invoicing details (address, NPWP, invoice email, PO), and declarations of authority and acceptance. The reference is added to the email subject |
| Proposal letter | The acceptance section names the acceptance page with the reference, in the letter's language, only once "terms reviewed by counsel" is ticked (Settings → Website for online acceptance) |
| Cookie banner | Now says visits are counted without cookies, and that consent covers more detailed analytics and LinkedIn, in both languages |

**Verified.** Tool self-test: 131 checks (brief code round trip through an email's wrapping, refusals, the proposal it starts, the acceptance line gated on counsel review, Import brief in the app). Site `npm test` passes (72 pages); `npm run test:deck-check` adds three checks (the code matches the answers and the note shows; the reference comes from the link and the page is `noindex`; no errors). Both forms were submitted on a Cloudflare-style build against a stubbed Web3Forms: the brief arrives with its code, the acceptance with the reference in its subject.

**For the owner.** Counsel to confirm that acceptance by this form is acceptance under the terms before the first proposal goes out with the link; the link stays out of proposals until "terms reviewed by counsel" is ticked.

## 53. Secure deck upload, built and switched off (28 November 2026)

Web3Forms on the free plan does not take attachments, so clients sent links. Decks can now be attached on the Deck Audit form and the contact page's deck-review form, stored privately in Cloudflare R2.

| Area | What changed |
| --- | --- |
| Function | `functions/api/upload.js` (Cloudflare Pages Function, `POST /api/upload`). Same-origin requests only; size limit (`UPLOAD_MAX_MB`, default 60); file type read from the bytes (PDF signature, or a zip whose directory names `ppt/presentation.xml`), so a renamed spreadsheet is refused; optional Turnstile verification (`TURNSTILE_SECRET`); stored as `decks/<date>/UP-<date>-<random>-<name>` with the original name, form and time as metadata. No download or listing route. Answers 503 until the `DECKS` binding exists |
| Form | `components/deck-upload.njk`: an optional file field with the limit, the retention promise and, when configured, a Turnstile widget. `main.js` uploads the file first, then sends the form with the reference in `deck_upload`; the file and the Turnstile token are kept out of the email. Errors (type, size, verification, not configured, failed) are shown in the field in the page's language and the form is not sent |
| Switch | `site.config.json` → `uploads` (`enabled` false, `maxMb` 60, `retentionDays` 30, `turnstileSiteKey`); `UPLOADS=1` in the build environment also enables it. Off on Netlify (which keeps its own file field) and when forms are off |
| Privacy | `legal.json` → `privacy.uploads`, shown on the privacy page only while uploads are on, with the retention period from the setting |
| Headers | `_headers`: `challenges.cloudflare.com` allowed as a script source and frame source for Turnstile |
| Tests | `scripts/check-upload.mjs` (part of `npm test`): type from bytes, storage name and metadata, and the five refusals |

**Verified.** The function in Node against an in-memory bucket (`npm test`), and in Cloudflare's own runtime with Wrangler 3 (`wrangler pages dev` with a local R2 binding): a PDF and a deck stored, another origin and GET refused. In a browser against that runtime: a deck attached on the Deck Audit form was stored and its reference arrived in the (stubbed) Web3Forms payload without the file or the Turnstile token; a spreadsheet was refused in the browser and a fake `.pptx` by the function, with the message in Indonesian on the Indonesian page. Not exercised: Turnstile with real keys, and the live Cloudflare account (R2 bucket, binding, lifecycle rule), which the owner sets up.

## 54. Three method notes and the content editor (28 November 2026)

| Area | What changed |
| --- | --- |
| Notes (drafts) | `content/insights/note-titles-board-can-skim.json`, `note-five-checks-before-a-figure-reaches-the-board.json`, `note-when-last-quarters-figure-changes.json`: method notes in English and Indonesian drawn from what the Deck Audit checks (action titles; consistency, arithmetic, title against exhibit, source lines, reconciliation; restated comparatives). No statistics or client claims; examples are marked illustrative. Each links to the free headline check or the Deck Audit. All `draft: true` until the owner publishes them |
| Content editor | `/admin/`: Sveltia CMS 0.265.1 (the latest release at least two weeks old), installed as a dev dependency and copied from `node_modules` at build, so no CDN script runs. `src/root/admin/config.yml` defines the Insights collection with every field the files use, the build's length limits (155, 400) and the address pattern; output omits empty optional fields and keeps two-space JSON. Sign-in with a GitHub fine-grained token (no OAuth server); saves are commits to `main` with "(via the content editor)" in the message |
| Headers and robots | `_headers`: `/admin/*` detaches the site policy and sets its own (scripts from the site only; GitHub's API and status page, the font and update CDNs; blob workers), plus `X-Robots-Tag: noindex`. `robots.txt` disallows `/admin/` |
| Fixes | The article template no longer prints an empty Sources heading; `authors` is no longer required on insights (the editor leaves out an empty list; the templates already fall back to the firm) |

**Verified.** The editor was run in a browser against a stand-in for the GitHub API serving this repository's files: sign-in by token, all six insights listed, an article opened, edited and saved (one commit; the file differs only in the edited title and a trailing line break), and a new insight created by Duplicate (the new file carries every field, with Draft on). The site built with the editor's saved file published, and rendered it. Not exercised: GitHub itself (no token here) and the new-entry form typed from scratch.

## 55. Disclosure calendar, in preview (28 November 2026)

A free planning tool for corporate secretaries and investor relations: the financial year-end and a planned AGM date give the year's reporting and GMS deadlines, in order, with the rule behind each and an `.ics` file for a calendar. It runs in the browser; nothing is sent.

| Area | What changed |
| --- | --- |
| Rules and dates | `src/assets/disclosure-calendar/calendar.js`: twelve rules (annual statements, annual and sustainability reports, mid-year and quarterly statements by review level, latest annual GMS, the GMS notice chain from the meeting date, the public expose), each with its citation and a status. Months are counted to the end of the month; the notice chain counts calendar or working days back from the meeting, excluding both ends where the rule says so. Working days skip weekends only; deadlines on a weekend are flagged, not moved |
| Page | `src/pages/disclosure-calendar.njk`, `content/pages/disclosureCalendar.json`, `src/assets/disclosure-calendar/page.js`. Routes `/en/strategic-storytelling/disclosure-calendar/`, `/id/storytelling-strategis/kalender-keterbukaan/`. A banner states how many rules are still to be checked |
| Switch | `tools.disclosureCalendar`: `preview` (built, noindex, unlinked). It goes live only when every rule is `checked` |
| Network | OJK, peraturan.go.id and the BPK legal database were added to the repository's cloud environment, but all three refuse automated downloads (OJK's firewall, a connection reset, a bot check). They were not worked around. Every rule is therefore `to-check`; `docs/disclosure-calendar-sources.md` lists what to verify, article by article |
| Tests | `scripts/check-calendar.mjs` (in `npm test`): December and March year-ends, review levels, the notice chain, flags for a late meeting and weekend deadlines, and the calendar file (12 events, CRLF, lines folded within 75 bytes). `npm run test:deck-check` runs the page in Indonesian at phone width |


## 56. Benchmark figures on the website (29 November 2026)

The path from the Benchmark tool to the flagship article, built before the study so that publishing it is export, upload, publish. No study figures are on the site: the decks have not been collected yet.

| Area | What changed |
| --- | --- |
| Export | Benchmark tool 1.11.0, **Website figures**: `websiteFigures()` in `tools/magic-layers/app/js/audit/benchmark.js` writes counts, shares, medians, the distribution of action titles and each measure's label in both languages. No file names, codes or slide text |
| Loader | `lib/benchmarks.js`, `src/_data/benchmarks.js`: reads `content/benchmarks/*.json` and accepts only the exact shape the tool writes (known keys, known measures, whole numbers, shares 0–100, plain-text labels, buckets that add up). Anything else stops the build, because the repository is public |
| Article | `benchmark` field on an insight (CMS: "Benchmark figures (flagship only)"); `src/_includes/components/benchmark-figures.njk` after the article body: four headline tiles, each pillar's measures as bars sorted by share, the distribution, the median deck, and a method note. With fewer than 20 decks the note says how many points one deck moves a percentage. Bars in #A07C00 (3:1 on white) |
| Checks | `src/_data/insights.js` refuses a `benchmark` that names no file. `scripts/check-benchmark.mjs` (in `npm test`): the tool's export is accepted; extra keys, text in counts, markup, unknown measures, impossible counts and other formats are refused; a fresh export from the tool's own test decks passes and carries no file name |
| Still to match | The draft flagship (`flagship-investor-communication`) describes thirty decks, three raters and a 20-point rubric. The Benchmark tool counts automatic findings. Its method section must be rewritten to match how the study is actually done before it is published |

## 57. Client portal, built and switched off (29 November 2026)

A private page per template or retainer client with their template, chart library, guides and reports. It waits on the R2 decision and a first client; the steps to switch it on are in `docs/operations-playbook.md` ("Client portal").

| Area | What changed |
| --- | --- |
| Function | `functions/api/portal/[[path]].js`: `GET /api/portal/me`, `/files?client=`, `/file?client=&path=`. Verifies the Cloudflare Access token (RS256 against the team's keys, audience, issuer, expiry), so requests that bypass Access (the pages.dev address, a forged header) get nothing. Who sees which client comes from `_portal/clients.json` in the bucket, never from the repository. Keys are refetched only when a token names a new one, at most every 30 seconds. Downloads are attachments, never cached, and logged with the address. Answers 503 until `PORTAL`, `ACCESS_TEAM_DOMAIN` and `ACCESS_AUD` exist |
| Page | `src/pages/portal.njk`, `content/pages/portal.json`, `src/assets/portal/portal.js`. Routes `/en/client-portal/`, `/id/portal-klien/`; noindex, not in the sitemap. States: not open yet, signed in with files by section, firm view with a client selector, signed in without a client folder, sign-in ended |
| Switch | `portal.enabled` in `site.config.json` (or `PORTAL=1`): adds the footer link and the privacy paragraph (`privacy.portal` in `content/pages/legal.json`) |
| Tests | `scripts/check-portal.mjs` (in `npm test`): real tokens signed in the test; expired, other audience, other issuer, wrong key, unsigned, tampered and garbage tokens refused; a client sees only its folder; no climbing out of it; the registry is never served; listings across pages; firm addresses see all; key rotation; made-up tokens do not cause repeated key fetches |

## 58. Contact promise, pipeline and carousels (29 November 2026)

| Area | What changed |
| --- | --- |
| Contact page | The booking card promised a confirmation "within five minutes, with our credentials attached". Without a booking link its button opens an email and nothing sends such a confirmation, so it now says the time is confirmed by email, in the visitor's language (`content/pages/contact.json`, `book.text`, `book.textM`, the fourth point) |
| Pipeline (local tools 1.12.0) | `tools/magic-layers/app/pipeline.html`, `app/js/pipeline/`: listed companies to approach, stage, next action, log, and each company's reporting windows from the disclosure calendar's rules with a date to approach by. Local only; CSV import and export, backup and restore, calendar of next actions. `app/js/pipeline/calendar.js` is a copy of `src/assets/disclosure-calendar/calendar.js`; `scripts/check-calendar.mjs` fails if they differ |
| Carousel (local tools 1.12.0) | `tools/magic-layers/app/carousel.html`, `app/js/carousel/`: a note (its JSON file or Markdown) drafted into 4:5 pages in the house typefaces, headlines checked with the Deck Auditor's title rule, exported as a PDF for a LinkedIn document post or as PNG pictures. The PDF writer embeds one JPEG per page |

## 59. Prospect note (29 November 2026)

Local tools 1.13.0: `tools/magic-layers/app/prospect.html`, `app/js/prospect/`. A one-page private note to a listed company about its public deck, from the Auditor's structural checks only (never the number checks), with the titles' storyline, up to three observations, the next reporting window from the Pipeline, the Deck Audit offer and a disclaimer. Exports: a page to print to PDF, a Word file, email text; each is logged on the company in the Pipeline. Nothing can be exported until the user ticks that each observation was checked against the deck. Real decks are still needed to see how often the structural checks are right (recommendation #1).

## 60. Four practical guides, as drafts (29 November 2026)

A new insight type, `guide` ("Guide" / "Panduan"), listed in its own section on the Insights page and selectable in the content editor. Four drafts for the founder's review, written for Indonesian search, in both languages, from the rules the firm's tools apply; every example is marked illustrative, there are no statistics, and no regulation is cited beyond a pointer to the Exchange's and OJK's current rules:

| File | Guide |
| --- | --- |
| `guide-public-expose-deck-checklist.json` | Daftar periksa dek public expose: twelve checks before presenting |
| `guide-slide-title-examples.json` | Contoh judul slide: twenty topic titles rewritten as conclusions |
| `guide-source-line.json` | Cara menulis baris sumber di slide data |
| `guide-one-page-executive-summary.json` | Ringkasan eksekutif satu halaman |

All four are `draft: true`: built in preview only, not on the public site until the founder unticks Draft in `/admin/`.

## 61. Search visibility (29 November 2026)

The site was in neither Google's nor Bing's index. Causes found and fixed in the site:

| Cause | Fix |
| --- | --- |
| The root page (`/`), the domain's own address, was `noindex` and only a language chooser (its inline redirect was also blocked by the site's own CSP) | `src/pages/index.njk` is now an indexable page in both languages: the firm's name, what it does, Jakarta, links into each language's practices and contact, canonical to itself, Organization and WebSite structured data. Returning visitors who chose a language before go to it (`/assets/js/root-lang.js`); first-time visitors and crawlers stay |
| Every page's `hreflang="x-default"` pointed to that noindex root | x-default is now the page's English version; for the home pages it is the root (`base.njk`, `sitemap.njk`). The root is in the sitemap |
| The bare domain and `*.pages.dev` served indexable duplicates | `_headers`: `X-Robots-Tag: noindex` on `https://metanoiaadvisors.com/*` and the pages.dev hosts (each page's canonical already named www). A 301 from the bare domain is a dashboard step |
| Structured data had no stable identity, no logo and only one name | `components/org-ld.njk`: one `@id` for the organisation on the root and home pages, `alternateName` "Metanoia Advisors" (`site.config.json` → `alternateNames`), logo, image, LinkedIn when set |
| No search engine had been told about the site | `site.config.json` → `searchConsole.google` / `.bing` print verification meta tags; `docs/operations-playbook.md` §4a lists the dashboard steps (Search Console, Bing Webmaster Tools, Crawler Hints, the apex redirect, profiles) |

## 62. First real decks; invoices (5 December 2026)

Local tools 1.14.0.

| Area | What changed |
| --- | --- |
| Deck Auditor, from real decks | Four results presentations of a listed bank (read as PDFs) were run through the Auditor. Every "figure shown with two values" finding (5) and every repeated-title finding was a false alarm, and several titles were misread. Fixed in `app/js/audit/pptx.js` and `checks.js`: a figure on its own ("~63%") is never a title, while one-word titles ("Agenda") still are; section dividers that repeat the agenda need no title; "(1/2)", "(cont.)" and "(lanjutan)" pages continue one point; a five-word title with a figure, or with a results verb ("driven", "increased", "recorded"…), states a conclusion; density counts words with letters, not table figures; a figure is compared only with the same metric on a page about the same subject or on a summary page, never two series on one page. `test/real-deck-lessons.mjs` reproduces each case. The decks are not stored in the repository |
| Invoices | `app/js/proposals/invoice.js` and the **Invoice** dialog in the Proposals tab (see the tools README) |
| Still needed | 15–20 decks from smaller companies and other sectors before the website's deck check goes live; it stays in preview |

## 63. Advisory practice renamed; outreach cadence (5 December 2026)

| Area | What changed |
| --- | --- |
| Practice name | "Strategy & Investment Advisory" is now **Strategy & Financial Analysis** ("Strategi & Analisis Keuangan"; short label "Strategy & Finance" / "Strategi & Keuangan") in `site.js`, `ui.json`, `home.json`, `about.json`, `hubs.json`, the root page, the content editor and the credentials PDFs (regenerated). Page addresses are unchanged. "Investment advisory" reads as the OJK-licensed activity (Penasihat Investasi), which the firm does not provide |
| Boundary | The advisory hub's services text and the proposals' "What our work is not" clause now say the firm does not recommend buying, selling or holding securities, and that capital-market valuations and fairness opinions come from an OJK-registered appraiser (clause awaiting counsel) |
| Pipeline (tools 1.15.0) | Outreach cadence: approach, follow-up at five working days, second follow-up at day 12, then a prompt to park or change contact |

## 64. Cases with permission; business review (5 December 2026)

| Area | What changed |
| --- | --- |
| Case studies | Insight type `case` ("Case" / "Studi kasus"), its own section on the Insights page, and a **Client permission** object in the content editor. `lib/cases.js` refuses to publish a case unless permission is granted, dated, scoped (named or anonymised), attributed to a role (not a name: the repository is public) and points to where the signed evidence is kept; `src/_data/insights.js` stops the build otherwise. `scripts/check-cases.mjs` (in `npm test`) |
| Tools 1.16.0 | **Review** tab (`app/review.html`, `app/js/review/`): the day-90 business model check from the Pipeline, Proposals and invoice data, plus days logged and payments received. Retainer proposals can fill their schedule from the client's reporting calendar (`app/js/proposals/season.js`). Invoices now record the offer and the amount before VAT |

## 65. Months 4–6: delivery, pricing evidence, business cases; flagship method aligned (5 December 2026)

| Area | What changed |
| --- | --- |
| Flagship draft | `content/insights/flagship-investor-communication.json` (still a draft): the method now describes what the Benchmark tool does (thirty decks from the 2027 public-expose season, chosen by a stated rule; the Deck Auditor's nineteen automatic measures; a hand-checked sample with the confirmed share reported; no disclosure-compliance assessment; no company named). The three questions and the summary match. The earlier text promised three raters, a 20-point rubric and a disclosure check the study will not do |
| Tools 1.17.0 | Proposals: a **Status** for every proposal (won ones kept for good) and a **Business case and feasibility study** offer. Review: **Win rate by offer** and **Deliveries** (on-time rate from the retainer calendar's due dates and deliverables added by hand) |

## 66. Market entry narrowed; months 7–12 tools (5 December 2026)

| Area | What changed |
| --- | --- |
| Market entry practice | "Market representation and implementation" and "Partner, distributor and site search" are drafts (off the site), as the assessment recommended until a partner network exists. Their four addresses redirect (301) to the market-entry hub (`_redirects`). The hub's hero, situation line, bullets and description, the homepage's market-entry points, the service finder and the Sales-proposals related service now describe assessment, entry options, the business case and the board paper, with set-up and licensing by specialist firms. The credentials PDFs leave draft services out and were regenerated |
| Tools 1.18.0 | Proposals: **Indonesia entry decision pack** offer; **renewal** (`proposals.html?renew=REF`) drafts the next term of a retainer with its calendar refilled. Review: the year against the scenarios (bands, run rate), recurring revenue with retainer terms and renewals due, workload by person against working days (Log time has **Who**). Month arithmetic clamps to the end of the month |

## 67. Market entry restored to four services (5 December 2026)

The narrowing in §66 is reversed at the owner's request. "Market representation and implementation" and "Partner, distributor and site search" are published again, the four redirects are removed, and the hub, homepage, finder, Sales-proposals related service, flagship entry note and credentials PDFs are back to their earlier text. The credentials script still leaves out any service marked as a draft. The tools (1.18.0) are unchanged

## 68. Phone speed: fonts and photos (5 December 2026)

The assessment's last open website item (phone performance; Lighthouse phone 76 on the home page in November).

| Change | Detail |
| --- | --- |
| Fonts | The variable fonts are cut to the weights the site uses (Fraunces 500–600, Inter 400–600, the wordmark faces Cormorant Garamond and Manrope at 600), with fontTools' instancer. Same file names and glyphs; 64 KB less on a typical page; screenshots of six pages at phone and desktop widths differ only by single edge pixels. The originals are in the git history if another weight is ever needed |
| Photos | 70 photos have 480/800/1200 px copies in `src/assets/img/photos/w/` (`scripts/photo-variants.py`). The `photo-srcset` transform in `eleventy.config.js` adds `srcset` and `sizes` to every `<img>` from `/assets/img/photos/` that has no srcset of its own; tags with hand-made srcsets (home hero, slide fan, footer panorama) are untouched. `scripts/photo-sizes.mjs` measures, per page, how wide each photo is drawn at 360–1024 px (cropped photos are drawn wider than the screen) and stores it, so `sizes` never asks for a copy smaller than needed. Checked with a browser at 412 px (DPR 1.75), 390 px (DPR 3), 820, 1024, 1280 and 1440 px: no photo is drawn with fewer pixels than it needs |
| Measured (Lighthouse 12, simulated phone, local build served with Brotli) | Home 88 → 91 (largest paint 3.8 → 3.4 s, 515 → 416 KB); market-entry hub 80 → 85 (5.3 → 4.4 s, 1,023 → 744 KB); advisory hub 84 → 87; storytelling hub 89 → 92; investor pitch decks 87 → 97 (4.1 → 2.5 s); About 92 → 97 (3.4 → 2.6 s); Insights 98 → 99 |
| Left as is | The home hero photo (a 720 px copy saved 0.1 s and looked softer); the practice-hub heroes still load the full 1,920 px photo on phones because they are cropped to fill a tall box (a phone crop could halve them); the stylesheet (inlining it did not move the largest paint) |

## 69. Transaction offers in the proposals tool (6 December 2026)

The M&A opportunity assessment (6 December, private) recommended four fixed-fee transaction offers inside Strategy & Investment Advisory, ahead of any sell-side or buy-side mandate. They are now in the proposal kit; the website is unchanged.

| Area | What changed |
| --- | --- |
| Tools 1.19.0 | Proposals: **Sell-side readiness package**, **Deal documents for an adviser (white-label)**, **Succession and exit-options board pack** and **Acquisition-led entry screening**, in both languages with steps, client inputs, assumptions, exclusions and a 50/50 schedule. No working price (prices on hold). None runs a sale, contacts buyers or targets, or recommends securities; each leaves valuation reports and fairness opinions to a KJPP, legal work to a law firm and audit-grade due diligence to a public accounting firm, and the price ranges are labelled "not a valuation report". Review names the four offers in win rates and day rates. A test checks the exclusions |
| Website gap | Several deliverables (indicative price range, buyer longlist, succession options, target screening) go beyond what the service pages describe today; the pages mention information memoranda, teasers, data-room narratives and entry options including acquisition. Align the pages before marketing the offers |


## 70. Service pages aligned with the transaction offers (6 December 2026)

Closes the website gap noted in §69. The service pages now describe what the four transaction offers deliver, inside the existing services (no new page or pillar).

| Page | What changed |
| --- | --- |
| Investment-grade documentation and capital-raise readiness | Now covers sale readiness as well as capital raising: who adds owners and funds preparing a sale, and the securities houses and M&A advisers acting for them; deliverables add a sale-readiness pack (what a buyer's due diligence will find, normalised financials, an indicative price range for the shareholders' own decision, a longlist of plausible buyers) and documents produced under an adviser's own name. How states that an indicative price range is not a valuation report, and that formal valuations and fairness opinions come from a KJPP |
| Strategic planning and strategy refresh | Who adds family shareholders deciding future ownership and leadership; deliverables add succession and exit options (handover, professional management, partial or full sale, growth capital) compared on value, risk and control |
| Market assessment and entry strategy | Who adds companies that would rather enter by acquisition; entry modes include acquisition; deliverables add a target longlist and shortlist screened for foreign-ownership limits, with an approach plan |
| Credentials PDFs | Regenerated (EN, ID) from the updated who/get lists |

No page claims that the firm runs a sale process, approaches buyers or targets, or issues valuations. Prices remain unpublished.

## 71. Mandates as a gated pilot (6 December 2026)

The M&A assessment's third recommendation: sell-side and buy-side mandates only after readiness work has sold, from about month 7 of 2027, at most two in the year, with a retainer credited against a success fee and named partners. The tools are ready for that, with the gate built in; nothing about mandates is marketed on the website.

| Area | What changed |
| --- | --- |
| Tools 1.20.0 | Proposals: **Sell-side advisory mandate** and **Buy-side advisory mandate** on a new fee type: a monthly retainer credited against a tiered success fee with a minimum. The letter discloses every fee and works it through at an example value; the terms replace "No success fee" with the success fee, a tail period and the one-side-only rule, and add a clause on approaches and the parties' money. The letter cannot be produced until the conflict, KYC, partner and insurance checks are ticked, stays a draft until counsel has reviewed the mandate terms (a second box in Settings), and flags a third mandate in a year. Invoices bill the retainer months and then the success fee less the retainer invoiced. No rates or prices are filled in |
| Conflicts and confidentiality page | New section "Acting for one side in a transaction": one party only, no fee from any other party, every fee in the engagement letter before signing, identity and beneficial-owner checks, never holding the parties' money, licensed partners for licensed work |
| Not changed | The FAQ still says "fixed fees and retainers only". It must change before a mandate is offered publicly |

Before the first mandate: counsel's answers to the questions in the assessment (above all whether advising on a private company's shares needs an OJK licence, and whether the success fee and tail are enforceable), a professional indemnity quote, and signed referral terms with a law firm, a public accounting firm and a KJPP.

## 72. The transaction workflow in the tools (6 December 2026)

The M&A assessment's fifth recommendation: a tech-enabled workflow built from existing tools and bought data, with disciplined AI use, and no custom platform before the twelve-month review. Its MVP table asked for deal stages in the pipeline, a spreadsheet buyer register scored by fit, an internal price-range method, and a structured data request rather than a portal. Those are now one local tab; the website is unchanged.

| Area | What changed |
| --- | --- |
| Tools 1.21.0 | New **Deals** tab: deal stages and a log; a buyer or target register with fit scores on five weighted criteria and the governance gates enforced (no contact without the client's dated written approval; no confidential information before a dated NDA and the identity, beneficial-owner and, for buyers, ability-to-pay checks); an indicative price range from the quartiles of sourced comparables, labelled "not a valuation report" in both languages; and a 26-item bilingual data request list, tracked and printable. The rules for AI and data in transaction work are on the screen. Exports: backup, register (CSV), data request list, request tracker. Data stays in the browser |
| Still bought or rented, not built | Company and deal data (one regional subscription, to confirm), the enterprise AI licence under a data-processing agreement, and a data room per deal |
| Deferred or declined, as the assessment advised | Buyer and seller registration, business-for-sale listings, automated valuation or matching |

## 73. Two transaction guides (drafts, 6 December 2026)

The M&A assessment's entry strategy (§11.3) puts content after channels: two guides published from the insights system, to give referral partners and owners something to read and share. Both are drafts for the founder's review, in English and Indonesian, type `guide`, practice Strategy & Finance; they appear in the preview build only.

| Draft | What it covers | Links to |
| --- | --- | --- |
| `guide-how-buyers-read-the-numbers.json`: "How buyers read an Indonesian company's numbers" | Eight questions a buyer works through (whether the figures can be relied on, normalised earnings, tax returns, cash conversion, debt-like items, the perimeter and beneficial owners, dependence on the owner, consistency across documents) and a checklist before going to market | Investment-grade documentation and capital-raise readiness |
| `guide-five-decisions-before-selling-a-family-company.json`: "Five decisions before you sell a family company" | What the family wants, all or part, which buyers, what exactly is sold, when and how ready; advisers and how they are paid (one side only, fees in writing) | Strategic planning and strategy refresh |

No statistics are used. Regulatory points carry sources: Company Law arts 57 and 68, SAK EP, beneficial-ownership rules, the Personal Data Protection Law, the investment list, BKPM Regulation 5/2025 and the public-appraiser regulation. Neither guide states fees, a track record or a deal count. Before publishing: check each regulatory point against its primary text (several sources were read through secondary summaries) and decide whether the founder signs them.

## 74. Insight drafts checked before publishing (6 December 2026)

The assessment's initiative I-5: publish the drafts, one or two a week. Before the founder's review, every factual and regulatory statement in the twelve drafts was checked (search excerpts of primary and secondary sources; several primary sites could not be opened from the build environment). All twelve stay drafts.

| Draft | What changed |
| --- | --- |
| `note-bkpm-5-2025` | Full name and date of the regulation; the investment-plan test stated precisely; the KBLI 2025 sentence no longer says entrants missed a deadline; "the capital funds the first year" replaced by a check with counsel (summaries report a minimum holding period); the context paragraph no longer says sentiment weakened in 2026, which the investment data contradict, and cites Q3 2026 realisation |
| `flagship-entry-note` | Findings rewritten: the 19% US tariff is out of date, the EU CEPA is not in force, and the "sentiment lag" claim had no source; sources added |
| `flagship-investor-communication` | The public-expose obligation stated as a rule, with IDX Rule I-E (Kep-00087/BEI/12-2025) as source |
| `guide-five-decisions-…` | Public-appraiser regulation cited as last amended by 228/PMK.01/2019 |
| Three craft drafts | Example figures marked illustrative (commit af92e6d) |

Still to check against primary texts before publishing: BKPM Regulation 5/2025 art. 26; IDX Kep-00087/BEI/12-2025; GR 33/2026 (cited in the buyers' guide's sources).

## 75. Three doors on the home page (6 December 2026)

The assessment's initiative I-6: website changes that need no credibility edits. A "Where to start" band now sits on the home page before the portfolio section. It sorts the offer by the moment a buyer is in, not by practice:

| Door | Links to | First step |
| --- | --- | --- |
| Investors ("Your investors are about to read it.") | Earnings call presentations & investor reports; Investment-grade documentation and capital-raise readiness; Deck Audit | Free headline check (falls back to Deck Audit if `tools.headlineCheck` is not live) |
| Boards ("Your board has to decide.") | Board & executive decks; Feasibility studies and financial modelling; Strategic planning and strategy refresh | One-page brief |
| Entering Indonesia ("You are deciding on Indonesia.") | Market assessment and entry strategy; Partner, distributor and site search; Localization and go-to-market | Contact page, booking section (`#book`) |

Content lives in `content/pages/home.json` under `situations.doors` (service keys, page keys and step labels), the markup in `src/pages/home.njk`, the styles under "Home: three doors by occasion" in `main.css`. Step links carry `data-event="cta_click"` and `data-location="door-<key>"`.

Not changed: the hero headline (a brand decision for the founder), team and partner claims (excluded), and no separate "How we work" page (home and About already cover it, and some service standards it would describe are not yet in place). The `#book` step falls back to email until `calendarUrl` in `site.config.json` holds a booking page.

## 76. Mobile: English by default, and two home sections redesigned (6 December 2026)

Founder's brief: changes for phones only; desktop stays exactly as it is. "Phone" means the site's existing mobile breakpoint, 767.98 px and below.

**Language.** On a phone the site opens in English. An Indonesian page shows only after the visitor picks Bahasa Indonesia in the language selector (stored as `langChoice`), or follows a link carrying `?lang=id`. `src/assets/js/lang-gate.js` loads in the head of Indonesian pages only and sends phones to the English equivalent before anything is drawn. `root-lang.js` sends phones from the root to `/en/` (or `/id/` after an explicit choice). Search-engine crawlers are never redirected, so the Indonesian pages stay indexed. Larger screens keep the previous behaviour: the root offers both languages and remembers the last one used. Consequence: an Indonesian link sent to someone who will open it on a phone needs `?lang=id`, or it opens in English.

**Core-practice principles** (the three points under the hero). On phones they become a swipeable row of photo cards: a photo with a numbered chip, the title and text, a gold rule that draws in under the card in the middle, and dots that follow the swipe. The next card peeks in to show the row scrolls. Photos: `svc-consulting`, `svc-templates`, `svc-charts`, set as `flagship.points[].photo` in `home.json`.

**Where to start.** On phones the three doors become tabs (an icon and the occasion, the active one in ink with a pointer to its panel), and one door shows at a time: a photo with the occasion over it, the title with a gold rule, the text, the services as full-width rows with an arrow, and the first step as a full-width button. Swiping the open door moves to the next. Without JavaScript the three doors simply stack. Photos and icons: `situations.doors[].photo` and `.icon`.

The new elements (`.arch__photo`, `.arch__dots`, `.doors__tabs`, `.door__photo`) are hidden above the breakpoint, and all the new rules sit inside the mobile media query, so desktop and tablet render as before. Motion is off under reduced-motion settings.

## 77. Desktop: Where to start redesigned (6 December 2026)

Founder's brief: desktop only, phones unchanged (§76). From 768 px up, each door is a photo-headed card in the language of the Advisory practices cards:
- a photo cut on a diagonal, with a gold band along the cut;
- the occasion set over the photo as an uppercase serif tag with a short gold rule, and the card's number at the top right;
- a white icon disc sitting on the cut;
- the title and text;
- the services as rows with tinted icon discs (each service's own icon; Deck Audit uses the document-list icon);
- the first step as a gold button.

On hover the card lifts, the photo zooms slightly, the disc tilts, and the row under the pointer fills its disc with gold and shows its arrow.

The heading sets its last sentence in gold on its own line (`situations.textEm`). From 768 to 899 px the cards stack, with the photo on the left and a diagonal right edge. The new elements (`.door__num`, `.door__disc`, the row icons) are hidden on phones, and every new rule sits inside `min-width: 768px`. A screenshot comparison of the phone layout before and after shows no visible change.

## 78. Bing visibility, IndexNow and social links (6 December 2026)

Finding: on 6 December a Bing search for `site:metanoiaadvisors.com` returned no results. The site answers Bing's crawler normally (pages, `robots.txt`, sitemap), so the cause is that it was never registered with Bing Webmaster Tools and has no inbound links. Edge, Copilot and DuckDuckGo use Bing's index.

What the site now does:
- **IndexNow.** On each Cloudflare production deploy (`CF_PAGES` set and `CF_PAGES_BRANCH=main`), `scripts/postbuild.mjs` sends every address in the sitemap to `api.indexnow.org`. The key file is `src/root/bb805ecb957a35c79c07068bd613fe59.txt` and is served at the site root; the key is public by design. A failed call only logs a warning and never fails the build. Set `INDEXNOW=0` to switch it off. Preview and local builds send nothing.
- **Social links.** `site.config.json` has `linkedin` and `instagram`. When filled, each shows in the footer and both go into the organisation's `sameAs` in the structured data (`site.sameAs`).

Still to do by the founder: register the site in Bing Webmaster Tools (import from Google Search Console), confirm the sitemap, request indexing of the main pages, and optionally put the Bing verification code in `searchConsole.bing`.

## 79. AI rule, zero-cost rule, and the deck check goes live (7 December 2026)

Local tools 1.23.0.

| Area | What changed |
| --- | --- |
| When AI may be used | One rule, written the same way in the standard terms (`tools/magic-layers/app/js/proposals/terms.js`), the privacy policy and FAQ (`content/pages/legal.json`, `faq.json`), the express service page and the playbook (section 10): never on unpublished results or other inside information; on other client material only with written consent, through a business service under a data-processing agreement; freely on published material. A person reviews everything |
| Zero-cost rule | Playbook section 11 lists every service and what would make it chargeable. `scripts/check-costs.mjs` runs at the end of every build and warns if uploads, the portal, Plausible or an AI key are switched on |
| Deck Auditor, from real decks | Run on 17 published decks from four listed companies (two banks, two miners; 826 pages, PDF). False alarms fixed in `app/js/audit/checks.js`, `numbers.js` and `pdfdeck.js`, each with a test in `test/real-deck-lessons.mjs`: two language versions in one file; disclaimer, closing, contents and contact pages; the agenda repeated before each section; topic titles with a verb-like word; "(1/2)" read as a figure; one breakdown shown once per book under a shared heading ("Loan detail: …"); a section opener's larger heading and the second version's cover read as a change of title size; text hidden under a picture read as visible. New finding: `hidden-text` |
| Free deck check | `tools.deckCheck` is `live`. On the built page all 17 decks were read in under five seconds each with no script errors and no request leaving the browser. The three findings shown now put a finding that points at one page (hidden text, a page in the other language, a draft marker, two figures that disagree) before a count of a habit of the same weight (`src/assets/deck-check/check.js`) |
| Not covered | No PowerPoint file from a real company has been through the Auditor. "No source line" and "more than 150 words" were counted, not checked page by page. The disclosure calendar stays in preview until each rule is read in the regulation |

## 80. Deck Audit page redesigned (7 December 2026)

The sections after the hero were rebuilt; the copy and the offer are unchanged. Template `src/pages/deck-audit.njk`, content `content/pages/deckAudit.json`, styles under "Deck Audit offer page (da-)" in `main.css`.

| Section | Design |
| --- | --- |
| What we check | Three white cards (number, icon, title, ticked list). Each closes on one finding of the kind the report lists, labelled "Illustrative finding" (`checks.items[].example`) |
| How it runs | An ink band: the three steps on one gold line, the turnaround as a large figure (`process.stat`), and the four terms on a white card that straddles the band's lower edge. The fee cell still shows `offers.deckAudit.price` when it is set |
| Every results season | The four decks of a year on a rail (`quarterly.rail`: 3M, 6M, 9M, FY) above the list, fee and button |
| What a Deck Audit is not | Four cards, each with a short title (`limits.items[].title`) above the existing statement, then four tiles for the lighter ways to start (`limits.next`): the free review, the deck check and title check when they are live, and the services list |
| Questions | The shared FAQ component with `faqClass = "faq-section--split"`: heading beside the list on wide screens |
| Request | "What happens next" in three steps (`form.next`) beside the form, which sits on its own card. Field names and ids are unchanged |

Removed: the "See the report before you ask for one" section and its four preview images (`src/assets/img/deck-audit-sample-*.webp`). The sample report PDFs stay in `src/root/downloads/` and are still linked from the hero's second button and from the deck check result.

Checked at 1440, 820 and 390 px in both languages: no horizontal overflow, no script errors, and no accessibility findings from the automated check on the page.

## 81. Decision tools on the Advisory page (13 December 2026)

Built at the founder's request of 13 December: four short tools, one for each advisory service, inside the "Four services for one decision cycle" section of `/en/advisory/` and `/id/strategi-investasi/`. They sit directly under the four service cards; each card carries a "3-minute check" link to its own tool.

| # | Service | Tool | What the visitor gets |
| --- | --- | --- | --- |
| 01 | Feasibility studies and financial modelling | Project viability | Net present value, internal rate of return, payback, how far each driver can move before the case fails, a sensitivity chart and cumulative value by year |
| 02 | Business cases and investment analysis | Business case | Ten statements answered yes, partly or no; a score by area and the questions a committee would ask about each open item |
| 03 | Strategic planning and strategy refresh | Plan and target | Growth needed a year, how much of it the plan covers on paper and after weighting each initiative for confidence, and a bridge from today to the target |
| 04 | Investment-grade documentation and capital-raise readiness | Raise readiness | Twelve statements across story, numbers, documents and process; a score by area, what a first look will find, and an order of work |

Rules the tools follow:

- **Nothing leaves the browser.** All arithmetic and scoring run in `src/assets/advisory-tools/calc.js` on what the visitor types. The only way anything is sent is the optional "Send this result to us" form, which is the site's ordinary form (`formKey` `advisoryTool`) with two extra hidden fields, `tool` and `tool_result`. No new service, key or cost.
- **No market data, benchmark or view.** The tools hold no figures of their own. The calculators open on figures labelled "Illustrative"; the label changes to "Your figures" on the first edit, and a result can only be sent once the figures are the visitor's own. The scoring bands (80 and 50 per cent) and the confidence weights (80, 50, 20 per cent) are stated on the page as the firm's own working values.
- **No advice and no valuation.** Each tool ends with a line saying what it is and is not. There is no valuation estimator: the firm gives no valuation opinion, and the section's own text sends that to an OJK-registered appraiser.
- **Each tool leads to its service.** The panel names the service and links to it; the main button goes to the contact page with `?topic=<service key>`, as the service pages do.

Files: content and every string in both languages in `content/pages/advisoryTools.json`; markup in `src/_includes/components/advisory-tools.njk`, included from `src/pages/hub.njk`; the card link in `components/service-card.njk`; page code in `src/assets/advisory-tools/page.js`; styles at the end of `main.css` (classes `at-*`, `svc4__tool`). The block is hidden until the script runs, so a visitor without JavaScript sees the four service cards and nothing that does not work.

Switch: `site.config.json` → `tools.advisoryTools` (`live` or `off`; `ADVISORY_TOOLS` in the build environment overrides it). `off` returns the page to four service cards.

Checks: `scripts/check-advisory-tools.mjs` (part of `npm test`) tests the arithmetic against hand-worked cases, confirms that every break-even really brings the value to zero, that every string exists in both languages, that each tool is tied to an existing service, and that the built pages carry the block inside the four-services section. Checked in a browser at 1440 and 390 px in both languages: tabs by mouse, keyboard and link; editing, units and "Start again"; the send form's payload; no horizontal overflow, no script errors, and no findings from the automated accessibility check on any of the four panels.

Measurement: Cloudflare Web Analytics counts page views only. The tabs, card links and buttons carry `data-event` attributes (`tool_open`, `tool_send_open`, `cta_click`), which are recorded only if GA4 or Plausible is switched on. Until then, the count of tool use is the number of "advisoryTool" messages received.

## 82. Entry readiness check on the Market Entry page (13 December 2026)

Built at the founder's instruction of 13 December, after the four Advisory tools (section 81): one check, "Is your Indonesia entry ready for a board decision?", inside the "Four services, one entry path" section of `/en/indonesia-market-entry/` and `/id/masuk-pasar-indonesia/`.

How it differs from the Advisory tools:

- **One check for four services.** Twelve statements in four areas, and each area belongs to one service (`areaServices` in `content/pages/marketEntryTools.json`): the entry case → market assessment; partner and site → partner search; product and go-to-market → localization; people on the ground → market representation. All four service cards link to the check, each labelled with its own area.
- **The result points to a service.** "Start with" names the weakest area and links to the service behind it. The "Talk it through with us" button and the send form then carry that service as the topic. Until every statement is answered they carry the assessment service.
- **No tabs.** A set with one tool renders as a single panel.
- **Entry mode.** A select (not decided, own subsidiary, local partner or distributor, acquisition) goes into the result. Subsidiary and acquisition each add one line saying which work belongs to counsel, a corporate-services firm or accountants and is not covered.

Wording rules specific to this check: it states no legal requirement, threshold, fee or timeline for Indonesia. Where a statement touches ownership, licensing, registration or contract terms, it asks whether the visitor has confirmed the point with counsel or the authority concerned. The caveat says the check does not assess whether a business may operate in Indonesia or on what terms. The automated check fails the build if the content gains phrases such as "minimum capital".

What changed in the shared code: `components/advisory-tools.njk` now takes a `toolset` (set in `hub.njk` from the practice) and reads the shared strings (answers, send form, privacy line) from `advisoryTools.json`; two filters in `eleventy.config.js` (`toolLinks`, `areaLinks`) replace `keyBy`; in `page.js` the note under a result is looked up by the select's value (`strings.notes`), which the raise-readiness tool's listing note now uses too. The send form's name for this page is `marketEntryTool`.

Switch: `site.config.json` → `tools.marketEntryTools` (`live` or `off`; `MARKET_ENTRY_TOOLS` overrides).

Checks: `scripts/check-advisory-tools.mjs` now covers both content files and both pairs of pages. Checked in a browser at 1440 and 390 px in both languages: card links, scoring, the service pointer, the entry-mode notes, the send form's payload, "Start again", no horizontal overflow, no script errors, no accessibility findings; and the Advisory page's four tools rechecked after the shared code changed.

## 83. Decision tools redesigned to the brand standard (13 December 2026)

The founder reviewed the tools the day they went live and found the first design too generic: browser-style tabs, a grey form box with default inputs, a long list of ten to twelve questions, and a result that read as an embedded widget. The functions, the arithmetic, the content and the checks of sections 81 and 82 are unchanged; the layout, the controls and the result were rebuilt in the visual language the site already uses on the Deck Audit page ("How it runs").

What the design is now:

- **An ink band.** The tools no longer sit in a white box inside the content column. They close the four-services section as a full-width black band with the warm gold glow, a gold kicker, the title in the display face with its second line in gold, and one large gold figure (3 minutes) with the privacy line under it.
- **A rail, not tabs.** The four checks are numbered gold nodes on a gold hairline; the chosen one is filled. It is still a tab list for assistive technology and the arrow keys. A page with one check (Market Entry) has no rail.
- **What goes in: a dark card.** Figures are set as a ledger: a small-caps label, the number in the display face, a hairline that turns gold in use, the unit in gold. Currency is a two-way switch instead of a drop-down.
- **Diagnostics: one statement at a time.** The statement is set large, with three answers (each marked filled, half or ring), a counter, a strip of ticks to move between statements, Back and Next. A click or tap answers and moves on. With the keyboard the arrow keys choose and Enter or Next moves on, so changing an answer never skips a statement. What is being raised, or how the company expects to enter, is the opening step instead of a drop-down, and is stamped on the result.
- **What comes back: a white sheet.** The result is laid out as a page from one of our documents: a gold rule, "Result" and the tool's name, a stamp ("Illustrative figures" until the visitor types their own; then "Your figures"), a headline that states the finding, large figures, section headings with a hairline, the caveat as a footnote, and the firm's name. While a diagnostic is in progress the sheet shows a scorecard that fills in as statements are answered (one mark per statement, by area); on completion the count becomes the score and the weakest area is highlighted.
- **Next step: a white card across the band's lower edge**, as on the Deck Audit page, with the two buttons. The optional send form opens as a white card on the paper below it.

Nothing was added that makes a claim: no new figures, benchmarks or statements. New words are interface labels only (Back, Next, See the result, Before you start, Not answered yet, the "3 minutes" caption), in both languages in `content/pages/advisoryTools.json`.

Files: `src/_includes/components/advisory-tools.njk` (rewritten; now included from `src/pages/hub.njk` after the content column, still inside the four-services section), `src/assets/advisory-tools/page.js` (stepper, scorecard, sheet; `calc.js` untouched), and the `at-*` block at the end of `main.css` (replaced).

Checks: `npm test` and `scripts/check-a11y.mjs` on the four pages; in a browser at 1440 and 390 px, in both languages, by clicking, tapping and keyboard: every tool start to result, the rail, card links and deep links, the currency switch, "Start again", the stepper (auto-advance, arrow keys, Enter, ticks, Back), the service pointer on the entry check, the send form's payload for both form names, no element wider than the screen, no script errors, and no accessibility findings on any panel in any state.

## 84. Mailbox live; forms deliver to it (19 December 2026)

`hello@metanoiaadvisors.com` is now a working mailbox on Google Workspace (the owner's account; one user). The audit of November 2026 recorded that the address had no MX records and bounced; that no longer applies.

- **DNS (in Cloudflare, added by the owner):** MX to `smtp.google.com`; SPF `v=spf1 include:_spf.google.com ~all`; DKIM at `google._domainkey`; DMARC at `_dmarc` with `p=none` and reports to the mailbox. The website records were not touched.
- **Checked by the owner:** mail in both directions; SPF, DKIM and DMARC each pass on a message sent from the mailbox; 2-Step Verification is on.
- **Forms:** the Web3Forms recipient was changed to the mailbox in the Web3Forms dashboard. The access key is the same, so `WEB3FORMS_KEY` and the site are unchanged. Real submissions were received from the contact form and, for the first time, from the two tool forms (`advisoryTool`, `marketEntryTool`); a reply goes to the enquirer's address.
- **One wording fix:** the English summaries sent with the project viability and plan-and-target results read "1 years" when a value was 1. They now read "operating years: 10, years before first revenue: 1" and "years to reach it: 3" (`content/pages/advisoryTools.json`). Indonesian was already correct.

The privacy policy's "Who processes it" paragraph now names Google Workspace as the business email where enquiries are received, in both languages, and its date is 19 December 2026 (the owner asked for this; the legal pages remain drafts pending counsel).

Open for the owner: DMARC stays at `p=none` until a few weeks of reports show only the firm's own mail; the bare domain answers alongside `www` (each page names the `www` address as canonical), so a redirect is a tidy-up, not a fault.

## 85. Legal entity name shown (19 December 2026)

The firm was registered on 19 December 2026 and the owner asked for the legal name to appear on the site. The brand stays "Metanoia Advisory" everywhere else.

- `site.config.json`: `legalName` is `PT Metanoia Advisory Indonesia`. The footer's © line on every page now carries it (the template already preferred `legalName` over `name`).
- Privacy policy, "Who we are", both languages: the site is operated by PT Metanoia Advisory Indonesia, trading as Metanoia Advisory.
- Terms of use, "Intellectual property", both languages: content belongs to PT Metanoia Advisory Indonesia, which operates the site as Metanoia Advisory. Updated date 19 December 2026.
- Organisation structured data (`components/org-ld.njk`): `legalName` added; `name` is unchanged.
- The conflicts and confidentiality page names no entity in its text and was left as it is; it shows the legal name in its footer.

No registration number, tax number or address was added. The legal pages remain drafts pending counsel.

## 86. The founder's logo, applied across the site (20 December 2026)

The owner settled on their own logo (a folded-ribbon M above METANOIA in a wide sans, ADVISORY between two gold rules) and asked for it to be finalised and applied everywhere without design changes. The picture was rebuilt as vector artwork: the M traced edge by edge with its fold shading, METANOIA redrawn letter by letter, ADVISORY set in Archivo (open licence) at the measured positions, all lettering converted to shapes. The only adjustments are technical: straight edges, the three parts centred on one axis, equal rule lengths. Logo colours are sampled from the picture (black `#000000`, cream `#FBF2E9`, gold `#DCA027`) and belong to the logo only; the site's own palette is unchanged.

- `src/assets/img/brand/`: `logo-horizontal.svg`, `logo-stacked.svg`, `logo-mark.svg` (black and gold, for light grounds) and the `-light` versions (cream and gold, for dark grounds). These are generated files; do not edit, recolour or re-set them in CSS.
- Header, language chooser and 404 page: the horizontal logo as an image (`.brand-logo`), 27 to 32 px tall. Footer: the stacked logo, 112 to 132 px tall. The text wordmark (`.wordmark`, Cormorant Garamond and Manrope) is no longer used in any template; its CSS is left in place, and the Cormorant preload was removed from `base.njk`.
- Icons (`src/root`): `favicon.svg`, `favicon.ico` (16, 32, 48), `favicon-32.png`, `apple-touch-icon.png`, and new `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, listed in `site.webmanifest`. All are the M on black. `scripts/og-images.mjs` no longer redraws the icons.
- Share images (`src/assets/img/og/`): regenerated with the horizontal logo in place of the text wordmark.
- Organisation structured data: `logo` now points to `/icon-512.png`.
- Documents: the deck report, the benchmark report and the proposal carry the logo inline (`tools/magic-layers/app/js/audit/logo.js`, also copied to the public deck check); the credentials PDFs were regenerated with it. The internal tool's own toolbar still shows the old text lockup.

The Hero section and the AI band images were not touched. No trademark search has been made for the logo.

## 87. Website logo restored; the new logo is for use outside the site (20 December 2026)

The owner decided the same day to keep the website's original wordmark and to reserve the new logo (section 86) for social media, presentations, business documents and other marketing material. Everything the website serves was restored from history to its state before section 86, byte for byte:

- Header, footer, language chooser and 404 page: the text wordmark again ("Metanoia", gold bar, ADVISORY; stacked with gold rules in the footer). The `.brand-logo` CSS and `src/assets/img/brand/` are removed; the Cormorant preload is back.
- Icons, manifest, share images and the organisation `logo` in structured data: the earlier files and values. `scripts/og-images.mjs` draws the wordmark and the favicon fallbacks as before.
- The deck check's report (`audit/report.js`, which the public deck check runs) carries the wordmark again, since the site produces it.
- The credentials PDFs were restored at first and then, on the owner's decision the same day, regenerated with the new logo: they are a business document that happens to be downloaded from the site. `scripts/credentials-pdf.mjs` reads the logo from `assets-src/brand/`, which is not published.

Kept from section 86, because they are business documents produced outside the site: the proposal (`proposals/doc.js`) and the benchmark report (`audit/benchmark.js`) carry the new logo from `tools/magic-layers/app/js/audit/logo.js`. That module is no longer copied to the public site. The logo files themselves live outside the repository, in the owner's logo pack.

## 88. LinkedIn page linked (20 December 2026)

The owner created the firm's LinkedIn page. `site.config.json`: `linkedin` is `https://www.linkedin.com/company/metanoia-advisory-id/`. Every page's footer now shows a LinkedIn link, and the organisation structured data lists the page under `sameAs`. LinkedIn refuses automated requests, so the address was not machine-checked; the owner supplied it.

## 89. Favicon and app icons use the new logo's M (20 December 2026)

The owner asked for the small icon in browser tabs and search results to be the M of the new logo, while the page header and footer keep the site's text wordmark (section 87).

- `src/root`: `favicon.svg`, `favicon.ico` (16, 32, 48), `favicon-32.png`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` are the cream M on black; `site.webmanifest` lists the three app icons.
- Page head: a 192 px icon link was added beside the SVG and 32 px ones, since Google asks for a square icon larger than 48 px. The icon addresses are unchanged, which Google also asks for.
- Organisation structured data: `logo` points to `/icon-512.png`.
- `scripts/og-images.mjs` no longer redraws the icons from the SVG. Share images still show the text wordmark.

Search engines replace the icon on their own schedule after they next crawl the home page; that can take days or weeks.
