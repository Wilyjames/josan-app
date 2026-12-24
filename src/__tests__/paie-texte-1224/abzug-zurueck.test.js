// 24.12.2026 — ce que le Lohn rend (« zu viel abgezogen », clé lohn:abzug_erstattung_1224) n'est pas un Abzug : l'écran met un +, comme le PDF,
// et Josan dit « zurück ». Une vraie retenue garde ses mots et son signe. Personnes et montants inventés.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { frageStellen } from "../../lib/assistent/faktenraum.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { fragenTuerLaden } from "../../lib/assistent/wissen/fragen/tuer.js";
import { welt } from "../../lib/assistent/wissen/fragen/__tests__/welt.js";
import { abzugWort } from "../../modules/lohn/components/LohnBereich.jsx";

beforeAll(async () => { schalterLeserSetzen(() => ({ "josan:zwilling_eins_1223": "an", "josan:wissen_voll_1213": "an" })); await fragenTuerLaden(); });
afterAll(() => schalterLeserSetzen(() => ({})));
const mit = (abzuege) => { const W = welt(), fragen = new Proxy(W.fragen, { has: () => true, get: (o, k) => { const e = o[k]; if (String(k).split("|")[0] !== "lohnGeld" || !e || !e.wert) return e;
  return { ...e, wert: { ...e.wert, jetzt: { ...e.wert.jetzt, zeilen: e.wert.jetzt.zeilen.map((z) => (z.name === "Max Muster" ? { ...z, abzuege } : z)) } } }; } }); return { ...W, fragen }; };
const frag = (t, abzuege) => frageStellen(t, { drole: "lohn", person: { name: "Muster Büro" } }, mit(abzuege)).antwort;

describe("argent rendu", () => {
  it("à l'écran : + pour ce qui est rendu, − pour une retenue", () => {
    expect(abzugWort(-30).replace(/\s/g, " ")).toBe("+30,00 €"); expect(abzugWort(150).replace(/\s/g, " ")).toBe("−150,00 €");
  });
  it("Josan : « zurück », jamais « Abzug » avec un moins", () => {
    expect(frag("Welche Abzüge hat Max Muster?", -30).kopf).toBe("Max Muster, November 2026: 30,00 € zurück, es war zu viel abgezogen.");
    expect(frag("Welche Abzüge hat Max Muster?", 150).kopf).toBe("Max Muster, November 2026: 150,00 € Abzug.");
    const zeilen = (a) => frag("Zeig mir den Lohn von Max Muster", a).zeilen.map((z) => z.text).filter((t) => /^Abzüge/.test(t));
    expect(zeilen(-30)).toEqual(["Abzüge: plus 30,00 €, war zu viel abgezogen"]); expect(zeilen(150)).toEqual(["Abzüge: minus 150,00 €"]);
  });
});
