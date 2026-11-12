// BANC (rouge sur la prod 145305cc56, vert avec le correctif) : Baustellen-Postfach › « DOKUMENT HINZUFÜGEN » — le sous-titre promet « Leistungsnachweis,
// Rechnung, Tankbeleg oder Foto … hinzufügen — mit Einsatzzeitraum » à l'Einsatzleitung, qui ne reçoit QUE le
// choix « 📷 Foto » (sans Zeitraum : « Zeitraum und A-Nummer gelten hier nicht ») — à verdir par la correction
// dans src/modules/dateien/components/BaustellenPostfach.jsx:516.
//
// PARCOURS 023 (Einsatzleiter · Kraftstoff), vu au build local (compte p-rolle-einsatzleiter, 1366×768 et
// 390×844) : l'Einsatzleiter cherche où déposer le Tankbeleg qu'on lui tend sur le chantier ; la phrase lui dit
// « Tankbeleg … hinzufügen », l'écran ne lui offre que la photo. Les quatre choix sont filtrés juste au-dessus
// (`modi`, l.507-512 : DARF_LN / DARF_RECH / DARF_TANK = sonder.postfach_tankbeleg) ; la phrase, elle, est fixe.
// Monde INVENTÉ (semaine de démo de la maison).
import { describe, it, expect, beforeAll } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { setDemo } from "../../lib/storage.js";
import { demoData } from "../../lib/demoData.js";
import BaustellenPostfach from "../../modules/dateien/components/BaustellenPostfach.jsx";

const D = demoData();
const rendre = (drole) => {
  setVerlaufAkteur({ name: "P023 " + drole, rolle: drole, drole });
  return renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient },
    createElement(BaustellenPostfach, { data: { weeks: D.weeks, stammdaten: D.stammdaten }, weeks: D.weeks, lnState: {},
      toast: null, embedded: true, drole, updateWeek: () => {} })));
};
const bloc = (h) => { const i = h.indexOf("DOKUMENT HINZUFÜGEN"); expect(i, "le bloc est rendu").toBeGreaterThan(-1); return h.slice(i, i + 1500); };

describe("PARCOURS 023 · Postfach « Dokument hinzufügen » — la phrase dit ce que le profil peut ajouter", () => {
  beforeAll(() => { setDemo(true); });
  it("témoin : l'Einsatzleitung n'a que la photo (aucun choix Tankbeleg / LN / Rechnung)", () => {
    const b = bloc(rendre("einsatzleiter"));
    expect(b).toContain("📷 Foto");
    expect(b).not.toContain("⛽ Tankbeleg");
    expect(b).not.toContain("✅ Leistungsnachweis");
  });
  it("témoin : le Teamleiter a bien les quatre choix (la phrase complète lui est juste)", () => {
    const b = bloc(rendre("teamleiter"));
    expect(b).toContain("⛽ Tankbeleg");
  });
  it("ROUGE : la phrase de l'Einsatzleitung ne promet ni Tankbeleg, ni Leistungsnachweis, ni Rechnung", () => {
    const b = bloc(rendre("einsatzleiter"));
    const satz = b.slice(0, b.indexOf("📷 Foto"));
    expect(satz).not.toContain("Tankbeleg");
    expect(satz).not.toContain("Leistungsnachweis");
  });
});
