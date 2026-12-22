#!/usr/bin/env node
// Pulls what the Project Tracker's "Waiting on you" board needs from Smartlead.
// Usage: node scripts/pull-tracker-pulse.mjs <out.json>
// Output: { generatedAt, today, campaigns, awaiting[], positive[] }
//   awaiting: threads in RACHEL-tagged campaigns whose LAST message is the lead's,
//             excluding opt-out/OOO-type categories, with the reply text to classify.
//   positive: every lead categorized Interested / Follow Up / Meeting Request (for Pipedrive matching).
// Read-only. Never prints the API key.
import { writeFileSync } from "node:fs";
import { SmartleadClient } from "../src/client.js";

const out = process.argv[2] || "tracker-pulse.json";
const c = new SmartleadClient();
const pad = (n) => String(n).padStart(2, "0");
const d = new Date();
const today = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const EXCLUDE = new Set(["Do Not Contact", "Not Interested", "Out Of Office", "Ignore", "Wrong Person", "Sender Originated Bounce"]);
const POSITIVE = new Set(["Interested", "Follow Up", "Meeting Request"]);

function strip(h) {
  if (!h) return "";
  let t = h.replace(/<br\s*\/?>/gi, "\n").replace(/<\/(div|p)>/gi, "\n").replace(/<blockquote[\s\S]*$/i, "")
    .replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">");
  t = t.split(/\n\s*(On .{5,200}wrote:|Le .{5,200}a écrit|Am .{5,200}schrieb|El .{5,200}escribió|-{2,}\s*Original Message|From:\s|De\s*:|Von:\s|Da:\s|Il giorno)/i)[0];
  return t.replace(/\n{2,}/g, "\n").trim().slice(0, 800);
}
async function pool(items, fn, n = 6) {
  const res = new Array(items.length); let i = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) { const k = i++; res[k] = await fn(items[k]); } }));
  return res;
}
const daysSince = (iso) => { const t = new Date(iso); return isNaN(t) ? null : Math.floor((Date.now() - t) / 864e5); };

let errors = 0;
const cats = Object.fromEntries((await c.getLeadCategories()).map((x) => [x.id, x.name]));
const all = await c.listCampaigns({ includeTags: true });
const camps = all.filter((x) => (x.tags || []).some((t) => String(t.tag_name).toLowerCase() === "rachel"));
const ids = camps.map((x) => x.id);

const threads = [];
for (let i = 0; i < ids.length; i += 5) {
  const chunk = ids.slice(i, i + 5);
  for (let offset = 0, p = 0; p < 500; p++, offset += 20) {
    const r = await c.getMasterInboxReplies({ offset, limit: 20, sortBy: "REPLY_TIME_DESC", filters: { campaignId: chunk } }, false)
      .catch(() => { errors++; return null; });
    const b = r?.data || [];
    threads.push(...b);
    if (b.length < 20) break;
  }
}

const positive = threads.filter((x) => POSITIVE.has(cats[x.lead_category_id]))
  .map((x) => ({ email: String(x.lead_email).toLowerCase(), name: `${x.lead_first_name || ""} ${x.lead_last_name || ""}`.trim(),
    campaign: x.email_campaign_name, category: cats[x.lead_category_id], reply_time: x.last_reply_time }));

const cand = threads.filter((x) => !EXCLUDE.has(cats[x.lead_category_id]));
const hist = await pool(cand, async (x) => {
  const h = await c.getLeadMessageHistory(x.email_campaign_id, x.email_lead_id).catch(() => { errors++; return null; });
  const msgs = (h?.history || []).slice().sort((a, b) => new Date(a.time) - new Date(b.time));
  const last = msgs[msgs.length - 1];
  if (!last || last.type !== "REPLY") return null;
  return { name: `${x.lead_first_name || ""} ${x.lead_last_name || ""}`.trim(), email: x.lead_email,
    campaign: String(x.email_campaign_name || "").replace(/^Rachel\s*-\s*/i, ""), category: cats[x.lead_category_id] || "Uncategorized",
    last_reply: String(last.time || "").slice(0, 10), days_waiting: daysSince(last.time), text: strip(last.email_body) };
});
const awaiting = hist.filter(Boolean).sort((a, b) => (b.days_waiting ?? 0) - (a.days_waiting ?? 0));

const statusCounts = {};
camps.forEach((x) => (statusCounts[x.status] = (statusCounts[x.status] || 0) + 1));
writeFileSync(out, JSON.stringify({ generatedAt: new Date().toISOString(), today, campaigns: { count: camps.length, statusCounts },
  threadCount: threads.length, awaiting, positive, errors }, null, 1));
console.error(`RACHEL campaigns ${camps.length} ${JSON.stringify(statusCounts)}; threads ${threads.length}; last message from lead ${awaiting.length}; positive ${positive.length}; failed calls ${errors}`);
