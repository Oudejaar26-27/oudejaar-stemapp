/* Oudejaar stemapp. Instellingen staan in config.js. */
(function () {
  'use strict';

  const C = window.STEMAPP;
  const DEMO = !C.apiUrl;
  const PUNTEN = C.punten;
  const GERECHT = {};
  C.gerechten.forEach((g) => { GERECHT[g.id] = g; });
  const $ = (s, el) => (el || document).querySelector(s);
  const scherm = $('#scherm');
  const modal = $('#modal');
  const rustig = window.matchMedia('(prefers-reduced-motion: reduce)');
  const KLEUREN = ['#FFD15C', '#3FD27A', '#58B7FF', '#FF8FA6', '#FFFFFF'];
  let timers = [];
  let status = null;

  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const naam = (id) => (GERECHT[id] ? GERECHT[id].naam : id);
  const punten = (pos) => PUNTEN[pos] || 0;
  const puntTekst = (n) => n + (n === 1 ? ' punt' : ' punten');
  const kies = (lijst) => lijst[Math.floor(Math.random() * lijst.length)];
  const G = window.STEMAPP_GRAPPEN || { visKop: 'Vis?', knoppen: ['Oké'], eerste: {}, combos: [] };
  const lijstTekst = (a) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' en ' + a[a.length - 1]);

  /* ---------- geluid (gemaakt in de browser, geen geluidsbestanden nodig) ---------- */
  const geluid = (function () {
    let ctx = null;
    let aan = localStorage.getItem('stemapp-geluid') !== 'uit';
    function wek() {
      try {
        if (!ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ctx = new A(); }
        if (ctx.state === 'suspended') ctx.resume();
      } catch (e) { ctx = null; }
      return ctx;
    }
    function noot(freq, start, duur, type, vol, eind) {
      if (!aan) return;
      const c = wek();
      if (!c) return;
      const t = c.currentTime + start;
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, t);
      if (eind) o.frequency.exponentialRampToValueAtTime(eind, t + duur);
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + duur);
      o.connect(g); g.connect(c.destination);
      o.start(t); o.stop(t + duur + 0.05);
    }
    function ruis(start, duur, vol, soort, freq) {
      if (!aan) return;
      const c = wek();
      if (!c) return;
      const t = c.currentTime + start;
      const n = Math.max(1, Math.floor(c.sampleRate * duur));
      const buf = c.createBuffer(1, n, c.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      const bron = c.createBufferSource();
      bron.buffer = buf;
      const f = c.createBiquadFilter();
      f.type = soort; f.frequency.value = freq;
      const g = c.createGain();
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + duur);
      bron.connect(f); f.connect(g); g.connect(c.destination);
      bron.start(t);
    }
    return {
      wek: wek,
      isAan: () => aan,
      wissel: () => { aan = !aan; localStorage.setItem('stemapp-geluid', aan ? 'aan' : 'uit'); if (aan) noot(880, 0, 0.08, 'sine', 0.3); return aan; },
      tik: () => noot(700, 0, 0.05, 'sine', 0.15),
      boing: () => noot(220, 0, 0.35, 'triangle', 0.4, 660),
      // kurk: plop, daarna bruisen
      plop: () => { noot(900, 0, 0.14, 'sine', 0.6, 140); ruis(0, 0.05, 0.5, 'highpass', 1500); ruis(0.1, 0.9, 0.12, 'highpass', 5000); },
      // droevige trombone voor de vis
      wah: () => { [311, 293, 277].forEach((f, i) => noot(f, i * 0.32, 0.3, 'sawtooth', 0.2, f * 0.97)); noot(261, 0.96, 0.9, 'sawtooth', 0.22, 196); },
      roffel: (sec) => { for (let t = 0; t < sec; t += 0.06) { const v = 0.08 + 0.3 * (t / sec); ruis(t, 0.05, v, 'bandpass', 1800); noot(190, t, 0.05, 'triangle', v * 0.6); } },
      tada: () => { [523, 659, 784, 1047].forEach((f, i) => noot(f, i * 0.09, 1.1, 'triangle', 0.25)); ruis(0, 0.9, 0.25, 'highpass', 6000); }
    };
  })();

  /* ---------- iconen ---------- */
  const ico = (d) => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="' + d + '"/></svg>';
  const OP = ico('M6 15l6-6 6 6');
  const NEER = ico('M6 9l6 6 6-6');
  const GREEP = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><circle cx="8" cy="5" r="2"/><circle cx="16" cy="5" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="8" cy="19" r="2"/><circle cx="16" cy="19" r="2"/></svg>';
  const SLOT = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  const FLES = '<svg class="fles" aria-hidden="true" viewBox="0 -34 60 116"><rect class="kurk" x="25" y="-6" width="10" height="9" rx="2" fill="#E0B070"/><path d="M25 4h10v14c0 7 9 9 9 21v37a4 4 0 0 1-4 4H20a4 4 0 0 1-4-4V39c0-12 9-14 9-21z" fill="#0F3B24" stroke="#FFD15C" stroke-width="2"/><rect x="18" y="46" width="24" height="18" rx="2" fill="#FFD15C"/><rect x="25" y="4" width="10" height="8" fill="#FFD15C"/></svg>';
  const KROON = '<svg class="kroon dobber" aria-hidden="true" viewBox="0 0 48 32"><path d="M4 28L2 8l11 9L24 3l11 14 11-9-2 20z" fill="#FFD15C" stroke="#8A1A22" stroke-width="2" stroke-linejoin="round"/><circle cx="24" cy="21" r="3" fill="#8A1A22"/></svg>';
  const LUID = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
  const STIL = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M17 9.5l5 5M22 9.5l-5 5"/></svg>';
  const VIS = '<svg class="vis" aria-hidden="true" viewBox="0 0 120 60"><path d="M10 30C28 8 62 6 84 30 62 54 28 52 10 30z" fill="#58B7FF" stroke="#0F3B24" stroke-width="3"/><path d="M82 30l28-18v36z" fill="#58B7FF" stroke="#0F3B24" stroke-width="3" stroke-linejoin="round"/><circle cx="30" cy="26" r="4" fill="#0F3B24"/><path d="M22 38q8 5 16 0" fill="none" stroke="#0F3B24" stroke-width="3" stroke-linecap="round"/></svg>';
  const SLINGER = '<svg class="slinger" aria-hidden="true" viewBox="0 0 390 62"><path d="M-10 4 Q65 78 130 8 Q195 78 260 8 Q325 78 400 4" fill="none" stroke="#1F7A45" stroke-width="14" stroke-dasharray="3 2"/><path d="M-10 4 Q65 78 130 8 Q195 78 260 8 Q325 78 400 4" fill="none" stroke="#FFD15C" stroke-width="4" stroke-dasharray="1 7"/><circle class="dobber" cx="130" cy="24" r="10" fill="#FFD15C"/><circle class="dobber" cx="260" cy="24" r="10" fill="#FF8FA6"/><circle cx="65" cy="52" r="7" fill="#58B7FF"/><circle cx="195" cy="52" r="7" fill="#3FD27A"/><circle cx="325" cy="52" r="7" fill="#58B7FF"/></svg>';

  /* ---------- telling (zelfde regels als in het Google Sheets-script) ---------- */
  function berekenUitslag(stemmen) {
    const r = C.gerechten.map((g) => ({ id: g.id, punten: 0, eerste: 0, som: 0, n: 0 }));
    const idx = {};
    r.forEach((x, i) => { idx[x.id] = i; });
    Object.keys(stemmen).forEach((wie) => {
      stemmen[wie].forEach((id, pos) => {
        const x = r[idx[id]];
        if (!x) return;
        x.punten += punten(pos);
        if (pos === 0) x.eerste += 1;
        x.som += pos + 1;
        x.n += 1;
      });
    });
    r.forEach((x) => { x.gem = x.n ? Math.round((x.som / x.n) * 10) / 10 : C.gerechten.length; });
    r.sort((a, b) => b.punten - a.punten || b.eerste - a.eerste || a.gem - b.gem || naam(a.id).localeCompare(naam(b.id)));
    return r.map((x) => ({ id: x.id, punten: x.punten, eerste: x.eerste, gem: x.gem }));
  }

  /* ---------- verbinding: Google Sheet of demomodus ---------- */
  function echteApi() {
    const json = (r) => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); };
    return {
      status: () => fetch(C.apiUrl + '?actie=status&t=' + Date.now()).then(json),
      stem: (wie, volgorde, gok, dieet) => fetch(C.apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ actie: 'stem', naam: wie, volgorde: volgorde, gok: gok, dieet: dieet })
      }).then(json)
    };
  }
  function demoApi() {
    const SLEUTEL = 'stemapp-demo2';
    const lees = () => JSON.parse(localStorage.getItem(SLEUTEL) || '{}');
    const bewaar = (s) => localStorage.setItem(SLEUTEL, JSON.stringify(s));
    const vraag = new URLSearchParams(location.search);
    if (vraag.has('reset')) {
      Object.keys(localStorage).filter((k) => k.indexOf('stemapp-') === 0 && k !== 'stemapp-geluid').forEach((k) => localStorage.removeItem(k));
    }
    if (vraag.has('vul')) {
      const s = lees();
      C.gasten.forEach((g) => { if (!s[g]) s[g] = { v: schud(C.gerechten.map((x) => x.id)), gok: kies(C.gerechten).id }; });
      bewaar(s);
    }
    return {
      status: () => {
        const s = lees();
        const gestemd = C.gasten.filter((g) => s[g]);
        const compleet = gestemd.length === C.gasten.length;
        const stemmen = {};
        const gokken = {};
        gestemd.forEach((g) => { stemmen[g] = s[g].v; gokken[g] = s[g].gok; });
        return Promise.resolve({
          ok: true, gestemd: gestemd, aantal: C.gasten.length, compleet: compleet,
          uitslag: compleet ? berekenUitslag(stemmen) : null,
          stemmen: compleet ? stemmen : null,
          gokken: compleet ? gokken : null
        });
      },
      stem: (wie, volgorde, gok, dieet) => {
        const s = lees();
        if (s[wie]) return Promise.resolve({ ok: false, fout: 'al_gestemd' });
        s[wie] = { v: volgorde, gok: gok, dieet: dieet };
        bewaar(s);
        return Promise.resolve({ ok: true });
      }
    };
  }
  function schud(a) {
    const b = a.slice();
    for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = b[i]; b[i] = b[j]; b[j] = t; }
    return b;
  }
  const api = DEMO ? demoApi() : echteApi();

  /* ---------- wat dit toestel onthoudt ---------- */
  const leesIk = () => { try { return JSON.parse(localStorage.getItem('stemapp-ik')); } catch (e) { return null; } };
  const bewaarIk = (ik) => localStorage.setItem('stemapp-ik', JSON.stringify(ik));
  const wisIk = () => localStorage.removeItem('stemapp-ik');
  const conceptSleutel = (wie) => 'stemapp-concept-' + wie;
  const dieetSleutel = (wie) => 'stemapp-dieet-' + wie;

  /* ---------- decor ---------- */
  function bouwDecor() {
    const n = Math.max(10, Math.min(16, Math.floor(document.querySelector('.app').clientWidth / 30)));
    $('#lampjes').innerHTML = new Array(n + 1).join('<i></i>');
    sneeuw(false);
  }
  function sneeuw(confetti) {
    const el = $('#sneeuw');
    el.className = 'sneeuw' + (confetti ? ' confetti' : '');
    let h = '';
    for (let k = 0; k < 14; k++) {
      const kleur = confetti ? ';background:' + KLEUREN[k % KLEUREN.length] : '';
      h += '<i style="left:' + Math.round(Math.random() * 96) + '%;animation-delay:-' + (Math.random() * 9).toFixed(1) + 's;animation-duration:' + (7 + Math.random() * 6).toFixed(1) + 's' + kleur + '"></i>';
    }
    el.innerHTML = h;
  }
  function vuurwerk(duur) {
    if (rustig.matches) return;
    const cv = $('#vuurwerk');
    const ctx = cv.getContext('2d');
    let deeltjes = [];
    let volgende = 0;
    const eind = performance.now() + duur;
    cv.width = window.innerWidth; cv.height = window.innerHeight; cv.hidden = false;
    const knal = () => {
      const x = Math.random() * cv.width;
      const y = 40 + Math.random() * cv.height * 0.5;
      const kleur = kies(KLEUREN);
      for (let i = 0; i < 44; i++) {
        const a = Math.random() * Math.PI * 2;
        const v = 1 + Math.random() * 4;
        deeltjes.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 55 + Math.random() * 35, kleur: kleur });
      }
    };
    const tik = (t) => {
      ctx.clearRect(0, 0, cv.width, cv.height);
      if (t < eind && t > volgende) { knal(); volgende = t + 300 + Math.random() * 400; }
      deeltjes = deeltjes.filter((d) => d.l > 0);
      deeltjes.forEach((d) => {
        d.x += d.vx; d.y += d.vy; d.vy += 0.04; d.vx *= 0.985; d.vy *= 0.985; d.l -= 1;
        ctx.globalAlpha = Math.min(1, d.l / 40);
        ctx.fillStyle = d.kleur;
        ctx.fillRect(d.x, d.y, 3, 3);
      });
      if (t < eind || deeltjes.length) requestAnimationFrame(tik); else cv.hidden = true;
    };
    requestAnimationFrame(tik);
  }

  /* ---------- hulpjes voor schermen en modals ---------- */
  function toon(html) {
    timers.forEach(clearInterval);
    timers = [];
    scherm.innerHTML = (DEMO ? '<p class="demo">DEMO: stemmen blijven enkel op dit toestel</p>' : '') + html;
    window.scrollTo(0, 0);
  }
  function openModal(html) {
    modal.innerHTML = '<div class="kaart" role="dialog" aria-modal="true">' + html + '</div>';
    modal.hidden = false;
    const eerste = $('button', modal);
    if (eerste) eerste.focus();
  }
  function sluitModal() { modal.hidden = true; modal.innerHTML = ''; }
  const kopBlok = (titel, klasse) => SLINGER + '<h1 class="' + (klasse || 'wiebel') + '">' + esc(titel) + '</h1>';

  /* ---------- scherm 1: naam kiezen ---------- */
  function toonStart() {
    sneeuw(false);
    const knoppen = C.gasten.map((g) => {
      const al = status.gestemd.indexOf(g) >= 0;
      return al
        ? '<button class="naamknop" disabled><b>' + esc(g) + '</b><span>stem zit in de kluis</span></button>'
        : '<button class="naamknop" data-naam="' + esc(g) + '">' + esc(g) + '</button>';
    }).join('');
    const klaar = status.uitslag
      ? '<div class="groenkaart blok"><p class="midden"><b>De stemming is gesloten.</b></p><button class="knop klop" id="naar-uitslag">Toon de uitslag</button></div>'
      : '';
    toon('<div class="blok">' + SLINGER +
      '<div class="banier">' + FLES + '<span class="kop">Het groot<br>oudejaarsreferendum</span>' + FLES + '</div>' +
      '<h1 class="wiebel">' + esc(C.titel) + '</h1>' +
      '<p class="midden">Wat eten we? Kies je naam en stem. Wie niet stemt, eet wat de pot schaft.</p>' +
      klaar +
      '<div class="namen">' + knoppen + '</div>' +
      '<p class="aftel" id="aftel"></p>' +
      '<div class="groenkaart slot">' + SLOT.replace('currentColor', '#FFD15C') + '<p class="klein">Eén stem per persoon. Na het indienen ligt je keuze vast. Omkopen kan enkel nog met pralines.</p></div>' +
      '</div>');
    scherm.querySelectorAll('[data-naam]').forEach((b) => b.addEventListener('click', () => toonDieet(b.dataset.naam)));
    const u = $('#naar-uitslag');
    if (u) u.addEventListener('click', () => aftellen(() => toonUitslag()));
    const aftel = () => {
      const nu = new Date();
      const doel = new Date(nu.getFullYear() + 1, 0, 1);
      let s = Math.floor((doel - nu) / 1000);
      const d = Math.floor(s / 86400); s -= d * 86400;
      const h = Math.floor(s / 3600); s -= h * 3600;
      const m = Math.floor(s / 60); s -= m * 60;
      const el = $('#aftel');
      if (el) el.textContent = 'Nog ' + (d ? d + ' d ' : '') + h + ' u ' + m + ' min ' + s + ' s tot ' + doel.getFullYear();
    };
    aftel();
    timers.push(setInterval(aftel, 1000));
  }

  /* ---------- scherm 2: allergieën en dieet ---------- */
  function toonDieet(wie) {
    sneeuw(false);
    toon('<div class="blok">' +
      '<p class="kop">Stap 2 van 3</p>' +
      '<h2>Eerst iets serieus, ' + esc(wie) + '</h2>' +
      '<label class="dieet" for="dieet"><b>Heb je allergieën of andere dieet-restricties?</b>' +
      '<textarea id="dieet" rows="4" maxlength="300" placeholder="Bv. noten, lactose, vegetarisch. Niets? Laat dit leeg."></textarea></label>' +
      '<p class="klein">Enkel de organisator ziet dit antwoord. Het telt niet mee voor de stemming.</p>' +
      '<button class="knop" id="verder">Verder naar de gerechten</button>' +
      '<button class="link" id="terug">Niet ' + esc(wie) + '? Kies een andere naam</button>' +
      '</div>');
    const veld = $('#dieet');
    veld.value = localStorage.getItem(dieetSleutel(wie)) || '';
    $('#verder').addEventListener('click', () => {
      localStorage.setItem(dieetSleutel(wie), veld.value.trim());
      toonRang(wie);
    });
    $('#terug').addEventListener('click', () => laad());
  }

  /* ---------- scherm 3: rangschikken ---------- */
  function toonRang(wie) {
    let volgorde = null;
    try { volgorde = JSON.parse(localStorage.getItem(conceptSleutel(wie))); } catch (e) { volgorde = null; }
    const alle = C.gerechten.map((g) => g.id);
    const geldig = volgorde && volgorde.length === alle.length && alle.every((id) => volgorde.indexOf(id) >= 0);
    if (!geldig) {
      volgorde = schud(alle);
      // Nooit met vis bovenaan starten: dan komt de pop-up enkel door een eigen keuze.
      if (GERECHT[volgorde[0]].cat === 'Vis') {
        const k = volgorde.findIndex((id) => GERECHT[id].cat !== 'Vis');
        const t = volgorde[0]; volgorde[0] = volgorde[k]; volgorde[k] = t;
      }
    }
    const rijen = volgorde.map((id) =>
      '<li class="rij" data-id="' + id + '">' +
      '<button class="nr" aria-label="Kies een plaats voor ' + esc(naam(id)) + '"></button>' +
      '<div class="tekst"><span class="naam">' + esc(naam(id)) + '</span><span class="sub"></span></div>' +
      '<div class="pijlen"><button class="op" aria-label="Omhoog">' + OP + '</button><button class="neer" aria-label="Omlaag">' + NEER + '</button></div>' +
      '<button class="greep" aria-label="Verslepen">' + GREEP + '</button>' +
      '</li>').join('');
    toon('<div class="blok">' +
      '<p class="kop">Stap 3 van 3</p>' +
      '<h2>' + esc(kies(['Dag %, zet alles op volgorde', 'Aan jou, %: wat lust je het liefst?', '%, de keuken rekent op jou'])).replace('%', esc(wie)) + '</h2>' +
      '<p class="klein">Nummer 1 krijgt ' + PUNTEN[0] + ' punten, nummer ' + PUNTEN.length + ' nog ' + PUNTEN[PUNTEN.length - 1] + '. De rest krijgt applaus. Sleep aan de bolletjes, gebruik de pijltjes of tik op het nummer.</p>' +
      '<ol class="lijst" id="lijst">' + rijen + '</ol>' +
      '</div>' +
      '<div class="voet"><p class="klein midden" id="voetlijn"></p><button class="knop klop" id="indienen">Definitief indienen</button>' +
      '<button class="link" id="terug">Niet ' + esc(wie) + '? Kies een andere naam</button></div>');

    const lijst = $('#lijst');
    const gokSleutel = 'stemapp-gok-' + wie;
    let gok = localStorage.getItem(gokSleutel) || '';
    const huidige = () => Array.prototype.map.call(lijst.children, (li) => li.dataset.id);
    let vorigeTop = volgorde[0];

    function herlabel() {
      Array.prototype.forEach.call(lijst.children, (li, i) => {
        $('.nr', li).textContent = i + 1;
        $('.sub', li).textContent = GERECHT[li.dataset.id].cat + ' · ' + puntTekst(punten(i));
        li.classList.toggle('top5', i < PUNTEN.length);
        li.classList.toggle('grens', i === PUNTEN.length);
      });
      $('#voetlijn').textContent = 'Jouw nummer 1: ' + naam(lijst.children[0].dataset.id);
    }
    function zetVolgorde(ids) {
      ids.forEach((id) => lijst.appendChild($('[data-id="' + id + '"]', lijst)));
      herlabel();
    }
    const comboActief = (c, ids) => {
      const n = ids.slice(0, PUNTEN.length).filter((id) => (c.cat ? GERECHT[id].cat === c.cat : c.ids.indexOf(id) >= 0)).length;
      return n >= c.min;
    };
    const actieveCombos = (ids) => G.combos.filter((c) => comboActief(c, ids)).map((c) => c.sleutel);
    const getoondSleutel = 'stemapp-getoond-' + wie;
    let getoond = [];
    try { getoond = JSON.parse(localStorage.getItem(getoondSleutel)) || []; } catch (e) { getoond = []; }
    const onthoud = (sleutel) => { getoond.push(sleutel); localStorage.setItem(getoondSleutel, JSON.stringify(getoond)); };
    let actief = actieveCombos(volgorde);

    // Een pop-up komt enkel na een eigen verplaatsing, en elke pop-up maar één keer.
    function naWijziging(voor) {
      const nu = huidige();
      localStorage.setItem(conceptSleutel(wie), JSON.stringify(nu));
      const rij = [];
      if (nu[0] !== vorigeTop) {
        vorigeTop = nu[0];
        const sleutel = 'top-' + nu[0];
        if (G.eerste[nu[0]] && getoond.indexOf(sleutel) < 0) { onthoud(sleutel); rij.push({ soort: 'top', id: nu[0], voor: voor }); }
      }
      const nuActief = actieveCombos(nu);
      const nieuw = G.combos.filter((c) => nuActief.indexOf(c.sleutel) >= 0 && actief.indexOf(c.sleutel) < 0 && getoond.indexOf(c.sleutel) < 0)[0];
      actief = nuActief;
      if (nieuw) { onthoud(nieuw.sleutel); rij.push({ soort: 'combo', combo: nieuw }); }
      toonGrappen(rij);
    }
    function toonGrappen(rij) {
      const g = rij.shift();
      if (!g) return;
      const knop = '<button class="knop" id="grap-ja">' + esc(kies(G.knoppen)) + '</button>';
      if (g.soort === 'top') {
        const vis = GERECHT[g.id].cat === 'Vis';
        if (vis) geluid.wah(); else geluid.boing();
        openModal((vis ? VIS + '<h2 class="visroep wiebel">' + esc(G.visKop) + '</h2>' : '<h2 class="wiebel">' + esc(naam(g.id)) + ' op 1!</h2>') +
          '<p class="midden">' + esc(G.eerste[g.id]) + '</p>' + knop +
          '<button class="knop stil" id="grap-nee">Oei, foutje</button>');
        $('#grap-nee').addEventListener('click', () => {
          sluitModal();
          zetVolgorde(g.voor);
          vorigeTop = g.voor[0];
          actief = actieveCombos(g.voor);
          localStorage.setItem(conceptSleutel(wie), JSON.stringify(g.voor));
        });
      } else {
        geluid.boing();
        openModal('<h2 class="wiebel">' + esc(g.combo.kop) + '</h2><p class="midden">' + esc(g.combo.tekst) + '</p>' + knop);
      }
      $('#grap-ja').addEventListener('click', () => { sluitModal(); toonGrappen(rij); });
    }
    function verplaats(li, naarIndex) {
      const voor = huidige();
      const rest = Array.prototype.filter.call(lijst.children, (x) => x !== li);
      lijst.insertBefore(li, rest[naarIndex] || null);
      herlabel();
      li.classList.remove('flits');
      void li.offsetWidth;
      li.classList.add('flits');
      geluid.tik();
      naWijziging(voor);
    }

    lijst.addEventListener('click', (e) => {
      const knop = e.target.closest('button');
      if (!knop) return;
      const li = knop.closest('.rij');
      const i = Array.prototype.indexOf.call(lijst.children, li);
      if (knop.classList.contains('op') && i > 0) verplaats(li, i - 1);
      else if (knop.classList.contains('neer') && i < lijst.children.length - 1) verplaats(li, i + 1);
      else if (knop.classList.contains('nr')) {
        let h = '<h2>Naar welke plaats?</h2><p class="midden klein">' + esc(naam(li.dataset.id)) + '</p><div class="plaatsen">';
        for (let p = 0; p < lijst.children.length; p++) h += '<button data-p="' + p + '"' + (p < PUNTEN.length ? ' class="punt"' : '') + '>' + (p + 1) + '</button>';
        h += '</div><button class="knop stil" data-p="-1">Laat maar</button>';
        openModal(h);
        modal.querySelectorAll('[data-p]').forEach((b) => b.addEventListener('click', () => {
          const p = Number(b.dataset.p);
          sluitModal();
          if (p >= 0 && p !== i) { verplaats(li, p); li.scrollIntoView({ block: 'center', behavior: rustig.matches ? 'auto' : 'smooth' }); }
        }));
      }
    });

    /* slepen: de buren verhuizen, het gesleepte gerecht zelf blijft in de DOM staan */
    let sleep = null;
    function herschik() {
      const li = sleep.li;
      for (let n = 0; n < 40; n++) {
        const vorig = li.previousElementSibling;
        const volg = li.nextElementSibling;
        if (vorig) { const r = vorig.getBoundingClientRect(); if (sleep.y < r.top + r.height / 2) { lijst.insertBefore(vorig, li.nextSibling); continue; } }
        if (volg) { const r = volg.getBoundingClientRect(); if (sleep.y > r.top + r.height / 2) { lijst.insertBefore(volg, li); continue; } }
        break;
      }
      herlabel();
    }
    function lus() {
      if (!sleep) return;
      const h = window.innerHeight;
      if (sleep.y < 100) { window.scrollBy(0, -10); herschik(); }
      else if (sleep.y > h - 170) { window.scrollBy(0, 10); herschik(); }
      requestAnimationFrame(lus);
    }
    lijst.addEventListener('pointerdown', (e) => {
      const greep = e.target.closest('.greep');
      if (!greep || sleep) return;
      e.preventDefault();
      const li = greep.closest('.rij');
      sleep = { li: li, y: e.clientY, voor: huidige(), id: e.pointerId };
      try { greep.setPointerCapture(e.pointerId); } catch (err) { /* niet erg */ }
      li.classList.add('sleept');
      document.body.classList.add('bezig-slepen');
      requestAnimationFrame(lus);
    });
    const beweeg = (e) => { if (sleep && e.pointerId === sleep.id) { sleep.y = e.clientY; herschik(); } };
    const los = (e) => {
      if (!sleep || e.pointerId !== sleep.id) return;
      const voor = sleep.voor;
      sleep.li.classList.remove('sleept');
      document.body.classList.remove('bezig-slepen');
      sleep = null;
      herlabel();
      naWijziging(voor);
    };
    window.addEventListener('pointermove', beweeg);
    window.addEventListener('pointerup', los);
    window.addEventListener('pointercancel', los);

    $('#terug').addEventListener('click', () => laad());
    $('#indienen').addEventListener('click', () => {
      const v = huidige();
      const dieet = localStorage.getItem(dieetSleutel(wie)) || '';
      const top = v.slice(0, PUNTEN.length).map((id, i) => '<div class="toprij"><span class="pt">' + punten(i) + ' pt</span><span>' + esc(naam(id)) + '</span></div>').join('');
      const cats = C.gerechten.map((g) => g.cat).filter((c, i, a) => a.indexOf(c) === i);
      const opties = '<option value="">Kies een gerecht…</option>' + cats.map((cat) =>
        '<optgroup label="' + esc(cat) + '">' + C.gerechten.filter((g) => g.cat === cat).map((g) =>
          '<option value="' + g.id + '"' + (g.id === gok ? ' selected' : '') + '>' + esc(g.naam) + '</option>').join('') + '</optgroup>').join('');
      openModal('<h2>Zeker van je stuk, ' + esc(wie) + '?</h2>' + top +
        '<label class="gok" for="gok"><b>Glazen bol: welk gerecht wint er volgens jou?</b><select id="gok">' + opties + '</select></label>' +
        '<p class="klein"><b>Allergieën of dieet:</b> ' + esc(dieet || 'niets opgegeven') + ' <button class="link" id="dieet-wijzig" style="padding:4px">Wijzig</button></p>' +
        '<p class="midden klein">Daarna zit je stem in de kluis. Wijzigen kan niet meer.</p>' +
        '<button class="knop" id="ja"' + (gok ? '' : ' disabled') + '>Ja, indienen</button><button class="knop stil" id="nee">Nog even sleutelen</button>');
      $('#gok').addEventListener('change', (e) => { gok = e.target.value; localStorage.setItem(gokSleutel, gok); $('#ja').disabled = !gok; });
      $('#nee').addEventListener('click', sluitModal);
      $('#dieet-wijzig').addEventListener('click', () => { sluitModal(); toonDieet(wie); });
      $('#ja').addEventListener('click', () => {
        const ja = $('#ja');
        ja.disabled = true;
        ja.textContent = 'De notaris telt na…';
        api.stem(wie, v, gok, dieet).then((antw) => {
          sluitModal();
          if (antw.ok) {
            geluid.plop();
            bewaarIk({ naam: wie, volgorde: v, gok: gok });
            [conceptSleutel(wie), dieetSleutel(wie), gokSleutel, getoondSleutel].forEach((k) => localStorage.removeItem(k));
            laad();
          } else if (antw.fout === 'al_gestemd') {
            melding('Hola!', 'Onder de naam ' + wie + ' is al gestemd. Vals spelen mag niet.', laad);
          } else {
            melding('Dat ging mis', 'De stem werd geweigerd (' + (antw.fout || 'onbekende fout') + '). Laat het weten aan de gastheer.');
          }
        }).catch(() => {
          sluitModal();
          melding('Geen verbinding', 'Je stem is nog niet verstuurd. Je volgorde staat er nog. Probeer het opnieuw.');
        });
      });
    });
    herlabel();
  }

  function melding(titel, tekst, daarna) {
    openModal('<h2>' + esc(titel) + '</h2><p class="midden">' + esc(tekst) + '</p><button class="knop" id="ok">Oké</button>');
    $('#ok').addEventListener('click', () => { sluitModal(); if (daarna) daarna(); });
  }

  /* ---------- scherm 4: ingediend ---------- */
  function toonBedankt() {
    const ik = leesIk();
    sneeuw(true);
    const top = ik.volgorde.slice(0, PUNTEN.length).map((id, i) => '<div class="toprij"><span class="pt">' + punten(i) + ' pt</span><span>' + esc(naam(id)) + '</span></div>').join('');
    toon('<div class="blok">' + SLINGER +
      '<div class="kluis dobber" style="color:#3A0508">' + SLOT + '</div>' +
      '<h1 class="wiebel">Bedankt, ' + esc(ik.naam) + '!</h1>' +
      '<p class="midden">Je stem zit in de kluis. Wijzigen kan niet meer, zagen ook niet.</p>' +
      '<div class="kaart blok" style="gap:8px"><span class="sier" style="font-size:24px">Jouw top ' + PUNTEN.length + '</span>' + top +
      (ik.gok ? '<p class="klein">Jouw voorspelling voor de winnaar: <b>' + esc(naam(ik.gok)) + '</b></p>' : '') + '</div>' +
      '<div class="groenkaart blok" style="gap:10px" id="voortgang"></div>' +
      '<button class="link" id="ander">Stemt er nog iemand op dit toestel?</button>' +
      '</div>');
    $('#ander').addEventListener('click', () => { api.status().then((st) => { status = st; toonStart(); }).catch(() => toonStart()); });
    const teken = () => {
      const el = $('#voortgang');
      if (!el) return;
      const n = status.gestemd.length;
      if (status.uitslag) {
        el.innerHTML = '<b class="midden">' + (status.compleet ? 'Iedereen heeft gestemd!' : 'De uitslag is vrijgegeven!') + '</b><button class="knop klop" id="onthul">Tromgeroffel… toon de uitslag</button>';
        $('#onthul').addEventListener('click', () => aftellen(() => toonUitslag()));
        return;
      }
      const wacht = C.gasten.filter((g) => status.gestemd.indexOf(g) < 0);
      el.innerHTML = '<b>' + n + ' van de ' + status.aantal + ' gasten ' + (n === 1 ? 'heeft' : 'hebben') + ' gestemd</b>' +
        '<div class="balk"><div class="groei" style="width:' + Math.round((100 * n) / status.aantal) + '%"></div></div>' +
        '<span class="klein">De uitslag verschijnt zodra iedereen gestemd heeft. Nog te gaan: ' + esc(wacht.join(', ')) + '. Ga ze gerust opjagen.</span>';
    };
    teken();
    timers.push(setInterval(() => {
      if (status.uitslag) return;
      api.status().then((st) => { const anders = JSON.stringify(st) !== JSON.stringify(status); status = st; if (anders) teken(); }).catch(() => {});
    }, 15000));
  }

  /* ---------- scherm 5: uitslag ---------- */
  function aftellen(daarna) {
    if (rustig.matches) { daarna(); return; }
    let n = 3;
    geluid.roffel(2.4);
    const stap = () => {
      if (n === 0) { sluitModal(); daarna(); return; }
      modal.innerHTML = '<div class="aftelscherm"><span class="kop">Tromgeroffel…</span><span class="aftelgetal">' + n + '</span></div>';
      modal.hidden = false;
      n -= 1;
      setTimeout(stap, 800);
    };
    stap();
  }
  function toonUitslag() {
    const u = status.uitslag;
    sneeuw(true);
    const W = C.aantalWinnaars;
    const max = Math.max(1, u[0].punten);
    const winnaars = u.slice(0, W).map((x, i) =>
      '<div class="kaart winnaar">' + FLES + '<div class="in">' + KROON +
      '<span class="kop">Winnaar ' + (i + 1) + ' met ' + puntTekst(x.punten) + '</span>' +
      '<span class="sier">' + esc(naam(x.id)) + '</span>' +
      '<span class="klein">' + x.eerste + ' keer op plaats 1</span></div>' + FLES + '</div>').join('');
    const net = u.slice(W, W + 5).filter((x) => x.punten > 0).map((x, i) =>
      '<div class="stand"><div class="lijn"><b>' + (W + i + 1) + '</b><span>' + esc(naam(x.id)) + '</span><b>' + x.punten + ' pt</b></div>' +
      '<div class="spoor"><div class="groei" style="width:' + Math.round((100 * x.punten) / max) + '%"></div></div></div>').join('');
    const lantaarn = u.slice().sort((a, b) => b.gem - a.gem || a.punten - b.punten)[0];
    const ik = leesIk();
    let eigen = '';
    if (ik) {
      const plek = u.findIndex((x) => x.id === ik.volgorde[0]) + 1;
      eigen = '<p class="midden klein">' + esc(ik.naam) + ', jouw nummer 1 (' + esc(naam(ik.volgorde[0])) + ') eindigde op plaats ' + plek + '. ' +
        (plek <= W ? 'Goede smaak, of goed gelobbyd.' : 'Democratie doet soms pijn.') + '</p>';
    }
    let extra = '';
    const S = status.stemmen;
    const K = status.gokken || {};
    if (S) {
      const wie = C.gasten.filter((g) => S[g]);
      const plek = (id) => u.findIndex((x) => x.id === id) + 1;
      // de glazen bol: wie voorspelde een winnaar?
      const bol = wie.filter((g) => K[g]).map((g) => {
        const p = plek(K[g]);
        return '<div class="feit"><b>' + esc(g) + '</b><span>' + esc(naam(K[g])) + '</span><em' + (p <= W ? ' class="raak">Raak!' : '>plaats ' + p) + '</em></div>';
      }).join('');
      const zieners = wie.filter((g) => K[g] && plek(K[g]) <= W);
      if (bol) {
        extra += '<div class="kaart blok" style="gap:8px"><span class="kop">De glazen bol</span>' + bol + '<p class="klein">' +
          (zieners.length ? 'Eeuwige roem voor ' + esc(lijstTekst(zieners)) + '.' : 'Niemand zag het aankomen. De glazen bol had ook al gedronken.') + '</p></div>';
      }
      // de schandpaal: vis op 1, en wie de winnaar het laagst zette
      const vissers = wie.filter((g) => GERECHT[S[g][0]] && GERECHT[S[g][0]].cat === 'Vis');
      const dwars = wie.map((g) => ({ g: g, p: S[g].indexOf(u[0].id) + 1 })).sort((a, b) => b.p - a.p)[0];
      extra += '<div class="groenkaart blok" style="gap:8px"><p class="kop" style="color:#FFD15C">Schandpaal</p>' +
        (vissers.length
          ? vissers.map((g) => '<p class="klein"><b>' + esc(g) + '</b> zette vis op 1: ' + esc(naam(S[g][0])) + '. ' + esc(G.visKop) + '</p>').join('')
          : '<p class="klein">Niemand zette vis op 1. Beschaafd volk.</p>') +
        (dwars && dwars.p > PUNTEN.length ? '<p class="klein"><b>Dwarsligger:</b> ' + esc(dwars.g) + ' zette de winnaar pas op plaats ' + dwars.p + '.</p>' : '') +
        '</div>';
      // smaakmaatjes: hoe gelijk zijn twee volledige volgordes (Spearman, omgerekend naar 0-100%)
      const gelijk = (a, b) => {
        const n = S[a].length;
        let d2 = 0;
        S[a].forEach((id, i) => { const j = S[b].indexOf(id); d2 += (i - j) * (i - j); });
        return Math.round((2 - (6 * d2) / (n * (n * n - 1))) * 50);
      };
      const paren = [];
      wie.forEach((a, i) => wie.slice(i + 1).forEach((b) => paren.push({ a: a, b: b, m: gelijk(a, b) })));
      if (paren.length) {
        paren.sort((x, y) => y.m - x.m);
        let h = '';
        if (ik && S[ik.naam]) {
          const mijn = paren.filter((p) => p.a === ik.naam || p.b === ik.naam);
          const ander = (p) => (p.a === ik.naam ? p.b : p.a);
          h += '<p><b>' + esc(ik.naam) + ', jouw smaakmaatje is ' + esc(ander(mijn[0])) + '</b> (' + mijn[0].m + '% gelijk).</p>';
          if (mijn.length > 1) h += '<p class="klein">Jouw tegenpool: ' + esc(ander(mijn[mijn.length - 1])) + ' (' + mijn[mijn.length - 1].m + '%). Ga niet samen op restaurant.</p>';
        }
        const best = paren[0];
        const slechtst = paren[paren.length - 1];
        h += '<p class="klein">Smaakmaatjes van de avond: ' + esc(best.a) + ' en ' + esc(best.b) + ' (' + best.m + '%).' +
          (paren.length > 1 ? ' Water en vuur: ' + esc(slechtst.a) + ' en ' + esc(slechtst.b) + ' (' + slechtst.m + '%).' : '') + '</p>';
        extra += '<div class="kaart blok" style="gap:8px"><span class="kop">Smaakmaatjes</span>' + h + '</div>';
      }
    }
    toon('<div class="blok">' +
      '<h1 class="wiebel">Het volk heeft gesproken</h1>' +
      '<p class="midden kop">' + esc(C.titel) + '</p>' +
      winnaars +
      (net ? '<div class="kaart blok" style="gap:10px"><span class="kop">Net niet, maar wel lekker</span>' + net + '</div>' : '') +
      extra +
      '<div class="groenkaart" style="border-style:dashed"><p class="kop" style="color:#FFD15C">Rode lantaarn</p><p class="klein">' + esc(naam(lantaarn.id)) + ': gemiddeld op plaats ' + String(lantaarn.gem).replace('.', ',') + ' van ' + C.gerechten.length + '. Kop op.</p></div>' +
      eigen +
      '<p class="midden klein">Telling: ' + PUNTEN.join(', ') + ' punten voor plaats 1 tot ' + PUNTEN.length + '. Bij gelijke stand wint wie het vaakst op 1 stond.</p>' +
      '</div>');
    vuurwerk(9000);
    geluid.tada();
  }

  /* ---------- opstart ---------- */
  function laad() {
    sluitModal();
    toon('<p class="laden">' + kies(['De lichtjes worden opgehangen…', 'De kalkoen wordt gewogen…', 'De stembus wordt afgestoft…']) + '</p>');
    api.status().then((st) => {
      status = st;
      const ik = leesIk();
      if (ik && st.gestemd.indexOf(ik.naam) < 0) wisIk(); // de Sheet is leeggemaakt
      if (leesIk()) toonBedankt(); else toonStart();
    }).catch(() => {
      toon('<div class="blok">' + kopBlok('Oei, geen verbinding') + '<p class="midden">De stembus is even onbereikbaar.</p><button class="knop" id="opnieuw">Probeer opnieuw</button></div>');
      $('#opnieuw').addEventListener('click', laad);
    });
  }

  const geluidknop = $('#geluidknop');
  const tekenGeluid = () => { geluidknop.innerHTML = geluid.isAan() ? LUID : STIL; geluidknop.setAttribute('aria-pressed', String(geluid.isAan())); };
  geluidknop.addEventListener('click', () => { geluid.wissel(); tekenGeluid(); });
  tekenGeluid();
  document.addEventListener('pointerdown', () => { geluid.wek(); }, { passive: true });

  document.title = C.titel;
  bouwDecor();
  laad();
})();
