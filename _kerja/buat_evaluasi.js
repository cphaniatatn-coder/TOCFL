/* 專家評鑑表 (lembar penilaian guru, per volume) → Word. Sumber isi = 05 Thesis Carli/論文/專家評鑑表-v1.md (Bagian 1);
   bila butir di .md berubah, ubah juga di sini. Pakai (butuh npm install docx; set NODE_PATH bila perlu):
     node _kerja/buat_evaluasi.js "05 Thesis Carli/論文/專家評鑑表-v1.docx" */
const fs = require('fs');
const path = require('path');
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType,
  AlignmentType, ShadingType, BorderStyle, VerticalAlign, PageNumber, Footer, Header,
} = require('docx');

const OUT = process.argv[2];
const FONT = { ascii: 'Times New Roman', hAnsi: 'Times New Roman', eastAsia: '標楷體', cs: 'Times New Roman' };
const W = 9638; // A4 lebar 11906 - margin 2×1134

const t = (text, o = {}) => new TextRun({ text, font: FONT, ...o });
const p = (runs, o = {}) => new Paragraph({
  children: (Array.isArray(runs) ? runs : [runs]).map(r => typeof r === 'string' ? t(r) : r),
  spacing: { after: 80, line: 300 }, ...o,
});
const h = (text, size, o = {}) => new Paragraph({
  children: [t(text, { bold: true, size })], keepNext: true,
  spacing: { before: 240, after: 120 }, ...o,
});
const border = { style: BorderStyle.SINGLE, size: 4, color: '000000' };
const borders = { top: border, bottom: border, left: border, right: border };
const cell = (text, width, o = {}) => new TableCell({
  width: { size: width, type: WidthType.DXA }, borders,
  verticalAlign: VerticalAlign.CENTER,
  margins: { top: 60, bottom: 60, left: 90, right: 90 },
  shading: o.fill ? { type: ShadingType.CLEAR, color: 'auto', fill: o.fill } : undefined,
  columnSpan: o.span,
  children: [new Paragraph({
    alignment: o.center ? AlignmentType.CENTER : AlignmentType.LEFT, keepNext: !!o.keep,
    children: [t(text, { bold: !!o.bold, size: o.size || 22 })],
  })],
});

// ---------- isi ----------
const info = [
  ['評鑑者代號（由研究者填寫）', 'T____'],
  ['目前職務', '☐ 大學／語言中心華語教師　☐ 海外華語教師　☐ 華語教學研究者　☐ 其他：________'],
  ['華語教學年資', '☐ 未滿 3 年　☐ 3–5 年　☐ 6–10 年　☐ 10 年以上'],
  ['是否教過 TOCFL 備考課程', '☐ 是（約 ____ 年）　☐ 否'],
  ['主要教學對象的程度', '☐ 入門基礎級（Band A）　☐ 進階高階級（Band B）　☐ 流利精通級（Band C）'],
  ['已閱讀的範圍', '☐ 第一冊 A0 全文　☐ 第二冊 A1 全文　☐ 第三冊 A2 全文'],
  ['實際操作的單元（自選）', '第一冊：________　第二冊：________　第三冊：________'],
  ['使用的裝置', '☐ 手機　☐ 平板　☐ 電腦'],
  ['評鑑日期', '______ 年 ____ 月 ____ 日'],
];

const groups = [
  ['（一）教學目標與內容', [
    '各單元的學習目標明確，且與單元情境相符。',
    '單元情境（如自我介紹、購物、交通）貼近學習者的真實生活需求。',
    '詞彙的選擇符合 TBCL 該級別（第一至三級）的範圍。',
    '每個單元的生詞量（約 10 個核心詞加補充詞）適合學習者負荷。',
    '每個單元的語法點數量（約 2 個）適合學習者負荷。',
    '單元之間由易到難排列，難度循序漸進。',
    '教材內容（詞彙、語法、注音、拼音、解釋）正確無誤。',
  ]],
  ['（二）情境對話', [
    '對話內容自然，符合臺灣華語的真實使用情形。',
    '對話有完整的情節（目的 → 問題 → 解決），而非單純羅列生詞。',
    '對話自然地使用了該單元的生詞與語法。',
    '對話難度符合該級別學習者的程度。',
    '人物與文化內容恰當，沒有刻板印象或對任何國家、文化的負面描述。',
  ]],
  ['（三）語法說明', [
    '語法說明清楚、簡潔，學習者能夠自行理解。',
    '語法例句恰當，能幫助學習者掌握句型的用法。',
    '語法說明與練習的難度符合該級別。',
  ]],
  ['（四）練習與測驗（與 TOCFL 的對應）', [
    '練習與單元測驗的題型符合 TOCFL 入門基礎級聽力與閱讀的正式題型。',
    '題目的難度符合該級別學習者的程度。',
    '題目敘述與選項清楚，正確答案只有一個。',
    '誘答選項（錯誤選項）合理，具有鑑別度。',
    '題目的圖片清楚，能正確表達題意。',
    '答題後的解析能幫助學習者了解自己錯在哪裡。',
    '模擬考試的結構（題數、順序、時間）有助於學習者熟悉正式考試。',
  ]],
  ['（五）教學設計', [
    '六個階段的學習流程合理，有助於學習者逐步完成單元目標。',
    '溝通任務與真實生活情境相關，能讓學習者運用所學。',
    '「反思與進度」階段能幫助學習者檢視自己的學習情形。',
    '本教材適合學習者在沒有教師指導的情況下自學。',
  ]],
  ['（六）數位介面與多媒體', [
    '介面清楚，操作容易，不需要額外說明就能使用。',
    '音檔清楚，發音與語調符合臺灣華語。',
    '圖片與版面有助於理解內容，不會分散注意力。',
    '在手機上使用順暢（畫面、字體大小、載入速度）。',
  ]],
  ['（七）整體評價', [
    '整體而言，本教材能幫助學習者準備 TOCFL 入門基礎級考試。',
    '我願意將本教材推薦給學生或在課堂中使用。',
  ]],
];

const openQ = [
  '您認為本教材最大的優點是什麼？',
  '您認為本教材最需要改進的地方是什麼？（請盡量註明單元代碼與階段）',
  '您是否發現內容上的錯誤（如詞彙解釋、注音、拼音、語法、答案）？請列出。',
  '若將本教材用於您的教學，您會如何使用？（如課前預習、課堂練習、課後複習、考前衝刺）',
  '其他建議：',
];

// ---------- susun ----------
const body = [];
body.push(new Paragraph({
  alignment: AlignmentType.CENTER, spacing: { after: 60 },
  children: [t('《華語文能力測驗入門基礎級數位教材》', { bold: true, size: 32 })],
}));
body.push(new Paragraph({
  alignment: AlignmentType.CENTER, spacing: { after: 240 },
  children: [t('專家評鑑表', { bold: true, size: 32 })],
}));
body.push(p('敬愛的老師您好：'));
for (const s of [
  '本研究以 TBCL 情境為架構，設計一套準備華語文能力測驗（TOCFL）入門基礎級（Band A）的數位教材，共三冊 138 個單元（A0：25 單元、A1：46 單元、A2：67 單元）。每個單元包含六個階段：情境導入 → 情境對話 → 詞彙 → 溝通任務 → 語法聚焦 → 反思與進度，並附有單元測驗與模擬考試。',
  '評鑑資料包括：（1）三冊教材全文（Word 檔：情境、對話、詞彙、語法）；（2）數位教材連結：〔連結〕（練習、單元測驗、模擬考試、音檔）。評鑑方式如下：',
]) body.push(p(s, { indent: { firstLine: 480 }, alignment: AlignmentType.JUSTIFIED }));
[
  [t('1. 請以「冊」為單位評鑑：'), t('閱讀完一冊的全部單元以後', { bold: true }), t('，再填寫該冊的評分。')],
  [t('2. 練習與測驗、音檔及介面只能在數位教材中檢視，請於各冊自行選擇數個單元實際操作，並於基本資料中填寫單元代碼。')],
  [t('3. 三冊評鑑完畢後，再填寫「整體評鑑」、開放式問題與總體判斷。')],
].forEach(r => body.push(p(r, { indent: { left: 840, hanging: 360 }, alignment: AlignmentType.JUSTIFIED })));
body.push(p('全部評鑑約需數日，建議於〔日期〕前完成。您的意見僅供本研究與教材修訂使用，個人資料不會公開。衷心感謝您撥冗協助！', { indent: { firstLine: 480 }, alignment: AlignmentType.JUSTIFIED }));
body.push(p('國立臺灣師範大學華語文教學系　研究生　〔姓名〕敬上', { alignment: AlignmentType.RIGHT, spacing: { before: 160, after: 40 } }));
body.push(p('指導教授：陳嘉凌 博士', { alignment: AlignmentType.RIGHT, spacing: { after: 120 } }));

// I. data diri
body.push(h('一、評鑑者基本資料', 28));
body.push(new Table({
  width: { size: W, type: WidthType.DXA }, columnWidths: [3000, W - 3000],
  rows: info.map(([a, b]) => new TableRow({ cantSplit: true, children: [cell(a, 3000, { fill: 'F2F2F2' }), cell(b, W - 3000)] })),
}));

// tabel butir: kolom nilai berbeda untuk bagian per volume dan bagian umum
let no = 0;
function tabelButir(gs, heads, CW) {
  for (const [title, items] of gs) {
    body.push(h(title, 24, { spacing: { before: 200, after: 80 } }));
    const head = new TableRow({
      tableHeader: true, cantSplit: true,
      children: ['題號', '評鑑項目', ...heads, '意見']
        .map((x, i) => cell(x, CW[i], { bold: true, center: true, fill: 'D9D9D9', size: 20 })),
    });
    const rows = items.map(it => {
      no++;
      return new TableRow({
        cantSplit: true, height: { value: 600, rule: 'atLeast' },
        children: [cell(String(no), CW[0], { center: true }), cell(it, CW[1]),
          ...heads.map((_, j) => cell('', CW[2 + j])), cell('', CW[CW.length - 1])],
      });
    });
    body.push(new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: CW, rows: [head, ...rows] }));
  }
}
const SKALA = '5 = 非常同意　4 = 同意　3 = 普通　2 = 不同意　1 = 非常不同意';

// II. per volume (butir 1–22)
body.push(h('二、各冊評鑑（第 1–22 題）', 28));
body.push(p([t('填答說明：', { bold: true }), t('請於'), t('閱讀完該冊全部單元以後', { bold: true }), t('，在該冊欄位中填入 1–5 的分數。')]));
body.push(p(SKALA));
body.push(p('評為 1–3 分的項目，敬請於「意見」欄說明原因或修改建議，並盡量註明單元代碼（如 B19）。'));
tabelButir(groups.slice(0, 4), ['第一冊\nA0', '第二冊\nA1', '第三冊\nA2'].map(x => x.replace('\n', ' ')), [700, 4100, 900, 900, 900, W - 700 - 4100 - 2700]);

// III. umum (butir 23–32)
body.push(h('三、整體評鑑（第 23–32 題）', 28, { pageBreakBefore: true }));
body.push(p([t('填答說明：', { bold: true }), t('三冊評鑑完畢後，請就整套教材，在適當的數字欄內打 ✓。評為 1–3 分的項目，敬請於「意見」欄說明。')]));
body.push(p(SKALA));
tabelButir(groups.slice(4), ['5', '4', '3', '2', '1'], [700, 4370, 450, 450, 450, 450, 450, W - 700 - 4370 - 2250]);

// IV. terbuka
body.push(h('四、開放式問題', 28));
openQ.forEach((q, i) => {
  body.push(new Table({
    width: { size: W, type: WidthType.DXA }, columnWidths: [W],
    rows: [
      new TableRow({ cantSplit: true, children: [cell(`${i + 1}. ${q}`, W, { fill: 'F2F2F2', keep: true })] }),
      new TableRow({ cantSplit: true, height: { value: 1900, rule: 'atLeast' }, children: [cell('', W)] }),
    ],
  }));
  body.push(new Paragraph({ spacing: { after: 120 }, children: [] }));
});

// IV. keputusan
body.push(h('五、總體判斷（請於各冊勾選一項）', 28));
{
  const CW = [W - 3 * 1500, 1500, 1500, 1500];
  const rows = [['判斷', '第一冊 A0', '第二冊 A1', '第三冊 A2'],
    ...['可直接使用', '經小幅修改後即可使用', '需大幅修改後才能使用', '不適合使用'].map(x => [x, '☐', '☐', '☐'])]
    .map((r, i) => new TableRow({ cantSplit: true, children: r.map((x, j) => cell(x, CW[j], { center: j > 0 || i === 0, bold: i === 0, fill: i === 0 ? 'D9D9D9' : undefined })) }));
  body.push(new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: CW, rows }));
}
body.push(p('評鑑者簽名：____________________　　日期：____________________', { spacing: { before: 480 } }));
body.push(p('— 再次感謝您的協助！—', { alignment: AlignmentType.CENTER, spacing: { before: 360 } }));

const doc = new Document({
  creator: 'Carli',
  title: '專家評鑑表',
  styles: { default: { document: { run: { font: FONT, size: 24 } } } },
  sections: [{
    properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } } },
    headers: { default: new Header({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [t('評鑑者代號：T____', { size: 18, color: '666666' })] })] }) },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 18 })] })] }) },
    children: body,
  }],
});
Packer.toBuffer(doc).then(b => { fs.writeFileSync(OUT, b); console.log('ditulis', OUT, no, 'butir'); });




