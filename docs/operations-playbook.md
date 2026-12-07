# Operations playbook

How the website works day to day: where enquiries land, how to change content, how a deploy happens, what to switch on, and how to recover. Written for the owner, not for a developer.

## 1. Where enquiries land

Every form on the site (contact, deck review, newsletter, credentials download, and the deck-diagnostic lead when enabled) posts to the host's form service. The provider is chosen in `site.config.json` under `forms.provider`:

| Provider | When to use | Where submissions appear | Set-up |
| --- | --- | --- | --- |
| `netlify` (current) | Hosting on Netlify | Netlify dashboard → Forms. Each form has its own inbox and CSV export | Nothing to configure. Turn on email notifications under Forms → Notifications. Spam is filtered by the honeypot and Netlify's Akismet |
| `web3forms` | Hosting on Cloudflare Pages (chosen automatically there) | Emailed to the address the access key was created with | Create an access key at web3forms.com; set it as `WEB3FORMS_KEY` in the host's environment variables or in `forms.web3forms.accessKey` |
| `formspree` | Hosting anywhere else | formspree.io inbox, emailed to you | Create a form per type at formspree.io and paste the IDs into `forms.formspree` |
| `hubspot` | A HubSpot CRM is in place | HubSpot contacts and form submissions | Fill the `hubspot` block (portal ID and the three form GUIDs) |

Every submission carries, besides the visitor's fields, the page it came from, the referrer, the UTM campaign values, the site language, and the service the visitor was reading (`topic`) when they came from a service page. The thank-you pages are `/en/contact/thank-you/` and `/id/kontak/terima-kasih/`; they are excluded from search engines.

File uploads on the deck-review form are accepted up to 10 MB (PDF, PowerPoint, Keynote) on the Netlify provider.

## 2. Lead triage with AI (inactive on Cloudflare)

`netlify/functions/submission-created.mjs` classified each enquiry and drafted a first reply, but Netlify runs it only for Netlify Forms. Since the move to Cloudflare Pages and Web3Forms it does not run. It is kept for the record and for the Netlify fallback; enquiries arrive by Web3Forms email as they are. Bringing it back on Cloudflare would mean a Pages Function, an Anthropic API key and the question of whether enquiry text may go to an AI service.

## 3. The instant deck diagnostic (retired, 28 November 2026)

The AI first read of a pasted storyline was removed. It ran only as a Netlify function, it would have cost money per run, and it sat awkwardly next to the Deck Audit page's promise that decks are not uploaded to an outside AI service. Its place is taken by the free checks that run in the visitor's browser: the headline check (live) and the deck check (preview).

## 4. Analytics

- **Cloudflare Web Analytics (free, cookieless, recommended):** in the Cloudflare dashboard, Analytics & Logs → Web Analytics → add `metanoiaadvisors.com` with automatic setup, or copy the site token into `analytics.cloudflareToken`. The site's security policy already allows its beacon. It counts page views, referrers, countries and devices; it has no custom events, so for click and form events use one of the options below as well.
- **Plausible (paid, cookieless):** register the domain at plausible.io and put it in `analytics.plausibleDomain`. No consent banner is needed for it. Custom events are sent for every call-to-action click, form submission, finder use, credentials download and diagnostic run, so the Plausible dashboard shows which pages and campaigns produce enquiries.
- **Google Analytics 4:** put the measurement ID in `ga4MeasurementId`. It loads only after the visitor accepts analytics in the consent banner. The same events are sent.
- **Booking link:** put a scheduling page in `calendarUrl` (for example a free Cal.com page offering the 45-minute working session). Every "Book a working session" button and the contact page use it; while it is empty they fall back to the contact form and email.
- **Campaign links:** add `?utm_source=linkedin&utm_campaign=…` to links you share; the values are stored for the session and attached to any form the visitor submits.

## 4a. Search engines (Google and Bing)

The site was not in Google's or Bing's index in late November 2026. The site's own causes were fixed on 29 November 2026 (the root page was `noindex`; every page named it as its default-language version; the bare domain and the pages.dev address served duplicate copies). What remains is done in the dashboards, once:

1. **Google Search Console** (search.google.com/search-console). Add a **Domain** property for `metanoiaadvisors.com`. Google offers to add the DNS record in Cloudflare automatically; accept. Then **Sitemaps** → submit `https://www.metanoiaadvisors.com/sitemap.xml`. Then **URL inspection** for `https://www.metanoiaadvisors.com/`, `/id/` and `/en/` → **Request indexing**. (If you prefer a meta tag, put its code in `site.config.json` → `searchConsole.google`.)
2. **Bing Webmaster Tools** (bing.com/webmasters). Sign in and choose **Import from Google Search Console**: it brings the site and the sitemap across, verified. Then **URL Submission** for the same three addresses. Bing also powers DuckDuckGo, Yahoo and the search in Microsoft Edge and Windows. (Or use the meta tag: `searchConsole.bing`.)
3. **Crawler Hints** (Cloudflare → the domain → Caching → Configuration → Crawler Hints: on). Free. Cloudflare tells Bing and other IndexNow engines when a page changes, so updates are picked up within days instead of weeks.
4. **One address.** Cloudflare → the account → Bulk Redirects: a redirect list with `metanoiaadvisors.com/` → `https://www.metanoiaadvisors.com/`, status 301, with **Preserve path suffix**, **Include subdomains** off, **Subpath matching** on; then a Bulk Redirect rule that uses the list. (The bare domain already tells search engines not to index it, so this is tidiness, not urgency.)
5. **Profiles that point to the site.** A search engine trusts a new site more when other places name it: a **LinkedIn company page** (the address `linkedin.com/company/metanoia-advisory` belongs to another organisation, so choose another, such as `metanoia-advisory-id`), then put its address in `site.config.json` → `linkedin` so the site names it as the firm's profile; a **Google Business Profile** for the Jakarta office (it can show the firm's name, site and contact beside the results); and the firm's own profiles and email signatures linking to `www.metanoiaadvisors.com`.
6. **Content.** Publish the drafts in `/admin/` (three notes, four guides). Pages that are published, linked and useful are what rank for service searches; the firm's name ranks first once the steps above are done.

Expect the firm's name to appear within days to a few weeks after steps 1 and 2. Check progress in Search Console → Pages (indexed count) and Bing Webmaster Tools → Search performance. "Metanoia" is a common name (a financial planner, several consultancies), so searchers who type "Metanoia Advisory Jakarta" or the domain will find the site first; the bare name "Metanoia Advisors" follows as links and profiles accumulate.

## 5. Changing content

All copy lives in JSON under `content/`: pages in `content/pages/*.json`, services in `content/services/*.json`, shared labels in `src/_data/ui.json`. Each text has `en` and `id` keys; fields ending in `M` are the shorter phone versions and are optional. The FAQ sets live in `content/pages/faq.json`; the service finder's questions and tags in `content/pages/finder.json`.

Edit on GitHub (the pencil icon on a file, then "Commit changes" to `main`) or ask Claude. Every push to `main` runs the checks in GitHub Actions (build, links, bilingual parity, HTML validity) and, when the host has build credits, deploys.

**Benchmark figures for a flagship article.** In the Benchmark tool, **Website figures** saves a small `.json` file of aggregate figures. On GitHub, open `content/benchmarks/`, choose **Add file → Upload files**, upload it and commit to `main`. In `/admin/`, open the flagship insight, enter the file name without `.json` under **Benchmark figures**, untick Draft when the article is ready, and publish. The build stops if the file is missing or holds anything beyond counts, shares and the tool's labels; never upload the Key or Figures CSV files, which name the decks.

The credentials PDFs (`src/root/downloads/`) are generated from the same content with `node scripts/credentials-pdf.mjs` on a machine with Playwright; regenerate them after a content change and commit the two files.

**Photos.** Photos live in `src/assets/img/photos/`. Phones get smaller copies (480, 800 and 1200 px wide) from `src/assets/img/photos/w/`, listed in `lib/photo-variants.json`; the build adds them to each `<img>` tag. After adding or replacing a photo, on a machine with Python (Pillow) and Playwright, run `npm run build`, `python3 scripts/photo-variants.py`, `node scripts/photo-sizes.mjs` and `npm run build` again, then commit the new files in `w/` and the updated list. Until then the new photo is simply served at its full size, which works but is slower on phones. `photo-sizes.mjs` measures how wide each photo is drawn on phones and tablets on each page, so a photo cropped to fill a tall box asks for a larger copy and never looks softer than the original.

## 6. Deploys, credits and rollback

- Netlify builds every push to `main`. The build stamp is at `/version.txt` on the live site; compare it with the latest commit on GitHub to confirm a deploy landed.
- Netlify's free plan has monthly credits; when they run out, deploys are skipped until the cycle resets or credits are added (Team settings → Billing). After that, open the newest skipped deploy and press "Retry deploy".
- GitHub Actions keeps the built site of every push as an artifact for seven days (Actions → the run → "site"), so a build can be inspected or uploaded by hand if ever needed.
- Rollback: Netlify → Deploys → pick an earlier Published deploy → "Publish deploy". Or in git: `git revert <commit>` and push.

## 7. Hosting on Cloudflare Pages (free) with Web3Forms

The site builds unchanged on Cloudflare Pages. A build there is detected automatically (Cloudflare sets `CF_PAGES`): forms switch from Netlify Forms to Web3Forms, and the two redirect rules written in Netlify-only syntax are dropped, so the root page redirects by browser language instead. Netlify keeps working from the same repository, which allows a move with no downtime.

1. **Web3Forms.** At web3forms.com, create an access key with the email address where enquiries should arrive. The key is public by design; it only names the inbox.
2. **Cloudflare.** Create a free account. Workers & Pages → Create → Pages → Connect to Git → choose `labsmetanoia/Metanoia-Advisory`. Build command `npm run build`, build output directory `_site`. Under Environment variables add `WEB3FORMS_KEY` with the access key. Save and deploy. Node 22 is taken from the `.node-version` file.
3. **Check** the `…pages.dev` address: pages, both languages, the root redirect, and one test enquiry from the contact form (it should arrive by email).
4. **Domain.** In the Pages project, Custom domains → add `www.metanoiaadvisors.com`. Where the domain's DNS is managed, point the `www` CNAME record at the `…pages.dev` address. For the bare domain, either move the nameservers to Cloudflare (free; required to serve the bare domain from Pages) or set a forward to `www` at the registrar.
5. **Netlify.** Once the domain serves from Cloudflare, stop builds on the Netlify project (Project configuration → Build & deploy → Stop builds) and leave it as a fallback for a month.

What differs from Netlify: the deck-review form takes a link instead of a file (Web3Forms' free plan has no uploads); all four forms arrive in one inbox, with the form's name in the subject; without JavaScript a visitor lands on Web3Forms' own confirmation page; the optional AI functions in `netlify/functions` do not run (they are switched off). To skip builds for pushes that only touch `tools/` or `docs/`, set Build watch paths in the Pages project's build settings. Without a key the forms are replaced by the email link and the build prints a warning.

### Client portal (built, switched off)

A private page per client (`/en/client-portal/`, `/id/portal-klien/`) listing their template, chart library, guides and reports for download. The repository is public, so nothing about clients is in it: the files and the list of who sees what live in a private R2 bucket. Sign-in is Cloudflare Access (an emailed one-time code; free for up to 50 users). The function `functions/api/portal/[[path]].js` checks each request's Access token itself, so the `pages.dev` address cannot be used to get round the sign-in. Until the steps below are done the page says the portal is not open yet, and nothing links to it.

1. **Bucket.** Cloudflare → R2 → Create bucket, for example `metanoia-portal`. No public access and no lifecycle rule (unlike the uploads bucket, files stay until you delete them).
2. **Binding.** Workers & Pages → the project → Settings → Bindings → Add → R2 bucket: variable name `PORTAL`, bucket `metanoia-portal`, for Production.
3. **Sign-in.** Cloudflare → Zero Trust (choose a team name; the Free plan covers 50 users, though Cloudflare may ask for a card). Access → Applications → Add an application → Self-hosted. Name it "Client portal", session 24 hours, and add three destinations on `www.metanoiaadvisors.com`: path `en/client-portal`, path `id/portal-klien`, path `api/portal`. Policy: Allow, Include → Emails: each client contact and the firm's own addresses (or "Emails ending in" a client's domain). Login method: One-time PIN. After saving, copy the application's **Audience (AUD) tag**.
4. **Settings.** Workers & Pages → the project → Settings → Variables and secrets (Production): `ACCESS_TEAM_DOMAIN` = `<team>.cloudflareaccess.com`, `ACCESS_AUD` = the tag, `PORTAL_ADMINS` = the firm's addresses, comma-separated (they see every client). Store them as secrets so the addresses are not shown in the dashboard.
5. **Who sees what.** In the bucket, upload `_portal/clients.json`:
   `{"clients":[{"key":"contoh","name":"PT Contoh Tbk","emails":["cfo@contoh.co.id","ir@contoh.co.id"],"domains":[]}]}`
   `key` is lower-case letters, digits and hyphens. `domains` lets everyone at that domain in, provided the Access policy also allows them.
6. **Files.** Upload into `clients/<key>/template/`, `charts/`, `guide/` or `reports/` (any other folder shows under its own name; files directly in `clients/<key>/` show as "Other files"). The R2 dashboard takes files up to 300 MB.
7. **Deploy and switch on.** Bindings and settings apply from the next deployment (Deployments → Retry deployment, or any push). Sign in at `/en/client-portal/` with a firm address and check the list. Then set `portal.enabled` to `true` in `site.config.json`: that adds "Client portal" to the footer and the portal paragraph to the privacy policy (also change the policy's `updated` date in `content/pages/legal.json`).

Two lists must agree: the Access policy decides who can sign in; `clients.json` decides which folder they see. Someone allowed by Access but missing from `clients.json` sees a message and no files. To remove a person, take them out of both. Downloads are written to the function's log with the signed-in address (Workers & Pages → the project → Functions → real-time logs, or Workers Logs if enabled).

## 8. Quarterly checklist

- Regenerate and commit the credentials PDFs if services or process changed.
- Review the FAQ answers against any change in fees, timings or process.
- Export the form inboxes to CSV and archive them.
- Check Search Console for crawl errors and the sitemap status.
- Review the Netlify credit usage; batch content changes into fewer deploys if it runs tight.

## 9. Magic Layers, Deck Auditor and Chart Builder (local tools for deck work)

`tools/magic-layers/` holds a desktop tool that turns flattened slides, PDFs and picture decks into editable layers and exports an editable PowerPoint. It runs on your own computer and is not part of the website: start it with `start.bat` (Windows), `start.command` (macOS) or `./start.sh` (Linux). Instructions, limits and the optional AI assist are in `tools/magic-layers/README.md`. Changes to it do not trigger a website build.

The same app has a second tab, **Deck Auditor**: open a finished deck before it goes to a client and it lists figures that disagree, totals that do not add up, titles that are labels, draft markers, stray fonts and stretched pictures, and it compares the deck with its previous version to produce a change log. Make it the last step before every delivery; the report it saves can go in the engagement file.

The third tab, **Chart Builder**, makes the charts: paste a range from Excel, choose the chart type, write the action title and source line, and export a slide with a native PowerPoint chart in the house style. It warns when the figure in the title is not in the data.

Before a deck with numbers goes out, open the Deck Auditor's **Sources** tab and load the client's Excel model (or the report the deck must agree with). Figures that differ from the source are listed with the cell they should match.

The Auditor's **Fix…** button repairs the mechanical findings (stray fonts, title size and position, stretched pictures, empty placeholders) and saves a corrected copy next to the original, which is left unchanged. Check the corrected slides in PowerPoint before sending.

### Delivering a Deck Audit

The offer page is at `/en/strategic-storytelling/deck-audit/` (Indonesian: `/id/storytelling-strategis/audit-dek/`). Requests arrive like any other form, with the subject ending in `deckAudit`.

1. Reply with the fee and a start date. To publish the fee on the page, fill `offers.deckAudit.price` in `site.config.json` (both languages); leave it empty to quote case by case.
2. Open the deck in the Deck Auditor. If the client sent a model or source document, add it under **Sources**.
3. Go through every finding. Set aside the ones that are not issues. Open a finding and write a note where your judgement adds something.
4. **Report → Client report…**: the report language (English or Bahasa Indonesia), who it is for, your overall view, the page you would rebuild first and why. Write your notes in the same language. Save, open the file, print to PDF (A4).
5. For a quarterly client, open last quarter's released deck with **Compare → Last quarter's deck** before writing the report: figures for earlier periods that changed without a note become findings, and the report gets a "Since last quarter" section. Fill in the results period in the report form.
6. Send the PDF and hold the readout. Keep the tool's AI assist off for client files, because the page tells clients their deck is not uploaded to an outside AI service (the full rule is in section 10).

The sample reports on the site (`src/root/downloads/deck-audit-sample-en.pdf` and `-id.pdf`) come from the tool's own sample deck. To refresh it after the report design changes, open the sample deck, add the sample model as the source, write the notes, and save the client report with the client named as an invented company.

### The free deck check (lead tool)

Address: `/en/strategic-storytelling/deck-check/` (Indonesian: `/id/storytelling-strategis/cek-dek/`). A visitor drops a deck and sees the counts and the first three findings; the deck never leaves their browser. It uses the same rules as the Deck Auditor, so a rule fixed in the tool is fixed on the site at the next deploy.

It is live since 7 December 2026: the Deck Audit page and the footer link to it and search engines may index it. Before the switch it was run on 17 published decks from four listed companies (826 pages, PDF), and every kind of false alarm found was fixed and turned into a test. To take it back out of view, set `tools.deckCheck` in `site.config.json` to `"preview"` (the address still works, but nothing links to it and it is not indexed) or `"off"` (the page is removed).

What that run does not cover: no PowerPoint file from a real company has been through it yet, and the four companies are two banks and two miners. When a visitor or a client reports a wrong finding, treat it as the next test case.

Among findings of the same weight, the page shows first the ones that point at a single page a reader can open and see (hidden text, a page in the other language, a draft marker, two figures that disagree), then counts of a habit (no source lines, title sizes).

If a finding is wrong on a real deck, note the slide and the wording and pass it on: the fix goes into `tools/magic-layers/app/js/audit/` and reaches both the tool and the site.

### From a brief to a proposal

Briefs from the website (Contact → Send a one-page brief) arrive by email with a `brief_code` line. In the tool suite, **Proposals → Import brief**, paste the code (or the whole email), check the offer, write the subject in the second language if the letter is bilingual, and enter the fee. If the brief says the work involves information not yet public, run the conflict check and send the NDA before asking for files. Acceptances arrive by email with the proposal reference in the subject; reply to confirm and raise the first invoice.

### Writing a proposal

Open the tool suite and choose **Proposals**. Pick the offer, the language (bilingual for Indonesian clients), fill in the client, the subject and the fee, and read the list above the preview until only warnings you accept remain. **Print / PDF** for the client; **Word** when counsel or the client wants to mark it up. Each proposal keeps its reference (MA/P/year/month/number) and can be reopened from **Recent proposals** on the same computer.

Before the first one goes out, have counsel review the standard terms: save any proposal as Word and send it with the questions listed in the tool's README (Proposals → Before the first proposal goes out). Put the final wording into `tools/magic-layers/app/js/proposals/terms.js` in both languages and tick **The standard terms have been reviewed by our counsel** in Settings; until then every document is marked as a draft.

### Running the benchmark study

1. Decide the sample before downloading anything, and write it down: which companies (for example the LQ45 constituents), which document (the public-expose presentation), which dates.
2. Download the decks as published (IDX website, *Keterbukaan Informasi*, search "public expose"; the presentation is usually attached as a PDF). Keep them in one folder.
3. Open the tool suite, **Benchmark** tab: add the folder's files, fill in the title, the period and how the decks were chosen.
4. Read the bars against a few decks before publishing: open two or three decks with high counts in the Deck Auditor and check the findings are real. Write "Our reading" only from figures the report shows.
5. Save the report, print to PDF, and keep the key file (which code is which company) inside the firm. Never publish the key or name a company.

### Deck uploads (secure attachment on the deck forms)

Visitors can attach a deck (PowerPoint or PDF) to the Deck Audit form and the deck-review form on the contact page. The file goes to a private Cloudflare R2 bucket through `functions/api/upload.js`; the form email carries only its reference (for example `UP-20261128-a1b2c3d4e5 (FY25-board.pptx, 12.4 MB)`). Uploads are **off** until the steps below are done, and the privacy policy's paragraph on uploads appears only once they are on.

Setting it up (once):

1. **R2.** Cloudflare dashboard → R2 Object Storage. Cloudflare may ask for a payment method before R2 can be used, even within the free allowance (at the time of writing 10 GB stored per month; check Cloudflare's R2 pricing page). With the 60 MB limit and the 30-day deletion rule below, a firm's volume stays far inside it.
2. **Bucket.** Create a bucket, for example `metanoia-decks`. Leave public access off.
3. **Deletion rule.** Bucket → Settings → Object lifecycle rules → add a rule for the prefix `decks/` that deletes objects 30 days after upload. This must match `uploads.retentionDays` in `site.config.json`, because the forms and the privacy policy promise it.
4. **Binding.** Workers & Pages → `metanoia-advisory` → Settings → Bindings → add an R2 bucket binding: variable name `DECKS`, bucket `metanoia-decks` (Production).
5. **Bot check (recommended).** Cloudflare → Turnstile → add a widget for `metanoiaadvisors.com` (managed mode). Put the site key in `uploads.turnstileSiteKey` and the secret key in the Pages project's variables as `TURNSTILE_SECRET` (encrypted).
6. **Rate limit (optional).** Security → WAF → rate limiting rule for the path `/api/upload`, for example 10 requests per 10 minutes per IP. The free plan includes one rule.
7. **Switch on.** Set `uploads.enabled` to `true` (or ask Claude) and push. Send yourself a small PDF through the Deck Audit form and find it in the bucket.

Finding a file: R2 → `metanoia-decks` → Objects → `decks/<date>/` → the object whose name starts with the reference in the email → Download. Delete it once the work no longer needs it; the rule deletes it after 30 days regardless. Never forward client files to consumer AI tools.

### Publishing insights yourself (the content editor)

The site has its own editing screen at **www.metanoiaadvisors.com/admin/** (Sveltia CMS, free, served from the site). It edits the insight files in this repository; every save is a commit to `main`, and Cloudflare publishes it a few minutes later. Articles with **Draft** ticked stay off the public site.

Signing in (once per browser):

1. On GitHub: Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token. Resource owner `labsmetanoia`; Repository access: only `Metanoia-Advisory`; Permissions: **Contents: Read and write**. Choose an expiry (90 days is sensible) and copy the token. If GitHub says the organisation does not allow fine-grained tokens, an owner of `labsmetanoia` allows them under the organisation's settings (Personal access tokens).
2. Open `/admin/`, choose **Sign In Using Access Token** and paste it. The token stays in that browser; sign out on a shared computer, and revoke the token on GitHub if a device is lost.

Publishing a draft: open it under Insights, read both languages, edit what needs editing, untick **Draft**, **Save**. Check the article on the site after a few minutes.

Writing a new one: open a similar insight → the ⋮ menu at the top → **Duplicate**. Change the file name, **both** web addresses (English and Indonesian), both titles, the date and the text, then Save. Two articles may not share a web address: if they do, the site's build stops at the clash and the live site keeps its previous version until it is fixed. The editor holds search descriptions to 155 characters and summaries to 400, as the build does.

What not to publish: statistics, client results or quotations without a source and permission. Illustrative examples are marked as illustrative.

## 10. When AI may be used on a document

The rule, adopted 7 December 2026. It is the same sentence in the engagement terms (`tools/magic-layers/app/js/proposals/terms.js`), the privacy policy, the FAQ and the express-service page; change them together.

| The document is | Examples | AI |
| --- | --- | --- |
| Published | A deck on the IDX website, last year's annual report, the firm's own material, the decks in a benchmark | May be used |
| A client's confidential material that is not price-sensitive | A board paper on an internal project, a template, a workshop deck | Only with the client's written consent in the engagement terms, through a business AI service under a data-processing agreement. Never a consumer chat tool |
| Unpublished results or other inside information | This quarter's deck before release, a draft annual report, anything on an insider list | Never. The software checks run on the firm's computer or in the client's browser, and that is the service |

Three rules hold in every class:

1. AI may point, pair, draft and explain. It does not produce a figure, change a figure or give a view on a security.
2. A person reads everything an AI tool drafts before it leaves the firm, and reconciles every figure to its source.
3. If a client needs its data to stay in Indonesia, the answer is the service without AI. The December 2026 research found no AI provider the firm could use that guarantees processing inside the country.

In practice: the Deck Audit, the quarterly audit and the results retainer run without AI. The express service is the only offer that uses it, and its page says so; do not sell it for results decks. The tool's AI buttons stay hidden until a key is added to its `.env` file, so the default is the rule.

## 11. The zero-cost rule

The site and the tools are built to run at no cost, and nothing should change that without a decision. `npm run build` ends with a cost check (`scripts/check-costs.mjs`) that prints a warning in the build log when a setting that can lead to a charge is switched on.

| Service | What it does here | Free allowance | At the limit | What keeps it free |
| --- | --- | --- | --- | --- |
| Cloudflare Pages | Hosts the site | 500 builds a month; pages served without limit | Builds wait for the next month | Nothing to do |
| Pages Functions | The upload and portal endpoints | 100,000 requests a day on the free plan | Requests fail until the next day; no charge | Stay on the Workers **Free** plan. Do not subscribe to Workers Paid |
| Cloudflare R2 | Stores uploaded decks and portal files | 10 GB stored a month, with free downloads | **Charged** beyond the allowance | Off today (`uploads.enabled` and `portal.enabled` are false). If switched on: keep the 30-day deletion rule, and add a billing notification for R2 (Notifications → usage-based billing) at the lowest amount |
| Cloudflare Access | Client sign-in for the portal | Free up to 50 users | A paid plan is needed beyond that | Keep to named client contacts |
| Cloudflare Web Analytics, Turnstile | Visitor counts; bot check on uploads | Free | Not applicable | Nothing to do |
| Web3Forms | Delivers the forms by email | The free plan's monthly submission limit | Submissions stop being delivered; no charge | Check the inbox count once a quarter |
| GitHub | The repository and the build check | Free for a public repository | Not applicable | Keep client material out of the repository, as now |
| Sveltia CMS, the desktop tools | Editing insights; all deck work | Free; they run from the site and on your computer | Not applicable | Nothing to do |
| Anthropic API | The optional AI buttons in the desktop tool | None: charged per use | Not applicable | No key, no cost. If a key is ever added: prepaid credit with automatic top-up off |
| Plausible | An alternative analytics service | None: a paid subscription | Not applicable | Leave `analytics.plausibleDomain` empty |
| Netlify | The fallback host | Monthly build credits | Deploys are skipped | Do not add credits; the site does not depend on it |

What this rule cannot make free: the yearly renewal of the domain name, and counsel's time. Everything else on the roadmap is designed to stay inside the allowances above:

- **A client workspace** uses the portal that is already built: Pages Functions, R2 and Access, all inside their allowances at the firm's size.
- **Unpublished results never need a server.** The figure register for a client is a file the firm and the client hold, read by the desktop tool or in the browser. That avoids both a storage bill and a security test.
- **A benchmark** runs on the desktop tool without AI.
- **Before adding any service**, read its price page for the word "overage" or "usage-based". A free plan that stops at its limit is safe; one that bills past it needs a notification first.

