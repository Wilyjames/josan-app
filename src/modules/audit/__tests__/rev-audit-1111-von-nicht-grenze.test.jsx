// ============================================================
//  11.11.2026 · REV-AUDIT 9 — TRANCHÉ (délégation de le propriétaire) : la chaîne de
//  preuve d'un chantier mesure TOUS ses jours passés jusqu'au Stichtag, même
//  ceux d'avant le « Von » de la période de la Mappe (point 11 de l'audit).
//  Le « Von » choisit les CHANTIERS (umfangWaehlen), il ne coupe pas leurs
//  preuves : borner ferait passer en « vorhanden » un chantier dont un jour
//  antérieur n'a pas de LN — un manque qu'un auditeur trouvera, caché.
//  Ce banc épingle ce choix sur le vrai écran (rendu statique).
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AUDIT_MAPPE_QK, mappeNormalisieren } from "../../../data/repositories/auditMappe.js";
import AuditMappe from "../components/AuditMappe.jsx";

const tagFelder = { ln: "", lo: "", re: "", kritisch: "", tp: "", ap: "", shareId: "", sap: "" };
const leerTag = { uhrzeit: "", kunde: "", anr: "", status: "", pnr: "", ...tagFelder };
const leerPers = { funktion: "", gemeldet: "", abgerechnet: "", auto: "" };
const schicht = { ...leerTag, uhrzeit: "07:00-15:00", kunde: "Test", anr: "A-77" };
const mann = { ...leerPers, funktion: "100 SI", gemeldet: "Andrei" };
/** Le chantier A-77 a travaillé le 27.10 (avant la période) et le 03.11 (dedans). */
const w = (tag, monday, tagIdx) => ({ tag, monday, blocks: [{ addr: "", rechnr: "",
  titles: Array.from({ length: 7 }, (_, i) => (i === tagIdx ? "Musterbau" : "")),
  days: Array.from({ length: 7 }, (_, i) => (i === tagIdx ? schicht : leerTag)),
  pers: [{ perDay: Array.from({ length: 7 }, (_, i) => (i === tagIdx ? mann : leerPers)) }], mat: [] }] });
const QUELLEN = { weeks: [w("KW44", new Date(2026, 9, 26), 1), w("KW45", new Date(2026, 10, 2), 1)],
  wochenFehlend: 0, lnState: { "KW45|0|1": { st: "geprueft" } }, durchfuehrung: null, elkontrolle: null, nks: null, qualis: null, dokumente: [] };
const MAPPE = mappeNormalisieren({ id: "am-1", titel: "Audit November", angelegtAm: "2026-11-01T08:00:00.000Z", version: 2,
  auswahl: { zeitraum: { von: "2026-11-01", bis: "2026-11-05" } },
  umfang: { zeitraum: { von: "2026-11-01", bis: "2026-11-05" }, ausWievielen: 1 },
  baustellen: [{ aNummer: "A-77", name: "Musterbau", von: "2026-10-27", bis: "2026-11-03" }] });

describe("REV-AUDIT 9 · le « Von » ne coupe pas les preuves d'un chantier", () => {
  it("le 27.10 sans LN, avant la période du 01.11 : le maillon reste « fehlt »", () => {
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    qc.setQueryData(AUDIT_MAPPE_QK, [MAPPE]); qc.setQueryData(["projekte"], []);
    qc.setQueryData(["audit", "mappe-quellen"], QUELLEN);
    const h = renderToStaticMarkup(createElement(QueryClientProvider, { client: qc }, createElement(AuditMappe, { drole: "qm" })));
    const glied = h.slice(h.indexOf('data-glied="leistungsnachweis"'));
    expect(glied.slice(0, 600)).toContain('data-stand="fehlt"');
    // (le 03.11, dans la période, a son LN : borner par le « Von » rendrait « vorhanden »)
  });
});
