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
      const r = await fetch(`${SUPABASE_URL}/rest/v1/b2b_orders?order=created_at.desc&limit=200`, { headers });
      const data = await r.json();
      if (!r.ok) return res.status(500).json({ error: data });
      return res.status(200).json({ orders: Array.isArray(data) ? data : [] });
    }

    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
      const row = {
        id: body.id || ('shindo_' + Date.now()),
        company: body.company || '',
        branch: body.branch || '',
        team: body.team || '',
        managerName: body.managerName || '',
        managerPhone: body.managerPhone || '',
        qty: Number(body.qty || 0),
        qrRange: body.qrRange || '',
        address: body.address || '',
        orderDate: body.orderDate || new Date().toLocaleDateString('ko-KR'),
        status: body.status || '접수완료'
      };
      const r = await fetch(`${SUPABASE_URL}/rest/v1/b2b_orders`, {
        method: 'POST',
        headers: { ...headers, Prefer: 'return=representation' },
        body: JSON.stringify(row)
      });
      const data = await r.json();
      if (!r.ok) return res.status(500).json({ error: data });
      return res.status(200).json({ success: true, order: Array.isArray(data) ? data[0] : data });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};
