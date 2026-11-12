// ============================================================
//  08.10.2026 · CLAUSE 396 — L'ÉCRAN DE L'AUDIT-MAPPE.
//
//  le propriétaire : « il doi avoir tout les outils necessaires pour preparer un
//  audit de la DB ». Ce banc garde l'écran : ses quatre pas et leurs ancres,
//  ses trois états qui ne se ressemblent pas, la Gleissicherung (Q7) dans la
//  chaîne, une source non lue qui se dit, un profil sans droit qui lit sans
//  geste, et son hôte dans la coque (import paresseux, menu, vue).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { readFileSync } from "node:fs";
import { setDemo } from "../../../lib/storage.js";
import { DISPO_ALLOW } from "../../../lib/roles.js";
import { AUDIT_MAPPE_QK, mappeNormalisieren } from "../../../data/repositories/auditMappe.js";
import AuditMappe from "../components/AuditMappe.jsx";

const SOURCE = readFileSync(new URL("../components/AuditMappe.jsx", import.meta.url), "utf8");
const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

const PROJEKTE = [
  { id: "p1", titel: "Musterstadt Hbf", kunde: "InfraGo", anrs: ["A-431"], zeitraum: { von: "2026-09-01", bis: "2026-09-30" } },
  { id: "p2", titel: "Beispieldorf", kunde: "InfraGo", anrs: ["A-118"], zeitraum: { von: "2026-09-05", bis: "2026-09-06" } },
];
const MAPPE = mappeNormalisieren({
  id: "AM-20261008-0001", titel: "DB-Audit Oktober", version: 4,
  versionen: [{ version: 1, am: "2026-10-08T08:00:00.000Z", von: "Quentin Prüfer", geste: "angelegt" }],
  auswahl: { zeitraum: { von: "2026-09-01", bis: "2026-10-07" }, kunde: "InfraGo", stichprobe: null, graine: null },
  umfang: { kunde: "InfraGo", graine: null, ausWievielen: 2 },
  baustellen: [{ aNummer: "A-118", name: "Beispieldorf" }, { aNummer: "A-431", name: "Musterstadt Hbf" }],
  hand: { "A-118": { betra: { stand: "vorhanden", von: "Quentin Prüfer", am: "2026-10-08T09:00:00.000Z" } } },
  gleis: { "A-118": {
    sicherungsplan: { erwartet: "V10", vorhanden: "V11" },
    posten: [{ id: "p1", name: "Ali Beispiel", funktion: "100", fortbildung: "2024-01-01", nachweisArt: "ELBA" }],
  } },
});

// Une clé ABSENTE de `quellen` prend le monde par défaut ; une clé posée à
// `undefined` veut dire « pas encore lue » (un paramètre par défaut ne
// distinguerait pas les deux).
const rendre = (props = {}, quellen = {}) => {
  const mappen = "mappen" in quellen ? quellen.mappen : [MAPPE];
  const projekte = "projekte" in quellen ? quellen.projekte : PROJEKTE;
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  if (mappen !== undefined) qc.setQueryData(AUDIT_MAPPE_QK, mappen);
  if (projekte !== undefined) qc.setQueryData(["projekte"], projekte);
  return renderToStaticMarkup(createElement(QueryClientProvider, { client: qc },
    createElement(AuditMappe, { drole: "qm", ...props })));
};

beforeEach(() => setDemo(true));
afterEach(() => setDemo(false));

describe("396 · l'écran de l'Audit-Mappe", () => {
  it("les quatre pas portent leurs ancres", () => {
    const html = rendre();
    for (const a of ["auditmappe.schirm", "auditmappe.kopf", "auditmappe.anlegen", "auditmappe.umfang",
      "auditmappe.ziehen", "auditmappe.kette", "auditmappe.baustelle", "auditmappe.glied",
      "auditmappe.gleis", "auditmappe.luecken", "auditmappe.luecke", "auditmappe.paket",
      "auditmappe.paket.summe", "auditmappe.version"]) {
      expect(html, a).toContain(`data-anker="${a}"`);
    }
  });

  it("le premier chantier s'ouvre sur ses treize maillons", () => {
    const html = rendre();
    expect(html.match(/data-anker="auditmappe\.glied"/g)).toHaveLength(13);
  });

  it("Q7 DANS LA CHAÎNE : la mauvaise forme et la Fortbildung tombée manquent, mesurées, sans geste à la main", () => {
    const html = rendre();
    const glied = (code) => {
      const i = html.indexOf(`data-glied="${code}"`);
      return html.slice(i, html.indexOf("</li>", i));
    };
    expect(glied("sicherungsplan")).toContain('data-stand="fehlt"');
    expect(glied("sicherungsplan")).not.toContain("auditmappe.glied.setzen");
    expect(glied("fortbildung")).toContain('data-stand="fehlt"');
    expect(glied("qualifikation")).toContain('data-stand="vorhanden"');
    expect(glied("betra")).toContain('data-stand="vorhanden"');
    expect(glied("betra")).toContain("auditmappe.glied.setzen");
    expect(glied("psa")).toContain('data-stand="nicht_gemessen"');
    expect(html).toContain('data-anker="auditmappe.gleis.falscheform"');
  });

  it("l'Auftrag est mesuré par les projets lus, et redevient inconnu quand ils ne le sont pas", () => {
    const lu = rendre();
    const i = lu.indexOf('data-glied="auftrag"');
    expect(lu.slice(i, lu.indexOf("</li>", i))).toContain('data-stand="vorhanden"');
    const ungelesen = rendre({}, { projekte: undefined });
    const j = ungelesen.indexOf('data-glied="auftrag"');
    expect(ungelesen.slice(j, ungelesen.indexOf("</li>", j))).toContain('data-stand="nicht_gemessen"');
  });

  it("une source non lue se dit : Mappen pas encore lues, « Wird geladen » ; aucune Mappe, une phrase", () => {
    expect(rendre({}, { mappen: undefined })).toContain('data-anker="auditmappe.laedt"');
    expect(rendre({}, { mappen: [] })).toContain('data-anker="auditmappe.leer"');
  });

  it("un profil sans le droit lit la Mappe et ne reçoit aucun geste", () => {
    const html = rendre({ drole: "statistiker" });
    expect(html).toContain('data-anker="auditmappe.nurlesen"');
    expect(html).not.toContain('data-anker="auditmappe.anlegen"');
    expect(html).not.toContain('data-anker="auditmappe.ziehen"');
    expect(html).not.toContain('data-anker="auditmappe.glied.setzen"');
  });

  it("l'écran ne recopie aucune liste de profils et ne porte aucune couleur en dur", () => {
    for (const profil of Object.keys(DISPO_ALLOW)) {
      expect(SOURCE, profil).not.toMatch(new RegExp(`["']${profil}["']`));
    }
    expect(SOURCE).not.toMatch(/#[0-9a-fA-F]{3,6}\b|rgba?\(/);
    expect(SOURCE).not.toMatch(/style=\{\{/);
  });

  it("la coque l'héberge : import paresseux, entrée de menu, vue et ancre de porte", () => {
    expect(APP).toMatch(/const AuditMappe=faul\(\(\)=>import\("\.\.\/modules\/audit\/components\/AuditMappe\.jsx"\)\);/);
    expect(APP).toContain('["auditmappe","Audit-Mappe",I.check]');
    expect(APP).toContain('view==="auditmappe"&&<div data-anker="auditmappe.tor"><AuditMappe');
  });
});
