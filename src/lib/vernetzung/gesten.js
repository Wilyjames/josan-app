// ============================================================
//  VERNETZUNG V5 (17.12.2026, B5) — LE REGISTRE DES GESTES EXÉCUTABLES.
//  Un geste = ce qu'un pas d'Ablauf fait quand le Zwilling agit pour lui. Les lots V6.* les enregistrent un par un :
//    { id, ablauf, schritt?, text (allemand), entwurf(ctx) → objet (le brouillon chiffré, sans nom de personne),
//      ausfuehren?(entwurf, ctx) → Promise (appelle LA fonction de dépôt déjà citée par la dissection, aucune logique neuve),
//      rueckgaengig?(entwurf, ctx, ergebnis) → Promise (défait l'écriture), einspruchStunden? (1–168, défaut 24) }
//  Plafond dit, jamais silencieux : sans `ausfuehren` → au plus 2 (Vorschlag) ; sans `rueckgaengig` → au plus 3 (nach Ja) :
//  le niveau 4 agit seul et doit pouvoir être défait. Stufe 5 : V12 seulement.
//  V6 (17.12) : `deckel` (0–4) + `deckelGrund` (allemand) pour un acte qui reste humain par nature (signature, parole du
//  Mitarbeiter, acte légal) ; `deckelFuer(ctx)` → 0–4 pour un plafond qui dépend du fait (p. ex. « seul pour un cas gering »).
//  P4 (23.12) : `vorJa(entwurf, ctx)` → { ja: true } ou { ja: false, grund, text } — ce que la personne doit LIRE avant que son Ja
//  compte (jaSagen, ausfuehren.js : les deux écrans passent par là). Absent : le Ja d'hier.
//  T5 lot 6c (24.12) : `einspruchFuer(ctx)` → 1–168 (le délai de CE fait) ou null = trop tard pour agir seul, aucun ordre de niveau 4.
//  `puenktlich: true` : l'écran dit une heure ; l'app ouverte s'éveille à la fin du délai au lieu d'attendre son passage (puenktlich1224.js).
//  Vier Augen (23.12) : `vierAugen: true` = ce geste valide le travail d'un autre ; il ne compte que décidé par une personne, dans SA session
//  (ausfuehren.js) ; jamais seul (niveau 3 au plus).
//  Fichier PUR : un registre en mémoire, ni I/O, ni horloge.
// ============================================================
export const GESTE_TEXT = Object.freeze({
  ohneAusfuehrer: "Kein Ausführer: höchstens Stufe 2 (Vorschlag)",
  ohneRueckweg: "Kein Rückgängig: höchstens Stufe 3 (nach Ja)",
});
const registre = new Map();
const txt = (v) => (v == null ? "" : String(v).trim());

/** Enregistre un geste. → le geste gelé, ou null (forme invalide : id, text et entwurf exigés). Un id déjà pris est remplacé. */
export function gesteRegistrieren(g) {
  if (!g || !txt(g.id) || !txt(g.text) || typeof g.entwurf !== "function") return null;
  if (g.ausfuehren != null && typeof g.ausfuehren !== "function") return null;
  if (g.rueckgaengig != null && typeof g.rueckgaengig !== "function") return null;
  const h = Number.isInteger(g.einspruchStunden) && g.einspruchStunden >= 1 && g.einspruchStunden <= 168 ? g.einspruchStunden : 24;
  if (g.deckelFuer != null && typeof g.deckelFuer !== "function") return null;
  const deckel = Number.isInteger(g.deckel) && g.deckel >= 0 && g.deckel <= 4 ? g.deckel : null;
  const f = Object.freeze({ id: txt(g.id), ablauf: txt(g.ablauf) || null, schritt: txt(g.schritt) || null, text: txt(g.text),
    entwurf: g.entwurf, ausfuehren: g.ausfuehren || null, rueckgaengig: g.rueckgaengig || null, einspruchStunden: h,
    deckel, deckelGrund: deckel != null ? txt(g.deckelGrund) || null : null, deckelFuer: g.deckelFuer || null, ...(g.deckelFuer && txt(g.deckelFuerGrund) ? { deckelFuerGrund: txt(g.deckelFuerGrund) } : {}),
    ...(typeof g.darf === "function" ? { darf: g.darf } : {}), ...(typeof g.rueckGeht === "function" ? { rueckGeht: g.rueckGeht } : {}) /* JUMEAU-2 24.12 */, ...(typeof g.bereit === "function" ? { bereit: g.bereit } : {}), ...(g.puenktlich === true ? { puenktlich: true } : {}), ...(typeof g.einspruchFuer === "function" ? { einspruchFuer: g.einspruchFuer } : {}), ...(typeof g.vorJa === "function" ? { vorJa: g.vorJa } : {}), ...(typeof g.worauf === "function" ? { worauf: g.worauf } : {}), ...(g.reservieren === true ? { reservieren: true } : {}), ...(g.wiederholbar === true ? { wiederholbar: true } : {}), ...(g.vierAugen === true ? { vierAugen: true } : {}), ...(typeof g.sammelSchluessel === "function" && typeof g.sammelAusfuehren === "function" ? { sammelSchluessel: g.sammelSchluessel, sammelAusfuehren: g.sammelAusfuehren } : {}) /* sammeln.js : mehrere Aufträge, ein Geste */ });   // P3 (23.12) : le droit de la session ; jamais sans réservation ; rejouable sans second effet (ausfuehren.js)
  registre.set(f.id, f);
  return f;
}
/** Le geste enregistré, ou null. */
export const gesteVon = (id) => registre.get(txt(id)) || null;
/** JUMEAU-2 (24.12.) : CET ordre peut-il être repris ? `rueckGeht(ergebnis)` : le retour a besoin de ce que l'exécution a gardé ; un ordre d'avant n'a rien. */
export const rueckMoeglich = (g, auftrag) => !!(g && g.rueckgaengig) && (!g.rueckGeht || g.rueckGeht((auftrag && auftrag.ergebnis) || {}) === true);
/** Tous les gestes (pour le Regler). */
export const gestenAlle = () => [...registre.values()];
/** Le plafond d'un geste : 2 sans ausfuehren, 3 sans rueckgaengig, sinon 4 (5 : V12) ; puis son `deckel` fixe et, pour un
 *  fait donné (`ctx`), son `deckelFuer(ctx)`. Geste inconnu → 1 (signal seul). */
export function gesteDeckel(g, ctx = undefined) {
  if (!g) return 1;
  const h = hebung ? hebung(g, ctx) : null; if (h != null) return h;   // C2-PLAFONDS 23.12. (plafonds1223.js ; clé AUS : null, rien ne change)
  let d = !g.ausfuehren ? 2 : !g.rueckgaengig ? 3 : 4;
  if (g.deckel != null) d = Math.min(d, g.deckel);
  if (ctx !== undefined && typeof g.deckelFuer === "function") {
    let f; try { f = g.deckelFuer(ctx); } catch { f = 0; }
    d = Math.min(d, Number.isInteger(f) && f >= 0 && f <= 4 ? f : 0);
  }
  return d;
}
/** La phrase du plafond d'un geste (allemand), ou "". Avec `ctx` (le brouillon d'un ordre) : aussi celle de `deckelFuerGrund`, quand ce fait-là plafonne plus bas. */
export function gesteGrenzeText(g, ctx = undefined) {
  if (g && g.deckel != null && g.deckelGrund) return `${g.deckelGrund}: höchstens Stufe ${g.deckel}`;
  const d = gesteDeckel(g); if (ctx !== undefined && g && g.deckelFuerGrund && gesteDeckel(g, ctx) < d) return `${g.deckelFuerGrund}: höchstens Stufe ${gesteDeckel(g, ctx)}`;   // 24.12. : la raison d'un plafond qui dépend du fait (`deckelFuer`), pour CE fait
  return d === 2 ? GESTE_TEXT.ohneAusfuehrer : d === 3 ? GESTE_TEXT.ohneRueckweg : "";
}
let hebung = null;
/** C2-PLAFONDS (23.12.) : le seul endroit qui peut relever un plafond ; f(geste, ctx) → 0–4 ou null (= celui du code). */
export function hebungSetzen(f) { hebung = typeof f === "function" ? f : null; }
/** Bancs seulement. */
export function _bancGestenLeeren() { registre.clear(); }
