/* App 專家評鑑 (8 單元 第二冊 A1) — beranda khusus penilai, dalam bahasa Mandarin.
   Dibangun oleh _kerja/buat_penilai.py; JS lain disalin dari app utama. Daftar 單元 = PENILAI_8 (diisi skrip). */
const PENILAI_8 = [];   // ← diisi buat_penilai.py: [kode, 情境類別, persen, grammar]

App.renderHome = function () {
  this.bar('專家評鑑 · TOCFL Band A', null);
  const plan = this.plan[2];
  const rows = PENILAI_8.map(([code, cat, pct, gram]) => ({ m: plan.find(x => x.code === code), cat, pct, gram })).filter(x => x.m);
  const done = rows.filter(x => this.status(x.m.code) === 'done').length;
  const last = Store.get(STORAGE_KEY.replace('modul_progress', 'last'), null);
  const lastM = last && rows.find(x => x.m.code === last.code);
  this.main(`
    <section class="hero" lang="zh-TW">
      <div>
        <h1>華語文能力測驗</h1>
        <p>專家評鑑用版本：第二冊 A1（TBCL 第二級）中的 ${rows.length} 個單元</p>
      </div>
      ${this.ring(Math.round(done / rows.length * 100), `${done}<small>/${rows.length}</small>`, 'ring-lg')}
    </section>
    <div class="panel" lang="zh-TW" style="display:grid;gap:.5rem">
      <p>敬愛的老師您好！本教材共三冊 138 個單元，各單元採用相同的設計。這裡的 ${rows.length} 個單元，是依 TOCFL 入門基礎級模擬試題（5 套，共 500 題）中出現比例最高的 ${rows.length} 個情境，各選一個單元，合計約占模擬試題的 80%。</p>
      <p>請依序點選各單元，完成六個階段（情境導入 → 情境對話 → 詞彙 → 溝通任務 → 語法聚焦 → 反思與進度）及單元測驗，並試做部分模擬考試。完成的單元會顯示 ✓。</p>
      <p><small>說明：本教材的學習者為印尼籍學生，因此生詞解釋、說明與解析以印尼文呈現。學習紀錄只存在您的裝置上，不會傳送。</small></p>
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
    <h2 class="section-title" lang="zh-TW">評鑑單元</h2>
    <div class="cat-group" lang="zh-TW">
      ${rows.map(({ m, cat, pct, gram }) => {
        const st = this.status(m.code);
        return `<button class="mod-row st-${st}" onclick="App.go('#/m/${m.code}/${this.getP(m.code).stage || 0}')">
          <span class="mod-code">${m.code}</span>
          <span class="mod-main"><b>${esc(m.title)}</b><small style="white-space:normal">${esc(cat)}（模擬試題 ${pct}）</small><small style="white-space:normal">語法：${esc(gram)}</small></span>
          <span class="mod-state">${st === 'done' ? '✓' : st === 'progress' ? '•' : ''}</span>
        </button>`;
      }).join('')}
    </div>
    <h2 class="section-title" lang="zh-TW">練習與模擬考試</h2>
    <div class="mode-list" lang="zh-TW">
      <button class="card mode-card" onclick="App.go('#/v/2/ujian')">${Pic.html('📝', 'mode-ic')}
        <div><b>模擬考試</b><span>聽力＋閱讀，題目取自這 ${rows.length} 個單元</span></div><span class="chev">›</span></button>
      <button class="card mode-card" onclick="App.go('#/v/2/kata')">${Pic.html('🔊', 'mode-ic')}
        <div><b>詞彙練習</b><span>字卡、聽音選義等</span></div><span class="chev">›</span></button>
    </div>
    <p class="credit">Illustrations: Twemoji © Twitter/X &amp; contributors, CC-BY 4.0. Black-and-white question images: OpenMoji (openmoji.org), CC BY-SA 4.0.</p>`);
};
