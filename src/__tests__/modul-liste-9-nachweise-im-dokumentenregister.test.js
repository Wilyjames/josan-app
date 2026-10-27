// ============================================================
//  27.10.2026 — LISTE DES MODULES DE WILFRID, n°9 : les Nachweise (Sehtest
//  G25, Tauglichkeit, Atteste…) avaient deux registres au bureau.
//  Stammdaten › « NACHWEISE & ZERTIFIKATE JE MITARBEITER » (state:qualis)
//  et Dokumente & Scheine / Medizinische Unterlagen (state:verwaltung, avec
//  types, alertes à 30 et 7 jours, Voraussetzungen par Funktion, accès
//  médical tracé). Le même Sehtest saisi deux fois, avec deux dates.
//
//  Le bureau saisit désormais dans Dokumente & Scheine seulement. Le bloc des
//  Stammdaten devient une lecture : les Nachweise déjà posés restent visibles
//  et comptent toujours pour la Disposition (aucun n'est effacé d'ici), et il
//  mène au registre. Ce que le Mitarbeiter dépose lui-même (« Meine
//  Nachweise ») ne change pas.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const APP = fs.readFileSync(path.resolve(process.cwd(), "src/legacy/App.jsx"), "utf8");
const Z = APP.slice(APP.indexOf("function ZertPflege({"), APP.indexOf("// Simulation de la gestion des comptes en mode DÉMO"));

describe("n°9 — Nachweise im Dokumentenregister", () => {
  it("die Stammdaten nehmen keinen Nachweis mehr an und löschen keinen", () => {
    expect(Z.length).toBeGreaterThan(500);
    expect(Z).not.toContain("const add=async()=>");
    expect(Z).not.toContain('von:"Disposition"');
    expect(Z).not.toContain("setQualis(qualisOhne(qualis,q.id))");
  });
  it("die alten Nachweise bleiben lesbar, der Weg führt in Dokumente & Scheine", () => {
    expect(Z).toContain("const list=qualisVon(qualis,maId);");
    expect(Z).toContain('data-testid="nachweise-im-dokumentenregister"');
    expect(APP).toContain('<ZertPflege sd={sd} qualis={qualis} toast={toast} zuDokumente={onZiel&&ansichtenVon(drole).includes("dokumente")?()=>onZiel({view:"dokumente"}):null}/>');
  });
});
