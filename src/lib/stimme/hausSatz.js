// ============================================================
//  EIN GANZER SATZ DES HAUSES (FONCTIONS-2, 25.12.2026) — für alle, die Deutsch mit fremdem Klang sprechen. PUR, ohne Netz, ohne Speicher.
//
//  Der Chef : « il entend pas bien les questions ». Mit französischem Klang schreibt Vosk beim freien Hören « wäsche fach so wir sind mobilen fei » ;
//  hört er denselben Ton NUR mit den Sätzen des Hauses, steht da « welche fahrzeuge sind morgen frei ». Dieses strenge Hören legt aber ALLES in ein Wort
//  des Hauses, auch einen fremden Satz (« wie hoch ist der Eiffelturm » → « wie hoch ist der für uhr »). Hier wird entschieden, ob man ihm glauben darf :
//   · JEDE Folge von drei Wörtern kommt in den Sätzen des Hauses vor (Namen, Tage und Zahlen zählen als Platz, nicht als Wort) ;
//   · eine Stelle, die nicht passt, darf durch ein gleich klingendes Wort des Hauses ersetzt werden, höchstens zweimal ; ein Name nie ;
//   · der Satz klingt wie das, was frei gehört wurde.
//  Sonst `null` : dann gilt, was vorher galt. `frage` : der Satz ist nur wahrscheinlich ; Wily fragt « Meinst du … ? » mit zwei Knöpfen und wählt nicht selbst.
// ============================================================

/** Der Klang eines Wortes, grob : was ein fremder Mund zusammenwirft (ch und sch, h und nichts, w und f, stimmhaft und stimmlos, i und ü), fällt hier zusammen. */
const LAUTE = [[/ß/g, "s"], [/tsch|sch|ch/g, "x"], [/ig\b/g, "ix"], [/ph|v|w|pf/g, "f"], [/tz|z|c(?!k)/g, "s"], [/ck|q|g/g, "k"], [/ng|nk/g, "n"], [/h/g, ""], [/d|th/g, "t"], [/b/g, "p"], [/ei|ai|ey|ay/g, "A"], [/eu|äu|oi/g, "O"], [/ie|ü|y|j/g, "i"], [/ä|ö/g, "e"], [/u/g, "o"], [/m/g, "n"], [/er\b/g, "a"], [/r\b/g, "x"], [/(.)\1+/g, "$1"]];
export const grobKlang = (t) => LAUTE.reduce((x, [a, b]) => x.replace(a, b), String(t || "").toLowerCase()).replace(/[^a-zAO]/g, "");
const VOKAL = /[aeioAO]/;
/** Abstand zweier Klänge, 0 (gleich) … 1 ; ein Vokal wiegt halb. */
export function klangAbstand(a, b) {
  const x = grobKlang(a), y = grobKlang(b); if (!x.length && !y.length) return 0;
  const k = (c) => (VOKAL.test(c) ? 0.5 : 1); let v = [0]; for (const c of y) v.push(v.at(-1) + k(c));
  let sx = 0; for (const c of x) { const z = [v[0] + k(c)]; sx += k(c); for (let j = 0; j < y.length; j++) z.push(Math.min(v[j + 1] + k(c), z[j] + k(y[j]), v[j] + (c === y[j] ? 0 : VOKAL.test(c) && VOKAL.test(y[j]) ? 0.4 : 1))); v = z; }
  let sy = 0; for (const c of y) sy += k(c); return v.at(-1) / Math.max(sx, sy);
}

/** « gesagt platzhalter » → « gesa platzhalter » : der Nachname steht da, davor klingt es wie der Vorname DIESER Person ; nur dann, und nur wenn kein anderer Vorname besser passt. */
export function nameErgaenzen(worte, rufe = []) {
  const w = worte.slice();
  for (const r of rufe) { if (r.art !== "{P}" || !/\s/.test(r.wert)) continue; const t = r.text.split(" "), nach = r.wert.split(/[\s-]+/).at(-1), vor = r.wert.split(/\s+/)[0];
    for (let n = t.length - 1; n >= 1; n--) { const ende = t.slice(-n).join(" "); if (grobKlang(ende) !== grobKlang(nach)) continue;
      const vorn = t.slice(0, t.length - n);
      for (let i = 1; i + n <= w.length; i++) if (w.slice(i, i + n).join(" ") === ende && w[i - 1] !== vorn.at(-1) && klangAbstand(w[i - 1], vor) <= (w[i - 1].length > 4 ? 0.5 : 0.34) && !rufe.some((q) => q !== r && q.art === "{P}" && q.wert.endsWith(nach) && /\s/.test(q.wert) && klangAbstand(w[i - 1], q.wert.split(/\s+/)[0]) <= klangAbstand(w[i - 1], vor))) { w.splice(i - 1, 1, ...vorn); i += vorn.length + n - 1; } }
  }
  return w;
}

/** « enno sand mag » → « enno sandmark » : zwei bis vier Wörter klingen zusammen fast wie der ganze Name EINER Person des Hauses. Nur Vorname mit Nachname (lang genug, dass es kein Zufall ist). */
export function nameGanz(worte, rufe = []) {
  const voll = rufe.filter((r) => r.art === "{P}" && /\s/.test(r.wert) && grobKlang(r.wert).length >= 8), da = [...new Set(voll.flatMap((r) => [r.text, r.wert.toLowerCase()]))].map((t) => t.split(/\s+/)), w = worte.slice();
  const genau = (i) => Math.max(0, ...da.filter((t) => t.every((x, k) => w[i + k] === x)).map((t) => t.length));   // hier steht der Name schon
  for (let i = 0; i < w.length; i++) { const schon = genau(i); if (schon) { i += schon - 1; continue; } let best = null;
    for (let n = 2; n <= 5 && i + n <= w.length && !genau(i + n - 1); n++) { const f = w.slice(i, i + n);
      for (const r of voll) { const ab = klangAbstand(f.join(""), r.wert); if (ab <= 0.2 && klangAbstand(f[0], r.wert.split(/\s+/)[0]) <= 0.5 && (!best || ab < best.ab)) best = { ab, n, r }; } }
    if (best) { const t = best.r.wert.toLowerCase().split(/\s+/); w.splice(i, best.n, ...t); i += t.length - 1; } }
  return w;
}

/** Zusammengesetzte Aufträge, wie sie wirklich gesagt werden : nur zum PRÜFEN, nicht für das Ohr (die Liste kennt schon alle Teile). [ ] : darf fehlen ; ( | ) : eines davon. */
const GANZ = `(plane|setze|trage) {P} [und {P}] {T} [von {Z} bis {Z} uhr] [als (fahrer|sicherungsposten|sicherungsaufsicht|sipo|sakra|helfer)] [in {O}] ein
(plane|setze) {P} {T} (in|auf|für) {O} [von {Z} bis {Z} uhr] ein
(schreib|schreibe|sag|sage) {P} dass (er|sie) {T} [um {Z} uhr] [am treffpunkt sein|kommen|da sein] soll
(schreib|schreibe|sag|sage) {P} dass (er|sie) um {Z} uhr (kommen|da sein|in {O} sein|am treffpunkt sein) soll
(schick|schicke|zeig|zeige|öffne) [mir] (die offenen rechnungen|den wochenplan|den plan|die leistungsnachweise|die stunden|die stunden von {P}|die offenen aufgaben) [für {T}|von {T}]
wer (arbeitet|ist|fährt|kommt) {T} (in|nach|auf) {O}
wer hat {T} (urlaub|frei|nachtschicht|frühschicht)
(wo|mit wem|wann|wie lange) arbeitet {P} {T}
wie viele stunden hat {P} {T} [gearbeitet]
(was kostet|wie läuft|wo ist|wo liegt|wann endet|wann beginnt) die baustelle {O} [{T}]
such [mir] einen ersatz für {P} [{T}|für {T}]
(verschiebe|streiche|lösche) die schicht von {P} [{T}] [auf {T}]
wer (kann|könnte) {T} für {P} (einspringen|arbeiten|übernehmen)
(hat|ist) {P} {T} (urlaub|frei|krank|eingeplant|verfügbar|da)
wer hat {T} noch keine schicht
hat {P} den plan (gelesen|bestätigt)
sind alle stunden (vom|von|für) {T} geprüft
wann kommt der (neue bus|bus)`.split("\n");
const auf = (m) => { const x = m.match(/\(([^()[\]]*)\)|\[([^()[\]]*)\]/); if (!x) return [m.replace(/\s+/g, " ").trim()]; const w = (x[1] ?? x[2]).split("|"); if (x[2] !== undefined) w.push(""); return w.flatMap((y) => auf(m.slice(0, x.index) + y + m.slice(x.index + x[0].length))); };
let ganz = null; const ganzeSaetze = () => (ganz ||= [...new Set(GANZ.flatMap(auf))]);

/** Diese Worte ändern oder löschen etwas : sie werden nie hineingeflickt, und das freie Hören muss sie ähnlich gehört haben (« deine » wurde sonst « streiche »). */
const TAT = /^(streich|lösch|stornier|lehn|genehmig|verschieb|tausch|ersetz|send|bestätig|entfern|kündig|plan|setz|trag|nimm|buch|melde)/;

const FRAGT = /^(wer|wo|was|wie|wann|welche[rsn]?|hat|ist|habe|sind|mit|zeig|gibt|ich)$/;

/** Aus der Liste (hausListe) : `pruefe(streng, frei)` → { worte, abstand, geflickt } oder null. */
const GANZ_NAH = 0.275, GANZ_VOR = 0.05;
export function hausSatz({ saetze, stelle, kennt = () => true, rufe = [] }) {
  const drei = new Set(), nach = new Map(), A = "^", E = "$";
  for (const s of [...saetze, ...ganzeSaetze()]) { const w = s.split(" "), t = [A, A, ...(s.includes("{") ? w : stelle(w).map((x) => x.art)), E, E];
    for (let i = 2; i < t.length; i++) { drei.add(`${t[i - 2]} ${t[i - 1]} ${t[i]}`); if (!nach.has(t[i - 1])) nach.set(t[i - 1], new Set()); nach.get(t[i - 1]).add(t[i]); } }
  const falsch = (t) => { const u = [A, A, ...t.map((x) => x.art), E, E], aus = []; for (let i = 2; i < u.length; i++) if (!drei.has(`${u[i - 2]} ${u[i - 1]} ${u[i]}`)) aus.push(i - 2); return aus; };
  const platz = (x) => x.art.startsWith("{");
  const wort = (w) => ({ art: w, text: w });
  /** Ein Name, den das Ohr in Stücke gelegt hat (« die no sand mark » für Enno Sandmark, « modell ihnen » für Modellingen). Ein schon erkannter Name wird nur ergänzt, nie getauscht. */
  function nameFinden(t) {
    const vor = falsch(t).length; let best = null, zweiter = 9;
    for (let i = 0; i < t.length; i++) for (let n = 1; n <= 4 && i + n <= t.length; n++) {
      const alt = t.slice(i, i + n); if (alt.some((x) => x.art === "{T}" || x.art === "{Z}") || alt.every(platz)) continue; const alte = alt.map((x) => x.text).join(""), k = grobKlang(alte); if (k.length < 4) continue;
      for (const x of rufe) { if (alt.some((y) => platz(y) && (y.art !== x.art || y.text === x.text ||  !grobKlang(x.klang).includes(grobKlang(y.text))))) continue; const ab = klangAbstand(alte, x.klang); if (ab > 0.25) continue;
        const u = [...t.slice(0, i), { art: x.art, text: x.text }, ...t.slice(i + n)], f = falsch(u).length; if (f >= vor) continue; const w = ab + f; if (!best || w < best.w) { if (best && best.wert !== x.wert) zweiter = best.w; best = { w, t: u, f, wert: x.wert }; } else if (x.wert !== best.wert) zweiter = Math.min(zweiter, w); } }
    return best && zweiter - best.w > 0.08 ? best : null;
  }
  /** Eine Stelle ersetzen : das beste gleich klingende Wort (oder zwei, oder keines), das die Lücke schließt. */
  function flicken(t, sicher) {
    const vor = falsch(t); let best = null; if (!vor.length) return null;
    const von = Math.max(0, vor[0] - 2), bis = Math.min(t.length, vor.at(-1) + 1);
    for (let i = von; i < bis; i++) for (let n = 0; n <= 2 && i + n <= t.length; n++) {
      const alt = t.slice(i, i + n); if (alt.some(platz)) break; const fest = n > 0 && alt.every((x) => sicher.has(x.text));   // beide Ohren hörten dieses Wort : nur eine Endung darf noch fallen (« … eine » → « … ein »)
      if (!n && (t[i]?.art === "{T}" || t[i - 1]?.art === "{T}")) continue;
      const l = i ? t[i - 1].art : A, r = i + n < t.length ? t[i + n].art : E, alte = alt.map((x) => x.text).join(" ");
      for (const c of nach.get(l) || []) { if (c.startsWith("{") || c === E) continue; const eins = nach.get(c); if (!eins) continue;
        for (const neu of [...(eins.has(r) ? [[c]] : []), ...(n === 2 || n === 1 ? [...eins].filter((d) => !d.startsWith("{") && d !== E && nach.get(d)?.has(r)).map((d) => [c, d]) : [])]) {
          if (neu.some((d) => TAT.test(d))) continue; if (n && (neu[0] === alt[0].text || neu.at(-1) === alt.at(-1).text)) continue;   // ein Wort bliebe stehen : dann ist es die kleinere Stelle
          const ab = n ? klangAbstand(alte, neu.join(" ")) : grobKlang(neu.join("")).length > 3 ? 1 : 0.45; if (ab > (fest ? 0.26 : n === 1 && alte.length <= 3 ? 0.6 : 0.5)) continue;
          const u = [...t.slice(0, i), ...neu.map(wort), ...t.slice(i + n)], f = falsch(u).length, w = ab + f; if (f < vor.length && (!best || w < best.w)) best = { w, t: u, f }; } }
      if (n === 1 && !fest && nach.get(l)?.has("{T}") && nach.get("{T}")?.has(r)) for (const c of ["heute", "morgen", "gestern", "übermorgen"]) {   // « wo ist … ute »
        const ab = klangAbstand(alte, c); if (ab > 0.4) continue; const u = [...t.slice(0, i), { art: "{T}", text: c }, ...t.slice(i + 1)], f = falsch(u).length, w = ab + f; if (f < vor.length && (!best || w < best.w)) best = { w, t: u, f }; }
    }
    return best;
  }
  /** Letzter Weg : der GANZE Satz des Hauses, der am ähnlichsten klingt (« wer ist diese woche gern » → « … krank »). Nur Fragen und Anzeigen, nie ein Befehl, der etwas ändert ;
   *  die Namen kommen aus dem strengen Hören. Er muss nah sein, bei beiden Ohren, und deutlich näher als jeder andere. */
  let muster = null;
  function naechster(streng, frei, t) {
    if (t.some((x) => x.art === "{Z}") || [...streng, ...frei].some((w) => /(zig|ßig|zehn|hundert)$/.test(w))) return null;   // eine gehörte Zahl geht nicht verloren
    if (frei.every((w) => kennt(w)) && klangAbstand(frei.join(""), streng.join("")) < 0.03) return null;   // beide Ohren sind sich einig, in Worten des Hauses : es bleibt
    if (!muster) { muster = new Map(); for (const s of [...saetze, ...ganzeSaetze()]) { const x = s.includes("{") ? s.split(" ").map(wort) : stelle(s.split(" ")); if (x.length < 3 || TAT.test(x[0].text) || !FRAGT.test(x[0].text) || x.some((y) => y.art === "{Z}")) continue; muster.set(x.map((y) => y.art).join(" "), x); } }
    const namen = t.filter((x) => x.art === "{P}" || x.art === "{O}"), zeit = t.filter((x) => x.art === "{T}").map((x) => x.text), roh = frei.join(""), hart = streng.join(""), laenge = grobKlang(roh).length;
    const zeiten = zeit.length && frei.join(" ").includes(zeit[0]) ? [zeit[0]] : [...new Set([...zeit, "heute", "morgen", "gestern", "diese woche", "nächste woche"])]; let best = null, zweiter = 9, anderer = "";
    for (const x of muster.values()) { const f = x.filter((y) => y.art === "{P}" || y.art === "{O}"); if (f.length !== namen.length || f.some((y, i) => y.art !== namen[i].art)) continue; const hatZeit = x.some((y) => y.art === "{T}"); if (!hatZeit && zeit.length && frei.join(" ").includes(zeit[0])) continue;   // eine gehörte Zeit geht nicht verloren
      if (x.filter((y) => y.art === "{T}").length > 1) continue;
      for (const z of hatZeit ? zeiten : [""]) { let i = 0; const l = x.map((y) => (y.art === "{T}" ? z : platz(y) ? namen[i++].text : y.text)), g = l.join(""), n = grobKlang(g).length; if (Math.abs(n - laenge) > 0.35 * laenge) continue;
        const a = klangAbstand(g, roh), b = klangAbstand(g, hart), w = (a + b) / 2; const satz = l.join(" "), kern = satz.replace(" heute", "").replace(" noch", "");   // mit oder ohne « heute » oder « noch » : dieselbe Frage, kein Zweifel
        if (!best || w < best.w) { if (best && best.kern !== kern) { zweiter = best.w; anderer = best.satz; } best = { w, a, b, satz, kern }; } else if (kern !== best.kern && w < zweiter) { zweiter = w; anderer = satz; } } }
    return best && best.w <= GANZ_NAH && Math.max(best.a, best.b) <= 0.36 && zweiter - best.w >= (best.b < 0.05 ? 0.03 : GANZ_VOR) ? { worte: best.satz.split(" "), abstand: best.w, geflickt: 9, fern: 0, frage: best.w > 0.15, anderer: zweiter - best.w < 0.12 ? anderer : "" } : null;
  }
  /** Ein langes Wort des Satzes, das im freien Hören an dieser Stelle ganz anders klang (« gestempelt », gehört « fisch stinkt »). */
  const fremdesWort = (streng, frei) => streng.some((q) => grobKlang(q.word).length >= 5 && klangAbstand(q.word, frei.filter((y) => Math.min(y.end, q.end) - Math.max(y.start, q.start) > 0.3 * Math.min(y.end - y.start, q.end - q.start)).map((y) => y.word).join("")) > 0.7);
  return function pruefe(streng, frei, { weit = 0.5, name = 0.62 } = {}) {
    const roh = frei.map((x) => x.word), hart = streng.map((x) => x.word), sicher = new Set(roh); const einig = roh.join(" ") === hart.join(" ");
    let t = stelle(hart), geflickt = 0, k = 0;
    //  Ein Name entscheidet, WER gemeint ist : er muss klingen wie das, was in genau diesen Sekunden frei gehört wurde.
    for (const x of t) { const w = streng.slice(k, k += x.text.split(" ").length); if (x.art !== "{P}" && !TAT.test(x.art)) continue; const da = frei.filter((y) => Math.min(y.end, w.at(-1).end) - Math.max(y.start, w[0].start) > 0.4 * Math.min(y.end - y.start, w.at(-1).end - w[0].start)).map((y) => y.word).join(""); x.fern = klangAbstand(x.text, da); if (x.fern > name) return null; }
     if (t.length < 3 || !t.every((x) => platz(x) || kennt(x.text))) return null;
    const t0 = t; while (falsch(t).length && geflickt < 2) { const b = nameFinden(t) || (einig ? null : flicken(t, sicher)); if (!b) return naechster(hart, roh, t0); t = b.t; geflickt++; }
    if (falsch(t).length) return naechster(hart, roh, t0);
    const worte = t.map((x) => x.text).join(" ").split(" "), abstand = klangAbstand(worte.join(""), roh.join(""));
    return abstand > (geflickt ? 0.4 : weit) ? naechster(hart, roh, t0) : { worte, abstand, geflickt, fern: Math.max(0, ...t.map((x) => x.fern || 0)), anderer: "", frage: FRAGT.test(t[0].text) && (geflickt ? abstand > 0.27 : abstand > 0.3 && fremdesWort(streng, frei)) };
  };
}
