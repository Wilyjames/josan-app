// FAUTE-A2-partiels-25 et 28 (audit 13.11, mineures) — clôture forcée sans motif (interrupteur AUS
// abschluss:grund_pflicht), motif gardé au verlauf ; la clôture porte la PERSONNE, pas le libellé du profil.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { GRUND_PFLICHT, grundPflichtAn, erzwungenOhneGrund } from "../../modules/abschluss/grundPflicht.js";

const lies = (f) => fs.readFileSync(path.resolve(process.cwd(), f), "utf8");

describe("FAUTE-A2-partiels-25 · « Trotzdem schließen » et son motif", () => {
  it("la clé, et AUS sans carte lue", () => {
    expect(GRUND_PFLICHT).toBe("abschluss:grund_pflicht");
    expect(grundPflichtAn()).toBe(false);
  });
  it("EIN : erzwungen sans motif (vide, espaces) → refus ; avec motif → passe", () => {
    expect(erzwungenOhneGrund({ erzwungen: true, notiz: "" }, true)).toMatch(/Grund/);
    expect(erzwungenOhneGrund({ erzwungen: true, notiz: "   " }, true)).toMatch(/Grund/);
    expect(erzwungenOhneGrund({ erzwungen: true }, true)).toMatch(/Grund/);
    expect(erzwungenOhneGrund({ erzwungen: true, notiz: "Belege fehlen, Frist" }, true)).toBeNull();
  });
  it("AUS (Standard) : rien ne change ; une clôture normale ne demande jamais de motif", () => {
    expect(erzwungenOhneGrund({ erzwungen: true, notiz: "" }, false)).toBeNull();
    expect(erzwungenOhneGrund({ erzwungen: true, notiz: "" })).toBeNull();
    expect(erzwungenOhneGrund({ erzwungen: false, notiz: "" }, true)).toBeNull();
  });
  it("la porte lit la règle avant tout, et le verlauf garde le motif de chaque clôture", () => {
    const r = lies("src/modules/abschluss/repository.js");
    expect(r).toContain("const ohneGrund = erzwungenOhneGrund({ erzwungen, notiz }); if (ohneGrund) throw new Error(tt(ohneGrund));");
    expect(r).toContain('{ id: uid(), aktion: "geschlossen", akteur: akteur || null, ts: jetzt, erzwungen: !!erzwungen, notiz: notiz || null }');
  });
});

describe("FAUTE-A2-partiels-28 · geschlossenVon / wiedergeoeffnetVon = la personne", () => {
  it("akteurName lit la session nommée (verlaufAkteur), le profil seulement en secours", () => {
    const m = lies("src/modules/abschluss/components/MonatsAbschluss.jsx");
    expect(m).toContain('const akteurName = (drole) => { const a = verlaufAkteur(); const n = a && String(a.name || "").trim(); return n || tt(DROLE_LABEL[drole] || "Geschäftsführung"); };');
    expect(m).not.toContain('const akteurName = (drole) => tt(DROLE_LABEL[drole] || "Geschäftsführung");');
  });
});
