// Read-only: list RACHEL-tagged Smartlead threads where we sent a reply on a given day
// (a SENT message that comes after the lead's reply, i.e. a manual reply, not a sequence step).
//   node scripts/find-todays-replies.mjs out.json [YYYY-MM-DD]
import { writeFileSync } from "node:fs";
import { SmartleadClient } from "../src/client.js";

const [out, dayArg] = process.argv.slice(2);
const day = dayArg || new Date().toISOString().slice(0, 10);
const c = new SmartleadClient();
const strip = (h) => String(h || "").replace(/<br\s*\/?>/gi, "\n").replace(/<\/(div|p)>/gi, "\n").replace(/<blockquote[\s\S]*$/i, "")
  .replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"')
  .split(/\n\s*(On .{5,200}wrote:|Le .{5,200}a écrit|Am .{5,200}schrieb|-{2,}\s*Original Message|From:\s)/i)[0]
  .replace(/\n{2,}/g, "\n").trim().slice(0, 900);
async function pool(items, fn, n = 6) { const r = []; let i = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) { const k = i++; r[k] = await fn(items[k]); } })); return r; }

let errors = 0;
const cats = Object.fromEntries((await c.getLeadCategories()).map((x) => [x.id, x.name]));
const camps = (await c.listCampaigns({ includeTags: true })).filter((x) => (x.tags || []).some((t) => String(t.tag_name).toLowerCase() === "rachel"));
const ids = camps.map((x) => x.id);
const threads = [];
for (let i = 0; i < ids.length; i += 5) {
  for (let offset = 0, p = 0; p < 500; p++, offset += 20) {
    const r = await c.getMasterInboxReplies({ offset, limit: 20, sortBy: "REPLY_TIME_DESC", filters: { campaignId: ids.slice(i, i + 5) } }, false)
      .catch(() => { errors++; return null; });
    const b = r?.data || []; threads.push(...b); if (b.length < 20) break;
  }
}
const found = (await pool(threads, async (x) => {
  const h = await c.getLeadMessageHistory(x.email_campaign_id, x.email_lead_id).catch(() => { errors++; return null; });
  const msgs = (h?.history || []).slice().sort((a, b) => new Date(a.time) - new Date(b.time));
  const sentToday = msgs.filter((m, k) => m.type === "SENT" && String(m.time).slice(0, 10) === day && msgs.slice(0, k).some((p) => p.type === "REPLY"));
  if (!sentToday.length) return null;
  const ours = sentToday[sentToday.length - 1];
  const before = msgs.filter((m) => m.type === "REPLY" && new Date(m.time) < new Date(ours.time)).pop();
  const after = msgs.filter((m) => m.type === "REPLY" && new Date(m.time) > new Date(ours.time)).pop();
  return { name: `${x.lead_first_name || ""} ${x.lead_last_name || ""}`.trim(), email: String(x.lead_email).toLowerCase(),
    campaign: x.email_campaign_name, campaignId: x.email_campaign_id, leadId: x.email_lead_id,
    category: cats[x.lead_category_id] || "Uncategorized", sentAt: ours.time, from: ours.from, to: ours.to,
    theirMessage: strip(before?.email_body), theirTime: before?.time, ourReply: strip(ours.email_body),
    repliedAgainAfter: after ? after.time : null };
})).filter(Boolean).sort((a, b) => new Date(a.sentAt) - new Date(b.sentAt));
writeFileSync(out, JSON.stringify({ day, errors, threadCount: threads.length, found }, null, 1));
console.error(`threads ${threads.length}; replied on ${day}: ${found.length}; failed calls ${errors}`);
