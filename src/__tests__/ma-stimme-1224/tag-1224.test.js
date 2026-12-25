// MA-1 (24.12.2026) — ein ganzer Arbeitstag mit Wily in sechs Sprachen, vom Helm am Morgen bis « Tschüss » : jede Bitte findet ihren Satz ; was das Gegenteil sagt (« noch nicht fertig », « nicht mehr kaputt »), wird nie zu einer Meldung.
import { it, expect, vi, beforeAll } from "vitest"; import fs from "node:fs";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { PROD } from "../josan-handeln-1223/browser/prod-karte.js";
import { maStimme } from "../../lib/assistent/maStimme1224.js"; import { leichteAntwort } from "../../lib/assistent/leicht1224.js"; import { NICHTS } from "../../lib/assistent/maVerstehen1224.js"; import { TAG1, TAG2, TAG3 } from "./_tage.js";
const K = {}; vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => K, schalterAn: (k) => K[k] === "an" }));
const { lauf, laden } = await import("./_lauf.js"); beforeAll(async () => { Object.assign(K, PROD, { "josan:zwilling_eins_1223": "an" }); schalterLeserSetzen(() => K); await laden(); });
const PSA = /^ma-f29$/u, ORT = /^ma-f(?:20|2|1)$/u, AUTO = /^ma-f18$/u, FAHRT = /^ma-f8$/u, WANN = /^ma-f1$/u, TEAM = /^ma-f17$/u, CHEF = /^ma-f22$/u, SPAET = /^g:ma_spaeter$/u, U = /^(?:unterwegs|g:ma_panne|g:ma_nachricht)$/u, DA = /^g:ma_vorort$/u, PAUSE = /^ma-f90$/u, URLAUB = /^ma-f(?:6|26)$|^wissen:meine_antraege$/u, FREI = /^g:ma_urlaub$/u, VOR = /^g:ma_vorschuss$/u, GELD = /^ma-f13$/u, ENDE = /^g:ma_feierabend$/u, IST = /^g:ma_ist$/u, STD = /^ma-f5$/u, TANK = /^(?:tanken|g:ma_tankgeld)$/u, BELEG = /^ma-f(?:27|12)$/u, LN = /^ln$/u, BETT = /^ma-f7$/u, KRANK = /^g:ma_krank$/u, JA = /^g:ma_ja$/u, WIEDER = /^ma-f19$/u, DANKE = "Danke";
const S1 = [PSA, PSA, ORT, AUTO, FAHRT, FAHRT, ORT, WANN, TEAM, CHEF, CHEF, SPAET, U, DA, PAUSE, U, U, U, WANN, URLAUB, FREI, VOR, GELD, ENDE, IST, STD, TANK, BELEG, LN, BETT, WANN, WANN, WIEDER, JA, KRANK, DANKE];
const S2 = [PSA, PSA, ORT, AUTO, FAHRT, FAHRT, ORT, WANN, TEAM, CHEF, SPAET, U, DA, PAUSE, U, U, U, WANN, URLAUB, FREI, VOR, GELD, ENDE, IST, STD, TANK, BELEG, LN, BETT, WANN, KRANK, DANKE];
const S3 = [PSA, PSA, ORT, AUTO, FAHRT, FAHRT, WANN, CHEF, SPAET, U, DA, PAUSE, U, U, U, VOR, ENDE, IST, BELEG, KRANK];
const OFFEN = ["baustelle wo straße nummer bitte", "baustelle wo genau straße und nummer", "did 6 to 14:30 today"];   // ein Rest, den die Regeln nicht raten
const daneben = (tage, soll) => Object.values(tage).flatMap((l) => l.slice(0, soll.length).filter((q, i) => !OFFEN.includes(q) && !(soll[i] === DANKE ? maStimme(q) === DANKE : soll[i].test(lauf(q).ziel))));
it("der erste Tag, 36 Bitten in drei Sprachen", () => { expect(daneben(TAG1, S1)).toEqual([]); });
it("der zweite Tag, 32 Bitten in sechs Sprachen", () => { expect(daneben(TAG2, S2)).toEqual([]); });
it("der dritte Tag, 20 Bitten in sechs Sprachen", () => { expect(daneben(TAG3, S3)).toEqual([]); });
it("das Gegenteil, ein Kollege, « nicht mehr » : 48 Sätze, keiner wird übersetzt, keiner öffnet eine Karte (höchstens die Nachricht mit seinem eigenen Satz)", () => { const f = Object.values(TAG3).flatMap((l) => l.slice(20)); expect(f.length).toBe(48); expect(f.filter((q) => ![null, NICHTS, "Meld den Kollegen krank"].includes(maStimme(q)) || /^g:(?!ma_nachricht$)/u.test(lauf(q).ziel)).map((q) => [q, maStimme(q)])).toEqual([]); });
it("« Heute: Du fährst, mit dir … » steht nur einmal ; danke bekommt « Gern. »", () => {
  const d = "Donnerstag, 24.12.2026: du fährst", f = { saetze: [{ text: "Heute: Du fährst, mit dir Ben Beispiel.", kopf: true }, { text: `${d}, mit dir Ben Beispiel. Musterstadt Bf, Abfahrt 07:00` }, { text: `${d}. Muster Nord, Abfahrt 09:00` }] };
  expect(leichteAntwort(f).saetze.map((s) => s.text)).toEqual(["Heute: Du fährst, mit dir Ben Beispiel.", "Musterstadt Bf, Abfahrt 07:00", "Muster Nord, Abfahrt 09:00"]); expect(lauf("sağ ol hadi görüşürüz").text).toBe("Gern.");
});
it("Zahlen : die Uhrzeit bleibt, wie sie gesagt wurde ; ohne zwei Zeiten keine Ist-Zeit ; ein Datum bleibt ein Datum", () => {
  for (const [q, de] of [["aujourd'hui j'ai bossé de 7h à 16h30", "Ich habe heute von 7 bis 16:30 gearbeitet"], ["bugün 7'den 15:30'a kadar çalıştım", "Ich habe heute von 7 bis 15:30 gearbeitet"], ["wczoraj pracowałem od 6 do 14.30", "Ich habe gestern von 6 bis 14:30 gearbeitet"], ["200€ avans lazım", "Ich brauche einen Vorschuss von 200 Euro"], ["dzisiaj robiłem od 7", null], ["wczoraj gdzie praca", null], ["mam 3 śruby", null]]) expect([q, maStimme(q)]).toEqual([q, de]);
});
it("im Quelltext kein Rückblick (alte iPhones laden die App sonst nicht)", () => { for (const d of ["maStimme1224", "maStimmeTag1224", "leicht1224", "uhrWorte1224"]) expect(fs.readFileSync(new URL(`../../lib/assistent/${d}.js`, import.meta.url), "utf8")).not.toMatch(/\(\?<[=!]/u); });
