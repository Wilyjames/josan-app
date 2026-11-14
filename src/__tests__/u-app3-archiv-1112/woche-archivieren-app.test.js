// 12.11 · Archivage de semaine (M2.chef-serveur-2, migration 20261111429970, fiche docs/schalter/plan-woche-archivieren.md)
// — part App. Tout est derrière le MÊME interrupteur `planung:woche_archivieren` (la clé canonique du gel, ETAT-CIBLE.json) (wocheArchivAn, planung.js).
//  · La borne d'addWeek (au plus l'année courante + 2, cause de la semaine 2056) RÉDUIT ce qu'un profil peut
//    faire : sous AUS, la borne reste celle d'avant (2000..2099), et les deux toasts « jahr » aussi.
//  · Le bouton « Woche archivieren » : sous EIN seulement, et par le DROIT nommé `plan.archivieren`
//    (role_permissions, à défaut master seul — le serveur n'accepte que administrator) ; jamais chefin par défaut.
// Les expressions jugées sont EXTRAITES d'App.jsx et évaluées : c'est la ligne livrée qui est jugée.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { rechtOderStandard } from "../../lib/rechteSpeicher.js";

const APP = readFileSync("src/legacy/App.jsx", "utf8");

function borne() {
  const m = APP.match(/const j=m\.getFullYear\(\);\n\s*(if\([^\n]*?return "jahr";(?:if\([^\n]*?return "jahr";)?)/);
  expect(m, "la borne d'addWeek").toBeTruthy();
  // eslint-disable-next-line no-new-func
  return (j, an) => new Function("j", "JAHR_MIN", "JAHR_MAX", "wocheArchivAn", `${m[1]} return "ok";`)(j, 2000, 2099, () => an);
}

function knopfBedingung() {
  const zeile = APP.split("\n").find((l) => l.includes("onClick={()=>copyWeek(wi,tuerFuerName)}"));
  expect(zeile, "la ligne du bouton copyWeek").toBeTruthy();
  const i = zeile.indexOf('data-anker="plan-woche-archivieren"');
  expect(i, "le bouton « Woche archivieren » sur la ligne de copyWeek").toBeGreaterThan(0);
  const debut = zeile.lastIndexOf("{!nurLesen&&", i);
  const cond = zeile.slice(debut + 1, zeile.indexOf("&&<button", debut));
  // eslint-disable-next-line no-new-func
  return ({ drole, an, nurLesen = false, week = { tag: "10.11-16.11.26" } }) =>
    !!new Function("nurLesen", "drole", "week", "wocheArchivAn", "rechtOderStandard", `return (${cond});`)(
      nurLesen, drole, week, () => an, rechtOderStandard);
}

const JETZT = new Date().getFullYear();

describe("archivage · la borne d'addWeek", () => {
  it("AUS : identique à avant — 2000..2099 acceptés, l'année 2056 passe", () => {
    const b = borne();
    expect(b(2056, false)).toBe("ok");
    expect(b(2099, false)).toBe("ok");
    expect(b(2100, false)).toBe("jahr");
    expect(b(1999, false)).toBe("jahr");
  });
  it("EIN : au plus l'année courante + 2", () => {
    const b = borne();
    expect(b(JETZT + 2, true)).toBe("ok");
    expect(b(JETZT + 3, true)).toBe("jahr");
    expect(b(2056, true)).toBe(JETZT + 2 >= 2056 ? "ok" : "jahr");
  });
  it("les deux toasts « jahr » suivent la même garde, l'ancien texte reste sous AUS", () => {
    const alt = 'tt("Nur Jahre von 2000 bis 2099 — die Wochen-Nummer trägt zwei Ziffern.")';
    const zeilen = APP.split("\n").filter((l) => l.includes('else if(r==="jahr")toast('));
    expect(zeilen).toHaveLength(2);
    for (const z of zeilen) {
      expect(z).toContain("wocheArchivAn()?");
      expect(z).toContain(alt);
    }
  });
});

describe("archivage · le bouton « Woche archivieren »", () => {
  it("AUS : absent, même pour master", () => {
    expect(knopfBedingung()({ drole: "master", an: false })).toBe(false);
  });
  it("EIN : présent pour master", () => {
    expect(knopfBedingung()({ drole: "master", an: true })).toBe(true);
  });
  it("EIN : absent pour chefin (le serveur n'accepte que administrator), et en lecture seule", () => {
    const k = knopfBedingung();
    expect(k({ drole: "chefin", an: true })).toBe(false);
    expect(k({ drole: "einsatzleitung", an: true })).toBe(false);
    expect(k({ drole: "master", an: true, nurLesen: true })).toBe(false);
  });
  it("le droit se lit dans role_permissions (droit nommé), pas par istAdmin", () => {
    const zeile = APP.split("\n").find((l) => l.includes('data-anker="plan-woche-archivieren"'));
    expect(zeile).toContain('rechtOderStandard("plan.archivieren",drole,["master"])');
    expect(zeile.slice(zeile.indexOf('data-anker="plan-woche-archivieren"') - 300)).not.toMatch(/istAdmin\(/);
  });
});
