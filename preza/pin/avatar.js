// AI-аватар Влада в окне справа (05.12). На каждый слайд свой ролик a/avatar/sN.mp4, речь из rech.txt.
// Обычный режим: ролик слайда играет при входе на слайд, шаги жмёт ведущий.
// Режим записи (?auto в адресе): шаги переключаются сами в такт речи (времена из субтитров HeyGen),
// после ролика ждём конца ролика ученика на слайде, потом следующий слайд.
(() => {
  const box = document.getElementById('vlad'); const AV = window.AV || {};
  if (!box || !Object.keys(AV).length) return;
  const v = document.createElement('video'); v.id = 'vav'; v.playsInline = true; v.preload = 'auto'; box.appendChild(v);
  const auto = /[?&]auto\b/.test(location.search);
  let cur = -1, raf = 0, waiting = false;
  const near = i => { const a = AV[i + 1]; if (a) { const l = document.createElement('link'); l.rel = 'prefetch'; l.href = a.src; document.head.appendChild(l) } };
  function tick() {
    cancelAnimationFrame(raf);
    const a = AV[si + 1]; if (!a || !auto) return;
    const t = v.currentTime;
    while (st < a.t.length && a.t[st] <= t) next();   // a.t[k] = время, когда звучит шаг k+1
    raf = requestAnimationFrame(tick);
  }
  function goNext() {
    if (waiting) return; waiting = true;
    const done = () => setTimeout(() => { waiting = false; while (st < steps(S[si])) next(); next() }, 700);
    const sv = [...document.querySelectorAll('.slide.cur video[data-seg]')].find(x => !x.paused && !x.ended && !x.muted);
    if (sv) sv.addEventListener('ended', done, { once: true }); else done();
  }
  document.addEventListener('pin', e => {
    const { si: i } = e.detail;
    if (i === cur) return;
    cur = i; waiting = false; cancelAnimationFrame(raf);
    const a = AV[i + 1];
    const has = x => v.src.endsWith(x.src.replace(/^(\.\.\/)+/, ''));   // ролик уже стоит в плеере, не грузить заново
    if (!a) {
      v.pause(); box.classList.remove('on');
      const nx = AV[i + 2]; if (nx && !has(nx)) v.src = nx.src;            // заранее грузим ролик следующего слайда
      if (auto) setTimeout(goNext, 2500); return
    }
    box.classList.add('on'); if (!has(a)) v.src = a.src; v.currentTime = 0;
    v.play().then(() => auto && tick()).catch(() => {});
    near(i + 1);
  });
  v.addEventListener('ended', () => { if (auto) { while (st < (AV[si + 1] ? AV[si + 1].t.length : 0)) next(); goNext() } });
  { const nx = AV[si + 1] || AV[si + 2]; if (nx) v.src = nx.src }   // при открытии сразу грузим ближайший ролик Влада
  if (auto) {   // звук в браузере стартует только после нажатия
    const o = document.createElement('div'); o.id = 'avgo'; o.textContent = '▶ Нажми, чтобы Влад начал';
    document.body.appendChild(o);
    o.addEventListener('click', ev => { ev.stopPropagation(); o.remove(); cur = -1; show(si, 0, 1) }, { once: true });
  }
})();
