# smartlead-api-client

Minimal, dependency-free Node.js client + CLI for the [Smartlead.ai](https://smartlead.ai) REST API.
Requires **Node.js 18+** (uses the built-in `fetch`, no `npm install` needed).

## Setup

```bash
cd ~/smartlead-api-client
cp .env.example .env
# then edit .env and paste your real Smartlead API key
```

Get your key from the Smartlead dashboard: **Settings → API Key**.

> Keep `.env` out of version control (already covered by `.gitignore`) and never paste
> your real key into a chat/AI tool — edit the file directly.

## CLI usage

```bash
node src/cli.js campaigns:list
node src/cli.js campaigns:get 12345
node src/cli.js campaigns:create '{"name":"Q3 Outreach"}'
node src/cli.js campaigns:start 12345
node src/cli.js campaigns:pause 12345
node src/cli.js campaigns:stop 12345
node src/cli.js campaigns:analytics 12345
node src/cli.js campaigns:statistics 12345

node src/cli.js inboxes:list
node src/cli.js inboxes:health              # warmup/deliverability across every connected inbox
node src/cli.js inboxes:warmup-stats 987

node src/cli.js leads:add 12345 '[{"email":"lead@example.com","first_name":"Jane"}]'

node src/cli.js qev:verify lead@example.com
node src/cli.js qev:verify-list '["a@example.com","b@example.com"]'
```

## Programmatic usage

```js
import { SmartleadClient } from "./src/client.js";

const client = new SmartleadClient(); // reads SMARTLEAD_API_KEY from env
// or: new SmartleadClient({ apiKey: "sl_..." })

const campaigns = await client.listCampaigns();
await client.startCampaign(campaigns[0].id);

const health = await client.getAllInboxHealth();
console.log(health);
```

## Coverage

- **Campaigns**: list, get, create, delete, status (start/pause/stop), schedule, settings,
  sequences, analytics, statistics, analytics-by-date, global analytics overview.
- **Email accounts / deliverability**: list, create, update, get, warmup config, warmup stats,
  aggregate inbox health helper (`getAllInboxHealth`), assign/remove accounts on a campaign.
- **Leads**: list, add (bulk), update, pause/resume, delete, unsubscribe (per-campaign & global),
  domain/email block list, message history, reply-to-thread, CSV export, categories,
  find campaigns for a lead.

All methods map directly to Smartlead's documented REST endpoints
(`https://api.smartlead.ai/reference`). Extend `SmartleadClient` with `client.get/post/patch/delete`
for any endpoint not yet wrapped.

## Tracking-domain (CNAME) audit

Smartlead flags mailboxes with a "CNAME issue" without saying which half is broken, and the
API exposes `custom_tracking_domain` as a plain string with no verification state. This script
checks the three things that can actually be wrong: no tracking domain set, a hostname that
doesn't CNAME to Smartlead's tracking edge (`open.sleadtrack.com`), or a CNAME that resolves
but has no certificate covering it.

```bash
node scripts/check-tracking-domains.mjs
```

For mailboxes with nothing set it also probes the usual prefixes on the sending domain, so the
output separates "DNS is ready, just fill in the field" from "DNS first". Registrar wildcards
are the common trap: Porkbun parks `*.domain` at `uixie.porkbun.com`, so every prefix looks
like it resolves, but to the parking host rather than the tracking edge. Exits non-zero when
any mailbox needs attention, so it works as a scheduled check.

The same audit runs inside `scripts/daily-deliverability-check.mjs`, across every inbox rather
than that script's watched list, so a domain added without its CNAME gets caught on the next
daily run instead of after it has been sending untracked for weeks. It stays silent when
everything is clean and only flags what is genuinely broken in DNS or TLS, never a mailbox that
Smartlead has merely not re-verified.

Smartlead's "Custom Tracking Domain Needs Attention" banner lumps a fourth case in with these:
a domain that is set and resolves fine, but that Smartlead hasn't verified yet. That state
lives only in their UI and is tracked per mailbox rather than per domain, so two mailboxes
sharing one healthy tracking domain can disagree. Paste the banner's emails into a file (one
per line) to split their list against live DNS:

```bash
node scripts/check-tracking-domains.mjs --flagged flagged.txt
```

Anything it reports as "set and resolving correctly" needs no DNS work at all, only the Verify
click in Smartlead.

Two companion scripts do the repairs, both dry-run unless given `--apply`:

```bash
node scripts/setup-tracking-dns.mjs     # create the missing CNAMEs at Porkbun
node scripts/fix-tracking-domains.mjs   # set the tracking domain on the Smartlead side
```

`setup-tracking-dns.mjs` derives the domains needing a record from Smartlead itself, so it
only ever touches domains with inboxes actually sending without tracking. It checks for an
explicit record through Porkbun's API rather than a DNS lookup, because a parked domain's
wildcard makes every subdomain resolve. Per-domain API access is off by default at Porkbun and
is separate from having a key, so the script names the domains needing that toggle up front
instead of failing partway through.

`fix-tracking-domains.mjs` fills in a missing tracking domain only where DNS already supports
it, preferring whatever a working sibling on the same sending domain uses so one domain never
splits across two tracking hostnames. It also normalises hostnames stored with capitals, and
`--reverify` re-submits already-correct values to clear a stale verification, and needs
`--flagged` so it only touches mailboxes the banner actually reports. Writing
`custom_tracking_url` makes Smartlead re-run its check rather than just storing the value
(confirmed against a live account), so a mailbox verifies itself once the field is set and
never needs the Verify click. It deliberately leaves alone any mailbox whose tracking domain
doesn't resolve: that is a DNS problem, and writing the Smartlead field would only hide it.

## Email verification (QuickEmailVerification)

A separate, minimal client for [QuickEmailVerification.com](https://www.quickemailverification.com/)
lives in `src/quickemailverification.js` — useful for checking lead emails (deliverability, disposable,
role-based, accept-all domains) before importing them into a Smartlead campaign.

```js
import { QuickEmailVerificationClient } from "./src/quickemailverification.js";

const qev = new QuickEmailVerificationClient(); // reads QUICKEMAILVERIFICATION_API_KEY from env
const check = await qev.verifyEmail("lead@example.com");
console.log(check.result, check.safe_to_send, check.remainingCredits);

const batch = await qev.verifyEmails(["a@example.com", "b@example.com"]);
```

`result` is one of `valid`, `invalid`, or `unknown`. Treat `invalid` as a hard skip before adding a
lead; `unknown`/`accept_all: true` domains can't be confirmed by SMTP and are a judgment call.

## Sales automations (Claude routines)

Each runs as a Claude routine that checks out `main` and follows its procedure file step by step.
Everything they create in Pipedrive is assigned to Yoni (user 25109251).

| Automation | When | Procedure | What it does |
|---|---|---|---|
| SmartLead reply sync | daily at 9am and 4pm ET (each run looks back 24 hours), plus a Monday 8-day backlog scan | `scripts/scheduled-inbox-sync-prompt.md` | Tags new SmartLead replies, pushes **Interested, Follow Up and Meeting Request** to Pipedrive (org, person, lead, activity), blocks dead-end domains |
| Calendly to Pipedrive | same run, Step 5 | same file | Looks up the invitee by email, then by name at the company. Existing contact: fills missing details and updates or reschedules the meeting activity. New contact: creates org, person, lead and meeting activity. Never a second lead for one person |
| Overdue activity alert | weekdays at 8:50am ET | `scripts/scheduled-pipedrive-overdue-alert-prompt.md` | Emails yoni@albertscott.com every overdue open activity, oldest first, plus possible duplicates. Built by `scripts/pipedrive-overdue-digest.mjs` |
| Mailbox and campaign review | 1st and 15th of the month, 8:45am ET | `scripts/scheduled-mailbox-review-prompt.md` | Emails a read-only review of every mailbox (connection, warmup, spam saves, tracking domain, idle) and every active campaign (14-day sends, reply and bounce rate, stalled, no mailboxes, sequence finishing). Built by `scripts/mailbox-campaign-review.mjs` |

Run the two report builders by hand:

```sh
node scripts/mailbox-campaign-review.mjs --out dist/mailbox-review   # needs SMARTLEAD_API_KEY
node scripts/pipedrive-overdue-digest.mjs --out dist/overdue          # needs PIPEDRIVE_API_TOKEN + PIPEDRIVE_COMPANY_DOMAIN
```

Both write `<out>.html` (the email body) and `<out>.txt`, and print a one-line JSON summary. The
overdue digest also accepts the Pipedrive connector's saved responses (`--activities`,
`--persons`, `--orgs`, `--leads`) when no API token is available.

## Daily refresh (the dashboards)

Two dashboards show the same data from the same code: the **GitHub Pages dashboard**
(https://salesmanager-crypto.github.io/smartlead-api-client/, behind the sign-in page) and the
**Claude artifact** "Alberscott Dashboard" (https://claude.ai/artifact/Vei7Pm31JHf9QmzR4bJo5G).

**How data flows**

1. **09:15 UTC, GitHub Actions** (`.github/workflows/daily-refresh.yml`) runs
   `scripts/pull/run-all.mjs`: SmartLead, Pipedrive and HeyReach over their APIs, the SEO issue
   tracker (once the Google secrets exist), and a check of the trade show calendar. It writes
   `docs/data/*.json` and `docs/data/manifest.json`, then rebuilds `docs/index.html` (the Pages
   dashboard) and `docs/artifact/alberscott-dashboard.html.enc` (the artifact page), and commits
   `docs/` if anything changed. Pages serves `main` / `docs`, so that push is the deploy.
2. **In the browser**, the Pages dashboard signs you in, then fetches `docs/data/*.json` and
   renders. Nothing is fetched from SmartLead, Pipedrive or HeyReach at view time.
3. **10:15 UTC, the Claude scheduled task** (prompt: `docs/CLAUDE_TASK_dashboard_sync.md`) pulls
   SmartScout through its connector, copies the trade show attendance notes out of the artifact,
   commits both to `docs/data/`, rebuilds the artifact page from the repo's JSON with
   `scripts/build-artifact.mjs`, and republishes it to the same artifact URL.

APIs -> Actions -> `docs/data/*.json` -> Pages; `docs/data/*.json` -> `build-artifact.mjs` ->
Claude task -> artifact. Every field is documented in `docs/data/SCHEMA.md`.

The top bar of both dashboards shows "Data as of" (the last GitHub refresh) and one pill per
source: green ok, amber stale (no success in 36 hours, or waiting on setup), red error (hover for
the message).

**Secrets** live in GitHub: Settings > Secrets and variables > Actions.
`SMARTLEAD_API_KEY` (plus optional `SMARTLEAD_API_KEY_BACKUP`, used automatically if the main key is rejected), `PIPEDRIVE_API_TOKEN`, `PIPEDRIVE_COMPANY_DOMAIN`, `HEYREACH_API_KEY`, and
`DASHBOARD_CONTENT_KEY` (the sign-in page's content key; print it with
`node scripts/recover-content-key.mjs` and your dashboard login). Optional:
`GOOGLE_SERVICE_ACCOUNT_JSON` + `SEO_TRACKER_FILE_ID` for the live SEO issue tracker. The Claude
task holds its own copy of the content key in its prompt.

**Run a refresh by hand**: Actions > "Daily dashboard refresh" > Run workflow. Or locally, with
the keys in `.env` (see `.env.example`):

```sh
node scripts/pull/run-all.mjs      # all sources, manifest, today's history file
node scripts/pull/smartlead.mjs    # or one source
node scripts/build-pages.mjs       # rebuild docs/index.html
node scripts/build-artifact.mjs    # rebuild the artifact page
```

Locally, the Pipedrive and SmartLead data is also written in plain text to `.private/data/`
(gitignored).

**Track a brand in SmartScout**: add its exact SmartScout name to
`docs/data/smartscout_watchlist.json`. It appears on both dashboards after the next Claude task run.

**Trade shows**: the calendar is `docs/data/tradeshows.json` (from the trade show calendar
project, committed as delivered). Replace the file to update it. Attendance (Yoni, Maria,
Rachel) and notes are edited on the artifact's Trade Shows page and synced into
`docs/data/tradeshow_notes.json` daily.

**Add a source**: write `scripts/pull/<source>.mjs` exporting `pull(env, ctx)` that returns the
data (see `heyreach.mjs` for the smallest example), add it to `SOURCES` in
`scripts/pull/write.mjs` (and to `ENCRYPTED` if it has names or email addresses), call it from
`run-all.mjs`, map it to page constants in `dashboard/data-map.js`, document it in
`docs/data/SCHEMA.md`, and pass its secret in `daily-refresh.yml`.

**The repository is public**, so every plain file in `docs/data/` is readable by anyone. Files
with names or email addresses (Pipedrive, SmartLead) and the built artifact are committed
encrypted under the dashboard's content key; the rest are aggregates and reference data.
