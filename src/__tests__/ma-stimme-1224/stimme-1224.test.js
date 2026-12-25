// MA-1 (24.12.2026) — der Mitarbeiter spricht, in sechs Sprachen und in gebrochenem Deutsch : jede Bitte findet ihre Antwort, kein « nicht », kein Kollege wird dazu gemacht.
import { maGeste } from "../../modules/assistent/voll1224/ma.js"; import { it, expect, describe, vi, beforeAll } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { PROD } from "../josan-handeln-1223/browser/prod-karte.js";
import { maStimme } from "../../lib/assistent/maStimme1224.js";
import { NICHTS } from "../../lib/assistent/maVerstehen1224.js"; import { SAETZE, SPRACHEN } from "./_saetze.js";
import { BLIND } from "./_blind.js";
const K = {}; vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => K, schalterAn: (k) => K[k] === "an" }));
const { lauf, laden } = await import("./_lauf.js"); beforeAll(async () => { Object.assign(K, PROD, { "josan:zwilling_eins_1223": "an" }); schalterLeserSetzen(() => K); await laden(); });
const Z = { work_tomorrow: "ma-f1", where_tomorrow: "ma-f1,ma-f2", start: "ma-f1", nextweek: "ma-f1", nextshift: "ma-f1,ma-f11,ma-f17", off: "ma-f19,ma-f1", ride: "ma-f8,ma-f12,ma-f3", car: "ma-f18", leave: "ma-f8", meeting: "ma-f2", address: "ma-f20", team: "ma-f17", boss_call: "ma-f22", sleep: "ma-f7", hours: "ma-f5", overtime: "ma-f5", vac_left: "ma-f6", vac_ok: "ma-f6,ma-f26", payslip: "ma-f13", payday: "ma-f13", advance_ok: "ma-f16", fuel_ok: "ma-f27", todo: "ma-f24", licence: "ma-f14", training: "ma-f28", ppe: "ma-f23", contract: "vertrag", until: "ma-f1", material: "ma-f21", sick: "g:ma_krank", vac_ask: "g:ma_urlaub", confirm: "g:ma_ja", late: "g:ma_spaeter", advance: "g:ma_vorschuss", fuel: "tanken,g:ma_tankgeld", ask_office: "g:ma_frage", evening: "g:ma_abend" };
describe("die vierzig häufigsten Bitten", () => { for (const l of SPRACHEN) it(l, () => { expect(SAETZE.length).toBe(40); expect(SAETZE.flatMap((z) => z.s[l].filter((s) => !z.ziel.includes(lauf(s).ziel)))).toEqual([]); }); });
it("zwei blind geschriebene Listen : keine Bitte fehlt", () => { expect(BLIND.filter(([t, , q]) => t !== "none" && !Z[t].split(",").includes(lauf(q).ziel)).map((x) => x[2])).toEqual([]); }, 90000);   // Hunderte Sätze durch den ganzen Weg : auf einer vollen Maschine länger als 20 s
it("Verneinung, Kollegen, gestern, etwas anderes : 102 Sätze, keiner wird zu einer Bitte gemacht", () => { const n = BLIND.filter((x) => x[0] === "none"); expect(n.length).toBe(102); expect(n.filter((x) => ![null, NICHTS, "Meld den Kollegen krank", "Uns fehlt ein Kollege"].includes(maStimme(x[2]))).map((x) => [x[2], maStimme(x[2])])).toEqual([]); });
it("ein unbekanntes Wort : nichts geraten ; Datum und Tag bleiben", () => {
  expect(maStimme("je suis malade de ce chantier pourri")).toBe("Ich bin krank"); expect(maStimme("chef krank")).toBe(null); expect(maStimme("ich nix krank")).toBe(NICHTS); expect(maStimme("chcę urlop od 11.1. do 15.1.")).toBe("Ich möchte Urlaub vom 11.1. bis 15.1."); expect(maStimme("vardiyamı onayla cuma")).toBe("Bestätige meine Schicht am Freitag"); expect(maStimme("je suis malade demain")).toBe("Ich bin morgen krank"); expect(maStimme("je suis malade lundi")).toBe(null);
  for (const q of ["Muss ich morgen arbeiten?", "Wo arbeite ich morgen?", "Ist mein Urlaub genehmigt?"]) expect(maStimme(q, { kennt: () => true })).toBe(null);
});
it("richtiges Deutsch behält seinen Weg, auch ein Feierabend", () => { for (const q of ["Feierabend", "Schluss für heute", "Wer holt mich ab?", "Mit wem fahr ich morgen?", "Wieviel Urlaub hab ich noch?", "Wann hab ich Feierabend?"]) expect([q, maStimme(q, { kennt: () => true })]).toEqual([q, null]); expect(maStimme("Feierabend")).toBe("Ich mache Feierabend"); });
it("die siebzehn letzten : ihre Nachbarn auch, und ein « aber » oder « nicht » macht nichts daraus", () => {
  const J = { "ok ich komme meine schicht morgen": "Bestätige meine Schicht morgen", "schicht morgen passt ich komme": "Bestätige meine Schicht morgen", "shift's ok i'll be there": "Bestätige meine Schicht", "ne zaman izin günüm": "Wann habe ich wieder frei?", "którym busem jadę": "Welches Auto habe ich?", "wie ist straße baustelle morgen": "Wie ist morgen die Adresse der Baustelle?", "welcher kollege kommt freitag mit": "Wer ist am Freitag mit mir im Team?", "is my leave approved": "Ist mein Urlaub genehmigt?", "could i put in for some leave": "Ich möchte Urlaub beantragen", "büro fragen was ist mit vertrag": "Frag das Büro nach meinem Vertrag", "kannst du jeden abend schreiben wo arbeiten": "Sag mir jeden Abend, wo ich morgen arbeite" };
  expect(Object.keys(J).map((q) => [q, maStimme(q)])).toEqual(Object.entries(J));
  for (const q of ["schicht ist ok ich komme nicht", "schicht ist ok ich komme später", "ist meine schicht ok", "ok ich komme", "vardiya tamam değil", "vardiya tamam geliyorum ama hastayım", "shift's not fine", "what time do i leave the office", "bugün iş nasıl", "straße nicht gefunden"]) expect([q, /Bestätige|Wo ist|Wie ist/u.test(maStimme(q) || "")]).toEqual([q, false]);
});
it("MA-3 : « Schicht ist ok, ich komme » bestätigt, in sechs Sprachen ; ein Nein, eine Verspätung oder eine Frage nicht", () => {
  for (const q of ["vardiya tamam geliyorum", "le poste est ok je viens", "the shift is ok I'm coming", "zmiana ok przyjdę", "tura este ok voi veni"]) expect([q, maStimme(q)]).toEqual([q, "Bestätige meine Schicht"]);
  for (const q of ["Schicht ist ok, ich komme", "Ja, ich komme morgen", "Die Schicht am Montag geht klar", "Bestätige meine Schicht"]) expect([q, (maGeste(q) || {}).id]).toEqual([q, "ma_ja"]);
  for (const q of ["Ich komme heute nicht", "Schicht passt nicht", "Ist meine Schicht ok?", "Ich komme aus Berlin", "Ich komme später"]) expect([q, (maGeste(q) || {}).id === "ma_ja"]).toEqual([q, false]);
  for (const q of ["nie przyjdę", "je ne viens pas", "I'm not coming", "gelmiyorum", "nu vin"]) { expect([q, maStimme(q)]).toEqual([q, "Ich komme nicht"]); expect(lauf(q).text).toMatch(/^Verstanden, du kommst/u); } expect(maStimme("jutro nie przyjdę")).toBe("Ich komme morgen nicht");
});
it("« ich komme » mit « nicht », « später » oder « aber » bestätigt nie, in keiner Sprache", () => {
  for (const q of ["Schicht ist ok, ich komme nicht", "Schicht ist ok, ich komme später", "Schicht ist ok, aber ich komme später", "Ja, ich komme, aber erst um 9", "Ja, ich komme morgen nicht", "Ich komme, aber nicht morgen", "Die Schicht geht klar, aber ich komme später", "le poste est ok mais je viens plus tard", "the shift is ok but I'm coming later", "the shift is ok I'm not coming", "vardiya tamam ama gelmiyorum", "vardiya tamam geç kalacağım", "zmiana ok ale nie przyjdę", "tura este ok dar nu vin"])
    expect([q, lauf(q).ziel === "g:ma_ja" || (maGeste(q) || {}).id === "ma_ja" || /Bestätige/u.test(maStimme(q) || "")]).toEqual([q, false]);
});
it("welche Schutzkleidung brauche ich : die Liste der Schicht ; « ich brauche einen Helm » ist keine Frage danach", () => {
  for (const [q, de] of [["what safety gear do i need tomorrow", "Welche PSA brauche ich morgen?"], ["hangi iş kıyafeti lazım", "Welche PSA brauche ich?"], ["quels vêtements de sécurité il me faut", "Welche PSA brauche ich?"]]) { expect([q, maStimme(q)]).toEqual([q, de]); expect(lauf(q).ziel).toBe("ma-f29"); }
  for (const q of ["i need a helmet", "ich brauche helm", "j'ai besoin d'un casque"]) expect(maStimme(q) || "").not.toMatch(/Welche PSA/u);
});

it("Z0, Prüfung 24.12. : das Ende der Krankheit geht nie verloren, die Karte nimmt sonst nur heute", () => {
  for (const [q, s] of [["noch krank, doktor sagt bis dreißig dezember", "Ich bin krank bis 30.12."], ["bin noch krank bis 30.12.", "Ich bin krank bis 30.12."], ["krankschein foto hier bis 30 dezember", "Ich bin krank bis 30.12."], ["krank bis zum dritten januar", "Ich bin krank bis 3.1."], ["ich krank bis montag", "Ich bin krank bis Montag"], ["bin noch krank bis freitag", "Ich bin krank bis Freitag"], ["ich krank", "Ich bin krank"]]) expect(maStimme(q), q).toBe(s);
  expect(String(maStimme("bin ich noch krank bis 30.12.?"))).not.toMatch(/^Ich bin krank bis/u);
});
