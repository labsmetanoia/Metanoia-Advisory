# Magic Layers, Deck Auditor, Chart Builder, Proposals and Benchmark

Five desktop tools for Metanoia Advisory's Strategic Storytelling & Corporate Communications work, in one app that runs on your computer. Files are not uploaded anywhere.

- **Magic Layers** takes a flattened slide (a screenshot, an exported image, a PDF page, a PowerPoint made of pictures) and separates it into editable layers: live text boxes, shapes, lines and pictures on a repaired background. The result is edited in the app or exported as a normal, editable PowerPoint.
- **Deck Auditor** reads a finished PowerPoint or PDF and checks it against the firm's three promises before it goes out: consulting structure, executive-grade design, numbers that match. It also compares two versions of a deck and writes the change log.
- **Chart Builder** turns a range pasted from Excel, a workbook or a CSV file into native, editable PowerPoint charts in the house style, with the action title, unit line and source line in place.
- **Proposals** turns an enquiry into a proposal and engagement letter in Indonesian, English or both side by side, ready to print to PDF or to save as a Word file for counsel.
- **Benchmark** audits a set of published decks one by one and turns the results into an anonymised study: the share of decks with each kind of finding, ready for an insight piece.

Switch between them with the tabs at the top left.

![A flat slide separated into text, shapes and pictures](docs/editing-text.jpg)

## Start it

You need Node.js (free, any version from 18 up). If it is not installed, get the LTS version from https://nodejs.org.

| Computer | How to start |
| --- | --- |
| Windows | Double-click `start.bat` |
| macOS | Double-click `start.command` (the first time: right-click, Open, to get past Gatekeeper) |
| Linux | Run `./start.sh` |

The app opens in your browser at http://localhost:4517. Keep the small terminal window open while you work; close it to stop the app. Use a current Chrome or Edge (Firefox should work too).

If you received the app as a zip file, everything it needs is inside and it works offline from the first start. If you took it from the repository instead, the first start downloads its libraries once (about a minute); after that it works offline.

## Use it

1. **Open** a file: drag it onto the window, press Open, or paste an image from the clipboard. "Try the sample slide" shows the idea in ten seconds.
2. **Layers are created** automatically for the first page (5 to 10 seconds for a slide). For a deck, press "Analyse all" above the page list, or do pages one at a time.
3. **Edit**: click to select, drag to move, drag a handle to resize, double-click text to rewrite it. The panel on the right changes font, size, weight, colour, alignment, spacing, corner radius and order. The list on the left hides, locks, renames and reorders layers.
4. **Export** (top right): PowerPoint with live text boxes, native shapes and pictures; a layered Photoshop file; SVG; PNG; or a project file (`.mlayers`) to continue later.

### What it reads

| Input | What happens |
| --- | --- |
| PNG, JPG, WebP, GIF, BMP | Text is read by OCR (English, Indonesian, or both) and rebuilt in the closest typeface on your computer |
| PDF, any number of pages | The PDF's own text is used, so wording and sizes are exact; only the typeface is matched |
| PPTX whose slides are pictures | Each picture slide becomes a page; export returns an editable deck |
| `.mlayers` | A saved Magic Layers project |

### Tools

| Tool | Key | Use |
| --- | --- | --- |
| Select | V | Select, move, resize. Shift-click or drag a rectangle to select several. Alt while dragging switches snapping off |
| Text | T | Click to add a text box in the slide's own style |
| Lift | L | Drag a rectangle around anything still stuck in the background or in a picture; it becomes its own layer and the gap behind it is repaired |
| Hand | H or Space | Move around. Ctrl + wheel zooms |
| Original | hold `\` | Compare with the file as it came in |

Other shortcuts: arrows nudge (Shift: 10 px), Ctrl+Z / Ctrl+Y undo and redo, Ctrl+D duplicate, Delete removes, `[` and `]` change the order, Enter edits the selected text, Ctrl+S saves the project, Ctrl+E exports PowerPoint.

### Getting the best result

- **The Analyse menu** sets the text language, the level of detail (Simple gives fewer, larger layers; Detailed pulls out small elements) and a slower, more thorough text search for dense slides.
- **A logo or icon was turned into text?** Select it and choose "Convert back to picture".
- **Something was left in the background?** Use the Lift tool.
- **Typefaces.** Text is matched against the firm's fonts (Fraunces, Inter, Cormorant Garamond, Manrope are built in) and the fonts installed on your computer. "Apply brand fonts" in the right panel resets a whole page to the house typefaces in one click.
- **PowerPoint fonts.** PowerPoint uses the fonts installed on the computer that opens the file. Install Fraunces and Inter (free from Google Fonts) to see the deck as designed, or choose "PowerPoint with Office fonts" when the file goes to someone without them.
- **Higher resolution reads better.** A slide exported at 1920 px or wider gives cleaner text than a small screenshot.

## Deck Auditor

Open a `.pptx` (full audit) or a PDF (wording, figures and titles), or press "Try the sample deck" to see a deck with known flaws being caught. Nothing needs to be configured.

![The audit overview: findings by pillar](docs/auditor-overview.jpg)

| Pillar | What is checked |
| --- | --- |
| Numbers that match | The same metric and period shown with different values on different slides, in text, tables or chart data. Table totals and total columns that do not equal the sum of their parts. Shares and pie charts that do not make 100%. A growth rate that does not follow from the two figures next to it. A figure in a title that is not in the chart or table below it. Data slides without a source line. English and Indonesian number formats (1,250.5 and 1.250,5) are both understood |
| Consulting structure | Titles that name a topic instead of stating a conclusion; missing, duplicated and over-long titles; no executive summary near the front; no page that states the decision or next steps; slides with more than 150 words; a slide in the other language |
| Executive-grade design | Draft markers left in (TBC, Lorem ipsum, xx%, [brackets]); stray typefaces; title size and position that change from slide to slide; pictures stretched out of proportion or too coarse for their size; text below 9 pt; content past the slide edge; text breaking the left margin; empty placeholders; missing page numbers |

How to work with it:

- **Findings** are on the right, sorted Fix, Check, Polish. Click one for the detail and the slide numbers; click a slide number to see the slide with the area outlined. "Set aside" removes a finding you have judged not to be an issue; it leaves the report.
- **Storyline** lists every title in order with a verdict, which is the "read the titles alone" test. "Copy the titles" puts them on the clipboard.
- **Numbers** is a ledger of every figure that appears more than once, disagreements first, with a search box.
- **Sources** checks the deck against its source of truth: see "Source Check" below.
- **Compare** opens the previous version of the deck. Slides are paired even when pages were added, removed or moved; every change to wording and figures is shown, and "Copy the change log" gives a text version to send to the client.
- **Compare** also takes **last quarter's deck**. Then it matches the figures for periods that both decks report (Q2 25 in a Q3 25 deck, FY24 in both) and lists any that changed without a note such as "restated" or "revised", as findings to fix. Sentences that compare two periods ("Rp 15.0 tn in Q3 25 against Rp 13.9 tn in Q2 25") are read figure by figure, each with its own period. The client report then gets a **Since last quarter** section: the automatic findings this quarter against last quarter, and the figures that changed. Fill in **Results period** in the client report form (for example "Q3 2025") to show it on the cover.
- **Fix…** repairs the findings that have a mechanical remedy and saves a corrected copy: see "One-click fixes" below.
- **Report** saves the client report (see below), a working report for your own use, the findings as a spreadsheet, or the change log.
- Tick "This is a Metanoia deck" on the Overview to flag every typeface other than the house fonts.

### Client report

The findings list is a working tool. The client report is the document you hand over: the same findings, with your judgement around them.

1. Go through the findings. **Set aside** the ones that are not issues; they are left out of the report.
2. Open a finding and type in **Note for the client report** where you have something to add: which figure is the right one, a suggested title, what to ask the finance team.
3. **Report → Client report…** Choose the report language (English or Bahasa Indonesia), then fill in who it is for, your overall view, and the one page you would rebuild first and why. Leave "Our view" empty and the report states the counts instead.
4. **Save the client report.** It is a single HTML file; open it and print to PDF (A4).

![Client report details](docs/auditor-client-form.jpg)

The report has a cover, your view, the points to fix before the deck goes out, the page to rebuild first, every open finding by pillar with what to do about it and your note, the figure-by-figure reconciliation if you added a source, the storyline title by title, the changes since the previous version if you compared one, and a closing section on how the review was done and what it does not cover.

![Client report](docs/auditor-client-report.jpg)

In Bahasa Indonesia the headings, the findings and the "what to do" lines are all restated in Indonesian; text quoted from the deck stays as the deck has it, and your own notes are printed as you typed them, so write them in the report's language. The tool itself stays in English.

Notes and client details are kept in this browser per file name, so you can close the tool and continue later. They are not written into the deck. Finished examples in both languages, on an invented company, are on the website as `src/root/downloads/deck-audit-sample-en.pdf` and `deck-audit-sample-id.pdf`.

### One-click fixes

![Choosing what to repair](docs/auditor-fix.jpg)

Press **Fix…** (PowerPoint files only). The findings that can be repaired without a decision are listed with a tick box each; untick any you want to leave, then press "Save the corrected copy". A file named like the original with " - fixed" added is saved, and the app switches to that copy so you see what remains. The original file is never changed.

| Finding | What the fix does |
| --- | --- |
| Stray typefaces | Text in a stray typeface is set to the deck's own body typeface (titles to its title typeface); with "This is a Metanoia deck" ticked, to the house fonts |
| Title in another size | The title is set to the size the other titles use. A title PowerPoint has shrunk to fit is left alone: it needs shortening, not resizing |
| Title out of place | The title is moved to where the other titles start |
| Stretched pictures | The picture keeps its place and size and is trimmed to its frame instead of being squeezed, so a little of its edges is cropped |
| Empty placeholders | Deleted |

Everything else (wording, figures, sources, draft markers, low-resolution pictures) needs a decision and is left as a finding. The Compare tab shows the corrected copy against the original. Look through the corrected slides in PowerPoint before sending: a moved title can meet other content, and a trimmed picture can lose something at its edge.

### Source Check

Open the **Sources** tab and choose the file the figures came from: the client's Excel model (`.xlsx`) or a CSV export, or a second document that must say the same thing, such as the annual report or a press release (PDF, Word `.docx`, or another PowerPoint). Several sources can be open at once. With the sample deck, "Use the sample model" shows it working.

![Every figure in the deck looked up in the Excel model](docs/auditor-sources.jpg)

Every figure in the deck is looked up in the source and gets one status:

| Status | Meaning |
| --- | --- |
| Confirmed | The source holds the same value under labels that agree (the row and column heads in a workbook, the sentence or table in a document). Amounts are matched across scales, so a model in Rp million confirms a deck in Rp trillion, and rounded to the precision the deck shows |
| Differs | The source holds the same metric and period with another value. These become "Fix" findings, with the cell reference or page |
| Derived | A percentage that equals the growth between two values in a row of the model, or a row's share of the total |
| Value found | The number is in the source, but under labels that could not be matched. Look before relying on it |
| Not found | Nothing in the source corresponds. The figure may be calculated, come from elsewhere, or be worded differently there |

The results join the findings list and the audit report. Keep in mind: matching is by labels, so a model with terse or coded row names confirms less; a workbook's formula cells are read from their last saved result; and when the source is a document that covers only part of the deck, many "not found" figures are expected.

What to keep in mind:

- The checks find patterns, not meaning. Figures are matched by the words around them, so now and then two different metrics are paired, or the same metric worded differently on two slides is missed. A finding is a prompt to look; a clean report does not replace a read-through.
- A chart pasted as a picture has no data to read. Run such slides through Magic Layers first, or audit the source file.
- The slide preview is a layout sketch built from the file (text, tables, pictures, chart data). It is for locating a finding, not for judging the design. PDFs are shown exactly.
- **Two languages in one file.** Many listed companies publish one PDF with the Indonesian pages followed by the same pages in English (or the reverse). The Auditor recognises this when both parts are a real share of the deck, says so at the top of the report, and reads each part in its own language: titles, number formats ("1.250" is a thousand in the Indonesian part and a decimal in the English part) and repeated titles are judged within a part, and a page left in the other language of its part is a finding. It does not yet compare the two parts with each other.
- **Text hidden under a picture (PDF).** A PDF can still carry text that a picture was placed over: usually an earlier version of the slide, sometimes with an earlier figure. It cannot be seen, but anyone can find it by searching or copying the page. The Auditor leaves such text out of the checks (so an old figure under a photo is not reported as a mismatch with the visible one) and reports it as its own finding. It decides by the picture's transparency, so a title that shows through the clear part of an overlay is read normally.
- **One breakdown shown once per book.** A run of pages under a shared heading ("Loan detail: corporate loan", "Loan detail: SME loan" …) shows the same shares for a different book on each page. These are not compared with each other; two pages about the same book that disagree still are, and the finding names only the pages that disagree.
- **Contents and contact pages.** A page that opens with "Table of contents", "Daftar isi", "Contact" and the like needs no title, even when the PDF reader finds none.
- Disclaimer pages, closing pages ("Thank you", "Terima kasih") and an agenda repeated before each section are not judged as content pages.
- A PDF has no placeholders, tables or chart data, so totals, chart figures and typefaces are checked only in the PowerPoint file. Portrait PDFs are read as reports and the slide rules for density and type size are skipped.
- Old `.ppt` files must be saved as `.pptx` first.

### The same rules on the website

The website's free deck check (`src/pages/deck-check.njk` in the repository) runs these same modules in the visitor's browser: `pptx.js`, `pdfdeck.js`, `numbers.js`, `checks.js`, `id.js` and the action lines from `report.js` are copied into the site at build time. A change to a rule here changes the website at its next deploy, so run `npm test` here and `npm run test:deck-check` in the repository root before pushing. The headline check on the website uses `titles.js`, which reviews a pasted list of titles with the same title rule.

## Chart Builder

Open the Chart Builder tab. It starts with a sample chart; replace its data and wording, or press "+ New chart".

![A stacked chart with totals and a growth note](docs/charts-stacked.jpg)

1. **Data.** Copy a range in Excel, click the first cell of the grid and press Ctrl+V. Or press Open for an `.xlsx` workbook (pick the sheet under the grid) or a CSV file, or type into the grid. The first row holds the series names, the first column the categories; "Swap" turns the table round. Percentages, thousands separators, brackets for negatives and Indonesian number formats are understood.
2. **Chart type.** Columns, bars, stacked, 100% stacked, line, pie or doughnut, and bridge (waterfall).
3. **Wording.** Click the title, the unit line and the source line on the preview and type. The title should state the conclusion the chart proves.
4. **Options.** Highlight one bar or one series in gold and mute the rest; order bars by size; number format and unit; a growth note (change from first to last, or CAGR); values on or off.
5. **Export.** PowerPoint (this chart, or all charts as one deck), PNG or SVG. Save keeps the whole set as a file; the set is also kept in this browser between sessions.

In PowerPoint each chart is a normal chart: right-click it and choose Edit Data to change the numbers, and restyle it with PowerPoint's own tools. Colours, labels and totals follow the data.

Before a chart leaves, the builder checks it and shows a warning under the preview when a figure in the title is not in the data, when pie shares do not make 100%, when a bridge's steps do not add up to its closing total, or when the title or source line is missing. Charts made here carry their data, so the Deck Auditor can check them against the rest of the deck.

What to keep in mind:

- The data is embedded in the chart, not linked to the workbook. When the source changes, paste the new range and export again, or edit the data in PowerPoint.
- The preview is close to, not identical with, what PowerPoint draws: axis scaling and label placement are PowerPoint's own.
- A bridge is built as a stacked chart with an invisible base, the usual technique. Its labels sit inside the bars, and a bridge that passes below zero is not drawn correctly.
- In a stacked chart the totals above the bars come from a hidden "Total" series: if you edit the data in PowerPoint, update that column as well. A 100% chart stores the shares, not the amounts.
- A formula cell in a workbook is read from its last saved result. Old `.xls` files must be saved as `.xlsx` first.

## Proposals

The **Proposals** tab writes a proposal and engagement letter in one document: what we will do, how it runs, what we need from the client, the fee in figures and in words, assumptions and exclusions, the standard terms and the signature blocks.

![Proposals](docs/proposals.jpg)

1. **Settings** (once): the firm's legal entity name, the signatory, payment days, notice period, how long a proposal stays open, a VAT rate if the firm charges VAT, bank details, and whether the standard terms have been reviewed by counsel.
2. **Offer**: Deck Audit, board and executive deck, business case, Indonesia entry decision pack, the four transaction offers and the two gated mandates (below), earnings-call retainer, corporate template system, annual and sustainability report, or a custom engagement. The scope, steps, client inputs, assumptions, exclusions and payment schedule fill in from the offer, in wording taken from the service pages on the website. Edit any of them for this client.
3. **Language**: Bilingual (Indonesian on the left, English on the right, the Indonesian text prevailing), Bahasa Indonesia or English. Agreements with Indonesian parties are generally required to be in Bahasa Indonesia, so the tool warns when an English-only letter goes to an Indonesian client.
4. **Client and fee**: the client's company, contact and signatory, the subject, and the fee. The fee is never filled in for you; the field shows the working price from the business plan as a hint only. The amount is written out in words in both languages (*terbilang*).
5. The panel above the preview lists what is missing. **Word** and **Print / PDF** stay off until the client, the fee and the firm's signatory are in, and the payment schedule adds up to 100%.

**From a website brief.** The website's brief form (Contact → Send a one-page brief) emails you the client's answers with a *brief code*: a line starting `MAB1-` and ending with a full stop. **Import brief**, paste the code (the rest of the email can come along), and a new proposal starts with the offer, the client, the subject, the language and a situation drafted from the brief. If the client ticked that the work involves information not yet public, the list above the preview reminds you to run the conflict check and send the NDA first.

**Online acceptance.** Once the terms are reviewed by counsel, the acceptance section names the website's acceptance page with the proposal's reference filled in (Settings → Website for online acceptance; empty leaves it out). The client confirms there with their title, invoicing details and two declarations; the email arrives with the reference in its subject.

Each proposal gets a reference (MA/P/year/month/number) and is kept in this browser; **Recent proposals** reopens the last thirty. Nothing is sent anywhere.

**Before the first proposal goes out.** The standard terms in `app/js/proposals/terms.js` are a working draft. Until **The standard terms have been reviewed by our counsel** is ticked in Settings, every document says on its cover and in its footer that it is a draft for review by counsel. Save any proposal as Word and send it to counsel with these questions: the legal entity that signs; the liability cap; tax wording (VAT, withholding); the prevailing language; how disputes are settled (court or arbitration, and where); stamp duty (*meterai*) on signed copies; acceptance by email; and the notice period. Put counsel's final wording into `terms.js` in both languages, then tick the box.

### Status and the business-case offer

Each proposal has a **Status** section: Draft, Sent, Won, Lost (with the reason: price, timing, scope, another firm, no decision) or Withdrawn, with the date. Won proposals are kept in the saved list for good. The **Business case and feasibility study** offer builds a model to the modelling standard, an assumptions book, a memo and the board or lender paper; its exclusions keep investment recommendations on securities and capital-market valuations out of scope.

### Indonesia entry decision pack

A fixed-fee offer for foreign companies deciding whether and how to enter Indonesia: market assessment, a regulatory and licensing map prepared with a named law firm, entry options compared, the business case to the modelling standard, and a board paper with a first-year plan. Legal opinions, company set-up and representation are left to the partners.

### Transaction offers

Four fixed-fee offers that prepare for a transaction, from the December 2026 M&A assessment. None of them runs a sale, contacts buyers or targets, or recommends securities: a sale process or a buy-side approach is a separate engagement with its own proposal (a mandate, below). Each one's exclusions keep valuation reports and fairness opinions with a licensed appraiser (KJPP), legal work with a law firm, and audit-grade due diligence with a public accounting firm. The fee field has no working price yet: prices are on hold.

- **Sell-side readiness package**: information-quality review, normalised financials and a model, an indicative price range for the shareholders' own decision (not a valuation report), equity story, information memorandum and teaser in both languages, data-room index, a longlist of plausible buyers, and a board paper with the options.
- **Deal documents for an adviser (white-label)**: information memorandum, teaser and management presentation under a securities house's or M&A adviser's name, with a figure register. The regulated adviser role on listed-company deals stays with them.
- **Succession and exit-options board pack**: the shareholders' objectives, options from family handover to full sale compared with an indicative value range for each, readiness gaps and a board paper. Family-governance counselling, estate planning and approaching buyers are excluded.
- **Acquisition-led entry screening**: for foreign companies that would rather buy than build: sector map, a foreign-ownership and licensing screen with a named law firm, longlist and shortlist profiles from public and purchased data, build-partner-buy comparison and an approach plan. No target is contacted without the client's written approval.

Before the first transaction proposal goes out, put the questions for counsel from the assessment (the investment-adviser boundary for private-company shares, success-fee terms, the wording of an indicative price range) to counsel along with the standard terms.

### Mandates (gated pilot)

**Sell-side advisory mandate** and **Buy-side advisory mandate** are the step after readiness work, and the M&A assessment allows them only as a pilot: from about month 7 of 2027, at most two a year, only after readiness work has sold, and only with partners in place. The firm acts for one side only.

- **Fee**: a monthly retainer for a set number of months, invoiced in advance and credited against a success fee; the success fee is a rate up to a transaction value and another rate above it (or one rate on the whole value), never below a minimum. A fixed completion fee is a minimum with no rate. No rate or amount is filled in.
- **Disclosure**: the letter lists every fee, defines the transaction value, works the fee and the credit through at an example value if you enter one, and states that the firm takes no fee, commission or referral payment from any other party.
- **Terms**: the no-success-fee clause becomes "Success fee and acting for one side", with a tail period (default 12 months) for transactions completed afterwards with parties introduced during the engagement; a clause on approaches (identified parties only, written approval, identity and beneficial-owner checks, never holding the parties' money); and termination keeps the success fee alive.
- **Gate**: the letter cannot be produced until four boxes are ticked: the conflict check (one side only), the client's identity and beneficial owners, the partners named (law firm, public accounting firm, KJPP, and a licensed securities company if a listed company is involved), and professional indemnity insurance. It stays a draft until **The mandate terms have been reviewed by our counsel** is ticked in Settings as well as the standard terms, and a third mandate won in the same year is flagged.
- **Invoices**: the retainer months, then, once **Transaction value at completion** is entered, the success fee less the retainer actually invoiced for that proposal.

### Results calendar for a retainer

On an **Earnings-call retainer** proposal, **How it runs** has **Fill the results calendar**: choose the client's financial year end and the schedule lists the full-year, first-quarter, AGM and public-expose, half-year and nine-month decks in the twelve months from the proposal date, with the latest date for each under the usual reporting calendar (the same rules as the disclosure calendar and the Pipeline). The set-up and review steps are kept, and an assumption says the dates follow the client's own release dates.

### Invoices

Once a proposal is accepted, **Invoice** (Proposals tab) issues one invoice per instalment, or per month for a retainer: numbered INV/YYYY/MM/NNN from a counter in Settings, dated, with the due date from the payment days, in Indonesian, English or both, with the amount in words, VAT when a rate is set in Settings, a request for the PPh 23 withholding slip, and, when VAT is charged, a note that the Faktur Pajak is issued separately in the tax system. It will not save until the firm's legal name, address and bank details are in Settings. Save it, open it and print to PDF. Issued invoices are listed in this browser so the numbers stay in sequence, and an instalment already invoiced is marked.

## Benchmark

The **Benchmark** tab runs the Deck Auditor over many decks and counts the results, for a study such as "what 40 public-expose decks tell investors".

![Benchmark](docs/benchmark.jpg)

1. Collect the decks yourself, as published (for public-expose decks: the IDX website, *Keterbukaan Informasi*, searching for "public expose"; the presentation is usually attached as a PDF). Keep a note of which companies, which documents and which dates.
2. **Add decks** (or drop them on the list). Each is read and audited on this computer, then dropped: only its figures are kept, in this browser, so a study can grow over several sittings. Picture-only or scanned files are listed as unreadable and left out.
3. Fill in the title, the period and **How the decks were chosen**. The report prints that text, and stays off until it is filled in: a benchmark is only as good as its stated sample.
4. **Report** saves the study as HTML (print to PDF): four headline figures, then for each pillar the share of decks with each kind of finding, the spread of action titles, the sample's profile and how it was done. **Our reading** is optional and printed as you write it; write only what the figures support.

The report and **Figures (CSV)** name no file, company or slide text. Each deck is a code (D01, D02, …) in an order unrelated to the file names; **Key (CSV)** links codes to files and is for the firm only. Checks that need a PowerPoint file (typefaces, pictures, placeholders) are counted only against PowerPoint decks, and the summary and decision-page checks only against decks of eight slides or more; each bar says what it was counted against. The figures are automatic findings, not reviewed one by one, and the method section says so.

**Website figures** saves the same aggregates as a small data file for the website's flagship article (only counts, shares and the measure names in both languages; no file names, codes or slide text). To publish them: in the GitHub repository, open `content/benchmarks/`, choose **Add file → Upload files**, upload the file and commit. Then, in `/admin/`, open the flagship insight and enter the file name (without `.json`) under **Benchmark figures**. The article shows the figures after its text. The website refuses any file that holds anything other than what this button writes, so a wrong file stops the build instead of going public. Write the article's method section to match how the study was actually done.

## Pipeline

The **Pipeline** tab keeps the list of listed companies the firm wants to work with: who to contact, the stage, the next action and its date, and a log of each touch. Nothing is sent anywhere: the list lives in this browser on this computer.

Each company's financial year-end gives its reporting calendar, from the same rules as the website's disclosure calendar: full-year results, annual report, AGM and public expose, half-year and quarterly results. Those are the moments a company is writing a deck for investors, so they are the reason to get in touch, and the tab suggests a date to approach by (eight weeks before the deadline by default; change it under **Settings**). The dates are marked indicative until the rules behind them have been checked against the regulations; confirm a company's own dates before relying on them.

- **This week** (left): overdue and upcoming next actions, companies at Target or Researched whose next window says "approach now", and open companies with no next step.
- **This month**: notes you logged, and companies moved to Contacted, In conversation, Proposal sent and Won this month. Set monthly targets under **Settings** to see progress against them. Imported companies and automatic stage notes do not count.
- **Outreach cadence**: in a company's dialog, **Approach sent today** records the approach, moves the company to Contacted and sets a follow-up five working days later; **Follow-up 1 sent today** sets the second for day 12 after the approach; **Follow-up 2 sent today** closes the sequence with a prompt to park the company or try another contact. Press Save to keep it. The follow-ups appear under This week when they fall due.
- **Import**: a spreadsheet saved as CSV with a header row. Only **Company** is required; **Code**, **Sector**, **Year end month** (12, Dec, Desember), **Contact**, **Role**, **Email**, **Phone**, **Source**, **Stage**, **Next action** and **Next date** (DD/MM/YYYY or YYYY-MM-DD) are read when present, in English or Indonesian, comma- or semicolon-separated. Companies already in the list (same code, or same name) are not added twice; lines that cannot be read are listed. **Spreadsheet template** gives an empty file with the columns.
- **Export**: **Backup** (everything, to restore here or on another computer with Import → Restore a backup), **Spreadsheet (CSV)** with each company's next window, and **Calendar of next actions (.ics)** for Outlook or Google Calendar.

The header turns red until a backup has been saved since the last change: browser storage can be cleared, so save a backup now and then and keep it on the firm's drive. It holds contact details; treat it like the firm's address book.

If the website's rules change (`src/assets/disclosure-calendar/calendar.js`), copy the file to `app/js/pipeline/calendar.js`; the website's tests fail until the two match.

## Deals

The **Deals** tab is the transaction workflow from the December 2026 M&A assessment, built from what the firm already has rather than a platform: one record per sale or acquisition, with four parts.

- **Overview**: a code name (it appears on exports and file names), sell-side or buy-side, the client, the proposal reference, the stage (Preparation, Approach, Information shared, Indications, Due diligence, Binding offers, Signed, Completed, On hold, Withdrawn), the next action and a log.
- **Buyers or targets**: the register the assessment calls the "spreadsheet buyer register". Each party has its type, country, source and why it fits, scores of 1 to 5 on five criteria (weights editable per deal) and a fit score, and the gates. The status list enforces them: a party cannot be marked **Contacted** until the client's written approval is dated, or **Information shared** until an NDA is dated and the identity and beneficial-owner checks are ticked (for a buyer, also the ability to pay). A party recorded past a gate without them is listed on the left until it is fixed.
- **Price range**: the normalised EBITDA, revenue or net profit, net debt and other adjustments, and the comparables with their multiples and sources. The range is the lower quartile, median and upper quartile of the multiples; it warns on fewer than three comparables, an unsourced multiple or a wide spread, and carries the label "indicative, not a valuation report" in both languages.
- **Data request**: the first request to the company in 26 items across corporate, financial, tax, commercial, people, licences and assets, each tracked as requested, received or not applicable; it prints in both languages side by side.

The left panel lists the deals, what is overdue or due this week, and the rules for AI and data in transaction work: unpublished results and other inside information in no AI service; other client files in an AI service only with the client's written consent, through a business service under a data-processing agreement; every AI-produced figure reconciled to source by a person; every drafted section checked with the Deck Auditor and a second reader; every name on an AI-assisted longlist reviewed and every party approached checked; sources on every comparable.

**Export** saves a backup of every deal, the register as a spreadsheet (CSV), the data request list to print, and the request tracker (CSV). Everything stays in this browser; a backup holds confidential deal information, so keep it in the firm's restricted folder, never in this repository.

## Prospect note

The **Prospect note** tab writes a private one-page note to a listed company about its own public deck: the story its titles tell, up to three observations, the timing of its next reporting moment, and how the firm could help. It is the first message to a company in the Pipeline, and it shows what the firm sees before anyone has paid for it.

1. Pick the company from your **Pipeline** (its contact, role and next reporting window fill in), or type it.
2. **Open deck**: the company's public deck as published, PowerPoint or PDF. It is read and audited on this computer and not kept.
3. The tab offers observations from the Auditor's **structural** checks only: titles that name a topic, no summary up front, pages past 150 words, data pages without a source, no page on what comes next, pages in the other language, repeated or overlong titles. The **number checks are never used**: telling a listed company, unprompted, that its published figures do not add up is not a claim to make on an automatic reading. The first three are ticked; untick, reorder by ticking, and edit the wording of each.
4. Fill in which deck it is, where it was published, and your name. The timing paragraph uses the usual reporting deadlines, not the company's own dates; confirm the date or untick it.
5. Tick **I have opened the deck and checked each observation**: nothing can be saved until you do, and editing an observation clears the tick.
6. **Note** saves a page to print to PDF; **Word** saves an editable file; **Email text** copies the note to paste into an email. Each is logged against the company in the Pipeline.

The note says it was prepared from the public document without access to the company, that it is not an audit, and that it does not assess the company's financial information or disclosures.

## Carousel

The **Carousel** tab turns a note into pages for a LinkedIn document post (the "carousel" readers swipe through): 1080 × 1350 portrait pages in the house typefaces, a cover, one page per point and a closing page with where to read more.

1. **Import note**: choose the note's file from the website repository (`content/insights/<name>.json`), or paste its text in Markdown (`#` for the title, `##` for each section). Each section becomes a page: its heading as the headline and its first sentences as the text (a table becomes its first rows, a list its first items). The closing page links to the note and to the free headline check.
2. Edit each page on the left. The checks on the right apply the Deck Auditor's title rule: a headline that names a topic ("Three rules of thumb") is flagged, because on a carousel, as in a deck, the headlines alone should tell the story. Text past 45 words, more than ten pages, or text that does not fit the page are flagged too; text that does not fit stops the export.
3. **PDF** saves the carousel; on LinkedIn, start a post, choose **Add a document**, upload it and give it a title. **Pictures (ZIP)** saves each page as a PNG for other channels.

Switch to **Bahasa Indonesia** to draft the Indonesian version from the same note; each language keeps its own edits. Pages are kept in this browser.

## Business review

The **Review** tab tests the business model with your own records. It reads what the other tabs keep in this browser (Pipeline accounts and touches, saved proposals, issued invoices) and adds two things entered here: **days logged** per engagement (against the proposal reference) and **payments received** (date, amount, whether the PPh 23 slip came).

- **Against the 90-day plan:** approaches, conversations, audits, builds, retainers and revenue invoiced in the period, against targets you can change under **Targets**.
- **Funnel:** accounts that reached Contacted, In conversation, Proposal sent and Won, and the conversion between stages.
- **Outreach per week:** approaches and follow-ups recorded with the Pipeline's cadence button.
- **Revenue:** invoiced before VAT, collected, outstanding and overdue; the largest client's share.
- **Effective day rate:** revenue invoiced on each engagement divided by its days, by offer, against the target.
- **Audit to follow-on:** clients first invoiced for a Deck Audit who were later invoiced for other work.
- **Win rate by offer:** from each proposal's **Status** in the Proposals tab (Draft, Sent, Won, Lost with a reason, Withdrawn): proposals sent, open, won and lost, the win rate, the average fee won and why proposals were lost. The evidence for a pricing review.
- **Deliveries:** every deliverable owed on won work (a retainer's results calendar comes from its proposal; add others by hand), its due date and the date it went out; the on-time rate and anything overdue.
- **The year against the scenarios:** revenue in the last twelve months and the run rate (the last three months times four), placed between the assessment's conservative, base and optimistic scenarios.
- **Recurring revenue:** the share of revenue from retainers, and every won retainer's term; sixty days before a term ends, **Prepare renewal** opens the Proposals tab with next year's proposal drafted (same client, offer, scope and fee; the results calendar refilled for the new term).
- **Workload:** days logged by person (Log time → Who) against the working days in the period: the founder's billable share, against the 60% plan, and the bench's share.
- **Invoices and payments**, with **Invoices (CSV)** for bookkeeping; **Backup** and **Restore** for the days, payments and targets.

Each section ends with a one-line reading of what the numbers suggest.

## Brand kit

`app/brand.json` holds the house typefaces and colour swatches shown in the editor. Edit it to add colours or to change the heading and body typefaces.

## AI assist (optional)

Everything above works offline with no account. If you add an Anthropic API key, an "AI assist" button appears: Claude looks at the slide, corrects misread words, recovers text the local pass missed and gives the layers meaningful names.

1. Run `npm install` once in this folder (if you have not already).
2. Copy `.env.example` to `.env` and paste the key after `ANTHROPIC_API_KEY=`.
3. Restart the app.

With AI assist, the image of the slide you run it on is sent to the Anthropic API. The same key switches on "Review the storyline with AI" in the Deck Auditor, which sends the deck's titles and slide text (not pictures) for a partner-style comment on the argument. Nothing is sent when you do not use these buttons.

**When AI may be used (the firm's rule).** The tool is complete without a key, and without a key it costs nothing to run.

| The file is | AI assist and the storyline review |
| --- | --- |
| Published (a deck on the IDX website, last year's annual report, the firm's own material) | May be used |
| A client's confidential material that is not price-sensitive | Only with the client's written consent in the engagement terms |
| Unpublished results or other inside information | Never. The checks without AI are the service |

A key is charged per use by Anthropic. If you add one, buy prepaid credit with automatic top-up switched off, so the spend can never pass what you loaded.

## How it compares with Canva's Magic Layers

Canva announced Magic Layers in March 2026 as a cloud feature that turns a single flat PNG or JPG into an editable Canva design, with text restored as text boxes. This tool follows the same idea and goes further where the firm's work needs it:

| | Canva Magic Layers (as announced) | This tool |
| --- | --- | --- |
| Where files go | Uploaded to Canva | Stay on your computer |
| Input | One PNG or JPG | Images, multi-page PDF, picture-slide PowerPoint |
| Text from PDFs | n/a | Exact, from the file |
| Output | A Canva design | Editable PowerPoint, layered PSD, SVG, PNG, project file |
| Languages | Not stated | English and Indonesian OCR built in |
| Brand | Canva brand kit | One-click house typefaces, house colours |
| Cost | Canva plan and AI allowance | None (AI assist is off unless you add a key; then pay per use) |

Where Canva is stronger: it uses large generative models, so it can rebuild complex artwork behind objects and separate overlapping photographic elements. This tool repairs backgrounds by filling from the surroundings, which is clean on flat, gradient and lightly textured backgrounds and visibly soft on busy photographs.

## Limits to know

- OCR is not perfect. Small or low-contrast text, text inside photographs, and unusual display faces can be misread; check wording before a deck goes out. PDFs do not have this problem.
- Typeface matching chooses among fonts on your computer. If the original face is not installed, the closest one is used and the text may be a little wider or narrower.
- Charts become shapes and text, not live PowerPoint charts.
- Rotated text and text along curves stay in the picture.
- Very large pages are worked on at 2,400 px on the long side.

## Checking that it works

`npm test` starts the app on a spare port, checks that it serves correctly and runs the Deck Auditor's number and title rules. When Playwright is available it also drives the real app: it separates the sample slide, a picture deck and an eight-page PDF, edits, and verifies every export; then it audits a sample deck with fifteen planted flaws, expects exactly those fifteen findings, compares it with its previous version, reconciles it against an Excel model and a Word document, and applies the one-click fixes, expecting the five mechanical findings to be gone from the corrected file and the other ten to remain. Last, it builds five charts, exports them to PowerPoint, inspects the chart parts and runs the result through the Deck Auditor. It compares two quarters of a results deck, expecting one silently restated figure and none for the unchanged and disclosed ones, and runs the same comparison in the app. It runs a small benchmark (two decks read, a picture-only file set aside, no file names in the report). Then it fills a proposal, checks that the Word and print buttons wait for the essentials, saves the Word file and parses every part of it. The proposal kit's amounts in words, bilingual parity, draft marking and Word output are also tested without a browser.

## Files

| Path | What it is |
| --- | --- |
| `start.bat`, `start.command`, `start.sh` | Launchers |
| `server.mjs` | Local server (answers only to this computer) |
| `ai-assist.mjs`, `ai-storyline.mjs` | Optional AI endpoints (Magic Layers text check, Deck Auditor storyline review) |
| `app/auditor.html`, `app/js/audit/` | The Deck Auditor: PowerPoint and PDF readers, the checks, version compare, report |
| `app/charts.html`, `app/js/charts/` | The Chart Builder: data readers, preview, PowerPoint export |
| `app/benchmark.html`, `app/js/audit/benchmark.js`, `bench-ui.js` | Benchmark: per-deck figures, aggregates, the study report |
| `app/proposals.html`, `app/js/proposals/` | Proposals: offers, standard terms, amounts in words, the document, the Word writer |
| `app/deals.html`, `app/js/deals/` | Deals: stages, the buyer or target register and its gates, the price range, the data request list |
| `app/` | The application: interface, analysis worker, importers, exporters |
| `app/vendor/` | Bundled libraries: Tesseract OCR with English and Indonesian data, pdf.js, PptxGenJS, JSZip, ag-psd |
| `app/brand.json` | House typefaces and colours |
| `test/` | Self-test and sample files |

Trouble starting: "Port 4517 is used by another program" means something else has the port; start with another one (`PORT=4600 node server.mjs`, on Windows `set PORT=4600 && node server.mjs`). If the browser shows a blank page, check the terminal window for a message and that the browser is up to date.
