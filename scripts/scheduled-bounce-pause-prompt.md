# Daily Bounced-Lead Pause (scheduled task prompt)

You are running Albert Scott's daily bounced-lead pause job, unattended, on a schedule.
This prompt is fully self-contained — you have no memory of any prior run.

## Why this exists

Root-cause review on 2026-08-28 found that `stop_lead_settings` on Smartlead campaigns only halts
a lead's sequence on a reply — never on a bounce. A lead that hard-bounces on step 1 can still get
sent step 2, step 3, etc. weeks later, bouncing again each time and damaging sender reputation. This
job finds every `is_bounced` lead across all ACTIVE campaigns and pauses them via the Smartlead API
so later sequence steps never fire. See `scripts/pause-bounced-leads.mjs` for the implementation.

## Access

SmartLead: direct REST client at `/home/user/smartlead-api-client` (`src/client.js` /
`scripts/pause-bounced-leads.mjs`). `SMARTLEAD_API_KEY` / `SMARTLEAD_BASE_URL` come from the
environment — do not hardcode, guess, or fabricate a key. If `SMARTLEAD_API_KEY` isn't set, stop and
report that plainly rather than reporting a fake "0 bounces" clean run.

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
node scripts/pause-bounced-leads.mjs --all-active --apply
```

`--all-active` covers every ACTIVE campaign on the account, not a fixed list, so new campaigns get
the same protection automatically without this file needing to be updated. It logs a per-campaign
summary to `scripts/pause-bounced-leads-log.txt` (git-ignored — aggregate counts only, no lead-level
emails/PII, safe to read/report from).

## Step 2 — Sanity check

- Confirm the script exited 0 and printed a summary line for every ACTIVE campaign it saw.
- Any campaign with `failed > 0` is worth calling out in the report, not silently dropped.

## Step 3 — Report

One or two sentences: total bounced leads paused this run (sum across campaigns), which campaign(s)
had the most, any failures, and whether the script ran at all — if `SMARTLEAD_API_KEY` was missing
or the script errored, say so plainly rather than reporting zero pauses as if it were a clean run.
This report is the routine's final message — there is no further notification step.
