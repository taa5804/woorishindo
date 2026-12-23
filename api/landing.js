const { REGIONS, RELIGIONS, TOPICS } = require('./seo-regions');

function esc(s) {
  return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

module.exports = async function handler(req, res) {
  const rawSlug = decodeURIComponent(String((req.query && req.query.slug) || '')).trim();
  const parts = rawSlug.split('-');

  // Parse <시도>-<시군구>-<종교>-<주제> or <세종특별자치시>-<종교>-<주제>
  let region = REGIONS[0];
  let rel = RELIGIONS[0];
  let topic = TOPICS[0];

  if (parts.length >= 3) {
    const topicSlug = parts[parts.length - 1];
    const relSlug = parts[parts.length - 2];
    const regName = parts.slice(0, parts.length - 2).join(' ');
    rel = RELIGIONS.find(r => r.slug === relSlug) || RELIGIONS[0];
    topic = TOPICS.find(t => t.slug === topicSlug) || TOPICS[0];
    region = REGIONS.find(r => r === regName) || regName || REGIONS[0];
  }

  const pageTitle = `${region} ${rel.slug} ${topic.title} | 우리아파트 안심신도`;
  const pageDesc = `${region} 지역 ${rel.slug} 전용 무설치 QR 플랫폼. ${rel.bulletin}(건당 20원), ${rel.leader} ${rel.video}(건당 50원), 010 비공개 ${rel.member} 안심주차 QR 카드(일반형 400원·고급형 800원, 부가세 별도).`;
  const canonical = `https://www.woorishindo.com/landing/${encodeURIComponent(rawSlug || `${region.replace(/\s+/g, '-')}-${rel.slug}-${topic.slug}`)}`;

  const regIdx = Math.max(0, REGIONS.indexOf(region));
  const nearby = [
    REGIONS[(regIdx + 1) % REGIONS.length],
    REGIONS[(regIdx + 2) % REGIONS.length],
    REGIONS[(regIdx + 3) % REGIONS.length],
    REGIONS[(regIdx + 4) % REGIONS.length]
  ];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: `${region} ${rel.slug} ${topic.title}`,
    description: pageDesc,
    areaServed: region,
    provider: { '@type': 'Organization', name: '우리아파트 안심신도', url: 'https://www.woorishindo.com' }
  };

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=86400, stale-while-revalidate=604800');

  res.status(200).send(`<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(pageTitle)}</title>
  <meta name="description" content="${esc(pageDesc)}" />
  <link rel="canonical" href="${esc(canonical)}" />
  <meta property="og:title" content="${esc(pageTitle)}" />
  <meta property="og:description" content="${esc(pageDesc)}" />
  <meta property="og:url" content="${esc(canonical)}" />
  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    @import url('https://cdn.jsdelivr.net/gh/orioncactus/pretendard/dist/web/static/pretendard.css');
    body { font-family: 'Pretendard', sans-serif; background: #f8fafc; color: #0f172a; }
  </style>
</head>
<body class="min-h-screen flex flex-col">
  <header class="bg-white border-b border-slate-200 sticky top-0 z-30">
    <div class="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-3 flex-wrap">
      <a href="/" class="text-base font-extrabold text-slate-900">우리아파트 안심신도</a>
      <div class="flex gap-2">
        <a href="/qr-sample" class="px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 text-xs font-extrabold">QR 샘플보기</a>
        <a href="/directory" class="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold">전국 지역별 안내</a>
        <a href="/room?room=${rel.room}" class="px-3.5 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-extrabold">${esc(rel.slug)} 등록방 입장 →</a>
      </div>
    </div>
  </header>

  <section class="bg-slate-900 text-white py-12 px-4 text-center">
    <div class="max-w-3xl mx-auto">
      <span class="inline-block text-xs font-bold px-3 py-1 rounded-full bg-white/15 text-slate-200 mb-3">${esc(region)} · ${esc(rel.slug)} 전용 플랫폼</span>
      <h1 class="text-2xl md:text-4xl font-extrabold leading-tight mb-3">${esc(region)} ${esc(rel.slug)}<br>${esc(topic.title)}</h1>
      <p class="text-sm md:text-base text-slate-300 mb-6">${esc(pageDesc)}</p>
      <div class="flex flex-wrap justify-center gap-3">
        <a href="/room?room=${rel.room}" class="px-6 py-3 rounded-xl bg-white text-slate-900 font-extrabold text-sm hover:bg-slate-100">${esc(rel.slug)} 전용 코드 발급 · 등록하기 →</a>
        <a href="/qr-sample" class="px-6 py-3 rounded-xl bg-white/15 border border-white/30 text-white font-bold text-sm hover:bg-white/25">원형·사각 QR 샘플 보기</a>
      </div>
    </div>
  </section>

  <main class="max-w-5xl mx-auto px-4 py-10 space-y-8 flex-1 w-full">
    <section class="grid md:grid-cols-3 gap-5">
      <div class="bg-white rounded-2xl border border-slate-200 p-6">
        <span class="text-xs font-extrabold px-2.5 py-1 rounded bg-blue-50 text-blue-700">건당 20원 (VAT 별도)</span>
        <h2 class="text-lg font-extrabold mt-3 mb-2">${esc(rel.bulletin)} 발송</h2>
        <p class="text-sm text-slate-600 leading-relaxed">${esc(region)} ${esc(rel.slug)} ${esc(rel.member)} 스마트폰에 큰 글씨 보기와 ${esc(rel.account)} 원터치 복사를 지원합니다.</p>
      </div>
      <div class="bg-white rounded-2xl border border-slate-200 p-6">
        <span class="text-xs font-extrabold px-2.5 py-1 rounded bg-purple-50 text-purple-700">건당 50원 (VAT 별도)</span>
        <h2 class="text-lg font-extrabold mt-3 mb-2">${esc(rel.leader)} ${esc(rel.video)}</h2>
        <p class="text-sm text-slate-600 leading-relaxed">외부 링크 이동 없이 알림 터치 즉시 1분~1분 30초 말씀 영상이 바로 재생됩니다.</p>
      </div>
      <div class="bg-white rounded-2xl border border-slate-200 p-6">
        <span class="text-xs font-extrabold px-2.5 py-1 rounded bg-emerald-50 text-emerald-700">일반 400원 / 고급 800원</span>
        <h2 class="text-lg font-extrabold mt-3 mb-2">${esc(rel.member)} 안심주차 QR 카드</h2>
        <p class="text-sm text-slate-600 leading-relaxed">010 개인번호 노출 없이 주차장 이중주차 연락을 해결하며 300장·600장·1,100장 단위로 맞춤 제작합니다.</p>
      </div>
    </section>

    <section class="bg-white rounded-2xl border border-slate-200 p-6">
      <h2 class="text-base font-extrabold text-slate-900 mb-3">${esc(region)} ${esc(rel.slug)} 다른 서비스 및 인근 지역 안내</h2>
      <div class="flex flex-wrap gap-2 text-xs">
        ${TOPICS.map(t => `<a href="/landing/${encodeURIComponent(`${region.replace(/\s+/g, '-')}-${rel.slug}-${t.slug}`)}" class="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 font-bold text-slate-700">${esc(region)} ${esc(rel.slug)} ${esc(t.slug)}</a>`).join('')}
        ${nearby.map(n => `<a href="/landing/${encodeURIComponent(`${n.replace(/\s+/g, '-')}-${rel.slug}-${topic.slug}`)}" class="px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 font-bold text-blue-700">${esc(n)} ${esc(rel.slug)} ${esc(topic.slug)}</a>`).join('')}
      </div>
    </section>
  </main>

  <footer class="bg-slate-900 text-slate-400 text-xs text-center py-6 px-4">
    우리아파트 안심신도 (woorishindo.com) · 문의: 062-952-4150 / 010-2286-4150
  </footer>
</body>
</html>`);
};
