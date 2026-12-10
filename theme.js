/* Shared theme for inner pages: same colour set and mode as the home page (stored in localStorage), plus the floating Theme tab. */
(() => {
  const PALETTES = {
    original:{name:'Original', sub:'Navy · Pink', bg:'#F3F1EC', main:'#1C398E', point:'#FF4FA3'},
    p1:{name:'Lavender · Cobalt · Poppy', sub:'Lavender Mist, Cobalt Blue, Poppy Red', bg:'#E4DEEE', main:'#2357F0', point:'#FF3B2F'},
    p2:{name:'Aqua · Flamingo · Butter', sub:'Pool Aqua, Flamingo Pink, Butter Yellow', bg:'#72CCD8', main:'#E968A9', point:'#F4F09B'},
    p3:{name:'Lavender · Pistachio · Ink', sub:'Soft Lavender, Pistachio Lime, Ink Black', bg:'#AE9BDA', main:'#DCEB7E', point:'#111111'},
    p4:{name:'Cream · Tomato · Cobalt', sub:'Warm Cream, Tomato Red, Cobalt Blue', bg:'#F1ECDF', main:'#FF4B2B', point:'#1E3FD8'}
  };
  const hexRGB = h => [1,3,5].map(i => parseInt(h.slice(i, i + 2), 16));
  const lum = h => { const [r,g,b] = hexRGB(h).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126*r + .7152*g + .0722*b; };
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const set = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const css = `
.tband{position:relative;border-radius:22px;background:var(--tbg);padding:34px 36px 30px;margin:0 0 26px;overflow:hidden;isolation:isolate}
.tband .kicker{margin:0 0 10px;color:#111!important;opacity:.7}
.tband h1{margin:0!important;max-width:none!important;text-align:left!important;color:var(--tmain)!important;font-size:clamp(30px,4.2vw,52px)!important;line-height:1.05!important;letter-spacing:-.035em!important}
.tband::after{content:"";position:absolute;inset:0;z-index:-1;opacity:.2;mix-blend-mode:multiply;pointer-events:none;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .55 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")}
body.tv-mode .tband{border-radius:34px/46px;box-shadow:0 0 0 14px #141414,0 0 0 15px #2a2a2a,0 18px 40px rgba(0,0,0,.18);margin:14px 14px 40px}
body.tv-mode .tband::before{content:"";position:absolute;inset:0;z-index:2;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(0,0,0,.05) 0 1px,transparent 1px 3px),radial-gradient(ellipse at 50% 50%,transparent 55%,rgba(0,0,0,.22) 100%)}
.thm{position:fixed;top:16px;right:18px;z-index:980;font:500 13px/1.2 "Inter Tight",system-ui,sans-serif}
.thm-btn{display:inline-flex;align-items:center;gap:8px;padding:7px 12px 7px 8px;border-radius:999px;border:1.4px solid #111;background:#fff;color:#111;cursor:pointer;font:600 12px/1 "Inter Tight",system-ui,sans-serif;letter-spacing:.02em}
.thm-btn:hover{text-decoration:underline;text-underline-offset:3px}
.thm-dots{display:inline-flex}.thm-dots i{width:14px;height:14px;border-radius:50%;border:1.5px solid #fff;margin-left:-4px}.thm-dots i:first-child{margin-left:0}
.thm-panel{position:absolute;top:calc(100% + 8px);right:0;width:300px;background:#fff;border:1px solid #e8e8ea;border-radius:14px;box-shadow:0 18px 50px rgba(17,17,17,.14);padding:14px;display:none}
.thm.open .thm-panel{display:block}
.thm-panel h6{margin:4px 2px 8px;font:600 11px/1 "Inter Tight",system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#7a7a7f}
.thm-seg{display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px;background:#f5f5f6;border-radius:10px;padding:3px;margin-bottom:14px}
.thm-seg button{border:0;border-radius:8px;padding:8px;background:none;font:600 12.5px/1 "Inter Tight",system-ui,sans-serif;color:#7a7a7f;cursor:pointer}
.thm-seg button[aria-pressed=true]{background:#fff;color:#111;box-shadow:0 1px 3px rgba(0,0,0,.1)}
.thm-list{display:flex;flex-direction:column;gap:4px}
.thm-list button{display:flex;align-items:center;gap:10px;width:100%;padding:7px 8px;border-radius:9px;border:1px solid transparent;background:none;cursor:pointer;text-align:left;font:500 13px/1.2 "Inter Tight",system-ui,sans-serif;color:#111}
.thm-list button:hover{background:#f5f5f6}
.thm-list button[aria-pressed=true]{border-color:#111}
.thm-sw{display:inline-grid;grid-template-columns:repeat(3,16px);border-radius:6px;overflow:hidden;box-shadow:0 0 0 1px rgba(0,0,0,.08)}
.thm-sw i{height:22px}
.thm-list small{display:block;color:#7a7a7f;font-size:11.5px;margin-top:2px}
@media(max-width:900px){.thm{top:auto;bottom:16px;left:16px;right:auto}.thm-panel{top:auto;bottom:calc(100% + 8px);left:0;right:auto}.tband{padding:24px 22px}body.tv-mode .tband{margin:10px 10px 30px;box-shadow:0 0 0 9px #141414,0 0 0 10px #2a2a2a}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* band around the page title (built once, shown only in Poster / TV) */
  let band = null;
  function makeBand() {
    const h1 = document.querySelector('main h1, .main h1'); if (!h1) return;
    band = document.createElement('div'); band.className = 'tband';
    const k = h1.previousElementSibling && h1.previousElementSibling.classList.contains('kicker') ? h1.previousElementSibling : null;
    h1.parentNode.insertBefore(band, k || h1); if (k) band.appendChild(k); band.appendChild(h1);
  }
  function unBand() { if (!band) return; [...band.children].forEach(c => band.parentNode.insertBefore(c, band)); band.remove(); band = null; }

  function apply(k, m) {
    const p = PALETTES[k] || PALETTES.original; k = PALETTES[k] ? k : 'original';
    m = ['poster','tv'].includes(m) ? m : 'classic';
    const lightMain = lum(p.main) > .55, acc = lightMain ? p.point : p.main, r = document.documentElement.style;
    r.setProperty('--accent', acc); r.setProperty('--accent-soft', `color-mix(in srgb, ${p.bg} 40%, #fff)`);
    r.setProperty('--tbg', p.bg); r.setProperty('--tmain', p.main);
    document.body.classList.toggle('poster-mode', m !== 'classic'); document.body.classList.toggle('tv-mode', m === 'tv');
    if (m === 'classic') unBand(); else if (!band) makeBand();
    dots.innerHTML = [p.bg, p.main, p.point].map(c => `<i style="background:${c}"></i>`).join('');
    list.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === k));
    seg.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m));
    set('jr-palette', k); set('jr-mode', m); cur = {k, m};
  }

  const wrap = document.createElement('div'); wrap.className = 'thm';
  wrap.innerHTML = `<button type="button" class="thm-btn" aria-expanded="false"><span class="thm-dots"></span>Theme</button>
    <div class="thm-panel" role="dialog" aria-label="Theme"><h6>Mode</h6><div class="thm-seg"><button type="button" data-m="classic">Classic</button><button type="button" data-m="poster">Poster</button><button type="button" data-m="tv">TV</button></div>
    <h6>Color set</h6><div class="thm-list">${Object.entries(PALETTES).map(([k, p]) => `<button type="button" data-p="${k}"><span class="thm-sw">${[p.bg,p.main,p.point].map(c => `<i style="background:${c}"></i>`).join('')}</span><span>${p.name}<small>${p.sub}</small></span></button>`).join('')}</div></div>`;
  document.body.appendChild(wrap);
  const btn = wrap.querySelector('.thm-btn'), dots = wrap.querySelector('.thm-dots'), list = wrap.querySelector('.thm-list'), seg = wrap.querySelector('.thm-seg');
  let cur = {};
  btn.addEventListener('click', () => { const o = wrap.classList.toggle('open'); btn.setAttribute('aria-expanded', o); });
  document.addEventListener('click', e => { if (!wrap.contains(e.target)) { wrap.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); } });
  addEventListener('keydown', e => { if (e.key === 'Escape') wrap.classList.remove('open'); });
  list.addEventListener('click', e => { const b = e.target.closest('button'); if (b) apply(b.dataset.p, cur.m); });
  seg.addEventListener('click', e => { const b = e.target.closest('button'); if (b) apply(cur.k, b.dataset.m); });
  const qs = new URLSearchParams(location.search);
  apply(qs.get('palette') || get('jr-palette') || 'original', qs.get('mode') || get('jr-mode') || 'classic');
})();
