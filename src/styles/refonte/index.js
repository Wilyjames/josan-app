// REFONTE 2026-11 — la feuille de la refonte, posée EN DERNIER (après toutes les feuilles de la maison) :
// un lot par domaine, chacun dans son fichier. Branchée sur une ligne existante de qualitaet.js (178 lignes tenues).
// Ordre : coque (side, kopf, szene), puis basis (Bausteine communs), puis un fichier par domaine.
import { REFONTE_SIDE_CSS } from "./side.js";
import { REFONTE_KOPF_CSS } from "./kopf.js";
import { REFONTE_SZENE_CSS } from "./szene.js";
import { REFONTE_BASIS_CSS } from "./basis.js";
import { REFONTE_ASSISTENZ_CSS } from "./assistenz.js";
import { REFONTE_KOORDINATION_CSS } from "./koordination.js";
import { REFONTE_CONTROLLING_CSS } from "./controlling.js";
import { REFONTE_DISPO_CSS } from "./dispo.js";
import { REFONTE_LN_CSS } from "./ln.js";
import { REFONTE_MATERIAL_CSS } from "./material.js"; import { REFONTE_HINT_FEHLER_CSS } from "./hintFehler.js"; import { REFONTE_HINT_FEHLER_VERWALTUNG_CSS } from "./hintFehlerVerwaltung.js"; import { REFONTE_HINT_FEHLER_PAIE_CSS } from "./hintFehlerPaie.js"; import { REFONTE_SCHRIFT_ASSISTENT_CSS } from "./schriftWieAssistent.js"; import { REFONTE_PRIMAER_KNOPF_CSS } from "./primaerKnopf.js"; import { REFONTE_TAGESBERICHT_NETZ_CSS } from "./tagesberichtNetz.js";   // M9 04.12 hotfix Schrift
import { REFONTE_KOMMUNIKATION_CSS } from "./kommunikation.js";
import { REFONTE_LOGISTIK_CSS } from "./logistik.js";
import { REFONTE_FUHRPARK_CSS } from "./fuhrpark.js";
import { REFONTE_PERSONAL_CSS } from "./personal.js";
import { REFONTE_LOHN_CSS } from "./lohn.js";
import { REFONTE_QM_CSS } from "./qm.js";
import { REFONTE_VERWALTUNG_CSS } from "./verwaltung.js";
import { REFONTE_MAAPP_CSS } from "./maapp.js"; import { REFONTE_MENUES_CSS } from "./menues.js";   // 23.12 CSS-BUERO : les menus du bureau
import { telefonZiel, TELEFON_QUER_CSS, tabletZiel, TABLET_GESTE_CSS, TABLET_COQUE_CSS } from "./telefonZiel.js";
import { REFONTE_TELEFON_KLEBEND_CSS } from "./telefonKlebend.js";
// 05.11.2026 · « px exacts partout » (Proprietaire) SANS casser le réglage « Schriftgröße » de chaque
// personne (lib/ui-schrift.js recalcule --fs-* selon son pourcentage) : chaque taille exacte d'une
// planche devient « N px × le facteur de l'utilisateur », lu sur --fs-5xl (30 px à 100 %).
// À 100 % au bureau le rendu est EXACTEMENT la planche ; à 120 % tout grandit comme avant.
// Et le PLANCHER DE LISIBILITÉ de la maison est gardé : sous 15 px, la taille ne descend jamais
// sous le palier --fs-* qu'elle remplaçait (au bureau ce palier vaut au plus N : la planche reste
// exacte ; au téléphone la maison relève ses paliers, lib/ui-schrift.js TELEFON_FS, et le texte suit).
const PALIER = (n) => (n < 10 ? "--fs-3xs" : n < 11 ? "--fs-xxs" : n < 12 ? "--fs-xs" : n < 13 ? "--fs-sm" : n < 15 ? "--fs-md" : null);
const MIT_SCHRIFTGROESSE = (css) => css.replace(/font-size:\s*(\d+(?:\.\d+)?)px/g, (_, n) => {
  const exakt = `calc(var(--fs-5xl,30px) * ${n} / 30)`;
  const p = PALIER(+n);
  return p ? `font-size:max(${exakt},var(${p}))` : `font-size:${exakt}`;
});
// LA DIGUE DES COULEURS (wortlaut-444) : chaque valeur de la palette validée (canvas v32) n'est
// écrite qu'UNE fois, en jeton --rfp-<hex> sur :root ; les règles la lisent par var(). Rendu identique
// (personne ne redéfinit --rfp-*), mais 246 hex et 41 rgba deviennent 64 + 15 déclarations.
const LANG = (h) => (h.length === 4 ? "#" + [...h.slice(1)].map((c) => c + c).join("") : h).toLowerCase();
const MIT_PALETTE_JETONS = (css) => {
  const jetons = new Map();
  const corps = css.replace(/#[0-9a-fA-F]{3,8}\b/g, (h) => {
    const n = "--rfp-" + LANG(h).slice(1);
    if (!jetons.has(n)) jetons.set(n, LANG(h).toUpperCase());
    return `var(${n})`;
  }).replace(/rgba?\([^()]*\)/g, (r) => {
    const n = "--rfp-a" + r.replace(/\s/g, "").replace(/^rgba?\(|\)$/g, "").split(",").map((x) => "-" + x.replace(".", "p")).join("");
    if (!jetons.has(n)) jetons.set(n, r);
    return `var(${n})`;
  });
  return `:root{${[...jetons].map(([n, v]) => `${n}:${v}`).join(";")}}` + corps;
};
// 08.11.2026 · B.css-mobile : la cible du pouce (44 px, var(--tap)) rendue sur téléphone aux gestes
// que la refonte ramenait à 28–40 px, posée APRÈS tout le reste (telefonZiel.js). Messagerie et app MA hors champ.
export const REFONTE_TELEFON_ZIEL_CSS = telefonZiel(REFONTE_SIDE_CSS + REFONTE_KOPF_CSS + REFONTE_SZENE_CSS + REFONTE_BASIS_CSS + REFONTE_ASSISTENZ_CSS + REFONTE_KOORDINATION_CSS + REFONTE_CONTROLLING_CSS + REFONTE_DISPO_CSS + REFONTE_LN_CSS + REFONTE_MATERIAL_CSS + REFONTE_LOGISTIK_CSS + REFONTE_FUHRPARK_CSS + REFONTE_PERSONAL_CSS + REFONTE_LOHN_CSS + REFONTE_QM_CSS + REFONTE_VERWALTUNG_CSS) + TELEFON_QUER_CSS + tabletZiel(REFONTE_SIDE_CSS + REFONTE_KOPF_CSS + REFONTE_LN_CSS + REFONTE_SZENE_CSS + REFONTE_BASIS_CSS + REFONTE_ASSISTENZ_CSS + REFONTE_KOORDINATION_CSS + REFONTE_CONTROLLING_CSS + REFONTE_DISPO_CSS + REFONTE_MATERIAL_CSS + REFONTE_LOGISTIK_CSS + REFONTE_FUHRPARK_CSS + REFONTE_PERSONAL_CSS + REFONTE_LOHN_CSS + REFONTE_QM_CSS + REFONTE_VERWALTUNG_CSS) + TABLET_GESTE_CSS + TABLET_COQUE_CSS;   // 12.11 M2.reste-non-fait (403 tactile ; famille 2 : TABLET_GESTE_CSS, gestes de .main ; coque : side/kopf/ln dans tabletZiel + TABLET_COQUE_CSS, gestes de .side ; tout sous coarse) : la cure aussi sur tablette (pointer:coarse) ; sans side/kopf (coque, plus tard), ln (smart-f3), kommunikation/maapp (hors champ)
export const REFONTE_CSS = MIT_PALETTE_JETONS(MIT_SCHRIFTGROESSE(REFONTE_SIDE_CSS + REFONTE_KOPF_CSS + REFONTE_SZENE_CSS + REFONTE_BASIS_CSS + REFONTE_ASSISTENZ_CSS + REFONTE_KOORDINATION_CSS + REFONTE_CONTROLLING_CSS + REFONTE_DISPO_CSS + REFONTE_LN_CSS + REFONTE_MATERIAL_CSS + REFONTE_HINT_FEHLER_CSS + REFONTE_KOMMUNIKATION_CSS + REFONTE_LOGISTIK_CSS + REFONTE_FUHRPARK_CSS + REFONTE_PERSONAL_CSS + REFONTE_LOHN_CSS + REFONTE_QM_CSS + REFONTE_VERWALTUNG_CSS + REFONTE_SCHRIFT_ASSISTENT_CSS + REFONTE_PRIMAER_KNOPF_CSS + REFONTE_TAGESBERICHT_NETZ_CSS + REFONTE_MENUES_CSS + REFONTE_MAAPP_CSS + REFONTE_HINT_FEHLER_PAIE_CSS + REFONTE_TELEFON_KLEBEND_CSS + REFONTE_HINT_FEHLER_VERWALTUNG_CSS + REFONTE_TELEFON_ZIEL_CSS));   // M9 29.11 : .hint.rot reste une erreur sous les racines de material.js (hintFehler.js ; hier : la note pointillée de material.js:131) ; puis, en fin (juste avant le bloc tactile, qui reste le dernier), sous System-Health, Mein Konto et Medizinisch (hintFehlerVerwaltung.js ; hier : les notes de verwaltung.js:162/:174 et personal.js:24/:130) ; M9 30.11 : et, après controlling.js et lohn.js, sous Finanzen, Pilotage et Lohn-Konditionen (hintFehlerPaie.js ; hier : la note de controlling.js:52)
