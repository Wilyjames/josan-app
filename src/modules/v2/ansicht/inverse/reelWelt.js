// ============================================================
//  V2 · ÉCRANS · inverse/reelWelt.js (C2-INVERSE-REEL, I9, 19.12.2026) — LE JUMEAU INVERSÉ ET LA STRATEGIE GF SUR LE
//  PLAN RÉEL DÉJÀ LU (concept 8.1, 8.5 ; AUDIT-08, lots proposés n° 2 et 4). Modèle PUR de l'écran InverseEcht.jsx.
//  Chaîne, toute existante sauf `angespanntesteNacht` :
//    appStand() (le plan que l'app a déjà chargé : weeks, sd, verf — clé concept:v2_echte_daten_1217)
//      → ziel/lesen/realZustand.js (mandat de rejeu + état, juge R-B sans paie)
//      → ziel/angespannt.js (la nuit la plus tendue de la semaine → PROPOSITION de perturbation du mandat)
//      → ziel/varianten.js `zielSuche` (référence, sparsam, robust)  ·  ziel/strategie.js `strategieVergleich` (GF)
//      → ziel/rahmen.js `betraegeFuer` (montants : chefin et master seulement).
//  Une source absente → « nicht gelesen », jamais 0 ni une valeur supposée. Aucun nom (identifiants R-B, comptes).
//  PUR : aucune horloge (`heute` est passé), aucun réseau, aucune écriture ; `schreibt: false`.
// ============================================================
import { realZustand } from "../../ziel/lesen/realZustand.js";
import { angespanntesteNacht, TAGE_STANDARD } from "../../ziel/angespannt.js";
import { sucheFuer } from "../haus/hausSchalter.js"; import { sucheMitPraeferenzen, praeferenzenFuer } from "../../szenario/praeferenzen1220.js"; import { praeferenzenRpcLesen } from "./praeferenzenTor1220.js";   // 7.3 (concept:v2_praeferenzen_1220) : AUS = le mandat d'hier, même objet
import { strategieVergleich } from "../../ziel/strategie.js";
import { betraegeFuer, BETRAEGE_STANDARD } from "../../ziel/rahmen.js"; import { betraegeDarf } from "./reelSchalter.js";   // fix:rollen_recht_1219 : porte des montants (AUS : BETRAEGE_STANDARD)
import { rangReihenfolge } from "../../ziel/abwaegungRang.js";
import { mittelImHorizont, echtMitAllem, zustandMitMitteln, zielMittelSucheAn, mittelMitTeam, langzeitmieteRechnen } from "./alleQuellen1224.js";   // JUMEAU-3 24.12 (zwilling:ziel_alle_quellen_1224 ; AUS : null, le calcul d'hier)
import { kriseReserveAn, echteQuellen } from "./kriseReserve1222.js";   // fix:krise_reserve_echt_1222 (AUS : null, le calcul d'hier)
import { plusTage, berlinTeile, stundenText } from "../../kern/index.js"; import { zielSatzAn, satzAusPlan } from "./satz1222.js";   // fix:zielsuche_satz_1222

/** Délais par défaut des options GF : ceux de l'écran Strategie (strategieWelt.js STANDARD_OPTIONEN, fiche
 *  concept-v2-inverse-1219.md) — affichés comme hypothèses, modifiables par boutons. Location et réorganisation : les
 *  véhicules et les sites ne sont pas lus dans le plan → non proposées (« nicht gelesen »). */
export const ECHT_OPTIONEN = Object.freeze([
  Object.freeze({ id: "E", art: "einstellung", ab: 42, anzahl: 1, annahme: "Annahme: Suche, Auswahl und Kündigungsfrist dauern 6 Wochen." }),
  Object.freeze({ id: "S", art: "schulung", ab: 14, anzahl: 2, annahme: "Annahme: die Schulung dauert 2 Wochen." }),
]);
/** JUMEAU-3 24.12 (zwilling:ziel_mittel_suche_1224 ; AUS : ECHT_OPTIONEN, comme hier) : la Langzeitmiete entre dans les options, calculée par le
 *  moteur des véhicules. Délai par défaut : 7 jours, celui de l'Übung (strategieWelt.js) ; il se change sur la carte. */
export const OPTION_MIETE = Object.freeze({ id: "M", art: "langzeitmiete", ab: 7, anzahl: 1, annahme: "Annahme: das Mietfahrzeug ist ab diesem Tag da. Der Vermieter hat es noch nicht bestätigt." });
export const echtOptionen = (basis = ECHT_OPTIONEN, an = zielMittelSucheAn) => (an() ? [...basis, OPTION_MIETE] : basis);
export const NICHT_GELADEN = "nicht gelesen: der Wochenplan ist in dieser Sitzung nicht geladen. Öffne den Wochenplan, dann kommt diese Ansicht von selbst.";
export const GRUNDLAGE = "Reserve = Personen, die die Funktion im geladenen Plan schon tragen und die der Personal-Richter für diese Nacht zulässt (Qualifikationsregister nicht gelesen).";
/** Clé AN : la réserve vient du registre et des absences. */
export const GRUNDLAGE_ECHT = "Reserve = Personen, die in dieser Nacht frei sind, nicht abwesend, und die Funktion laut Qualifikationsregister oder geladenem Plan tragen.";

const liste = (v) => (Array.isArray(v) ? v : []);
const txt = (v) => (v == null ? "" : String(v)).trim();
const geladen = (stand) => !!stand && Array.isArray(stand.weeks) && stand.weeks.length > 0;
const montag = (iso) => { const [y, m, d] = iso.split("-").map(Number); const w = (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7; return plusTage(iso, -w); };

const ISO_TAG = /^\d{4}-\d{2}-\d{2}$/;
/** I24 (relecture, B-I1) : le lundi d'une semaine de l'app, lu en heure de Berlin comme le moteur (anschluss/echt.js
 *  montagVon) : `monday` est rangé à minuit de Berlin (« 2026-12-13T23:00:00.000Z ») ou en Date ; jamais `slice` d'UTC. */
function montagBerlin(w) {
  const m = w && w.monday;
  if (m) {
    if (typeof m === "string" && ISO_TAG.test(m)) return montag(m);
    const d = new Date(m);
    if (!Number.isNaN(d.getTime())) return montag(berlinTeile(Math.floor(d.getTime() / 60000)).tag);
  }
  const t = txt(w && w.tag).slice(0, 10);
  return ISO_TAG.test(t) ? montag(t) : null;
}

/** Les semaines (lundi) de [heute, heute + tage[ et celles que l'app a chargées. */
export function wochenGelesen(weeks, heute, tage) {
  const bis = plusTage(heute, tage), soll = [];
  for (let d = montag(heute); d < bis; d = plusTage(d, 7)) soll.push(d);
  const da = new Set(liste(weeks).map(montagBerlin).filter(Boolean));
  return { soll, fehlt: soll.filter((d) => !da.has(d)) };
}

const varianteZeile = (v) => (v ? { key: v.key, titel: v.titel, stunden: v.volumen.text, zustand: v.zustand,
  kosten: v.kosten && v.kosten.text, mehr: v.mehrGegenReferenz && v.mehrGegenReferenz.text, widersteht: liste(v.widersteht).length > 0 } : null);

/** La ligne d'une variante ; avec les 15 sources lues, son état compte aussi véhicule, lit et matériel de ses Schichten. */
const mitMitteln = (v, m) => { const z = varianteZeile(v); if (!z || !m) return z;
  const mt = mittelMitTeam(m, v);   // zwilling:ziel_mittel_suche_1224 (AUS : null, la ligne d'hier) : véhicule, lit, matériel avec l'équipe de CETTE variante
  return mt ? { ...z, zustand: zustandMitMitteln(z.zustand, v.abgedeckt, mt), mittel: mt.zeilen } : { ...z, zustand: zustandMitMitteln(z.zustand, v.abgedeckt, m) }; };

/**
 * Le jumeau inversé sur la semaine réelle, avec la nuit la plus tendue proposée.
 * @param stand          appStand() ou null
 * @param o.heute        « AAAA-MM-JJ » (Europe/Berlin)
 * @param o.mitStoerung  true (défaut) : la proposition entre dans le mandat ; false : le décideur l'a retirée
 * @param o.rolle        profil qui regarde (montants : chefin, master)
 * @param o.rang         C2-ABWAEGUNG-RANG (clé concept:v2_abwaegung_rang_1219) : true = variantes dans l'ordre 8.2 complet
 *                       (`rang82`, calculé sur les coûts non masqués : même ordre pour tous les profils) avec `platz` ;
 *                       false (défaut) = sortie inchangée.
 */
export function zielEcht(stand, { heute, mitStoerung = true, rolle = null, rang = false, suche = sucheFuer() } = {}) {
  if (!geladen(stand)) return Object.freeze({ gelesen: false, grund: NICHT_GELADEN, schreibt: false });
  const bis = plusTage(heute, TAGE_STANDARD);
  const mittel = mittelImHorizont(stand, heute, bis), voll = echtMitAllem(stand, echteQuellen(stand), mittel);
  const rz = realZustand({ wochen: stand.weeks, stammdaten: stand.sd || null, verf: stand.verf || null, von: heute, bis, echt: voll.echt, mittelQuellen: voll.mittelQuellen });
  const nacht = angespanntesteNacht(rz.zustand, { von: heute, tage: TAGE_STANDARD, einmal: kriseReserveAn() });
  const mandat = { ...rz.mandat, robustheit: mitStoerung && nacht.stoerung ? [nacht.stoerung] : [],
    empfaenger: { ...rz.mandat.empfaenger, betraegeSehen: [...BETRAEGE_STANDARD] } };
  const roh = rz.zustand.engagements.length ? sucheMitPraeferenzen(suche, mandat, rz.zustand, { analyse: false }, praeferenzenFuer({ leser: praeferenzenRpcLesen })) : null;
  const e = roh ? betraegeFuer(roh, { rolle, betraegeSehen: mandat.empfaenger.betraegeSehen, darf: betraegeDarf }) : null;
  return Object.freeze({
    gelesen: true, schreibt: false, kopie: true, ...(kriseReserveAn() ? { grundlage: GRUNDLAGE_ECHT } : {}),
    wochen: wochenGelesen(stand.weeks, heute, TAGE_STANDARD),
    stand: rz.stand,
    quellenFehlen: Object.entries(rz.zustand.quellen || {}).filter(([, v]) => v !== "gelesen").map(([k]) => k).sort(),
    nacht, vorschlagAktiv: mitStoerung && !!nacht.stoerung,
    varianten: !e ? [] : rang === true
      ? rangReihenfolge(roh).map((v, i) => ({ ...mitMitteln(e[v.key], mittel), platz: i + 1 }))
      : [e.referenz, e.sparsam, e.robust].map((v) => mitMitteln(v, mittel)).filter(Boolean),
    ...(mittel ? { mittel: mittel.zeilen } : {}),
    offenePosten: e ? liste(e.offenePosten).length : 0,
    hinweise: e ? liste(e.hinweise) : [],
    satz: e ? (zielSatzAn() ? satzAusPlan(e, rz.zustand.engagements) : e.satz) : "nicht gelesen: keine Schicht in dieser Woche",
    betraegeVerborgen: !!(e && e.betraegeVerborgen),
  });
}

/** La ligne « Langzeitmiete » : ses heures viennent du moteur des véhicules (les Schichten dont le véhicule n'est plus « nicht möglich »), pas de la
 *  recherche des personnes. Même ordre que strategieVergleich (heures gagnées, puis coût, puis id). */
function mitMiete(r, mittel, opt) {
  if (!opt.some((o) => o.art === "langzeitmiete")) return r;
  const zeilen = r.optionen.map((z) => {
    const o = z.art === "langzeitmiete" ? opt.find((x) => x.id === z.id) : null, l = o ? langzeitmieteRechnen(mittel, { ab: o.verfuegbarAb, anzahl: o.anzahl }) : null;
    return l ? { ...z, gewonnenMinuten: l.minuten, text: `${stundenText(l.minuten)} mehr Dienst möglich ab ${o.verfuegbarAb}` } : z;
  }).sort((a, b) => b.gewonnenMinuten - a.gewonnenMinuten || (a.kosten.betrag ?? Infinity) - (b.kosten.betrag ?? Infinity) || (a.id < b.id ? -1 : 1));
  return Object.freeze({ ...r, optionen: zeilen });
}

/**
 * La Strategie 30/90 (8.5) sur le plan réel : mêmes options que l'écran GF, pour la fonction goulot de la semaine.
 * @param o.optionen  [{ id, art, ab (jours), anzahl, annahme }] — défaut ECHT_OPTIONEN
 * @param o.funktion  la fonction visée (défaut : le goulot de la nuit la plus tendue, sinon la première du plan)
 */
export function strategieReal(stand, { heute, horizontTage = 30, optionen = ECHT_OPTIONEN, funktion = null, rolle = null, suche = sucheFuer() } = {}) {
  if (!geladen(stand)) return Object.freeze({ gelesen: false, grund: NICHT_GELADEN, schreibt: false });
  const bis = plusTage(heute, horizontTage);
  const mittel = mittelImHorizont(stand, heute, bis), voll = echtMitAllem(stand, echteQuellen(stand), mittel);
  const rz = realZustand({ wochen: stand.weeks, stammdaten: stand.sd || null, verf: stand.verf || null, von: heute, bis, mitRichter: false, echt: voll.echt, mittelQuellen: voll.mittelQuellen });
  const funktionen = [...new Set(rz.zustand.engagements.flatMap((e) => e.posten.map((p) => txt(p.funktion))))].filter(Boolean).sort();
  const f = txt(funktion) || funktionen[0] || "";
  const mieteAn = !!mittel && zielMittelSucheAn() && mittel.quellen.Fahrzeuge === "gelesen";   // la Langzeitmiete ne se calcule que sur des véhicules lus
  const opt = liste(optionen).filter((o) => o.art !== "langzeitmiete" || mieteAn).map((o) => ({ id: o.id, art: o.art, funktion: f, anzahl: o.anzahl, verfuegbarAb: plusTage(heute, o.ab), annahmen: o.annahme ? [o.annahme] : [] }));
  const r = mitMiete(strategieVergleich({ mandat: rz.mandat, zustand: rz.zustand, heute, horizontTage, optionen: opt, suche }), mittel, opt);
  return Object.freeze({ gelesen: true, schreibt: false, kopie: true, funktion: f, funktionen,
    wochen: wochenGelesen(stand.weeks, heute, horizontTage), ergebnis: betraegeFuer(r, { rolle, darf: betraegeDarf }),
    ...(mittel ? { mittel: mittel.zeilen } : {}),
    //  24.12 (COORD, ligne 31) : l'app n'a pas de Standorte à lire. Avec les 15 sources lues, ce n'est donc pas « nicht gelesen » : rien n'est inscrit.
    ...(mittel ? { nichtGerechnet: [...(mittel.quellen.Fahrzeuge === "gelesen" && !opt.some((o) => o.art === "langzeitmiete") ? ["Langzeitmiete (die Fahrzeuge sind gelesen; als Option wird sie noch nicht gerechnet)"] : []), "Umorganisation (keine Standorte eingetragen)"] } : {}),
    nichtGelesen: [...(mittel && mittel.quellen.Fahrzeuge === "gelesen" ? [] : ["Langzeitmiete (Fahrzeuge nicht gelesen)"]), ...(mittel ? [] : ["Umorganisation (Standorte nicht gelesen)"])] });
}

/** « AAAA-MM-JJ » → « JJ.MM.AAAA ». */
export const datumText = (iso) => { const [j, m, t] = String(iso).split("-"); return `${t}.${m}.${j}`; };
