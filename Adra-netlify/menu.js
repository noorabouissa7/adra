/* أدرى — القائمة: ستارة سوداء تملأ الشاشة، أقسام مرقمة بخط زين، وصورة القسم عند التمرير */
(function () {
  const G = [
    ['المنصة', [['about', 'نظرة عامة', 'creator'], ['why', 'لماذا أدرى؟', 'library'], ['vision', 'الرؤية والرسالة', 'turaif'], ['goals', 'الأهداف', 'studio'], ['challenge', 'التحدي الإعلامي', 'tvwatch'], ['for', 'الجمهور المستهدف', 'studio']]],
    ['المحتوى', [['strategy', 'استراتيجية المحتوى', 'creator'], ['calendar', 'تقويم المحتوى', 'greenstudio'], ['ai', 'توظيف الذكاء الاصطناعي', 'mic']]],
    ['الحوكمة', [['policies', 'السياسات التحريرية والتشريعات', 'library'], ['kpis', 'مؤشرات الأداء', 'office']]],
    ['التصميم', [['identity', 'الهوية البصرية والتحريرية', 'turaif'], ['prototype', 'النموذج الأولي', 'creator']]],
    ['التنفيذ', [['operations', 'التشغيل والاستدامة', 'masmak'], ['partners', 'الشراكات', 'library'], ['future', 'التطوير المستقبلي', 'diriyah-old'], ['echo', 'صدى الفكرة', 'salwa']]],
    ['المنصة التجريبية', [['@check.html', 'فحص أدرى', 'creator'], ['@platform.html#explore', 'اكسبلور أدرى', 'turaif', 1], ['@verify.html', 'رمز أدرى', 'tvwatch', 1]]]
  ];
  const onHome = !!document.getElementById('file');
  const href = id => id[0] === '@' ? id.slice(1) : (onHome ? '#' + id : 'index.html#' + id);
  const css = `
.pm-btn{display:inline-flex;align-items:center;gap:10px;min-height:44px;padding:0 16px;border-radius:999px;border:1.5px solid currentColor;background:transparent;font:inherit;font-weight:800;font-size:15px;cursor:pointer;color:inherit}
.pm-btn .bars{display:grid;gap:4px;width:18px}.pm-btn .bars i{display:block;height:2px;border-radius:2px;background:currentColor}
.pm{position:fixed;inset:0;z-index:300;visibility:hidden;font-family:'Tajawal',sans-serif}
.pm.on{visibility:visible}
.pm .cur{position:absolute;inset:0;background:#0A0A09;clip-path:inset(0 0 100% 0);transition:clip-path .7s cubic-bezier(.76,0,.24,1)}
.pm.in .cur{clip-path:inset(0 0 0 0)}
.pm .box{position:absolute;inset:0;overflow:auto;color:#F2F2EC;padding:22px clamp(18px,4vw,56px) 80px;opacity:0;transition:opacity .35s .3s}
.pm.in .box{opacity:1}
.pm .top{display:flex;justify-content:space-between;align-items:center;gap:16px}
.pm .lg{font-family:'AdraZain','Zain',sans-serif;font-size:40px;font-weight:800;color:#F2F2EC;text-decoration:none}
.pm .x{display:inline-flex;align-items:center;gap:10px;min-height:48px;padding:0 20px;border-radius:999px;border:2px solid #F2F2EC;background:transparent;color:#F2F2EC;font:inherit;font-weight:800;cursor:pointer}
.pm .x:hover{background:#DFF15D;border-color:#DFF15D;color:#0A0A09}
.pm .cols{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:40px;margin-top:26px;align-items:start}
.pm .grp{display:grid;grid-template-columns:140px minmax(0,1fr);gap:8px 20px;padding:14px 0;border-top:1px solid #2A2A27}
.pm .grp>p{margin:0;font-family:'IBM Plex Mono',monospace;font-size:12px;letter-spacing:.08em;color:#7E7E76;padding-top:14px}
.pm ul{list-style:none;margin:0;padding:0}
.pm .it{display:flex;align-items:baseline;gap:14px;font-family:'AdraZain','Zain',sans-serif;font-weight:800;font-size:clamp(26px,3.2vw,48px);line-height:1.32;color:#F2F2EC;text-decoration:none;transition:color .25s,transform .35s cubic-bezier(.2,.7,.2,1)}
.pm .pm-fut{align-self:center;font-family:Tajawal,sans-serif;font-size:13px;font-weight:800;border:1.5px solid currentColor;border-radius:999px;padding:5px 10px 4px;opacity:.8;white-space:nowrap}
.pm .it small{font-family:'IBM Plex Mono',monospace;font-size:12px;font-weight:400;color:#6E6E66;transition:color .25s}
.pm .it .w{display:inline-block;overflow:hidden;vertical-align:bottom}
.pm .it .w>span{display:inline-block;transform:translateY(110%);transition:transform .7s cubic-bezier(.2,.7,.2,1)}
.pm.in .it .w>span{transform:none}
.pm .it:hover,.pm .it:focus-visible,.pm .it.on{color:#DFF15D;transform:translateX(-10px)}
.pm .it:hover small,.pm .it.on small{color:#DFF15D}
.pm .prev{position:sticky;top:20px;aspect-ratio:3/4;border-radius:24px;overflow:hidden;background:#151513}
.pm .prev img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transform:scale(1.08);transition:opacity .45s,transform .8s cubic-bezier(.2,.7,.2,1)}
.pm .prev img.on{opacity:1;transform:none}
.pm .prev p{position:absolute;bottom:18px;right:18px;left:18px;margin:0;font-family:'AdraZain','Zain',sans-serif;font-weight:800;font-size:30px;color:#F2F2EC;text-shadow:0 2px 16px rgba(0,0,0,.6)}
.pm .band{position:fixed;left:0;right:0;bottom:0;height:16px;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='28' height='16'%3E%3Cpath d='M0 16 L7 3 L14 16 Z' fill='%23839502'/%3E%3Cpath d='M14 16 L21 7 L28 16 Z' fill='%23DFF15D'/%3E%3C/svg%3E") repeat-x;background-size:28px 16px;opacity:0;transition:opacity .3s .5s}
.pm.in .band{opacity:1}
@media(max-width:860px){.pm .cols{grid-template-columns:1fr}.pm .prev{display:none}.pm .grp{grid-template-columns:1fr;gap:2px}.pm .grp>p{padding-top:0}}
@media (prefers-reduced-motion:reduce){.pm .cur,.pm .box,.pm .it .w>span,.pm .band{transition:none}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  let n = 0;
  const el = document.createElement('div'); el.className = 'pm'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'قائمة أدرى');
  el.innerHTML = `<div class="cur"></div><div class="box">
  <div class="top"><a class="lg" href="${onHome ? '#top' : 'index.html'}">أدرى</a><button class="x" type="button" data-close>إغلاق ×</button></div>
  <div class="cols"><nav aria-label="أقسام أدرى">${G.map(g => `<div class="grp"><p>${g[0]}</p><ul>${g[1].map(it => { n++; return `<li><a class="it" href="${href(it[0])}" data-id="${it[0]}" data-img="${it[2]}"><small>${String(n).padStart(2, '0')}</small><span class="w"><span style="transition-delay:${(.3 + n * .025).toFixed(3)}s">${it[1]}</span></span>${it[3] ? '<span class="pm-fut">خدمة مستقبلية</span>' : ''}</a></li>`; }).join('')}</ul></div>`).join('')}</nav>
  <div class="prev" aria-hidden="true"><p></p></div></div></div><div class="band" aria-hidden="true"></div>`;
  const prev = el.querySelector('.prev');
  [...new Set(G.flatMap(g => g[1].map(i => i[2])))].forEach(k => prev.insertAdjacentHTML('afterbegin', `<img src="assets/${k}.jpg" data-k="${k}" alt="" loading="lazy">`));
  const show = a => { prev.querySelectorAll('img').forEach(im => im.classList.toggle('on', im.dataset.k === a.dataset.img)); prev.querySelector('p').textContent = a.textContent.replace(/^\d+/, '').trim(); };
  let last = null;
  const current = () => { if (!onHome) return null; let cur = null; const y = innerHeight * .35; G.forEach(g => g[1].forEach(it => { if (it[0][0] === '@') return; const s = document.getElementById(it[0]); if (s && s.getBoundingClientRect().top < y) cur = it[0]; })); return cur; };
  const open = () => { last = document.activeElement; const c = current(); el.querySelectorAll('.it').forEach(a => a.classList.toggle('on', a.dataset.id === c)); show(el.querySelector('.it.on') || el.querySelector('.it')); el.classList.add('on'); requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('in'))); document.documentElement.style.overflow = 'hidden'; window.__lenis && window.__lenis.stop(); el.querySelector('.x').focus(); };
  const close = (then) => { el.classList.remove('in'); document.documentElement.style.overflow = ''; window.__lenis && window.__lenis.start(); setTimeout(() => { el.classList.remove('on'); then && then(); }, 650); last && last.focus && last.focus({ preventScroll: true }); };
  el.addEventListener('mouseover', e => { const a = e.target.closest('.it'); if (a) show(a); });
  el.addEventListener('focusin', e => { const a = e.target.closest('.it'); if (a) show(a); });
  el.addEventListener('click', e => {
    if (e.target.closest('[data-close]')) return close();
    const a = e.target.closest('a'); if (!a) return;
    const h = a.getAttribute('href');
    if (h[0] === '#') { e.preventDefault(); close(() => { const t = document.querySelector(h); if (!t) return; window.__lenis ? window.__lenis.scrollTo(t, { offset: -10, duration: 1.2 }) : t.scrollIntoView({ behavior: 'smooth' }); history.replaceState(null, '', h); }); }
  });
  addEventListener('keydown', e => { if (e.key === 'Escape' && el.classList.contains('on')) close(); });
  const init = () => {
    document.body.appendChild(el);
    document.querySelectorAll('[data-proj]').forEach(b => { b.classList.add('pm-btn'); b.innerHTML = '<span class="bars" aria-hidden="true"><i></i><i></i><i></i></span><span class="lbl">القائمة</span>'; b.setAttribute('aria-haspopup', 'dialog'); b.addEventListener('click', open); });
  };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init) : init();
})();
