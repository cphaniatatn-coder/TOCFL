/* App 專家評鑑 (9 單元: A0、A1、A2 各前／中／後段一個) — beranda khusus penilai, dalam bahasa Mandarin.
   Dibangun oleh _kerja/buat_penilai.py; JS lain disalin dari app utama. Daftar 單元 = PENILAI (diisi skrip).
   抽樣模擬測驗 = ujian 10 butir (聽力 5 + 閱讀 5) dari bank soal ke-9 單元: memakai mesin Ujian dengan vol 0. */
const PENILAI = [];   // ← diisi buat_penilai.py: [kode, vol, 段, 情境類別, 語法]
const LEVEL = { 1: '第一冊 A0（TBCL 第一級）', 2: '第二冊 A1（TBCL 第二級）', 3: '第三冊 A2（TBCL 第三級）' };

// vol 0 = gabungan ketiga volume (khusus 抽樣模擬測驗)
const _need = App.need.bind(App);
App.need = vol => vol === 0 ? Promise.all([1, 2, 3].map(v => _need(v)).concat(App.needBank())) : _need(vol);
const _bank = Ujian.bank.bind(Ujian);
Ujian.bank = vol => vol === 0 ? [1, 2, 3].flatMap(v => _bank(v)) : _bank(vol);
const _start = Ujian.start.bind(Ujian);
Ujian.start = function (vol, n) {
  _start(vol, n);
  if (vol === 0) Object.assign(this.session, { title: '抽樣模擬測驗', back: '#/' });
};
App.sampel = async function () {
  await App.need(0);
  Ujian.start(0, 10);
};

App.renderHome = function () {
  this.bar('專家評鑑 · TOCFL Band A', null);
  const rows = PENILAI.map(([code, vol, seg, cat, gram]) => ({ m: this.plan[vol].find(x => x.code === code), vol, seg, cat, gram })).filter(x => x.m);
  const done = rows.filter(x => this.status(x.m.code) === 'done').length;
  const last = Store.get(STORAGE_KEY.replace('modul_progress', 'last'), null);
  const lastM = last && rows.find(x => x.m.code === last.code);
  const hist = (Store.get(UJIAN_KEY, {})[0] || []).slice(-1)[0];
  const row = ({ m, seg, cat, gram }) => {
    const st = this.status(m.code);
    return `<button class="mod-row st-${st}" onclick="App.go('#/m/${m.code}/${this.getP(m.code).stage || 0}')">
      <span class="mod-code">${m.code}</span>
      <span class="mod-main"><b>${esc(m.title)}</b><small style="white-space:normal">${esc(seg)}段 · ${esc(cat)}</small><small style="white-space:normal">語法：${esc(gram)}</small></span>
      <span class="mod-state">${st === 'done' ? '✓' : st === 'progress' ? '•' : ''}</span>
    </button>`;
  };
  this.main(`
    <section class="hero" lang="zh-TW">
      <div>
        <h1>華語文能力測驗</h1>
        <p>專家評鑑用版本：三冊各 3 個單元，共 ${rows.length} 個單元</p>
      </div>
      ${this.ring(Math.round(done / rows.length * 100), `${done}<small>/${rows.length}</small>`, 'ring-lg')}
    </section>
    <div class="panel" lang="zh-TW" style="display:grid;gap:.5rem">
      <p>敬愛的老師您好！本教材共三冊 138 個單元，各單元採用相同的設計。評鑑用的 ${rows.length} 個單元，是從 A0、A1、A2 三個程度中，各選取前段、中段、後段一個單元，以呈現整套教材在不同程度與位置的設計與難度安排。</p>
      <p>請依序點選各單元，完成六個階段（情境導入 → 情境對話 → 詞彙 → 溝通任務 → 語法聚焦 → 反思與進度）及單元測驗，最後試做「抽樣模擬測驗」10 題。完成的單元會顯示 ✓。評鑑可以分次完成，進度會保留在同一個裝置與瀏覽器上。</p>
      <p><small>說明：本教材的生詞解釋、說明與解析以印尼文呈現。學習紀錄只存在您的裝置上，不會傳送。</small></p>
    </div>
    ${lastM ? `
    <button class="card continue" onclick="App.go('#/m/${lastM.m.code}/${last.stage || 0}')">
      ${Pic.scene(lastM.m.categories[0], 'sm')}
      <div class="continue-txt" lang="zh-TW">
        <small>繼續</small>
        <b>${esc(lastM.m.title)}</b>
        <span>${lastM.m.code} · 第 ${(last.stage || 0) + 1} 階段（共 6 階段）</span>
      </div>
      <span class="chev">›</span>
    </button>` : ''}
    ${[1, 2, 3].map(v => `
    <h2 class="section-title" lang="zh-TW">${LEVEL[v]}</h2>
    <div class="cat-group" lang="zh-TW">${rows.filter(x => x.vol === v).map(row).join('')}</div>`).join('')}
    <h2 class="section-title" lang="zh-TW">抽樣模擬測驗</h2>
    <div class="mode-list" lang="zh-TW">
      <button class="card mode-card" onclick="App.sampel()">${Pic.html('📝', 'mode-ic')}
        <div><b>抽樣模擬測驗 10 題</b><span>聽力 5 題、閱讀 5 題，從這 ${rows.length} 個單元的單元測驗中隨機抽題，題型與順序依照 TOCFL 正式考試${hist ? ` · 上次 ${hist.pct}%` : ''}</span></div><span class="chev">›</span></button>
    </div>
    <p class="credit">Illustrations: Twemoji © Twitter/X &amp; contributors, CC-BY 4.0. Black-and-white question images: OpenMoji (openmoji.org), CC BY-SA 4.0.</p>`);
};
