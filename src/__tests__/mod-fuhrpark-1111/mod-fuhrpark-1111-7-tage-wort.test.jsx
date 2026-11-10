// ============================================================
//  11.11.2026 · AUDIT « fuhrpark » ⑦ — « in 1 Tagen », « 1 Tage überfällig »,
//  « läuft in 0 Tagen ab » : le singulier et le jour même se disent.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { berlinTag, berlinTagPlus } from "../../lib/dates.js";
import { inTagenWort, tageZahl, ueberfaelligWort } from "../../modules/fuhrpark/tageWort.js";
import { fuehrerscheinStatus, fahrerOptionLabel } from "../../modules/fuhrpark/logic.js";
import FuhrparkBereich from "../../modules/fuhrpark/components/FuhrparkBereich.jsx";

describe("⑦ les trois mots", () => {
  it("à venir : heute · morgen · in n Tagen", () => {
    expect([0, 1, 2, 24].map(inTagenWort)).toEqual(["heute", "morgen", "in 2 Tagen", "in 24 Tagen"]);
  });
  it("compte et retard : singulier à 1, le signe ne compte pas", () => {
    expect([0, 1, 5].map(tageZahl)).toEqual(["0 Tage", "1 Tag", "5 Tage"]);
    expect([-1, -21, 1].map(ueberfaelligWort)).toEqual(["1 Tag überfällig", "21 Tage überfällig", "1 Tag überfällig"]);
  });
});

describe("⑦ le permis : le libellé du statut", () => {
  const now = new Date("2026-11-11T09:00:00.000Z");
  const fs = (gueltigBis) => fuehrerscheinStatus({ nummer: "B-1", gueltigBis }, now);
  it("aujourd'hui, demain, dans 24 jours", () => {
    expect(fs("2026-11-11").label).toBe("läuft heute ab");
    expect(fs("2026-11-12").label).toBe("läuft morgen ab");
    expect(fs("2026-12-05").label).toBe("läuft in 24 Tagen ab");
    expect(fs("2026-11-11").fahrbereit, "le dernier jour, il roule encore").toBe(true);
    expect(fahrerOptionLabel("Anna", fs("2026-11-12"))).toBe("⏳ Anna — läuft morgen ab");
  });
});

describe("⑦ l'écran « TÜV & Wartung », rendu réel", () => {
  const heute = berlinTag(new Date());
  const fz = (id, tage) => ({ id, kennzeichen: "MOD-T " + id, typ: "auto", status: "verfuegbar", tuevBis: berlinTagPlus(heute, tage), mitarbeiterId: null });
  const html = (() => {
    queryClient.setQueryData(["fuhrpark", "uebersicht"], {
      fahrzeuge: [fz("a", 1), fz("b", 0), fz("c", -1), fz("d", 12)],
      zuordnungen: [], einstellungen: {}, kfzKosten: [], versicherungen: [], fuehrerscheine: {}, protokolle: [], dokumente: [], fahrzeugAnfragen: [],
      ereignisse: [{ id: "e1", fahrzeugId: "a", typ: "wartung", datum: berlinTagPlus(heute, 1), beschreibung: "Inspektion", kosten: 0 }],
    });
    return renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient },
      createElement(FuhrparkBereich, { view: "fzwartung", mitarbeiter: [], data: {}, toast: () => {}, drole: "fuhrpark" })));
  })();
  it("plus de « 1 Tagen », « 0 Tagen » ni « 1 Tage »", () => {
    expect(html).not.toMatch(/\b[01] Tagen\b/);
    expect(html).not.toMatch(/\b1 Tage\b/);
  });
  it("demain, aujourd'hui, un jour de retard, et le pluriel inchangé", () => {
    expect(html).toContain("TÜV morgen");
    expect(html).toContain("TÜV heute");
    expect(html).toContain("TÜV abgelaufen · 1 Tag überfällig");
    expect(html).toContain("TÜV in 12 Tagen");
    expect(html).toContain("geplant · morgen");
  });
});
