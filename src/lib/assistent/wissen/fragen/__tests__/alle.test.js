// S1-FRAGEN · ce que TOUTES les questions tiennent : sans source « wird gelesen », source tombée « nicht gelesen » (jamais zéro), droit du catalogue, une source nommée, une source connue de l'hôte.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { fragenStellen, darfFrage, ALLE_FRAGEN } from "../index.js";
import { LESER } from "../leser/index.js";
import { FRAGEN_QUELLEN, GRUPPEN } from "../../../../../modules/assistent/wissen/fragen-quellen/index.js";
import { welt } from "./welt.js";

// pers-f2 : la Geschäftsführung a le droit de lire le nom de la pièce ; personen.test.js tient les autres profils.
const HOST = ["plan", "stammdaten", "file"];
const ich = (id) => (id.startsWith("ma-") ? { drole: null, person: { name: "Max Muster", maId: "m1" } } : { drole: id.startsWith("sys-") ? "master" : "chefin", person: { name: "Muster Chefin" } });   // System : la vue « diagnose » n'est qu'à Administrator et Qualität
const mitMa = (id, w) => (id.startsWith("ma-") ? { ...w, maWochen: w.data.weeks } : w);
const fragen = ALLE_FRAGEN.filter((e) => LESER[e.id] && !LESER[e.id].familie);   // plan-f1 à f3 : einbau.test.js

describe("S1-FRAGEN · alle Fragen", () => {
  it("jede Frage des Katalogs hat ihren Leser", () => expect(ALLE_FRAGEN.filter((e) => !LESER[e.id]).map((e) => e.id)).toEqual([]));
  it("keine Nummer zweimal : weder im Katalog noch bei den Lesern", () => {
    const D = "src/lib/assistent/wissen/fragen/leser/", leser = fs.readdirSync(D).filter((n) => n.endsWith(".js")).flatMap((n) => [...fs.readFileSync(D + n, "utf8").matchAll(/^ {2}"([a-z]+-f\d+)": ?\{/gm)].map((m) => m[1])), kat = ALLE_FRAGEN.map((e) => e.id);
    expect(leser.filter((k, i) => leser.indexOf(k) !== i)).toEqual([]); expect(kat.filter((k, i) => kat.indexOf(k) !== i)).toEqual([]); expect(leser.length).toBeGreaterThan(100);
  });
  it("jede Quelle eines Lesers gibt es beim Host, keine doppelt", () => {
    const namen = Object.values(GRUPPEN).flatMap((g) => Object.keys(g)); expect(new Set(namen).size).toBe(namen.length);
    for (const [id, L] of Object.entries(LESER)) for (const n of [...(L.braucht || []), ...(L.gern || [])]) expect(HOST.includes(n) || !!FRAGEN_QUELLEN[n], `${id}: ${n}`).toBe(true);
  });
  for (const e of fragen) {
    it(`${e.id}: ${e.satz}`, () => {
      const L = LESER[e.id], k = ich(e.id); expect(L.titel && L.quelle, e.id).toBeTruthy(); expect(darfFrage(e.id, k), e.id).toBe(true);
      const da = fragenStellen(e.satz, k, mitMa(e.id, welt())); expect(da && da.parameter.katalog, e.id).toBe(e.id);
      expect(String(da.antwort.grenze), e.id).not.toContain("gerade nicht verfügbar"); expect(da.antwort.kopf.length, da.antwort.kopf).toBeGreaterThan(8); expect(da.antwort.quelle).toContain(L.quelle); expect(JSON.stringify(da.antwort)).not.toMatch(e.id === "pers-f2" ? /undefined|NaN|\[object/ : /undefined|NaN|\[object|GEHEIM/);
      const lesen = (L.braucht || []).filter((n) => !HOST.includes(n) && n !== "antraege");
      if (lesen.length) {
        const leer = fragenStellen(e.satz, k, mitMa(e.id, welt({ ohne: lesen }))); expect(leer.antwort.gemessen).toBe(false); expect(leer.laedt.map((x) => x.name)).toEqual(expect.arrayContaining(lesen));
        const tot = fragenStellen(e.satz, k, mitMa(e.id, welt({ tot: lesen }))); expect(tot.antwort.gemessen).toBe(false); expect(tot.antwort.kopf).toContain("nicht gelesen"); expect(tot.laedt).toBeUndefined();
      } else if ((L.braucht || []).includes("plan")) expect(fragenStellen(e.satz, k, welt({ ohne: ["plan"] })).antwort.gemessen).toBe(false);
    });
  }
});
