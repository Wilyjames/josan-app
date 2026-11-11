// ROUGE VOULU (A.u-prep2) jusqu'à la pose de PATCHS-APPJSX/P028-1-RESTE.md par le porteur d'App.jsx.
// P028-1 / P083-F1, reste — le Lot C (07ed8e405a) a fait rendre leur réponse à deux portes `gehZu`
// (Assistent, tiroir Josan). La TROISIÈME — « Frage an Josan » du Wochenplan — jetait encore la réponse de
// `oeffneZiel` : un écran refusé y restait « durchgeführt ». Le banc EXÉCUTE la vraie porte d'App.jsx.
import { describe, it, expect } from "vitest";
import { zeile, ausfuehren } from "./_app.js";
import { tuerAntwortRefus } from "../../lib/assistent/auftragLauf.js";

function tuer(namen) {
  const z = zeile("tueren={{sende:(n)=>notificationsRepository.sende(n),logEreignis,gehZu:");
  const ende = "}}/></DispoFalte>";
  expect(z.endsWith(ende)).toBe(true);
  return ausfuehren(`return (${z.slice(z.indexOf("gehZu:") + 6, -ende.length)});`, namen);
}

describe("u-prep2 · P028-1 reste — la porte « Frage an Josan » du Wochenplan rend la réponse de l'hôte", () => {
  it("un écran refusé (oeffneZiel rend false) : la porte rend false, l'étape est « gescheitert »", () => {
    const r = tuer({ oeffneZiel: () => false })({ ziel: "lohnmonat" });
    expect(r).toBe(false);
    expect(tuerAntwortRefus(r)).not.toBe(null);
  });
  it("sans porte d'hôte, rien ne s'ouvre : cela se dit aussi", () => {
    expect(tuerAntwortRefus(tuer({ oeffneZiel: undefined })({ ziel: "plan" }))).not.toBe(null);
  });
  it("témoin : un écran ouvert n'est pas un refus, et la cible est passée telle quelle", () => {
    const gesehen = [];
    const r = tuer({ oeffneZiel: (z) => { gesehen.push(z); } })({ ziel: "plan" });
    expect(gesehen).toEqual([{ ziel: "plan" }]);
    expect(tuerAntwortRefus(r)).toBe(null);
  });
});
