// ============================================================
//  Z1 · FARBE (13.12.2026) — LA PALETTE PREMIUM PARTAGÉE DU ZWILLING (clé zwilling:farbe_premium_1213, AUS par défaut).
//  UN seul fichier de jetons pour tous les écrans du Zwilling (Regler & Simulation, Mein digitaler Zwilling, Lage,
//  Leitstand, Digitaler Zwilling). Préfixe commun : --zp-*.
//  Mode d'emploi : sur la racine de l'écran, quand `farbeAn()` est vrai SEULEMENT, poser l'attribut `data-zp-farbe=""`
//  et monter `<style>{ZP_FARBE_TOKENS}</style>`. Clé coupée : ni attribut ni feuille — le rendu d'hier, à l'octet.
//  Les jetons sont portés par `[data-zp-farbe]` (jamais :root) : hors d'un écran allumé, ils n'existent pas.
//  Contraste mesuré (banc farbe-premium-1213.test.js) : chaque couleur de texte ≥ 4,5:1 sur sa carte et sur son fond teinté,
//  en clair (carte #FFFFFF, fond #F6F4EE) comme en sombre (carte #1B222D, fond #141922).
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const FARBE_SCHALTER = "zwilling:farbe_premium_1213";
export const farbeAn = () => { try { return schalterAn(FARBE_SCHALTER) === true; } catch { return false; } };

/** Les sens et leurs teintes (texte / trait, fond teinté). Ordre stable : il sert aux bancs de contraste. */
export const ZP_SINNE = Object.freeze(["ziel", "schritt", "vorwarn", "gefahr", "ok", "standard", "a", "b", "erinnerung", "veraltet"]);

/** Valeurs claires et sombres (la seule source ; la feuille ci-dessous en est tirée). */
export const ZP_HELL = Object.freeze({
  ziel: ["#1D4F9E", "#E9F0FB"], schritt: ["#6A3FA3", "#F2ECFA"], vorwarn: ["#8A5100", "#FCF2DE"], gefahr: ["#B3261E", "#FCECEA"],
  ok: ["#1E7146", "#E5F4EB"], standard: ["#5A6576", "#EFF1F4"], a: ["#0B6577", "#E2F3F6"], b: ["#A2336F", "#FAEAF2"],
  erinnerung: ["#0E6B5C", "#E2F4F0"], veraltet: ["#6B5A2E", "#F4EFE2"],
});
export const ZP_DUNKEL = Object.freeze({
  ziel: ["#93B8F6", "#1C2A44"], schritt: ["#C7A9F0", "#2A2342"], vorwarn: ["#F1BF5F", "#33280F"], gefahr: ["#F3988F", "#3B1D1B"],
  ok: ["#7BD3A3", "#15301F"], standard: ["#AAB5C3", "#262E3A"], a: ["#72D0E0", "#12313A"], b: ["#F19CC8", "#3A1D2E"],
  erinnerung: ["#74D6C3", "#13312C"], veraltet: ["#D9C38C", "#2F2A1C"],
});
/** Le bouton principal : fond plein, texte dessus. */
export const ZP_HAUPT = Object.freeze({ hell: ["#1D4F9E", "#FFFFFF"], dunkel: ["#93B8F6", "#0E1A2E"] });
/** Les teintes des profils (rotation stable sur la liste du bureau). */
export const ZP_PROFIL_TOENE = Object.freeze(["ziel", "schritt", "a", "b", "ok", "vorwarn", "erinnerung"]);

const block = (t, haupt) => [
  ...ZP_SINNE.flatMap((s) => [`--zp-${s}:${t[s][0]}`, `--zp-${s}-fl:${t[s][1]}`]),
  `--zp-haupt:${haupt[0]}`, `--zp-haupt-text:${haupt[1]}`,
].join(";");

/** La feuille des jetons : clair sur `[data-zp-farbe]`, sombre sous `[data-theme=dark]`. */
export const ZP_FARBE_TOKENS = `[data-zp-farbe]{${block(ZP_HELL, ZP_HAUPT.hell)};--zp-rand:0.25rem;--zp-tint:6%}
[data-theme=dark] [data-zp-farbe]{${block(ZP_DUNKEL, ZP_HAUPT.dunkel)};--zp-tint:10%}
`;
