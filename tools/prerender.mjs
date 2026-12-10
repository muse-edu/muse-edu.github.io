/* Muse - static route pages for GitHub Pages.
   Copies the app shell into subject/<slug>/ and chapter/<slug>/<ch>/ so every
   shared link answers 200 with its own title, description and preview image.
   Runs from the repo root: node tools/prerender.mjs */
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const SITE = 'https://muse-edu.github.io';
const DOT = String.fromCharCode(183);
const SEP = ' ' + DOT + ' ';

const chaptersSrc = fs.readFileSync(path.join(root, 'data', 'chapters.js'), 'utf8');
const data = new Function(chaptersSrc + '\nreturn { subjects: subjects, videos: videos };')();
const subjects = data.subjects;
const videos = data.videos || {};

function cleanVtt(raw) {
  const out = [];
  const lines = String(raw || '').replace(/\r/g, '').split('\n');
  let start = null, buf = [], last = '';
  function flush() {
    if (start === null) return;
    const text = buf.join(' ').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
    buf = [];
    if (!text || text === last) return;
    last = text;
    out.push([Math.round(start), text]);
  }
  for (const raw2 of lines) {
    const line = raw2.trim();
    const m = /^(\d+):(\d+):(\d+)[.,](\d+)\s*-->/.exec(line);
    if (m) {
      flush();
      start = (+m[1]) * 3600 + (+m[2]) * 60 + (+m[3]);
      continue;
    }
    if (!line || /^WEBVTT/i.test(line) || /^(NOTE|STYLE|REGION|Kind|Language)\b/i.test(line) || /^\d+$/.test(line)) {
      if (!line) flush();
      continue;
    }
    if (start !== null) buf.push(line);
  }
  flush();
  return out;
}

const searchIndex = { chapters: [] };
for (const subject of subjects) {
  for (const chapter of subject.chapters) {
    const key = subject.slug + '/' + chapter.slug;
    const cap = (videos[key] && videos[key].captions) || '';
    let segs = [];
    if (cap) {
      const file = path.join(root, 'videos', 'captions', cap.split('/').pop());
      if (fs.existsSync(file)) segs = cleanVtt(fs.readFileSync(file, 'utf8'));
    }
    searchIndex.chapters.push({ k: key, s: subject.name, t: chapter.title, segs });
  }
}
write('search-index.json', JSON.stringify(searchIndex));
console.log('search index: ' + searchIndex.chapters.length + ' chapters, ' + searchIndex.chapters.reduce(function (n, c) { return n + c.segs.length; }, 0) + ' segments');
const tpl = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const descMatch = tpl.match(/<meta name="description" content="([^"]*)"/);
const HOME_DESC = descMatch ? descMatch[1] : 'Muse';

function esc(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function artFor(key) {
  const name = key.split('/').join('-') + '.jpg';
  return fs.existsSync(path.join(root, 'art', name)) ? SITE + '/art/' + name : SITE + '/art/madkhal-ch1.jpg';
}

function seoBlock(title, desc, url, image, noindex) {
  const lines = [
    '<meta property="og:type" content="' + (noindex ? 'website' : 'article') + '" />',
    '<meta property="og:site_name" content="Muse" />',
    '<meta property="og:title" content="' + esc(title) + '" />',
    '<meta property="og:description" content="' + esc(desc) + '" />',
    '<meta property="og:image" content="' + esc(image) + '" />',
    '<meta property="og:url" content="' + esc(url) + '" />',
    '<meta name="twitter:card" content="summary_large_image" />'
  ];
  lines.push(noindex ? '<meta name="robots" content="noindex" />' : '<link rel="canonical" href="' + esc(url) + '" />');
  return lines.join('\n');
}

function page(title, desc, url, image, noindex) {
  let html = tpl;
  html = html.replace(/<title>[\s\S]*?<\/title>/, '<title>' + esc(title) + '</title>');
  html = html.replace(/<meta name="description" content="[^"]*"\s*\/>/, '<meta name="description" content="' + esc(desc) + '" />');
  html = html.replace(/<!-- seo:start -->[\s\S]*?<!-- seo:end -->/, '<!-- seo:start -->\n' + seoBlock(title, desc, url, image, noindex) + '\n<!-- seo:end -->');
  return html;
}

function write(rel, content) {
  const full = path.join(root, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content);
}

for (const dir of ['subject', 'chapter']) {
  fs.rmSync(path.join(root, dir), { recursive: true, force: true });
}

const urls = [SITE + '/'];
let pages = 0;

for (const subject of subjects) {
  const subjectUrl = SITE + '/subject/' + subject.slug;
  const first = subject.chapters[0];
  const subjectDesc = subject.name + SEP + subject.chapters.length + SEP + 'Muse';
  write('subject/' + subject.slug + '/index.html', page(subject.name + SEP + 'Muse', subjectDesc, subjectUrl, first ? artFor(subject.slug + '/' + first.slug) : SITE + '/art/madkhal-ch1.jpg', false));
  urls.push(subjectUrl);
  pages += 1;
  for (const chapter of subject.chapters) {
    const key = subject.slug + '/' + chapter.slug;
    const chapterUrl = SITE + '/chapter/' + key;
    const chapterDesc = chapter.title + SEP + subject.name + SEP + 'Muse';
    write('chapter/' + key + '/index.html', page(chapter.title + SEP + subject.name + SEP + 'Muse', chapterDesc, chapterUrl, artFor(key), false));
    urls.push(chapterUrl);
    pages += 1;
  }
}

const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n'
  + '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
  + urls.map((u) => '  <url><loc>' + u + '</loc></url>').join('\n')
  + '\n</urlset>\n';
write('sitemap.xml', sitemap);
write('404.html', page('Muse', HOME_DESC, SITE + '/404.html', SITE + '/art/madkhal-ch1.jpg', true));
console.log('prerendered ' + pages + ' routes');
