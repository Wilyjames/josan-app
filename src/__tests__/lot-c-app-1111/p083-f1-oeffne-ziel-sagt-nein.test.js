// P083-F1 (part App.jsx) — l'assistant annonçait « Den Schirm öffnen — durchgeführt » alors que rien ne
// s'ouvrait : la porte de l'hôte `gehZu` ne lisait que `z.view` et ne rendait rien. Attendu : `{ ziel }`
// vaut `{ view }`, et un refus se rend (false) pour que l'étape dise son échec.
import { describe, it, expect } from "vitest";
import { block, zeile, klammerAb, ausfuehren } from "./_app.js";
import { tuerAntwortRefus } from "../../lib/assistent/auftragLauf.js";

const code = block("const oeffneZiel=(z)=>{if(!z)return", "if(z.dossierId){setDossierStapel(null);setSmartDossier(z.dossierId);}};");
function oeffneZiel(z, erlaubt = ["kraftstoff", "plan"]) {
  const offen = [];
  const fn = ausfuehren(`${code}\nreturn oeffneZiel;`, { go: (v) => { if (!erlaubt.includes(v)) return false; offen.push(v); return true; }, dispoTeamOeffnen: () => offen.push("team"),
    data: { weeks: [] }, wocheZuKonvId: () => -1, setWi: () => {}, setPlanZiel: () => {}, setLnZiel: () => {}, setChatZiel: () => {}, setSatzZiel: () => {}, setTabZiel: () => {},
    tabZielFuer: () => null, allow: erlaubt, setDossierStapel: () => {}, zielImFeld: () => {}, setSmartDossier: () => {}, setAkteZiel: () => {}, setUkZiel: () => {}, setFgZiel: () => {}, drole: null, useEffect: () => {} });   // S4-VERBUNDEN a posé son effet au bout de la même ligne
  return { r: fn(z), offen };
}
describe("LOT C · P083-F1 — la porte de l'hôte ouvre `{ ziel }` et rend son refus", () => {
  it("{ ziel: \"kraftstoff\" } ouvre l'écran (il ne s'ouvrait pas)", () => {
    const { r, offen } = oeffneZiel({ ziel: "kraftstoff" });
    expect(offen).toEqual(["kraftstoff"]);
    expect(tuerAntwortRefus(r)).toBe(null);
  });
  it("un écran refusé : false, que l'assistant lit comme un refus", () => {
    const { r, offen } = oeffneZiel({ ziel: "loehne" });
    expect(offen).toEqual([]);
    expect(r).toBe(false);
    expect(tuerAntwortRefus(r)).not.toBe(null);
    expect(oeffneZiel(null).r).toBe(false);
  });
  it("{ view } ouvre comme avant ; dispoTeam inchangé", () => {
    expect(oeffneZiel({ view: "plan" }).offen).toEqual(["plan"]);
    expect(oeffneZiel({ dispoTeam: "x" }).offen).toEqual(["team"]);
  });
  it("les deux portes `gehZu` rendent la réponse de oeffneZiel", () => {
    for (const anker of ["gehZu:(z)=>oeffneZiel(z),", "gehZu:(z)=>{setJosanTiroir(false);"]) {
      const z = zeile(anker); const a = z.indexOf("gehZu:") + 6;
      const ende = z[a + 5] === "{" ? a + 5 + klammerAb(z, a + 5).length : z.indexOf(",", a);
      const gehZu = ausfuehren(`return (${z.slice(a, ende)});`, { oeffneZiel: () => false, setJosanTiroir: () => {} });
      expect(gehZu({ ziel: "x" }), anker).toBe(false);
    }
  });
});
