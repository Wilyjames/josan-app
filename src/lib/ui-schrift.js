// ============================================================
//  LA TYPOGRAPHIE, RÉGLABLE PAR CELUI QUI LIT.
//
//  Ordre de Wilfrid (12.09.2026) : « on doit pouvoir agrandir et baisser la
//  taille à volonté de la police, et changer également la police d'écriture,
//  à volonté. »
//
//  CE QUI EXISTAIT : un seul interrupteur « normal / gross », rendu par
//  `[data-fs=big] .content{zoom:1.15}` — un zoom, sur DEUX conteneurs
//  seulement. La barre latérale, l'en-tête, les fenêtres modales et les
//  toasts gardaient leur taille : celui qui a besoin de grandes lettres les
//  obtenait au milieu de l'écran et nulle part ailleurs. Et le `zoom` n'est
//  pas une taille de police : il grossit aussi les bordures, les images et
//  les espaces, et il décale les mesures de position.
//
//  CE QUI LE REMPLACE : l'échelle `--fs-*` elle-même est recalculée à la
//  racine du document. Tout ce qui écrit `font-size:var(--fs-…)` suit, d'un
//  bout à l'autre de l'app, sans qu'aucune règle n'ait à le savoir. La police
//  suit le même chemin par `--jf`.
//
//  CE QUI NE BOUGE PAS : les documents imprimés et les PDF. Ce sont des pages
//  autonomes avec leur propre mise en page (`lib/export/pdf.js` et les gabarits
//  d'impression écrivent leurs tailles en dur) : la lisibilité à l'écran d'un
//  lecteur ne doit pas déplacer le texte d'une pièce qui part chez un client.
// ============================================================
import { FS_SKALA, FONT_STACK, FONT_MONO } from "../styles.js";

/** Les crans, en pour cent. Du plus petit lisible au très grand. */
export const SCHRIFT_STUFEN = [80, 90, 100, 110, 125, 140, 160, 180, 200];
export const SCHRIFT_STANDARD = 100;

/** Les polices offertes. Toutes prises sur la machine : l'app fonctionne hors
 *  ligne et ne va chercher aucune fonte sur un serveur. */
export const SCHRIFTEN = [
  { id: "standard", label: "Standard (Inter)", stack: FONT_STACK },
  { id: "system", label: "System", stack: "system-ui,-apple-system,'Segoe UI',Roboto,sans-serif" },
  { id: "humanist", label: "Gut lesbar (Verdana)", stack: "Verdana,Geneva,'DejaVu Sans',Tahoma,sans-serif" },
  { id: "serif", label: "Serif (Georgia)", stack: "Georgia,'Times New Roman','Liberation Serif',serif" },
  { id: "schmal", label: "Schmal (Arial Narrow)", stack: "'Arial Narrow','Liberation Sans Narrow','Segoe UI',sans-serif" },
  { id: "mono", label: "Feste Breite", stack: FONT_MONO },
];

export const schriftVon = (id) => SCHRIFTEN.find((s) => s.id === id) || SCHRIFTEN[0];

/** Le cran le plus proche d'un pourcentage quelconque (une valeur écrite à la
 *  main dans le magasin ne casse rien). */
export function naechsteStufe(prozent) {
  // `Number(null)` vaut 0, et 0 tomberait sur le plus PETIT cran : une absence
  // de réglage rendrait la plus petite écriture. Rien veut dire « le défaut ».
  if (prozent == null || prozent === "") return SCHRIFT_STANDARD;
  const p = Number(prozent);
  if (!Number.isFinite(p)) return SCHRIFT_STANDARD;
  return SCHRIFT_STUFEN.reduce((a, b) => (Math.abs(b - p) < Math.abs(a - p) ? b : a), SCHRIFT_STUFEN[0]);
}

/** Un cran plus haut / plus bas. Rend le MÊME cran aux extrémités : un bouton
 *  qui ne peut plus rien faire le dit par son `disabled`, pas en tournant. */
export function stufeVerschieben(prozent, richtung) {
  const i = SCHRIFT_STUFEN.indexOf(naechsteStufe(prozent));
  const j = Math.min(SCHRIFT_STUFEN.length - 1, Math.max(0, i + (richtung > 0 ? 1 : -1)));
  return SCHRIFT_STUFEN[j];
}

/** Les variables à poser sur la racine pour ce pourcentage. Les tailles
 *  restent des px entiers : un demi-pixel rend les petites lettres floues. */
export function fsVariablen(prozent) {
  const p = naechsteStufe(prozent) / 100;
  const out = {};
  for (const [nom, px] of Object.entries(FS_SKALA)) out[nom] = `${Math.max(7, Math.round(px * p))}px`;
  return out;
}

/** L'état d'affichage, normalisé — jamais `{}` nu, et l'ancien réglage
 *  « gross » est repris tel qu'il était vécu : un cran au-dessus. */
export function normUi(u) {
  const o = u && typeof u === "object" ? u : {};
  const prozent = o.fsProzent != null ? naechsteStufe(o.fsProzent)
    : o.fs === "gross" ? 115 : SCHRIFT_STANDARD;
  return {
    theme: o.theme === "dunkel" ? "dunkel" : "hell",
    lang: o.lang || "de",
    fs: o.fs === "gross" ? "gross" : "normal",   // gardé : d'anciens écrans le lisent
    fsProzent: naechsteStufe(prozent),
    schrift: schriftVon(o.schrift).id,
  };
}

/** Pose tout sur le document. Pure sauf le dernier geste, volontairement
 *  isolée pour que le banc puisse la jouer sur un faux élément. */
export function schriftAnwenden(wurzel, u) {
  if (!wurzel || !wurzel.style) return null;
  const n = normUi(u);
  const vars = fsVariablen(n.fsProzent);
  for (const [nom, wert] of Object.entries(vars)) wurzel.style.setProperty(nom, wert);
  wurzel.style.setProperty("--jf", schriftVon(n.schrift).stack);
  if (wurzel.dataset) {
    wurzel.dataset.fsProzent = String(n.fsProzent);
    wurzel.dataset.schrift = n.schrift;
  }
  return { ...n, vars };
}
