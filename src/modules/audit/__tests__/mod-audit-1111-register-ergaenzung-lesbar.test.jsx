// ============================================================
//  11.11.2026 · MOD-AUDIT 3 — LE COMPLÉMENT D'UNE MELDUNG SE LIT COMME LE
//  RESTE DU DOSSIER.
//
//  AUD-D15-004 (04.11) a tranché pour l'écran du registre : le jour s'écrit
//  TT.MM.JJJJ, et une adresse e-mail n'est pas un nom — l'écran dit le PROFIL
//  qui a agi. La règle tenait pour « erfasst von » ; elle ne tenait pas pour :
//    · les Ergänzungen (R3.3) : `e.von` sortait tel quel, donc l'adresse du
//      compte quand le compte n'a pas de nom ;
//    · le texte que la porte du Mitarbeiter fabrique elle-même, « Vorfall am
//      2026-10-01 » : un jour ISO au milieu d'une phrase allemande.
//
//  MONDE INVENTÉ : « Musterstadt Hbf », « Gerda Muster ».
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { NK_QK } from "../../../lib/audit/nichtkonformitaeten.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import NkRegister from "../components/NkRegister.jsx";

const MAIL = "p-rolle-monteur@josan-test.invalid";
const DOSSIER = {
  id: "NK-20261001-0001", erfasstAm: "2026-10-01T08:00:00.000Z",
  erfasstVon: "Gerda Muster", erfasstRolle: "mitarbeiter",
  herkunft: { art: "meldung", ref: null },
  ziel: { art: "baustelle", id: "Musterstadt Hbf", bezeichnung: "Musterstadt Hbf" },
  titel: "Absperrung fehlte", beschreibung: "Das Band lag am Boden.\nVorfall am 2026-10-01",
  bewertung: null, sofortmassnahme: null, ursache: null, massnahmen: [], wirksamkeit: null, abschluss: null,
  ergaenzungen: [
    { von: MAIL, rolle: "einsatzleiter", am: "2026-10-02T09:00:00.000Z", beschreibung: "Auch am Gleis 4.\nVorfall am 2026-10-02", ref: null },
    { von: "Gerda Muster", rolle: "mitarbeiter", am: "2026-10-03T09:00:00.000Z", beschreibung: null, ref: null },
  ],
};
const rendre = () => {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  qc.setQueryData(NK_QK, [DOSSIER]);
  return renderToStaticMarkup(createElement(QueryClientProvider, { client: qc },
    createElement(NkRegister, { drole: "qm" })));
};
const stueck = (html, anker) => {
  const i = html.indexOf(`data-anker="${anker}"`);
  return i < 0 ? "" : html.slice(i, html.indexOf("</ul>", i));
};

describe("MOD-AUDIT 3 · Ergänzungen et description, lisibles", () => {
  it("une Ergänzung signée d'une adresse dit le PROFIL, jamais l'adresse", () => {
    const html = rendre();
    const erg = stueck(html, "nk.ergaenzungen");
    expect(erg).not.toContain("@");
    expect(html).not.toContain(MAIL);
    expect(erg).toContain(DROLE_LABEL.einsatzleiter);
  });

  it("une Ergänzung signée d'un NOM garde son nom", () => {
    expect(stueck(rendre(), "nk.ergaenzungen")).toContain("Gerda Muster");
  });

  it("« Vorfall am » s'écrit en TT.MM.JJJJ, dans la description comme dans l'Ergänzung", () => {
    const html = rendre();
    expect(html).toContain("Vorfall am 01.10.2026");
    expect(html).toContain("Vorfall am 02.10.2026");
    expect(html).not.toMatch(/Vorfall am \d{4}-\d{2}-\d{2}/);
  });
});
