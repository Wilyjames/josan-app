// ============================================================
//  EXT-09 · 28.10.2026 — OPTIMISTISCH, ABER MIT RÜCKNAHME.
//
//  `setAntraege` (App.jsx) ist das einzige Schreibwerkzeug von
//  state:antraege. Es zeigt die neue Liste SOFORT (gut: die Oberfläche
//  bestätigt sofort) und rendert das Urteil der Schreibung (n°119). Aber
//  scheitert die Schreibung (offline, 401, Kollision), blieb die Anzeige
//  stehen: der Mitarbeiter las „Nicht gespeichert“, das Modal schloss — und
//  sein Antrag stand trotzdem als „eingereicht“ in SEINER Liste, bis zum
//  nächsten Neuladen. Eine Bestätigung ohne Rücknahme ist eine Lüge.
//  Gemessen am echten Körper von `setAntraege`, mit dem echten frischerWert.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { frischerWert } from "../../../lib/bugs947/frischerWert.js";

const SRC = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
function bauen({ urteil }) {
  const kopf = "const setAntraege=(v)=>{";
  const i = SRC.indexOf(kopf);
  expect(i, "setAntraege introuvable").toBeGreaterThan(-1);
  const ende = SRC.indexOf("return ok;};", i) + "return ok;};".length;
  const quelle = SRC.slice(i, ende);
  const alt = [{ id: "A0", status: "genehmigt" }];
  const frisch = { current: { antraege: alt } };
  const anzeige = { wert: alt };
  const stubs = {
    frisch, frischerWert,
    setAntraegeS: (x) => { anzeige.wert = x; },
    spiegelSchreiben: () => urteil,
    queryClient: { invalidateQueries: () => {} },
  };
  const namen = Object.keys(stubs);
  const setAntraege = new Function(...namen, `${quelle}return setAntraege;`)(...namen.map((k) => stubs[k]));
  return { setAntraege, frisch, anzeige, alt };
}

describe("EXT-09 · setAntraege: sofort zeigen, beim Scheitern zurücknehmen", () => {
  it("① gelungen: die neue Liste bleibt stehen, das Urteil ist true", async () => {
    const { setAntraege, anzeige, alt } = bauen({ urteil: Promise.resolve(true) });
    const neu = [...alt, { id: "A1", status: "eingereicht" }];
    const ok = setAntraege(neu);
    expect(anzeige.wert, "die Oberfläche bestätigt sofort").toBe(neu);
    expect(await ok).toBe(true);
    expect(anzeige.wert).toBe(neu);
  });
  it("② gescheitert: Anzeige UND frische Box kehren zum Stand vor der Geste zurück", async () => {
    const { setAntraege, anzeige, frisch, alt } = bauen({ urteil: Promise.resolve(false) });
    const ok = setAntraege([...alt, { id: "A1", status: "eingereicht" }]);
    expect(anzeige.wert.map((a) => a.id)).toEqual(["A0", "A1"]);
    expect(await ok).toBe(false);
    expect(anzeige.wert).toBe(alt);
    expect(frisch.current.antraege).toBe(alt);
  });
  it("③ gescheitert, aber eine spätere Geste kam schon dazwischen: sie wird nicht überschrieben", async () => {
    let gib; const urteil = new Promise((r) => { gib = r; });
    const { setAntraege, anzeige, frisch, alt } = bauen({ urteil });
    const ok = setAntraege([...alt, { id: "A1" }]);
    const spaeter = [...alt, { id: "A2" }];
    frisch.current.antraege = spaeter; anzeige.wert = spaeter;
    gib(false);
    expect(await ok).toBe(false);
    expect(anzeige.wert).toBe(spaeter);
  });
});
