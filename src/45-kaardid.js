/* ---------- Teema 2: projektsioon, kaardivõrk ja märgid ---------- */
const DEG = Math.PI / 180, PJ = MD.lon2x;
function nePoly(f) { const f2 = f * f, f4 = f2 * f2; return [0.8707 - 0.131979 * f2 + f4 * (-0.013791 + f4 * (0.003971 * f2 - 0.001529 * f4)), 1.007226 + f2 * (0.015085 + f4 * (-0.044475 + 0.028874 * f2 - 0.005916 * f4))]; }
function mapLon(lon) { let l = lon - PJ.center; while (l < -180) l += 360; while (l > 180) l -= 360; return l; }
function projL(lp, lat) { const f = lat * DEG, [a, b] = nePoly(f); return [PJ.tx + PJ.k * lp * DEG * a, PJ.ty - PJ.k * f * b]; }
function proj(lon, lat) { return projL(mapLon(lon), lat); }
function unproj(X, Y) {
  const x = (X - PJ.tx) / PJ.k, y = (PJ.ty - Y) / PJ.k; let f = y;
  for (let i = 0; i < 30; i++) { const f2 = f * f, f4 = f2 * f2; const d = (f * (1.007226 + f2 * (0.015085 + f4 * (-0.044475 + 0.028874 * f2 - 0.005916 * f4))) - y) / (1.007226 + f2 * (0.015085 * 3 + f4 * (-0.044475 * 7 + 0.028874 * 9 * f2 - 0.005916 * 11 * f4))); f -= d; if (Math.abs(d) < 1e-10) break; }
  if (Math.abs(f) > Math.PI / 2 + 1e-6) return null;
  const lp = x / nePoly(f)[0] / DEG; if (Math.abs(lp) > 180.001) return null;
  let lon = lp + PJ.center; if (lon > 180) lon -= 360; if (lon < -180) lon += 360;
  return [lon, clamp(f / DEG, -90, 90)];
}
const kmBetween = (la1, lo1, la2, lo2) => { const a = Math.sin((la2 - la1) * DEG / 2) ** 2 + Math.cos(la1 * DEG) * Math.cos(la2 * DEG) * Math.sin((lo2 - lo1) * DEG / 2) ** 2; return 6371 * 2 * Math.asin(Math.min(1, Math.sqrt(a))); };
const kmTxt = km => (km < 10 ? 'alla 10' : Math.round(km / 10) * 10).toLocaleString('et-EE') + ' km';
const range = (a, b, s) => { const r = []; for (let v = a; v < b; v += s) r.push(v); r.push(b); return r; };
const lineD = pts => 'M' + pts.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join('L');
/* koordinaatide tekst */
function dms(v, sec = true) { const a = Math.abs(v); let d = Math.floor(a), m = Math.floor((a - d) * 60), s = Math.round(((a - d) * 60 - m) * 60); if (!sec && s >= 30) m++; if (s === 60) { s = 0; m++; } if (m === 60) { m = 0; d++; } const p = n => String(n).padStart(2, '0'); return sec ? `${d}° ${p(m)}′ ${p(s)}″` : `${d}° ${p(m)}′`; }
function latTxt(v, mode = 'deg') {
  if (mode === 'dms' || mode === 'dm') return dms(v, mode === 'dms') + (Math.abs(v) < 1e-9 ? '' : v > 0 ? ' pl' : ' ll');
  const r = mode === '5' ? Math.round(v / 5) * 5 : Math.round(v); return r === 0 ? '0°' : `${Math.abs(r)}° ${r > 0 ? 'pl' : 'll'}`;
}
function lonTxt(v, mode = 'deg') {
  if (mode === 'dms' || mode === 'dm') return dms(v, mode === 'dms') + (Math.abs(v) < 1e-9 || Math.abs(v) === 180 ? '' : v > 0 ? ' ip' : ' lp');
  const r = mode === '5' ? Math.round(v / 5) * 5 : Math.round(v); return r === 0 ? '0°' : Math.abs(r) === 180 ? '180°' : `${Math.abs(r)}° ${r > 0 ? 'ip' : 'lp'}`;
}
const coordTxt = (lat, lon, mode) => latTxt(lat, mode) + ', ' + lonTxt(lon, mode);
const hemiTxt = (lat, lon) => `${lat >= 0 ? 'põhja' : 'lõuna'}- ja ${lon >= 0 ? 'ida' : 'lääne'}poolkeral`;
/* ülekiht kaardil */
function kLayer() { let g = $('#gK'); if (!g) { $('#map').insertAdjacentHTML('beforeend', '<g id="gK"></g>'); g = $('#gK'); } return g; }
function kClear() { const g = $('#gK'); if (g) g.innerHTML = ''; MS.onMove = null; }
function kScale() { const w = $('#map').getBoundingClientRect().width || MD.w; return (clamp(MD.w / w * 0.72, 1, 2.3) * MS.vb.w / MD.w).toFixed(3); }
function gratSVG(step, labels = true) {
  let s = '<g class="kgrid">';
  for (const lat of range(-90 + step, 90 - step, step)) s += `<path class="${lat === 0 ? 'eq' : ''}" d="${lineD(range(-180, 180, 4).map(lp => projL(lp, lat)))}"/>`;
  for (let lon = -180 + step; lon <= 180; lon += step) s += `<path class="${lon === 0 ? 'pm' : ''}" d="${lineD(range(-90, 90, 3).map(la => projL(mapLon(lon), la)))}"/>`;
  if (labels) {
    for (let lon = -150; lon <= 180; lon += 30) { const [x, y] = projL(mapLon(lon), 79); s += `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle">${lonTxt(lon)}</text>`; }
    for (const lat of range(-60, 60, 30)) { const [x, y] = projL(-177, lat); s += `<text x="${(x + 2).toFixed(1)}" y="${(y - 3).toFixed(1)}">${latTxt(lat)}</text>`; }
  }
  return s + '</g>';
}
function bandD(lp1, lp2, la1, la2) { const p = [...range(la1, la2, 2).map(a => projL(lp1, a)), ...range(lp1, lp2, 2).map(l => projL(l, la2)), ...range(la1, la2, 2).reverse().map(a => projL(lp2, a)), ...range(lp1, lp2, 2).reverse().map(l => projL(l, la1))]; return lineD(p) + 'Z'; }
function hemiSVG(h) {
  const e = mapLon(0), w = mapLon(180);
  const d = h === 'N' ? bandD(-180, 180, 0, 90) : h === 'S' ? bandD(-180, 180, -90, 0) : h === 'E' ? bandD(e, w, -90, 90) : bandD(-180, e, -90, 90) + bandD(w, 180, -90, 90);
  return `<path class="khemi" d="${d}"/>`;
}
const GC = 8, GR = 4, COLS = 'ABCDEFGH';
const cellAt = (x, y) => COLS[clamp(Math.floor(x / (MD.w / GC)), 0, GC - 1)] + (clamp(Math.floor(y / (MD.h / GR)), 0, GR - 1) + 1);
function gridSVG() {
  const cw = MD.w / GC, ch = MD.h / GR; let s = '<g class="kcellg">';
  for (let i = 1; i < GC; i++) s += `<path d="M${(i * cw).toFixed(1)},0V${MD.h}"/>`;
  for (let j = 1; j < GR; j++) s += `<path d="M0,${(j * ch).toFixed(1)}H${MD.w}"/>`;
  for (let i = 0; i < GC; i++) s += `<text x="${(i * cw + cw / 2).toFixed(1)}" y="14" text-anchor="middle">${COLS[i]}</text>`;
  for (let j = 0; j < GR; j++) s += `<text x="8" y="${(j * ch + ch / 2).toFixed(1)}">${j + 1}</text>`;
  return s + '</g>';
}
function markSVG(lon, lat, label = '', cls = '') { const [x, y] = proj(lon, lat); return `<g class="kmark ${cls}" transform="translate(${x.toFixed(1)},${y.toFixed(1)}) scale(${kScale()})"><circle class="ring" r="7"/><circle class="dot" r="3.6"/>${label ? `<text x="9" y="4">${esc(label)}</text>` : ''}</g>`; }
function kBase() { resetMapState('ct'); MS.neutral = true; MS.labels = false; MS.lines = false; MS.explore = false; paint(); kLayer().innerHTML = ''; MS.onMove = null; }
function kSetup(m = {}) {
  let s = '';
  if (m.hemi) s += hemiSVG(m.hemi);
  if (m.step) s += gratSVG(m.step, m.labels !== false);
  if (m.grid) s += gridSVG();
  for (const p of m.marks || []) s += markSVG(p.lon, p.lat, p.label, p.cls);
  kLayer().innerHTML = s;
}

/* ---------- Teema 2: Avasta ---------- */
let KSEC = store.get('ksec', 'koord'), KSTEP = 15, KHEMI = null, KGRID = false, KPT = null;
function kExplore() {
  setTools({}); kBase();
  hint('Liiguta hiirt üle kaardi või puuduta kaarti – näed selle koha koordinaate. Suurendamiseks kasuta nuppe + ja −.');
  MS.onMove = ([x, y]) => kReadout(unproj(x, y), null);
  MS.onPick = () => { const ll = unproj(...MS.lastPt); if (!ll) return; KPT = { lat: ll[1], lon: ll[0] }; kDraw(); kReadout(ll, null); };
  kDraw(); kPanel();
}
function kDraw() { kSetup({ hemi: KHEMI, step: KSTEP, grid: KGRID, marks: KPT ? [{ lon: KPT.lon, lat: KPT.lat, label: KPT.name || '' }] : [] }); }
function kReadout(ll, name) {
  const c = $('#kcoord'), h = $('#khemi'); if (!c) return;
  if (!ll) { c.textContent = '—'; h.textContent = 'Kaardi servast väljas'; return; }
  const [lon, lat] = ll; c.textContent = coordTxt(lat, lon, name ? 'dms' : 'dm');
  h.textContent = (name ? name + ' · ' : '') + (Math.abs(lat) < 0.05 ? 'ekvaatoril' : hemiTxt(lat, lon).replace('poolkeral', 'poolkeral'));
}
function kSegBtns(id, opts, cur) { return `<div class="seg" id="${id}">${opts.map(([v, t]) => `<button data-v="${v}" aria-pressed="${String(v) === String(cur)}">${t}</button>`).join('')}</div>`; }
function kPanel() {
  const p = panel();
  const secs = [['koord', 'Koordinaadid'], ['gps', 'GPS ja aadress'], ['digi', 'Digikaardid']];
  let body = '';
  if (KSEC === 'koord') body = `
    <div class="kread"><div class="eyebrow">Koordinaadid</div><div class="kcoord" id="kcoord">—</div><div class="muted" id="khemi">Liiguta hiirt üle kaardi või puuduta seda</div></div>
    <div class="row"><span class="muted">Kaardivõrk:</span>${kSegBtns('kStep', [[15, '15°'], [30, '30°']], KSTEP)}</div>
    <div class="row"><span class="muted">Näita poolkera:</span>${kSegBtns('kHemi', [['N', 'Põhja'], ['S', 'Lõuna'], ['E', 'Ida'], ['W', 'Lääne'], ['', 'Ei']], KHEMI || '')}</div>
    <div><h3>Kohad kaardil</h3><div class="chips" style="margin-top:8px">${PLACES.slice(0, 7).map(pl => `<button class="chip" data-pl="${pl.id}">${esc(pl.name)}</button>`).join('')}</div></div>
    <dl class="defs">
      <dt>Geograafilised koordinaadid</dt><dd>Arvude paar, millega määratakse punkti asukoht maakera pinnal: geograafiline laius ja pikkus. Igal punktil on ainukordsed koordinaadid.</dd>
      <dt>Geograafiline laius</dt><dd>Nurkkaugus ekvaatorist. Ekvaatoril 0°, poolustel 90°. Põhjalaius (pl või N), lõunalaius (ll või S).</dd>
      <dt>Paralleelid ehk rööbikud</dt><dd>Sama laiusega punkte ühendavad ringjooned, paralleelsed ekvaatori ja üksteisega.</dd>
      <dt>Ekvaator</dt><dd>Maakera poolitav kujuteldav joon, mõlemast poolusest võrdsel kaugusel. <span class="sw lat"></span> punane joon kaardil.</dd>
      <dt>Poolused</dt><dd>Punktid, kus maakera pöörlemistelg ristub maapinnaga.</dd>
      <dt>Geograafiline pikkus</dt><dd>Nurkkaugus nullmeridiaanist: idapikkus (ip või E) ja läänepikkus (lp või W), kumbki 0–180°.</dd>
      <dt>Meridiaanid ehk keskpäevajooned</dt><dd>Pooluseid ühendavad jooned, risti paralleelidega. Kogu joone ulatuses saabub keskpäev samal hetkel.</dd>
      <dt>Nullmeridiaan ehk algmeridiaan</dt><dd>Kokkuleppeline joon läbi Londonis oleva Greenwichi tähetorni, pikkus 0°. <span class="sw lon"></span> sinine joon kaardil.</dd>
      <dt>Kaardivõrk</dt><dd>Paralleelide ja meridiaanide võrgustik kaardil, tavaliselt iga 5°, 10° või 15° järel.</dd>
      <dt>Kraad, minut, sekund</dt><dd>1° = 60′, 1′ = 60″.</dd>
    </dl>`;
  if (KSEC === 'gps') body = `
    <div><h3>Üleilmne asukoha määramise süsteem (GPS)</h3><ul class="facts" style="margin-top:8px">
      <li>GPS (ingl k <i>Global Positioning System</i>) toetub navigatsioonisatelliitide signaalidele.</li>
      <li>GPS-i vastuvõtja võtab ümber Maa tiirlevatelt satelliitidelt raadiosignaale ja arvutab nende põhjal oma geograafilised koordinaadid.</li>
      <li>Asukoha määramiseks peab taevas olema vähemalt <b>neli</b> satelliiti. Kokku tiirleb ümber Maa <b>üle 100</b> navigatsioonisatelliidi.</li>
      <li>Kunagi olid vastuvõtjad kallid. Praegu on peaaegu igal inimesel vähemalt üks – enamasti mobiiltelefonis.</li>
      <li>Kasutusalad: maamõõtmine, kaardistamine, lennukite, laevade ja autode juhtimine, liikumisandmete kogumine, avaliku ruumi planeerimine, asukohapõhised teenused.</li></ul></div>
    <div><h3>Aadress</h3><p style="margin:6px 0 8px">Aadress kirjeldab maatüki või objekti paiknemist haldusüksuste, tänavate ja objektide nimede ning numbrite abil. Kohanimed jäävad paremini meelde kui koordinaadid.</p>
      <div class="hier"><b>Eesti</b><div><b>maakond</b> · nt Võru maakond<div><b>vald</b> või <b>linn</b> · nt Setomaa vald<div><b>alev, alevik</b> või <b>küla</b> · nt Podmotsa küla<div><b>talu</b> või <b>tänav ja maja</b> · nt Ute talu</div></div></div></div></div>
      <p class="muted" style="margin:8px 0 0">Talu aadressis märgitakse kõik üksused: Ute talu, Podmotsa küla, Setomaa vald, Võru maakond, Eesti.</p></div>
    <div><h3>Aadressiruudud</h3><p style="margin:6px 0 8px">Ala saab jaotada malelauataoliseks ruudustikuks. Iga ruudu aadress on veeru täht ja rea number, nt C3. Atlase lõpus olevast kohanimede registrist näed, millisel kaardilehel, millises reas ja veerus koht asub.</p>
      <button class="btn ghost sm" id="kGridBtn">${KGRID ? 'Peida ruudustik' : 'Näita ruudustikku kaardil'}</button></div>`;
  if (KSEC === 'digi') body = `
    <div><h3>Mis on digikaart?</h3><p style="margin:6px 0 0">Digitaalseid kaarte ehk digikaarte koostatakse, muudetakse ja vaadatakse arvutis. Laias laastus on kaks keskkonda: <b>kaardirakendused</b> (sirvi teemakihte, otsi objekte) ja <b>GIS-programmid</b> spetsialistidele.</p></div>
    <div><h3>Kaardikihid</h3><p class="muted" style="margin:6px 0 10px">Iga kiht sisaldab sama tüüpi objektide paiknemist. Lõplik pilt saadakse, kui kihid pannakse õiges järjekorras üksteise peale. Õpiku Hiiumaa näide ülevalt alla:</p>
      <div class="kstack">${KLAYERS.map((l, i) => `<div><i style="background:${KLAYER_COL[i]}"></i><span>${i + 1}. ${l}</span></div>`).join('')}</div></div>
    <div><h3>Interaktiivne kaart</h3><p class="muted" style="margin:6px 0 8px">Kaart, millega kasutaja saab suhelda. Proovi siinsamas: + ja − muudavad mõõtkava, kaardivõrgu nupud lülitavad andmeid sisse ja välja, puudutus näitab koordinaate.</p>
      <ol class="facts">${ACTIONS.map((a, i) => `<li><b>${a}.</b> ${ACT_DESC[i]} <span class="muted">Nt: ${ACT_EX[i][0]}</span></li>`).join('')}</ol></div>
    <div><h3>Töö- ja uurimisvahend</h3><ul class="facts" style="margin-top:8px">
      <li>Kihte kokku pannes näeb seoseid: nt põllumaa ja mullakaart kokku näitavad, mida tasub kasvatada.</li>
      <li><b>Animeeritud kaardid</b> näitavad ajalist kulgu: rändlinnud, õhusaaste, merejää.</li>
      <li><b>Reaalajas kaardid</b>: sajupilved, toidukuller, elektrivõrgu rikked.</li>
      <li>Tuuleparkide näide: asustus, keelualad, looduskaitsealad ja sood-järved kokku – üle jäänud piisavalt suured alad sobivad.</li></ul>
      <button class="btn ghost sm" id="kWindBtn" style="margin-top:10px">Proovi ise: leia tuulepargile koht</button></div>
    <div><h3>GIS ehk geoinfosüsteem</h3><p style="margin:6px 0 0">Neli komponenti: <b>ruumiandmed</b>, <b>riistvara</b>, <b>tarkvara</b> ja <b>väljaõppinud inimesed</b>. Ruumiandmed on digikaartide suurim väärtus. Valdkonda, mis kasutab GIS-i geograafiliste ülesannete lahendamiseks, nimetatakse <b>geoinformaatikaks</b>.</p></div>
    <div><h3>Trükikaardi eelised</h3><ul class="facts" style="margin-top:8px"><li>Ekraanist suurem ja ülevaatlikum.</li><li>Saab kasutada ilma lisaseadmeteta peaaegu igal pool.</li><li>Viimistletud kaart on kunstiteos, mida saab seinale riputada.</li></ul></div>`;
  p.innerHTML = `<div><div class="eyebrow">Õpik lk 30–37</div><h2>Koordinaadid ja digikaardid</h2></div>${kSegBtns('kSec', secs, KSEC)}${body}
    <div><h3>Meeldejätmise nipid</h3><div class="trick" style="margin-top:10px">${TRICKS2.map(t => `<details><summary>${esc(t.t)}</summary><p>${t.p}</p></details>`).join('')}</div></div>`;
  for (const b of $$('#kSec button', p)) b.onclick = () => { KSEC = b.dataset.v; store.set('ksec', KSEC); kPanel(); };
  for (const b of $$('#kStep button', p)) b.onclick = () => { KSTEP = +b.dataset.v; kDraw(); kPanel(); };
  for (const b of $$('#kHemi button', p)) b.onclick = () => { KHEMI = b.dataset.v || null; kDraw(); kPanel(); };
  for (const b of $$('[data-pl]', p)) b.onclick = () => { const pl = PLACES.find(x => x.id === b.dataset.pl); KPT = { lat: pl.lat, lon: pl.lon, name: pl.name }; kDraw(); kReadout([pl.lon, pl.lat], pl.name); if (pl.note) $('#khemi').textContent += ' · ' + pl.note; };
  const gb = $('#kGridBtn', p); if (gb) gb.onclick = () => { KGRID = !KGRID; kDraw(); kPanel(); hint(KGRID ? 'Puuduta kaarti – näed ka aadressiruutu.' : ''); };
  const wb = $('#kWindBtn', p); if (wb) wb.onclick = () => startK('kwind');
  if (KPT && KSEC === 'koord') kReadout([KPT.lon, KPT.lat], KPT.name || null);
}

/* ---------- Teema 2: küsimuste tüübid ---------- */
function mcRender(q, box, done, onShow) {
  const opts = q.fixed ? q.opts : shuffle([q.a, ...q.w.slice(0, 3)]);
  const long = opts.some(o => o.length > 26);
  box.innerHTML = `${q.eyebrow ? `<div class="eyebrow">${esc(q.eyebrow)}</div>` : ''}<div class="prompt" style="font-size:${q.q.length > 60 ? '21px' : '25px'}">${q.q}</div><div class="opts${long ? ' one' : ''}">${opts.map((o, i) => `<button class="opt" data-i="${i}">${esc(o)}</button>`).join('')}</div><div id="fb"></div>`;
  for (const b of $$('.opt', box)) b.onclick = () => {
    const pick = opts[+b.dataset.i], ok = pick === q.a; $$('.opt', box).forEach(x => { x.disabled = true; });
    if (!q.silent) {
      b.classList.add(ok ? 'ok' : 'bad'); $$('.opt', box)[opts.indexOf(q.a)].classList.add('ok');
      $('#fb', box).innerHTML = fbHTML(ok, `<b>${ok ? 'Õige!' : 'Vale. Õige vastus: ' + esc(q.a) + '.'}</b>${q.why ? `<span>${esc(q.why)}</span>` : ''}`);
      if (onShow) onShow(ok);
    } else b.classList.add('ok');
    done(ok);
  };
}
QK.kmc = (q, box, done) => { kBase(); kSetup(q.map); hint(q.hint || ''); mcRender(q, box, done, q.after ? () => kSetup(q.after) : null); };
QK.kfind = (q, box, done) => {
  kBase(); kSetup({ step: 15 });
  box.innerHTML = `<div class="eyebrow">Leia koordinaatidelt</div><div class="prompt">Puuduta kaardil kohta <em>${coordTxt(q.lat, q.lon, '5')}</em></div><div id="fb"></div>`;
  hint('Kasuta kaardivõrku: laiuse jooned on iga 15° järel, pikkuse jooned samuti. Suurendamiseks kasuta nuppe + ja −.');
  let over = false;
  MS.onPick = () => {
    const ll = unproj(...MS.lastPt); if (!ll || over) return; over = true;
    const tl = Math.round(q.lat / 5) * 5, tn = Math.round(q.lon / 5) * 5;
    const dLat = Math.abs(ll[1] - tl), dLon = Math.abs(((ll[0] - tn) % 360 + 540) % 360 - 180), ok = dLat <= 7 && dLon <= 9;
    const marks = [{ lon: ll[0], lat: ll[1], cls: 'you' }];
    if (!q.silent) marks.push({ lon: tn, lat: tl, label: q.name ? 'siin: ' + q.name : '', cls: ok ? 'ok' : '' });
    kSetup({ step: 15, marks });
    const km = kmBetween(ll[1], ll[0], tl, tn);
    if (!q.silent) $('#fb', box).innerHTML = fbHTML(ok, `<b>${ok ? 'Õige!' : 'Liiga kaugel.'} Eksisid ${kmTxt(km)}.</b><span>Sinu punkt: ${coordTxt(ll[1], ll[0])}.${ok ? '' : ' Õige koht on märgitud oranžiga.'}${q.name ? ' Seal asub ' + esc(q.name) + '.' : ''}</span>`);
    done(ok);
  };
};
QK.korder = (q, box, done) => {
  kBase(); kSetup(q.map); hint(q.hint || '');
  const pool = shuffle(q.items); const picked = []; let mistakes = 0;
  box.innerHTML = `<div class="eyebrow">${esc(q.eyebrow || 'Pane järjekorda')}</div><div class="prompt" style="font-size:22px">${q.q}</div>
    <div class="slots">${q.items.map((_, i) => `<div class="slot" data-i="${i}"><span class="n">${i + 1}.</span><span></span><span></span></div>`).join('')}</div>
    <div class="opts one" id="pool">${pool.map((t, i) => `<button class="opt" data-i="${i}">${esc(t)}</button>`).join('')}</div><div id="fb"></div>`;
  const fill = t => { const s = $(`.slot[data-i="${picked.length}"]`, box); s.classList.add('fill'); s.children[1].textContent = t; picked.push(t); };
  for (const b of $$('#pool .opt', box)) b.onclick = () => {
    const t = pool[+b.dataset.i];
    if (q.silent) { fill(t); b.disabled = true; b.hidden = true; if (picked.length === q.items.length) done(picked.every((x, i) => x === q.items[i])); return; }
    if (t === q.items[picked.length]) {
      fill(t); b.hidden = true; Snd.play('tap'); $('#fb', box).innerHTML = '';
      if (picked.length === q.items.length) { const sc = Math.max(0, q.items.length - mistakes) / q.items.length; $('#fb', box).innerHTML = fbHTML(!mistakes, `<b>${mistakes ? 'Valmis! Vigu: ' + mistakes : 'Täiesti õige järjekord!'}</b>${q.why ? `<span>${esc(q.why)}</span>` : ''}`); done(!mistakes, { score: sc, mistakes }); }
    } else { mistakes++; Snd.play('bad'); b.classList.add('bad'); setTimeout(() => b.classList.remove('bad'), 600); $('#fb', box).innerHTML = fbHTML(false, `<span>„${esc(t)}“ ei ole järgmine. Mõtle uuesti.</span>`); }
  };
};

/* ---------- Tuulepargi ülesanne (õpik lk 36) ---------- */
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const WL = [{ n: 'Asustatud alad ja taristu', c: '#4a4f5a' }, { n: 'Keelualad', c: '#f0c04a' }, { n: 'Looduskaitsealad', c: '#d4443c' }, { n: 'Sood ja järved', c: '#3b78b0' }];
function windMap() {
  const W = 24, H = 15;
  for (let seed = Math.floor(Math.random() * 1e6), tries = 0; ; seed++, tries++) {
    const r = rng(seed), L = WL.map(() => new Uint8Array(W * H));
    const blob = (l, cx, cy, rad) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (Math.hypot(x - cx, (y - cy) * 1.1) <= rad + r() * 0.6) L[l][y * W + x] = 1; };
    for (let i = 0; i < 4; i++) blob(0, r() * W, r() * H, 1 + r() * 1.3);
    let y = Math.floor(r() * H); for (let x = 0; x < W; x++) { L[0][y * W + x] = 1; if (r() < 0.3) y = clamp(y + (r() < 0.5 ? -1 : 1), 0, H - 1); }
    let x = Math.floor(r() * W); for (let yy = 0; yy < H; yy++) { L[0][yy * W + x] = 1; if (r() < 0.3) x = clamp(x + (r() < 0.5 ? -1 : 1), 0, W - 1); }
    for (let i = 0; i < 11; i++) blob(1, r() * W, r() * H, 0.9 + r() * 1.1);
    for (let i = 0; i < 3; i++) blob(2, r() * W, r() * H, 2 + r() * 1.8);
    for (let i = 0; i < 5; i++) blob(3, r() * W, r() * H, 0.8 + r() * 1.3);
    const free = i => L.every(l => !l[i]), comp = new Int16Array(W * H).fill(-1), sizes = [];
    for (let i = 0; i < W * H; i++) if (free(i) && comp[i] < 0) { const st = [i]; comp[i] = sizes.length; let n = 0; while (st.length) { const c = st.pop(); n++; const cx = c % W, cy = (c - cx) / W; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = cx + dx, ny = cy + dy, j = ny * W + nx; if (nx >= 0 && ny >= 0 && nx < W && ny < H && free(j) && comp[j] < 0) { comp[j] = sizes.length; st.push(j); } } } sizes.push(n); }
    const big = sizes.filter(s => s >= 6).length, small = sizes.filter(s => s < 6).length, freeN = sizes.reduce((a, b) => a + b, 0);
    if ((big >= 2 && big <= 5 && small >= 1 && freeN < W * H * 0.45) || (tries > 3000 && big >= 1)) return { W, H, L, comp, sizes };
  }
}
QK.kwind = (q, box, done) => {
  kBase(); hint('Tuulepargi ülesanne käib paremal paneelil.');
  const M = windMap(), on = [false, false, false, false]; let mistakes = 0, over = false;
  box.innerHTML = `<div class="eyebrow">Digikaart kui uurimisvahend</div><div class="prompt" style="font-size:22px">Leia tuulepargile koht</div>
    <p style="margin:0">Lülita kihid ükshaaval sisse. Tuulikuid ei tohi ehitada ühelegi kihile. Kui kõik neli on sees, puuduta <b>valget ala</b>, mis on tuulepargi jaoks piisavalt suur.</p>
    <div class="ltg">${WL.map((l, i) => `<button data-l="${i}" aria-pressed="false"><i style="background:${l.c}"></i>${i + 1}. ${l.n}</button>`).join('')}</div>
    <svg class="wind" viewBox="0 0 ${M.W * 10} ${M.H * 10}" id="wsvg"></svg><div id="fb"></div>`;
  const draw = (showOk) => {
    let s = `<defs><pattern id="hatch" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="2" height="4" fill="#1d9a57"/></pattern><pattern id="hatchR" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="1.6" height="4" fill="#d4443c"/></pattern></defs><rect width="100%" height="100%" class="wbg"/>`;
    for (let i = 0; i < M.W * M.H; i++) {
      const x = (i % M.W) * 10, y = Math.floor(i / M.W) * 10;
      for (let l = 0; l < 4; l++) if (on[l] && M.L[l][i]) s += `<rect x="${x}" y="${y}" width="10" height="10" fill="${l === 2 ? 'url(#hatchR)' : WL[l].c}" opacity="${l === 1 ? .85 : 1}"/>`;
      if (showOk && M.comp[i] >= 0 && M.sizes[M.comp[i]] >= 6) s += `<rect x="${x}" y="${y}" width="10" height="10" fill="url(#hatch)" opacity=".8"/>`;
    }
    $('#wsvg', box).innerHTML = s;
  };
  for (const b of $$('.ltg button', box)) b.onclick = () => { const l = +b.dataset.l; on[l] = !on[l]; b.setAttribute('aria-pressed', String(on[l])); Snd.play('tap'); draw(over); };
  $('#wsvg', box).onclick = e => {
    if (over) return;
    const r = e.currentTarget.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * M.W), y = Math.floor((e.clientY - r.top) / r.height * M.H), i = y * M.W + x;
    const hit = M.L.findIndex(l => l[i]);
    if (hit >= 0) { mistakes++; Snd.play('bad'); $('#fb', box).innerHTML = fbHTML(false, `<span>Siin on <b>${WL[hit].n.toLowerCase()}</b>${on[hit] ? '' : ' – see kiht on praegu peidus. Lülita see sisse!'}.</span>`); return; }
    if (M.sizes[M.comp[i]] < 6) { mistakes++; Snd.play('bad'); $('#fb', box).innerHTML = fbHTML(false, '<span>Siin on vaba ala, aga see on tuulepargi jaoks liiga väike. Otsi suuremat valget ala.</span>'); return; }
    over = true; on.fill(true); $$('.ltg button', box).forEach(b => b.setAttribute('aria-pressed', 'true')); draw(true);
    $('#fb', box).innerHTML = fbHTML(!mistakes, `<b>${mistakes ? 'Leidsid! Vigu: ' + mistakes : 'Täpselt nii teeb geograaf!'}</b><span>Rohelise viirutusega on kõik piisavalt suured alad, mida ükski kiht ei kata. Nii leitakse ka päriselus GIS-i abil tuulikute jaoks sobivad kohad.</span>`);
    done(!mistakes, { score: Math.max(0, 1 - mistakes * 0.25), mistakes });
  };
  draw(false);
};

/* ---------- Teema 2: küsimuste koostamine ---------- */
const placeQ = () => shuffle(GAME_PLACES);
function readQ(p) {
  const lat5 = Math.round(p.lat / 5) * 5, lon5 = Math.round(p.lon / 5) * 5, a = coordTxt(lat5, lon5);
  const cand = [[-lat5, lon5], [lat5, -lon5], [-lat5, -lon5], [clamp(lat5 + (lat5 > 30 ? -25 : 25), -85, 85), lon5], [lat5, lon5 + (lon5 > 100 ? -40 : 40)]].filter(([la, lo]) => !(la === lat5 && lo === lon5) && Math.abs(lo) <= 180);
  const w = [...new Set(shuffle(cand).map(([la, lo]) => coordTxt(la, lo)))].filter(t => t !== a).slice(0, 3);
  return { kind: 'kmc', key: 'k:kaardivork', eyebrow: 'Loe koordinaadid', q: `Mis on märgitud punkti koordinaadid?`, a, w, why: `Seal asub ${p.name}: umbes ${coordTxt(p.lat, p.lon)}.`, map: { step: 15, marks: [{ lon: p.lon, lat: p.lat }] }, after: { step: 15, marks: [{ lon: p.lon, lat: p.lat, label: p.name, cls: 'ok' }] }, hint: 'Kaardivõrgu jooned on iga 15° järel. Punane joon on ekvaator, sinine nullmeridiaan.', label: `Koordinaadid: ${p.name} ≈ ${a}` };
}
function hemiQ(p) {
  const all = ['Põhja- ja idapoolkeral', 'Põhja- ja läänepoolkeral', 'Lõuna- ja idapoolkeral', 'Lõuna- ja läänepoolkeral'];
  const a = all[(p.lat >= 0 ? 0 : 2) + (p.lon >= 0 ? 0 : 1)];
  return { kind: 'kmc', key: 'k:poolkerad', eyebrow: 'Mis poolkeral?', q: 'Millistel poolkeradel asub märgitud punkt?', fixed: true, opts: all, a, w: [], why: `${p.name} asub ${hemiTxt(p.lat, p.lon)}: ${coordTxt(p.lat, p.lon)}.`, map: { step: 30, marks: [{ lon: p.lon, lat: p.lat }] }, after: { step: 30, marks: [{ lon: p.lon, lat: p.lat, label: p.name, cls: 'ok' }] }, hint: 'Punane joon on ekvaator, sinine nullmeridiaan.', label: `Poolkerad: ${p.name} – ${a.toLowerCase()}` };
}
function cellQ(p) {
  const [x, y] = proj(p.lon, p.lat), a = cellAt(x, y), ci = COLS.indexOf(a[0]), ri = +a[1];
  const w = shuffle([[ci + 1, ri], [ci - 1, ri], [ci, ri + 1], [ci, ri - 1], [ci + 1, ri + 1], [ci - 1, ri - 1]].filter(([c, r]) => c >= 0 && c < GC && r >= 1 && r <= GR).map(([c, r]) => COLS[c] + r)).slice(0, 3);
  return { kind: 'kmc', key: 'k:ruudud', eyebrow: 'Aadressiruut', q: `Mis aadressiruudus asub märgitud punkt?`, a, w, why: `${p.name} asub veerus ${a[0]} ja reas ${a[1]}.`, map: { grid: true, marks: [{ lon: p.lon, lat: p.lat }] }, after: { grid: true, marks: [{ lon: p.lon, lat: p.lat, label: p.name, cls: 'ok' }] }, hint: 'Täht näitab veergu, number rida.', label: `Aadressiruut: ${p.name} – ${a}` };
}
const okCell = p => { const [x, y] = proj(p.lon, p.lat), cw = MD.w / GC, ch = MD.h / GR; const dx = x % cw, dy = y % ch; return dx > 10 && dx < cw - 10 && dy > 10 && dy < ch - 10; };
const findQ = p => ({ kind: 'kfind', key: 'k:kaardivork', lat: p.lat, lon: p.lon, name: p.name, label: `Leia: ${coordTxt(p.lat, p.lon, '5')} (${p.name})` });
const termQ = t => ({ kind: 'kmc', key: t.k, q: esc(t.q), a: t.a, w: t.w, why: t.why, label: `${t.q} → ${t.a}` });
const actQ = ([ex, i]) => ({ kind: 'kmc', key: 'k:interaktiivne', eyebrow: 'Mida digikaardiga teha saab?', q: esc(ex) + '<br><span style="font-size:.75em;font-weight:700;color:var(--ink-2)">Mis tegevusega on tegu?</span>', a: ACTIONS[i], w: shuffle(ACTIONS.filter((_, j) => j !== i)), why: ACT_DESC[i], label: `${ex} → ${ACTIONS[i]}` });
const layerQ = () => ({ kind: 'korder', key: 'k:kihid', eyebrow: 'Kaardikihid', q: 'Pane Hiiumaa digikaardi kihid järjekorda <em>ülevalt alla</em>.', items: KLAYERS, why: 'Kõige peal on kaardikirjad, et need jääksid loetavaks. Kõige all on reljeefi rasterpilt.', label: 'Kaardikihid ülevalt alla: ' + KLAYERS.join(', ') });
const addrQ = a => ({ kind: 'korder', key: 'k:aadress', eyebrow: 'Aadress', q: 'Pane aadressi osad järjekorda <em>väiksemast suuremani</em>.', items: a, why: 'Aadressis märgitakse kõik üksused, milles koht asub – alates kõige väiksemast.', label: 'Aadress: ' + a.join(', ') });
const GAMES2 = [
  { id: 'kspeed', title: 'Kiirvoor', desc: '60 sekundit: puuduta kaardil koordinaate. Punktid täpsuse eest, boonus seeria eest. Kas lööd oma rekordi?', hot: true },
  { id: 'kread', title: 'Loe koordinaadid', desc: 'Kaardil on punkt – vali selle koordinaadid.', make: () => placeQ().slice(0, 6).map(readQ) },
  { id: 'kfind', title: 'Leia koordinaatidelt', desc: 'Koordinaadid on antud – puuduta kaardil õiget kohta.', make: () => placeQ().slice(0, 6).map(findQ) },
  { id: 'khemi', title: 'Mis poolkeral?', desc: 'Põhja või lõuna, ida või lääs?', make: () => placeQ().filter(p => Math.abs(p.lat) > 3 && Math.abs(p.lon) > 3).slice(0, 8).map(hemiQ) },
  { id: 'kcell', title: 'Aadressiruut', desc: 'Mis ruudus asub punkt? Täht ja number nagu turismikaardil.', make: () => placeQ().filter(okCell).slice(0, 6).map(cellQ) },
  { id: 'kterms', title: 'Mõisted', desc: 'Laius, pikkus, GPS, aadress, kaardikihid ja GIS.', make: () => shuffle(KQ).slice(0, 10).map(termQ) },
  { id: 'kact', title: 'Mida digikaardiga teha saab?', desc: 'Seitse tegevust: suumimine, kihid, otsing, lisateave, tööriistad, täiendamine, eriülesanded.', make: () => shuffle(ACT_EX).map(actQ) },
  { id: 'korder', title: 'Pane järjekorda', desc: 'Kaardikihid ülevalt alla ja aadressid väiksemast suuremani.', make: () => [layerQ(), ...shuffle(ADDRESSES).slice(0, 2).map(addrQ)] },
  { id: 'kwind', title: 'Leia tuulepargile koht', desc: 'Pane kaardikihid kokku nagu geograaf ja leia ala, kuhu tuulikud sobivad.', make: () => [{ kind: 'kwind', key: 'k:gis', label: 'Tuulepargi koht' }] }
];

/* ---------- Kiirvoor: 60 sekundit koordinaate ---------- */
function kSpeed() {
  stopGame(); const g = window.G = { kind: 'speed', timer: null };
  setTools({}); kBase(); kSetup({ step: 15 }); MS.explore = false;
  hint('Puuduta kaardil kohta, mille koordinaadid on paremal. Mida lähemale, seda rohkem punkte!');
  const pool = shuffle(PLACES.filter(p => p.id !== 'pakri')), LEN = 60, t0 = Date.now();
  let score = 0, streak = 0, n = 0, cur = null, wait = false, hits = 0;
  panel().innerHTML = `<div class="qhead"><div class="grow"><div class="eyebrow">Kiirvoor · 60 sekundit</div><div class="timer" style="margin-top:6px"><i id="tbar" style="width:100%"></i></div></div><button class="btn ghost sm" id="quit">Lõpeta</button></div>
    <div class="score"><div><b id="sc">0</b> <span class="muted">punkti</span></div><div><b id="st">0</b> <span class="muted">seeria</span></div><div><b id="tl">60</b> <span class="muted">s</span></div></div>
    <div><div class="muted">Kus asub koht?</div><div class="prompt" id="tq">…</div></div><div id="fb"></div>
    <p class="muted" style="margin:0;font-size:14px">Alla 500 km = seeria kasvab. Kolm järjest = +20 boonust iga tabamuse eest.</p>`;
  $('#quit').onclick = () => { stopGame(); setTab('harjuta'); };
  const next = () => { if (window.G !== g) return; cur = pool[n++ % pool.length]; wait = false; $('#tq').textContent = coordTxt(cur.lat, cur.lon); kSetup({ step: 15 }); };
  const end = () => {
    if (window.G !== g) return; clearInterval(g.timer); window.G = null; MS.onPick = null;
    const prev = BEST.kspeed || 0, rec = score > prev; saveBest('kspeed', score);
    if (hits >= 4) rate('k:kaardivork', true);
    if (rec && score > 0) { Snd.play('win'); confetti(); }
    panel().innerHTML = `<div class="result"><div class="eyebrow">Kiirvoor</div><div class="grade">${score}</div><h2>${rec && score > 0 ? 'Uus rekord!' : 'punkti'}</h2>
      <p class="muted" style="margin:0">Täpseid tabamusi (alla 500 km): ${hits} · senine rekord: ${Math.max(prev, score)} punkti</p>
      <div class="row"><button class="btn" id="again">Mängi uuesti</button><button class="btn ghost" id="menu">Teised mängud</button></div></div>`;
    $('#again').onclick = kSpeed; $('#menu').onclick = () => setTab('harjuta');
  };
  MS.onPick = () => {
    if (window.G !== g || wait || !cur) return; const ll = unproj(...MS.lastPt); if (!ll) return; wait = true;
    const km = kmBetween(ll[1], ll[0], cur.lat, cur.lon); let pts = Math.max(0, Math.round(100 - km / 30));
    if (km <= 500) { streak++; hits++; } else streak = 0;
    const bonus = streak >= 3 ? 20 : 0; score += pts + bonus;
    $('#sc').textContent = score; $('#st').textContent = streak;
    const [x1, y1] = proj(ll[0], ll[1]), [x2, y2] = proj(cur.lon, cur.lat);
    kLayer().innerHTML = gratSVG(15) + (Math.abs(x1 - x2) < MD.w / 2 ? `<path class="kline" d="M${x1.toFixed(1)},${y1.toFixed(1)}L${x2.toFixed(1)},${y2.toFixed(1)}"/>` : '') + markSVG(ll[0], ll[1], '', 'you') + markSVG(cur.lon, cur.lat, cur.name, 'ok');
    Snd.play(km <= 500 ? 'ok' : km <= 1500 ? 'tap' : 'bad');
    $('#fb').innerHTML = fbHTML(km <= 1500, `<b><span class="pop">+${pts + bonus}</span> · ${kmTxt(km)}${bonus ? ' · seeria +20!' : ''}</b><span>Eelmine koht oli <b>${esc(cur.name)}</b>.</span>`);
    setTimeout(next, 1100);
  };
  g.timer = setInterval(() => { const left = Math.max(0, LEN - (Date.now() - t0) / 1000); const b = $('#tbar'), t = $('#tl'); if (b) b.style.width = (100 * left / LEN) + '%'; if (t) t.textContent = Math.ceil(left); if (left <= 0) end(); }, 200);
  next();
}
function startK(id) {
  if (id === 'kspeed') return kSpeed();
  const g = GAMES2.find(x => x.id === id);
  runQuiz({ id: id, title: g.title, questions: g.make(), requeue: !['korder', 'kwind', 'kfind'].includes(id), restart: () => startK(id) });
}
function kPractice() {
  setTools({}); kBase(); kSetup({ step: 30 }); hint('Vali mäng. Iga õige vastus annab tähe – selles teemas saab koguda 30 tähte.');
  panel().innerHTML = `<div><div class="eyebrow">Harjuta · koordinaadid ja digikaardid</div><h2>Vali mäng</h2></div><div class="games">${GAMES2.map(g => `<div class="game${g.hot ? ' hot' : ''}"><h3>${esc(g.title)}</h3><p>${esc(g.desc)}</p><div class="row sets"><button data-k="${g.id}">Alusta${BEST[g.id] != null ? ` <span class="best">${g.id === 'kspeed' ? 'rekord ' + BEST[g.id] + ' p' : BEST[g.id] + '%'}</span>` : ''}</button></div></div>`).join('')}</div>`;
  for (const b of $$('[data-k]', panel())) b.onclick = () => startK(b.dataset.k);
}

/* ---------- Teema 2: õpiku küsimused ---------- */
const BOOK2 = [
  { q: 'Mille suhtes määratakse geograafilisi koordinaate?', page: 31 },
  { q: 'Mitu kraadi on kaardil paralleelide vahe? Mitu kraadi meridiaanide vahe?', page: 32 },
  { q: 'Mis võiksid silma järgi hinnates olla Islandi koordinaadid?', page: 32 },
  { q: 'Mis aadressiruudus asub õpiku Tallinna turismikaardil Raekoja plats?', page: 33 },
  { q: 'Milliseid digikaarte oled sina kasutanud?', page: 34 }
];
let BOOK2S = store.get('book2', {});
function solveB2(i) { BOOK2S[i] = true; store.set('book2', BOOK2S); const c = $('#bk2' + i); if (c) c.classList.add('solved'); }
function kBook() {
  setTools({}); kBase(); kSetup({ step: 30 }); hint('Vali küsimus.');
  panel().innerHTML = `<div><div class="eyebrow">Õpik lk 30–37</div><h2>Õpiku küsimused</h2></div><div class="book">${BOOK2.map((b, i) => `<div class="bq${BOOK2S[i] ? ' solved' : ''}" id="bk2${i}"><div class="q">${i + 1}. ${esc(b.q)} <span class="muted" style="font-weight:400">(lk ${b.page})</span></div><div class="bbody"></div><div class="row"><button class="btn sm" data-a="${i}">Vasta</button>${BOOK2S[i] ? '<span class="muted">✓ lahendatud</span>' : ''}</div></div>`).join('')}</div>`;
  for (const b of $$('[data-a]', panel())) b.onclick = () => openB2(+b.dataset.a);
}
function openB2(i) {
  const card = $('#bk2' + i), body = $('.bbody', card);
  for (const o of $$('.bbody', panel())) if (o !== body) o.innerHTML = '';
  kBase(); MS.onPick = null;
  const mc = (q, onOk) => { const box = el('<div style="display:flex;flex-direction:column;gap:10px"></div>'); body.innerHTML = ''; body.append(box); mcRender(Object.assign({ q: '' }, q), box, ok => { Snd.play(ok ? 'ok' : 'bad'); if (ok) { solveB2(i); if (onOk) onOk(); } }); $('.prompt', box).remove(); };
  if (i === 0) { kSetup({ step: 30 }); mc({ a: 'Ekvaatori ja nullmeridiaani suhtes', w: ['Põhjapooluse ja Tallinna suhtes', 'Päikese ja Kuu suhtes', 'Mere ja maismaa piiri suhtes'], why: 'Laius on nurkkaugus ekvaatorist (punane joon), pikkus nurkkaugus nullmeridiaanist (sinine joon).' }); hint('Punane joon on ekvaator, sinine nullmeridiaan.'); }
  if (i === 1) {
    kSetup({ step: 30 }); hint('Vaata kaardivõrku: loe joonte juurde kirjutatud kraade.');
    body.innerHTML = `<div class="row"><label>Paralleelide vahe <input class="inp" id="b2a" inputmode="numeric" style="width:90px;font-size:17px;padding:8px"> °</label><label>Meridiaanide vahe <input class="inp" id="b2b" inputmode="numeric" style="width:90px;font-size:17px;padding:8px"> °</label></div><div><button class="btn sm" id="b2go">Kontrolli</button></div><div class="fbx"></div>`;
    $('#b2go', body).onclick = () => { const a = parseInt($('#b2a', body).value, 10), b = parseInt($('#b2b', body).value, 10), ok = a === 30 && b === 30; Snd.play(ok ? 'ok' : 'bad'); if (ok) solveB2(i); $('.fbx', body).innerHTML = fbHTML(ok, ok ? '<b>Õige! Mõlemad on 30°.</b><span>Õpiku kaardil on samuti 30° vahed: 0°, 30°, 60°…</span>' : '<b>Vaata veel.</b><span>Loe kahe kõrvuti joone kraadid ja lahuta: nt 60° − 30° = ?</span>'); };
  }
  if (i === 2) {
    kSetup({ step: 15 }); hint('Puuduta kaardil Islandit – see on Gröönimaa ja Skandinaavia vahel. Suurenda + nupuga.');
    body.innerHTML = '<div class="note">Leia kaardilt Island ja puuduta selle keskele. Näed, mis koordinaadid seal on.</div><div class="fbx"></div>';
    MS.onPick = () => {
      const ll = unproj(...MS.lastPt); if (!ll) return; const [lon, lat] = ll, ok = lat > 63 && lat < 66.7 && lon > -24.6 && lon < -13.3;
      kSetup({ step: 15, marks: [{ lon, lat, cls: ok ? 'ok' : 'you' }] }); Snd.play(ok ? 'ok' : 'bad'); if (ok) solveB2(i);
      $('.fbx', body).innerHTML = fbHTML(ok, ok ? `<b>Õige! Sinu punkt: ${coordTxt(lat, lon)}.</b><span>Islandi koordinaadid on umbes 65° pl ja 18° lp – Island asub põhja- ja läänepoolkeral, peaaegu põhjapolaarjoonel.</span>` : `<b>See ei ole Island.</b><span>Sinu punkt: ${coordTxt(lat, lon)}. Island asub Atlandi ookeani põhjaosas, Gröönimaast kagus.</span>`);
    };
  }
  if (i === 3) { mc({ a: 'D2', w: ['C3', 'B2', 'D3'], why: 'Raekoja plats asub veerus D ja reas 2. Niguliste kirik, mille õpik näitena toob, on ruudus C3.' }); body.insertAdjacentHTML('afterbegin', '<p class="muted" style="margin:0">Vaata õpiku lk 33 Tallinna vanalinna kaarti. Veerud on A–D, read 1–5.</p>'); }
  if (i === 4) {
    const sel = new Set(store.get('digimaps', []));
    body.innerHTML = `<p class="muted" style="margin:0">Märgi kõik, mida oled kasutanud:</p><div class="chips">${DIGIMAPS.map((d, j) => `<button class="chip" data-d="${j}" aria-pressed="${sel.has(d)}">${esc(d)}</button>`).join('')}</div><div class="fbx"></div>`;
    const upd = () => { $('.fbx', body).innerHTML = sel.size ? fbHTML(true, `<b>Oled kasutanud ${sel.size} digikaarti.</b><span>Kõik need on interaktiivsed: neid saab vähemalt suumida, paljudes ka otsida, kihte vahetada või asukohta näha.</span>`) : ''; };
    for (const b of $$('[data-d]', body)) b.onclick = () => { const d = DIGIMAPS[+b.dataset.d]; if (sel.has(d)) sel.delete(d); else sel.add(d); b.setAttribute('aria-pressed', String(sel.has(d))); store.set('digimaps', [...sel]); if (sel.size) solveB2(i); upd(); };
    upd();
  }
}

/* ---------- Teema 2: kontrolltöö ja edu ---------- */
function kTest() {
  setTools({}); kBase(); kSetup({ step: 30 }); hint('');
  const hist = store.get('tests2', []);
  panel().innerHTML = `<div><div class="eyebrow">Kontrolltöö · koordinaadid ja digikaardid</div><h2>Proovi, kas oled valmis</h2></div>
    <p style="margin:0">15 küsimust: mõisted, koordinaatide lugemine ja leidmine, poolkerad, aadressiruut, kaardikihid ja digikaardi tegevused. Vastuste õigsust näed alles lõpus.</p>
    <div class="note">Hinne: 90% → 5, 75% → 4, 50% → 3, 20% → 2.</div><div><button class="btn" id="go">Alusta kontrolltööd</button></div>
    ${hist.length ? `<div><h3>Varasemad tulemused</h3><ul class="facts" style="margin-top:8px">${hist.slice(-5).reverse().map(h => `<li>${esc(h.d)} – hinne <b>${h.g}</b> (${h.p}%)</li>`).join('')}</ul></div>` : ''}`;
  $('#go').onclick = startKTest;
}
function startKTest() {
  const ps = placeQ();
  const qs = shuffle([...shuffle(KQ).slice(0, 6).map(termQ), ...ps.slice(0, 2).map(readQ), ...ps.slice(2, 4).map(findQ), ...ps.filter(p => Math.abs(p.lat) > 3 && Math.abs(p.lon) > 3).slice(4, 6).map(hemiQ), ...ps.filter(okCell).slice(0, 1).map(cellQ), ...shuffle(ACT_EX).slice(0, 2).map(actQ)]);
  qs.splice(8, 0, layerQ());
  runQuiz({ id: 'test2', title: 'Kontrolltöö', questions: qs, requeue: false, silent: true, onDone: (g, pct) => {
    const gr = gradeOf(pct); window.G = null; MS.onPick = null; kClear(); hint('');
    const hist = store.get('tests2', []), d = new Date();
    hist.push({ d: d.toLocaleDateString('et-EE') + ' ' + d.toLocaleTimeString('et-EE', { hour: '2-digit', minute: '2-digit' }), p: pct, g: gr }); store.set('tests2', hist.slice(-20));
    if (gr >= 4) { Snd.play('win'); confetti(); }
    const wrong = g.log.filter(x => !x.ok).map(x => x.q);
    panel().innerHTML = `<div class="result"><div class="eyebrow">Kontrolltöö tulemus</div><div class="row" style="align-items:flex-end;gap:16px"><div class="grade">${gr}</div><div><h2>${GRADE_WORD[gr]}</h2><div class="muted">${pct}% · õigeid ${g.first}/${g.total}</div></div></div>
      ${wrong.length ? `<div><h3>Vead ja õiged vastused</h3><ul class="facts" style="margin-top:8px">${wrong.map(q => `<li>${esc(qLabel(q))}</li>`).join('')}</ul></div>` : '<p style="margin:0">Ühtegi viga – tubli!</p>'}
      <div class="row"><button class="btn" id="again">Uus kontrolltöö</button><button class="btn ghost" id="weak2">Harjuta nõrgemaid</button></div></div>`;
    $('#again').onclick = startKTest; $('#weak2').onclick = kWeak;
  } });
}
function kWeak() {
  const keys = shuffle(KITEMS).sort((a, b) => starsOf(a.key) - starsOf(b.key)).slice(0, 4).map(i => i.key);
  runQuiz({ id: null, title: 'Nõrgemad kohad', questions: shuffle(KQ.filter(t => keys.includes(t.k))).slice(0, 8).map(termQ), restart: kWeak });
}
function kProgress() {
  setTools({}); kBase(); kSetup({ step: 30 }); hint('');
  const n = totalStars(KITEMS), hist = store.get('tests2', []);
  panel().innerHTML = `<div><div class="eyebrow">Minu edu · koordinaadid ja digikaardid</div><h2>${levelName(Math.round(n * 51 / 30))}</h2><p class="muted" style="margin:4px 0 0">${n} tähte 30-st · teises teemas ${totalStars(ITEMS)} tähte 51-st</p></div>
    <div class="row"><button class="btn" id="weak">Harjuta nõrgemaid</button></div>
    <div class="mastery">${KITEMS.map(i => { const r = PROG[i.key] || { ok: 0, bad: 0 }; return `<div class="mcard"><b>${esc(i.name)}</b>${starHTML(starsOf(i.key))}<span class="muted" style="font-size:12px">õigeid ${r.ok} · vigu ${r.bad}</span></div>`; }).join('')}</div>
    ${hist.length ? `<div><h3>Kontrolltööd</h3><ul class="facts" style="margin-top:8px">${hist.slice(-5).reverse().map(h => `<li>${esc(h.d)} – hinne <b>${h.g}</b> (${h.p}%)</li>`).join('')}</ul></div>` : ''}`;
  $('#weak').onclick = kWeak;
}
