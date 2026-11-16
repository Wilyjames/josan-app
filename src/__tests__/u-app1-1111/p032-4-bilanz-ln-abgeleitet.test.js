// P032-4 (part App.jsx) — Wochenbilanz › « 07 OHNE LEISTUNGSNACHWEIS (LN) » listait encore un jour dont le LN est
// NÉ dans la Dokumentenablage (Wortlaut 516). La part lib (ln/dossier.js `lnTagGedeckt({dokumente, sid})`) est au
// train ; ce banc exécute le vrai filtre de la section 07 de Bilanz (App.jsx) avec les vraies fonctions.
import { describe, it, expect } from "vitest";
import { zeile, ausfuehren } from "./_app.js";
import { lnTagGedeckt } from "../../modules/ln/dossier.js";
import { sidFuer } from "../../lib/schichtId.js";

const quelle = zeile('<Sec n="07" t="OHNE LEISTUNGSNACHWEIS (LN)">');
const filter = /items=\{BD\.filter\((x=>[\s\S]*?)\)\}\/>/.exec(quelle)[1];
const week = { tag: "2026-11-09", monday: "2026-11-09", blocks: [{ titles: ["Erfunden-Baustelle"], days: [{ sid: "sid-1" }, { sid: "sid-2" }] }] };
const BD = [{ block: 0, tag: 0, ln: false }, { block: 0, tag: 1, ln: false }];
const LNW = { id: "d1", vorlage: "LNW-Standard", zustand: "entwurf", version: 1, sids: ["sid-1"] };

function ohneLn() {
  const f = ausfuehren(`return (${filter});`, { lnTagGedeckt, sidFuer, lnState: {}, week, lnDokQ: { data: [LNW] } });
  return BD.filter(f).map((x) => x.tag);
}

describe("P032-4 — « Ohne LN » ne liste plus le jour dont le LN est né du document", () => {
  it("jour 0 (LN dérivé sid-1) sort de la liste ; jour 1 (rien) y reste", () => {
    expect(ohneLn()).toEqual([1]);
  });
});
