const { REGIONS, RELIGIONS, TOPICS } = require('./seo-regions');

module.exports = async function handler(req, res) {
  const base = 'https://www.woorishindo.com';
  const urls = [
    `${base}/`,
    `${base}/room?room=church`,
    `${base}/room?room=catholic`,
    `${base}/room?room=temple`,
    `${base}/qr-sample`,
    `${base}/directory`
  ];

  for (const r of REGIONS) {
    const rSlug = r.replace(/\s+/g, '-');
    for (const rel of RELIGIONS) {
      for (const t of TOPICS) {
        urls.push(`${base}/landing/${encodeURIComponent(`${rSlug}-${rel.slug}-${t.slug}`)}`);
      }
    }
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map(u => `  <url><loc>${u}</loc><changefreq>weekly</changefreq></url>`)
    .join('\n')}\n</urlset>`;

  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=86400, stale-while-revalidate=604800');
  res.status(200).send(xml);
};
