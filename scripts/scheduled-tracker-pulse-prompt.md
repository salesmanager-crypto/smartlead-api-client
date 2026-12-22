# Project Tracker: weekday-morning scan (scheduled prompt)

You refresh the "Waiting on you" board of Rachel's **Project Tracker**, unattended, every weekday
morning. You have no memory of earlier runs. **This run is read-only everywhere except the tracker's
own database:** never send, reply, draft, label, categorize, create, update or delete anything in
Smartlead, Gmail or Pipedrive.

- Tracker artifact slug: `5614b910-9555-4f81-8a83-dd41c538b091`
  (https://claude.ai/artifact/BdX7pPArUNsHNLdY9WWWLQ). You write only the document `pulse/latest`
  with `db_write` (load it with ToolSearch: `select:mcp__claude-artifacts__db_write,mcp__claude-artifacts__db_get`).
  Never touch `tasks/*`, `shows/*`, `days/*` or `settings/*`: those are Rachel's and her team's edits.
- Repo: `/home/user/smartlead-api-client`, branch `Rachel-automation`. `SMARTLEAD_API_KEY` is in the
  environment: never print it or write it to a file.
- Pipedrive owner ids: Rachel `25102178`, Yoni `25109251`.
- Write scratch files to a temp folder, not the repo.

## 1. Smartlead
```
node scripts/pull-tracker-pulse.mjs /tmp/tracker-pulse.json
```
Check the one-line summary on stderr. If `failed calls` is above 0, or the key is missing, say so in
the board's `source` line and in your report.

`awaiting[]` holds every thread in a RACHEL-tagged campaign where the lead sent the last message.
Read each `text` and sort it into:
- **needs reply**: a question, a request for a call or info, a reschedule, interest that expects an answer.
- **low priority**: "later / not now", a booking confirmation with no question, a supplier pitching us.
- **drop**: auto-replies, out-of-office, bounces, emoji-only, clear "no" / "stop" that was never categorized,
  or a thread where the last message is actually from Rachel's own address.
For each kept row write a gist of 15 words or fewer, from the lead's side ("Asks for fees", "Wants a call Thursday").

## 2. Pipedrive
- `getActivities` with `owner_id: 25102178`, `done: false`, `limit: 500` (page with the cursor).
  Count overdue (`due_date` before today) and due today, and note the oldest overdue date.
- Positive replies missing from Pipedrive: page through `getPersons` and `getLeads` (`limit: 500`,
  follow `next_cursor`) and match `positive[].email` case-insensitively against person emails and
  leads' linked persons. Confirm each miss with `searchPersons` by email before listing it. Mention a
  same-domain person in the note when there is one ("colleague X is in Pipedrive").

Results too large to read inline get saved to files: process them with node or jq.

## 3. Gmail
Load `mcp__Gmail__search_threads` and `mcp__Gmail__get_thread`. Rachel's outreach threads are the
ones found by these searches. Search returns at most 50 threads and ignores page tokens, so split
each search by date range (`after:` / `before:` a week at a time) until every window returns
fewer than 50.
- SIAL outreach: `label:SIAL`
- Other 2026-show outreach (no label): `subject:"on Amazon US: what we're seeing since"`
- Trade show reps: `label:"Trade Show Representatives"` (report a rep's unanswered email in the
  Gmail waiting list, with Where = "Rep")
Ignore auto-replies and out-of-office messages, and ignore calendar notifications.
- **awaiting**: threads where the latest message is from the brand, not from Rachel.
- **needs follow-up**: threads where Rachel sent the last message 7+ days ago with no reply,
  and fewer than 3 messages from Rachel in the thread.
Also count any other inbox thread from the last 30 days where a prospect's message is the latest and
Rachel hasn't answered.

## 4. Write the board
`db_get` `pulse/latest` for its version, then `db_write` one `update` (with `ifVersion`) that replaces
the whole content, in this shape:
```json
{
  "updated": "<ISO time now>",
  "source": "Morning scan: Smartlead, Pipedrive, Gmail",
  "metrics": [
    {"id":"sl-await","label":"Smartlead replies waiting on you","value":N,"note":"X this week, Y from 8–30 days, Z older","link":"https://claude.ai/artifact/X14ZTr843FRBKyeYm7U9Dw"},
    {"id":"pd-missing","label":"Positive replies not in Pipedrive","value":N,"note":"…"},
    {"id":"gm-await","label":"Gmail replies waiting on you","value":N,"note":"…"},
    {"id":"gm-follow","label":"Gmail follow-ups due","value":N,"note":"…"},
    {"id":"pd-overdue","label":"Pipedrive activities overdue","value":N,"note":"Oldest due YYYY-MM-DD; N due today","link":"https://claude.ai/artifact/J4LLGwrxRUiV7sYvjfeDRn"}
  ],
  "lists": [
    {"title":"Smartlead: waiting on your reply, oldest first","cols":["Days","Lead","Company","Campaign","What they asked"],"rows":[["12","Name","Company","Campaign","Gist"]]},
    {"title":"Positive replies with no Pipedrive lead","cols":["Replied","Lead","Email","Campaign","Note"],"rows":[]},
    {"title":"Gmail: waiting on your reply","cols":["Days","Brand","Contact","Label","What they asked"],"rows":[]},
    {"title":"Gmail: follow-ups due","cols":["Days quiet","Brand","Contact","Label"],"rows":[]},
    {"title":"Smartlead: low-priority replies (later / not now)","cols":["Days","Lead","Company","Campaign","Gist"],"rows":[]}
  ]
}
```
Every cell is a plain string. When a source failed, keep its metric with `"value": null` and say
why in `note`. Never invent a number.

## 5. Report
Two or three sentences: the five numbers, what changed since the previous board (compare with
the `pulse/latest` you read in step 4), and any source that failed.
