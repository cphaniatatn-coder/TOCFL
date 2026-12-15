"""Word 題目與解答 untuk 專家評鑑: soal latihan (12) + Tes Bab (10) per 單元, dengan teks rekaman 聽力, gambar,
pilihan, kunci, dan 解析 (Indonesia). Keputusan Carli 2026-12-13; sejak 2026-12-15 = 9 單元 A0–A2 (butir berbahasa
Indonesia di form boleh dijawab NA bila tidak bisa membaca Indonesia).

    py _kerja/buat_word_soal.py [KODE,KODE,…] [keluaran.docx] [terpisah]
    default (keputusan Carli 2026-12-13: "simpan dalam word yang sudah ada"): soal DISISIPKAN ke Word modul
    "05 Thesis Carli/Modul Word/Modul TOCFL Band A - A0 A1 A2 — 9 bab terpilih.docx" — di akhir tiap bab (sesudah
    語法聚焦). Jalankan SESUDAH `node _kerja/buat_word.js "05 Thesis Carli/Modul Word" id A06,A10,…` (file yang sudah berisi
    soal ditolak supaya tidak dobel). `terpisah` = dokumen sendiri "… (題目與解答).docx" seperti versi pertama.

Gambar img/soal/*.svg dirender ke PNG lewat Playwright (cache di %TEMP%/tocfl_png_soal). Butuh python-docx & playwright.
"""
import json, os, sys, tempfile
from pathlib import Path
sys.stdout.reconfigure(encoding='utf-8')
import docx
from docx.shared import Pt, Cm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn

K = Path(__file__).resolve().parent; R = K.parent
sys.path.insert(0, str(K))
from buat_penilai import PILIH

ARG = [a for a in sys.argv[1:] if a != 'terpisah']
GABUNG = 'terpisah' not in sys.argv[1:]
KODE = ARG[0].split(',') if ARG else [x[0] for x in PILIH]
WORD = R / '05 Thesis Carli' / 'Modul Word'
NAMA = f'Modul TOCFL Band A - A0 A1 A2 — {len(KODE)} bab terpilih'
OUT = Path(ARG[1]) if len(ARG) > 1 else WORD / (f'{NAMA}.docx' if GABUNG else f'{NAMA} (題目與解答).docx')
LATIN, HANZI = ('Calibri', 'DFKai-SB') if GABUNG else ('Times New Roman', '標楷體')   # ikut font Word modul
JUDUL_SOAL = '練習與單元測驗 · Soal & jawaban'
CACHE = Path(tempfile.gettempdir()) / 'tocfl_png_soal'

BAGIAN = {  # awalan part → nama Mandarin
    '聽力 Part 1': '聽力 第一部分：看圖回答', '聽力 Part 2': '聽力 第二部分：單輪對話（選圖）',
    '聽力 Part 3': '聽力 第三部分：多輪對話（選圖）', '聽力 Part 4': '聽力 第四部分：多輪對話（推論）',
    '閱讀 Part 1': '閱讀 第一部分：句子選圖', '閱讀 Part 2': '閱讀 第二部分：看圖選句', '閱讀 Part 3': '閱讀 第三部分：看圖填空',
    '閱讀 Part 4': '閱讀 第四部分：短文填空', '閱讀 Part 5': '閱讀 第五部分：閱讀理解',
}
ABC = 'ABCDEF'


def bagian(t): return BAGIAN[t['part'].split(' · ')[0]]


def png_semua(ids):
    """Render img/soal/<id>.svg → PNG (lebar 520 px CSS × 2) — hanya yang belum ada di cache / SVG-nya berubah."""
    CACHE.mkdir(exist_ok=True)
    todo = [i for i in ids if not (CACHE / f'{i}.png').exists()
            or (CACHE / f'{i}.png').stat().st_mtime < (R / 'img' / 'soal' / f'{i}.svg').stat().st_mtime]
    if not todo:
        return
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(device_scale_factor=2)
        for i in todo:
            h = CACHE / '_render.html'
            h.write_text(f'<html><body style="margin:0;background:#fff"><img id="g" src="{(R / "img" / "soal" / f"{i}.svg").as_uri()}" style="width:520px;display:block"></body></html>', encoding='utf-8')
            pg.goto(h.as_uri())
            pg.wait_for_function('document.getElementById("g").complete')
            pg.locator('#g').screenshot(path=str(CACHE / f'{i}.png'))
        b.close()
    print(f'  PNG dirender: {len(todo)}')


# ---------- dokumen ----------
if GABUNG:
    d = docx.Document(OUT)
else:
    d = docx.Document()
    sec = d.sections[0]
    sec.page_width, sec.page_height = Cm(21), Cm(29.7)
    for s in ('left_margin', 'right_margin'): setattr(sec, s, Cm(2))
    for s in ('top_margin', 'bottom_margin'): setattr(sec, s, Cm(2))
    st = d.styles['Normal']; st.font.name = LATIN; st.font.size = Pt(12)
    st.element.get_or_add_rPr().get_or_add_rFonts().set(qn('w:eastAsia'), HANZI)
    st.paragraph_format.space_after = Pt(2)


def run(p, text, size=None, bold=False, italic=False, color=None):
    r = p.add_run(text); r.bold = bold; r.italic = italic
    r.font.name = LATIN; r._element.get_or_add_rPr().get_or_add_rFonts().set(qn('w:eastAsia'), HANZI)
    if size: r.font.size = Pt(size)
    if color: r.font.color.rgb = RGBColor.from_string(color)
    return r


def para(text='', size=None, bold=False, italic=False, color=None, align=None, before=0, after=2, keep=False, indent=None):
    p = d.add_paragraph()
    if text: run(p, text, size, bold, italic, color)
    pf = p.paragraph_format; pf.space_before = Pt(before); pf.space_after = Pt(after)
    if align: p.alignment = align
    if keep: pf.keep_with_next = True
    if indent is not None: pf.left_indent = Cm(indent)
    return p


def heading(text, level, baru=False):
    if GABUNG:   # gaya Heading{N} milik Word modul (docx-js) → ikut masuk daftar isi
        h = d.add_paragraph()
        h._p.get_or_add_pPr().insert(0, docx.oxml.parse_xml(
            f'<w:pStyle xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" w:val="Heading{level}"/>'))
        run(h, text)
    else:
        h = d.add_heading(level=level)
        run(h, text, {1: 18, 2: 14, 3: 12}[level], bold=True, color='1F3A5F')
    h.paragraph_format.keep_with_next = True
    if baru: h.paragraph_format.page_break_before = True
    return h


def gambar(i, lebar):
    p = para(align=WD_ALIGN_PARAGRAPH.CENTER, keep=True)
    p.add_run().add_picture(str(CACHE / f'{i}.png'), width=Cm(lebar))


def gambar_pilihan(opts):
    t = d.add_table(rows=2, cols=len(opts)); t.alignment = WD_TABLE_ALIGNMENT.CENTER
    for j, o in enumerate(opts):
        c = t.cell(0, j); c.paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.CENTER
        c.paragraphs[0].paragraph_format.keep_with_next = True   # gambar & label (A)(B)(C) satu halaman
        c.paragraphs[0].add_run().add_picture(str(CACHE / f'{o["img"]}.png'), width=Cm(5))
        c2 = t.cell(1, j).paragraphs[0]; c2.alignment = WD_ALIGN_PARAGRAPH.CENTER; run(c2, f'（{ABC[j]}）', bold=True)
    for row in t.rows:
        row._tr.get_or_add_trPr().append(docx.oxml.parse_xml('<w:cantSplit xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"/>'))


def rekaman(lines):
    p = para('【錄音內容】', bold=True, size=11, color='555555', keep=True)
    for l in lines:
        q = para(indent=0.5, keep=True); run(q, f'{l["sp"]}：', bold=True, size=11); run(q, l['zh'], size=11)


def kunci(t):
    p = para(before=3)
    if t['type'] == 'cloze':
        run(p, '答案：', bold=True, color='1E7B34'); run(p, '　'.join(f'（{k + 1}）{ABC[a]}' for k, a in enumerate(t['answers'])), color='1E7B34')
    else:
        run(p, '答案：', bold=True, color='1E7B34'); run(p, ABC[t['answer']], bold=True, color='1E7B34')
    q = para(after=10, indent=0.5); run(q, '解析（印尼文）：', size=10, color='666666', bold=True); run(q, t['why'], size=10, italic=True, color='666666')


def soal(no, t):
    p = para(before=8, keep=True); run(p, f'{no}. ', bold=True); run(p, bagian(t), size=10, color='2F6FDE')
    ty = t['type']
    if ty == 'listen_pic':
        gambar(t['picture']['img'], 7)
        para('【錄音內容】', bold=True, size=11, color='555555', keep=True)
        para(f'問：{t["question"]}', size=11, indent=0.5, keep=True)
        for j, o in enumerate(t['options']): para(f'（{ABC[j]}）{o}', size=11, indent=0.5, keep=True)
    elif ty == 'listen_dialog':
        rekaman(t['lines'])
        if t.get('question'): para(f'問：{t["question"]}', size=11, indent=0.5, keep=True)
        if isinstance(t['options'][0], dict): gambar_pilihan(t['options'])
        else:
            for j, o in enumerate(t['options']): para(f'（{ABC[j]}）{o}', indent=0.5, keep=True)
    elif ty == 'read_sent':
        para(t['text'], indent=0.5, keep=True); gambar_pilihan(t['options'])
    elif ty in ('read_pick', 'read_gap'):
        gambar(t['picture']['img'], 6)
        if ty == 'read_gap': para(t['text'], indent=0.5, keep=True)
        for j, o in enumerate(t['options']): para(f'（{ABC[j]}）{o}', indent=0.5, keep=True)
    elif ty == 'cloze':
        para(t['text'], indent=0.5, keep=True)
        for j, o in enumerate(t['options']): para(f'（{ABC[j]}）{o}', indent=0.5, keep=True)
    elif ty == 'read_mc':
        para(t['text'], indent=0.5, keep=True)
        para(f'問：{t["question"]}', indent=0.5, keep=True)
        for j, o in enumerate(t['options']): para(f'（{ABC[j]}）{o}', indent=0.5, keep=True)
    else:
        raise SystemExit(f'tipe soal tidak dikenal: {ty}')
    kunci(t)


def main():
    vol = {'modules': [m for v in (1, 2, 3) for m in json.loads((R / 'data' / f'modul_vol{v}.json').read_text(encoding='utf-8'))['modules']]}
    bank = json.loads((R / 'data' / 'bank_soal.json').read_text(encoding='utf-8'))
    mods = [m for k in KODE for m in vol['modules'] if m['code'] == k]
    assert len(mods) == len(KODE), 'kode 單元 tidak ditemukan di modul_vol1–3.json'
    ids = set()
    for m in mods:
        for t in m['tasks'] + bank[m['code']]:
            for x in ([t['picture']] if t.get('picture') else []) + [o for o in t['options'] if isinstance(o, dict)]:
                ids.add(x['img'])
    png_semua(sorted(ids))

    PENGANTAR = [
        f'本文件收錄 {"、".join(KODE)} 各單元的「溝通任務」練習（每單元 12 題）與「單元測驗」（每單元 10 題），供評鑑老師檢視題目、答案與誘答選項。題型依 TOCFL 入門基礎級聽力（第一至四部分）與閱讀（第一至五部分）的正式題型編寫。',
        '在數位教材中，聽力題只播放錄音，學習者看不到錄音內容；選項圖片的說明與解析也要在作答以後才會出現。本文件為了方便評鑑，全部直接列出。音檔、作答流程與介面，請在數位教材中實際操作：https://cphaniatatn-coder.github.io/TOCFL-evaluasi/',
        '本教材的解析以印尼文撰寫。不懂印尼文的老師，評鑑表中標示「以印尼文呈現」的題目請勾選 NA。',
    ]
    body = d.element.body
    if GABUNG:
        if any(p.text.startswith(JUDUL_SOAL) for p in d.paragraphs):
            raise SystemExit(f'{OUT.name} sudah berisi soal — buat ulang dulu dengan buat_word.js')
        h1 = [p for p in d.paragraphs if p.style.name == 'Heading 1']
        def jangkar(p):   # buat_word.js menaruh paragraf ganti-halaman tepat sebelum judul bab
            e = p._p.getprevious()
            return e if e is not None and e.find('.//' + qn('w:br')) is not None and not ''.join(e.itertext()).strip() else p._p
        awal = {p.text.split(' · ')[0]: jangkar(p) for p in h1}
        assert all(k in awal for k in KODE), 'bab tidak ditemukan di Word modul'
        # sampul: subjudul + pengantar soal (sebelum "Daftar isi")
        sub = next(p for p in d.paragraphs if p.text.startswith('Modul TOCFL Band A'))
        sub.runs[0].text = 'Modul TOCFL Band A — dialog, kosakata, tata bahasa, soal latihan & Tes Bab (題目與解答)'
        n0 = len(body)
        para('關於「練習與單元測驗」', 12, True, color='1F3A5F', before=18, after=4)
        for t in PENGANTAR:
            p = para(t, 11, after=4); p.paragraph_format.first_line_indent = Cm(0.85); p.paragraph_format.line_spacing = 1.2
        baru = list(body)[n0 - 1:-1]
        for e in reversed(baru): sub._p.addnext(e)
    else:
        para('《華語文能力測驗入門基礎級數位教材》', 16, True, align=WD_ALIGN_PARAGRAPH.CENTER, before=60)
        para(f'A0、A1、A2　{len(mods)} 個單元：練習與單元測驗', 16, True, align=WD_ALIGN_PARAGRAPH.CENTER)
        para('（題目、聽力錄音內容、答案與解析）', 12, align=WD_ALIGN_PARAGRAPH.CENTER, after=24)
        for t in PENGANTAR:
            p = para(t, after=6); p.paragraph_format.first_line_indent = Cm(0.85); p.paragraph_format.line_spacing = 1.3
    for m in mods:
        n0 = len(body)
        if GABUNG:
            heading(JUDUL_SOAL, 2, baru=True)
            para('答題後才出現的錄音內容、答案與解析，此處直接列出。', 10, italic=True, color='777777', after=4)
        else:
            d.add_page_break()
            heading(f'{m["code"]}　{m["title"]}', 1)
            info = next((x for x in PILIH if x[0] == m['code']), None)
            if info: para(f'情境類別：{info[3]}　語法點：{info[4]}', 10, color='555555', after=6)
        for judul, ts in (('一、溝通任務（練習）', m['tasks']), ('二、單元測驗', bank[m['code']])):
            heading(f'{judul}　共 {len(ts)} 題', 3 if GABUNG else 2)
            for i, t in enumerate(ts, 1):
                soal(i, t)
        if GABUNG:   # pindahkan ke akhir bab ini = sebelum judul bab berikutnya
            j = KODE.index(m['code'])
            nxt = [awal[k] for k in KODE[j + 1:]]
            if nxt:
                for e in list(body)[n0 - 1:-1]: nxt[0].addprevious(e)
    OUT.parent.mkdir(parents=True, exist_ok=True)
    d.core_properties.title = OUT.stem
    d.save(OUT)
    n = sum(len(m['tasks']) + len(bank[m['code']]) for m in mods)
    print(f'ditulis {OUT}{" (disisipkan ke Word modul)" if GABUNG else ""} · {len(mods)} 單元 · {n} soal · {len(ids)} gambar')


if __name__ == '__main__':
    main()
