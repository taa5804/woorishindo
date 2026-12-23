const SUPABASE_URL = process.env.SUPABASE_URL || 'https://dcysjuxyjqtvkihdsjvv.supabase.co';
const SUPABASE_KEY = process.env.SUPABASE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRjeXNqdXh5anF0dmtpaGRzanZ2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODI5NzY0ODQsImV4cCI6MjA5ODU1MjQ4NH0.zWBUFjbMFsW5VFBJHZ4EWj44WurJ9286vU7wFgiaqWs';
const WEBHOOK_SECRET = process.env.BANK_WEBHOOK_SECRET || 'wooriapt_nh_2026';

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-webhook-secret');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const secret = req.headers['x-webhook-secret'] || body.secret;
    if (secret !== WEBHOOK_SECRET) return res.status(401).json({ error: 'Unauthorized' });

    const amount = Number(String(body.amount || 0).replace(/[^0-9]/g, ''));
    const depositor = String(body.depositor || '').trim();
    if (!amount || !depositor) return res.status(400).json({ error: 'Missing amount or depositor' });

    const headers = {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
      'Content-Type': 'application/json'
    };

    const q = `${SUPABASE_URL}/rest/v1/b2b_orders?id=like.chg_*&status=eq.${encodeURIComponent('충전대기(입금확인중)')}&order=created_at.desc`;
    const r = await fetch(q, { headers });
    const rows = await r.json();
    const matched = (Array.isArray(rows) ? rows : []).find(
      row => Number(row.qty) === amount && String(row.managerName || '').trim() === depositor
    );
    if (!matched) return res.status(200).json({ matched: false, message: 'No matching pending request' });

    await fetch(`${SUPABASE_URL}/rest/v1/b2b_orders?id=eq.${encodeURIComponent(matched.id)}`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify({ status: '충전완료' })
    });

    return res.status(200).json({ matched: true, approvedId: matched.id });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};
