const SUPABASE_URL = process.env.SUPABASE_URL || 'https://dcysjuxyjqtvkihdsjvv.supabase.co';
const SUPABASE_KEY = process.env.SUPABASE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRjeXNqdXh5anF0dmtpaGRzanZ2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODI5NzY0ODQsImV4cCI6MjA5ODU1MjQ4NH0.zWBUFjbMFsW5VFBJHZ4EWj44WurJ9286vU7wFgiaqWs';

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const headers = {
    apikey: SUPABASE_KEY,
    Authorization: `Bearer ${SUPABASE_KEY}`,
    'Content-Type': 'application/json'
  };

  try {
    if (req.method === 'GET') {
      const r = await fetch(`${SUPABASE_URL}/rest/v1/b2b_orders?id=like.chg_*&order=created_at.desc&limit=100`, { headers });
      const data = await r.json();
      if (!r.ok) return res.status(500).json({ error: data });
      return res.status(200).json({ charges: Array.isArray(data) ? data : [] });
    }

    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
      const action = body.action || 'request';

      if (action === 'request') {
        const row = {
          id: body.id || ('chg_shindo_' + Date.now()),
          company: body.company || '[안심신도] 선불충전',
          branch: body.room || 'church',
          team: '선불충전',
          managerName: body.depositor || '',
          managerPhone: body.phone || '',
          qty: Number(body.amount || 0),
          qrRange: '농협 199-02-289684',
          address: '',
          orderDate: new Date().toLocaleDateString('ko-KR'),
          status: '충전대기(입금확인중)'
        };
        const r = await fetch(`${SUPABASE_URL}/rest/v1/b2b_orders`, {
          method: 'POST',
          headers: { ...headers, Prefer: 'return=representation' },
          body: JSON.stringify(row)
        });
        const data = await r.json();
        if (!r.ok) return res.status(500).json({ error: data });
        return res.status(200).json({ success: true, charge: Array.isArray(data) ? data[0] : data });
      }

      if (action === 'approve' || action === 'reject') {
        const status = action === 'approve' ? '충전완료' : '반려';
        const r = await fetch(`${SUPABASE_URL}/rest/v1/b2b_orders?id=eq.${encodeURIComponent(body.id)}`, {
          method: 'PATCH',
          headers: { ...headers, Prefer: 'return=representation' },
          body: JSON.stringify({ status })
        });
        const data = await r.json();
        if (!r.ok) return res.status(500).json({ error: data });
        return res.status(200).json({ success: true, charge: Array.isArray(data) ? data[0] : data });
      }

      return res.status(400).json({ error: 'Invalid action' });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};
