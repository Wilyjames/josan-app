// 08.11.2026 · LAUF 4 · B1 — décisions de Wilfrid (03:40Z) et de B (correction) sur « Gesendet » :
//  ① la 1re étape d'un envoi s'appelle « Gesendet » (plus « Eingereicht ») — chat/gesendetAnsicht.js schritte[0] ;
//  ② un envoi « abgelehnt » : carte GRISÉE, le MOTIF visible (bearbeitungNotiz de la Dispo, ou kollegeGrund
//     d'un tausch), SANS bouton, et le libellé de statut sur --st-gefahr (jamais le vert d'une étape franchie).
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { gesendetKarte } from "../../chat/gesendetAnsicht.js";
import { gesendetGruppen } from "../gesendetGruppen.js";
import TeamGesendet from "../TeamGesendet.jsx";

const a = (status, mehr = {}) => ({ id: "a1", typ: "urlaub", name: "MA-13", von: "2026-11-19", bis: "2026-11-20", status, erstellt: "2026-11-05T09:00:00Z", ...mehr });
const html = (x) => renderToStaticMarkup(<TeamGesendet gruppen={gesendetGruppen([x], () => true)} />);

describe("Gesendet · libellés et refus", () => {
  it("① la 1re étape est « Gesendet »", () => {
    expect(gesendetKarte(a("eingereicht")).schritte[0]).toBe("Gesendet");
    expect(gesendetKarte(a("genehmigt")).schritte).not.toContain("Eingereicht");
    expect(html(a("eingereicht"))).not.toContain("Eingereicht");
  });
  it("② abgelehnt : motif repris du serveur (Dispo ou collègue)", () => {
    expect(gesendetKarte(a("abgelehnt", { bearbeitungNotiz: "Kein Resturlaub" })).grund).toBe("Kein Resturlaub");
    expect(gesendetKarte(a("abgelehnt", { typ: "tausch", kollegeGrund: "Ich bin krank" })).grund).toBe("Ich bin krank");
    expect(gesendetKarte(a("genehmigt", { bearbeitungNotiz: "ok" })).grund).toBe(null);
  });
  it("② abgelehnt : carte grisée, motif visible, sans bouton, statut sur --st-gefahr", () => {
    const h = html(a("abgelehnt", { bearbeitungNotiz: "Kein Resturlaub" }));
    expect(h).not.toMatch(/<button[^>]*data-a="w-open"/);
    expect(h).toMatch(/class="mx-team-t-row mx-team-aus"/);
    expect(h).toContain("Kein Resturlaub");
    expect(h).toMatch(/<span class="mx-team-gefahr"><i><\/i>Abgelehnt/);
  });
  it("contre-preuve : un envoi en cours reste un bouton, sans gris", () => {
    const h = html(a("eingereicht"));
    expect(h).toMatch(/<button class="mx-team-t-row" data-a="w-open"/);
    expect(h).not.toContain("mx-team-aus");
  });
});
