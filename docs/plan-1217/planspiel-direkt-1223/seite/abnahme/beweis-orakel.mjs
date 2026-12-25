// BEWEIS DER MOTOREN, die Gegenrechnung (25.12.2026). Diese Datei importiert NICHTS: weder den Rechenkern noch eine Hilfe der App. Sie probiert jede Besetzung einer kleinen erfundenen Woche durch und zählt selbst.
// Die Regeln, so wie das Haus sie sagt: Pause über 6 Std. 30 Min., über 9 Std. 45, ab 10 Std. 60 · 11 Std. Ruhe · höchstens 60 Std. Arbeit je Woche · Nachweis gilt bis zum Ende der Schicht ·
// Abwesenheit gilt für den ganzen Tag, gemessen am Tag, an dem die Schicht beginnt (die App führt keine halben Abwesenheiten) · ein Team ist ganz da oder die Schicht zählt nicht · braucht die Schicht ein Auto, muss jemand im Team fahren dürfen, und das Auto ist frei, fahrbereit und groß genug · wer eingeteilt ist, bleibt, wo er ist · läuft eine Schicht schon mit vollem Team, gilt sie als gefahren.
const zwei = n => String(n).padStart(2, '0'), utc = (tag, m = 0) => { const [y, mo, d] = tag.split('-').map(Number); return Date.UTC(y, mo - 1, d) / 6e4 + m; };
/* Sommerzeit: letzter Sonntag im März 02:00 bis letzter Sonntag im Oktober 03:00 (Ortszeit) */
const letzterSo = (y, mo) => { for (let d = 31; ; d--) { const x = new Date(Date.UTC(y, mo - 1, d)); if (x.getUTCDay() === 0) return `${y}-${zwei(mo)}-${zwei(d)}`; } };
export const minute = (tag, uhr) => { const [h, m] = uhr.split(':').map(Number), y = +tag.slice(0, 4), lokal = utc(tag, h * 60 + m), an = utc(letzterSo(y, 3), 120), aus = utc(letzterSo(y, 10), 180); return lokal - (lokal >= an && lokal < aus ? 120 : 60); };
export const plus = (tag, n) => new Date(utc(tag) * 6e4 + n * 864e5).toISOString().slice(0, 10);
export const netto = b => (b >= 600 ? b - 60 : b > 540 ? b - 45 : b > 360 ? b - 30 : b);
export const zeit = s => { const von = minute(s.tag, s.von), bis = minute(s.bis <= s.von ? plus(s.tag, 1) : s.tag, s.bis); return { von, bis }; };
const montag = tag => plus(tag, -((new Date(utc(tag) * 6e4).getUTCDay() + 6) % 7));
/* w = { jetzt:[tag,uhr], leute:{ID:{fn,bis?,weg?:[[tag,uhr,tag,uhr]],nein?:[tag],schein?}}, schichten:[{id,tag,von,bis,posten:{fn:n},team:[[ID,fn]],auto?}], autos:{ID:{fahrer?,sitze?,werkstatt?,tuevBis?}} } */
export function rechne(w, nur = null) {
  const J = minute(...w.jetzt), S = w.schichten.map(s => ({ ...s, ...zeit(s), n: Object.values(s.posten).reduce((a, b) => a + b, 0) })), P = w.leute, A = w.autos || {};
  const da = (id, s) => { const p = P[id]; return !(p.weg || []).includes(s.tag) && !(p.nein || []).includes(s.tag); };
  const darf = (id, fn, s) => { const p = P[id]; return p.fn.includes(fn) && (!p.bis || minute(plus(p.bis, 1), '00:00') >= s.bis) && da(id, s); };
  /* wer an seinem eingetragenen Tag fehlt, gibt sein Auto für diese Stunden frei */
  const weg = (id, s) => { let l = [[s.von, s.bis]]; for (const q of S) if (q.team.some(t => t[0] === id) && (P[id].weg || []).includes(q.tag)) l = l.flatMap(([a, b]) => (q.von >= b || q.bis <= a ? [[a, b]] : [[a, q.von], [q.bis, b]].filter(x => x[0] < x[1]))); return !l.length; };
  const autoOk = (a, s, team) => { const x = A[a]; return !x.werkstatt && !(x.tuevBis && minute(plus(x.tuevBis, 1), '00:00') < s.bis) && (x.sitze == null || x.sitze >= s.n) && (!x.fahrer || team.includes(x.fahrer) || weg(x.fahrer, s)); }, faehrt = team => team.some(id => (P[id].schein || 'gueltig') !== 'ungueltig');
  /* der Plan, wie er steht */
  const fest = S.map(s => s.team.filter(([id, fn]) => darf(id, fn, s))), leer = S.map((s, i) => Object.entries(s.posten).flatMap(([fn, n]) => Array(Math.max(0, n - fest[i].filter(q => q[1] === fn).length)).fill(fn)));
  const autoVon = (i, team) => Object.keys(A).find(a => A[a].fahrer && team.includes(A[a].fahrer) && autoOk(a, S[i], team));
  const imSpiel = i => S[i].bis > J && (!nur || nur.includes(S[i].id)), offen = S.map((s, i) => i).filter(i => imSpiel(i) && (leer[i].length || (S[i].auto && S[i].von >= J && (!faehrt(fest[i].map(q => q[0])) || !autoVon(i, fest[i].map(q => q[0]))))));
  const minuten = i => S[i].n * netto(S[i].bis - S[i].von), rest = i => { const s = S[i]; if (J <= s.von) return minuten(i); const d = s.bis - J, voll = netto(s.bis - s.von); let v = 0; for (let m = 1; m <= J - s.von; m++) v = Math.max(v, voll - netto(s.bis - s.von - m)); return s.n * Math.max(0, voll - v) * (d > 0 ? 1 : 0); };
  /* jede Person: was sie schon hat ; fehltDa = eingetragen, aber abwesend: in diesen Stunden ist sie nirgends */
  const hat = {}, fehltDa = {}; for (const id in P) { hat[id] = []; fehltDa[id] = []; } S.forEach((s, i) => { fest[i].forEach(([id]) => hat[id].push({ i, von: s.von, bis: s.bis })); s.team.forEach(([id]) => { if ((P[id].weg || []).includes(s.tag)) fehltDa[id].push({ von: s.von, bis: s.bis }); }); });
  const passt = (id, s, dazu) => { if (fehltDa[id].some(q => q.von < s.bis && s.von < q.bis)) return false; const l = [...hat[id], ...dazu.filter(q => q.id === id)]; if (l.some(q => q.von < s.bis + 660 && s.von < q.bis + 660)) return false; const wo = montag(s.tag), std = l.filter(q => montag(S[q.i].tag) === wo).reduce((n, q) => n + netto(q.bis - q.von), 0); return std + netto(s.bis - s.von) <= 3600; };
  let best = { min: -1 };
  (function such(k, wahl, dazu, autos, min, n) {
    if (k === offen.length) { if (min > best.min) best = { min, n, wahl: { ...wahl } }; return; } const i = offen[k], s = S[i];
    (function team(j, neu) {
      if (j === leer[i].length) { const t = [...fest[i].map(q => q[0]), ...neu.map(q => q.id)]; if (!s.auto) return such(k + 1, { ...wahl, [s.id]: { neu: neu.map(q => q.id) } }, [...dazu, ...neu], autos, min + rest(i), n + 1); if (!faehrt(t)) return;
        for (const a of Object.keys(A)) if (autoOk(a, s, t) && !autos.some(q => q.a === a && q.von < s.bis && s.von < q.bis)) such(k + 1, { ...wahl, [s.id]: { neu: neu.map(q => q.id), a } }, [...dazu, ...neu], [...autos, { a, von: s.von, bis: s.bis }], min + rest(i), n + 1); return; }
      for (const id in P) if (darf(id, leer[i][j], s) && !neu.some(q => q.id === id) && !fest[i].some(q => q[0] === id) && passt(id, s, dazu)) team(j + 1, [...neu, { id, i, von: s.von, bis: s.bis }]);
    })(0, []);
    such(k + 1, wahl, dazu, autos, min, n);
  })(0, {}, [], [], 0, 0);
  return { schichten: S.filter((_, i) => imSpiel(i)).length, offen: offen.map(i => S[i].id), offMin: offen.reduce((a, i) => a + minuten(i), 0), rettbar: best.min, gerettet: best.n, wahl: best.wahl, S, J };
}
/* Darf dieser Vorschlag so stehen? Gibt die Verstöße zurück (leer = sauber). vorschlag = { SchichtId: { neu:[ID], a? } } */
export function pruefe(w, v) {
  const r = [], dazu = [], S = Object.fromEntries(w.schichten.map(s => [s.id, { ...s, ...zeit(s) }])); const alle = {}; w.schichten.forEach(s => s.team.filter(([id]) => !((w.leute[id].bis && minute(plus(w.leute[id].bis, 1), '00:00') < zeit(s).bis) || (w.leute[id].weg || []).includes(s.tag) || (w.leute[id].nein || []).includes(s.tag))).forEach(([id]) => (alle[id] = alle[id] || []).push({ s: s.id, ...zeit(s), tag: s.tag })));
  for (const [sid, x] of Object.entries(v)) for (const id of x.neu) { const s = S[sid], p = w.leute[id]; if (!p) { r.push(`${sid}: unbekannte Person`); continue; } if (!Object.keys(s.posten).some(f => p.fn.includes(f))) r.push(`${id} hat die Funktion für ${sid} nicht`); if (p.bis && minute(plus(p.bis, 1), '00:00') < s.bis) r.push(`${id}: Nachweis oder Vertrag endet vor ${sid}`); if ((p.weg || []).includes(s.tag) || (p.nein || []).includes(s.tag)) r.push(`${id} ist in ${sid} nicht da`); dazu.push({ id, s: sid, von: s.von, bis: s.bis, tag: s.tag }); }
  for (const q of dazu) { const l = [...(alle[q.id] || []), ...dazu.filter(y => y.id === q.id)].filter(y => y.s !== q.s); if (l.some(y => y.von < q.bis + 660 && q.von < y.bis + 660)) r.push(`${q.id}: weniger als 11 Std. Ruhe um ${q.s}`); if ([...l, q].filter(y => montag(y.tag) === montag(q.tag)).reduce((n, y) => n + netto(y.bis - y.von), 0) > 3600) r.push(`${q.id}: über 60 Std.`); }
  return r;
}
