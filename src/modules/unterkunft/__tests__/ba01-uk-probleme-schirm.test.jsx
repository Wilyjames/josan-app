// ============================================================
//  M1.ba-01 · 12.11.2026 — « Gemeldete Probleme » au bureau Unterkunft (UkProbleme.jsx) et son montage.
//  Le cas ouvert porte son geste « Erledigt » pour un profil qui écrit l'Unterkunft, pas pour un autre ;
//  le cas clos montre la réponse ; UnterkunftBereich ne monte la section que sous l'interrupteur.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import UkProbleme from "../components/UkProbleme.jsx";

const PROBLEME = [
  { id: "u1", haus: "Haus Linde", text: "Anna Muster: Heizung aus", status: "offen", von: "Anna Muster", ts: "2026-11-10T08:00:00Z", fotoId: "ukp-1" },
  { id: "u3", haus: "Haus Linde", text: "Carla Clever: Fenster klemmt", status: "in_bearbeitung", kommentar: "Handwerker bestellt", ts: "2026-11-11T08:00:00Z" },
  { id: "u2", haus: "Haus Birke", text: "Bert Beispiel: Schlüssel fehlt", status: "erledigt", antwort: "Schlüssel liegt beim Hausmeister", erledigtAm: "2026-11-11T09:00:00Z" }];
const zeig = (drole) => renderToStaticMarkup(createElement(QueryClientProvider, { client: new QueryClient() },
  createElement(UkProbleme, { probleme: PROBLEME, drole, akteur: "Uta" })));

describe("Gemeldete Probleme · l'écran du bureau", () => {
  it("le cas ouvert : texte, maison, date, photo ; « Erledigt » pour le profil Unterkunft", () => {
    const h = zeig("unterkunft");
    expect(h).toContain("GEMELDETE PROBLEME");
    expect(h).toContain("(2 offen)");
    expect(h).toContain("Anna Muster: Heizung aus");
    expect(h).toContain("Haus Linde");
    expect(h).toContain("10.11.2026");
    expect(h).toContain('data-anker="unterkunft.problem-erledigen"');
    expect(h).toContain('data-anker="unterkunft.problem-foto"');
  });
  it("T03 · « Übernehmen » sur le cas offen seulement ; le cas en Bearbeitung montre son statut et son commentaire, et garde « Erledigt »", () => {
    const h = zeig("unterkunft");
    expect((h.match(/data-anker="unterkunft.problem-uebernehmen"/g) || []).length).toBe(1);
    expect(h).toContain('data-status="in_bearbeitung"');
    expect(h).toContain("Handwerker bestellt");
    expect((h.match(/data-anker="unterkunft.problem-erledigen"/g) || []).length).toBe(2);
  });
  it("le cas clos montre la réponse donnée au MA", () => {
    const h = zeig("unterkunft");
    expect(h).toContain("Schlüssel liegt beim Hausmeister");
    expect(h).toContain('data-anker="unterkunft.problem-erledigt"');
  });
  it("un profil sans droit d'écriture Unterkunft (kraftstoff) ne voit pas le geste « Erledigt »", () => {
    expect(zeig("kraftstoff")).not.toContain('data-anker="unterkunft.problem-erledigen"');
  });
  it("UnterkunftBereich monte la section SEULEMENT sous l'interrupteur (éteint = l'écran d'aujourd'hui)", () => {
    const src = fs.readFileSync(new URL("../components/UnterkunftBereich.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/\{ukProblemFallAn\(\) && <UkProbleme /);
    expect((src.match(/<UkProbleme /g) || []).length).toBe(1);
  });
});
