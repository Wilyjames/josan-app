// P083-W2 part 2 (App.jsx:19987, routée par A.l-p083) — la porte `gehZu` de l'assistant côté MITARBEITER reçoit une
// cible du bureau (`{ view }`, « Öffnen und zeigen », « Den Monat prüfen »…) : elle n'ouvre rien et ne dit rien →
// l'étape passe pour « durchgeführt ». Attendu : elle rend `false` (auftragLauf.js:78 le lit comme un refus).
// Le banc exécute la vraie fonction de la ligne d'App.jsx.
import { describe, it, expect } from "vitest";
import { zeile, klammerAb, ausfuehren } from "./_app.js";

function tuer() {
  const z = zeile("wilyTueren={gehZu:(z)=>{if(!z)return;");   // 24.12.2026 : la même porte, mot pour mot, a un nom (l.19778) : « Heute » et le chat « Frag Wily » de Team la partagent
  const ab = z.indexOf("gehZu:(z)=>{") + "gehZu:(z)=>".length;
  const rufe = [];
  const merke = (name) => (...a) => { rufe.push([name, ...a]); };
  const gehZu = ausfuehren(`return (z)=>${klammerAb(z, ab)};`, {
    setMaDokId: merke("setMaDokId"), setTab: merke("setTab"), setAntrOeffne: merke("setAntrOeffne"), setWi: merke("setWi"),
    setSchichtZiel: merke("setSchichtZiel"), data: { weeks: [{ tag: "A" }, { tag: "B" }] },
  });
  return { gehZu, rufe };
}

describe("A.u-app2 · P083-W2 — la porte du Mitarbeiter dit non à une cible qu'elle ne sait pas ouvrir", () => {
  it("une cible du bureau ({ view }, { ziel, view }) : false, et rien n'est ouvert", () => {
    const { gehZu, rufe } = tuer();
    expect(gehZu({ view: "lohnauto" })).toBe(false);
    expect(gehZu({ ziel: "ln", view: "ln" })).toBe(false);
    expect(gehZu({})).toBe(false);
    expect(rufe).toEqual([]);
  });
  it("témoins : ce qu'elle sait ouvrir s'ouvre comme avant, sans refus", () => {
    const { gehZu, rufe } = tuer();
    expect(gehZu({ dokument: "d1" })).not.toBe(false);
    expect(gehZu({ tab: "antr", modal: "urlaub" })).not.toBe(false);
    expect(gehZu({ tab: "antr", bereich: "kraftstoff" })).not.toBe(false);
    expect(gehZu({ weekTag: "B" })).not.toBe(false);
    expect(gehZu({ block: 0, tag: "Mo" })).not.toBe(false);
    expect(gehZu(null)).toBe(undefined);
    expect(rufe.map((r) => r[0])).toEqual(["setMaDokId", "setTab", "setAntrOeffne", "setTab", "setWi", "setSchichtZiel"]);
    expect(rufe[3], "le ticket a son propre écran : la cible « Kraftstoff » ouvre « Tanken »").toEqual(["setTab", "tank"]);
    expect(rufe[4]).toEqual(["setWi", 1]);
  });
});
