/* app.js – Hälsokollen. Psykisk och fysisk hälsa: levnadsvanor, sömn, kost,
   motion, stress och beroendeframkallande medel (Lgr22 BI.7-9.2.3).
   Allt ritas i kod, ingen bildfil, ingen talsyntes – bara förinspelade mp3-filer. */
(function () {
'use strict';
const D = window.NV;
const $ = (s) => document.querySelector(s);

const S = {
  niva: 0, i: 0, stjarnor: [0, 0, 0], fel: 0,
  klar: false, ljud: true, samling: 0
};
let ACC = [];
let duckTimer = null;

function tala(text) {
  if (!S.ljud || !text) return;
  if (window.__rost && window.__rost(text)) return;
  console.warn('saknar mp3:', text);
}

function skicka(ev, extra) {
  if (window.skolappar && window.skolappar.event) window.skolappar.event(ev, extra);
}

/* ---------- Kotten ----------
   Åk 7–9: no Kotten figure in the app. Skolappar's own Kotten button in the
   top-left corner is the only one. kotten() stays so the callers need no change. */
function kotten() {
  return '';
}

/* ---------- canvas ---------- */
let duk, ctx, scen;

function layout() {
  const r = scen.getBoundingClientRect();
  if (!r.width || !r.height) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  duk.width = Math.round(r.width * dpr);
  duk.height = Math.round(r.height * dpr);
  duk.style.width = r.width + 'px';
  duk.style.height = r.height + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  rita(r.width, r.height);
}

/* ---------- bilderna: ett enkelt tecken per fråga ---------- */
const BLÅ = '#2F6F8F', LJUS = '#E4EFF4', GULD = '#E8B94A', RÖD = '#B4552D',
  GRÖN = '#4E7A33', MÖRK = '#2C2A26', HUD = '#F0D3B8';

function ritaBild(w, h, nyckel) {
  ctx.fillStyle = LJUS;
  ctx.fillRect(0, 0, w, h);
  const s = Math.min(w, h) * 0.30;
  const cx = w / 2, cy = h * 0.5;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';

  if (nyckel === 'somn') {
    /* someone asleep in bed under the moon, with Z z z (the old loops read as a fence) */
    ctx.fillStyle = GULD;
    ctx.beginPath(); ctx.arc(-s * 0.85, -s * 0.75, s * 0.36, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = LJUS;
    ctx.beginPath(); ctx.arc(-s * 0.68, -s * 0.86, s * 0.34, 0, Math.PI * 2); ctx.fill();
    // bed: headboard, frame and legs
    ctx.fillStyle = '#8A5A3C';
    ctx.beginPath(); ctx.roundRect(-s * 1.15, -s * 0.25, s * 0.16, s * 1.0, s * 0.05); ctx.fill();
    ctx.fillRect(-s * 1.1, s * 0.62, s * 0.12, s * 0.2);
    ctx.fillRect(s * 0.98, s * 0.62, s * 0.12, s * 0.2);
    ctx.beginPath(); ctx.roundRect(-s * 1.1, s * 0.4, s * 2.2, s * 0.26, s * 0.06); ctx.fill();
    // pillow and head
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.roundRect(-s * 0.98, s * 0.0, s * 0.62, s * 0.4, s * 0.16); ctx.fill();
    ctx.fillStyle = HUD;
    ctx.beginPath(); ctx.arc(-s * 0.62, s * 0.08, s * 0.24, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#6B4A2A';
    ctx.beginPath(); ctx.arc(-s * 0.68, s * 0.0, s * 0.24, Math.PI * 0.95, Math.PI * 1.9); ctx.fill();
    ctx.strokeStyle = MÖRK; ctx.lineWidth = s * 0.04;
    ctx.beginPath(); ctx.arc(-s * 0.52, s * 0.1, s * 0.06, 0.2, Math.PI - 0.2); ctx.stroke();
    // blanket over the body
    ctx.fillStyle = BLÅ;
    ctx.beginPath();
    ctx.moveTo(-s * 0.42, s * 0.42);
    ctx.quadraticCurveTo(-s * 0.4, -s * 0.05, s * 0.2, s * 0.05);
    ctx.quadraticCurveTo(s * 0.9, s * 0.1, s * 1.05, s * 0.42);
    ctx.closePath(); ctx.fill();
    // Z z z
    ctx.fillStyle = MÖRK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    [[0.05, -0.35, 0.34], [0.38, -0.62, 0.26], [0.64, -0.84, 0.2]].forEach(function (z) {
      ctx.font = '800 ' + Math.round(s * z[2]) + 'px system-ui, sans-serif';
      ctx.fillText('Z', s * z[0], s * z[1]);
    });
  } else if (nyckel === 'mat') {
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(0, s * 0.12, s * 0.95, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#CFDDE4'; ctx.lineWidth = s * 0.06;
    ctx.beginPath(); ctx.arc(0, s * 0.12, s * 0.95, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = GULD;
    ctx.beginPath(); ctx.ellipse(-s * 0.3, s * 0.02, s * 0.3, s * 0.22, 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = GRÖN;
    ctx.beginPath(); ctx.ellipse(s * 0.2, s * 0.12, s * 0.32, s * 0.24, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = RÖD;
    ctx.beginPath(); ctx.arc(s * 0.45, -s * 0.22, s * 0.18, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(-s * 0.62, -s * 0.4, s * 0.16, 0, Math.PI * 2); ctx.fill();
  } else if (nyckel === 'rorelse') {
    /* springande figur */
    ctx.fillStyle = BLÅ;
    ctx.beginPath(); ctx.arc(0, -s * 0.75, s * 0.22, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = BLÅ; ctx.lineWidth = s * 0.2;
    ctx.beginPath(); ctx.moveTo(0, -s * 0.5); ctx.lineTo(-s * 0.05, s * 0.15); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -s * 0.4); ctx.lineTo(-s * 0.55, -s * 0.1); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -s * 0.4); ctx.lineTo(s * 0.5, -s * 0.55); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.05, s * 0.15); ctx.lineTo(-s * 0.55, s * 0.85); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.05, s * 0.15); ctx.lineTo(s * 0.45, s * 0.7); ctx.stroke();
    ctx.strokeStyle = GULD; ctx.lineWidth = s * 0.09;
    ctx.beginPath(); ctx.moveTo(-s * 0.95, s * 0.9); ctx.lineTo(-s * 0.55, s * 0.9); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.8, s * 0.75); ctx.lineTo(-s * 0.8, s * 1.05); ctx.stroke();
  } else if (nyckel === 'vatten') {
    ctx.fillStyle = '#D7EAF2';
    ctx.beginPath();
    ctx.moveTo(-s * 0.55, -s * 0.9); ctx.lineTo(s * 0.55, -s * 0.9);
    ctx.lineTo(s * 0.38, s * 0.95); ctx.lineTo(-s * 0.38, s * 0.95); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = BLÅ; ctx.lineWidth = s * 0.07; ctx.stroke();
    ctx.fillStyle = '#9CC9DC';
    ctx.beginPath();
    ctx.moveTo(-s * 0.48, -s * 0.15); ctx.lineTo(s * 0.48, -s * 0.15);
    ctx.lineTo(s * 0.33, s * 0.87); ctx.lineTo(-s * 0.33, s * 0.87); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.ellipse(-s * 0.2, -s * 0.5, s * 0.08, s * 0.3, 0.15, 0, Math.PI * 2); ctx.fill();
  } else if (nyckel === 'mobil') {
    ctx.fillStyle = '#33414A';
    ctx.beginPath(); ctx.roundRect(-s * 0.5, -s * 0.95, s * 1.0, s * 1.9, s * 0.18); ctx.fill();
    ctx.fillStyle = '#BFE0EE';
    ctx.beginPath(); ctx.roundRect(-s * 0.4, -s * 0.78, s * 0.8, s * 1.5, s * 0.08); ctx.fill();
    ctx.fillStyle = GULD;
    ctx.beginPath(); ctx.arc(-s * 0.1, -s * 0.3, s * 0.24, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#BFE0EE';
    ctx.beginPath(); ctx.arc(s * 0.06, -s * 0.42, s * 0.22, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath(); ctx.arc(-s * 0.18 + i * s * 0.18, s * 0.42, s * 0.05, 0, Math.PI * 2); ctx.fill();
    }
  } else if (nyckel === 'hjarna') {
    ctx.fillStyle = '#E7A98F';
    ctx.beginPath(); ctx.ellipse(0, 0, s * 0.95, s * 0.78, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#B9745C'; ctx.lineWidth = s * 0.09;
    ctx.beginPath(); ctx.moveTo(0, -s * 0.72); ctx.lineTo(0, s * 0.72); ctx.stroke();
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath(); ctx.arc(-s * 0.45, -s * 0.35 + i * s * 0.35, s * 0.22, -0.9, 0.9); ctx.stroke();
      ctx.beginPath(); ctx.arc(s * 0.45, -s * 0.35 + i * s * 0.35, s * 0.22, Math.PI - 0.9, Math.PI + 0.9); ctx.stroke();
    }
  } else if (nyckel === 'hjarta') {
    ctx.fillStyle = RÖD;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.8);
    ctx.bezierCurveTo(-s * 1.3, -s * 0.15, -s * 0.55, -s * 1.0, 0, -s * 0.35);
    ctx.bezierCurveTo(s * 0.55, -s * 1.0, s * 1.3, -s * 0.15, 0, s * 0.8);
    ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = s * 0.1;
    ctx.beginPath();
    ctx.moveTo(-s * 0.7, s * 0.02); ctx.lineTo(-s * 0.25, s * 0.02);
    ctx.lineTo(-s * 0.05, -s * 0.3); ctx.lineTo(s * 0.15, s * 0.3);
    ctx.lineTo(s * 0.3, s * 0.02); ctx.lineTo(s * 0.7, s * 0.02); ctx.stroke();
  } else if (nyckel === 'stress') {
    ctx.fillStyle = HUD;
    ctx.beginPath(); ctx.arc(0, -s * 0.45, s * 0.35, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = BLÅ;
    ctx.beginPath(); ctx.roundRect(-s * 0.45, -s * 0.1, s * 0.9, s * 0.95, s * 0.25); ctx.fill();
    ctx.strokeStyle = MÖRK; ctx.lineWidth = s * 0.06;
    ctx.beginPath(); ctx.moveTo(-s * 0.15, -s * 0.55); ctx.lineTo(-s * 0.05, -s * 0.45); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 0.15, -s * 0.55); ctx.lineTo(s * 0.05, -s * 0.45); ctx.stroke();
    ctx.fillStyle = GULD;
    ctx.beginPath();
    ctx.moveTo(s * 0.7, -s * 0.85); ctx.lineTo(s * 0.95, -s * 0.25);
    ctx.lineTo(s * 0.78, -s * 0.25); ctx.lineTo(s * 1.0, s * 0.3);
    ctx.lineTo(s * 0.55, -s * 0.15); ctx.lineTo(s * 0.75, -s * 0.15); ctx.closePath(); ctx.fill();
  } else if (nyckel === 'lungor') {
    ctx.fillStyle = '#E7A98F';
    ctx.beginPath(); ctx.roundRect(-s * 0.1, -s * 0.9, s * 0.2, s * 0.7, s * 0.08); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-s * 0.48, s * 0.1, s * 0.42, s * 0.68, 0.1, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(s * 0.48, s * 0.1, s * 0.42, s * 0.68, -0.1, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#B9745C'; ctx.lineWidth = s * 0.05;
    ctx.beginPath(); ctx.moveTo(-s * 0.1, -s * 0.3); ctx.lineTo(-s * 0.45, -s * 0.05); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 0.1, -s * 0.3); ctx.lineTo(s * 0.45, -s * 0.05); ctx.stroke();
    ctx.fillStyle = '#7A5B4A';
    ctx.beginPath(); ctx.roundRect(-s * 0.04, s * 0.35, s * 0.08, s * 0.55, s * 0.03); ctx.fill();
  } else if (nyckel === 'lever') {
    /* the liver (a big lobe and a pointed one, the green gall bladder below) beside a glass */
    ctx.fillStyle = '#8C4A3A';
    ctx.beginPath();
    ctx.moveTo(-s * 1.15, -s * 0.2);
    ctx.quadraticCurveTo(-s * 0.9, -s * 0.62, -s * 0.2, -s * 0.55);
    ctx.quadraticCurveTo(s * 0.35, -s * 0.5, s * 0.55, -s * 0.38);
    ctx.quadraticCurveTo(s * 0.2, -s * 0.05, -s * 0.25, s * 0.25);
    ctx.quadraticCurveTo(-s * 0.7, s * 0.6, -s * 1.0, s * 0.35);
    ctx.quadraticCurveTo(-s * 1.25, s * 0.1, -s * 1.15, -s * 0.2);
    ctx.fill();
    ctx.strokeStyle = '#6A3428'; ctx.lineWidth = s * 0.05;
    ctx.beginPath(); ctx.moveTo(-s * 0.3, -s * 0.52); ctx.quadraticCurveTo(-s * 0.4, -s * 0.1, -s * 0.5, s * 0.25); ctx.stroke();
    ctx.fillStyle = '#6E9A4E';
    ctx.beginPath(); ctx.ellipse(-s * 0.38, s * 0.3, s * 0.1, s * 0.16, 0.3, 0, Math.PI * 2); ctx.fill();
    // a glass of wine
    const gx = s * 0.95;
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.moveTo(gx - s * 0.28, -s * 0.5); ctx.lineTo(gx + s * 0.28, -s * 0.5);
    ctx.quadraticCurveTo(gx + s * 0.3, s * 0.0, gx, s * 0.05); ctx.quadraticCurveTo(gx - s * 0.3, s * 0.0, gx - s * 0.28, -s * 0.5); ctx.fill();
    ctx.fillStyle = '#9B2D3A';
    ctx.beginPath(); ctx.moveTo(gx - s * 0.27, -s * 0.28); ctx.lineTo(gx + s * 0.27, -s * 0.28);
    ctx.quadraticCurveTo(gx + s * 0.28, s * 0.0, gx, s * 0.04); ctx.quadraticCurveTo(gx - s * 0.28, s * 0.0, gx - s * 0.27, -s * 0.28); ctx.fill();
    ctx.strokeStyle = '#9DB3BE'; ctx.lineWidth = s * 0.05;
    ctx.beginPath(); ctx.moveTo(gx, s * 0.05); ctx.lineTo(gx, s * 0.5); ctx.moveTo(gx - s * 0.2, s * 0.5); ctx.lineTo(gx + s * 0.2, s * 0.5); ctx.stroke();
  } else if (nyckel === 'samtal') {
    ctx.fillStyle = BLÅ;
    ctx.beginPath(); ctx.roundRect(-s * 1.0, -s * 0.8, s * 1.1, s * 0.8, s * 0.18); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-s * 0.75, 0); ctx.lineTo(-s * 0.9, s * 0.35); ctx.lineTo(-s * 0.45, 0); ctx.fill();
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath(); ctx.arc(-s * 0.72 + i * s * 0.26, -s * 0.4, s * 0.06, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = GULD;
    ctx.beginPath(); ctx.roundRect(-s * 0.1, -s * 0.15, s * 1.1, s * 0.8, s * 0.18); ctx.fill();
    ctx.beginPath(); ctx.moveTo(s * 0.75, s * 0.65); ctx.lineTo(s * 0.9, s * 1.0); ctx.lineTo(s * 0.45, s * 0.65); ctx.fill();
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath(); ctx.arc(s * 0.2 + i * s * 0.26, s * 0.25, s * 0.06, 0, Math.PI * 2); ctx.fill();
    }
  } else if (nyckel === 'stod') {
    ctx.fillStyle = HUD;
    ctx.beginPath(); ctx.roundRect(-s * 0.85, s * 0.1, s * 1.7, s * 0.55, s * 0.2); ctx.fill();
    ctx.fillStyle = RÖD;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.05);
    ctx.bezierCurveTo(-s * 0.85, -s * 0.45, -s * 0.35, -s * 0.95, 0, -s * 0.5);
    ctx.bezierCurveTo(s * 0.35, -s * 0.95, s * 0.85, -s * 0.45, 0, s * 0.05);
    ctx.fill();
    ctx.fillStyle = GULD;
    ctx.beginPath(); ctx.arc(0, -s * 0.95, s * 0.16, 0, Math.PI * 2); ctx.fill();
  } else {
    /* samhälle: tre hus */
    ctx.fillStyle = BLÅ;
    ctx.beginPath(); ctx.roundRect(-s * 0.95, -s * 0.2, s * 0.6, s * 0.9, s * 0.05); ctx.fill();
    ctx.beginPath(); ctx.roundRect(s * 0.35, -s * 0.2, s * 0.6, s * 0.9, s * 0.05); ctx.fill();
    ctx.fillStyle = GULD;
    ctx.beginPath();
    ctx.moveTo(-s * 1.1, -s * 0.2); ctx.lineTo(-s * 0.65, -s * 0.8); ctx.lineTo(-s * 0.2, -s * 0.2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#C9A24A';
    ctx.beginPath();
    ctx.moveTo(s * 0.2, -s * 0.2); ctx.lineTo(s * 0.65, -s * 0.8); ctx.lineTo(s * 1.1, -s * 0.2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 2; i += 1) {
      ctx.fillRect(-s * 0.78 + i * s * 0.3, s * 0.05, s * 0.16, s * 0.18);
      ctx.fillRect(s * 0.5 + i * s * 0.3, s * 0.05, s * 0.16, s * 0.18);
    }
  }
  ctx.restore();
}

function niva() { return D.nivaer[S.niva]; }
function uppgift() { return niva().uppgifter[S.i]; }

function rita(w, h) {
  const u = uppgift();
  ritaBild(w, h, u ? u.bild : 'samhalle');
}

/* ---------- uppgiftsflöde ---------- */
function blanda(alts) {
  const a = alts.slice();
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = a[i]; a[i] = a[j]; a[j] = t;
  }
  /* a plain shuffle: the old rule moved a right answer away from the first place,
     so where it is listed first the first button was never right */
  return a;
}

function visaPrickar() {
  const p = $('#prickar');
  p.innerHTML = '';
  niva().uppgifter.forEach(function (_, k) {
    const i = document.createElement('i');
    if (k < S.i) i.className = 'gjord';
    if (k === S.i) i.className = 'nu';
    p.appendChild(i);
  });
}

function byggSvar() {
  const wrap = $('#svar');
  wrap.innerHTML = '';
  ACC = blanda(D.alternativ(uppgift()));
  ACC.forEach(function (alt, idx) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'svarKnapp';
    b.style.borderTopColor = alt.farg;
    b.textContent = alt.t;
    b.setAttribute('aria-label', 'Svar ' + alt.t);
    b.dataset.idx = String(idx);
    b.addEventListener('click', function () { svara(idx); });
    wrap.appendChild(b);
  });
}

function startaBild(tyst) {
  S.klar = false;
  S.fel = 0;
  $('#nastarad').hidden = true;
  clearTimeout(duckTimer);
  duckTimer = null;
  const u = uppgift();
  $('#fragText').textContent = D.fraga(u);
  $('#svarText').textContent = '';
  $('#svarText').className = '';
  const kk = $('#kotte');
  kk.innerHTML = kotten('tanker'); kk.className = 'hopp';
  setTimeout(function () { kk.className = ''; }, 300);
  visaPrickar();
  byggSvar();
  layout();
  if (!tyst) tala(D.fraga(u));
}

function startaNiva(nr, tyst) {
  S.niva = nr;
  S.i = 0;
  skicka('level', nr + 1);
  $('#nivaKnapp').textContent = niva().namn;
  $('#ruta').hidden = true;
  /* a level played again counts from zero, so the total never passes the maximum */
  S.stjarnor[nr] = 0;
  $('#stjarnText').textContent = S.stjarnor[nr];
  startaBild(true);
  /* the level's intro first, then its first question */
  if (!tyst) { tala(niva().intro); tala(D.fraga(uppgift())); }
}

function svara(idx) {
  if (S.klar) return;
  const alt = ACC[idx];
  const btn = $('#svar').children[idx];
  if (alt.ratt) {
    S.klar = true;
    if (S.fel === 0) {
      S.stjarnor[S.niva] += 1;
      $('#stjarnText').textContent = S.stjarnor[S.niva];
    }
    S.samling += 1;
    layout();
    const txt = D.bra(uppgift());
    $('#svarText').textContent = txt;
    $('#svarText').className = 'ratt';
    btn.classList.add('ratt');
    const kk = $('#kotte');
    kk.innerHTML = kotten('firar'); kk.className = 'hopp';
    tala(txt);
    skicka('round_done', Math.round((S.samling / (D.nivaer.length * D.FIGURER)) * 100));
    visaPrickar();
    visaNasta();
    return;
  }
  S.fel += 1;
  if (btn) btn.classList.add('felval');
  if (S.fel === 1) {
    const txt = D.fel1(niva());
    $('#svarText').textContent = txt;
    $('#svarText').className = '';
    tala(txt);
    return;
  }
  S.klar = true;
  const txt = D.fel2(uppgift());
  $('#svarText').textContent = txt;
  $('#svarText').className = '';
  tala(txt);
  skicka('hint');
  ACC.forEach(function (a, i2) {
    const b = $('#svar').children[i2];
    if (!b) return;
    b.disabled = true;
    if (a.ratt) b.classList.add('pulse');
  });
  visaNasta();
}

/* The explanation used to vanish after 1.6 s, long before it was read or spoken; now a
   Nästa button waits for the pupil, as in the family's other apps. */
function visaNasta() {
  $('#nastarad').hidden = false;
  layout();
  $('#nasta').scrollIntoView({ block: 'nearest' });
}

function stegaVidare(extra) {
  duckTimer = setTimeout(function () {
    if ($('#spel').hidden || !S.klar) return;
    S.i += 1;
    if (S.i >= niva().uppgifter.length) return klartNiva();
    startaBild();
  }, extra);
}

function klartNiva() {
  const sista = S.niva === D.nivaer.length - 1;
  $('#ruta').hidden = false;
  $('#rutaKotte').innerHTML = kotten(sista ? 'firar' : 'hejar');
  $('#rutaText').textContent = sista ? D.FRASER.klar : D.FRASER.klarniva;
  $('#rutaSiffra').textContent =
    'Du har ' + S.stjarnor.reduce(function (a, b) { return a + b; }, 0) + ' av ' +
    (D.nivaer.length * D.FIGURER) + ' stjärnor';
  $('#rutaKnapp').textContent = sista ? '↺' : '▶';
  tala(sista ? D.FRASER.klar : D.FRASER.klarniva);
}

/* ---------- start ---------- */
function starta() {
  $('#startskarm').hidden = true;
  $('#hud').hidden = false;
  $('#spel').hidden = false;
  tala(D.FRASER.start);
  startaNiva(0);
  layout();
  skicka('round_start');
}

function init() {
  duk = $('#duk');
  ctx = duk.getContext('2d');
  scen = $('#scen');
  $('#kotte').innerHTML = kotten('glad');
  $('#startkotte').innerHTML = kotten('glad');

  $('#spela').addEventListener('click', starta);
  $('#nasta').addEventListener('click', function () {
    if (!S.klar || $('#spel').hidden) return;
    if (window.__rostStopp) window.__rostStopp();
    stegaVidare(0);
  });

  $('#nivaKnapp').addEventListener('click', function () {
    startaNiva((S.niva + 1) % D.nivaer.length, true);
  });

  $('#rutaKnapp').addEventListener('click', function () {
    const n2 = S.niva + 1;
    if (n2 >= D.nivaer.length) {
      S.stjarnor = [0, 0, 0];
      S.samling = 0;
      startaNiva(0, true);
    } else {
      startaNiva(n2, true);
    }
  });

  $('#ljud').addEventListener('click', function () {
    S.ljud = !S.ljud;
    this.textContent = S.ljud ? '🔊' : '🔇';
    this.setAttribute('aria-pressed', String(S.ljud));
    this.setAttribute('aria-label', S.ljud ? 'Stäng av ljudet' : 'Sätt på ljudet');
    if (!S.ljud) {
      if (window.__rostStopp) window.__rostStopp();
      skicka('sound_off');
    }
  });

  document.addEventListener('keydown', function (ev) {
    if ($('#spel').hidden) return;
    if (ev.key >= '1' && ev.key <= '3') {
      const b = $('#svar').children[Number(ev.key) - 1];
      if (b && !b.disabled) b.click();
      ev.preventDefault();
    }
    if (ev.key === 'Enter' && !$('#ruta').hidden) { $('#rutaKnapp').click(); ev.preventDefault(); }
  });

  window.addEventListener('resize', function () { if (!$('#spel').hidden) layout(); });

  window.__game = {
    S: S, starta: starta, startaNiva: startaNiva, niva: niva,
    uppgift: uppgift, svara: svara, ACC: function () { return ACC; },
    kotten: kotten, D: D, rita: rita
  };
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
})();
