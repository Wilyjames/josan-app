// ============================================================
//  PLANSPIEL · PLAN 1222 · DINGE — LA LAGE D'UNE SCHICHT EN UNE FICHE COURTE (audit du Chef 22.12, §3 et §4). PUR.
//   « Baustelle A · Montag 06:00–13:30 · 7,5 Std. offen. Ersatz fehlt. Rückmeldung bis 05:48. Zuständig ist die Einsatzleitung. »
//   « 7,5 Std. noch nicht bestätigt · Frist überschritten · Einsatzleitung »
//  Trois choses différentes, jamais confondues : le poste est VIDE (ou refusé) ; la réponse n'est PAS ARRIVÉE à temps ; elle peut
//  encore arriver. Une seule action. Et les quatre comptes, à part : postes, groupes de besoin, personnes, heures.
// ============================================================
import { txt, liste, zahl, minuten, std, anzahl, NG, datum } from "./_form.js";
import { ANTWORT, istFrei, zeitpunkt } from "./antwort.js";
import { istGelaufen } from "./graph.js";

const WT = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
export const tagName = (iso) => (/^\d{4}-\d{2}-\d{2}/.test(txt(iso)) ? WT[new Date(`${iso.slice(0, 10)}T12:00:00Z`).getUTCDay()] : NG);
export const ZUSTAENDIG = "Einsatzleitung";
const STUFE = { leer: 5, nein: 5, abwesend: 5, spaet: 4, geaendert: 3, unsicher: 3, ungesendet: 2, unbekannt: 1, wartet: 1 };

/** Chaque poste de la Schicht, avec SES heures : une personne absente et le poste vide qu'elle laisse sont le même poste, une fois. */
export function postenLage(s) {
  const eins = liste(s.einsaetze), frei = new Set(eins), laenge = zahl(s.von) != null && zahl(s.bis) != null ? (s.bis - s.von) / 60 : null;
  const muster = eins.map((e) => zahl(e.stunden)).filter((x) => x > 0).sort((a, b) => b - a)[0] ?? laenge;
  const nimm = (f) => { for (const e of frei) if (f(e)) { frei.delete(e); return e; } return null; };
  const gruppe = (x) => txt(x).split(/\s+/)[0] || "Funktion";
  const ergebnis = liste(s.posten).map((p, nr) => {
    const wer = p.person || p.fehlt || null, e = wer ? nimm((x) => x.person === wer) || nimm((x) => x.person == null && gruppe(x.funktion) === gruppe(p.funktion)) : null;
    const kopf = { nr, funktion: txt(p.funktion) || "Funktion", gruppe: gruppe(p.funktion), person: wer, stunden: e && zahl(e.stunden) != null ? e.stunden : muster, antwort: (e && e.antwort) || null, geschaetzt: !e, kandidaten: Array.isArray(p.kandidaten) && !!(p.zelle || (e && e.zelle)), bis: zahl(p.antwortBis) };
    if (!p.person) return { ...kopf, art: "leer" };
    const st = e && e.stufen ? e.stufen[3] : null;
    if (e && e.stufen && e.stufen[4] === "ja") return { ...kopf, art: "ja" };
    if (st === "ja") return { ...kopf, art: "ja" };
    return { ...kopf, art: kopf.antwort && kopf.antwort.art !== "ja" ? kopf.antwort.art : "unbekannt" };
  });
  return ergebnis;
}
const summe = (l) => l.reduce((n, p) => n + minuten(p.stunden), 0) / 60;
const schlimmste = (l) => l.reduce((a, b) => (STUFE[b.art] > STUFE[a.art] ? b : a));
const frueheste = (l) => l.map((p) => (p.antwort ? p.antwort.frist : null)).filter((x) => x != null).sort((a, b) => a - b)[0] ?? null;

export function schichtLage(s, { jetzt = null } = {}) {
  if (!s) return null;
  const l = postenLage(s), offen = l.filter((p) => p.art !== "ja"), zeiten = liste(s.einsaetze).map((e) => e.antwort).find((a) => a && a.beginn != null) || {};
  const beginn = zahl(s.beginnMs) ?? zeiten.beginn ?? null, ende = zahl(s.endeMs) ?? zeiten.ende ?? null;
  const kopf = [txt(s.baustelle) || "Baustelle ohne Namen", `${tagName(s.datum)}${s.zeit ? ` ${s.zeit}` : ""}`];
  if (!offen.length || istGelaufen(s)) return { ruhig: true, kopf, posten: l, offen: [], stunden: 0, zeile: null, saetze: [], aktion: null, vorbei: false };
  const leer = offen.filter((p) => p.art === "leer" || istFrei(p.art)), schuld = leer.length ? leer : offen, h = summe(schuld), x = schlimmste(schuld);
  const vorbei = jetzt != null && ende != null && jetzt > ende, laeuft = !vorbei && jetzt != null && beginn != null && jetzt >= beginn;
  const saetze = [], zust = `Zuständig ist die ${ZUSTAENDIG}.`;
  let zeile, aktion;
  if (leer.length) {
    const abs = leer.filter((p) => p.art === "nein").length, weg = leer.filter((p) => p.art === "abwesend").length, bis = leer.map((p) => p.bis).filter((t) => t != null).sort((a, b) => a - b)[0] ?? beginn;   // après le début, une réponse ne sert plus
    saetze.push(`${kopf.join(" · ")} · ${std(h)} offen.`, vorbei ? "Der Posten blieb leer." : "Ersatz fehlt.");
    if (abs) saetze.push(`${anzahl(abs, "Person hat", "Personen haben")} abgesagt.`);
    if (weg) saetze.push(`${anzahl(weg, "Person ist", "Personen sind")} abwesend gemeldet.`);
    if (!vorbei) saetze.push(laeuft ? "Die Schicht hat schon begonnen." : bis == null ? `Rückmeldung bis: ${NG}.` : `Rückmeldung bis ${zeitpunkt(bis, s.datum)}.`);
    saetze.push(zust);
    zeile = `${std(h)} offen · ${vorbei ? "Posten blieb leer" : "Ersatz fehlt"} · ${ZUSTAENDIG}`;
    // la référence du poste manque (aucun candidat jugé, ou aucune case dans le plan) : on ne dit pas « niemand da », on envoie corriger, et on dit ce qui sera refait
    aktion = vorbei || !leer.some((p) => p.kandidaten) ? { art: "wochenplan", text: "Schicht im Wochenplan prüfen", danach: vorbei ? null : "Der Posten ist im Plan nicht eindeutig. Sobald er dort stimmt, wird der Ersatz neu gesucht." } : { art: "ersatz", text: "Ersatz prüfen", nr: leer.find((p) => p.kandidaten).nr, danach: null };
  } else {
    const f = frueheste(offen.filter((p) => p.art === x.art)), wort = x.art === "wartet" && f != null ? `Rückmeldung bis ${zeitpunkt(f, s.datum)}` : ANTWORT[x.art] || ANTWORT.unbekannt;
    zeile = `${std(h)} noch nicht bestätigt · ${wort} · ${ZUSTAENDIG}`;
    saetze.push(`${kopf.join(" · ")} · ${std(h)} noch nicht bestätigt.`);
    if (x.art === "spaet") saetze.push(`Es ist keine Antwort da. Die Frist lief bis ${zeitpunkt(f, s.datum)}.`);
    else if (x.art === "wartet") saetze.push(f != null ? `Rückmeldung bis ${zeitpunkt(f, s.datum)}.` : "Die Antwort steht noch aus.");
    else saetze.push(`${{ ungesendet: "Der Plan ist noch nicht gesendet, niemand konnte antworten", geaendert: "Der Plan wurde nach der Zusage geändert, die neue Zusage fehlt", unsicher: "Die Person ist sich nicht sicher", unbekannt: `Ob eine Antwort da ist: ${NG}` }[x.art]}.`);
    saetze.push(vorbei ? "Der Posten war besetzt. Die Stunden sind nicht verloren, die Bestätigung fehlt." : "Der Posten ist besetzt. Die Stunden sind nicht verloren.", zust);
    aktion = x.art === "ungesendet" ? { art: "wochenplan", text: "Plan im Wochenplan senden", danach: null } : { art: "antwort", text: "Antwort klären", nr: x.nr, danach: null };
  }
  return { ruhig: false, kopf, posten: l, offen, leer: leer.length, stunden: h, art: leer.length ? "leer" : x.art, zeile, saetze, aktion, vorbei, laeuft, datum: datum(s.datum) };
}

/** Les quatre comptes de l'audit §5, chacun son mot. Un poste touché par trois causes reste UN poste et SES heures, une fois. */
export function vierZahlen(schichten, { jetzt = null, bedarfGelesen = true } = {}) {
  const posten = [], gruppen = new Set(), personen = new Set(); let min = 0;
  const kommend = schichten.filter((s) => !(jetzt != null && zahl(s.endeMs) != null && jetzt > s.endeMs)), ab = kommend.length > 0 && kommend.length < schichten.length;
  for (const s of kommend.length ? kommend : schichten) {
    if (istGelaufen(s)) continue;
    for (const p of postenLage(s)) {
      if (p.art === "ja") continue;
      min += minuten(p.stunden);
      if (p.art === "leer" || istFrei(p.art)) { posten.push(p); gruppen.add(`${s.id}|${p.gruppe}`); }
      if (p.person) personen.add(p.person);
    }
  }
  const z = (x) => (bedarfGelesen ? x : null);
  return { ab, posten: z(posten.length), gruppen: z(gruppen.size), personen: personen.size, stunden: min / 60 };
}
