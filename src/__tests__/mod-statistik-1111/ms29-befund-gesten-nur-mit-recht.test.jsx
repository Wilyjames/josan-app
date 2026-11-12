// mod-statistik 29 (11.11.2026) — LES GESTES D'UN BEFUND NE S'OFFRENT QU'À QUI PEUT LES FAIRE.
// « Befund anlegen », « Aufgabe anlegen » et « Abschließen » s'affichaient à tout profil qui voit l'écran
// Wirtschaft ; la porte (`torWache("kosten")`) refusait ensuite : un bouton qui ne rend qu'un refus. Les gestes
// inverses (BefundRueckwege) demandaient déjà le droit. AUCUN droit ne change, RIEN n'est caché (délégation du
// 10.11 : cacher à un profil ce qu'il voit reste chez le propriétaire) : les boutons restent, grisés, avec leur raison.
// Rendu réel de l'écran ; monde inventé.
import { describe, it, expect, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { darfSchreiben } from "../../lib/roles.js";
import Wirtschaft from "../../modules/statistik/components/Wirtschaft.jsx";

const ZEILEN = [{ baustelle: "BAU-MS29", kunde: "DB", tage: 10, anzahl: 20, erloes: 9000, kosten: 20000, gewinn: -11000, marge: -122.2,
  defizit: true, erloesFehlt: false, pauschalUmlage: 0, kategorien: [] }];
const BEFUND = { id: "bf-1", baustelle: "BAU-MS29", titel: "Kran doppelt abgerechnet", besitzerRolle: "lnb", status: "in_arbeit", ursacheArt: "hypothese",
  frist: "2026-12-10", nachweis: "Storno liegt vor", betrag: 500, monat: "2026-11", belege: [], verlauf: [] };
const ctx = (drole) => ({ rentab: { geld: { forderungen: [] }, res: { zeilen: ZEILEN, ankerKey: "2026-11", periode: "monat", summe: {}, basis: {} } },
  toast: () => {}, drole, schreibRechte: null, periode: "monat", anker: new Date(2026, 10, 11), st: { alleKosten: [] } });
const rendre = (drole) => { queryClient.setQueryData(["statistik", "befunde"], [BEFUND]);
  return renderToStaticMarkup(<QueryClientProvider client={queryClient}><Wirtschaft ctx={ctx(drole)} /></QueryClientProvider>); };

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setVerlaufAkteur({ name: "Probe MS29", rolle: "Statistiker", drole: "statistiker" }); queryClient.clear(); });

describe("mod-statistik 29 · Wirtschaft : gestes d'un Befund", () => {
  it("prémisse : le Statistiker a le droit « kosten », le Teamleiter non", () => {
    expect(darfSchreiben("kosten", "statistiker", null)).toBe(true);
    expect(darfSchreiben("kosten", "teamleiter", null)).toBe(false);
  });
  it("Statistiker : le Befund se lit, « Aufgabe anlegen » et « Abschließen » sont offerts", () => {
    const html = rendre("statistiker");
    expect(html).toContain("Kran doppelt abgerechnet");
    expect(html).toContain('data-anker="wirtschaft.befund.aufgabe"');
    expect(html).toContain('data-anker="wirtschaft.befund.abschliessen"');
  });
  it("Teamleiter : rien n'est caché — les trois gestes restent visibles, GRISÉS, avec leur raison", () => {
    const html = rendre("teamleiter");
    expect(html).toContain("Kran doppelt abgerechnet");                               // la lecture ne bouge pas
    const GRUND = "Nur Geschäftsführung, Administrator und Statistiker ordnen Kosten zu.";
    for (const anker of ["wirtschaft.befund.anlegen", "wirtschaft.befund.aufgabe", "wirtschaft.befund.abschliessen"]) {
      const m = html.match(new RegExp("<button[^>]*data-anker=\"" + anker.replace(/\./g, "\\.") + "\"[^>]*>"));
      expect(m, anker + " reste à l'écran").toBeTruthy();
      expect(m[0], anker).toContain("disabled");                                       // ROUGE avant : actif, et la porte refusait
      expect(m[0], anker).toContain(GRUND);
    }
  });
  it("Statistiker : « Aufgabe anlegen » n'est pas grisé", () => {
    const m = rendre("statistiker").match(/<button[^>]*data-anker="wirtschaft\.befund\.aufgabe"[^>]*>/)[0];
    expect(m).not.toContain("disabled");
  });
  it("et le mot du statut et du porteur est allemand (mod-statistik 13) : « In Arbeit », « LN-Management »", () => {
    const html = rendre("statistiker");
    expect(html).toContain("In Arbeit");
    expect(html).not.toContain(">in_arbeit<");
    expect(html).toContain("LN-Management");
  });
});
