// R3.3 · LN-Dossier — die Rechnungszeilen, die die Montage (legacy/App.jsx
//  LnDossierMontage) dem Dossier reicht, enthielten auch STORNIERTE
//  Registerzeilen. Eine stornierte Rechnung mit derselben A-Nummer machte das
//  Dossier « zugeordnet », mit ihrem Betrag in der Summe.
import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { rechnungAbgleich } from "../dossier.js";

it("das Dossier nimmt jede gereichte Zeile als Rechnung — die Montage muss Storno aussortieren", () => {
  const storniert = { nummer: "R-1", anr: "A-77", von: null, bis: null, betrag: 400 };
  expect(rechnungAbgleich({ anr: "A-77" }, [storniert]).stand).not.toBe("offen");
  expect(rechnungAbgleich({ anr: "A-77" }, []).stand).toBe("offen");
});

it("LnDossierMontage reicht keine stornierte Registerzeile weiter", () => {
  const src = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
  const start = src.indexOf("function LnDossierMontage(");
  expect(start).toBeGreaterThan(0);
  const body = src.slice(start, start + 3000);
  expect(body).toMatch(/return rows\.filter\(r=>r&&clean\(r\.nr\)&&!isRegStorno\(r\.status\)\)\.map\(/);
});
