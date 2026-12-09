#!/usr/bin/env python3
# Rebuild assist/*.json from the lesson notes PDFs in files/.
import re, json, subprocess, sys, html



AR = re.compile(r'[\u0621-\u064a]')
MARK = re.compile('[\u064B-\u0652\u0670\u06D6-\u06ED]')


def words_with_pos(pdf, first, last):
    xml = subprocess.run(['pdftotext', '-bbox-layout', '-f', str(first), '-l', str(last), pdf, '-'],
                         capture_output=True, text=True).stdout
    pages = []
    for pm in re.finditer(r'<page width="([\d.]+)" height="([\d.]+)">(.*?)</page>', xml, re.S):
        ws = []
        for m in re.finditer(r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">(.*?)</word>', pm.group(3), re.S):
            x0, y0, x1, y1 = map(float, m.group(1, 2, 3, 4))
            ws.append((y0, y1, x0, x1, html.unescape(m.group(5))))
        pages.append(ws)
    return pages


def lines_of_page(ws, tol=3.2):
    if not ws:
        return []
    rows = []
    for w in sorted(ws, key=lambda t: (t[0], t[1])):
        ymid = (w[0] + w[1]) / 2
        placed = False
        for r in rows:
            if abs(r['ymid'] - ymid) <= tol:
                r['ws'].append(w)
                r['ymid'] = (r['ymid'] * (len(r['ws']) - 1) + ymid) / len(r['ws'])
                placed = True
                break
        if not placed:
            rows.append({'ymid': ymid, 'ws': [w]})
    rows.sort(key=lambda r: r['ymid'])
    out = []
    for r in rows:
        toks = []
        for w in sorted(r['ws'], key=lambda w: -w[2]):
            t = w[4]
            if MARK.fullmatch(t):
                continue
            if AR.search(t) and not re.search(r'[A-Za-z]', t):
                t = t[::-1]
            toks.append((w[2], w[3], t))
        if not toks:
            continue
        line = toks[0][2]
        for i in range(1, len(toks)):
            gap = toks[i - 1][0] - toks[i][1]
            line += (' ' if gap > 1.0 else '') + toks[i][2]
        line = re.sub(r'\s+', ' ', line).strip()
        if not AR.search(line):
            continue
        out.append(line)
    return out


def clean(t):
    return re.sub('[\u202a-\u202e\u200e\u200f\u200b]', '', t).replace('\u0640', '')


def page_lines(pdf, first, last):
    res = []
    for p in words_with_pos(pdf, first, last):
        res.extend(lines_of_page(p))
    return [clean(l) for l in res]




import re, json, sys

AR = re.compile(r'[\u0621-\u064a]')
MARK = re.compile('[\u064B-\u0652\u0670\u06D6-\u06ED]')
CELL_GAP = 11.0

RANGES = {
    'manahij/ch1': (3, 11), 'manahij/ch2': (12, 19), 'manahij/ch3': (20, 32),
    'tarikh/ch1': (3, 7), 'tarikh/ch2': (8, 13), 'tarikh/ch3': (14, 20),
    'tarikh/ch4': (21, 28), 'tarikh/ch5': (29, 33), 'tarikh/ch6': (34, 38),
    'tarikh/ch7': (39, 48), 'tarikh/ch8': (49, 57),
}
HEADERS = {'manahij': 'المناهج وتنظيماتها',
           'tarikh': 'تاريخ الموسيقى العالمية — الفرقة الأولى'}
PDFS = {'manahij': 'files/notes-manahij.pdf', 'tarikh': 'files/notes-tarikh.pdf'}


def rows_of_page(ws, tol=3.2):
    """Return list of (text, cells) for each visual line."""
    if not ws:
        return []
    rows = []
    for w in sorted(ws, key=lambda t: (t[0], t[1])):
        ymid = (w[0] + w[1]) / 2
        for r in rows:
            if abs(r['ymid'] - ymid) <= tol:
                r['ws'].append(w)
                r['ymid'] = (r['ymid'] * (len(r['ws']) - 1) + ymid) / len(r['ws'])
                break
        else:
            rows.append({'ymid': ymid, 'ws': [w]})
    rows.sort(key=lambda r: r['ymid'])
    out = []
    for r in rows:
        toks = []
        for w in sorted(r['ws'], key=lambda w: -w[2]):
            t = w[4]
            if MARK.fullmatch(t):
                continue
            if AR.search(t) and not re.search(r'[A-Za-z]', t):
                t = t[::-1]
            toks.append((w[2], w[3], t))
        if not toks:
            continue
        cells = [[toks[0]]]
        for i in range(1, len(toks)):
            gap = toks[i - 1][0] - toks[i][1]
            if gap > CELL_GAP:
                cells.append([toks[i]])
            else:
                cells[-1].append(toks[i])
        def jc(cell):
            s = cell[0][2]
            for k in range(1, len(cell)):
                gap = cell[k - 1][0] - cell[k][1]
                s += (' ' if gap > 1.0 else '') + cell[k][2]
            return re.sub(r'\s+', ' ', s).strip()
        cs = [jc(c) for c in cells]
        line = ' '.join(cs)
        if not AR.search(line):
            continue
        out.append((re.sub(r'\s+', ' ', line).strip(), cs))
    return out


def chapter_rows(key):
    subj = key.split('/')[0]
    first, last = RANGES[key]
    res = []
    for p in words_with_pos(PDFS[subj], first, last):
        res.extend(rows_of_page(p))
    out = []
    for text, cells in res:
        text = clean(text)
        if text == HEADERS[subj]:
            continue
        if re.fullmatch(r'\d{1,3}', text):
            continue
        if len(text) <= 2:
            continue
        out.append((text, [clean(c) for c in cells]))
    return out


def is_q(l):
    return l == 'س' or l.startswith('س ') or l.startswith('سّ')


def is_a(l):
    return l.startswith('ج') and (l == 'ج' or l[1:].lstrip().startswith(':'))


def short_heading(l):
    return (len(l) <= 62 and len(l.split()) <= 9 and not l.startswith(('.', 'س', 'ج'))
            and not l.endswith(('،', '؛', ',', '.', '؟')) and not re.match(r'^\d', l))


def parse(rows):
    units = []
    heading = ''
    qtext = ''
    buf = []
    tbuf = []
    state = 'n'

    def flush():
        nonlocal qtext, buf, tbuf
        if tbuf:
            head = tbuf[0]
            rows = []
            for r in tbuf[1:]:
                if len(r) == len(head) and len(r) > 1:
                    rows.append('، '.join(head[k].strip() + ': ' + r[k].strip() for k in range(len(r))))
                elif len(r) == 1:
                    rows.append(r[0])
            if rows:
                buf.append('؛ '.join(rows))
            elif len(head) == 1:
                buf.append(head[0])
            tbuf = []
        txt = ' '.join(buf).strip()
        if qtext and txt:
            units.append(('qa', qtext.strip(), txt, heading))
        elif txt and heading:
            units.append(('topic', heading, txt, heading))
        qtext = ''
        buf = []

    for i, (text, cells) in enumerate(rows):
        if is_q(text):
            flush()
            state = 'q'
            qtext = text[1:].strip().lstrip('ّ').strip()
            continue
        if is_a(text):
            rest = text.split(':', 1)[1].strip() if ':' in text else ''
            state = 'a'
            if rest:
                buf.append(rest)
            continue
        if state == 'q':
            if qtext and (qtext.endswith('؟') or qtext.endswith('.') or qtext.endswith(':')):
                state = 'a'
                buf.append(text)
            else:
                qtext = (qtext + ' ' + text).strip()
            continue
        if state == 'a':
            if short_heading(text) and i + 1 < len(rows) and is_q(rows[i + 1][0]):
                flush()
                heading = text
                state = 'n'
                continue
            if len(cells) >= 2:
                tbuf.append(cells)
            else:
                buf.append(text)
            continue
        if short_heading(text) and not buf:
            heading = text
            continue
        if short_heading(text) and i + 1 < len(rows) and is_q(rows[i + 1][0]):
            flush()
            heading = text
            continue
        if len(cells) >= 2:
            tbuf.append(cells)
        else:
            buf.append(text)
    flush()
    return units


def tidy(t):
    t = re.sub(r'\s+', ' ', t)
    t = re.sub(r'\.(\d)', r' \1)', t)
    t = re.sub(r'\s+([،؛:.])', r'\1', t)
    t = re.sub(r'([،؛:])(?=\S)', r'\1 ', t)
    t = re.sub(r'…', ' ', t)
    return t.strip()


def label(s):
    s = tidy(s)
    s = re.sub(r'^(أولاً|ثانياً|ثالثاً|رابعاً|خامساً|سادساً|سابعاً|ثامناً|تاسعاً|عاشراً)\s*:\s*', '', s)
    s = re.sub(r'^القسم\s+(الأول|الثاني|الثالث|الرابع|الخامس)\s*:\s*', '', s)
    return s.strip()


def junk_label(h):
    return (not h) or h.startswith('و') or len(h) > 48 or any(x in h for x in ['كما في', 'يجب أن', 'هي ', 'فإن', 'التي '])


def clip(t, n=240):
    t = t.strip()
    if len(t) <= n:
        return t
    cut = t[:n]
    m = max(cut.rfind('.'), cut.rfind('؛'), cut.rfind('؟'))
    if m > n * 0.5:
        return cut[:m + 1]
    return cut.rsplit(' ', 1)[0] + '…'


def build(key, max_units=40):
    rows = chapter_rows(key)
    units = parse(rows)
    out = []
    last = ''
    seen = set()
    for k, h, t, sec in units:
        t = tidy(t)
        t = re.sub(r'^كما في الجدول:\s*', '', t)
        if len(t) < 60:
            continue
        s = last if junk_label(sec) else label(sec)
        if not junk_label(sec):
            last = label(sec)
        h = tidy(h)
        sig = re.sub(r'\W', '', h)[:40] or re.sub(r'\W', '', t)[:40]
        if sig in seen:
            continue
        seen.add(sig)
        lim = 1600 if ('؛' in t and t.count(':') >= 2) else 240
        out.append({'q': h, 'a': clip(t, lim), 's': s})
    return out[:max_units]




KEYS = ['manahij/ch1', 'manahij/ch2', 'manahij/ch3',
        'tarikh/ch1', 'tarikh/ch2', 'tarikh/ch3', 'tarikh/ch4',
        'tarikh/ch5', 'tarikh/ch6', 'tarikh/ch7', 'tarikh/ch8']

if __name__ == '__main__':
    import os
    os.makedirs('assist', exist_ok=True)
    for k in (sys.argv[1:] or KEYS):
        d = build(k)
        p = 'assist/' + k.replace('/', '-') + '.json'
        with open(p, 'w', encoding='utf-8') as f:
            json.dump(d, f, ensure_ascii=False, separators=(',', ':'))
        print(p, len(d), 'units')
