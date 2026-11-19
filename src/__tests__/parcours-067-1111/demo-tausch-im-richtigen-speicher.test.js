// VERT (M2.fix-app-a, 11.11.2026, m2/zero-p067-6-1111) — était ROUGE VOULU : le monde démo range un Schicht-Tausch (et un Vorschuss) dans `state:antraege` — à verdir par la correction dans
//   src/lib/demoData.js:240-241 (demo3 / demo4 déplacés vers `sonstige_antraege`). Rapport : docs/PARCOURS-1111/067.md (P067-6).
// ============================================================
//  PARCOURS 067 (11.11.2026) · Geschäftsführung · Kommunikation.
//  Vu à l'écran (monde de banc = demoData) : menu « Anträge 2 », rail Team « Anträge 3 », Team › Anträge « Zu entscheiden · 3 »
//  avec « Arvid Brachfeld · Schicht-Tausch offen », mais l'écran Anträge dit « SCHICHT-TAUSCH (0 offen) — Keine offenen Tauschanträge ».
//  L'app crée les Tausch et Vorschüsse dans `state:sonstige_antraege` (antraege/repository.js:120, MaSonstigeAntraege) ;
//  `state:antraege` ne porte que Urlaub / Krank. La démo doit suivre la même règle, sinon trois chiffres pour une seule file.
// ============================================================
import { describe, it, expect } from "vitest";
import { demoData } from "../../lib/demoData.js";

describe("P067-6 · démo : Tausch et Vorschuss dans le magasin où l'app les crée", () => {
  it("state:antraege (demoStates.antraege) ne contient ni Tausch ni Vorschuss", () => {
    const a = (demoData().demoStates || {}).antraege || [];
    expect(a.length).toBeGreaterThan(0);
    expect(a.filter((x) => x && (x.typ === "tausch" || x.typ === "vorschuss")).map((x) => x.id)).toEqual([]);
  });
});
