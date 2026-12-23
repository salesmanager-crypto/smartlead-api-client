# Daily Bounce/Spam Trend Check-in (scheduled task prompt)

You are running Albert Scott's daily bounce/spam trend check-in, unattended, on a schedule.
This prompt is fully self-contained — you have no memory of any prior run.

## Why this exists

Following the 2026-08-28 bounce-rate root-cause fix (pausing hard-bounced leads + adding an
unsubscribe link across active campaigns), this tracks whether the two signals that should actually
move as a result — bounce rate on the 8 originally-flagged campaigns, and spam-folder-save counts on
the 6 accounts across 3 previously-flagged domains (`albertscottllc.com`, `albertscottny.com`,
`albertscottco.com`) — are trending the right way. See `scripts/check-bounce-spam-trend.mjs`.

## Access

SmartLead: direct REST client at `/home/user/smartlead-api-client` (`src/client.js` /
`scripts/check-bounce-spam-trend.mjs`). `SMARTLEAD_API_KEY` / `SMARTLEAD_BASE_URL` come from the
environment — do not hardcode, guess, or fabricate a key. If `SMARTLEAD_API_KEY` isn't set, stop and
report that plainly rather than reporting a fake clean run.

**Backup key (added 2026-12-23).** Before any SmartLead call, from the repo root run
`source scripts/pick-smartlead-key.sh` in the same shell you make the calls from (re-run it at the
start of each new shell). It tries `SMARTLEAD_API_KEY`, falls back to `SMARTLEAD_API_KEY_BACKUP` if
the main key is missing or rejected (401), exports the working one as `SMARTLEAD_API_KEY`, and never
prints a key. Node scripts using `src/client.js` also fall back on their own. If it prints
`SmartLead key: backup`, put "Main SmartLead key was rejected; this run used the backup key. Replace
SMARTLEAD_API_KEY in the environment settings." at the top of the report. If it prints
`SmartLead key: none`, do not report a clean run: say both keys failed, with the status codes it printed.

## Step 1 — Run the script

```
node scripts/check-bounce-spam-trend.mjs
```

This appends today's snapshot to `scripts/bounce-spam-trend-log.json` (git-tracked deliberately —
aggregate counts only, no lead-level PII, safe to commit) and prints the delta against the previous
entry for each of the 8 campaigns and 6 accounts.

## Step 2 — Commit and push

Commit `scripts/bounce-spam-trend-log.json` with a message noting today's combined bounce rate and
any notable deltas (e.g. "Combined bounce rate: 8.2%, down from 10.3%"). Push to `main`. This is how
the trend persists across runs — don't skip it even if nothing changed.

## Step 3 — Report

2-4 sentences: today's combined bounce rate across the 8 campaigns (and whether it's trending up,
down, or flat vs. the previous entry), the same for the 3 flagged domains' spam-save counts, and any
individual campaign or account that moved sharply in either direction. If a metric got worse, say so
plainly — don't bury it. If `SMARTLEAD_API_KEY` was missing or the script errored, report that
instead of fabricating numbers. This report is the routine's final message.
