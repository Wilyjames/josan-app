// ============================================================
//  V2 · ZIEL · abwaegungRang.js (C2-ABWAEGUNG-RANG, I19, 19.12.2026) — UN SEUL ORDRE 8.2 POUR LA PESÉE ET LE RANG
//  AFFICHÉ (concept 8.2 ; AUDIT-08, ERREUR « abwaegung ↔ rang »).
//  Constat : `rang` (varianten.js) et `abwaegen` (abwaegung.js) classaient les mêmes variantes de deux façons :
//    · critère ④ : `rang` ne compte que les ressources de réserve libres ; `abwaegen` regarde d'abord « résiste à la
//      perturbation définie » (concept 8.2 ④ : « préserver la réserve … ET éviter la rupture à la prochaine perturbation ») ;
//    · égalité complète : `rang` départage par la signature des affectations, `abwaegen` garde l'ordre de la liste ;
//    · critère ⑤ (montant connu avant complétude) : déjà aligné par C2-RELECTURE (relecture-abwaegung-1219.test.js).
//  Ici, UN comparateur `rang82` = l'ordre complet du concept, sur une variante sortie de zielSuche :
//    ① obligations et droits ② engagements fermes ③ volume tenable ④ résiste à la perturbation, puis réserve libre
//    ⑤ montant connu, puis complétude, puis prix manquants ⑥ changements + dépendances ouvertes ; égalité : signature
//    triée des affectations (même départage que `rang`, résultat stable).
//  Quand aucune variante ne diffère par ① ni par « résiste », `rang82` redonne EXACTEMENT l'ordre de `rang` (banc).
//  `vorrang = "kosten"` échange ④ et ⑤ (choix du décideur, 8.2), rien d'autre.
//  Ajout seulement : `rang`, `zielSuche` et `abwaegen` ne changent pas. Clé concept:v2_abwaegung_rang_1219 (AUS) :
//  `abwaegenMitSchalter(e, o, false)` = `abwaegen(e, o)` (même objet rendu), les écrans restent identiques à l'octet.
//  PUR : importe seulement abwaegung.js du lot.
// ============================================================
import { abwaegen, regelVon, VORRANG, VORRANG_STANDARD } from "./abwaegung.js";

export const SCHLUESSEL = "concept:v2_abwaegung_rang_1219";

const K = Object.freeze({
  pflicht: "Pflichten und geltende Rechte",
  fest: "Feste Zusagen halten",
  volumen: "Möglichst viel neuer Dienst, der wirklich trägt",
  reserve: "Reserve erhalten",
  kosten: "Bekannte Mehrkosten, dann unbekannte Kosten",
  aenderung: "Möglichst wenige Änderungen und offene Abhängigkeiten",
  signatur: "Gleichstand nach allen Kriterien: feste Reihenfolge der Zuteilungen",
});

const zahl = (n) => (Number.isFinite(n) ? n : 0);
const liste = (v) => (Array.isArray(v) ? v : []);

/** La variante lue dans la forme du comparateur (aucune copie de montant, rien n'est modifié). */
export function vergleichsForm(v, geschuetzt = []) {
  const abgedeckt = liste(v && v.abgedeckt);
  const kosten = (v && v.kosten) || {};
  return {
    key: v && v.key,
    pflichtOk: !!v && (v.zustand !== "nicht_moeglich" || abgedeckt.length > 0),
    geschuetztOk: liste(geschuetzt).every((g) => abgedeckt.includes(g)),
    minuten: zahl(v && v.volumen && v.volumen.minuten),
    widersteht: liste(v && v.widersteht).length,
    reserve: liste(v && v.reserve).length,
    bekannt: zahl(kosten.bekannt), vollstaendig: !!kosten.vollstaendig, fehlt: liste(kosten.fehlt).length,
    last: zahl(v && v.aenderungen) + liste(v && v.abhaengigkeiten).length,
    voll: liste(v && v.zuteilungen).map((z) => `${z.engagementId}:${z.rolle}:${z.ressourceId}`).sort().join(";"),
  };
}

const SCHRITTE = Object.freeze({
  pflicht: (a, b) => Number(b.pflichtOk) - Number(a.pflichtOk),
  fest: (a, b) => Number(b.geschuetztOk) - Number(a.geschuetztOk),
  volumen: (a, b) => b.minuten - a.minuten,
  reserve: (a, b) => (b.widersteht - a.widersteht) || (b.reserve - a.reserve),
  kosten: (a, b) => (a.bekannt - b.bekannt) || (a.vollstaendig === b.vollstaendig ? 0 : a.vollstaendig ? -1 : 1) || (a.fehlt - b.fehlt),
  aenderung: (a, b) => a.last - b.last,
  signatur: (a, b) => (a.voll < b.voll ? -1 : a.voll > b.voll ? 1 : 0),
});

const regel = (vorrang) => [...regelVon(vorrang === "kosten" ? "kosten" : "reserve"), "signatur"];

function entscheidet(a, b, r) {
  for (const k of r) { const d = SCHRITTE[k](a, b); if (d !== 0) return { k, d }; }
  return { k: null, d: 0 };
}

/** Comparateur 8.2 complet sur deux formes (`vergleichsForm`) : négatif si `a` passe avant `b`. */
export function rang82(a, b, { vorrang = VORRANG_STANDARD } = {}) {
  return entscheidet(a, b, regel(vorrang)).d;
}

/** Le rang affiché : les variantes de zielSuche dans l'ordre 8.2 complet (clés, place 1 = proposition). */
export function rangReihenfolge(ergebnis, { vorrang = VORRANG_STANDARD } = {}) {
  const g = liste(ergebnis && ergebnis.mandat && ergebnis.mandat.geschuetzt);
  const r = regel(vorrang);
  return liste(ergebnis && ergebnis.varianten).map((v, i) => ({ v, i, f: vergleichsForm(v, g) }))
    .sort((p, q) => entscheidet(p.f, q.f, r).d || p.i - q.i).map((p) => p.v);
}

/**
 * Même forme de sortie que `abwaegen`, ordre = `rang82`. La règle de chaque comparaison est gardée.
 * @param o.vorrang "reserve" | "kosten" ; toute autre valeur → "reserve"
 */
export function abwaegenRang(ergebnis, { vorrang = VORRANG_STANDARD } = {}) {
  const v = vorrang === "kosten" ? "kosten" : "reserve";
  const g = liste(ergebnis && ergebnis.mandat && ergebnis.mandat.geschuetzt);
  const r = regel(v);
  const sortiert = rangReihenfolge(ergebnis, { vorrang: v });
  const vergleiche = [];
  for (let i = 0; i + 1 < sortiert.length; i++) {
    const a = sortiert[i], b = sortiert[i + 1];
    const { k } = entscheidet(vergleichsForm(a, g), vergleichsForm(b, g), r);
    vergleiche.push(Object.freeze({ vorne: a.key, hinten: b.key, kriterium: k ? K[k] : null,
      text: k === "signatur" ? `„${a.titel}“ und „${b.titel}“ sind nach allen Kriterien gleich; es gilt die feste Reihenfolge der Zuteilungen.`
        : k ? `„${a.titel}“ vor „${b.titel}“: entschieden durch „${K[k]}“.` : `„${a.titel}“ und „${b.titel}“ sind nach allen Kriterien gleich; die Reihenfolge der Suche bleibt.` }));
  }
  const verletzt = sortiert.filter((x) => !g.every((id) => liste(x.abgedeckt).includes(id))).map((x) => x.key);
  return Object.freeze({
    vorrang: v, vorrangText: VORRANG[v],
    regel: Object.freeze(regelVon(v).map((k) => K[k])),
    reihenfolge: Object.freeze(sortiert.map((x, i) => Object.freeze({ key: x.key, titel: x.titel, platz: i + 1 }))),
    vergleiche: Object.freeze(vergleiche),
    hinweis: verletzt.length
      ? `Die Wahl zwischen Kosten und Reserve gilt nur, solange Pflichten und feste Zusagen erfüllt sind: ${verletzt.join(", ")} bleibt dahinter.`
      : "Die Reihenfolge ist ein Vorschlag. Die Entscheidung kann Kosten vor Reserve stellen, solange alle Pflichten erfüllt sind.",
    kopie: true,
  });
}

/** Le raccord : clé AUS → exactement `abwaegen` (inchangé) ; clé AN → `abwaegenRang`. */
export function abwaegenMitSchalter(ergebnis, o = {}, an = false) {
  return an === true ? abwaegenRang(ergebnis, o) : abwaegen(ergebnis, o);
}
