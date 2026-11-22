// Ordre n°1020 (22.11) — Überwachung : « Kosten je Abteilung » (Tag / KW / Monat).
// Banc d'abord ROUGE sur la base : sous la clé AN `ueberwachung:kosten_abteilung_1122`,
// le profil Überwachung (UeberwachungTab) porte le bloc « Kosten je Abteilung ».
import { createElement } from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const schalter = { an: false };
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()),
  schalterAn: (d) => schalter.an && d === "ueberwachung:kosten_abteilung_1122" }));

const { UeberwachungTab } = await import("../../modules/koordination/components/TeamleiterBereich.jsx");

const KO = { todos: [{ id: "t1", titel: "A (erfunden)", besitzerRolle: "einsatzleiter", status: "offen" }],
  todoOrganisationAkzeptieren: async () => {}, todoOrganisationZurueckziehen: async () => {} };
const rendre = (akteur = "teamleiter") => renderToStaticMarkup(createElement(QueryClientProvider, { client: new QueryClient() },
  createElement(UeberwachungTab, { ko: KO, toast: null, akteur, istErreichbar: (v) => ["fuel", "unterkunft", "todosall"].includes(v), goto: () => {} })));

describe("n°1020 · bloc « Kosten je Abteilung » dans le profil Überwachung", () => {
  beforeEach(() => { schalter.an = false; });
  it("AN : le bloc est rendu, avec le sélecteur Tag / KW / Monat", () => {
    schalter.an = true;
    const html = rendre();
    expect(html).toContain('data-anker="ueberwachung-kosten-abteilung"');
    expect(html).toContain("KOSTEN JE ABTEILUNG");
    expect(html).toMatch(/>Tag</);
    expect(html).toMatch(/>KW</);
    expect(html).toMatch(/>Monat</);
  });
});
