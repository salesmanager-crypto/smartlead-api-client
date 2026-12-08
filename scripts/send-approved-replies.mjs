// Send reply drafts that Rachel approved on the project tracker.
// Input: a JSON file of approved drafts (exported from the tracker db), each with
//   id, campaignId, leadId, email, name, draft, optional cc (array of emails).
// Default is a dry run: it shows what would be sent. Pass --send to send.
// Output (stdout): JSON [{id, ok, error?}] so the caller can mark drafts "sent" or "error".
//
//   node scripts/send-approved-replies.mjs approved.json            # dry run
//   node scripts/send-approved-replies.mjs approved.json --send     # really send
import fs from "node:fs";
import { SmartleadClient } from "../src/client.js";

const [file, flag] = process.argv.slice(2);
if (!file) { console.error("usage: send-approved-replies.mjs <approved.json> [--send]"); process.exit(1); }
const SEND = flag === "--send";
const items = JSON.parse(fs.readFileSync(file, "utf8"));
const sl = new SmartleadClient({ apiKey: process.env.SMARTLEAD_API_KEY });

const toHtml = (t) => t.split(/\n{2,}/).map((p) =>
  "<p>" + p.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c])).replace(/\n/g, "<br>") + "</p>").join("");

const results = [];
for (const it of items) {
  try {
    if (!it.draft || !it.campaignId || !it.leadId) throw new Error("missing draft, campaignId or leadId");
    const hist = await sl.getLeadMessageHistory(it.campaignId, it.leadId);
    const msgs = (hist?.history || hist || []).filter((m) => m && m.stats_id);
    // Reply to the lead's most recent message; fall back to our last sent message.
    const last = [...msgs].reverse().find((m) => m.type === "REPLY") || msgs[msgs.length - 1];
    if (!last) throw new Error("no message history to reply to");
    // If the lead replied again since the draft was written, don't send a stale answer.
    const lastLead = [...msgs].reverse().find((m) => m.type === "REPLY");
    if (it.leadLastReply && lastLead && new Date(lastLead.time) > new Date(it.leadLastReply)) {
      throw new Error("lead wrote again since this draft was prepared; re-check before sending");
    }
    const payload = {
      email_stats_id: last.stats_id,
      email_body: toHtml(it.draft),
      reply_message_id: last.message_id,
      reply_email_time: last.time,
      reply_email_body: last.email_body,
      add_signature: false,
    };
    if (Array.isArray(it.cc) && it.cc.length) payload.cc = it.cc.join(",");
    if (!SEND) { results.push({ id: it.id, ok: true, dryRun: true, to: it.email, replyingTo: last.time }); continue; }
    await sl.replyToLeadThread(it.campaignId, payload);
    results.push({ id: it.id, ok: true });
  } catch (e) {
    results.push({ id: it.id, ok: false, error: String(e.message || e) });
  }
}
console.log(JSON.stringify(results, null, 1));
