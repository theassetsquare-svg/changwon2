// 만들어진 쪽(out/)을 그대로 읽어 out/rss.xml 을 새로 쓴다 — 2026-12-27
// 왜: public/rss.xml 이 9월 초 제목 그대로라 지금 쪽 제목과 어긋났고 요약만 있었다.
//   네이버 안내: RSS 에는 최신 글을 요약이 아니라 본문 전체로 담는다.
// 고장 나도 사이트 만들기는 멈추지 않는다(앞 파일을 그대로 둔다).
import fs from 'node:fs';
import path from 'node:path';

const OUT = process.argv[2] || 'out', LIMIT = 50;
const un = (s) => s.replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d)).replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const flat = (s) => un(s.replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const attr = (h, re) => (h.match(re) || ['', ''])[1];

function bodyOf(h) {
  let b = (h.match(/<main[\s\S]*<\/main>/) || h.match(/<body[\s\S]*<\/body>/) || [''])[0];
  for (const t of ['script', 'style', 'nav', 'footer', 'header', 'button', 'svg', 'noscript', 'form']) b = b.replace(new RegExp(`<${t}\\b[\\s\\S]*?</${t}>`, 'g'), ' ');
  const seen = new Set(), out = [];
  for (const m of b.matchAll(/<(h[1-3]|p|li|tr|dt|dd|summary|blockquote)\b[^>]*>([\s\S]*?)<\/\1>/g)) {
    const x = flat(m[2]), link = flat((m[2].match(/<a\b[\s\S]*?<\/a>/g) || []).join(' '));
    const k = (s) => s.replace(/[\s·›▸→|-]/g, '');
    if (x.length < 2 || x === '광고' || k(x) === k(link) || seen.has(x)) continue;
    seen.add(x); out.push(x);
  }
  return out;
}

const sm = fs.readFileSync(path.join(OUT, 'sitemap.xml'), 'utf8');
// 고친 날이 없는 쪽은 앞 RSS 에 적힌 날짜를 쓴다
const old = {};
try { for (const [i] of fs.readFileSync(path.join(OUT, 'rss.xml'), 'utf8').matchAll(/<item>[\s\S]*?<\/item>/g)) { const l = un(attr(i, /<link>([^<]+)/)), d = new Date(attr(i, /<pubDate>([^<]+)/)); if (l && !isNaN(d)) old[l] = new Date(+d + 9 * 3600e3).toISOString().slice(0, 10); } } catch {}
const urls = [...sm.matchAll(/<url>[\s\S]*?<\/url>/g)].map(([b]) => ({ loc: un(attr(b, /<loc>([^<]+)/).trim()), d: attr(b, /<lastmod>(\d{4}-\d\d-\d\d)/) })).map((u) => ({ ...u, d: u.d || old[u.loc] || '' })).filter((u) => u.loc && u.d);
const origin = new URL(urls[0].loc).origin;
const items = [];
for (const u of urls.sort((a, b) => b.d.localeCompare(a.d))) {
  if (items.length >= LIMIT) break;
  const p = decodeURIComponent(new URL(u.loc).pathname);
  if (p === '/') continue;
  const f = [path.join(OUT, p, 'index.html'), path.join(OUT, p.replace(/\/$/, '') + '.html')].find((x) => fs.existsSync(x));
  if (!f) continue;
  const h = fs.readFileSync(f, 'utf8');
  if (/<meta[^>]*name="robots"[^>]*noindex/.test(h)) continue;
  const title = un(attr(h, /<title[^>]*>([^<]*)/)).trim(), body = bodyOf(h);
  if (!title || body.join('').length < 300) continue;
  items.push(`  <item>\n    <title>${esc(title)}</title>\n    <link>${esc(u.loc)}</link>\n    <guid isPermaLink="true">${esc(u.loc)}</guid>\n    <description>${esc(body.map((x) => `<p>${esc(x)}</p>`).join(''))}</description>\n    <pubDate>${new Date(u.d + 'T09:00:00+09:00').toUTCString()}</pubDate>\n  </item>`);
}
if (items.length < 5) { console.log(`RSS: 쪽이 ${items.length}개뿐 — 앞 파일을 그대로 둠`); process.exit(0); }
const home = fs.readFileSync(path.join(OUT, 'index.html'), 'utf8');
const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>${esc(un(attr(home, /<title[^>]*>([^<]*)/)).trim())}</title>
  <link>${origin}/</link>
  <atom:link href="${origin}/rss.xml" rel="self" type="application/rss+xml" />
  <description>${esc(un(attr(home, /name="description"[^>]*content="([^"]*)"/) || ''))}</description>
  <language>ko</language>
  <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${items.join('\n')}
</channel>
</rss>
`;
fs.writeFileSync(path.join(OUT, 'rss.xml'), xml);
console.log(`RSS: ${items.length}쪽 · ${Math.round(Buffer.byteLength(xml) / 1024)}KB`);
