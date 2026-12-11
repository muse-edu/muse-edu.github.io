/* Muse — يبني بطاقات «مراجعة سريعة» من نص الفصول نفسه (بدون أي خدمة مدفوعة).
   لكل فصل: بنختار جُمل واضحة، بنشيل منها كلمة مفتاحية، والاختيارات ٤ كلمات
   من نفس الفصل/فصول تانية. الناتج: data/review.json
   التشغيل: node tools/review.mjs */
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const CAPS = path.join(root, 'videos/captions');
const OUT = path.join(root, 'data/review.json');
const PER_CHAPTER = 5;

const src = fs.readFileSync(path.join(root, 'data/chapters.js'), 'utf8');
const subjects = [];
{
  const re = /\{\s*slug:\s*'([^']+)',\s*name:\s*'([^']+)',\s*chapters:\s*\[([\s\S]*?)\]\s*,?\s*\}/g;
  let m;
  while ((m = re.exec(src))) {
    const chapters = [];
    const cre = /\{\s*slug:\s*'([^']+)',\s*title:\s*'([^']+)'/g;
    let c;
    while ((c = cre.exec(m[3]))) chapters.push({ slug: c[1], title: c[2] });
    subjects.push({ slug: m[1], name: m[2], chapters });
  }
}

function cues(file) {
  const raw = fs.readFileSync(file, 'utf8').replace(/\r/g, '');
  const out = [];
  for (const block of raw.split(/\n{2,}/)) {
    const lines = block.split('\n');
    const at = lines.findIndex((l) => l.includes('-->'));
    if (at < 0) continue;
    const text = lines.slice(at + 1).join(' ').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
    if (text) out.push(text);
  }
  return out;
}

const STOP = new Set(('في من على عن إلى الى مع اللي هو هي إحنا احنا ده دي كده كدا يعني بس مش ما لا أن إن او أو '
  + 'كل بعد قبل فيه فيها بيه بيها عشان علشان لما كمان تاني جدا برضه لكن ولا أنا إنت انت هما لازم ممكن').split(/\s+/));

function words(s) {
  return s.replace(/[«»"'()،؛:؟!.,]/g, ' ').split(/\s+/).filter(Boolean);
}

function stripPrefix(w) {
  return w.replace(/^(ال|و|ب|ل|ك|ف)/, '');
}

function pickTerm(sentence) {
  const ws = words(sentence);
  let best = null;
  for (const w of ws) {
    const clean = stripPrefix(w);
    if (clean.length < 5 || clean.length > 12) continue;
    if (STOP.has(w) || STOP.has(clean)) continue;
    if (/^[\d٠-٩]+$/.test(clean)) continue;
    if (!best || clean.length > stripPrefix(best).length) best = w;
  }
  return best;
}

/* بعض الفصول ملف الترجمة بتاعها اسمه مش على القاعدة (subject-chapter)،
   فبنوصّلها بالاسم الصح هنا بدل ما نكرر الملفات. */
const CAPTION_ALIAS = {
  'arabiyya/ch1': 'ar-ch1.vtt',
  'urud/ch3-p1': 'urud-ch3a.vtt',
  'urud/ch3-p2': 'urud-ch3b.vtt',
  'urud/ch3-p3': 'urud-ch3c.vtt',
};

const chapterTexts = [];
for (const s of subjects) {
  for (const c of s.chapters) {
    const alias = CAPTION_ALIAS[s.slug + '/' + c.slug];
    const f = path.join(CAPS, alias || (s.slug + '-' + c.slug + '.vtt'));
    if (!fs.existsSync(f)) continue;
    chapterTexts.push({ key: s.slug + '/' + c.slug, subject: s.name, title: c.title, cues: cues(f) });
  }
}

const pool = [];
for (const ch of chapterTexts) {
  for (const c of ch.cues) {
    for (const w of words(c)) {
      const clean = stripPrefix(w);
      if (clean.length >= 5 && clean.length <= 12 && !STOP.has(clean)) pool.push(clean);
    }
  }
}
const uniqPool = Array.from(new Set(pool));

/* الفصول اللي ليها بطاقات في data/review.json بنسيبها زي ما هي،
   وبنولّد بطاقات للناقص بس — عشان إضافة فصل جديد متغيّرش أسئلة الفصول التانية. */
const existing = [];
try {
  const prev = JSON.parse(fs.readFileSync(OUT, 'utf8'));
  if (Array.isArray(prev.cards)) existing.push(...prev.cards);
} catch (e) {}
const have = new Set(existing.map((c) => c.k));

const cards = [];
let seed = 7;
function rnd(n) {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return seed % n;
}

for (const ch of chapterTexts) {
  if (have.has(ch.key)) continue;
  const BOILER = /(Muse|أهلاً بيك|هنقف فيه على|الفصل الأول من مادة|الفصل ده بيجاوب|تعالى نشوف|يلا بينا)/;
  const sents = ch.cues.filter((c) => c.length >= 50 && c.length <= 150 && !BOILER.test(c));
  const picked = [];
  const used = new Set();
  for (const s of sents) {
    if (picked.length >= PER_CHAPTER) break;
    const term = pickTerm(s);
    if (!term) continue;
    const clean = stripPrefix(term);
    if (used.has(clean)) continue;
    const q = s.replace(term, '▭▭▭');
    if (q === s) continue;
    const distract = [];
    let guard = 0;
    while (distract.length < 3 && guard < 300) {
      guard += 1;
      const cand = uniqPool[rnd(uniqPool.length)];
      if (!cand || cand === clean) continue;
      if (Math.abs(cand.length - clean.length) > 4) continue;
      if (distract.includes(cand)) continue;
      distract.push(cand);
    }
    if (distract.length < 3) continue;
    used.add(clean);
    const options = distract.concat([clean]);
    for (let i = options.length - 1; i > 0; i--) {
      const j = rnd(i + 1);
      const t = options[i];
      options[i] = options[j];
      options[j] = t;
    }
    picked.push({
      id: ch.key + '#' + picked.length,
      k: ch.key,
      sub: ch.subject,
      title: ch.title,
      q,
      a: clean,
      options
    });
  }
  cards.push(...picked);
}

const merged = existing.concat(cards);
fs.writeFileSync(OUT, JSON.stringify({ built: new Date().toISOString().slice(0, 10), cards: merged }) + '\n');
console.log('chapters', chapterTexts.length, 'new cards', cards.length, 'total', merged.length, 'bytes', fs.statSync(OUT).size);
