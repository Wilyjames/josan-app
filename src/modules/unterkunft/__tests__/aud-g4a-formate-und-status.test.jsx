// ============================================================
//  04.11.2026 · BUSINESS-AUDIT, LOT g4a — les formats et le statut dit.
//  AUD-D12-005 · dates ISO à l'écran (« 2026-07-01 → offen », « kündbar bis
//                2026-12-01 », « TEILBEZAHLT … 2026-08 ») ;
//  AUD-D12-010 / D12-003 · un contrat dont `bis` est passé reste « AKTIV » ;
//  AUD-D12-012 · le salarié lit « 📆 2026-11-05 → 2026-11-06 » ;
//  AUD-D17-006 · « 14.025% · 18.885% » dans la répartition des eigene Kosten.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { datumDe, vertragStatusAm } from "../logic.js";
import { MaUnterkunftKommendListe } from "../components/MaUnterkunftKommend.jsx";
import { prozent } from "../../../lib/format.js";

const lies = (rel) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), "utf8");

describe("AUD-D12-005 · les dates de l'Unterkunft se lisent TT.MM.JJJJ", () => {
  it("jour, mois, et ce qui n'est pas une date reste tel quel", () => {
    expect(datumDe("2026-11-30")).toBe("30.11.2026");
    expect(datumDe("2026-08")).toBe("08.2026");
    expect(datumDe("")).toBe("");
    expect(datumDe("offen")).toBe("offen");
  });

  it("Verträge et Übersicht ne rendent plus `{v.von}` / `z.monat` bruts", () => {
    const vertraege = lies("../components/UnterkunftVertraege.jsx");
    expect(vertraege).not.toContain("📆 {v.von} → {v.bis");
    // Kalenderzeichen seit 26.12.2026 gezeichnet statt Emoji ; das Datum bleibt formatiert.
    expect(vertraege).not.toContain('{zeichen("📆")} {v.von}');
    expect(vertraege).toContain("{zeichen(\"📆\")} {datumDe(v.von)} → {v.bis ? datumDe(v.bis) : tt(\"offen\")}");
    const ue = lies("../components/UnterkunftUebersicht.jsx");
    expect(ue).not.toMatch(/\(\$\{a\.v\.bis\}\)/);
    expect(ue).toContain("${tt(\"kündbar bis\")} ${datumDe(a.deadline)}");
  });
});

describe("AUD-D12-010 · le statut d'un contrat se dit à la date", () => {
  it("bis passé → « Abgelaufen » ; storniert et beendet gardent leur mot", () => {
    expect(vertragStatusAm({ status: "Aktiv", von: "2026-11-02", bis: "2026-11-03" }, "2026-11-04")).toBe("Abgelaufen");
    expect(vertragStatusAm({ status: "Aktiv", von: "2026-11-02", bis: "2026-11-04" }, "2026-11-04")).toBe("Aktiv");
    expect(vertragStatusAm({ status: "Aktiv", von: "2026-07-01", bis: "" }, "2026-11-04")).toBe("Aktiv");
    expect(vertragStatusAm({ status: "Beendet", bis: "2026-10-31" }, "2026-11-04")).toBe("Beendet");
    expect(vertragStatusAm({ status: "Storniert", bis: "2026-10-31" }, "2026-11-04")).toBe("Storniert");
  });
});

describe("AUD-D12-012 · le salarié lit ses dates en allemand", () => {
  it("« 📆 05.11.2026 → 06.11.2026 »", () => {
    const unterkuenfte = [{ id: "u1", name: "AUDIT-G4A-Haus", adresse: "AUDIT-Str. 1",
      belegungen: [{ id: "b1", maId: "m07", name: "AUDIT M07", von: "2026-11-05", bis: "2026-11-06" }] }];
    const html = renderToStaticMarkup(createElement(MaUnterkunftKommendListe,
      { unterkuenfte, maId: "m07", name: "AUDIT M07", heute: "2026-11-04" }));
    expect(html).toContain("05.11.2026 → 06.11.2026");
    expect(html).not.toContain("2026-11-05");
  });
});

describe("AUD-D17-006 · la répartition des eigene Kosten parle allemand", () => {
  it("prozent(), plus `${a.prozent}%`", () => {
    const src = lies("../../statistik/components/StatistikBereich.jsx");
    expect(src).not.toContain("`${a.baustelle} ${a.prozent}%`");
    expect(src).toContain("`${a.baustelle} ${prozent(a.prozent)}`");
    expect(prozent(18.8867)).toBe("18,9 %");
  });
});
