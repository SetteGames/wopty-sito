// Le animazioni del sito, senza librerie: segnali che diventano il punteggio, telefono in 3D, compagno che gira, dieta.
// Con «riduci movimento» resta tutto fermo e leggibile; fuori dallo schermo non si disegna niente.
(() => {
const $ = (i) => document.getElementById(i), calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const uno = (x) => Math.max(0, Math.min(1, x)), liscio = (a, b, x) => { x = uno((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const D = JSON.parse($('dati').textContent), N = 24;
const visibile = (el, f, m = '0px') => new IntersectionObserver((v) => f(v[v.length - 1].isIntersecting), { rootMargin: m }).observe(el);
const tela = (c) => { const r = c.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 2); c.width = Math.round(r.width * k); c.height = Math.round(r.height * k); const x = c.getContext('2d'); x.setTransform(k, 0, 0, k, 0, 0); return [x, r.width, r.height]; };

// ---------- i fogli a 24 pose dei compagni ----------
const fogli = {};
const foglio = (s) => fogli[s] ??= new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = D.r + 'img/giro-' + s + '.webp?v=' + D.v; });
const posa = (c, img, a) => { const x = c.getContext('2d'), l = img.width / 6, k = ((Math.round(a) % N) + N) % N; if (c.width !== l) c.width = c.height = l; x.clearRect(0, 0, l, l); x.drawImage(img, (k % 6) * l, (k / 6 | 0) * l, l, l, 0, 0, l, l); };

// ---------- apertura: telefono in 3D e volpe che si gira verso di te ----------
const scena = $('scena'), tel = $('tel'), volpe = $('volpe');
if (!calmo) {
  let mx = 0, my = 0, x = 0, y = 0, gira = false, va = false;
  const passo = () => {
    const s = uno(scrollY / innerHeight); x += (mx - x) * .08; y += (my - y) * .08;
    tel.style.transform = `perspective(1300px) rotateY(${(-15 + x * 12 + s * 15).toFixed(2)}deg) rotateX(${(5 - y * 8 - s * 5).toFixed(2)}deg) translateY(${(s * -34).toFixed(1)}px)`;
    if (gira && (Math.abs(mx - x) > .002 || Math.abs(my - y) > .002)) requestAnimationFrame(passo); else va = false;
  };
  const via = () => { if (!va) { va = true; requestAnimationFrame(passo); } };
  visibile(scena, (v) => { gira = v; if (v) via(); });
  addEventListener('scroll', () => gira && via(), { passive: true });
  if (matchMedia('(hover:hover)').matches) scena.parentElement.addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; via(); });
  foglio('fox').then((img) => {
    const t0 = performance.now(), T = 1900;
    const g = (t) => { const p = uno((t - t0) / T), q = 1 - (1 - p) ** 3; posa(volpe, img, N * 2 * (1 - q)); volpe.classList.add('pronta'); if (p < 1) requestAnimationFrame(g); };
    requestAnimationFrame(g);
  }).catch(() => {});
}

// ---------- 28 giorni di segnali diventano un numero ----------
const nastro = $('nastro'), cv = $('punti28'), passi = [...document.querySelectorAll('.passo')], num = $('num28'), etich = [...document.querySelectorAll('.riga')];
const COL = ['#5EEBC4', '#FFFFFF', '#8FBDFF'], M = innerWidth < 760 ? 2400 : 5200;
let sd = 7; const caso = () => (sd = (sd * 16807) % 2147483647) / 2147483647, gauss = () => (caso() + caso() + caso() - 1.5) * 1.15;
const giorni = [0, 1, 2].map(() => Array.from({ length: 28 }, () => gauss()));
const P = Array.from({ length: M }, (_, i) => ({ g: i % 3, u: caso(), n: gauss(), n2: gauss(), r: caso(), cx: caso(), cy: caso(), t: i / M, d: caso() * .3, s: 1.2 + caso() ** 3 * 3.4 }));
const ecg = (u) => { const f = (u * 7 + Math.sin(u * 9) * .16) % 1, q = (c, w, h) => h * Math.exp(-(((f - c) / w) ** 2)); return q(.2, .045, .16) + q(.4, .014, -.2) + q(.445, .016, 1) + q(.49, .016, -.32) + q(.72, .07, .25); };
let ctx, W = 0, H = 0, ultimo = -1;
const disegna = (p, t) => {
  ctx.clearRect(0, 0, W, H);
  const largo = W > 900, X0 = largo ? W * .5 : W * .07, X1 = largo ? W * .95 : W * .93, Y0 = largo ? H * .13 : H * .36, Y1 = largo ? H * .89 : H * .94, h = (Y1 - Y0) / 3;
  const R = Math.min(X1 - X0, Y1 - Y0) * .45, CX = (X0 + X1) / 2, CY = (Y0 + Y1) / 2, luce = [[], [], []], arco = [[], []];
  for (const o of P) {
    const a = liscio(o.d * .4, .2 + o.d * .2, p), b = liscio(.36 + o.d * .15, .5 + o.d * .15, p), c = liscio(.6 + o.d * .3, .8 + o.d * .3, p);
    const riga = Y0 + h * (o.g + .5), u = (o.u + t * .012) % 1, k = Math.min(27, u * 28 | 0);
    let sx = X0 + u * (X1 - X0), sy;
    if (o.g === 0) sy = riga + h * .16 - (ecg(u) * o.r + ecg(u + .007) * (1 - o.r)) * h * .6 + o.n * 1.5;
    else if (o.g === 1) { const v = u * 27, i = v | 0, f = v - i, w = giorni[1]; sy = riga - (w[i] * (1 - f) + w[Math.min(27, i + 1)] * f) * h * .26 + o.n * 2.2; }
    else { sx = X0 + ((k + .5 + (o.r - .5) * .5) / 28) * (X1 - X0); sy = riga + h * .3 - o.cy * h * (.42 + giorni[2][k] * .17); }
    const z = .55 + ((o.r + t * .035) % 1) * 1.5, nx = W / 2 + (o.cx - .5) * W * z, ny = H / 2 + (o.cy - .5) * H * z;
    let x = nx + (sx - nx) * a, y = ny + (sy - ny) * a;
    y += (riga + o.n * 3.2 - y) * b;
    if (c > 0) {
      const an = o.t * Math.PI * 2 - Math.PI / 2, rr = R + o.n2 * 7 + Math.sin(t * 1.4 + o.t * 40) * 1.6, rx = CX + Math.cos(an) * rr, ry = CY + Math.sin(an) * rr, g = Math.sin(c * Math.PI) * R * .42 * (o.r - .2);
      x += (rx - x) * c + Math.cos(an + 1.4) * g; y += (ry - y) * c + Math.sin(an + 1.4) * g;
    }
    if (c < 1) luce[o.g].push(x, y, o.s, (1 - c) * (.7 + .3 * a));
    if (c > 0) arco[o.t < .64 ? 0 : 1].push(x, y, o.s + c * .5, c);
  }
  const giu = (v, col, m) => { ctx.fillStyle = col; for (let i = 0; i < v.length; i += 4) { ctx.globalAlpha = v[i + 3] * m; const s = v[i + 2]; ctx.fillRect(v[i] - s / 2, v[i + 1] - s / 2, s, s); } };
  if (p > .66) { const f = liscio(.72, .96, p), g = ctx.createRadialGradient(CX, CY, R * .3, CX, CY, R * 1.75); g.addColorStop(0, 'rgba(94,235,196,0)'); g.addColorStop(.46, `rgba(94,235,196,${.2 * f})`); g.addColorStop(1, 'rgba(94,235,196,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  luce.forEach((v, i) => giu(v, COL[i], .9)); giu(arco[1], '#7FA3A6', .7); giu(arco[0], '#5EEBC4', 1); ctx.globalAlpha = 1;
  const c = liscio(.68, .93, p); num.style.opacity = liscio(.7, .82, p); num.style.left = CX + 'px'; num.style.top = CY + 'px'; num.firstElementChild.textContent = Math.round(64 * c);
  const e = liscio(.12, .2, p) * (1 - liscio(.6, .68, p)); etich.forEach((x, i) => { x.style.opacity = e; x.style.left = X0 + 'px'; x.style.top = Y0 + h * i + 'px'; x.classList.toggle('solito', p > .5); });
  const q = p < .36 ? 0 : p < .64 ? 1 : 2; if (q !== ultimo) { passi.forEach((x, i) => x.classList.toggle('ora', i === q)); ultimo = q; }
};
const prep = () => { [ctx, W, H] = tela(cv); };
const avanti = () => uno(-nastro.getBoundingClientRect().top / (nastro.offsetHeight - innerHeight));
if (calmo) { prep(); disegna(1, 0); addEventListener('resize', () => { prep(); disegna(1, 0); }); }
else {
  let on = false, p = 0; prep(); p = avanti();
  const f = (t) => { if (!on) return; const q = avanti(); p += (q - p) * .16; disegna(p, t / 1000); requestAnimationFrame(f); };
  visibile(nastro, (v) => { const era = on; on = v; if (v && !era) requestAnimationFrame(f); });
  let w = innerWidth; addEventListener('resize', () => { if (innerWidth !== w || innerWidth > 900) { w = innerWidth; prep(); } });
}

// ---------- il compagno che gira col dito ----------
const tond = $('tondo'), grande = $('grande'), bott = [...document.querySelectorAll('.scelta button')];
let ora = 'fox', ang = 0, vel = 0, img3 = null, tira = null, mosso = false, corre = false, dentro = false;
const ruota = () => {
  if (!img3 || !dentro) { corre = false; return; }
  if (tira === null) { ang += vel; vel *= .94; if (!mosso && !calmo && Math.abs(vel) < .1) vel = .1; }
  posa(tond, img3, ang);
  if (tira !== null || Math.abs(vel) > .01) requestAnimationFrame(ruota); else corre = false;
};
const vai = () => { if (!corre) { corre = true; requestAnimationFrame(ruota); } };
const metti = async (s, giro) => { ora = s; try { const i = await foglio(s); if (ora !== s) return; img3 = i; if (giro && !calmo) { ang = -9; vel = .55; mosso = true; } else ang = 0; posa(tond, i, ang); tond.classList.add('pronta'); grande.classList.add('via'); vai(); } catch { tond.classList.remove('pronta'); grande.classList.remove('via'); } };
visibile(tond, (v) => { dentro = v; if (!v) return; if (img3) vai(); else metti(ora, false); }, '500px');
tond.addEventListener('pointerdown', (e) => { tira = e.clientX; mosso = true; vel = 0; tond.setPointerCapture(e.pointerId); vai(); });
tond.addEventListener('pointermove', (e) => { if (tira === null) return; const d = (e.clientX - tira) / 13; tira = e.clientX; ang -= d; vel = -d; });
for (const k of ['pointerup', 'pointercancel']) tond.addEventListener(k, () => { tira = null; vai(); });
tond.addEventListener('keydown', (e) => { const d = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (!d) return; e.preventDefault(); mosso = true; ang += d; vel = 0; if (img3) posa(tond, img3, ang); });
// un cuore, quello del logo, quando si sceglie il compagno
const affetto = () => { if (calmo) return; const o = document.createElement('i'); o.className = 'affetto'; o.innerHTML = '<svg viewBox="84 147 32 32"><path fill="#FF7FA6" d="M100 178C95 173 84.500 166 84.500 156.500C84.500 151 88.500 147.500 92.800 147.500C96.300 147.500 98.800 149.300 100 152.300C101.200 149.300 103.700 147.500 107.200 147.500C111.500 147.500 115.500 151 115.500 156.500C115.500 166 105 173 100 178Z"/></svg>'; tond.parentElement.append(o);
  o.animate([{ transform: 'translateY(20px) scale(0)' }, { transform: 'translateY(-6px) scale(1.12)', offset: .3 }, { transform: 'translateY(-12px) scale(1)', offset: .75 }, { transform: 'translateY(-26px) scale(0)' }], { duration: 1300, easing: 'cubic-bezier(.2,.8,.2,1)' }).onfinish = () => o.remove(); };
for (const x of bott) x.addEventListener('click', () => { for (const y of bott) y.setAttribute('aria-pressed', y === x); grande.src = D.r + 'img/' + x.dataset.s + '.webp?v=' + D.v; grande.alt = x.title; tond.setAttribute('aria-label', x.title + '. ' + D.gira); metti(x.dataset.s, true); affetto(); });

// ---------- la giornata da comporre ----------
const cibi = [...document.querySelectorAll('.cibo')], sez = $('diet'), PARTI = ['balance', 'plants', 'water', 'meals'];
let acqua = 0, contato = 0, gira2 = 0;
const conta = (a) => { cancelAnimationFrame(gira2); const b = $('dpunti'); if (a === null) { b.textContent = '–'; contato = 0; return; } const da = contato, t0 = performance.now(); if (calmo) { b.textContent = contato = a; return; } const f = (t) => { const p = uno((t - t0) / 520); contato = Math.round(da + (a - da) * (1 - (1 - p) ** 3)); b.textContent = contato; if (p < 1) gira2 = requestAnimationFrame(f); }; gira2 = requestAnimationFrame(f); };
const ricalcola = () => {
  const su = cibi.filter((c) => c.getAttribute('aria-pressed') === 'true'), kcal = su.reduce((a, c) => a + +c.dataset.k, 0);
  const pasti = new Set(su.map((c) => c.dataset.m).filter((m) => m !== 'snack')).size, r = dieta({ kcal, obiettivo: D.obiettivo, verdi: su.filter((c) => c.dataset.v).length, acqua, pasti });
  conta(r ? r.punti : null); $('dkcal').textContent = kcal.toLocaleString(D.l, { useGrouping: 'always' }); $('dacqua').textContent = acqua; $('dconsiglio').textContent = r ? D.consigli[r.consiglio] : D.pochi;
  for (const k of PARTI) { const m = D.max[k], v = r?.parti[k] ?? 0; $('a-' + k).style.strokeDashoffset = 100 - (100 * v) / m; $('a-' + k).style.opacity = v ? 1 : 0; $('p-' + k).textContent = r && k in r.parti ? v : '–'; }
};
const vola = (da, verde) => { if (calmo) return; const a = da.getBoundingClientRect(), b = $('danello').getBoundingClientRect(); if (b.top > innerHeight || b.bottom < 0) return; const o = document.createElement('i'); o.className = 'vola'; o.style.background = verde ? '#17A58E' : '#0F3D46'; o.style.left = a.left + a.width / 2 + 'px'; o.style.top = a.top + a.height / 2 + 'px'; document.body.append(o); const x = b.left + b.width / 2 - a.left - a.width / 2, y = b.top + b.height / 2 - a.top - a.height / 2;
  o.animate([{ transform: 'scale(1)' }, { transform: `translate(${x * .5}px,${y * .5 - 70}px) scale(1.5)`, offset: .5 }, { transform: `translate(${x}px,${y}px) scale(.3)`, opacity: .4 }], { duration: 560, easing: 'cubic-bezier(.5,0,.2,1)' }).onfinish = () => o.remove(); };
let toccato = false, coda = [];
const ferma = () => { toccato = true; coda.forEach(clearTimeout); coda = []; };
const segna = (c, si) => { c.setAttribute('aria-pressed', si); if (si) vola(c, c.dataset.v); };
for (const c of cibi) c.addEventListener('click', () => { ferma(); segna(c, c.getAttribute('aria-pressed') !== 'true'); ricalcola(); });
for (const [id, d] of [['meno', -1], ['piu', 1]]) $(id).addEventListener('click', () => { ferma(); acqua = Math.max(0, Math.min(8, acqua + d)); ricalcola(); });
const giornata = (nome) => { coda.forEach(clearTimeout); coda = []; const g = D.giornate[nome], lista = cibi.filter((c) => g.cibi.includes(c.dataset.c)); cibi.forEach((c) => c.setAttribute('aria-pressed', false)); acqua = 0; ricalcola();
  if (calmo) { lista.forEach((c) => segna(c, true)); acqua = g.acqua; ricalcola(); return; }
  lista.forEach((c, i) => coda.push(setTimeout(() => { segna(c, true); acqua = Math.round((g.acqua * (i + 1)) / lista.length); ricalcola(); }, 120 + i * 170))); };
for (const b of document.querySelectorAll('[data-g]')) b.addEventListener('click', () => { ferma(); giornata(b.dataset.g); });
if (calmo) giornata('piena'); else { ricalcola(); const o = new IntersectionObserver((v) => { if (v[0].isIntersecting) { o.disconnect(); if (!toccato) giornata('piena'); } }, { threshold: .55 }); o.observe($('danello')); }
})();
