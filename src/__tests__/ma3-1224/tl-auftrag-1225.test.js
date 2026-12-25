// MA-3 · 25.12.2026 (Ordre des Chefs « tous les Aufträge ») : die Aufträge des Teamleiters, kurz gesagt. tl-saetze-1225.txt : erlaubte Karten | Satz (eigene Sätze, alles erfunden) ; tl-ruhe-1225.txt : was kein kurzer Auftrag ist und so bleibt.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url"; import { it, expect, beforeAll, afterAll } from "vitest"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { _readFromFuerBank } from "../../data/backendFlag.js";
import { lies, laden, KARTE } from "../wily-1224/_lies1225.js"; import { tlAuftrag } from "../../modules/assistent/voll1224/tlAuftrag1225.js"; import { maPass } from "../../modules/assistent/voll1224/maPass1225.js"; import { zweiBitten } from "../../modules/assistent/voll1224/zweiAuftraege1225.js"; import { beinaheUnfall, beinaheKopf } from "../../modules/assistent/unterwegsUnfall.js";
const K = { ...KARTE, "josan:wissen_voll_1213": "an" }, D = path.dirname(fileURLToPath(import.meta.url)), zeilen = (n) => fs.readFileSync(path.join(D, n), "utf8").split("\n").filter((z) => z.trim() && !z.startsWith("#"));
beforeAll(async () => { schalterLeserSetzen(() => K); _readFromFuerBank(K); await laden(); }, 60000); afterAll(() => { schalterLeserSetzen(null); _readFromFuerBank({}); });
const W = { jetzt: new Date("2026-12-16T10:00:00Z"), namen: ["Max Muster", "Anna Musterfrau", "Beispiel Ben"], orte: ["Bahnhof Muster", "Gleis Beispiel"], kunden: ["Muster AG"] };

it("jeder Satz findet seine Karte, oder eine Frage, deren Knopf dorthin führt", () => {
  const falsch = []; for (const z of zeilen("tl-saetze-1225.txt")) { const i = z.indexOf("|"), ok = z.slice(0, i).split(","), s = z.slice(i + 1), trifft = (x) => ok.includes(String(x.ziel).replace(/^g:/u, "")), r = lies(s, "teamleiter"); if (!trifft(r) && !(r.knoepfe || []).some((k) => trifft(lies(k, "teamleiter")))) falsch.push(`${s} → ${r.ziel}`); } expect(falsch).toEqual([]);
}, 240000);
it("Fragen, Verneintes und Gefahr werden nie zu einem Auftrag umgeschrieben", () => { expect(zeilen("tl-ruhe-1225.txt").filter((s) => tlAuftrag(s, W))).toEqual([]); });
it("fehlt Person, Tag oder Baustelle, fragt Wily, statt eine Karte zu raten", () => {
  for (const s of ["mach da mal nen mangel auf", "stunden sind falsch, mach mal neun draus", "im LN steht nacht, war aber tag, dienstag, korrigieren", "bagger vom andern gewerk steht bei uns im weg, zwei stunden stillstand, aufschreiben", "wer ist heute alles bei mir", "max hat keinen urlaub genommen"]) { const r = tlAuftrag(s, W); expect(r && r.kopf, s).toBeTruthy(); expect(r.frage, s).toMatch(/\?$/u); }
  expect(tlAuftrag("lob mal den max, der hat heut super gemacht, soll die chefin wissen", W)).toBe("Frag die Geschäftsführung: Max Muster hat heute super gearbeitet"); expect(tlAuftrag("Frag die Geschäftsführung: Max Muster hat heute super gearbeitet", W)).toBe(null);
});
it("App der Leute (Z0, Pass 1 und 2) : Überstunden sind kein Urlaub, das eigene Auto kein Firmenwagen", () => {
  expect(maPass("will zwei tage frei von überstunden, 7. und 8. januar").chips[0].frage).toMatch(/^Schreib der Disposition: Ich möchte Überstunden abbauen\./u); expect(maPass("ich will urlaub vom 7. bis 8. januar")).toBe(null); expect(maPass("wie viele überstunden habe ich frei")).toBe(null);
  expect(maPass("ich brauche bitte vorschuss zweihundert euro, auto kaputt")).toEqual({ satz: "Ich brauche bitte vorschuss zweihundert euro weil mein Auto kaputt" }); expect(zweiBitten("ich brauche bitte vorschuss zweihundert euro, auto kaputt", { kontext: {}, welt: {} })).toBe(null); expect(maPass("vorschuss 100 euro, kastenwagen 2 kaputt")).toBe(null);
  expect(maPass("schuhe kaputt brauch neue").frage).toBe("Welche Größe hast du?"); expect(maPass("schuhe kaputt brauch neue größe 43")).toBe(null); expect(maPass("konto neu, iban will ich ändern").frage).toBe("Wie lautet die neue IBAN?");
  expect(zweiBitten("schick mir plan für nächste woche und wo ich penn", { kontext: {}, welt: {} }).map((x) => x.satz)).toEqual(["schick mir plan für nächste woche", "Wo schlafe ich?"]);
});
it("ein Beinaheunfall ist kein Unfall, ein Unfall bleibt einer", () => {
  expect(beinaheUnfall("beinah wär mir so a gitter auf den fuß gfallen")).toBe(true); expect(beinaheUnfall("ein gitter ist mir auf den fuß gefallen")).toBe(false); expect(beinaheUnfall("bin fast umgefallen vor müdigkeit")).toBe(false); expect(beinaheKopf("beinah wär mir so a gitter auf den fuß gfallen")).not.toMatch(/Gleis/u); expect(beinaheKopf("der zug hätte mich fast erwischt")).toMatch(/Gleis/u);
});
