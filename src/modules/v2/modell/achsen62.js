// ============================================================
//  V2 · MODELL · achsen62.js (compte 2, fenêtre C2-CHIFFRES, lot 1, 19.12.2026) — LES DEUX AXES DE QUALIFICATION
//  (concept 6.2), RÉUNIS EN UN SEUL VERDICT LISIBLE, AVEC DES SEUILS PAR DÉFAUT RÉELS ET SOURCÉS (ordre du Chef 18.12, §2bis).
//
//  Déjà là (non refait, non modifié) : modell/messung.js — `messwertVoll` (premier axe : les cinq natures et ce que chacune
//  exige) et `frische` (second axe, mais « seuils donnés par l'appelant », donc aucun seuil par défaut).
//  Ajouté ici :
//   · STANDARD_FRISCHE : les seuils par défaut, chacun avec sa source dans le dépôt (jamais « à régler ») ;
//   · qualifizieren() : les DEUX axes ensemble, et la règle du concept 6.2 « Une mesure ancienne reste un fait historique.
//     Elle ne justifie pas automatiquement une décision actuelle » → `traegtEntscheidung` (porte une décision actuelle ?) ;
//   · qualifizierenText() : le libellé en allemand (« ≈ », tiret, « nicht gemessen », jamais 0 pour une valeur absente).
//  Une valeur « nicht erlaubt » ne montre QUE ce statut (concept 13.3 : « sans dévoiler l'existence de détails protégés »).
//  Clé : concept:v2_chiffres_1219 (modell/chiffresSchalter.js), livrée AUS ; ce module est PUR et ne la lit pas.
//  PUR : importe seulement modell/messung.js (lui-même : l0, kern). Aucune horloge : `jetzt` (minutes) est passé.
// ============================================================
import { messwertVoll, messwertText, frische, FRISCHE_TEXT } from "./messung.js";

const txt = (v) => (v == null ? "" : String(v)).trim();

/**
 * Seuils par défaut du second axe (minutes). Sources :
 *  · frischMin 5   = src/modules/v2/anschluss/zusatz.js `NEU_LESEN_MS = 5 * 60 * 1000` : l'app relit ses sources au plus
 *                    toutes les 5 min ; une valeur lue dans ce cycle est la plus récente que l'app puisse avoir.
 *  · veraltetMin 60 = src/modules/v2/zeit/zeitachse.js `HORIZONTE` « jetzt » (bis: 60, « Letzter Stand je Quelle, datiert ») :
 *                    au-delà d'une heure, la valeur sort de l'horizon « jetzt » ; elle reste un fait historique.
 */
export const STANDARD_FRISCHE = Object.freeze({
  frischMin: 5,
  veraltetMin: 60,
  quelle: Object.freeze({
    frischMin: "anschluss/zusatz.js NEU_LESEN_MS (Neu lesen höchstens alle 5 Min.)",
    veraltetMin: "zeit/zeitachse.js HORIZONTE « jetzt » (bis 60 Min.)",
  }),
});

const ENTSCHEIDBAR = new Set(["frisch", "alternd"]);

/**
 * Qualifie une valeur sur les deux axes du concept 6.2.
 * @param wert   l'objet donné à messwertVoll ({ wert, einheit, art, quelle, stand, umfang, methode, intervall, … })
 * @param lesung { gelesenAm (minutes|null), widerspruch?, erlaubt?, frischMin?, veraltetMin? } — seuils absents → STANDARD_FRISCHE
 * @param jetzt  minutes epoch du calcul
 * @returns { art, frische, frischeText, vollstaendig, fehlt, historisch, traegtEntscheidung, grund, schwellen }
 */
export function qualifizieren(wert = {}, lesung = {}, jetzt = null) {
  const v = messwertVoll(wert);
  const frischMin = Number.isInteger(lesung.frischMin) ? lesung.frischMin : STANDARD_FRISCHE.frischMin;
  const veraltetMin = Number.isInteger(lesung.veraltetMin) ? lesung.veraltetMin : STANDARD_FRISCHE.veraltetMin;
  const f = frische({ gelesenAm: lesung.gelesenAm ?? null, jetzt, frischMin, veraltetMin, widerspruch: lesung.widerspruch === true, erlaubt: lesung.erlaubt !== false });
  const historisch = f === "veraltet";
  let grund = null;
  if (f === "nicht erlaubt") grund = "keine Berechtigung";
  else if (v.art === "nicht_gemessen") grund = "nicht gemessen";
  else if (f === "nicht gelesen") grund = "nicht gelesen";
  else if (f === "widerspruch") grund = "widersprüchliche Quellen: Schluss ausgesetzt";
  else if (historisch) grund = "veraltet: nur Geschichte, trägt keine aktuelle Entscheidung";
  else if (f === "unbekannt") grund = "Alter nicht bewertbar";
  else if (!v.vollstaendig) grund = `es fehlt: ${v.fehlt.join(", ")}`;
  return {
    art: f === "nicht erlaubt" ? null : v.art,
    wert: f === "nicht erlaubt" ? null : v.wert,
    angaben: f === "nicht erlaubt" ? {} : v.angaben,
    frische: f, frischeText: FRISCHE_TEXT[f], vollstaendig: v.vollstaendig, fehlt: f === "nicht erlaubt" ? [] : v.fehlt,
    historisch, traegtEntscheidung: grund === null && ENTSCHEIDBAR.has(f), grund,
    hinweis: f === "alternd" ? "wird alt: vor einer Entscheidung neu lesen" : null,
    schwellen: { frischMin, veraltetMin },
  };
}

/** Le libellé : « 211,5 Std. · aktuell », « ≈ 7,5 Std. (6–9) · wird alt », « — (Grund) », « keine Berechtigung ». */
export function qualifizierenText(q) {
  if (!q) return "nicht gemessen";
  if (q.frische === "nicht erlaubt") return "keine Berechtigung";
  const basis = messwertText({ wert: q.wert, angaben: q.angaben });
  if (q.art === "nicht_gemessen") return basis;
  return `${basis} · ${q.frischeText}${q.historisch ? " (nur Geschichte)" : ""}`;
}

/** Plusieurs valeurs : la décision n'est portée que si CHACUNE la porte ; sinon les raisons, par nom. */
export function gemeinsamTragfaehig(liste = []) {
  const l = (Array.isArray(liste) ? liste : []).filter((x) => x && x.q);
  const nicht = l.filter((x) => !x.q.traegtEntscheidung).map((x) => `${txt(x.name) || "?"}: ${x.q.grund || x.q.frischeText}`);
  return { traegt: l.length > 0 && nicht.length === 0, gruende: l.length ? nicht : ["keine Werte"] };
}
