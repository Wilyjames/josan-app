// 07.11.2026 · C.aud-lohn DEMANDE 07:24 n°2 — le bandeau « Lohn ≈ » du Wochenplan estimait encore l'ÜZ PAR SCHICHT.
// Wortlaut n°560 ① + m6 : l'ÜZ 25 % se juge par jour civil. L'estimation passe par le MÊME Vorlauf que la paie
// (`mitUezTagesVorlauf`). La Statistik lit `buildGeld` (geld.js), déjà branché au m6. MONDE INVENTÉ (_audit-welt.js).
import { describe, it, expect } from "vitest";
import { lohnVoll, mitUezTagesVorlauf, statusWirkung } from "../../../../lib/lohn.js";
import { sdMit, schicht } from "../audit/_audit-welt.js";

const uez = (L) => L.zu.list.filter((z) => /Überstunden|ÜZ/i.test(z.name)).reduce((s, z) => s + (+z.eur || 0), 0);
// La forme même du bandeau (App.jsx, Wochenplan) : chaque Schicht prévue, `{schaetzung:true}`.
const schaetzung = (sd, EV, mitVorlauf) => (mitVorlauf ? mitUezTagesVorlauf(EV) : EV)
  .map((x) => lohnVoll(sd, { ...x, wirk: statusWirkung(x.status) }, x.date, null, { schaetzung: true }));

describe("m6b · « Lohn ≈ » : l'ÜZ au jour civil, comme la paie", () => {
  it("6 h + 6 h le même jour : l'estimation porte les 4 h d'ÜZ (20 €) ; par Schicht elle les perdait", () => {
    const sd = sdMit(), EV = [schicht(new Date(2026, 9, 6), "06:00", "12:00"), schicht(new Date(2026, 9, 6), "13:00", "19:00")];
    expect(schaetzung(sd, EV, false).reduce((s, L) => s + uez(L), 0)).toBe(0);
    expect(schaetzung(sd, EV, true).reduce((s, L) => s + uez(L), 0)).toBe(20);
  });
  it("le bandeau d'App.jsx passe par mitUezTagesVorlauf (jeton A, L11197-11198), invariant 22520", async () => {
    const { readFileSync } = await import("node:fs");
    const roh = readFileSync(new URL("../../../../legacy/App.jsx", import.meta.url), "utf8"), src = roh.split("\n");
    expect((roh.match(/\n/g) || []).length).toBe(22520);
    expect(src[11196]).toMatch(/^      const lohnS=mitUezTagesVorlauf\(EV\.map\(x=>\(\{\.\.\.x,date:dayDate\(week\.monday,x\.tag\)\}\)\),\(x\)=>istEinsatz\(x,befundKarteHier\.istFuer\(x\),x\.date\)\.e\.net\)\.reduce\(/);
    expect(src[11197]).toMatch(/^        \{\.\.\.x,wirk:statusWirkung\(x\.status\)\},x\.date,befundKarteHier\.istFuer\(x\),\{schaetzung:true\}\)\.total,0\);/);
  });
});
