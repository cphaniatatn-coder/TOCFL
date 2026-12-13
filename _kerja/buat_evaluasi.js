/* 專家評鑑表 (lembar penilaian guru, per volume) → Word, Mandarin atau English. Catatan & pemetaan butir: 05 Thesis Carli/論文/
   專家評鑑表-v3.md; butir = skrip ini (ubah kedua bahasa, lalu perbarui nomor di .md).
   Pakai (butuh npm install docx; set NODE_PATH bila perlu):
     node _kerja/buat_evaluasi.js "05 Thesis Carli/論文/專家評鑑表-v1.docx"            (Mandarin)
     node _kerja/buat_evaluasi.js "05 Thesis Carli/論文/專家評鑑表-v1 (EN).docx" en    (English)
   Satu guru = satu volume (keputusan Carli 2026-12-08): tambahkan nomor volume 1|2|3, mis.
     node _kerja/buat_evaluasi.js "05 Thesis Carli/論文/專家評鑑表-v2 第一冊 A0.docx" 1
   → hanya kolom volume itu, link app volume itu terisi, bagian 三 & 總體判斷 untuk volume itu.
   2026-12-08: +2 butir 趣味性 (13 di 情境對話, 24 di 練習與測驗) → 34 butir: 1–24 bagian 二, 25–34 bagian 三.
   2026-12-09 (v3, mengacu form 張郁瑄 2024 ← 曾品霓 2017 ← 趙金銘 1998): +最高學歷, +教過印尼籍學生, +能否閱讀印尼文,
   +butir 8 (印尼文解釋; boleh dilewati), +butir 19 (練習涵蓋生詞與語法), +難易度 di bagian 五 → 36 butir:
   1–26 bagian 二, 27–36 bagian 三. Sumber butir = skrip ini; pemetaan ke 編寫原則 di 專家評鑑表-v3.md. */
const fs = require('fs');
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType,
  AlignmentType, ShadingType, BorderStyle, VerticalAlign, PageNumber, Footer, Header,
} = require('docx');

const OUT = process.argv[2];
const ARGS = process.argv.slice(3);
const EN = ARGS.includes('en');
const VN = +(ARGS.find(a => /^[123]$/.test(a)) || 0);   // 0 = ketiga volume (v1)
const UNIT = [25, 46, 67];
const LINK = n => `https://cphaniatatn-coder.github.io/TOCFL/#/v/${n}`;
const L = (zh, en) => (EN ? en : zh);
/* 2026-12-13 (keputusan Carli & 陳老師): 專家評鑑 hanya 8 單元 第二冊 A1 — satu单元 per情境類別 yang paling sering di
   mock test (500 butir, analisis-ujian-tocfl.md Bagian 8; 8 tema = 80,6%). Desain semua单元 sama, jadi 8 单元 mewakili.
   Pakai: node _kerja/buat_evaluasi.js "05 Thesis Carli/論文/專家評鑑表-v3 第二冊 A1 八單元.docx" 2 sampel
   Hanya Mandarin (tanpa English, keputusan Carli 2026-11-25). */
const SAMPEL = VN === 2 && ARGS.includes('sampel') ? [
  ['B01', '你會游泳嗎？', '休閒、娛樂', '10.2%', '會、能'],
  ['B09', '我來幫你！', '日常起居', '17.0%', '幫、V了'],
  ['B11', '我從九點工作到五點。', '職業', '8.0%', '從……到……、開始 V'],
  ['B15', '他中文說得很好！', '教育、學習', '9.6%', '用、V得＋補語'],
  ['B20', '這件外套太大了。', '購物、商店', '11.8%', '太 Vs 了、有（一）點 Vs'],
  ['B24', '這個蛋糕又香又甜。', '餐飲、烹飪', '8.0%', '和、又……又……'],
  ['B30', '往前走，到路口右轉。', '交通、旅遊', '10.0%', '從……往……、V到／在'],
  ['B40', '因為我生病了，所以今天不能上課。', '身體、醫療', '6.0%', '因為……所以……、但是'],
] : null;
const KODE = SAMPEL ? SAMPEL.map(r => r[0]).join('、') : '';
const LINK_EVAL = 'https://cphaniatatn-coder.github.io/TOCFL-evaluasi/';   // app khusus 8 單元 (py _kerja/buat_penilai.py)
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
const VOL_ALL = [L('第一冊 A0', 'Vol. 1 (A0)'), L('第二冊 A1', 'Vol. 2 (A1)'), L('第三冊 A2', 'Vol. 3 (A2)')];
const VOL = SAMPEL ? [`${SAMPEL.length} 個單元`] : VN ? [VOL_ALL[VN - 1]] : VOL_ALL;
const NAMA_VOL = SAMPEL ? `第二冊 A1 中的 ${SAMPEL.length} 個單元`
  : VN ? VOL_ALL[VN - 1] + L(`（${UNIT[VN - 1]} 單元）`, ` (${UNIT[VN - 1]} units)`) : '';
const INI = SAMPEL ? `這 ${SAMPEL.length} 個單元` : L('本冊', 'this volume');   // dipakai di petunjuk & bagian 五

const info = [
  [L('評鑑者代號（由研究者填寫）', 'Reviewer code (filled in by the researcher)'), 'T____'],
  [L('最高學歷', 'Highest degree'), L('☐ 博士　☐ 碩士　☐ 學士　☐ 其他：________', '☐ PhD　☐ Master’s　☐ Bachelor’s　☐ Other: ________')],
  [L('目前職務', 'Current position'), L('☐ 大學／語言中心華語教師　☐ 海外華語教師　☐ 華語教學研究者　☐ 其他：________',
    '☐ Chinese teacher at a university / language center　☐ Chinese teacher outside Taiwan　☐ Researcher in teaching Chinese　☐ Other: ________')],
  [L('華語教學年資', 'Years of teaching Chinese'), L('☐ 未滿 3 年　☐ 3–5 年　☐ 6–10 年　☐ 10 年以上', '☐ Less than 3　☐ 3–5　☐ 6–10　☐ More than 10')],
  [L('是否教過 TOCFL 備考課程', 'Have you taught TOCFL preparation courses?'), L('☐ 是（約 ____ 年）　☐ 否', '☐ Yes (about ____ years)　☐ No')],
  [L('是否教過印尼籍學生華語', 'Have you taught Chinese to Indonesian students?'), L('☐ 是（約 ____ 年）　☐ 否', '☐ Yes (about ____ years)　☐ No')],
  [L('能否閱讀印尼文', 'Can you read Indonesian?'), SAMPEL ? '☐ 能　☐ 不能（第 8、24 題請略過）' : L('☐ 能　☐ 不能（第 8 題請略過）', '☐ Yes　☐ No (please skip Item 8)')],
  [L('主要教學對象的程度', 'Main level of your students'), L('☐ 入門基礎級（Band A）　☐ 進階高階級（Band B）　☐ 流利精通級（Band C）', '☐ Band A　☐ Band B　☐ Band C')],
  SAMPEL ? ['評鑑的單元', `第二冊 A1：${KODE}　☐ 已閱讀並操作全部 ${SAMPEL.length} 個單元`]
  : VN ? [L('評鑑的冊別', 'Volume evaluated'), NAMA_VOL + L('　☐ 已閱讀全部單元', '　☐ all units read')]
     : [L('已閱讀的範圍', 'Volumes read in full'), VOL.map(v => '☐ ' + v + L(' 全文', '')).join('　')],
  SAMPEL ? ['第二冊模擬考試', '☐ 已試做（約 ____ 題）　☐ 未試做']
  : VN ? [L('實際操作的單元（自選）', 'Units tried in the app (your choice)'), '________________________________']
     : [L('實際操作的單元（自選）', 'Units tried in the app (your choice)'), L('第一冊：________　第二冊：________　第三冊：________', 'Vol. 1: ________　Vol. 2: ________　Vol. 3: ________')],
  [L('使用的裝置', 'Device used'), L('☐ 手機　☐ 平板　☐ 電腦', '☐ Phone　☐ Tablet　☐ Computer')],
  [L('評鑑日期', 'Date of review'), L('______ 年 ____ 月 ____ 日', '____ / ____ / ________ (day / month / year)')],
];

const groups = [
  [L('（一）教學目標與內容', '(1) Learning objectives and content'), [
    L('各單元的學習目標明確，且與單元情境相符。', 'The learning objectives of each unit are clear and match the unit’s situation.'),
    L('單元情境（如自我介紹、購物、交通）貼近學習者的真實生活需求。', 'The unit situations (e.g. introducing oneself, shopping, transport) reflect learners’ real-life needs.'),
    L('詞彙的選擇符合 TBCL 該級別（第一至三級）的範圍。', 'The vocabulary is within the scope of the corresponding TBCL level (Levels 1–3).'),
    L('每個單元的生詞量（約 10 個核心詞加補充詞）適合學習者負荷。', 'The number of new words per unit (about 10 core words plus supplementary words) is a manageable load for learners.'),
    L('每個單元的語法點數量（約 2 個）適合學習者負荷。', 'The number of grammar points per unit (about 2) is a manageable load for learners.'),
    SAMPEL ? '單元之間（B01 → B40）由易到難排列，難度循序漸進。' : L('單元之間由易到難排列，難度循序漸進。', 'Units are ordered from easy to difficult, and difficulty increases gradually.'),
    L('教材內容（詞彙、語法、注音、拼音、解釋）正確無誤。', 'The content (vocabulary, grammar, Zhuyin, Pinyin, explanations) is accurate.'),
    L('印尼文的生詞解釋與說明正確，容易理解。（不懂印尼文者請略過）', 'The Indonesian word meanings and explanations are accurate and easy to understand. (Skip if you do not read Indonesian.)'),   // v3: 張郁瑄 (2024) 翻譯正確
  ]],
  [L('（二）情境對話', '(2) Situational dialogues'), [
    L('對話內容自然，符合臺灣華語的真實使用情形。', 'The dialogues are natural and reflect how Mandarin is actually used in Taiwan.'),
    L('對話有完整的情節（目的 → 問題 → 解決），而非單純羅列生詞。', 'The dialogues tell a complete story (goal → problem → solution) rather than simply listing new words.'),
    L('對話自然地使用了該單元的生詞與語法。', 'The dialogues use the unit’s new words and grammar naturally.'),
    L('對話難度符合該級別學習者的程度。', 'The difficulty of the dialogues suits learners at this level.'),
    L('人物與文化內容恰當，沒有刻板印象或對任何國家、文化的負面描述。', 'The characters and cultural content are appropriate, with no stereotypes or negative portrayals of any country or culture.'),
    L('對話的情節與人物能引起學習者的學習興趣。', 'The storylines and characters of the dialogues arouse learners’ interest.'),   // 趣味性 (2026-12-08)
  ]],
  [L('（三）語法說明', '(3) Grammar explanations'), [
    L('語法說明清楚、簡潔，學習者能夠自行理解。', 'The grammar explanations are clear and concise enough for learners to understand on their own.'),
    L('語法例句恰當，能幫助學習者掌握句型的用法。', 'The example sentences are appropriate and help learners master the use of each pattern.'),
    L('語法說明與練習的難度符合該級別。', 'The difficulty of the grammar explanations and exercises suits this level.'),
  ]],
  [L('（四）練習與測驗（與 TOCFL 的對應）', '(4) Exercises and tests (alignment with the TOCFL)'), [
    L('練習與單元測驗的題型符合 TOCFL 入門基礎級聽力與閱讀的正式題型。', 'The exercise and unit-test question types match the official TOCFL Band A listening and reading question types.'),
    L('練習與測驗涵蓋了該單元的生詞與語法。', 'The exercises and tests cover the new words and grammar of each unit.'),   // v3: 張郁瑄 (2024) 練習活動覆蓋全部的教學內容
    L('題目的難度符合該級別學習者的程度。', 'The difficulty of the questions suits learners at this level.'),
    L('題目敘述與選項清楚，正確答案只有一個。', 'Question stems and options are clear, and each question has only one correct answer.'),
    L('誘答選項（錯誤選項）合理，具有鑑別度。', 'The distractors (wrong options) are plausible and discriminate well.'),
    L('題目的圖片清楚，能正確表達題意。', 'The pictures in the questions are clear and convey the intended meaning correctly.'),
    SAMPEL ? '答題後的解析能幫助學習者了解自己錯在哪裡。（解析為印尼文，不懂印尼文者請略過）' : L('答題後的解析能幫助學習者了解自己錯在哪裡。', 'The explanations shown after answering help learners understand their mistakes.'),
    L('模擬考試的結構（題數、順序、時間）有助於學習者熟悉正式考試。', 'The structure of the mock exam (number of questions, order, time) helps learners become familiar with the real exam.'),
    L('練習與測驗的形式多樣，不會讓學習者感到枯燥。', 'The exercises and tests come in varied formats and do not feel monotonous to learners.'),   // 趣味性 (2026-12-08)
  ]],
  [L('（五）教學設計', '(5) Instructional design'), [
    L('六個階段的學習流程合理，有助於學習者逐步完成單元目標。', 'The six-stage learning sequence is logical and helps learners reach the unit objectives step by step.'),
    L('溝通任務與真實生活情境相關，能讓學習者運用所學。', 'The communicative tasks relate to real-life situations and let learners use what they have learned.'),
    L('「反思與進度」階段能幫助學習者檢視自己的學習情形。', 'The “Reflection and Progress” (反思與進度) stage helps learners review their own learning.'),
    L('本教材適合學習者在沒有教師指導的情況下自學。', 'The materials are suitable for self-study without a teacher.'),
  ]],
  [L('（六）數位介面與多媒體', '(6) Digital interface and multimedia'), [
    L('介面清楚，操作容易，不需要額外說明就能使用。', 'The interface is clear and easy to use without extra instructions.'),
    L('音檔清楚，發音與語調符合臺灣華語。', 'The audio is clear, and the pronunciation and intonation reflect Taiwan Mandarin.'),
    L('圖片與版面有助於理解內容，不會分散注意力。', 'The pictures and layout support understanding and do not distract.'),
    L('在手機上使用順暢（畫面、字體大小、載入速度）。', 'The materials work smoothly on a phone (screen layout, font size, loading speed).'),
  ]],
  [L('（七）整體評價', '(7) Overall evaluation'), [
    L('整體而言，本教材能幫助學習者準備 TOCFL 入門基礎級考試。', 'Overall, the materials help learners prepare for the TOCFL Band A.'),
    L('我願意將本教材推薦給學生或在課堂中使用。', 'I would recommend these materials to students or use them in my classes.'),
  ]],
];

const openQ = [
  L('您認為本教材最大的優點是什麼？', 'What do you think is the greatest strength of these materials?'),
  L('您認為本教材最需要改進的地方是什麼？（請盡量註明單元代碼與階段）', 'What most needs to be improved? (Please give unit codes and stages where possible.)'),
  L('您是否發現內容上的錯誤（如詞彙解釋、注音、拼音、語法、答案）？請列出。', 'Did you find any errors in the content (e.g. word meanings, Zhuyin, Pinyin, grammar, answer keys)? Please list them.'),
  L('若將本教材用於您的教學，您會如何使用？（如課前預習、課堂練習、課後複習、考前衝刺）', 'If you used these materials in your teaching, how would you use them? (e.g. preparation before class, in-class practice, review after class, final exam preparation)'),
  L('其他建議：', 'Other suggestions:'),
];

// nomor butir: bagian II = kelompok 1–4, bagian III = sisanya
const N2 = groups.slice(0, 4).reduce((a, g) => a + g[1].length, 0);
const N3 = groups.reduce((a, g) => a + g[1].length, 0);
const R2 = `1–${N2}`, R3 = `${N2 + 1}–${N3}`;

// ---------- susun ----------
const body = [];
body.push(new Paragraph({
  alignment: AlignmentType.CENTER, spacing: { after: 60 },
  children: [t(L('《華語文能力測驗入門基礎級數位教材》', 'Digital Learning Materials for TOCFL Band A Preparation'), { bold: true, size: 32 })],
}));
body.push(new Paragraph({
  alignment: AlignmentType.CENTER, spacing: { after: 240 },
  children: [t(L('專家評鑑表', 'Expert Evaluation Form'), { bold: true, size: 32 })],
}));
body.push(p(L('敬愛的老師您好：', 'Dear Teacher,')));
const para = { indent: { firstLine: EN ? 0 : 480 }, alignment: AlignmentType.JUSTIFIED, spacing: { after: EN ? 120 : 80, line: 300 } };
for (const s of SAMPEL ? [
  `本研究以 TBCL 情境為架構，設計一套準備華語文能力測驗（TOCFL）入門基礎級（Band A）的數位教材，共三冊 138 個單元。各單元採用相同的設計：六個階段（情境導入 → 情境對話 → 詞彙 → 溝通任務 → 語法聚焦 → 反思與進度），練習與單元測驗的題型與題數也相同；單元之間的差別在於情境、詞彙、語法、例句與題目。`,
  `因此，本次評鑑選取第二冊 A1（TBCL 第二級）中的 ${SAMPEL.length} 個單元作為代表：依據 TOCFL 入門基礎級模擬試題（5 套，共 500 題）中出現比例最高的 ${SAMPEL.length} 個情境類別，每個情境選取一個單元，合計約占模擬試題的 80%（見下表）。敬請老師評鑑這 ${SAMPEL.length} 個單元。`,
] : VN ? [
  L(`本研究以 TBCL 情境為架構，設計一套準備華語文能力測驗（TOCFL）入門基礎級（Band A）的數位教材，共三冊 138 個單元。每個單元包含六個階段：情境導入 → 情境對話 → 詞彙 → 溝通任務 → 語法聚焦 → 反思與進度，並附有單元測驗與模擬考試。敬請老師評鑑其中的${NAMA_VOL}。`,
    `This study has designed a set of digital learning materials for preparing for the TOCFL Band A, organized around the situational categories of the TBCL. The materials consist of three volumes with 138 units in total. Each unit has six stages: Situation Introduction (情境導入) → Situational Dialogue (情境對話) → Vocabulary (詞彙) → Communicative Tasks (溝通任務) → Grammar Focus (語法聚焦) → Reflection and Progress (反思與進度), with a unit test, and each volume has a mock exam. We kindly ask you to evaluate ${NAMA_VOL}.`),
  L(`評鑑資料包括：（1）${VOL_ALL[VN - 1]}全文（Word 檔：情境、對話、詞彙、語法）；（2）數位教材連結：${LINK(VN)}（練習、單元測驗、模擬考試、音檔；手機、平板或電腦皆可使用，無須註冊）。評鑑方式如下：`,
    `You will receive: (1) the full text of ${VOL_ALL[VN - 1]} (Word file: situations, dialogues, vocabulary, grammar); (2) a link to the digital materials: ${LINK(VN)} (exercises, unit tests, mock exam, audio; works on a phone, tablet or computer, no sign-up needed). Please evaluate as follows:`),
] : [
  L('本研究以 TBCL 情境為架構，設計一套準備華語文能力測驗（TOCFL）入門基礎級（Band A）的數位教材，共三冊 138 個單元（A0：25 單元、A1：46 單元、A2：67 單元）。每個單元包含六個階段：情境導入 → 情境對話 → 詞彙 → 溝通任務 → 語法聚焦 → 反思與進度，並附有單元測驗與模擬考試。',
    'This study has designed a set of digital learning materials for preparing for the TOCFL Band A, organized around the situational categories of the TBCL (Taiwan Benchmarks for the Chinese Language). The materials consist of three volumes with 138 units (A0: 25 units, A1: 46 units, A2: 67 units). Each unit has six stages: Situation Introduction (情境導入) → Situational Dialogue (情境對話) → Vocabulary (詞彙) → Communicative Tasks (溝通任務) → Grammar Focus (語法聚焦) → Reflection and Progress (反思與進度). Each unit also has a unit test, and each volume has a mock exam.'),
  L(`評鑑資料包括：（1）三冊教材全文（Word 檔：情境、對話、詞彙、語法）；（2）數位教材（練習、單元測驗、模擬考試、音檔；手機、平板或電腦皆可使用，無須註冊）：第一冊 ${LINK(1)}、第二冊 ${LINK(2)}、第三冊 ${LINK(3)}。評鑑方式如下：`,
    `You will receive: (1) the full text of the three volumes (Word files: situations, dialogues, vocabulary, grammar); (2) the digital materials (exercises, unit tests, mock exams, audio; works on a phone, tablet or computer, no sign-up needed): Vol. 1 ${LINK(1)}, Vol. 2 ${LINK(2)}, Vol. 3 ${LINK(3)}. Please evaluate as follows:`),
]) body.push(p(s, para));
if (SAMPEL) {
  const CW = [900, 3700, 2338, 2700];
  body.push(new Table({
    width: { size: W, type: WidthType.DXA }, columnWidths: CW,
    rows: [['代碼', '單元名稱', '情境類別（模擬試題占比）', '語法點'], ...SAMPEL.map(([k, j, s, pc, g]) => [k, j, `${s}（${pc}）`, g])]
      .map((r, i) => new TableRow({ cantSplit: true, tableHeader: i === 0,
        children: r.map((x, j) => cell(x, CW[j], { bold: i === 0, fill: i === 0 ? 'D9D9D9' : undefined, center: i === 0 || j === 0, size: 21 })) })),
  }));
  body.push(p(`評鑑資料包括：（1）${SAMPEL.length} 個單元全文（Word 檔：情境、對話、詞彙、語法）；（2）${SAMPEL.length} 個單元的練習與單元測驗（Word 檔：題目、聽力錄音內容、答案與解析）；（3）數位教材（練習、單元測驗、模擬考試、音檔；手機、平板或電腦皆可使用，無須註冊）。數位教材網址：${LINK_EVAL}（只包含這 ${SAMPEL.length} 個單元，以及由這些單元題目組成的模擬考試與詞彙練習）。評鑑方式如下：`,
    { ...para, spacing: { before: 160, after: 80, line: 300 } }));
}
(SAMPEL ? [
  [t('1. 請'), t(`閱讀並在數位教材中實際操作全部 ${SAMPEL.length} 個單元`, { bold: true }), t('（六個階段、練習與單元測驗），並試做部分第二冊模擬考試。')],
  [t('2. 評分時請就 '), t(`${SAMPEL.length} 個單元的整體情形`, { bold: true }), t('給分，不需逐一單元評分。若某一單元特別好或有問題，請於「意見」欄註明單元代碼（如 B20）。')],
  [t('3. 評為 1–3 分的項目，敬請於「意見」欄說明原因或修改建議。')],
] : VN ? [
  L([t('1. 請先'), t('閱讀完本冊的全部單元', { bold: true }), t('，再填寫評分。')],
    [t('1. Please '), t('read all the units of this volume first', { bold: true }), t(', then fill in the ratings.')]),
  [t(L('2. 練習與測驗、音檔及介面只能在數位教材中檢視，請自行選擇數個單元實際操作，並於基本資料中填寫單元代碼。',
    '2. The exercises, tests, audio and interface can only be seen in the digital materials. Please try several units of your choice in the app and write their codes in Part I.'))],
  [t(L('3. 評為 1–3 分的項目，敬請於「意見」欄說明原因或修改建議，並盡量註明單元代碼（如 B19）。',
    '3. For any item rated 1–3, please explain why or suggest a revision in the “Comments” column, giving unit codes where possible (e.g. B19).'))],
] : [
  L([t('1. 請以「冊」為單位評鑑：'), t('閱讀完一冊的全部單元以後', { bold: true }), t('，再填寫該冊的評分。')],
    [t('1. Evaluate one volume at a time: '), t('read all the units of a volume first', { bold: true }), t(', then fill in the ratings for that volume.')]),
  [t(L('2. 練習與測驗、音檔及介面只能在數位教材中檢視，請於各冊自行選擇數個單元實際操作，並於基本資料中填寫單元代碼。',
    '2. The exercises, tests, audio and interface can only be seen in the digital materials. For each volume, please try several units of your choice in the app and write their codes in Part I.'))],
  [t(L('3. 三冊評鑑完畢後，再填寫「整體評鑑」、開放式問題與總體判斷。',
    '3. After evaluating all three volumes, please complete Part III (Overall Evaluation), Part IV (Open-ended Questions) and Part V (Overall Judgment).'))],
]).forEach(r => body.push(p(r, { indent: { left: EN ? 360 : 840, hanging: 360 }, alignment: AlignmentType.JUSTIFIED })));
body.push(p(SAMPEL ? '全部評鑑約需 3.5–4 小時（可分次完成），建議於〔日期〕前完成。您的意見僅供本研究與教材修訂使用，個人資料不會公開。衷心感謝您撥冗協助！' : L('全部評鑑約需數日，建議於〔日期〕前完成。您的意見僅供本研究與教材修訂使用，個人資料不會公開。衷心感謝您撥冗協助！',
  'The whole evaluation will take several days; we would be grateful if you could complete it by 〔date〕. Your feedback will be used only for this study and for revising the materials, and your personal information will be kept confidential. Thank you very much for your time and help!'), para));
if (EN) {
  body.push(p('Sincerely,', { spacing: { before: 160, after: 40 } }));
  body.push(p('〔Name〕, graduate student', { spacing: { after: 40 } }));
  body.push(p('Department of Chinese as a Second Language, National Taiwan Normal University', { spacing: { after: 40 } }));
  body.push(p('Advisor: Dr. 陳嘉凌 〔English name〕', { spacing: { after: 120 } }));
} else {
  body.push(p('國立臺灣師範大學華語文教學系　研究生　〔姓名〕敬上', { alignment: AlignmentType.RIGHT, spacing: { before: 160, after: 40 } }));
  body.push(p('指導教授：陳嘉凌 博士', { alignment: AlignmentType.RIGHT, spacing: { after: 120 } }));
}

// I. data diri
body.push(h(L('一、評鑑者基本資料', 'Part I. Reviewer Information'), 28));
const IW = EN ? 3300 : 3000;
body.push(new Table({
  width: { size: W, type: WidthType.DXA }, columnWidths: [IW, W - IW],
  rows: info.map(([a, b]) => new TableRow({ cantSplit: true, children: [cell(a, IW, { fill: 'F2F2F2' }), cell(b, W - IW)] })),
}));

// tabel butir: kolom nilai berbeda untuk bagian per volume dan bagian umum
let no = 0;
function tabelButir(gs, heads, CW) {
  for (const [title, items] of gs) {
    body.push(h(title, 24, { spacing: { before: 200, after: 80 } }));
    const head = new TableRow({
      tableHeader: true, cantSplit: true,
      children: [L('題號', 'No.'), L('評鑑項目', 'Item'), ...heads, L('意見', 'Comments')]
        .map((x, i) => cell(x, CW[i], { bold: true, center: true, fill: 'D9D9D9', size: 20 })),
    });
    const rows = items.map(it => {
      no++;
      return new TableRow({
        cantSplit: true, height: { value: 600, rule: 'atLeast' },
        children: [cell(String(no), CW[0], { center: true }), cell(it, CW[1], { size: EN ? 21 : 22 }),
          ...heads.map((_, j) => cell('', CW[2 + j])), cell('', CW[CW.length - 1])],
      });
    });
    body.push(new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: CW, rows: [head, ...rows] }));
  }
}
const SKALA = L('5 = 非常同意　4 = 同意　3 = 普通　2 = 不同意　1 = 非常不同意',
  '5 = strongly agree　4 = agree　3 = neutral　2 = disagree　1 = strongly disagree');

// II. per volume (butir 1–26)
if (VN) {
  body.push(h(L(`二、內容與練習評鑑（第 ${R2} 題）`, `Part II. Content and Exercises (Items ${R2})`), 28));
  if (SAMPEL) body.push(p([t('填答說明：', { bold: true }), t('請於'), t(`閱讀並操作全部 ${SAMPEL.length} 個單元以後`, { bold: true }), t(`，就${INI}的整體情形，在適當的數字欄內打 ✓。評為 1–3 分的項目，敬請於「意見」欄說明原因或修改建議，並盡量註明單元代碼（如 B20）。`)]));
  else body.push(p(L([t('填答說明：', { bold: true }), t('請於'), t('閱讀完本冊全部單元以後', { bold: true }), t('，在適當的數字欄內打 ✓。評為 1–3 分的項目，敬請於「意見」欄說明原因或修改建議，並盡量註明單元代碼（如 B19）。')],
    [t('Instructions: ', { bold: true }), t('After '), t('reading all the units of this volume', { bold: true }), t(', put a ✓ in the appropriate column. For any item rated 1–3, please explain why or suggest a revision in the “Comments” column, giving unit codes where possible (e.g. B19).')])));
  body.push(p(SKALA));
  tabelButir(groups.slice(0, 4), ['5', '4', '3', '2', '1'], [700, 4370, 450, 450, 450, 450, 450, W - 700 - 4370 - 2250]);
} else {
body.push(h(L(`二、各冊評鑑（第 ${R2} 題）`, `Part II. Evaluation by Volume (Items ${R2})`), 28));
body.push(p(L([t('填答說明：', { bold: true }), t('請於'), t('閱讀完該冊全部單元以後', { bold: true }), t('，在該冊欄位中填入 1–5 的分數。')],
  [t('Instructions: ', { bold: true }), t('After '), t('reading all the units of a volume', { bold: true }), t(', write a score from 1 to 5 in that volume’s column.')])));
body.push(p(SKALA));
body.push(p(L('評為 1–3 分的項目，敬請於「意見」欄說明原因或修改建議，並盡量註明單元代碼（如 B19）。',
  'For any item rated 1–3, please explain why or suggest a revision in the “Comments” column, giving unit codes where possible (e.g. B19).')));
tabelButir(groups.slice(0, 4), EN ? ['Vol. 1 (A0)', 'Vol. 2 (A1)', 'Vol. 3 (A2)'] : VOL, [700, 4100, 900, 900, 900, W - 700 - 4100 - 2700]);
}

// III. umum (butir 27–36)
body.push(h(L(`三、整體評鑑（第 ${R3} 題）`, `Part III. Overall Evaluation (Items ${R3})`), 28, { pageBreakBefore: true }));
if (SAMPEL) body.push(p([t('填答說明：', { bold: true }), t(`請就${INI}的整體情形，在適當的數字欄內打 ✓。評為 1–3 分的項目，敬請於「意見」欄說明。`)]));
else if (VN) body.push(p(L([t('填答說明：', { bold: true }), t('請就本冊的整體情形，在適當的數字欄內打 ✓。評為 1–3 分的項目，敬請於「意見」欄說明。')],
  [t('Instructions: ', { bold: true }), t('Considering this volume as a whole, put a ✓ in the appropriate column. For any item rated 1–3, please explain in the “Comments” column.')])));
else body.push(p(L([t('填答說明：', { bold: true }), t('三冊評鑑完畢後，請就整套教材，在適當的數字欄內打 ✓。評為 1–3 分的項目，敬請於「意見」欄說明。')],
  [t('Instructions: ', { bold: true }), t('After evaluating all three volumes, put a ✓ in the appropriate column for the materials as a whole. For any item rated 1–3, please explain in the “Comments” column.')])));
body.push(p(SKALA));
tabelButir(groups.slice(4), ['5', '4', '3', '2', '1'], [700, 4370, 450, 450, 450, 450, 450, W - 700 - 4370 - 2250]);

// IV. terbuka
body.push(h(L('四、開放式問題', 'Part IV. Open-ended Questions'), 28));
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

// V. keputusan
body.push(h(VN ? L('五、總體判斷（每題請勾選一項）', 'Part V. Overall Judgment (tick one for each question)') : L('五、總體判斷（每題請於各冊勾選一項）', 'Part V. Overall Judgment (tick one per volume for each question)'), 28));
const LV = VN ? L(` TBCL 第${'一二三'[VN - 1]}級`, `TBCL Level ${VN}`) : L('該級（TBCL 第一至三級）', 'the corresponding level (TBCL Levels 1–3)');
for (const [judul, kol, pil] of [
  // v3: 難易度 mengikuti 張郁瑄 (2024) — tidak masuk rerata skor
  [L(`1. 您認為${VN ? INI : '各冊'}對${LV}的學習者而言，難易度為何？`, `1. How difficult is ${VN ? 'this volume' : 'each volume'} for learners at ${LV}?`),
    L('難易度', 'Difficulty'),
    [L('太簡單', 'Too easy'), L('有點簡單', 'A little easy'), L('適中', 'Just right'), L('有點難', 'A little difficult'), L('太難', 'Too difficult')]],
  [L(`2. 您認為${VN ? INI : '各冊'}的使用情形為何？`, `2. Is ${VN ? 'this volume' : 'each volume'} ready to be used?`),
    L('判斷', 'Judgment'),
    [L('可直接使用', 'Can be used as it is'), L('經小幅修改後即可使用', 'Can be used after minor revisions'),
      L('需大幅修改後才能使用', 'Can be used only after major revisions'), L('不適合使用', 'Not suitable for use')]],
]) {
  body.push(p(judul, { keepNext: true, spacing: { before: 120, after: 80 } }));
  const CW = [W - VOL.length * 1500, ...VOL.map(() => 1500)];
  const rows = [[kol, ...VOL], ...pil.map(x => [x, ...VOL.map(() => '☐')])]
    .map((r, i) => new TableRow({ cantSplit: true, children: r.map((x, j) => cell(x, CW[j], { center: j > 0 || i === 0, bold: i === 0, fill: i === 0 ? 'D9D9D9' : undefined, keep: i < pil.length })) }));
  body.push(new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: CW, rows }));
}
body.push(p(L('評鑑者簽名：____________________　　日期：____________________', 'Reviewer’s signature: ____________________　　Date: ____________________'), { spacing: { before: 480 } }));
body.push(p(L('— 再次感謝您的協助！—', '— Thank you again for your help! —'), { alignment: AlignmentType.CENTER, spacing: { before: 360 } }));

const doc = new Document({
  creator: 'Carli',
  title: L('專家評鑑表', 'Expert Evaluation Form'),
  styles: { default: { document: { run: { font: FONT, size: 24 } } } },
  sections: [{
    properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } } },
    headers: { default: new Header({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [t(L('評鑑者代號：T____', 'Reviewer code: T____'), { size: 18, color: '666666' })] })] }) },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 18 })] })] }) },
    children: body,
  }],
});
Packer.toBuffer(doc).then(b => { fs.writeFileSync(OUT, b); console.log('ditulis', OUT, no, 'butir'); });
