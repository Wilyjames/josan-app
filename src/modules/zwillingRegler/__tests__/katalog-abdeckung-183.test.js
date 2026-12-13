// MESURE · ligne 183 (13.12.2026) — signaux et cloches comptés au rapport de couverture ; le rapport est à jour.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import * as anker from "../anker.js";
import { VORRAT_STANDARD } from "../../tagesbericht/vorrat.js";
import { abdeckungSignaleGlocke, abdeckungAbschnitt } from "../abdeckungSignaleGlocke.js";

const katalog = JSON.parse(fs.readFileSync(path.join(process.cwd(), "docs/ZWILLING-1213/KATALOG-1213.json"), "utf8"));
const r = abdeckungSignaleGlocke({ katalog, anker, vorrat: VORRAT_STANDARD });

describe("ligne 183", () => {
  it("38 signaux et 133 cloches rattachés à une ligne existante ; 130 types nommés, tous rattachés ; incertains listés", () => {
    expect([r.signale.gesamt, r.signale.gebunden, r.signale.zeileDa]).toEqual([38, 38, 38]);
    expect([r.glocke.sicher, r.glocke.unsicher, r.glocke.zeileDa]).toEqual([132, 1, 133]);
    expect(r.glocke.katalogWeg + r.glocke.geschuetzt + r.glocke.vomAkt).toBe(132);
    expect([r.glocke.genannt, r.glocke.genanntGebunden]).toEqual([130, 130]);
    expect([...r.signale.unsicher, ...r.glocke.unsicherListe]).toEqual(["fahrzeug_bedarf", "rechnung_fehlt", "chat_nachricht"]);
  });
  it("une ligne disparue ou un type nommé sans rattachement se voit (jamais compté couvert)", () => {
    const ohne = katalog.filter((z) => z.id !== anker.GLOCKE_ANKER.schicht_zuweisung);
    const r2 = abdeckungSignaleGlocke({ katalog: [...ohne, { id: "ffffffffff", a: "automatisch: Meldung typ „neu_erfunden“" }], anker, vorrat: VORRAT_STANDARD });
    expect(r2.glocke.ohneZeile).toContain("schicht_zuweisung");
    expect(r2.glocke.genanntOhneAnker).toEqual([{ typ: "neu_erfunden", id: "ffffffffff" }]);
  });
  it("le rapport docs/zwilling/KATALOG-ABDECKUNG-1213.md porte la section à jour", () => {
    const doc = fs.readFileSync(path.join(process.cwd(), "docs/zwilling/KATALOG-ABDECKUNG-1213.md"), "utf8");
    expect(doc).toContain(abdeckungAbschnitt(r));
  });
});
