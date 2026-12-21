// Wagon e · point 4 (synthèse M2 …hiyu) — ZertPflege : un Nachweis se supprimait d'un toucher.
// Vivant : ZertPflege est monté sans condition dans Stammdaten (« NACHWEISE & ZERTIFIKATE JE MITARBEITER »).
// MaProfil (l.21762) est mort : MQ_PROFIL=true rend ProfilMaquette, qui n'efface aucun Nachweis.
// Attendu : une question (frage, gefahr) ; non → rien ; oui → qualisOhne + une trace logEreignis.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync("src/legacy/App.jsx", "utf8");
const zp = APP.slice(APP.indexOf("function ZertPflege({"), APP.indexOf("function ZertPflege({") + 9000);

function knopf() {
  const m = zp.match(/\{!q\.ausDokument&&<button className="edp-del" onClick=\{(.*?)\}>\{tt\("×"\)\}<\/button>\}/);
  expect(m, "le × de ZertPflege").toBeTruthy();
  return m[1];
}
async function druecke(antwort) {
  const spur = { fragen: [], gesetzt: [], log: [] };
  const f = new Function("frage", "tt", "setQualis", "qualisOhne", "qualis", "q", "maId", "sd", "logEreignis",
    `return (${knopf()});`)(
    async (o) => { spur.fragen.push(o); return antwort; }, (s) => s, (v) => { spur.gesetzt.push(v); return v; },
    (qs, id) => qs.filter((x) => x.id !== id), [{ id: "q1", name: "Sehtest" }, { id: "q2", name: "G25" }],
    { id: "q1", name: "Sehtest", ablauf: "2027-01-01" }, "m1", { mitarbeiter: [{ id: "m1", name: "P-Test" }] },
    (e) => { spur.log.push(e); return Promise.resolve(); });
  await f();
  return spur;
}

describe("ZertPflege · supprimer un Nachweis demande, puis laisse une trace", () => {
  it("le × pose une question (gefahr)", async () => {
    const s = await druecke(false);
    expect(s.fragen.length).toBe(1);
    expect(s.fragen[0].gefahr).toBe(true);
  });
  it("non → rien n'est effacé, aucune trace", async () => {
    const s = await druecke(false);
    expect(s.gesetzt).toEqual([]);
    expect(s.log).toEqual([]);
  });
  it("oui → effacé, et une trace stammdaten/nachweis_entfernt", async () => {
    const s = await druecke(true);
    expect(s.gesetzt).toEqual([[{ id: "q2", name: "G25" }]]);
    expect(s.log.length).toBe(1);
    expect(s.log[0]).toMatchObject({ domaene: "stammdaten", aktion: "nachweis_entfernt", nachher: null });
  });
});
