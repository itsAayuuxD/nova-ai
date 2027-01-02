import fs from 'node:fs';
import path from 'node:path';

const KEY = process.env.BREVO_API_KEY;
if (!KEY) {
  console.error('Missing BREVO_API_KEY secret');
  process.exit(1);
}
const LIST_ID = Number(process.env.BREVO_LIST_ID) || 2;

const STEPS = [
  { step: 1, minDays: 3, file: 'emails/vexel-email-images.html', subject: 'Turn ideas into visuals in seconds' },
  { step: 2, minDays: 7, file: 'emails/vexel-email-study.html', subject: 'Study smarter, not longer' },
  { step: 3, minDays: 11, file: 'emails/vexel-email-coding.html', subject: 'Ship code and squash bugs faster' },
  { step: 4, minDays: 15, file: 'emails/vexel-email-productivity.html', subject: 'Plan smarter and get more done' }
];

const headers = {
  accept: 'application/json',
  'content-type': 'application/json',
  'api-key': KEY
};

async function brevo(url, opts = {}) {
  const r = await fetch(`https://api.brevo.com/v3${url}`, { ...opts, headers });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`Brevo ${r.status}: ${data.message || JSON.stringify(data)}`);
  return data;
}

// Auto-create VEXEL_DRIP_STEP attribute if it doesn't exist yet
await fetch('https://api.brevo.com/v3/contacts/attributes/normal/VEXEL_DRIP_STEP', {
  method: 'POST',
  headers,
  body: JSON.stringify({ type: 'float' })
}).catch(() => {});

const list = await brevo(`/contacts/lists/${LIST_ID}/contacts?limit=500`);
const contacts = list.contacts || [];
console.log(`Checking ${contacts.length} contact(s) in list #${LIST_ID}`);

const now = Date.now();
for (const c of contacts) {
  if (c.emailBlacklisted) continue;
  const createdMs = Date.parse(c.createdAt || '');
  if (!createdMs) continue;
  const days = Math.floor((now - createdMs) / 86400000);
  const done = Number(c.attributes?.VEXEL_DRIP_STEP || 0);
  const next = STEPS.find((s) => s.step === done + 1);
  if (!next || days < next.minDays) continue;

  let html = fs.readFileSync(path.join(process.cwd(), next.file), 'utf8');
  html = html.replace(/\{\{UNSUBSCRIBE_URL\}\}/g, 'mailto:tryvexel+support@gmail.com?subject=Unsubscribe');

  await brevo('/smtp/email', {
    method: 'POST',
    body: JSON.stringify({
      sender: { name: 'Vexel', email: 'tryvexel@gmail.com' },
      replyTo: { name: 'Vexel Support', email: 'tryvexel+support@gmail.com' },
      to: [{ email: c.email, name: c.attributes?.FIRSTNAME || 'there' }],
      subject: next.subject,
      htmlContent: html
    })
  });

  await brevo(`/contacts/${encodeURIComponent(c.email)}`, {
    method: 'PUT',
    body: JSON.stringify({ attributes: { VEXEL_DRIP_STEP: next.step } })
  });

  console.log(`Sent step ${next.step} (${next.file}) to ${c.email}`);
}
