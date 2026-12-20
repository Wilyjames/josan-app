// u-app1-d (11.11) — repris de l'ancienne a/u-app1-1111 @8ea65d97cf (non fondu). Rouge sur la prod c074bf6fbd.
// P059-3 — FUNKTIONSZUSATZ « -3 » s'écrivait sans un mot : tous ceux sans Zusatz propre perdaient 3 €/h.
//   Attendu : refus dit (« Ein Stundensatz ist nie negativ »), rien d'écrit.
// P059-4 — VERTRAGSVOLUMEN « -40 » s'écrivait, le calcul l'ignorait (lib/vertrag.js exige > 0). Attendu : rien d'écrit.
// P099-04 — deux Funktionen propres au même code disaient toutes deux « aktiv ». Attendu : la seconde dit
//   « Code ist schon vergeben » (part affichage ; la règle du catalogue est dans lib/funktionen.js).
import { describe, it, expect } from "vitest";
import { block, zeile, ausfuehren } from "../lot-c-app-1111/_app.js";

// rot-e 10.12 : setVolumen lit ft3() (app:fix_tranche3_1208, 08.12) — clé ALLUMÉE, le refus se DIT
// en plus (une frage « Volumen nicht gespeichert ») ; clé ÉTEINTE, refus muet comme hier. Dans les deux
// cas rien ne s'écrit : le banc injecte ft3 et joue P059-4 sur les deux chemins.
function setter(name, kopf, ende, sd, ft3An = true) {
  const code = block(`const ${name}=(${kopf})=>{if(lohnSperre)return;`, ende);
  const w = { geschrieben: [], fragen: [] };
  w.fn = ausfuehren(`${code}\nreturn ${name};`, { lohnSperre: false, sd, setStammdaten: (x) => w.geschrieben.push(x), frage: (o) => { w.fragen.push(o); return Promise.resolve(true); }, tt: (x) => x, ft3: () => ft3An });
  return w;
}
describe("u-app1-d · P059-3 — un Funktionszusatz négatif se refuse", () => {
  const neu = () => setter("setZusatz", "code,v", "setStammdaten({...sd,funktionsZusaetze:Z});};", { funktionsZusaetze: { 100: 2 } });
  it("« -3 » : refus dit, rien d'écrit", () => {
    const w = neu(); w.fn("100", "-3");
    expect(w.geschrieben).toEqual([]);
    expect(w.fragen.length).toBe(1);
    expect(w.fragen[0].text).toBe("Ein Stundensatz ist nie negativ");
  });
  it("« abc » : rien d'écrit non plus", () => { const w = neu(); w.fn("100", "abc"); expect(w.geschrieben).toEqual([]); });
  it("2.5, 0 et vide s'écrivent comme avant", () => {
    const w = neu(); w.fn("100", "2.5"); w.fn("100", "0"); w.fn("100", "");
    expect(w.geschrieben.map((s) => s.funktionsZusaetze)).toEqual([{ 100: 2.5 }, { 100: 0 }, {}]);
    expect(w.fragen).toEqual([]);
  });
});
for (const ft3An of [true, false]) describe(`u-app1-d · P059-4 — un Vertragsvolumen ≤ 0 ne s'écrit pas (app:fix_tranche3_1208 ${ft3An ? "AN" : "AUS"})`, () => {
  const neu = () => setter("setVolumen", "id,v", "setStammdaten({...sd,vertragStunden:V});};", { vertragStunden: { vollzeit_168: 168 } }, ft3An);
  for (const v of ["-40", "0", "abc"]) it(`« ${v} » : rien d'écrit`, () => { const w = neu(); w.fn("vollzeit_168", v); expect(w.geschrieben).toEqual([]); expect(w.fragen.length).toBe(ft3An ? 1 : 0); });
  it("160 et vide s'écrivent comme avant", () => {
    const w = neu(); w.fn("vollzeit_168", "160"); w.fn("vollzeit_168", "");
    expect(w.geschrieben.map((s) => s.vertragStunden)).toEqual([{ vollzeit_168: 160 }, {}]);
    expect(w.fragen).toEqual([]);
  });
});
describe("u-app1-d · P099-04 — un code déjà pris par une ligne d'avant se dit", () => {
  const z = zeile("const kollision=EINGEBAUTE_CODES.includes(");
  const kollision = (arr, i) => ausfuehren(`const f=arr[i];${z.trim()}\nreturn kollision;`, { EINGEBAUTE_CODES: ["100", "200"], arr, i });
  const arr = [{ code: "450", kuerzel: "FLAPO" }, { code: "450 ", kuerzel: "XY" }, { code: "460" }, { code: "100" }];
  it("la première ligne garde son code ; la seconde est en collision", () => {
    expect(kollision(arr, 0)).toBe(false);
    expect(kollision(arr, 1)).toBe(true);
  });
  it("un code libre : pas de collision ; un code fixe : collision comme avant", () => {
    expect(kollision(arr, 2)).toBe(false);
    expect(kollision(arr, 3)).toBe(true);
  });
});
