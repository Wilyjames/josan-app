// LIVE · 25.12.2026 (ZWILLING-SMART-2) — woher die Zeilen kommen : der Verlauf (public.event_log) durch verlauf_seite, mit den Rechten und Masken, die der Schirm « Verlauf » auch hat. Nur gelesen.
// Wer den Verlauf nicht sieht, sieht auch hier nichts ; die Verwaltung sieht ihre eigenen Bereiche, wie in « Stammdaten ». Z1 baut den schnellen Strom : er ersetzt `lesen` und `horchen`, sonst nichts.
import { tabelleLesen, aufTabellenEintrag, verlaufModus } from "../../../lib/verlaufTabelle.js";
import { ansichtenVon } from "../../../lib/roles.js";
import { gehaltMaskieren } from "../../verlauf/lohnMaske.js";
import { ohneVerdeckteInEngerSicht } from "../../verlauf/sicht.js";

export const TAKT_MS = 3000, RUHE_MS = 60000, MEHR = 2000, RAND_MS = 5 * 60000;
/** Dieselbe Liste wie EIGENE_VERLAUF_DOMAENEN (App.jsx) ; der Test vergleicht sie. */
export const EIGENE = Object.freeze({ verwaltung: ["verwaltung", "antraege", "dateien", "stammdaten"] });
/** « alles », eine Liste von Bereichen, oder null : kein Verlauf für dieses Profil. */
export function rechtVon(profil) { if (!profil) return null; try { if ((ansichtenVon(profil) || []).includes("verlauf")) return "alles"; } catch { return null; } return EIGENE[profil] || null; }

export const VERLAUF = Object.freeze({
  da: () => verlaufModus() === "tables",
  /** → { eintraege, abgeschnitten } ; wirft, wenn nichts ankam. */
  async lesen({ von, bis = null, profil }) {
    const recht = rechtVon(profil); if (!recht) return { eintraege: [], abgeschnitten: false }; const r = await tabelleLesen({ von, ...(bis ? { bis } : {}), max: MEHR });
    const l = recht === "alles" ? r.eintraege : ohneVerdeckteInEngerSicht(r.eintraege.filter((e) => recht.includes(String(e.domaene || "")))); return { eintraege: l.map((e) => gehaltMaskieren(e, profil)), abgeschnitten: !!r.abgeschnitten };
  },
  horchen: (f) => aufTabellenEintrag(f),
});
