// ============================================================
//  AUD-D04-G2-001 (04.11.2026) — LE REFUS SE REJUGE QUAND LA FUNKTION CHANGE.
//  Constat (Wochenplan, EL) : « ⛔ X kann nicht eingeplant werden — nicht
//  planbar als SI » ; la Funktion passe à 250 BAE → le motif restait « als SI »
//  et la cellule vide (« Name fehlt ») sous le nom affiché.
//   ① le kern rejuge le nom refusé par la MÊME porte : autorisé → SETZEN ;
//   ② toujours refusé → le motif de la NOUVELLE fonction ;
//   ③ sans refus en cours (ou texte modifié depuis) → rien ;
//   ④ le champ passe le contexte, et les deux cellules du Wochenplan le donnent.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { WAHL_LEER, WIRKUNG, wahlSchritt, refusNeuBewerten } from "../namenKern.js";

const E = (wert, maId) => ({ wert, name: wert, maId, zusatz: "", mehrfach: false });
const LISTE = [E("Erik Testmann", "MA-1"), E("Anna Probe", "MA-2")];
const lies = (p) => readFileSync(new URL("../../../../" + p, import.meta.url), "utf8");

function torFuer(funktion) {
  return (wert) => (funktion === "100 SI" ? { erlaubt: false, grund: `⛔ ${wert} kann nicht eingeplant werden — nicht planbar als SI` }
    : funktion === "175 SA W" ? { erlaubt: false, grund: `⛔ ${wert} kann nicht eingeplant werden — nicht planbar als SA W` } : { erlaubt: true });
}
function refusiert() {
  const ctx = { eintraege: LISTE, max: 8, pruefe: torFuer("100 SI"), aktuell: "" };
  const t = wahlSchritt({ ...WAHL_LEER }, { art: "tippen", text: "Erik Testmann" }, ctx);
  const r = wahlSchritt(t.zustand, { art: "blur" }, ctx);
  expect(r.wirkung.art).toBe(WIRKUNG.VERWEIGERT);
  return { z: r.zustand, abgelehnt: { wert: r.wirkung.wert, maId: r.wirkung.maId } };
}

describe("AUD-D04-G2-001 — refus rejugé au changement de Funktion", () => {
  it("① nouvelle Funktion autorisée : le nom se pose (SETZEN), le refus disparaît", () => {
    const { z, abgelehnt } = refusiert();
    const r = refusNeuBewerten(z, abgelehnt, { eintraege: LISTE, pruefe: torFuer("250 BAE") });
    expect(r.wirkung).toMatchObject({ art: WIRKUNG.SETZEN, wert: "Erik Testmann", maId: "MA-1" });
    expect(r.zustand.refus).toBe("");
    expect(r.zustand.text).toBe("Erik Testmann");
  });
  it("② toujours refusé : le motif est celui de la nouvelle fonction", () => {
    const { z, abgelehnt } = refusiert();
    const r = refusNeuBewerten(z, abgelehnt, { eintraege: LISTE, pruefe: torFuer("175 SA W") });
    expect(r.wirkung.art).toBe(WIRKUNG.VERWEIGERT);
    expect(r.zustand.refusGrund).toContain("als SA W");
    expect(r.zustand.refusGrund).not.toContain("als SI");
  });
  it("③ sans refus en cours, ou texte changé depuis : rien", () => {
    const { z, abgelehnt } = refusiert();
    expect(refusNeuBewerten({ ...WAHL_LEER, text: "Erik Testmann" }, abgelehnt, { pruefe: torFuer("250 BAE") }).wirkung.art).toBe(WIRKUNG.KEINE);
    expect(refusNeuBewerten({ ...z, text: "Anna" }, abgelehnt, { pruefe: torFuer("250 BAE") }).wirkung.art).toBe(WIRKUNG.KEINE);
    expect(refusNeuBewerten(z, null, { pruefe: torFuer("250 BAE") }).wirkung.art).toBe(WIRKUNG.KEINE);
  });
  it("④ le champ rejuge sur `kontext`, et les deux cellules de nom du Wochenplan le passent", () => {
    const nw = lies("src/modules/einsatzsteuerung/components/NamensWahl.jsx");
    expect(nw).toMatch(/refusNeuBewerten\(z, abgelehnt\.current, ctx\)/);
    expect(nw).toMatch(/\[kontext, z, ctx, onWahl\]/);
    const app = lies("src/legacy/App.jsx");
    for (const f of ["gemeldet", "abgerechnet"]) {
      expect(app).toContain(`wert={pd.${f}||""} eintraege={maEintraegeFuer(pd.funktion)} tt={tt} kontext={(pd.funktion||"")+"|"+(pd.zweitfunktion||"")}`);
    }
  });
});
