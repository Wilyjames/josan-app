// S2, 25.12.2026 — A-COTE-176B (Prüfung von Z0), Teil S2 : Fuhrpark, Material, Kraftstoff. Der gesprochene Satz → der Satz, den die App liest. Alles erfunden.
import { it, expect } from "vitest";
import { mundAmt } from "../voll1224/mundAmt1225.js"; import { klartext } from "../voll1224/klartext1225.js";
const JETZT = new Date("2026-12-24T09:00:00Z"), blk = (t) => ({ titles: Array(7).fill(t) });
const WELT = { fragen: {}, wissen: { r_fuhrpark: { fahrzeuge: [["Kastenwagen 1 (Übung)", "XX-UE 100"], ["Kombi 3", "XX-UE 102"], ["Kombi 4", "XX-UE 103"], ["Bus 5 (Übung)", "XX-UE 104"], ["Bus 6", "XX-UE 105"]].map(([name, kennzeichen], i) => ({ id: `f${i}`, name, kennzeichen })) } }, file: {},
  data: { stammdaten: { mitarbeiter: ["Enno Sandmark", "Dario Beispiel", "Joris Fernbach", "Piet Entwurf", "Linus Tannreich"].map((name, i) => ({ id: `m${i}`, name })), kunden: [] }, weeks: [{ blocks: ["Musterstadt Gbf", "Testdorf BÜ", "Probeheim Strecke", "Übungstal Tunnel", "Modellingen Hbf"].map(blk) }] } };
export const SAETZE = [
  ["fuhrpark", "zeig mr da fuhrpark plan für nächschte woch", /^⇢fz-f6 .*nächste Woche/u],
  ["fuhrpark", "wie lang isch dr fünfer scho beim schrauber, seit wann ond was machet die do so lang", /^⇢fz-f21 .*(?:Bus 5|XX-UE 104)/u],
  ["fuhrpark", "mach mr a lischte mit älle autos, kennzeicha ond tüv, zom ausdrucka", /^⇢fz-f3 /u],
  ["fuhrpark", "tüv für da kombi drei isch durch, neu bis dezember 28", /^Kombi 3 hat neuen TÜV bis (?:31\.)?12\.2028$/u],
  ["fuhrpark", "beim kombi drei fehlt dr verbandskaschta, schreibs als mangel nei ond sag em enno er soll oin bsorga", /^Trag einen Schaden an Kombi 3 ein: Verbandskasten fehlt\. Dann schick Enno Sandmark eine Nachricht: Bitte besorge für Kombi 3: Verbandskasten$/u],
  ["fuhrpark", "trag beim hunderter 148300 kilometer ei", /^Der Kilometerstand von (?:Kastenwagen 1|XX-UE 100) ist 148300 km$/u],
  ["kraftstoff", "der dario hat zweimal getankt einmal dreißig und einmal fünfundzwanzig liter beides heute beides kombi vier", { kopf: /nichts eingetragen/u }],
  ["kraftstoff", "dann bitte dem joris die vierzig euro sprit als auslage gut schreiben ja", { kopf: /nichts gebucht/u }],
  ["kraftstoff", "liegen wir beim sprit über dem was wir letztes jahr hatten", /^⇢fuel-f8 Vergleich/u],
  ["kraftstoff", "wann wurde der bus fünf zuletzt betankt und wieviel ging da rein", /^⇢fuel-f6 .*Bus 5/u],
  ["kraftstoff", "ändere bitte den beleg vom kombi drei von gestern das waren achtunddreißig liter und nicht dreiundachtzig", { kopf: /nichts geändert/u }],
  ["kraftstoff", "lehne den beleg vom piet ab da steht zigaretten drauf und kein diesel", /^Lehn den Beleg von Piet Entwurf ab, Zigaretten und kein Diesel$/iu],
  ["kraftstoff", "also schreiben sie bitte dem linus tann reich dass er mir das foto vom tank beleg nach reicht punkt", /^Schick Linus Tannreich eine Nachricht: Bitte reich das Foto/u],
  ["kraftstoff", "leg dem enno eine aufgabe hin tank karten zählen bis zum dreißigsten", /^Weise Enno Sandmark eine Aufgabe zu: Tank ?karten zählen, bis 30\.12\.2026$/u],
  ["material", "steht n die bestellung vom piet noch offen oder haste die schon wegjeschickt", /^⇢mat-f25 /u],
  ["material", "kommt die lieferung heut noch oder wat", /^⇢mat-f25 /u],
  ["material", "kiek ma ob die bestellung von letzter woche schon bestätigt is", /^⇢mat-f25 /u],
  ["material", "reservier fuffzehn leuchten für tunnel ab vierten", /^Lege den Bedarf für Übungstal Tunnel an: 15 Warnleuchten, bis 04\.01\.2027$/u],
  ["material", "sach ma dem enno er soll morjen die lampen laden", /^Schick Enno Sandmark eine Nachricht: Bitte .*Lampen laden$/iu],
  ["material", "ruf ma wat ab für januar: hundert meter flatterband und zwee kartons batterien", /^Leg mir eine Aufgabe an: 100 Meter Flatterband und 2 Kartons Batterien bestellen, für Januar$/iu],
  ["material", "zehn jitter von testdorf rüber nach modellingen, ach nee, zwölfe", /^Lager 12 Absperrgitter von Testdorf BÜ nach Modellingen Hbf um/u],
];
const lies = (drole, s) => { const o = { welt: WELT, kontext: { drole }, jetzt: JETZT }, m = mundAmt(s, o); if (m) return m; const k = klartext(s, o); return (k && mundAmt(k, o)) || k || null; };
for (const [drole, s, soll] of SAETZE) it(s.slice(0, 60), () => { const r = lies(drole, s); if (soll instanceof RegExp) expect(typeof r === "string" ? r : JSON.stringify(r)).toMatch(soll); else expect((r && r.kopf) || JSON.stringify(r)).toMatch(soll.kopf); });
it("eine Frage bleibt eine Frage, ein Auftrag für die Schicht bleibt beim Plan", () => {
  for (const [d, s] of [["material", "Bestell 10 Absperrbaken nach"], ["fuhrpark", "Wann läuft der TÜV von Kombi 3 ab?"], ["kraftstoff", "Fordere den Tankbeleg von Piet Entwurf an"], ["material", "Lager 2 Absperrgitter von Musterstadt nach Testdorf um an Joris Fernbach: wird dort gebraucht"]]) { const r = mundAmt(s, { welt: WELT, kontext: { drole: d }, jetzt: JETZT }); expect(r === null || /^⇢fz-f3/u.test(String(r)), `${s} → ${JSON.stringify(r)}`).toBe(true); }
});
it("« Lege den Bedarf an » bleibt ein Bedarf, auch wenn der Artikel im Lager steht", async () => {
  const { siebenOrdre } = await import("../siebenOrdre1224.js");
  const w = { ...WELT, wissen: { ...WELT.wissen, r_material: { inventar: [{ id: "a1", name: "Warnleuchte (Übung)", bestand: 3 }], bewegungen: [] } } }; expect(String((siebenOrdre("Lege den Bedarf für Übungstal Tunnel an: 15 Warnleuchten, bis 04.01.2027", { welt: w, kontext: { drole: "material" }, jetzt: JETZT }) || ""))).not.toMatch(/^Gib /u);
});
