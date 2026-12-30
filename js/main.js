(() => {
const $ = (s, g = document) => g.querySelector(s), $$ = (s, g = document) => [...g.querySelectorAll(s)];
const html = document.documentElement, giam = matchMedia('(prefers-reduced-motion:reduce)').matches, TINH = giam && !html.classList.contains('bat');
const ng = (a, b) => a + Math.random() * (b - a), kep = (v, a, b) => Math.min(b, Math.max(a, v));

/* màn mở đầu: tự hết bằng CSS, chạm hoặc bấm phím thì bỏ qua */
const moDau = $('#mo-dau'); if (html.classList.contains('mo')) { const boQua = () => { html.classList.remove('mo'); moDau.remove(); ['pointerdown', 'keydown', 'wheel'].forEach(k => removeEventListener(k, boQua)); }; ['pointerdown', 'keydown', 'wheel'].forEach(k => addEventListener(k, boQua, { passive: true })); moDau.addEventListener('animationend', e => { if (e.target === moDau) { moDau.remove(); ['pointerdown', 'keydown', 'wheel'].forEach(k => removeEventListener(k, boQua)); } }); }

/* hiệu ứng luôn chạy; máy đang tắt hoạt ảnh thì có thêm nút để tắt */
if (giam) { const n = $('#hieuUng'); n.hidden = false; n.textContent = TINH ? 'Bật hiệu ứng' : 'Tắt hiệu ứng';
  n.onclick = () => { try { localStorage.setItem('hieu-ung', TINH ? '1' : '0') } catch (e) {} const u = new URL(location.href); u.searchParams.delete('hieuung'); if (TINH) u.searchParams.set('hieuung', '1'); u.hash = ''; location.href = u.href; }; }

/* đọc báo cáo ngay trong trang */
const hop = $('#hop'), kho = $('#hopTrang'); let nho = null, quaVT = false;
const tenTep = TEN.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/ /g, '-');
const moBai = (n, tr = 1) => { const [, ten, so] = BAI[n - 1]; $('#hopTen').textContent = `Bài ${n}. ${ten}`; const p = $('#hopPdf'); p.href = `assets/pdf/bai-${n}.pdf`; p.setAttribute('download', `${tenTep}-Bai-${n}.pdf`);
  $$('.hop-bai button').forEach(b => { const d = +b.dataset.bai === n; b.classList.toggle('dang', d); b.setAttribute('aria-pressed', d); });
  kho.replaceChildren(...Array.from({ length: so }, (_, i) => { const m = new Image(1240, 1754); m.loading = Math.abs(i + 1 - tr) < 2 ? 'eager' : 'lazy'; m.src = `assets/trang/b${n}-${i + 1}.webp`; m.alt = `Bài ${n}, trang ${i + 1} trên ${so}`; return m; }));
  if (!hop.open) { hop.showModal(); html.style.overflow = 'hidden'; if (!TINH && !quaVT) hop.animate([{ transform: 'translateY(40px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 360, easing: 'cubic-bezier(.2,.8,.2,1)' }); }
  kho.scrollTop = tr > 1 ? kho.children[tr - 1].offsetTop - kho.offsetTop - 6 : 0; };
document.addEventListener('click', e => { const b = e.target.closest('[data-bai]'); if (!b) return; if (!hop.contains(b)) nho = b; const mo = () => moBai(+b.dataset.bai, +(b.dataset.trang || 1));
  if (TINH || hop.open || !document.startViewTransition) return mo();
  /* trang nhỏ lớn dần thành báo cáo */
  const o = b.closest('.bai'), tu = b.matches('.nho') ? b : o && $('.nho', o); if (!tu) return mo(); quaVT = true; tu.style.viewTransitionName = 'bao-cao';
  const t = document.startViewTransition(() => { tu.style.viewTransitionName = ''; hop.style.viewTransitionName = 'bao-cao'; mo(); }); t.finished.finally(() => { hop.style.viewTransitionName = tu.style.viewTransitionName = ''; quaVT = false; }); });
$('#hopDong').onclick = () => hop.close(); hop.addEventListener('close', () => { html.style.overflow = ''; kho.replaceChildren(); nho && nho.focus({ preventScroll: true }); });
hop.addEventListener('click', e => { if (e.target === hop) hop.close(); });
const xem = $('#xem'); $$('[data-anh]').forEach(b => b.onclick = () => { const m = $('img', xem); m.src = b.dataset.anh; m.alt = $('img', b).alt; xem.showModal(); }); $('#xemDong').onclick = () => xem.close(); xem.addEventListener('click', e => { if (e.target === xem) xem.close(); });

/* mục đang xem */
const muc = $$('#nav nav a'), phan = muc.map(a => $(a.hash)), ket = $('#ket'); let DO = null, cho = false, cuV = -2;
const doc = () => { cho = false; if (!DO) DO = [...phan, ket].map(e => e.getBoundingClientRect().top + scrollY); const g = scrollY + innerHeight * .5, v = g > DO[3] ? -1 : g > DO[2] ? 2 : g > DO[1] ? 1 : g > DO[0] ? 0 : -1; html.classList.toggle('da-cuon', scrollY > 40);
  if (v !== cuV) { cuV = v; muc.forEach((a, k) => a.classList.toggle('dang', k === v)); } };
const goi = () => { if (!cho) { cho = true; requestAnimationFrame(doc); } }; addEventListener('scroll', goi, { passive: true }); new ResizeObserver(() => { DO = null; goi(); }).observe(document.body); addEventListener('resize', () => { DO = null; goi(); }); doc();
$$('[data-tre] > *').forEach(e => e.style.setProperty('--i', [...e.parentNode.children].indexOf(e)));
/* gọi cực quang: rê chuột trên trời thì một dải sáng dâng lên rồi tan */
const goiCQ = (vung, day) => { const kho = $('.dai-kho', vung); let xc = -999, yc = 0; const them = (cx, cy) => { if (kho.children.length > 6) return; const r = kho.getBoundingClientRect(), d = new Image(); d.src = `assets/img/dai${2 + Math.round(Math.random())}.webp`; d.className = 'dai'; d.alt = ''; kho.append(d); const rg = Math.min(360, Math.max(150, innerWidth * .15)), x = cx - r.left - rg / 2, y = cy - r.top - rg * 2.05, n = ng(-7, 7), k = ng(.8, 1.25);
    d.animate([{ transform: `translate(${x}px,${y}px) skewX(${n}deg) scaleY(.2)`, opacity: 0 }, { transform: `translate(${x}px,${y}px) skewX(${n / 2}deg) scaleY(${k})`, opacity: 1, offset: .32 }, { transform: `translate(${x + ng(-60, 60)}px,${y - 30}px) skewX(${-n}deg) scaleY(${k * 1.1})`, opacity: 0 }], { duration: ng(2200, 3400), easing: 'ease-out' }).onfinish = () => d.remove(); };
  vung.addEventListener('pointermove', e => { if (TINH || e.clientY - vung.getBoundingClientRect().top > innerHeight * day || Math.hypot(e.clientX - xc, e.clientY - yc) < 130) return; xc = e.clientX; yc = e.clientY; them(xc, yc); }, { passive: true });
  vung.addEventListener('click', e => { if (e.target.closest('a,button')) return; for (let i = -2; i < 3; i++) setTimeout(() => them(e.clientX + i * 90, e.clientY + ng(-30, 30)), Math.abs(i) * 110); }); };
goiCQ($('#ket'), .72); goiCQ($('#dau'), .62);

if (TINH) return;

/* chuyển động chỉ chạy ở phần đang trên màn hình */
html.classList.add('cd');
const xemVung = new IntersectionObserver(ds => ds.forEach(d => { d.target.classList.toggle('song', d.isIntersecting); if (d.intersectionRatio > .2 || d.intersectionRect.height > innerHeight * .34) d.target.classList.add('da'); }), { threshold: [0, .1, .21, .35] });
const vung = $$('.vung'); vung.forEach(e => xemVung.observe(e));
/* chuột: --mx --my của phần đang xem, từ -1 tới 1 */
let choC = false, mx = 0, my = 0; const theoChuot = []; addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; if (!choC && theoChuot.length) { choC = true; requestAnimationFrame(() => { choC = false; theoChuot.forEach(f => f(mx, my)); }); } }, { passive: true });
/* nghiêng theo chuột: đặt --rx --ry --px --py */
const nghieng = (e, q, k) => { e.addEventListener('pointermove', v => { if (v.pointerType === 'touch') return; const r = e.getBoundingClientRect(), x = (v.clientX - r.left) / r.width * 2 - 1, y = (v.clientY - r.top) / r.height * 2 - 1, s = q.style; s.setProperty('--ry', (x * k).toFixed(2) + 'deg'); s.setProperty('--rx', (-y * k).toFixed(2) + 'deg'); s.setProperty('--px', x.toFixed(3)); s.setProperty('--py', y.toFixed(3)); }); e.addEventListener('pointerleave', () => ['--rx', '--ry', '--px', '--py'].forEach(n => q.style.removeProperty(n))); };
/* trời, đất và cây lệch lớp theo chuột */
const dau = $('#dau'), lop = [[$('.t-nen', dau), 5], [$('.dai-kho', dau), 9], [$('.dat'), -7], [$('.t1'), -20]]; theoChuot.push((x, y) => { if (!dau.classList.contains('song')) return; const a = x / innerWidth * 2 - 1, b = y / innerHeight * 2 - 1; lop.forEach(([e, k]) => e.style.transform = `translate(${(a * k).toFixed(1)}px,${(b * k * .5).toFixed(1)}px)`); });
/* cầu tuyết: nghiêng theo chuột, chạm vào thì lắc cho tuyết bay */
const lac = e => { if (e.classList.contains('lac')) return; e.classList.add('lac'); setTimeout(() => e.classList.remove('lac'), 1500); };
$$('.tranh').forEach(t => { nghieng(t, $('.cau', t), 9); t.addEventListener('pointerenter', () => lac(t)); }); $$('.ds a').forEach(a => a.addEventListener('pointerenter', () => lac(a)));
new MutationObserver(ds => ds.forEach(d => { const b = d.target; if (b.matches('.bai.da') && !b.dataset.lac) { b.dataset.lac = 1; setTimeout(() => lac($('.tranh', b)), 900); } })).observe($('main'), { subtree: true, attributes: true, attributeFilter: ['class'] });

/* hiệu ứng thêm: thanh tiến độ, chữ tiêu đề nhảy từng từ */
document.body.insertAdjacentHTML("beforeend", "<i class=\"tien\" aria-hidden=\"true\"></i>");
$$("main h2").forEach(h => { h.innerHTML = h.textContent.trim().split(/\s+/).map((t, k) => `<span class="tu" style="--k:${k}">${t}</span>`).join(" "); });
let soHat = 0; const ban = (html, x, y, kf, ms, ease = "ease-out") => { if (soHat > 30) return; soHat++; const e = document.createElement("i"); e.setAttribute("aria-hidden", "true"); e.innerHTML = html; e.style.cssText = `position:fixed;left:0;top:0;pointer-events:none;z-index:60;will-change:transform`; document.body.append(e); const g = s => `translate(${x}px,${y}px) ${s}`; e.animate(kf.map(f => ({ ...f, transform: g(f.transform) })), { duration: ms, easing: ease, fill: "both" }).onfinish = () => { e.remove(); soHat--; }; };
let vx = -99, vy = 0; addEventListener("pointermove", e => { if (e.pointerType === "touch" || Math.hypot(e.clientX - vx, e.clientY - vy) < 64 || document.querySelector("dialog[open]")) return; vx = e.clientX; vy = e.clientY; vet(vx, vy); }, { passive: true });
document.addEventListener("click", e => { if (!document.querySelector("dialog[open]") && e.clientX) no(e.clientX, e.clientY); });
const bongS = (s, k) => `<img src="assets/img/h${k}.webp" alt="" width="${s}" height="${s}" style="display:block;margin:${-s / 2}px">`, mb = () => 1 + (Math.random() * 4 | 0);
const vet = (x, y) => { if ($("#ket").classList.contains("song")) return; const s = ng(12, 24); ban(bongS(s, mb()), x, y, [{ transform: 'scale(.2)', opacity: 0 }, { transform: 'translateY(10px) scale(1) rotate(60deg)', opacity: 1, offset: .25 }, { transform: `translate(${ng(-24, 24)}px,${ng(60, 110)}px) scale(.5) rotate(220deg)`, opacity: 0 }], ng(900, 1500), 'linear'); };
const no = (x, y) => { for (let i = 0; i < 10; i++) { const g = i / 10 * 6.28 + ng(-.2, .2), r = ng(60, 140); ban(bongS(ng(16, 34), mb()), x, y, [{ transform: 'scale(0)', opacity: 1 }, { transform: `translate(${Math.cos(g) * r}px,${Math.sin(g) * r}px) scale(1) rotate(120deg)`, opacity: 1, offset: .5 }, { transform: `translate(${Math.cos(g) * r * 1.2}px,${Math.sin(g) * r + 90}px) scale(.4) rotate(260deg)`, opacity: 0 }], ng(1000, 1600)); } };
/* hoa tuyết rơi sau nội dung, vầng cực quang quay sau quả cầu */
$$('#gioi-thieu,#du-an,.bai,#tong-ket').forEach(v => v.insertAdjacentHTML('afterbegin', `<div class="trang-tri tha" aria-hidden="true">${Array.from({ length: 9 }, (_, i) => `<img src="assets/img/h5.webp" alt="" style="--x:${(i * 11 + ng(0, 8)).toFixed(1)}%;--s:${ng(16, 38).toFixed(0)}px;--o:${ng(.3, .7).toFixed(2)};--t:${ng(11, 22).toFixed(1)}s;--d:-${ng(0, 20).toFixed(1)}s;--l:${ng(-90, 90).toFixed(0)}px">`).join('')}</div>`));
$$('.bai .tranh').forEach(t => t.insertAdjacentHTML('afterbegin', '<img class="hao" src="assets/img/hao.webp" alt="">'));
/* sao băng */
const saoBang = () => { const v = [$('#dau'), $('#ket')].find(e => e.classList.contains('song')); if (v && !document.hidden && !html.classList.contains('mo')) for (let i = 0, n = Math.random() < .35 ? 3 : 1; i < n; i++) { const s = document.createElement('i'); s.className = 'bang-roi'; s.style.cssText = `left:${ng(20, 85)}%;top:${ng(-4, 22)}%;opacity:0`; $('.troi', v).append(s); const g = ng(148, 160), d = ng(420, 760); s.style.zIndex = 1; s.animate([{ transform: `rotate(${g}deg) translateX(0) scaleX(.2)`, opacity: 0 }, { opacity: 1, offset: .25 }, { transform: `rotate(${g}deg) translateX(${d}px) scaleX(1)`, opacity: 0 }], { duration: ng(800, 1300), delay: i * 260, easing: 'ease-in' }).onfinish = () => s.remove(); } setTimeout(saoBang, ng(1800, 4200)); }; setTimeout(saoBang, 3600);

})();
