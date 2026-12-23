// ============================================================
//  PLANSPIEL · L13 P-FICHE-VERTRAG (compte 3, 21.12.2026, ordre n°138) — sous « Stand » de chaque fiche (O7, onglet « Was ist
//  das? »), deux lignes de plus, en MOTS (la ville remplace tout chiffre des « fakten » par « nicht gelesen ») :
//   · §16.3 « Vertragsprüfung der Woche » : le contrôle des contrats de données de TOUS les ensembles que la Lage tient
//     (anschluss/vertragEcht.js#lageVertragAlle : Einsätze, Quellen, Zuordnungen, Material-Slots, Szenarien, Entscheidungen,
//     Messungen) sur le calcul de la semaine réelle que l'app a déjà fait (anschluss/echt.js#lauf sur l'état du relais
//     appStand, le même que les Quartiere E5). Lecture : concept:v2_vertrag_alle_1220 ; AUS → « nicht gelesen · Lesung aus ».
//     La priorité contractuelle et l'échéance vivent dans le contrat client (Projekte, refusé) : « nicht gelesen ».
//   · §16.4 « Rechenzeit der Woche » : le temps du calcul de la semaine, MESURÉ ici (performance.now autour de `lauf`) ;
//     résultat déjà en cache → « aus dem Zwischenspeicher » ; rien à calculer → « nicht gemessen ». Avec
//     concept:v2_teil_neuberechnung_1220 AN : ce que le dernier calcul a refait et repris (teilRechnen1220.js#teilStand).
//  Clé planspiel:fiche_vertrag_1221, livrée AUS : host/leser.js#ficheLeser rend LA MÊME fonction, rien n'est chargé (octet).
//  Branchement : host/leser.js (appDaten.jsx est figé par ses bancs de lignes, règle repli) ; seulement « Jetzt » (sans zeitraum).
//  Données réelles seulement (concept:v2_echte_daten_1217 AN) ; sinon « nicht gelesen ». Aucun nom, aucun montant, aucun
//  identifiant, aucune donnée de paie. Rien n'est écrit.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js"; import { ohneQuelle } from "../../../lib/keineQuelle1221.js";   // fix:keine_quelle_1221 (AUS : le texte tel quel)
import { prioritaetLesenAn, prioritaetLesen } from "./vertragPrioritaet1222.js";   /* C2 22.12 : Vertragspriorität lue (AUS : rien) */

export const FICHE_VERTRAG_SCHALTER = "planspiel:fiche_vertrag_1221";
const ECHTE_DATEN = "concept:v2_echte_daten_1217", VERTRAG_ALLE = "concept:v2_vertrag_alle_1220", TEIL = "concept:v2_teil_neuberechnung_1220";
const sicher = (an, k) => { try { return an(k) === true; } catch { return false; } };

export const NG = "nicht gelesen";
export const AUS_TEXT = "nicht gelesen · Lesung aus";
export const ZEILE = Object.freeze({ vertrag: "Vertragsprüfung der Woche", prioritaet: "Vertragspriorität", zeit: "Rechenzeit der Woche", teil: "Neu gerechnet" });
export const PRIORITAET_TEXT = "steht im Kundenvertrag (Projekte): nicht gelesen";

/** La clé « an » strict (toute erreur → AUS). */
export const ficheVertragAn = (an = schalterAn) => sicher(an, FICHE_VERTRAG_SCHALTER);

const ENSEMBLES = Object.freeze([["engagement", "Einsätze"], ["fakt", "Quellen"], ["relation", "Zuordnungen"], ["slot", "Material-Slots"],
  ["szenario", "Szenarien"], ["operation", "Entscheidungen"], ["messung", "Messungen"]]);
const FELD_WORT = Object.freeze({ projekt: "Projekt", posten: "Posten", frist: "Frist", prioritaet: "Priorität", kommerziell: "kaufmännischer Stand",
  qualitaet: "Qualität", sichtbarkeit: "Sichtbarkeit", multiplizitaet: "Anzahl", beleg: "Beleg", nachlauf: "Nachlauf", annahmen: "Annahmen",
  eltern: "Ausgangsvariante", antwort: "Antwort", wiederaufnahme: "Wiederaufnahme", fehlend: "fehlende Werte", konkurrierend: "konkurrierende Werte",
  wirtschaftreferenz: "wirtschaftlicher Bezug", volumen: "Volumen", kapazitaet: "Kapazität", segment: "Zeitraum", version: "Version" });
const DOMAENE_WORT = Object.freeze({ personal: "Personal", fahrzeug: "Fahrzeuge", betten: "Betten", material: "Material" });

/** Un ensemble du contrôle (lageVertragAlle) → des mots : vollständig | unvollständig (fehlt: …) | keine Einträge | nicht gelesen. */
export function ensembleWort(e) {
  if (!e || typeof e !== "object" || !Number.isInteger(e.geprueft)) return NG;
  if (e.geprueft === 0) return "keine Einträge";
  if (e.vollstaendig === e.geprueft) return "vollständig";
  const felder = [...new Set(Object.keys(e.fehlt || {}).map((f) => FELD_WORT[String(f).toLowerCase()] || "weitere Angaben"))];
  return felder.length ? `unvollständig (es fehlt: ${felder.slice(0, 3).join(", ")}${felder.length > 3 ? " und mehr" : ""})` : "unvollständig";
}

/** §16.3 (pur) : le résultat de lageVertragAlle → une phrase sans chiffre. */
export function vertragText(alle) {
  if (!alle || typeof alle !== "object") return NG;
  return ENSEMBLES.map(([k, n]) => `${n} ${ensembleWort(alle[k])}`).join(" · ");
}

/** §16.4 (pur) : un temps mesuré (ms) → des mots ; `zwischenspeicher` : le résultat existait déjà. */
export function zeitText(ms, { zwischenspeicher = false } = {}) {
  if (zwischenspeicher) return "aus dem Zwischenspeicher, nicht neu gerechnet";
  if (!Number.isFinite(ms) || ms < 0) return "nicht gemessen";
  if (ms < 1000) return "gemessen: unter einer Sekunde";
  if (ms < 10000) return "gemessen: einige Sekunden";
  return "gemessen: länger als zehn Sekunden";
}

/** §16.4 (pur) : teilStand() → des mots ; rien → null. */
export function teilText(t) {
  if (!t || !Array.isArray(t.neu) || !Array.isArray(t.uebernommen) || (!t.neu.length && !t.uebernommen.length)) return null;
  const w = (l) => [...new Set(l.map((d) => DOMAENE_WORT[d] || "weitere"))].join(", ");
  return [t.neu.length ? `neu: ${w(t.neu)}` : "", t.uebernommen.length ? `übernommen: ${w(t.uebernommen)}` : ""].filter(Boolean).join(" · ");
}

/** Les modules lus à la demande (portes des bancs).
 *  FIX 1221 (K-PS-FIX-PROD) : ce fichier n'est pas un hôte V2_HOSTS → il n'importe plus la V2. Le relais (appStand) et le calcul
 *  (echt.js#lauf, laufBereit) passent par l'hôte INSCRIT innenMotor.jsx (MONTAGE_LESER.quartiere, mêmes cibles). Le contrôle des
 *  contrats (vertragEcht.js) et la Teil-Neuberechnung (teilRechnen1220.js) n'ont aucun hôte inscrit : « nicht verfügbar » (BLOQUÉ). */
export const NICHT_VERFUEGBAR = "nicht verfügbar";
export const LADEN = () => import("./innenMotor.jsx").then((I) => I.MONTAGE_LESER.quartiere())
  .then((q) => ({ stand: q.stand, lauf: q.laufen, laufBereit: q.bereit }));
/** HÔTES (21.12, autorisation du Chef, LISTE-BLOQUE-HOTES-1221) : ce fichier est inscrit dans V2_HOSTS → anschluss/appStand.js,
 *  echt.js, teilRechnen1220.js, vertragEcht.js. Clé fix:planspiel_l13_ecrans_v2_1221 (livrée AUS, pas de ligne dans plan.js) :
 *  AUS = LADEN ci-dessus (rien de la V2 importé par ce fichier, mêmes mots) ; AN = LADEN_V2 : les quatre modules lus directement
 *  (import() dynamique, seulement sous la clé) → « Vertragsprüfung der Woche » et « Neu gerechnet » réels (leurs clés de lecture). */
export const ECRANS_V2_SCHALTER = "fix:planspiel_l13_ecrans_v2_1221";
export const ecransV2An = (an = schalterAn) => sicher(an, ECRANS_V2_SCHALTER);
export const LADEN_V2 = () => Promise.all([import("../../v2/anschluss/appStand.js"), import("../../v2/anschluss/echt.js"), import("../../v2/anschluss/vertragEcht.js"), import("../../v2/anschluss/teilRechnen1220.js")])
  .then(([A, E, V, T]) => ({ stand: A.appStand, lauf: E.lauf, laufBereit: E.laufBereit, lageVertragAlle: V.lageVertragAlle, teilStand: T.teilStand }));
const jetztMs = () => (typeof performance !== "undefined" && performance.now ? performance.now() : Date.now());

/**
 * La lecture (async, une fois par lecture de l'hôte) → { vertrag, prioritaet, zeit, teil } : des MOTS seulement.
 * `an` : lecteur de clés ; `laden` : les modules ; `uhr` : l'horloge de MESURE.
 */
export async function ficheVertragLesen({ heute = "", an = schalterAn, laden: laden0 = null, uhr = jetztMs, prioritaetLeser = prioritaetLesen } = {}) {
  // C2 22.12 (planspiel:konzept_auftrag_daten_1222) : AN → la priorité lue du contrat client (vertragPrioritaet1222.js) ; AUS → le texte d'hier.
  const PRIORITAET = prioritaetLesenAn(an) ? await prioritaetLeser() : ohneQuelle(PRIORITAET_TEXT);
  const laden = laden0 || (ecransV2An(an) ? LADEN_V2 : LADEN);
  const leer = (z = NG) => ({ vertrag: z, prioritaet: PRIORITAET, zeit: "nicht gemessen", teil: sicher(an, TEIL) ? NG : AUS_TEXT });
  if (!sicher(an, ECHTE_DATEN)) return leer();
  const M = await Promise.resolve().then(laden).catch(() => null);
  if (!M) return leer();
  const s = (() => { try { return M.stand(); } catch { return null; } })();
  if (!s) return leer();
  const r = (() => { try { const zw = !!M.laufBereit(s, { heute }); const t0 = uhr(); const l = M.lauf(s, { heute }); return { zw, l, ms: uhr() - t0 }; } catch { return null; } })();
  if (!r) return leer();
  const { l, ms, zw } = r;
  let vertrag = AUS_TEXT;
  if (sicher(an, VERTRAG_ALLE)) { if (typeof M.lageVertragAlle !== "function") vertrag = NICHT_VERFUEGBAR; else { try { vertrag = vertragText(M.lageVertragAlle(l, {})); } catch { vertrag = NG; } } }
  let teil = AUS_TEXT;
  if (sicher(an, TEIL)) { if (typeof M.teilStand !== "function") teil = NICHT_VERFUEGBAR; else if (zw) teil = "nichts, Ergebnis aus dem Zwischenspeicher"; else { try { teil = teilText(M.teilStand()) || NG; } catch { teil = NG; } } }
  return { vertrag, prioritaet: PRIORITAET, zeit: zeitText(ms, { zwischenspeicher: zw }), teil };
}

/** L'enveloppe du lecteur de fiches : sous « Stand » (« Was ist das? »), les lignes de `w`. Sans `w` : le lecteur tel quel. */
export function ficheVertragUm(leser, w) {
  if (typeof leser !== "function" || !w) return leser;
  const zeilen = [[ZEILE.vertrag, w.vertrag], [ZEILE.prioritaet, w.prioritaet], [ZEILE.zeit, w.zeit], ...(w.teil ? [[ZEILE.teil, w.teil]] : [])];
  const cache = new Map();
  return (element) => {
    if (cache.has(element)) return cache.get(element);
    const r = leser(element);
    const was = r && r.reiter && r.reiter.was;
    const neu = was && typeof was === "object" ? { ...r, reiter: { ...r.reiter, was: { ...was, fakten: [...zeilen, ...(Array.isArray(was.fakten) ? was.fakten : [])] } } } : r;
    cache.set(element, neu);
    return neu;
  };
}

/**
 * Le branchement dans host/leser.js#ficheLeser : clé AUS → `leser` lui-même (même fonction, rien lu). AN → la lecture part
 * (async) ; tant qu'elle n'est pas arrivée, la fiche d'hier ; ensuite l'enveloppe, et la ville est repeinte (`malen`).
 */
export function ficheVertragSpaet(leser, { heute = "", an = schalterAn, lesen = ficheVertragLesen, malen = null } = {}) {
  if (typeof leser !== "function" || !ficheVertragAn(an)) return leser;
  let um = null;
  Promise.resolve().then(() => lesen({ heute, an })).then((w) => { um = ficheVertragUm(leser, w); if (typeof malen === "function") { try { malen(); } catch { /* ville quittée */ } } }, () => { /* la fiche d'hier */ });
  return (element) => (um ? um(element) : leser(element));
}
