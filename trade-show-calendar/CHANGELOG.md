# Changelog

Newest run first. Each entry: what was added, changed or removed, and why.



## 2026-12-22: exhibitor re-check for January–February 2027, more Amazon/US presence

**Exhibitor figures.** I ran a quick search (3 agents, 20 searches each) on the 30 January–February 2027 shows that had no figure. Organiser pages could not be opened, so every figure comes from search snippets. **16 now have a figure** (all from the last edition; none has a 2027 count yet):
Intergift 250 (2026, brands), Pescare Show 160, IMOT about 300, Great British Shooting Show 200+, ILM about 300 brands, Negenmaandenbeurs about 180 (expected), Milano Fashion&Jewels 660 brands, MIPEL about 200 brands, Kids' Time 250, Festival International des Jeux 350 (2025), Bristol Hi-Fi Show 141 brands, Salon International de la Lingerie 220 brands, HOMI Milano 750+ brands, Motor Bike Expo 700, opti 354, IFLS + EICI about 400.
Many are approximate or pre-show figures; each `exhibitors_note` says which.

**Still not found (14):** Supreme Women&Men Düsseldorf and München, INNATEX, Formex, TWODAYS, Revolver, Warsaw Gift & Deco, Norddeutsche HiFi-Tage, Moda x Pure, STYL & KABO, VIVANESS, INTERMOT, Huishoudbeurs, TheOneMilano. Sources tried were added to `sources_checked`.
Figures found but not used:
- VIVANESS: only the combined BIOFACH total.
- INTERMOT: "50+ brands announced".
- TheOneMilano: only a five-show combined total.
- Supreme Düsseldorf: from a staffing-agency listing.
- Formex: one unconfirmed 360.
- STYL & KABO: a 2024 figure.

**Revolver Copenhagen:** no separate February 2027 edition found; it now runs jointly with CIFF in August. Note added; the show is still listed until confirmed.

**Amazon/US presence** added from three new research sheets: Vicenzaoro (1,182 / 10 / 3), Expo Riva Schuh & Gardabags (about 750 / 6 / 3), Who's Next Paris (1,224 / 31 / 3; the brand list includes SIL and Interfilière). Vicenzaoro's exhibitor figure stays 1,300 (2026): the 1,182 is a count of a catalogue still filling up.

**Team Google Sheet:** added HOMI Milano and Motor Bike Expo to January (rows 18–19) and Milano Fashion&Jewels to February (row 12), as they are now known to have over 500 exhibitors. Columns A–F only.

## 2026-12-22: Amazon/US presence column

- New column **Amazon/US presence** on the calendar page, after "# of Exhibitors". Each researched show shows three numbers, one under the other: total exhibitors, brands selling on Amazon US, and brands in the US market but not on Amazon. Clicking it opens the research sheet. Shows without research say "Not researched yet". The column sorts by the Amazon count and is included in CSV exports.
- Filled for 22 shows from the "Amazon US Exhibitor Research" sheets in Google Drive (Notes tab for the totals and Amazon counts, the "US presence, not on Amazon" tab for the third number): Artigiano in Fiera, Nordstil Winter, Top Drawer, Heimtextil, MARCA, Maison&Objet, Grüne Woche, Toy Fair London, boot Düsseldorf, Scotland's Trade Fair, Ambiente, ISM, CIFF, Spielwarenmesse, Spring Fair, BIOFACH, INHORGENTA, TrendSet, IWA OutdoorClassics, Cosmoprof Bologna, FOOD EXPO Greece, BEAUTY Düsseldorf.
- SIAL Paris 2026 also has a research sheet, but it was held in October 2026 and isn't on the calendar.
- The team Google Sheet was not changed (columns A–F rule).

## 2026-12-03: research March, April and May 2027 (both calendars)

**Command:** the equivalent of `/research-month` for March, April and May 2027. No team removals were
waiting in the calendar's `removed` list. Eight subagents searched in parallel: five EU sector groups
(food/coffee/health, beauty/fashion, home/gift/garden, toys/kids/hobby/pet, sports/outdoor/auto/tech),
one EU regional and database sweep, Brazil, and Spanish-speaking South America. Same search-only
limitation as before: about half the dates come from listing sites (`dates TBC`) and most apps are
"unknown". The 18 March–May leads in `data/leads-mar-jul-2027.json` were verified and used.

**Added: 67 shows** (EU / UK 50, South America 17):

| Month | Shows (by months_covered) | Current figure | Last-edition figure | Not found |
|---|---|---|---|---|
| Mar 2027 | 20 | 1 | 11 | 8 |
| Apr 2027 | 31 | 0 | 22 | 9 |
| May 2027 | 18 | 2 | 13 | 3 |

(March includes Athens International Jewellery Show, which starts in February. BFSHOW's May edition and
Celebra Show run into June.)

**Merged duplicates:** Iberpet, WorldFood Poland and Barcelona Bridal Fashion Week were each found by two
agents; the better-sourced record was kept.

**Left out:** Watches and Wonders Geneva (luxury watch houses, ~75 brands, not an Amazon fit).

**Notable decisions:**
- HIGH END has moved from Munich to Vienna; Techno-Classica moved to Dortmund in September.
- TuttoFood now runs in even years and Cibus in odd years, so Cibus is the 2027 show.
- Natural & Organic Products Europe moved to September; Alimentaria and Eisenwarenmesse are next in 2028.
- Zoomark dates: the 2025 closing release said 10–12 May, later press 11–13 May, so `dates TBC`.
- Euroluce is inside the Salone del Mobile record; the UK Food & Drink Shows are one row (Farm Shop &
  Deli Show), with the foodservice-led Food & Drink Expo noted.
- Sportfiskemässan: one agent thought it was biennial, the other found the organiser's 2027 release;
  kept, with the 2028 move to Jönköping in `notes`.

**Rejected (outside the window or out of scope), examples:** Esxence (moved to Feb), Professional Beauty
London (Oct), World of Coffee and Free From Functional (June), UK Games Expo, Automechanika Birmingham,
Eurobike, Exclusively Housewares, spoga+gafa, Eletrolar Show and Naturaltech (June), Perú Moda (Aug/Oct),
Clerkenwell Design Week and Interzum (contract/components), Grand Designs Live (self-build), Emitex,
Expomin and Expoconstrucción (industrial).

**Not checked for lack of searches:** Gastronord, Polagra, Veggie World, Caffè Culture, MOMAD, Supreme
Women&Men, Bike Brno, Salão Duas Rodas, Autop, Alimentec Bogotá, Tones of Beauty (one listing says
31 May–1 Jun, most say 30 Jun).

**Team Google Sheet:** new tabs March, April and May (duplicated from February, copied rows cleared),
with shows over 500 exhibitors in columns A–F: March 4, April 8, May 6. Listing-only dates have
"(dates TBC)" added.

## 2026-12-03 (latest): archive and "Not a fit"

**Page only, no data changes.**
- **Archive:** months that have finished leave the month tabs and move into an **Archive** menu on the
  left (November 2026 today). An archived month still opens, with an "Archived" note.
- **✕ Not a fit:** every show has a remove button (optional reason). On the published calendar the
  removal is shared with everyone through the artifact's database (collection `removed`). A
  **Removed (N)** button lists them with **Restore**. A local file:// copy keeps removals in that
  browser only.
- Research commands now start by moving team removals into `data/excluded.json` (new, empty) so they
  are never re-added or synced to the sheet (CLAUDE.md section 9).

## 2026-12-03 (later): two calendars, Türkiye removed

**Command:** user request: separate EU / UK and South America calendars, and drop Türkiye because the
team doesn't attend shows there.

**Page:** the Region filter is replaced by two calendar tabs at the top, **EU / UK** and **South America**,
each with its own month tabs, counts, country list and CSV export. Links remember the calendar
(`#sa/2027-02`); old links such as `#2027-02` open the EU / UK calendar.

**Removed: 5 shows in Istanbul** (out of scope: Türkiye is now excluded in CLAUDE.md and both commands):
`cbme-turkiye-2026` (Nov), `worldfood-istanbul-2026` (Dec), `iiff-istanbul-furniture-fair-2027` (Jan),
`istanbul-toy-fair-2027` and `ifco-istanbul-2027-02` (Feb).

**Team Google Sheet:** no change. None of the Istanbul shows were on the sheet.

**Totals now:** 119 shows (EU / UK 107, South America 12).

## 2026-12-03: South America added (November 2026 – February 2027)

**Command:** scope change requested by the user ("include shows in Brazil and South America"). The geography rules
in CLAUDE.md, `/research-month` and `/refresh-all` now include Brazil, Argentina, Chile, Colombia, Peru,
Uruguay, Paraguay, Ecuador, Bolivia and Venezuela. The page has a new **Region** filter (Europe & UK /
South America) and an updated subtitle.

**How it was researched.** Three subagents worked in parallel: Brazilian fashion, footwear and jewellery; all
other Brazilian sectors; and Spanish-speaking South America. The same search-only limitation as the first
build applies: no official site could be opened, so most South American records say "official domain not
confirmed by search" and every app is "unknown". December to February is the low season in the southern
half of the continent, so the list is short.

**Added: 12 shows** (Brazil 8, Colombia 4)
- Nov 2026 (already past): BFSHOW (300 brands), Bijoias (dates TBC), Semana Internacional do Café,
  Chocoshow Bogotá, Expopet Medellín.
- Dec 2026: Expoartesanías Bogotá (800 exhibitors expected; partial fit, artisan producers).
- Jan 2027: Fenin Fashion Outono/Inverno, Gramado (26–29 Jan, dates TBC, 800+ brands in 2025);
  ABIMAD, São Paulo (26–29 Jan, high-end furniture and decor, partial fit).
- Feb 2027: ABCasa Fair and ABUP Show (both listed for 14–17 Feb in São Paulo, so one listing may be
  wrong; dates TBC), FENINJER+ jewellery (15–18 Feb, dates TBC), IFLS + EICI Bogotá (dates unknown,
  may have moved to August).

**Left out after review:** Couromoda 2027 (no sign of a 2027 edition), Zero Grau 2026 (no sign the Nov 2026
edition ran; next listed Nov 2027), Ruraq Maki and De Nuestras Manos (Peruvian government craft markets of
artisan collectives, not brands), Expo Chile Inspira (one-day consumer perfume fair with no official site
or exhibitor figure), Haus Decor Show (building finishes), CCXP (pop-culture event), Expo Fishing MS (small
first edition).

**Outside the window** (candidates for March–July research): Abrin toys and Pueri Expo (Apr), Pesca &
Companhia (Mar), Celebra Show (May/Jun), Mega Artesanal (Jul), Francal and Fevest (Jun/Jul), Colombiamoda
(Jul), Feria del Juguete Buenos Aires (May), Presentes/CAFIRA Buenos Aires (Mar), Beauty Fair and Pet
South America (Aug/Sep).

**Team Google Sheet** (columns A–F only):
- December tab: appended Expoartesanías (row 4).
- January tab: appended Fenin Fashion Outono/Inverno (row 17), marked "(dates TBC)".

## 2026-10-28: initial build, November 2026 – February 2027

**Command:** initial build (the equivalent of `/research-month` for Nov 2026, Dec 2026, Jan 2027 and Feb 2027).
The user narrowed the first build to these four months. March–July 2027 tabs show "Not researched yet".

**How it was researched.** 16 parallel subagents ran in two rounds: 8 split by sector, then 8 gap-fill
agents, followed by a merge, dedupe and manual review. **Limitation:** the research environment could
not open web pages directly (network policy blocked page fetches), so every fact comes from web-search
results and the URLs they cite. As a result:
- Many dates come from trade fair listings rather than the official site. These are marked
  `dates TBC` (54 shows).
- "Link checked" means the domain appeared as the show's official site in search results; it was not
  clicked through. Where even that failed, `notes` says "official domain not confirmed by search".
- App data is thin. Only 18 shows have a confirmed app; the rest are "unknown".

**Added: 112 shows** (counted in every month they touch):

| Month | Shows | Current figure | Last-edition figure | Not found |
|---|---|---|---|---|
| Nov 2026 | 30 | 11 | 10 | 9 |
| Dec 2026 | 4 | 3 | 0 | 1 |
| Jan 2027 | 38 | 2 | 27 | 9 |
| Feb 2027 | 49 | 0 | 27 | 22 |

(Six shows that start in late October and run into November also appear under Oct 2026 when you type
that month. One show, Athens International Jewellery Show, runs into March.)

**Removed during the merge** (never published):
- `ifco-winter-2027`: duplicate of `ifco-istanbul-2027-02`.
- `hohe-jagd-fischerei-2027`: duplicate of `die-hohe-jagd-fischerei-2027`.
- `milan-games-week-cartoomics-2026`: out of scope on review (mostly video-game publishers, esports
  and comics/merch retail; no reliable exhibitor figure).
- Merged duplicates found by two agents (kept the better-sourced record): Salon Marjolaine, Formland
  Spring, Athens International Jewellery Show, FeHoVa.

**Notable decisions:**
- Golosaria Milano: its 615 figure includes ~200 wineries (alcohol is out of scope), so it was left off
  the team sheet.
- Heim+Handwerk: the team sheet's 785 (2025) couldn't be sourced; the calendar uses 769 (2024),
  which has a source.
- IFCO Istanbul: 450 (Feb 2026, organiser post-show release) replaces the ~400 pre-show figure.
- Babykid Spain + FIMI: dates confirmed by the organisers via FashionUnited.

**Rejected as out of scope or outside the window** (examples): Sirha Lyon (foodservice), Interfilière and
Modtissimo (materials), Stockholm Furniture & Light Fair (contract/architect-led), HIT Show Vicenza
(discontinued), ORNARIS January (discontinued), Bubble London (closed), Premium/Panorama Berlin
(discontinued), spoga+gafa 2027 (moved to Sept), Kind + Jugend (Sept), Interzoo (next in 2028), Alimentaria
and SIAL (biennial, not in window), Professional Beauty London (October), Paris Games Week (October).

**Not researched yet** (follow-ups for the next `/refresh-all`): Tranoï, Madridjoya, Neonyt, Paris Déco
Off, January Furniture Show, Les Automnales (on the team sheet), Salon de l'Agriculture, spoga dog,
Milan Coffee Festival, Balkan and most CEE regional fairs, Istanbul lingerie/kids fairs, and app checks
for most shows.

**Leads for March–July 2027:** 29 unverified records from the partial first pass are saved in
`data/leads-mar-jul-2027.json` (not loaded by the page). `/research-month` uses them as a starting list.

**Team Google Sheet:** shows with more than 500 exhibitors were synced to columns A–F only.
- October tab: appended Equita Lyon and Lucca Comics & Games (rows 13–14).
- November and December tabs: every qualifying show was already listed, so nothing changed.
- January tab: new tab (duplicated from December, copied rows cleared); 15 shows.
- February tab: new tab (duplicated from December, copied rows cleared); 10 shows.
- Rows with listing-only dates have "(dates TBC)" added to the Dates column.
