// Adds the Telegram channel block to any new page that does not have it yet.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join, relative, dirname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../web/', import.meta.url));
const SITE = 'https://jfeldman777.github.io/buddy/';
const CSS = null;
const LD = "<script type=\"application/ld+json\" data-tg-author>{\"@context\": \"https://schema.org\", \"@type\": \"Person\", \"@id\": \"https://jfeldman777.github.io/books/#author\", \"name\": \"Яков Фельдман\", \"alternateName\": [\"Yakov Feldman\", \"Jacob Feldman\"], \"description\": \"Философ, создатель Теории уровней абстрактного интеллекта (ТУАИ), автор Telegram-канала «Инженер-философия».\", \"url\": \"https://jfeldman777.github.io/books/\", \"sameAs\": [\"https://t.me/tuai_school\", \"https://aromatic-keyboard-369.notion.site/22522db3cb0880f1a1fffd512d49ceba\", \"https://www.patreon.com/cw/jacobfeldman\", \"https://sponsr.ru/jfeldman/\", \"https://stihi.ru/avtor/yf\", \"https://www.youtube.com/c/JacobFeldman\", \"https://www.facebook.com/jacob.feldman\", \"https://vk.com/jfeldman777\", \"https://github.com/jfeldman777\"]}</script>";
const BLOCK = "<!--tg-channel--><aside class=\"tg-channel\" lang=\"ru\" aria-label=\"Telegram-канал автора\"><p class=\"tg-channel__p tg-channel__title\"><strong>Инженер-философия | Яков Фельдман</strong></p><p class=\"tg-channel__p tg-channel__text\">Инструменты для понимания и точных решений. Диалог, воспитание, выбор, стратегия.</p><p class=\"tg-channel__p tg-channel__cta\"><a class=\"tg-channel__link\" href=\"https://t.me/tuai_school\" target=\"_blank\" rel=\"me noopener\">Подписаться на Telegram-канал</a></p></aside><!--/tg-channel-->";

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : /\.html?$/i.test(e.name) ? [join(dir, e.name)] : []);
}

const added = [];
for (const file of walk(ROOT)) {
  let html = readFileSync(file, 'utf8');
  if (html.includes('tg-channel') || /<meta[^>]+name=["']?robots[^>]+noindex/i.test(html)) continue;
  if (!/<\/head>/i.test(html) || !/<\/body>/i.test(html)) continue;
  const path = relative(ROOT, file).split(sep).join('/').replace(/(^|\/)index\.html$/, '$1');
  const url = SITE + encodeURI(path);
  let head = '';
  if (!/rel=["']?canonical/i.test(html)) head += `<link rel="canonical" href="${url}">\n`;
  if (CSS) head += `<link rel="stylesheet" href="${relative(dirname(file), join(ROOT, CSS)).split(sep).join('/')}?v=1">\n`;
  head += LD + '\n';
  html = html.replace(/<\/head>/i, (m) => head + m);
  const at = /<\/main>/i.test(html) ? /<\/main>/i : /<\/body>/i;
  html = html.replace(at, (m) => BLOCK + '\n' + m);
  writeFileSync(file, html);
  added.push(url);
  console.log('telegram channel: ' + relative(ROOT, file));
}

const map = join(ROOT, 'sitemap.xml');
if (added.length) {
  let xml = readFileSync(map, 'utf8');
  for (const url of added) {
    if (!xml.includes(`<loc>${url}</loc>`)) xml = xml.replace('</urlset>', `  <url><loc>${url}</loc></url>\n</urlset>`);
  }
  writeFileSync(map, xml);
}
