// ============================================================
//  AUDIT diagnose-demo (11.11.2026) — TROIS BORDS DE L'ÉCRAN DIAGNOSE.
//
//  ① La carte WARTESCHLANGE faisait `new Date(e.ts).toISOString()` : un
//     `ts` illisible dans la file (disque abîmé, ancien format) levait un
//     RangeError AU RENDU et emportait tout l'écran Diagnose.
//  ② `fmtBytes(1 048 575)` s'écrivait « 1024 KB » : l'arrondi dépassait le
//     seuil sans changer d'unité.
//  ③ Le bouton du remplissage disait « (Phase 1+2) » alors que le geste
//     joue les six phases (backfill.js, BACKFILL_PHASEN).
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { Warteschlange } from "../../modules/diagnose/components/SystemLupe.jsx";
import { fmtBytes } from "../../modules/diagnose/logic.js";
import { BACKFILL_PHASEN } from "../../modules/diagnose/backfill.js";

describe("① la carte Warteschlange se rend quel que soit le ts d'une entrée", () => {
  const rendu = (ts) => renderToStaticMarkup(createElement(Warteschlange, {
    wartend: [{ key: "state:fuhrpark", ts, grund: "netz", wartetAufBestaetigung: false, nurImSpeicher: false }],
    fremd: [], verworfen: [] }));
  it("un ts illisible ne lève plus : la ligne s'affiche avec un tiret", () => {
    for (const ts of ["kaputt", 8.7e15, {}, NaN]) {
      let html = "";
      expect(() => { html = rendu(ts); }, String(ts)).not.toThrow();
      expect(html).toContain("—");
      expect(html).not.toContain("Invalid Date");
    }
  });
  it("un ts normal garde son heure (Berlin)", () => {
    const html = rendu(Date.UTC(2026, 0, 15, 7, 30));
    expect(html).toContain("15.01.2026 08:30");
  });
  it("sans ts : le tiret, comme avant", () => {
    expect(rendu(null)).toContain("—");
  });
});

describe("② fmtBytes ne dit jamais « 1024 KB »", () => {
  it("le seuil suit l'arrondi", () => {
    expect(fmtBytes(1048575)).toBe("1.0 MB");
    expect(fmtBytes(1048064)).toBe("1.0 MB");   // 1023,5 KB s'arrondit à 1024
    expect(fmtBytes(1047552)).toBe("1023 KB");
  });
  it("les valeurs connues ne bougent pas", () => {
    expect(fmtBytes(500)).toBe("500 B");
    expect(fmtBytes(2048)).toBe("2 KB");
    expect(fmtBytes(1572864)).toBe("1.5 MB");
    expect(fmtBytes(2 * 1048576)).toBe("2.0 MB");
    expect(fmtBytes(null)).toBe("0 B");
  });
});

describe("③ le bouton du remplissage nomme les phases qu'il joue", () => {
  // Le libellé vit dans le JSX d'un écran à quinze hooks : on lit la source,
  // et on la confronte à la liste que le geste joue vraiment.
  const SRC = readFileSync(new URL("../../modules/diagnose/components/DiagnoseView.jsx", import.meta.url), "utf8");
  it("le libellé porte la première et la dernière phase de BACKFILL_PHASEN", () => {
    const erste = BACKFILL_PHASEN[0], letzte = BACKFILL_PHASEN[BACKFILL_PHASEN.length - 1];
    expect(SRC).toContain(`tt("Tables aus KV befüllen (Phasen ${erste}–${letzte})")`);
    expect(SRC).not.toContain("Phase 1+2");
  });
});
