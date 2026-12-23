// rev-ma-profil (D2) — le Profil du Mitarbeiter réécrivait la carte Stammdaten entière depuis la copie du
// téléphone ; le module sait muter par id (`mutiereStammdaten`), mais la coque ne le lui passait pas.
// Attendu : l'écran MA reçoit la mutation de l'hôte et la donne à ProfilMaquette.
import { describe, it, expect } from "vitest";
import { APP, zeile, klammerAb, jsxAusfuehren } from "./_app.js";

describe("LOT C · rev-ma-profil — la mutation par id arrive au Profil", () => {
  it("MA prend `mutiereStammdaten` dans ses props", () => {
    const ab = APP.findIndex((l) => l.startsWith("function MA({"));
    const kopf = APP.slice(ab, ab + 8).join("\n");
    expect(kopf.slice(0, kopf.indexOf("}){ const data="))).toMatch(/\n\s*mutiereStammdaten=null,onProfilwahl=null,/);
  });
  it("ProfilMaquette la reçoit, à côté de setStammdaten", async () => {
    const z = zeile("<ProfilMaquette onTeam={zuTeam} fotos={FOTO}");
    const a = z.indexOf("<ProfilMaquette ");
    let i = a; for (; i < z.length; i++) { if (z[i] === "{") i += klammerAb(z, i).length - 1; else if (z[i] === "/" && z[i + 1] === ">") break; }
    const mut = () => {}, set = () => {};
    const el = await jsxAusfuehren(z.slice(a, i + 2), { ProfilMaquette: "PM", zuTeam: () => {}, mutiereStammdaten: mut, setStammdaten: set, tab: "x" });
    expect(el.typ).toBe("PM");
    expect(el.props.mutiereStammdaten).toBe(mut);
    expect(el.props.setStammdaten).toBe(set);
  });
});
