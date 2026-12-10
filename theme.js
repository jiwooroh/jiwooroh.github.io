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
.thm{position:fixed;top:16px;right:18px;z-index:980;font:500 13px/1.2 "Inter Tight",system-ui,sans-serif}
.thm-btn{display:inline-flex;align-items:center;gap:8px;padding:7px 12px 7px 8px;border-radius:999px;border:1.4px solid #111;background:#fff;color:#111;cursor:pointer;font:600 12px/1 "Inter Tight",system-ui,sans-serif;letter-spacing:.02em}
.thm-btn:hover{text-decoration:underline;text-underline-offset:3px}
.thm-dots{display:inline-flex}.thm-dots i{width:14px;height:14px;border-radius:50%;border:1.5px solid #fff;margin-left:-4px}.thm-dots i:first-child{margin-left:0}
.thm-panel{position:absolute;top:calc(100% + 8px);right:0;width:300px;background:#fff;border:1px solid #e8e8ea;border-radius:14px;box-shadow:0 18px 50px rgba(17,17,17,.14);padding:14px;display:none}
.thm.open .thm-panel{display:block}
.thm-panel h6{margin:4px 2px 8px;font:600 11px/1 "Inter Tight",system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#7a7a7f}
.thm-list{display:flex;flex-direction:column;gap:4px}
.thm-list button{display:flex;align-items:center;gap:10px;width:100%;padding:7px 8px;border-radius:9px;border:1px solid transparent;background:none;cursor:pointer;text-align:left;font:500 13px/1.2 "Inter Tight",system-ui,sans-serif;color:#111}
.thm-list button:hover{background:#f5f5f6}
.thm-list button[aria-pressed=true]{border-color:#111}
.thm-sw{display:inline-grid;grid-template-columns:repeat(3,16px);border-radius:6px;overflow:hidden;box-shadow:0 0 0 1px rgba(0,0,0,.08)}
.thm-sw i{height:22px}
.thm-list small{display:block;color:#7a7a7f;font-size:11.5px;margin-top:2px}
@media(max-width:900px){.thm{top:auto;bottom:16px;left:16px;right:auto}.thm-panel{top:auto;bottom:calc(100% + 8px);left:0;right:auto}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function apply(k, m) {
    const p = PALETTES[k] || PALETTES.original; k = PALETTES[k] ? k : 'original';
    m = ['poster','tv'].includes(m) ? m : 'classic';
    const lightMain = lum(p.main) > .55, acc = lightMain ? p.point : p.main, r = document.documentElement.style;
    r.setProperty('--accent', acc); r.setProperty('--accent-soft', `color-mix(in srgb, ${p.bg} 40%, #fff)`);
    r.setProperty('--tbg', p.bg); r.setProperty('--tmain', p.main);
    dots.innerHTML = [p.bg, p.main, p.point].map(c => `<i style="background:${c}"></i>`).join('');
    list.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === k));
    set('jr-palette', k); cur = {k, m};
  }

  const wrap = document.createElement('div'); wrap.className = 'thm';
  wrap.innerHTML = `<button type="button" class="thm-btn" aria-expanded="false"><span class="thm-dots"></span>Theme</button>
    <div class="thm-panel" role="dialog" aria-label="Theme"><h6>Color set</h6><div class="thm-list">${Object.entries(PALETTES).map(([k, p]) => `<button type="button" data-p="${k}"><span class="thm-sw">${[p.bg,p.main,p.point].map(c => `<i style="background:${c}"></i>`).join('')}</span><span>${p.name}<small>${p.sub}</small></span></button>`).join('')}</div></div>`;
  document.body.appendChild(wrap);
  const btn = wrap.querySelector('.thm-btn'), dots = wrap.querySelector('.thm-dots'), list = wrap.querySelector('.thm-list');
  let cur = {};
  btn.addEventListener('click', () => { const o = wrap.classList.toggle('open'); btn.setAttribute('aria-expanded', o); });
  document.addEventListener('click', e => { if (!wrap.contains(e.target)) { wrap.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); } });
  addEventListener('keydown', e => { if (e.key === 'Escape') wrap.classList.remove('open'); });
  list.addEventListener('click', e => { const b = e.target.closest('button'); if (b) apply(b.dataset.p, cur.m); });
  const qs = new URLSearchParams(location.search);
  apply(qs.get('palette') || get('jr-palette') || 'original', qs.get('mode') || get('jr-mode') || 'classic');
})();
