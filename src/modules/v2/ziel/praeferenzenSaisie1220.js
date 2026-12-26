// ============================================================
//  V2 · ZIEL · praeferenzenSaisie1220.js (compte 3, K-CONCEPT-FIN-C, lot 22, 20.12.2026) — CONCEPT 7.3, colonne « Préférences à
//  optimiser si plusieurs choix restent » : Véhicule, Matériel, Projet, Bureau — les préférences SAISIES par le bureau.
//  Décision du Chef (20.12, 21:22Z) : OUI, mais ces préférences servent SEULEMENT de critère de départage, jamais de contrainte
//  dure. Sans saisie, aucun effet : le classement est identique à l'octet.
//
//  Branchement : `mandat.praeferenzenSaisie` (liste) — posé SEULEMENT clé concept:v2_praeferenzen_1220 AN et liste non vide
//  (szenario/praeferenzen1220.js `mandatMitPraeferenzen`) ; absent → varianten.js ne touche pas à son comparateur.
//  Le comparateur garde le comparateur en place (`rang` 8.2, ou celui des préférences F4 de praeferenzRang.js) pour TOUT ce
//  qu'il départage ; il ne remplace que son DERNIER départage arbitraire (l'ordre alphabétique `voll`), entre solutions qui
//  couvrent les MÊMES engagements : la solution qui tient le plus de préférences saisies passe devant ; à égalité, `voll`.
//  Aucune solution n'est créée ni retirée : une préférence ne lève ni ne pose aucune contrainte (7.3 « Aucune préférence ne
//  lève une contrainte obligatoire »).
//  Projet : la saisie est gardée, mais aucune affectation du solveur ne porte de lot (Projekte : manuell, auf Wunsch des
//  Chefs) → une préférence « projekt » n'est jamais tenue, elle est dite « ohne Wirkung ».
//  PUR : aucun import.
// ============================================================

export const PRAEF_ARTEN = Object.freeze(["fahrzeug", "material", "projekt", "buero"]);
export const PRAEF_TEXT = Object.freeze({ fahrzeug: "Fahrzeug", material: "Material", projekt: "Projekt", buero: "Büro" });
export const PRAEF_REGEL = "Nur bei sonst gleichwertigen Varianten (gleiche Pflichten, gleicher Umfang, gleiche Reserve, gleiche Kosten, gleiche Änderungen): mehr erfasste Vorlieben zuerst. Eine Vorliebe ist nie eine Pflicht.";
export const PROJEKT_OHNE_WIRKUNG = "Projekt: ohne Wirkung (keine Zuteilung trägt ein Los; Projekte manuell)";

const txt = (v) => (v == null ? "" : String(v)).trim();
const klein = (v) => txt(v).toLowerCase();
/** Le rôle d'affectation (varianten/suche.js) que chaque sorte de préférence peut tenir. */
const ROLLE_PASST = Object.freeze({
  fahrzeug: (r) => r === "fahrzeug",
  material: (r) => r === "artikel",
  buero: (r) => r !== "fahrzeug" && r !== "artikel" && r !== "bett" && r !== "",
  projekt: () => false,
});

/**
 * Les préférences lisibles, figées ; une ligne invalide est ignorée (jamais devinée).
 * @param liste [{ art, ressource_id | ressourceId, engagement_id | engagementId?, baustelle? }]
 * @returns [{ art, ressourceId, engagementId, baustelle }] (null = sans portée : toute affectation de la ressource)
 */
export function praeferenzenNormal(liste) {
  const out = [];
  const gesehen = new Set();
  for (const p of Array.isArray(liste) ? liste : []) {
    if (!p || typeof p !== "object") continue;
    const art = txt(p.art), ressourceId = txt(p.ressourceId ?? p.ressource_id);
    if (!PRAEF_ARTEN.includes(art) || !ressourceId) continue;
    const engagementId = txt(p.engagementId ?? p.engagement_id) || null, baustelle = txt(p.baustelle) || null;
    const k = `${art}|${ressourceId}|${engagementId || ""}|${klein(baustelle)}`;
    if (gesehen.has(k)) continue;
    gesehen.add(k);
    out.push(Object.freeze({ art, ressourceId, engagementId, baustelle }));
  }
  return Object.freeze(out);
}

/** Index ressource → préférences (Map), pour ne parcourir que les affectations qui peuvent en tenir une. */
export function praeferenzIndex(liste) {
  const m = new Map();
  for (const p of praeferenzenNormal(liste)) { if (!m.has(p.ressourceId)) m.set(p.ressourceId, []); m.get(p.ressourceId).push(p); }
  return m;
}

/** Le nombre de préférences saisies qu'une solution tient (chacune comptée une fois). */
export function gehalten(zuteilungen, index, baustelleVon) {
  const ok = new Set();
  for (const z of Array.isArray(zuteilungen) ? zuteilungen : []) {
    const l = z ? index.get(txt(z.ressourceId)) : null;
    if (!l) continue;
    const rolle = txt(z.rolle), eid = txt(z.engagementId);
    for (const p of l) {
      if (ok.has(p) || !ROLLE_PASST[p.art](rolle)) continue;
      if (p.engagementId ? p.engagementId === eid : p.baustelle ? klein(baustelleVon.get(eid)) === klein(p.baustelle) : true) ok.add(p);
    }
  }
  return ok.size;
}

/**
 * @param liste    mandat.praeferenzenSaisie (non vide ; vide ou illisible → null, rien ne change)
 * @param zustand  { engagements: [{ engagementId, baustelle }] } — la portée « baustelle » d'une préférence
 * @param basis    le comparateur en place (ctx.rang || rang de varianten.js), passé : pas d'import circulaire
 * @returns comparateur, ou null si aucune préférence lisible
 */
export function saisieRang(liste, zustand = {}, basis) {
  const index = praeferenzIndex(liste);
  if (!index.size || typeof basis !== "function") return null;
  const baustelleVon = new Map((Array.isArray(zustand.engagements) ? zustand.engagements : []).filter(Boolean).map((e) => [txt(e.engagementId), txt(e.baustelle)]));
  const cache = new WeakMap();
  const t = (bw) => { if (!cache.has(bw)) cache.set(bw, gehalten(bw.loesung && bw.loesung.zuteilungen, index, baustelleVon)); return cache.get(bw); };
  return (a, b) => {
    const r = basis(a, b);
    if (r === 0 || basis(a, Object.create(b, { voll: { value: a.voll } })) !== 0) return r;   // le comparateur en place départage avant `voll` : il décide
    if (a.abgedeckt.join("|") !== b.abgedeckt.join("|")) return r;     // quel engagement couvrir reste une décision (8.2), jamais une préférence
    const d = t(b) - t(a);
    return d !== 0 ? d : r;
  };
}

/** Ce que le décideur lit : chaque préférence saisie et si elle a un effet possible. */
export function praeferenzenText(liste) {
  return praeferenzenNormal(liste).map((p) => (p.art === "projekt" ? PROJEKT_OHNE_WIRKUNG
    : `${PRAEF_TEXT[p.art]}: bevorzugt${p.engagementId ? " für einen Einsatz" : p.baustelle ? " für eine Baustelle" : ""} (nur bei Gleichstand)`));
}
