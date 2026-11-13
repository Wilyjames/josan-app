// ============================================================
//  FAUTE-A2-modules-01 · 13.11.2026 (audit métier, 2e tour) — BANC ROUGE.
//
//  « Rückgängig » après « Schicht löschen » rend le Kasten (personnes comprises),
//  mais ne défait PAS ce que la suppression a déjà envoyé aux MA :
//   · un MA qui avait CONFIRMÉ reçoit `melde({typ:"schicht_entfernt",
//     prioritaet:"kritisch", text:"… du bist für diesen Einsatz NICHT mehr
//     eingeplant."})` (meldeEntfernt, App.jsx:9517-9536) ;
//   · un MA qui n'avait pas encore répondu perd sa cloche « bitte bestätigen »
//     (schichtGlockenErledigen, App.jsx:9524).
//  Après l'annulation, il est de nouveau au plan, la Dispo voit son ancienne
//  confirmation, et lui garde l'avis critique « NICHT mehr eingeplant » (ou plus
//  aucune cloche à confirmer). Il ne vient pas.
//
//  Exigence : angebot.js (en-tête ②/③) — l'annulation défait LE GESTE ; et
//  App.jsx:9520-9522 (Wortlaut 477) — une cloche ne doit jamais contredire le
//  plan. Le chemin d'annulation (dupRueckgaengig, App.jsx:8302-8317) doit donc,
//  pour `was:"del"`, prévenir à nouveau les personnes rendues (un `melde(` ou la
//  porte de remise des cloches). Aujourd'hui : aucune des deux.
//
//  App.jsx ne s'importe pas dans un banc : on lit sa source (comme faute-t29-1).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
const zwischen = (von, bis) => {
  const a = APP.indexOf(von);
  const b = a < 0 ? -1 : APP.indexOf(bis, a + von.length);
  return a < 0 || b < 0 ? "" : APP.slice(a, b);
};
const loeschen = zwischen("const delSchichtAusfuehren=(bi,d)=>{", "const delSchicht=(bi,d)=>{");
const melden = zwischen("const meldeEntfernt=(bi,pi,d,altName,altId,grund)=>{", "// REVUE 08.08");
const zurueck = zwischen("const dupRueckgaengig=()=>{", "const spurenOeffnen=");

describe("FAUTE-A2-modules-01 · « Rückgängig » d'une suppression laisse l'avis « NICHT mehr eingeplant »", () => {
  it("témoin ① : la suppression prévient chaque MA du jour (meldeEntfernt)", () => {
    expect(loeschen.length).toBeGreaterThan(200);
    expect(loeschen).toMatch(/meldeEntfernt\(bi,pi,d,eff\.name,eff\.maId\)/);
  });
  it("témoin ② : meldeEntfernt solde la cloche « bitte bestätigen » et envoie l'avis critique", () => {
    expect(melden).toContain("schichtGlockenErledigen(altMaId");
    expect(melden).toContain('typ:"schicht_entfernt",prioritaet:"kritisch"');
    expect(melden).toContain("NICHT mehr eingeplant");
  });
  it("témoin ③ : l'annulation de la suppression existe et rend le Kasten d'avant", () => {
    expect(zurueck.length).toBeGreaterThan(200);
    expect(zurueck).toContain('u.was==="del"');
    expect(zurueck).toContain("w.blocks[e.bi]=JSON.parse(JSON.stringify(e.vorher))");
  });
  it("ROUGE : l'annulation d'une suppression prévient à nouveau les MA rendus au plan", () => {
    // Attendu : un avis aux personnes rendues (melde(…)) ou la remise de leurs cloches.
    const previent = /melde\(|meldeZurueck|schichtGlocke|glockeWieder|meldeWieder/.test(zurueck);
    expect(previent, "dupRueckgaengig rend le Kasten sans défaire l'avis « NICHT mehr eingeplant » ni rendre la cloche « bitte bestätigen »").toBe(true);
  });
});
