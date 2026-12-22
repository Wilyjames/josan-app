// ============================================================
//  PLANSPIEL 1222 · K10 — « DAS UNTERNEHMEN VERBESSERN » (concept V2 1.2, 8.5, 13.4).
//  Entrée : les manques des semaines déjà chargées par l'app, la semaine lue, l'horizon (30 ou 90 jours).
//  Sortie : un choix argumenté entre Umorganisation, Schulung, Reservekapazität et Investition.
//  Moteurs : v2/anschluss/echt.js#laufVorbereiten (lecture sans calcul), v2/modell/entscheidung.js#wiederkehr,
//  v2/ansicht/inverse/reelWelt.js#strategieReal, v2/modell/verbessern.js#verbesserungWaehlen. PUR : rien n'est écrit.
//  Une cause ne compte que prouvée ; une prévision non mesurée est dite « nicht gemessen » ; jamais « optimal ».
// ============================================================
import { laufVorbereiten, montagVon } from "../../../../v2/anschluss/echt.js";
import { wiederkehr } from "../../../../v2/modell/entscheidung.js";
import { verbesserungWaehlen, KATEGORIEN } from "../../../../v2/modell/verbessern.js";
import { strategieReal } from "../../../../v2/ansicht/inverse/reelWelt.js";
import { funktionText } from "../../../../v2/ansicht/szenarienEcht/modell.js";
import { plusTage, tagVon } from "../../../../v2/kern/index.js";
import { std } from "./dienst.js";

const liste = (x) => (Array.isArray(x) ? x : []);
export const HORIZONTE = Object.freeze([30, 90]), MAX_WOCHEN_ZURUECK = 8;
const LUECKE = "Posten ohne Person";
const datum = (iso) => { const [y, m, d] = iso.split("-"); return `${d}.${m}.${y}`; };

/** Les semaines chargées à relire : les 8 dernières et celles à venir, la plus ancienne d'abord. */
export function wochenZumLesen(stand, heute) {
  const M = new Map(); for (const w of liste(stand && stand.weeks)) { const mo = montagVon(w); if (mo && mo >= plusTage(heute, -7 * MAX_WOCHEN_ZURUECK - 6)) M.set(mo, w); }
  return [...M].sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([mo, week]) => ({ mo, week }));
}
/** Les postes sans personne au plan d'une semaine (lecture seule, aucun calcul d'équipe) : [{ id, art, objekt, zeit, wo, minuten }]. */
export function lueckenDerWoche(stand, { mo, week }, { heute, lesen = laufVorbereiten }) {
  const v = lesen({ ...stand, week }, { heute }), a = v.hit ? v.hit.wert.a : v.a, bis = plusTage(mo, 6), out = [];
  const voll = new Map(); for (const z of liste(a.eingabe.zuteilungen)) { const k = `${z.engagementId}|${z.rolle}`; voll.set(k, (voll.get(k) || 0) + 1); }
  let posten = 0;
  for (const b of liste(a.eingabe.bedarfe)) { const tag = tagVon(b.segment.von); if (tag < mo || tag > bis) continue;
    for (const p of liste(b.posten)) { const n = Number(p.anzahl) || 0; posten += n; const fehlt = n - (voll.get(`${b.engagementId}|${p.funktion}`) || 0);
      for (let i = 0; i < fehlt; i++) out.push({ id: `${b.engagementId}|${p.funktion}|${i}`, art: LUECKE, objekt: p.funktion, zeit: b.segment.von, minuten: b.segment.bis - b.segment.von }); } }
  return { mo, posten, luecken: out };
}
/** Ce qui revient : par fonction, dans combien de semaines un poste est resté sans personne. */
export function wiederkehrend(L, { jetzt, maengel = [] }) {
  const alle = L.flatMap((x) => x.luecken), knapp = new Set(liste(maengel).flatMap((m) => liste(m.funktionen)));
  return wiederkehr(alle.map((e) => ({ ...e, geloest: e.zeit < jetzt }))).map((w) => { const code = w.objekt, wochen = L.filter((x) => x.luecken.some((e) => e.objekt === code)).length, belegt = knapp.has(code);
    return { ...w, code, funktion: funktionText(code), wochen, einstufung: wochen > 1 ? "wiederkehrend" : "neu", signatur: `${LUECKE}: ${funktionText(code)}`, belegt,
      ursache: { belegt }, ursacheKnoten: `funktion:${code}` }; }).sort((a, b) => b.wochen - a.wochen || b.anzahl - a.anzahl || (a.code < b.code ? -1 : 1));
}
/** Ce que la semaine lue gagnerait sans embaucher : les équipes que des personnes déjà là compléteraient. */
export function umorganisation(dienst, heute) {
  const Z = dienst.zeilen.filter((z) => z.posten.some((p) => p.wer && !p.fest) && z.posten.every((p) => p.wer) && z.domaenen.every((d) => d.stand !== "fehlt")), minuten = Z.reduce((n, z) => n + z.minuten, 0);
  return { zahl: Z.length, minuten, option: { id: "U", art: "umorganisation", label: "Eigene Leute anders einteilen", gewonnenMinuten: minuten, verfuegbarAb: heute, kosten: { betrag: null }, annahmen: ["die vorgeschlagenen Personen sagen zu. Gerechnet ist nur die gelesene Woche"] } };
}
const TEXT = { umorganisation: "Eigene Leute anders einteilen", schulung: "Eigene Leute schulen", einstellung: "Jemanden einstellen", langzeitmiete: "Fahrzeug oder Gerät dauerhaft mieten" };
const sauber = (t) => String(t).replace(/(\d{4})-(\d{2})-(\d{2})/g, "$3.$2.$1").replace(/ — /g, ", ").replace(/\.$/, "");
/**
 * Le choix. `s` = la semaine lue avec `dienst` ; `L` = lueckenDerWoche par semaine ; `eingabe` = { horizont, funktion, einstellen, schulen }.
 */
export function verbesserungRechnen(s, L, eingabe, { strategie = strategieReal, profil = null } = {}) {
  const W = wiederkehrend(L, { jetzt: s.jetzt, maengel: s.dienst.maengel }), funktion = eingabe.funktion || (W[0] && W[0].code) || null;
  const optionen = [{ id: "E", art: "einstellung", ab: 42, anzahl: eingabe.einstellen, annahme: "Suche, Auswahl und Kündigungsfrist dauern 6 Wochen" }, { id: "S", art: "schulung", ab: 14, anzahl: eingabe.schulen, annahme: "die Schulung dauert 2 Wochen" }].filter((o) => o.anzahl > 0);
  const r = strategie(s.stand, { heute: s.heute, horizontTage: eingabe.horizont, optionen, funktion, rolle: profil }), U = umorganisation(s.dienst, s.heute);
  if (!r.gelesen) return { gelesen: false, grund: r.grund };
  const alle = [...r.ergebnis.optionen, ...(U.zahl ? [U.option] : [])], w = verbesserungWaehlen({ strategie: { ...r.ergebnis, optionen: alle }, wiederkehrend: W.map((x) => ({ ...x, signatur: x.funktion })), prognose: null });
  const fehlt = { umorganisation: "In der gelesenen Woche gibt es keinen offenen Posten, den eigene Leute schließen", langzeitmiete: "Nicht gerechnet: der Bedarf an Fahrzeugen und Geräten über diese Zeit ist nicht gelesen", schulung: "Nicht gerechnet: keine Person gewählt", einstellung: "Nicht gerechnet: keine Person gewählt" };
  const wege = Object.keys(KATEGORIEN).map((art) => { const o = alle.find((x) => x.art === art), k = w.kategorien.find((x) => x.art === art) || {};
    return { art, name: KATEGORIEN[art], titel: TEXT[art], da: !!o, platz: k.platz || null, gewinn: o ? o.gewonnenMinuten : null, gewinnText: !o ? "nicht gerechnet" : o.gewonnenMinuten > 0 ? `${std(o.gewonnenMinuten)} mehr Dienst möglich ab ${datum(o.verfuegbarAb)}` : `kein zusätzlicher Dienst in ${art === "umorganisation" ? "der gelesenen Woche" : `den nächsten ${eingabe.horizont} Tagen`}`,
      fuer: o ? liste(k.fuer).map(sauber) : [], gegen: o ? liste(k.gegen).map(sauber) : [fehlt[art]], kosten: o && o.kosten && typeof o.kosten.betrag === "number" ? o.kosten.text : "nicht gemessen" }; }).sort((a, b) => (a.platz || 9) - (b.platz || 9));
  const e = w.empfehlung && wege.find((x) => x.name === w.empfehlung.kategorie);
  return { gelesen: true, funktion, funktionText: funktion ? funktionText(funktion) : "", wiederkehrend: W, wege, empfehlung: e ? e.titel : null, stand: w.stand,
    satz: e ? `${e.titel}: ${e.gewinnText}.` : "Keiner der gerechneten Wege bringt mehr Dienst. Es gibt hier nichts zu empfehlen.",
    gewissheit: "Das bleibt eine Annahme: wie gut solche Rechnungen bisher trafen, ist nicht gemessen.",
    fehltWochen: liste(r.wochen && r.wochen.fehlt).map(datum), gelesenWochen: L.length };
}
