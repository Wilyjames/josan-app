// ============================================================
//  PLANSPIEL · AU-6.8 (C2-PS-KONZEPT-ENTSCHEIDUNG-2, avec WENN-EINS et UEBERNEHMEN, 22.12.2026) — LA MÉMOIRE DES PROPOSITIONS (concept V2 15.1, 15.2).
//  « Une solution souvent proposée a été refusée plusieurs fois : retrouver les données et le contexte avant d'en tirer une règle. »
//  Chaque décision garde la situation, les possibilités comparées et le choix ; un refus garde aussi son motif. Tout vit dans le Verlauf de
//  l'app (une ligne par décision d'une personne, jamais par une simulation). Cas comparable = la même possibilité face aux mêmes sortes
//  d'événements ; ce qui était pareil et ce qui était autre est toujours dit. Aucune règle n'est changée d'ici. PUR : ni nom de personne, ni montant.
// ============================================================
import { kennzahlen, leerePosten } from "./wennEinsOptionen1222.js";
import { funktionText } from "../../v2/ansicht/szenarienEcht/modell.js";
import { stundenText } from "../../v2/kern/zeit.js";
import { ABLEHNUNG } from "./plan1222/hand/tagebuch.js";

const liste = (x) => (Array.isArray(x) ? x : []);
const txt = (v) => (v == null ? "" : String(v)).trim();
const einzig = (l) => [...new Set(l.map(txt).filter(Boolean))].sort((a, b) => a.localeCompare(b, "de"));
export { ABLEHNUNG };
export const GRUENDE = Object.freeze([
  ["team", "Passt nicht zum Team"], ["kunde", "Der Kunde will das nicht"], ["weg", "Der Weg ist zu weit"], ["aufwand", "Zu viel Aufwand"], ["stimmt_nicht", "Die Daten stimmen nicht"], ["anders", "Anders gelöst"],
].map((g) => Object.freeze(g)));
const GRUND = new Map(GRUENDE);
export const grundWort = (g) => GRUND.get(g) || "ohne Grund";

/** La situation d'un résultat de « Wenn? » : sortes d'événements, Baustellen touchées, fonctions qui manquent, heures non couvertes. */
export function lageVonWenn(b, ereignisse, r) {
  let funktionen = []; try { funktionen = einzig(leerePosten(r).map((p) => funktionText(p.funktion))); } catch { /* sans poste vide : rien */ }
  return { arten: einzig(liste(ereignisse).map((e) => e && e.art)), orte: einzig(liste(r && r.zeilen).map((z) => z.wo)).slice(0, 8), funktionen, offen: kennzahlen(b, r).verlust };
}
/** Ce qui était sur la table : les possibilités, leur nom et leurs heures ; `gewaehlt` = celle dont on décide. */
export const vorschlagVon = (gewaehlt, lage, optionen) => ({ option: gewaehlt, lage, alternativen: liste(optionen).slice(0, 3).map((o) => ({ id: o.id, name: o.name, offen: o.k.verlust, geaendert: o.k.geaendert, empfohlen: !!o.empfohlen })) });

/** La ligne du Verlauf d'un refus. */
export const ablehnungZeile = ({ vorschlag, name, grund, wer, rolle, ref, messung = null }) => ({ domaene: "system", aktion: "planspiel_vorschlag_abgelehnt", akteur: wer, rolle, ref, vorher: null, nachher: "abgelehnt",
  details: { titel: txt(name).slice(0, 120), grund: GRUND.has(grund) ? grund : null, vorschlag, ...(messung ? { messung } : {}) } });

/** Écrit le refus : UNE ligne au Verlauf de l'app, par les portes de la main commune ; aucun geste, aucun plan. Lève si l'app refuse. */
export async function ablehnen({ option, name, grund, lage, optionen, messung = null }, porten) {
  if (!GRUND.has(grund)) throw new Error("Grund fehlt");
  const wer = porten.wer(), logEreignis = porten.verlauf;
  return logEreignis({ aktion: "planspiel_vorschlag_abgelehnt", ...ablehnungZeile({ vorschlag: vorschlagVon(option, lage, optionen), name, grund, wer: wer.name, rolle: porten.profilName(wer.drole), ref: `${ABLEHNUNG}-${porten.jetzt().getTime().toString(36)}`, messung }) });
}

const datum = (iso) => { const d = new Date(iso); return Number.isNaN(d.getTime()) ? "Datum nicht gelesen" : d.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Europe/Berlin" }); };
const mal = (n) => (n === 1 ? "einmal" : `${n}-mal`);
const schnitt = (a, b) => liste(a).filter((x) => liste(b).includes(x)), rest = (a, b) => liste(a).filter((x) => !liste(b).includes(x));

/** Pareil / autre, entre un cas d'avant et celui d'aujourd'hui. */
export function vergleichText(damals, jetzt) {
  const gleich = [...schnitt(damals.orte, jetzt.orte), ...schnitt(damals.funktionen, jetzt.funktionen)], anders = [...rest(damals.orte, jetzt.orte), ...rest(damals.funktionen, jetzt.funktionen)];
  const h = typeof damals.offen === "number" ? `Damals ${stundenText(damals.offen)} ungedeckt, jetzt ${stundenText(jetzt.offen)}` : "Die Stunden von damals sind nicht gelesen.";
  return [gleich.length ? `Gleich: ${gleich.join(", ")}.` : "Andere Baustelle und andere Funktion.", gleich.length && anders.length ? `Damals auch: ${anders.join(", ")}.` : "", h].filter(Boolean).join(" ");
}

/**
 * Pur : ce que le Verlauf dit de CETTE possibilité dans des cas comparables (mêmes sortes d'événements). null : pas lu, ou jamais décidé.
 * → { abgelehnt, uebernommen, gruende: [{ text, n }], satz, zeilen: [{ id, wann, wort, grund, vergleich, sonst }] } (le plus proche d'abord)
 */
export function praezedenz(eintraege, lage, option) {
  if (!Array.isArray(eintraege)) return null;
  const zurueck = new Set(eintraege.filter((e) => e && /zurueck/.test(e.aktion) && e.nachher === "zurueck").map((e) => e.ref)), art = liste(lage.arten).join("+");
  const F = eintraege.filter((e) => { const v = e && !/zurueck/.test(e.aktion) && e.nachher !== "nichts" ? (e.details || {}).vorschlag : null; return v && v.option === option && v.lage && liste(v.lage.arten).join("+") === art; })
    .map((e) => { const v = e.details.vorschlag, nein = e.aktion === ABLEHNUNG, andere = liste(v.alternativen).filter((a) => a.id !== option);
      return { id: e.id, ts: e.ts, nein, grundKey: nein ? e.details.grund : null, naehe: schnitt(v.lage.orte, lage.orte).length * 2 + schnitt(v.lage.funktionen, lage.funktionen).length, wann: datum(e.ts),
        wort: nein ? "abgelehnt" : zurueck.has(e.ref) ? "übernommen, dann zurückgenommen" : "übernommen", grund: nein ? grundWort(e.details.grund) : "", vergleich: vergleichText(v.lage, lage),
        sonst: andere.length ? `Zur Wahl stand auch: ${andere.map((a) => `${a.name}${typeof a.offen === "number" ? ` (${stundenText(a.offen)} ungedeckt)` : ""}`).join(", ")}.` : "" }; });
  if (!F.length) return null;
  const nein = F.filter((x) => x.nein).sort((a, b) => String(b.ts).localeCompare(String(a.ts))), n = new Map(); for (const x of nein) n.set(x.grund, (n.get(x.grund) || 0) + 1);
  const gruende = [...n].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "de")).map(([text, k]) => ({ text, n: k })), ja = F.length - nein.length;
  const satz = [nein.length ? `In ähnlichen Fällen schon ${mal(nein.length)} abgelehnt, zuletzt am ${nein[0].wann}. ${gruende.map((g) => (g.n > 1 ? `${g.n} × ${g.text}` : g.text)).join(", ")}.` : "", ja ? `${nein.length ? "" : "In ähnlichen Fällen "}${nein.length ? `${mal(ja)[0].toUpperCase()}${mal(ja).slice(1)}` : mal(ja)} übernommen.` : "",
    nein.length > 1 ? "Schau dir die Fälle an, bevor du daraus eine Regel machst. Von selbst ändert sich nichts." : ""].filter(Boolean).join(" ");
  return { abgelehnt: nein.length, uebernommen: ja, gruende, satz, zeilen: F.sort((a, b) => b.naehe - a.naehe || String(b.ts).localeCompare(String(a.ts))).map(({ id, wann, wort, grund, vergleich, sonst }) => ({ id, wann, wort, grund, vergleich, sonst })) };
}
