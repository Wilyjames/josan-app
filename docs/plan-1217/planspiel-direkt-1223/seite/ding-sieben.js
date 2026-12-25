/* ---------- SIEBEN: Die sieben Antworten einer Sache (INFO-STANDARD.md, C2-PREMIUM-MENUES) ----------
   Was, wen, wann, warum, was sonst passiert, was tun und wer, woher. Gehört die Sache zu einem Fall mit seiner Lage (D2.f[i].lage, direkt/faelle/lage.js), spricht die App.
   Sonst steht hier nur, was an der Sache selbst gelesen ist. Fehlt eine Antwort, steht „nicht eingetragen“ da, und ein Druck darauf öffnet das Blatt mit dem Weg zum Ergänzen.
   Wartet nichts, genügt ein Satz: Dann gibt es keinen Grund, keine Folge und nichts zu tun. */
const SIEBEN = (() => {
  const L = x => (Array.isArray(x) ? x : []), NAME = { was: 'Was', wen: 'Wen', wann: 'Wann', warum: 'Warum', folge: 'Folge', tun: 'Tun', woher: 'Woher' };
  const FEHLT = { was: 'Was los ist', wen: 'Wen es trifft', wann: 'Beginn und Frist', warum: 'Der Grund', folge: 'Die Folge', tun: 'Der nächste Schritt', woher: 'Die Quelle' };
  const ohneP = t => String(t || '').trim().replace(/[.,;]+$/, ''), gross = t => t.charAt(0).toUpperCase() + t.slice(1), gleich = (a, b) => ohneP(a).toLowerCase() === ohneP(b).toLowerCase(), DAT = /(\d\d)\.(\d\d)\.(\d{4})/;
  /* ---------- Der Fall einer Sache: einer mit Lage zuerst ---------- */
  let FM = null, FO = null;
  const fall = d => { if (FO !== OBJ) { FO = OBJ; FM = new Map(); L(RE.f).forEach(f => L(f.ob).forEach(x => { const a = FM.get(x); if (!a || (!a.lage && f.lage)) FM.set(x, f); })); } return FM.get(d) || null; };
  /** Was der Plan und die App über eine Sache noch wissen (D1.inf): [{ k, name, t, stand, ziel, ort }] ; art 'i' = Plan der Schicht, 'm' = was sonst noch da steht */
  function info(d, art) { const n = OBJ[d] && OBJ[d][art], l = n == null ? null : L(DATEN.inf)[n]; return L(l).map((x, j) => ({ k: x[0], name: (DATEN.infn || {})[x[0]] || '', t: x[1], stand: x[2], ziel: x[3], ort: n + ':' + j })); }
  const offen = d => d != null && (OBJ[d].z === 'x' || OBJ[d].z === 'w');
  /* ---------- Welcher Handgriff hilft am meisten? Der des Falls, sonst der erste, den dieses Profil öffnen darf ---------- */
  function griff(d) {
    if (d == null) return null; const o = OBJ[d], f = fall(d), g = f && f.lage && f.lage.geste, l = L(o.h).map((t, i) => i).sort((a, b) => (o.h[b] === g ? 1 : 0) - (o.h[a] === g ? 1 : 0)), i = l.find(j => !GESTEN.da() || GESTEN.ziel(d, j) != null); return i == null ? null : { d, i, t: o.h[i] };
  }
  function wann(o) {
    const T = `${o.g || ''} ${o.k || ''}`, q = L(o.q).join(' '), n = /seit (\d+) Tag/i.exec(T), ab = /abgelaufen am (\d\d\.\d\d\.\d{4})/i.exec(T + ' ' + q), am = /(Gestellt|Entstanden|Entschieden|Angefragt) am (\d\d\.\d\d\.\d{4})/.exec(q), F = DAT.exec(o.f || ''), H = DK.tag(), iso = F && `${F[3]}-${F[2]}-${F[1]}`;
    const seit = n ? `seit ${n[1] === '1' ? '1 Tag' : n[1] + ' Tagen'}` : ab ? 'seit ' + ab[1] : am ? `${am[1].toLowerCase()} am ${am[2]}` : '', bis = !iso ? '' : iso < H ? `die Frist war am ${DK.tagT(iso).replace(/^\S+, /, '')}` : `bis ${DK.tagT(iso)}`; const S0 = /^(blatt|schicht)$/.test(o.a) && DAT.exec(`${o.u || ''} ${o.n || ''} ${q}`); return gross([seit, bis].filter(Boolean).join(', ')) || (S0 ? 'Schicht vom ' + `${S0[1]}.${S0[2]}.${S0[3]}` : '');
  }
  /* Nur was die App selbst als Ursache oder als fehlend nennt. Ein zweiter offener Punkt derselben Sache ist kein Grund für den ersten: Dann steht „nicht eingetragen“ da */
  function warum(d, was) {
    const u = info(d, 'm').find(x => x.k === 'ursache' && !gleich(x.t, was)); if (u) return u.t; const q = ohneP(L(OBJ[d].q)[3]), w = ohneP(was).toLowerCase(), k = q.toLowerCase(); return !q || / · |: /.test(q) || w.includes(k) || k.includes(w) || /^(nichts|keine?)\b/.test(k) ? '' : /fehlt|fehlen|nicht|kein|abgelaufen/.test(k) ? q : 'Es fehlt: ' + q;
  }
  /** Die Antworten: { was: { t, fehlt? }, … } ; ruhig = es wartet nichts. a = was die Karte selbst schon weiß (dingkarte.js) */
  function von(d, k) {
    const a = k.a || {}, o = k.sorge && offen(d) ? { ...OBJ[d], ...k.sorge } : null, f = o && fall(d), G = f && f.lage, quelle = (G && G.quelle) || [k.q, `Stand ${UM} Uhr`].filter(Boolean).join(', '), E = t => (t ? { t: gross(/(Std|Min|\d)\.$/.test(t) && !/\d{4}\.$/.test(t) ? t : ohneP(t)) } : { fehlt: 1 });
    if (!o) return { ruhig: 1, was: { t: k.jetzt }, wen: E(a.wen), wann: E(a.wannR || a.wann), woher: { t: quelle } };
    const u = STAU.von(d), was = (G && G.was) || (o.g || o.k || '').replace(OBJ[d].n + ': ', ''), g = griff(d), tun = (G && G.tun) || (g && g.t) || (/^(nichts|hier ist gerade nichts)/i.test(L(o.q)[4] || '') ? '' : L(o.q)[4]) || (u && u.u !== 'anders' && STAU.U[u.u][2]), w = (G && G.wer) || o.v;
    return { was: E(lnW(was, d)), wen: E((G && G.wen) || a.wen), wann: E(G ? [G.bis && /nicht eingetragen$/.test(G.seit || '') ? '' : G.seit, G.bis].filter(Boolean).join(', ') /* der fehlende Anfang steht im Fall ; hier zählt, bis wann */ : a.wann || wann(o)), warum: E((G && G.warum) || a.warum || warum(d, was)), folge: E((G && G.folge) || (o.a === 'schlaf' ? 'Ohne diesen Eintrag steht nirgends, wo die Person schläft' : '') || (u && RAUML.FOLGE[o.a === 'schicht' && /abgelehnt/.test(o.g || '') ? 'absage' : u.u])), tun: { ...E(tun), wer: w === 'Du' ? 'Dran bist du' : w ? 'Dran: ' + w : 'Dran: niemand eingetragen' }, woher: { t: quelle }, versucht: G && G.versucht, g };
  }
  /* „Testdorf BÜ: Absperrbake ist nicht bereit“ sagt nichts, was nicht schon im Namen und in „Es fehlen 8 Stück“ steht (CSS-BUERO, 25.12.) */
  const nichtBereit = (d, t, jetzt) => { const m = /^(?:([^:]+): )?(.+) ist nicht bereit$/.exec(ohneP(t)), n = d != null && OBJ[d] ? OBJ[d].n : ''; return !!m && /^Es fehl(en|t) /.test(jetzt || '') && n.includes(m[2]) && (!m[1] || n.includes(m[1])); };
  /* Der Knopf heißt „Mit Grund zurückgeben“: Danach heißt der Nachweis auch auf der Karte zurückgegeben (MA-TELEFON, 25.12.) */
  const lnW = (t, d) => { const n = String(t).replace(/^Leistungsnachweis abgelehnt/, 'Leistungsnachweis zurückgegeben'); return OBJ[d] && /^Leistungsnachweis/.test(OBJ[d].u || '') ? n.replace(/^Abgelehnt(?=: | am |$)/, 'Zurückgegeben') : n; };
  const feld = (ref, k, x) => (x.fehlt ? `<button class="dkl dkfehl" data-do="dkFehlt:${ref}:${k}">nicht eingetragen</button>` : x.t);
  /** Oben: was klemmt, seit wann und wer dran ist, dazu der eine Knopf. Die sieben Antworten im Ganzen (alle) liegen in ihrer Gruppe darunter */
  function teile(ref, d, k) {
    const A = von(d, k), z = A.ruhig ? '' : OBJ[d].z, dopp = gleich(A.was.t, k.jetzt) || nichtBereit(d, A.was.t, k.jetzt), R = (n, h) => `<div data-q="${n}"><dt>${NAME[n]}</dt><dd>${h}</dd></div>`, kl = t => (t ? `<small>${t}</small>` : ''), n = A.ruhig ? 0 : ['wen', 'wann', 'warum', 'folge', 'tun'].filter(q => A[q].fehlt).length;
    const was = A.ruhig ? '' : `<p class="dkwas" style="--t:${TC[z]}">${dopp ? '' : `<strong>${feld(ref, 'was', A.was)}</strong>`}${kl([A.wann.t, A.tun.wer].filter(Boolean).join(' · '))}${A.g || A.tun.fehlt ? '' : kl('Zu tun: ' + A.tun.t)}</p>`;
    const alle = `<dl class="dk7"${z ? ` style="--t:${TC[z]}"` : ''} data-oben="was">${A.wen.fehlt && A.ruhig ? '' : R('wen', feld(ref, 'wen', A.wen))}${A.wann.fehlt && A.ruhig ? '' : R('wann', feld(ref, 'wann', A.wann))}${A.ruhig ? '<div data-q="warum folge tun"><dt>Tun</dt><dd>Hier wartet nichts, du musst nichts tun</dd></div>' : R('warum', feld(ref, 'warum', A.warum)) + R('folge', feld(ref, 'folge', A.folge)) + R('tun', feld(ref, 'tun', A.tun) + kl(A.tun.wer) + kl(A.versucht && 'Schon versucht: ' + ohneP(A.versucht)))}${R('woher', `<span class="dkw">${A.woher.t}</span>`)}</dl>`;
    return { was, alle, knopf: loesen(ref, d, A) + (A.g ? knopf(A.g, ref) : ''), titel: A.ruhig ? 'Stand und Quelle' : 'Warum und Folge', wert: A.ruhig ? 'nichts zu tun' : n ? `${n} nicht eingetragen` : '' };
  }
  /* „Jetzt lösen“ an der Karte einer Sache: dieselben Knöpfe wie im Fenster ihrer Ursache (loesen.js) ; der Weg in die App steht ruhig darunter. „Ja oder Nein“ fragt die Karte selbst */
  const antw = (g, ref) => GESTEN.da() && g.d === ref && typeof ANTWAPP !== 'undefined' && ANTWAPP.entscheidet(g.t), loesen = (ref, d, A) => { const u = A.ruhig || d == null ? null : STAU.von(d); return (typeof d === 'number' ? LOESEN.ander(d, u && u.u) : '') + (!u || (A.g && antw(A.g, ref)) ? '' : LOESEN.zone(u.u, [d])); };
  /* Der eine volle Knopf. „Ja oder Nein“ fragt die App an der offenen Karte selbst */
  const knopf = (g, ref) => `<button class="haupt dkeins" data-do="${antw(g, ref) ? 'antwAuf' : `geste:${g.d}:${g.i}`}">${ohneP(g.t)}${ico('next')}</button>`;
  /* ---------- Das Blatt zum Ergänzen ---------- */
  function blatt(titel, d, satz, zuerst) {
    const o = d == null ? null : OBJ[d], l = o ? L(o.h).map((t, i) => [t, i]).filter(([, i]) => !GESTEN.da() || GESTEN.ziel(d, i) != null).sort((x, y) => (y[0] === zuerst) - (x[0] === zuerst)).slice(0, 4) : [];
    return fenster(titel, `<p>${satz}</p>${o && o.v && o.v !== 'Du' ? `<p>Eintragen kann es: ${o.v}.</p>` : ''}${l.length ? `<h3 class="grp">In der App öffnen</h3><div class="dinge ohne">${l.map(([t, i]) => `<button data-do="geste:${d}:${i}">${ico('hand')}${ohneP(t)}</button>`).join('')}</div>` : '<p class="kleinp">Zu dieser Sache kennt das Planspiel kein eigenes Fenster in der App.</p>'}<div class="paar" style="margin-top:14px">${kn('zu', 'Schließen', 'check')}</div>`);
  }
  ACT.dkFehlt = (n, v, w) => { const ref = /^\d+$/.test(v) ? +v : v, k = DK.von(ref); if (!k) return; const d = k.sd ?? (typeof ref === 'number' ? ref : null); if (/^f\d+$/.test(w)) { const q = DK.luecken(k)[+w.slice(1)]; return q && blatt(`${q.l.join(', ')}: nicht eingetragen`, d, `${q.wo}. Danach steht es auch hier.`); } const f = d != null && fall(d), x = f && f.lage && L(f.lage.fehlt).find(y => y.frage === w); return blatt(`${FEHLT[w]}: nicht eingetragen`, d, 'Die App hat dazu nichts gelesen. Sobald es dort steht, steht es auch hier.', x && x.geste); };
  /** Ein Ort der App aus D1.inf („/?ort=…“): über den Weg der App, nie als roher Link */
  ACT.dkOrt = (n, v, w) => { const x = L(L(DATEN.inf)[+v])[+w], m = x && /[?&]ort=([^&]+)/.exec(String(x[3] || '').replace(/&amp;/g, '&')); if (m) GESTEN.hin([decodeURIComponent(m[1]), { note: 'Notation', sipla_stand: 'Sicherungsplan', worum: 'die Sache selbst' }[x[0]] || 'Wochenplan', 1]); };
  return { lnW, von, teile, info, fall, griff, NAME };
})();
window.SIEBEN = SIEBEN;   // für die Probe (abnahme/test-35)
