// ============================================================
//  V2 · GEDÄCHTNIS · wochenLauf.js (fenêtre V2, Lot R9.2, 18.12.2026) — LA MÉMOIRE DES SEMAINES SUR LA CHAÎNE LUE.
//  Concept 15.1 points 1, 5 et 6 ; étude V2·2 E2-236, E2-244, E2-246, E2-247.
//   · `wochenLauf` : methodenVergleich (./wochen.js) sur les lignes réelles de la chaîne hebdomadaire (zwilling_kette_woche,
//     passées par l'appelant, lecture seule), avec la VERSION de la méthode et l'empreinte des données lues ; les
//     suggestions à réexaminer ; un signal au profil responsable SEULEMENT si une décision ouverte utilise le maillon.
//     Lignes non lues → « nicht gelesen » (aucun calcul, aucune série inventée).
//   · `versatzHypothese` : « +1 Woche Versatz » (exécution → justificatif) ANNONCÉE avant le calcul, rendue à part ; elle ne
//     remplace jamais le résultat principal.
//   · `populationWechsel` : changements de définition, de dénominateur ou de périmètre d'une série, dits semaine par semaine.
//  Rien n'est corrigé automatiquement (autonomErlaubt: false). PUR : importe seulement ./wochen.js, le kern et anschluss/fingerabdruck.js.
// ============================================================
import { methodenVergleich, wirkungAusgerichtet, reihenAusHistorie, METHODE, METHODE_ALT } from "./wochen.js";
import { plusTage, istIsoTag } from "../kern/zeit.js";
import { fingerabdruck } from "../anschluss/fingerabdruck.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
const istObjekt = (o) => !!o && typeof o === "object" && !Array.isArray(o);
export const GLIED_NAME = Object.freeze({ 1: "Beauftragt", 2: "Geplant", 3: "Bestätigt", 4: "Durchgeführt", 5: "Nachgewiesen", 6: "Freigegeben", 7: "Bilanz" });

/**
 * @param o.zeilen   lignes { montag, glied, stunden } lues de la chaîne ; null → « nicht gelesen »
 * @param o.nr       le maillon d'où part la suggestion (2…7)
 * @param o.hebel    { wirkt: [nr] } — ce que l'ancienne suggestion annonçait
 * @param o.offeneEntscheidungen  [{ id, glieder: [nr], verantwortlich }] — décisions ouvertes qui s'appuient sur un maillon
 * @returns { gelesen, version: { methode, methodeAlt, daten }, vergleich, zuPruefen, signale, text }
 */
export function wochenLauf({ zeilen = null, nr = 3, hebel = {}, offeneEntscheidungen = [] } = {}) {
  if (!Array.isArray(zeilen)) {
    return { gelesen: false, version: { methode: METHODE, methodeAlt: METHODE_ALT, daten: null }, vergleich: null, zuPruefen: [], signale: [], text: "Wochenkette nicht gelesen" };
  }
  const reihen = reihenAusHistorie(zeilen);
  const vergleich = methodenVergleich(reihen, nr, hebel);
  const glieder = new Set(vergleich.zuPruefen.map((z) => z.nr));
  const signale = (Array.isArray(offeneEntscheidungen) ? offeneEntscheidungen : [])
    .filter((e) => istObjekt(e) && txt(e.id) && Array.isArray(e.glieder) && e.glieder.some((g) => glieder.has(Number(g))))
    .map((e) => ({ entscheidung: txt(e.id), an: txt(e.verantwortlich) || "nicht zugeordnet",
      text: `Entscheidung ${txt(e.id)} stützt sich auf ${e.glieder.filter((g) => glieder.has(Number(g))).map((g) => `Glied ${g} (${GLIED_NAME[g] || "?"})`).join(", ")}: nach ausgerichteter Methode zu prüfen` }));
  const wochen = [...new Set(zeilen.filter((z) => z && istIsoTag(String(z.montag || "").slice(0, 10))).map((z) => String(z.montag).slice(0, 10)))].sort();
  return {
    gelesen: true,
    version: { methode: METHODE, methodeAlt: METHODE_ALT, daten: fingerabdruck(zeilen.map((z) => (z ? { montag: String(z.montag || "").slice(0, 10), glied: Number(z.glied), stunden: z.stunden ?? null } : null))), wochen: wochen.length, bis: wochen.at(-1) || null },
    vergleich, zuPruefen: vergleich.zuPruefen, signale, autonomErlaubt: false,
    text: vergleich.zuPruefen.length ? `${vergleich.zuPruefen.length} ${vergleich.zuPruefen.length === 1 ? "Vorschlag" : "Vorschläge"} nach ausgerichteter Methode zu prüfen` : "Keine frühere Aussage widerspricht der ausgerichteten Methode",
  };
}

/**
 * « +1 Woche Versatz » : chaque série en aval est décalée de `wochen` semaines (la semaine de prestation S est comparée au
 * justificatif de S+1). Annoncée AVANT le calcul (`angekuendigt` vient en premier), résultat séparé du principal.
 * @returns { angekuendigt, versatzWochen, ergebnis }
 */
export function versatzHypothese(reihen = {}, nr, { wochen = 1, hebel = {} } = {}) {
  const angekuendigt = `Annahme vor der Rechnung: Wirkung ${wochen} ${wochen === 1 ? "Woche" : "Wochen"} später (Versatz), getrennt vom Hauptergebnis`;
  const verschoben = {};
  for (const [k, reihe] of Object.entries(reihen || {})) {
    verschoben[k] = Number(k) === Number(nr) ? reihe
      : (Array.isArray(reihe) ? reihe : []).filter((p) => p && istIsoTag(p.montag)).map((p) => ({ ...p, montag: plusTage(p.montag, -7 * wochen) }));
  }
  return { angekuendigt, versatzWochen: wochen, ergebnis: wirkungAusgerichtet(verschoben, nr, hebel), hauptergebnisUnveraendert: true };
}

/**
 * Changements de population d'une série (15.1 point 1 : « contrôler les changements de site, de population et de méthode »).
 * reihe : [{ montag, wert, umfang?, definition?, nenner? }] → [{ montag, was, von, nach }] (dans l'ordre des semaines).
 */
export function populationWechsel(reihe = []) {
  const l = (Array.isArray(reihe) ? reihe : []).filter((p) => p && istIsoTag(p.montag)).sort((a, b) => (a.montag < b.montag ? -1 : 1));
  const out = [];
  for (let i = 1; i < l.length; i += 1) {
    for (const [k, was] of [["umfang", "Umfang"], ["definition", "Definition"], ["nenner", "Nenner"]]) {
      const a = l[i - 1][k], b = l[i][k];
      if (a == null || b == null) continue;
      if (String(a) !== String(b)) out.push({ montag: l[i].montag, was, von: a, nach: b });
    }
  }
  return out;
}
