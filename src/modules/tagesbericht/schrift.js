// ============================================================
//  TAGESBERICHT · LA SCHRIFT DU LECTEUR (lot « Schrift », 26.11.2026, clé tagesbericht:design).
//  Demande de la propriétaire : « On doit pouvoir choisir la taille de la police et le style (par exemple Arial
//  usw)… les écritures actuelles (des Berichts passés) sont très moches et pas harmonieuses… corrige ».
//
//  Un réglage PAR PERSONNE ET PAR APPAREIL, dans le navigateur seul (localStorage, préfixe tagesbericht:) :
//   · tagesbericht:schrift        une des six piles ci-dessous (défaut : « system ») ;
//   · tagesbericht:schriftgroesse une des quatre tailles (défaut : « normal »).
//  Lecture et écriture sous try/catch : sans stockage (navigation privée, données bloquées), le défaut.
//  Aucune police n'est chargée de l'extérieur : des piles de polices SYSTÈME seulement (vie privée).
//  Le réglage devient deux attributs du conteneur .tb-modul[data-design] (data-schrift, data-schriftgroesse), dont la
//  feuille (§31, schriftVariablenCss) tire deux variables CSS : --tb-schrift (la pile) et --tb-schriftgroesse (la
//  taille du corps). Aucun style en ligne (contrat des sources du module). Le crochet vivant : useSchrift (SchriftWahl.jsx).
//  Clé AUS : rien n'est posé (aucune variable, aucune classe), les écrans d'hier.
// ============================================================

export const SCHRIFT_KEY = "tagesbericht:schrift";
export const GROESSE_KEY = "tagesbericht:schriftgroesse";

/** Les six piles, toutes du système (rien à télécharger). Carlito et Liberation : les jumelles libres sous Linux. */
export const SCHRIFTEN = Object.freeze([
  { key: "system", name: "Standard", stapel: "system-ui,-apple-system,'Segoe UI',Roboto,'Helvetica Neue',sans-serif" },
  { key: "arial", name: "Arial", stapel: "Arial,Helvetica,'Liberation Sans',sans-serif" },
  { key: "verdana", name: "Verdana", stapel: "Verdana,Geneva,'DejaVu Sans',sans-serif" },
  { key: "calibri", name: "Calibri", stapel: "Calibri,Carlito,'Segoe UI',sans-serif" },
  { key: "georgia", name: "Georgia", stapel: "Georgia,'Bitstream Charter','DejaVu Serif',serif" },
  { key: "times", name: "Times New Roman", stapel: "'Times New Roman',Times,'Liberation Serif',serif" },
]);

/** Les quatre tailles du corps, sur la base d'hier (max(1rem, --fs-md) : 16 px, plus aux très grands écrans). */
const BASIS = "max(1rem,var(--fs-md))";
export const GROESSEN = Object.freeze([
  { key: "klein", name: "Klein", wert: `calc(${BASIS} * .875)` },
  { key: "normal", name: "Normal", wert: BASIS },
  { key: "gross", name: "Groß", wert: `calc(${BASIS} * 1.125)` },
  { key: "sehrgross", name: "Sehr groß", wert: `calc(${BASIS} * 1.25)` },
]);

export const SCHRIFT_STANDARD = "system";
export const GROESSE_STANDARD = "normal";

const SCHRIFT_VON = Object.fromEntries(SCHRIFTEN.map((s) => [s.key, s]));
const GROESSE_VON = Object.fromEntries(GROESSEN.map((g) => [g.key, g]));

function speicher() {
  try { return globalThis.localStorage || null; } catch { return null; }
}
function lesen(key) {
  try { const s = speicher(); return s ? s.getItem(key) : null; } catch { return null; }
}

/** Le réglage lu (inconnu ou illisible : le défaut). */
export function schriftLesen() {
  const art = lesen(SCHRIFT_KEY), groesse = lesen(GROESSE_KEY);
  return {
    art: SCHRIFT_VON[art] ? art : SCHRIFT_STANDARD,
    groesse: GROESSE_VON[groesse] ? groesse : GROESSE_STANDARD,
  };
}

const hoerer = new Set();
const melden = () => { for (const h of [...hoerer]) { try { h(); } catch { /* un lecteur démonté */ } } };

/** Écrit une part du réglage ({ art } et/ou { groesse }) ; une valeur inconnue est ignorée. Rend true si écrit. */
export function schriftSchreiben(teil = {}) {
  let ok = false;
  try {
    const s = speicher();
    if (!s) return false;
    if (teil.art != null && SCHRIFT_VON[teil.art]) { s.setItem(SCHRIFT_KEY, teil.art); ok = true; }
    if (teil.groesse != null && GROESSE_VON[teil.groesse]) { s.setItem(GROESSE_KEY, teil.groesse); ok = true; }
  } catch { ok = false; }
  melden();
  return ok;
}

/** Les attributs du conteneur .tb-modul[data-design] : la feuille (§31) en tire --tb-schrift et --tb-schriftgroesse. */
export function schriftAttribute(stand) {
  const st = stand || schriftLesen();
  return {
    "data-schrift": SCHRIFT_VON[st.art] ? st.art : SCHRIFT_STANDARD,
    "data-schriftgroesse": GROESSE_VON[st.groesse] ? st.groesse : GROESSE_STANDARD,
  };
}

/** Les règles des variables, une par police et par taille, sous .tb-modul[data-design] (lues par styles/tagesbericht.js). */
export function schriftVariablenCss() {
  const C = ".tb-modul[data-design]";
  return [
    `${C}{--tb-schrift:${SCHRIFT_VON[SCHRIFT_STANDARD].stapel};--tb-schriftgroesse:${GROESSE_VON[GROESSE_STANDARD].wert}}`,
    ...SCHRIFTEN.map((x) => `${C}[data-schrift=${x.key}]{--tb-schrift:${x.stapel}}`),
    ...GROESSEN.map((g) => `${C}[data-schriftgroesse=${g.key}]{--tb-schriftgroesse:${g.wert}}`),
  ].join("\n");
}

/** S'abonner aux changements (ce même onglet, ou un autre par l'événement storage) ; rend le désabonnement. */
export function schriftAbonnieren(h) {
  hoerer.add(h);
  const fremd = (e) => { if (!e || e.key == null || e.key === SCHRIFT_KEY || e.key === GROESSE_KEY) h(); };
  try { if (typeof globalThis.addEventListener === "function") globalThis.addEventListener("storage", fremd); } catch { /* sans fenêtre */ }
  return () => {
    hoerer.delete(h);
    try { if (typeof globalThis.removeEventListener === "function") globalThis.removeEventListener("storage", fremd); } catch { /* sans fenêtre */ }
  };
}
/** Le réglage en une chaîne « art|groesse » (comparable par valeur). */
export const schriftSchnappschuss = () => { const s = schriftLesen(); return s.art + "|" + s.groesse; };
