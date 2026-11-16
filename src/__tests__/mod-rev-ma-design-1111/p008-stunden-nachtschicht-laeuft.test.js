// Repris du parcours 008 (a/parcours-008-1111 @eacfcba5d9), VERT dans la revue ma-design — était : après minuit, Stunden (Verlauf, Tag) étiquette « geplant » la Nachtschicht de la veille qui court encore, au lieu de « läuft heute » — à verdir par la correction dans src/modules/maDesign2/stunden/Stunden.jsx (l. 85, `today` comparé sur la date seule)
// ============================================================
//  PARCOURS 008 (11.11.2026, 00:0x) · Mitarbeiter · Stunden ▸ Verlauf ▸ Tag.
//  Mardi 20:00–04:30, mercredi 00:30 : la ligne dit « geplant ». Cause :
//  `zeile()` pose `today = geplant && isoDay(d) === heute` — jour de DÉBUT
//  seulement. Correction : `today: !!e.geplant && (isoDay(d) === heute ||
//  (!!(e.von && e.bis && e.bis <= e.von) && isoDay(new Date(d.getTime() + 864e5)) === heute))`
//  (une Nachtschicht non finie, donc encore « geplant », court ce jour-là).
// ============================================================
import { describe, it, expect } from "vitest";
import { zeile } from "../../modules/maDesign2/stunden/Stunden.jsx";

describe("PARCOURS 008 · Stunden : une Nachtschicht en cours après minuit « läuft heute »", () => {
  it("mardi 20:00–04:30, vue le mercredi 00:30 (encore geplant) → today", () => {
    const e = { id: "x", geplant: true, date: new Date(2026, 10, 10), von: "20:00", bis: "04:30", baustelle: "Baustelle Bank", net: 480, sp: {} };
    const r = zeile(e, "2026-11-11");
    expect(r.night).toBe(true);
    expect(r.today, "la Schicht court encore à 00:30").toBe(true);
  });
  it("contrôle : une Schicht de jour du mardi, vue mercredi, n'est pas « heute »", () => {
    const e = { id: "y", geplant: true, date: new Date(2026, 10, 10), von: "07:00", bis: "15:00", baustelle: "Baustelle Bank", net: 450, sp: {} };
    expect(zeile(e, "2026-11-11").today).toBe(false);
  });
});
