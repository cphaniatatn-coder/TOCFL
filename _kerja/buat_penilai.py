"""Bangun app 專家評鑑 (khusus penilai) dari app utama: HANYA 9 單元 (A0、A1、A2 masing-masing 前/中/後段 satu).

Keputusan Carli & 陳老師 2026-12-15 (建議說明: 分層目的性抽樣; Teddlie & Yu, 2007): ketiga 專家 mengoperasikan
ke-9 單元 yang sama. Daftar = PILIH di bawah (sama dengan UNIT di _kerja/buat_evaluasi_v4.py — ubah keduanya bersama).

    py _kerja/buat_penilai.py      → sinkronkan folder repo penilai (OUT), lalu commit & push di sana

Isi: data hanya 9 單元 (modul, soal latihan, Tes Bab; latihan kosakata & ujian per volume hanya dari 單元 ini),
beranda Mandarin + 抽樣模擬測驗 10 題 (_kerja/penilai/web/js/penilai.js), audio & JS/CSS/gambar dari app utama.
Penyimpanan berawalan tocflpenilai_ (terpisah dari app utama & versi siswa), tanpa pengiriman ke Google Sheet,
Bahasa Indonesia saja. Repo penilai TIDAK diedit tangan.
"""
import fnmatch, hashlib, json, re, sys
from pathlib import Path
sys.stdout.reconfigure(encoding='utf-8')
K = Path(__file__).resolve().parent; R = K.parent; P = K / 'penilai'
sys.path.insert(0, str(K))
from buat_audio import nama, PEMBICARA

OUT = (R.parent / 'tocfl-penilai').resolve()
PILIH = [  # kode, volume, 段, 情境類別, 語法 (label rapi, sama dengan form)
    ['A06', 1, '前', '休閒、娛樂', '不＋V／Vs'],
    ['A10', 1, '中', '日常起居', '無新的 TBCL 語法點（時間表達與複習）'],
    ['A19', 1, '後', '購物、商店', '的（我的衣服、白的）'],
    ['B09', 2, '前', '日常起居', '幫＋人＋V、句末「了」'],
    ['B30', 2, '中', '交通、旅遊', '從……往……、V到／在'],
    ['B40', 2, '後', '身體、醫療', '因為……所以……、但是'],
    ['C16', 3, '前', '職業', '必須、不用／不必'],
    ['C35', 3, '中', '教育、學習', '叫＋人、A叫B＋V'],
    ['C48', 3, '後', '餐飲、烹飪', '是不是＋VP、那（承接）'],
]
KODE = [x[0] for x in PILIH]
JS = ['media.js', 'lang.js', 'app.js', 'modul.js', 'latihan.js', 'ujian.js', 'kirim.js']


def baca(p): return json.loads(Path(p).read_text(encoding='utf-8'))
def padat(d): return json.dumps(d, ensure_ascii=False, separators=(',', ':')).encode()


def salin_js(f):
    s = (R / 'js' / f).read_text(encoding='utf-8')
    s = s.replace("'tocfl_", "'tocflpenilai_")       # penyimpanan terpisah (satu origin github.io)
    if f == 'lang.js':                                # Bahasa Indonesia saja (data English tidak disalin)
        a = "is(s) { return cyrb53(`lang|${String(s).trim().toLowerCase()}`).toString(36) === this.HASH; },"
        assert a in s, 'lang.js berubah — sesuaikan buat_penilai.py'
        s = s.replace(a, 'is() { return false; },')
    if f == 'kirim.js':
        assert "const KIRIM_URL = '';" in s, 'kirim.js: KIRIM_URL terisi — penilai tidak boleh mengirim data'
    return s


def audio(mods, bank):
    """Nama file audio yang dipakai 單元 terpilih (logika sama dengan kumpulkan() di buat_audio.py)."""
    kunci = set()
    def tambah(prof, text):   # prof = kunci nama file: profil pembicara, N (narator) atau W (kosakata)
        text = (text or '').strip()
        if text: kunci.add(f'{prof}|{text}')
    def baris(lines):
        for l in lines: tambah(PEMBICARA.get(l['sp'], 'F1'), l['zh'])
    def soal(t):
        if t.get('lines'): baris(t['lines'])
        if t.get('audio'): tambah('N', t['audio'])
        if t.get('type') == 'listen_pic':
            for x in [t['question']] + [f'{"ABC"[i]}，{o}' for i, o in enumerate(t['options'])]:
                tambah('N', x)
    for m in mods:
        tambah('N', m['title'])
        for d in m['dialogs']: baris(d['lines'])
        for t in m['tasks']: soal(t)
        for g in m['grammar']:
            for e in g['examples']: tambah('N', e['zh'])
        for r in m.get('recycle', []): tambah('N', r['zh'])
        for e in m['vocab']['core'] + m['vocab']['supplement']: tambah('W', e.get('say') or e['w'])
    for ts in bank.values():
        for t in ts: soal(t)
    return {nama(k) for k in kunci}


def main():
    F = {}
    rencana = baca(R / 'data' / 'rencana.json')
    mods = []
    rencana_baru = {}
    for v in ('1', '2', '3'):
        kode_v = [k for k, vol, *_ in PILIH if str(vol) == v]
        rencana_baru[v] = [m for m in rencana[v] if m['code'] in kode_v]
        data = baca(R / 'data' / f'modul_vol{v}.json')
        data['modules'] = [m for m in data['modules'] if m['code'] in kode_v]
        assert [m['code'] for m in rencana_baru[v]] == kode_v == [m['code'] for m in data['modules']], f'kode 單元 vol{v} tidak ditemukan'
        F[f'data/modul_vol{v}.json'] = padat(data)
        mods += data['modules']
    bank = {k: v for k, v in baca(R / 'data' / 'bank_soal.json').items() if k in KODE}
    assert set(bank) == set(KODE), 'bank soal 單元 terpilih tidak lengkap'
    F['data/rencana.json'] = padat(rencana_baru)
    F['data/bank_soal.json'] = padat(bank)

    for f in JS:
        F[f'js/{f}'] = salin_js(f).encode()
    F['js/penilai.js'] = (P / 'web' / 'js' / 'penilai.js').read_text(encoding='utf-8') \
        .replace('const PENILAI = [];', f'const PENILAI = {json.dumps(PILIH, ensure_ascii=False)};').encode()
    for f in ('style.css', 'kai.css'):
        F[f'css/{f}'] = R / 'css' / f

    html = (R / 'index.html').read_text(encoding='utf-8')
    html = html.replace('<title>TOCFL Band A</title>', '<title>TOCFL Band A · 專家評鑑</title>')
    html = html.replace('<script src="js/kirim.js"></script>', '<script src="js/kirim.js"></script>\n  <script src="js/penilai.js"></script>')
    assert 'penilai.js' in html, 'index.html berubah — sesuaikan buat_penilai.py'
    isi = lambda v: v.read_bytes() if isinstance(v, Path) else v
    html = re.sub(r'((?:src|href)="((?:js|css)/[^"?]+))"',
                  lambda m: f'{m[1]}?v={hashlib.md5(isi(F[m[2]])).hexdigest()[:8]}"' if m[2] in F else m[0], html)
    F['index.html'] = html.encode()

    for f in (R / 'img').rglob('*'):
        if f.is_file() and not f.name.startswith('.'):
            F[f.relative_to(R).as_posix()] = f
    perlu = audio(mods, bank)
    ada = 0
    for n in sorted(perlu):
        src = R / 'audio' / 'tts' / f'{n}.mp3'
        if src.exists():
            F[f'audio/tts/{n}.mp3'] = src; ada += 1
    F['.nojekyll'] = b''
    F['README.md'] = (
        '# TOCFL Band A — versi 專家評鑑\n\n9 單元 (A0、A1、A2 masing-masing 前/中/後段: ' + '、'.join(KODE) + ') untuk penilaian guru ahli. '
        'Progres hanya tersimpan di perangkat; tidak ada data yang dikirim.\n\n'
        '**Jangan edit repo ini langsung.** Semua file dibuat ulang oleh `py _kerja/buat_penilai.py` di repo utama '
        '(`cphaniatatn-coder/TOCFL`).\n\n'
        'Ilustrasi: Twemoji © Twitter/X & kontributor (CC-BY 4.0); gambar soal hitam-putih: OpenMoji (CC BY-SA 4.0).\n').encode()

    tulis_n = hapus_n = 0
    for rel, src in F.items():
        dst = OUT / rel
        data = src if isinstance(src, bytes) else None
        if data is None:
            if dst.exists() and dst.stat().st_size == src.stat().st_size and dst.read_bytes() == src.read_bytes():
                continue
            data = src.read_bytes()
        elif dst.exists() and dst.read_bytes() == data:
            continue
        dst.parent.mkdir(parents=True, exist_ok=True); dst.write_bytes(data); tulis_n += 1
    for f in sorted(OUT.rglob('*'), reverse=True):
        rel = f.relative_to(OUT).as_posix()
        if rel == '.git' or rel.startswith('.git/') or fnmatch.fnmatch(f.name, 'desktop.ini'):
            continue
        if f.is_file() and rel not in F:
            f.unlink(); hapus_n += 1
        elif f.is_dir() and not any(f.iterdir()):
            f.rmdir()
    print(f'repo penilai: {OUT} · {len(KODE)} 單元 · audio {ada}/{len(perlu)} · {tulis_n} file ditulis, {hapus_n} dihapus')


if __name__ == '__main__':
    main()
