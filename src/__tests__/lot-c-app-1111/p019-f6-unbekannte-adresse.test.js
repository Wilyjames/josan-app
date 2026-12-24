// P019-F6 (part App.jsx, rev-navigation H4) — « /gibtsnicht » répondait « gibtsnicht — Diese Ansicht ist für
// dein Profil nicht freigegeben (Teamleiter) » et écrivait « zugriff_verweigert » au Verlauf. Attendu :
// « Diese Seite gibt es nicht (mehr). », sans trace ; le refus d'une vraie vue reste dit ET tracé.
import { describe, it, expect } from "vitest";
import { block, ausfuehren } from "./_app.js";
import { ansichtVerweigertText } from "../../lib/navigation/adresse.js";

const code = block("const go=(v,ziel)=>{if(ziel&&ziel.genau&&rechtNochDa()&&allow.includes(v)){", "return false;};menueGo.current=go;").replace("menueGo.current=go;", "");
function go(v) {
  const toasts = []; const spur = [];
  const fn = ausfuehren(`${code}\nreturn go;`, { rechtNochDa: () => true, allow: ["plan"], setView: () => {}, setTabZiel: () => {}, tabZielFuer: () => null, zumAnker: () => {},
    props: { toast: (t, a) => toasts.push([t, a]) }, tt: (x) => x, DROLE_LABEL: { teamleiter: "Teamleiter" }, drole: "teamleiter", view: "plan",
    NAVG: [["Fuhrpark", [["fzliste", "Fahrzeugliste"]]]], ansichtVerweigertText, logEreignis: (e) => { spur.push(e); return Promise.resolve(); } });
  return { ok: fn(v), toasts, spur };
}
describe("LOT C · P019-F6 — une adresse inconnue n'est pas un refus de profil", () => {
  it("/gibtsnicht : « Diese Seite gibt es nicht (mehr). », aucune ligne au Verlauf", () => {
    const r = go("gibtsnicht");
    expect(r.ok).toBe(false);
    expect(r.toasts).toEqual([["Diese Seite gibt es nicht (mehr).", "warn"]]);
    expect(r.spur).toEqual([]);
  });
  it("une vraie vue refusée : le libellé, le profil, et la trace (inchangé)", () => {
    const r = go("fzliste");
    expect(r.toasts).toEqual([["Fahrzeugliste — Diese Ansicht ist für dein Profil nicht freigegeben (Teamleiter)", "warn"]]);
    expect(r.spur).toHaveLength(1);
    expect(r.spur[0]).toMatchObject({ aktion: "zugriff_verweigert", ref: "fzliste", grund: "Fahrzeugliste — für das Profil Teamleiter nicht freigegeben" });
  });
  it("une vue permise s'ouvre (inchangé)", () => { expect(go("plan")).toMatchObject({ ok: true, toasts: [], spur: [] }); });
});
