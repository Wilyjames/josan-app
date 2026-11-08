// ============================================================
//  08.11.2026 · LAUF 4 · B1-r5 — LA SOURCE PALETTE GARDÉE du magasin Team (B, point 1 : le monde palette = team.png, ligne pour ligne).
//  Seulement quand le monde palette est actif (DEV, ?dev=ma&welt=palette — paletteAktiv()) : l'écran Team lit SEED_MA_TEAM_B1
//  (les lignes, le héros, les compteurs de team.png) au lieu des hooks. Hors monde palette (prod, démo ordinaire) : null, rien ne change.
// ============================================================
import { paletteAktiv } from "../ma-design/seedPalette.js";
import { SEED_MA_TEAM_B1 } from "./seedPalette.maTeamB1.js";

/** Le seed de team.png, ou null hors du monde palette. */
export const paletteTeam = (aktiv = paletteAktiv()) => (aktiv ? SEED_MA_TEAM_B1 : null);

/** La ligne Unterweisung de MA-13 telle que team_gruppen_meine la rend (Heute la lit : typ, offen, frist, thema). */
export const UNTERWEISUNG_GRUPPE = Object.freeze({ id: "g-unt-gleisbereich", name: "Unterweisung Gleisbereich", typ: "unterweisung", thema: "Arbeiten im Gleisbereich",
  frist: "2026-11-10", offen: 1, verwalter: false, mitglieder: 14, bild: null,
  letzte: Object.freeze({ von: "Disposition", text: "Unterweisung: Arbeiten im Gleisbereich", am: "2026-11-08T16:00:00" }) });

/** Ce que gruppenServer.meine() rend dans le monde palette (point d'appel : chat/gruppen.js, demo.meine), ou null hors monde palette. */
export function paletteGruppenMeine(aktiv = paletteAktiv()) {
  const s = paletteTeam(aktiv);
  if (!s) return null;
  return { darf_anlegen: false, gruppen: s.gruppen.map((g) => (g.typ === "unterweisung" ? { ...UNTERWEISUNG_GRUPPE, ...g, thema: UNTERWEISUNG_GRUPPE.thema, frist: UNTERWEISUNG_GRUPPE.frist } : { ...g })) };
}
