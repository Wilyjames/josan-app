// ============================================================
//  V2 · ZIEL · abwaegung.js (C2-INVERSE, lot 5, 19.12.2026) — LE CHOIX DU DÉCIDEUR DANS L'ORDRE 8.2 (concept 8.2).
//  « Cet ordre est une proposition explicite. Le décideur peut choisir la priorité entre économie et réserve lorsque
//  les obligations restent satisfaites. Le système garde la règle de classement de chaque comparaison. »
//  · Entrée : le résultat de zielSuche (varianten.js), JAMAIS modifié ; zielSuche et `rang` ne changent pas.
//  · `vorrang` = "reserve" (proposition 8.2, valeur par défaut) ou "kosten" (le décideur met l'économie avant la réserve).
//  · Les critères 1–3 (obligations, engagements fermes, volume tenable) restent TOUJOURS devant : une variante qui
//    perd un engagement protégé ne remonte jamais, quel que soit le choix.
//  · Chaque comparaison garde sa règle : le critère qui a départagé les deux variantes, en allemand.
//  · Réserve (critère 4) = d'abord « résiste à la perturbation définie » (widersteht), puis ressources de réserve libres.
//  PUR : aucun import hors du lot, aucune écriture. Lu par l'écran inverse/ (clé concept:v2_inverse_1219, AUS).
// ============================================================

export const VORRANG = Object.freeze({
  reserve: "Reserve vor Kosten (Vorschlag der Reihenfolge 8.2)",
  kosten: "Kosten vor Reserve (Wahl der Entscheidung)",
});
export const VORRANG_STANDARD = "reserve";

const K = Object.freeze({
  pflicht: "Pflichten und geltende Rechte",
  fest: "Feste Zusagen halten",
  volumen: "Möglichst viel neuer Dienst, der wirklich trägt",
  reserve: "Reserve erhalten",
  kosten: "Bekannte Mehrkosten, dann unbekannte Kosten",
  aenderung: "Möglichst wenige Änderungen und offene Abhängigkeiten",
});

const zahl = (n) => (Number.isFinite(n) ? n : 0);
const geschuetztOk = (v, g) => g.every((id) => (v.abgedeckt || []).includes(id));
const pflichtOk = (v) => v.zustand !== "nicht_moeglich" || (v.abgedeckt || []).length > 0;

function vergleicher(geschuetzt) {
  return {
    pflicht: (a, b) => Number(pflichtOk(b)) - Number(pflichtOk(a)),
    fest: (a, b) => Number(geschuetztOk(b, geschuetzt)) - Number(geschuetztOk(a, geschuetzt)),
    volumen: (a, b) => zahl(b.volumen && b.volumen.minuten) - zahl(a.volumen && a.volumen.minuten),
    reserve: (a, b) => ((b.widersteht || []).length - (a.widersteht || []).length) || ((b.reserve || []).length - (a.reserve || []).length),
    kosten: (a, b) => {
      const ka = a.kosten || {}, kb = b.kosten || {};
      // C2-RELECTURE (AUDIT-08) : même règle que `rang` (varianten.js) — montant connu, puis complétude, puis prix manquants
      if (zahl(ka.bekannt) !== zahl(kb.bekannt)) return zahl(ka.bekannt) - zahl(kb.bekannt);
      if (!!ka.vollstaendig !== !!kb.vollstaendig) return ka.vollstaendig ? -1 : 1;
      return ((ka.fehlt || []).length) - ((kb.fehlt || []).length);
    },
    aenderung: (a, b) => (zahl(a.aenderungen) + (a.abhaengigkeiten || []).length) - (zahl(b.aenderungen) + (b.abhaengigkeiten || []).length),
  };
}

/** L'ordre effectif des six critères selon le choix. */
export function regelVon(vorrang = VORRANG_STANDARD) {
  const mitte = vorrang === "kosten" ? ["kosten", "reserve"] : ["reserve", "kosten"];
  return ["pflicht", "fest", "volumen", ...mitte, "aenderung"];
}

/**
 * @param ergebnis  résultat de zielSuche (lu, jamais modifié)
 * @param o.vorrang "reserve" | "kosten" ; toute autre valeur → "reserve"
 * @returns { vorrang, vorrangText, regel: [texte], reihenfolge: [{ key, titel, platz }], vergleiche: [{ vorne, hinten, kriterium, text }], hinweis, kopie }
 */
export function abwaegen(ergebnis, { vorrang = VORRANG_STANDARD } = {}) {
  const v = vorrang === "kosten" ? "kosten" : "reserve";
  const geschuetzt = (ergebnis && ergebnis.mandat && ergebnis.mandat.geschuetzt) || [];
  const liste = ((ergebnis && ergebnis.varianten) || []).slice();
  const cmp = vergleicher(geschuetzt);
  const regel = regelVon(v);
  const entscheidet = (a, b) => { for (const k of regel) { const d = cmp[k](a, b); if (d !== 0) return { k, d }; } return { k: null, d: 0 }; };
  const sortiert = liste.map((x, i) => ({ x, i })).sort((p, q) => entscheidet(p.x, q.x).d || p.i - q.i).map((p) => p.x);
  const vergleiche = [];
  for (let i = 0; i + 1 < sortiert.length; i++) {
    const a = sortiert[i], b = sortiert[i + 1];
    const { k } = entscheidet(a, b);
    vergleiche.push(Object.freeze({ vorne: a.key, hinten: b.key, kriterium: k ? K[k] : null,
      text: k ? `„${a.titel}“ vor „${b.titel}“: entschieden durch „${K[k]}“.` : `„${a.titel}“ und „${b.titel}“ sind nach allen Kriterien gleich; die Reihenfolge der Suche bleibt.` }));
  }
  const verletzt = sortiert.filter((x) => !geschuetztOk(x, geschuetzt)).map((x) => x.key);
  return Object.freeze({
    vorrang: v, vorrangText: VORRANG[v],
    regel: Object.freeze(regel.map((k) => K[k])),
    reihenfolge: Object.freeze(sortiert.map((x, i) => Object.freeze({ key: x.key, titel: x.titel, platz: i + 1 }))),
    vergleiche: Object.freeze(vergleiche),
    hinweis: verletzt.length
      ? `Die Wahl zwischen Kosten und Reserve gilt nur, solange Pflichten und feste Zusagen erfüllt sind: ${verletzt.join(", ")} bleibt dahinter.`
      : "Die Reihenfolge ist ein Vorschlag. Die Entscheidung kann Kosten vor Reserve stellen, solange alle Pflichten erfüllt sind.",
    kopie: true,
  });
}
