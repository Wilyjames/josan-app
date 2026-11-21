// NUIT-1121 (M8.projektierung) — les deux restes de la famille « dates ISO » de l'Unterkunft :
//  ① le panneau legacy « MEINE UNTERKUNFT » du Mitarbeiter (src/legacy/App.jsx, MaUnterkunftPanel)
//     écrivait « 📆 2026-12-07 → 2026-12-11 » ; la maquette du profil écrit déjà TT.MM.JJJJ ;
//  ② la cloche Disposition « Belegung ohne Mitarbeiter-Konto » portait la période en ISO
//     (P027-2, 11.11 : les avis Unterkunft écrivent « 09.11.2026 »). Les données restent ISO.
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { unterkunftRepository as U, UNTERKUNFT_BELEGUNG_EMPFAENGER } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setGlobalDemo(false); _resetDemo(); });

describe("NUIT-1121 · restes de dates ISO, Unterkunft", () => {
  it("① MaUnterkunftPanel : la période du séjour passe par anzeigeTag", () => {
    const src = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
    const panel = src.slice(src.indexOf("function MaUnterkunftPanel("));
    const zeile = panel.slice(0, panel.indexOf("<MaUnterkunftKommend")).split("\n").find((z) => z.includes("📆"));
    expect(zeile).toBeTruthy();
    expect(zeile).not.toMatch(/\{b\.von\|\|"\?"\}/);
    expect(zeile).toContain('{b.von?anzeigeTag(b.von):"?"}');
    expect(zeile).toContain('{b.bis?anzeigeTag(b.bis):tt("offen")}');
  });
  it("② « Belegung ohne Mitarbeiter-Konto » : 07.12.2026 → 11.12.2026, puis « → offen »", async () => {
    const u = await U.anlegen({ name: "Beispielheim", adresse: "Musterweg 1, Musterstadt", plaetze: 4 }, "Banc");
    await U.belegen(u.id, { name: "Banc Gast", von: "2026-12-07", bis: "2026-12-11" }, "Banc");
    await U.belegen(u.id, { name: "Banc Gast Zwei", von: "2026-12-08" }, "Banc");
    const l = (await notificationsRepository.list({ art: "dispo", drole: UNTERKUNFT_BELEGUNG_EMPFAENGER[0] }))
      .filter((n) => n.typ === "unterkunft_belegung_ohne_konto").map((n) => n.text);
    expect(l).toContain("Banc Gast: Beispielheim · Musterweg 1, Musterstadt — 07.12.2026 → 11.12.2026. Diese Person wurde NICHT benachrichtigt.");
    expect(l).toContain("Banc Gast Zwei: Beispielheim · Musterweg 1, Musterstadt — 08.12.2026 → offen. Diese Person wurde NICHT benachrichtigt.");
    expect((await U.liste())[0].belegungen[0].von).toBe("2026-12-07");
  });
});
