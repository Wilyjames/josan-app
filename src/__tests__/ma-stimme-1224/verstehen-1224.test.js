// MA-1 (24.12.2026) — die allgemeinen Regeln hinter maStimme1224.js : Stamm, Tippfehler, Dialekt, Zahlen, « nicht », ein Kollege, ein Teil des Satzes ; und « Meinst du … oder …? », wenn Wily nicht sicher ist.
import { it, expect, vi, beforeAll } from "vitest"; import fs from "node:fs";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { PROD } from "../josan-handeln-1223/browser/prod-karte.js";
import { maStimme } from "../../lib/assistent/maStimme1224.js"; import { NICHTS, SPRACHEN6, bestes, glosse, meinst, verstehen, wortliste } from "../../lib/assistent/maVerstehen1224.js"; import { BREIT } from "../../lib/assistent/woerterbuch1224.js"; import * as TAGE from "./_neueTage.js";
const K = {}; vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => K, schalterAn: (k) => K[k] === "an" }));
const { lauf, laden } = await import("./_lauf.js"); beforeAll(async () => { Object.assign(K, PROD, { "josan:zwilling_eins_1223": "an" }); schalterLeserSetzen(() => K); await laden(); });
for (const [n, l] of Object.entries(TAGE)) it(`${n} : ${l.length} Sätze finden ihre Bitte`, () => { expect(l.map(([q]) => [q, maStimme(q)])).toEqual(l); });
it("was Wily daraus macht, versteht die App auch", () => { const s = [...new Set(Object.values(TAGE).flat().map(([, x]) => x))]; expect(s.filter((x) => x !== "Danke").filter((x) => ["nichts", "?"].includes(lauf(x).ziel) || /kein_recht|kenne ich nicht/u.test(lauf(x).text))).toEqual([]); }, 60000);
it("« nicht » gilt nur dem Wort daneben", () => {
  const J = { "mir ist übel, ich pack das heute nicht": "Ich bin krank", "ich bin nicht mehr krank": NICHTS, "auto ist nicht kaputt": NICHTS, "flex kaputt, kann nicht arbeiten": "Das Gerät ist kaputt", "ich hab keinen helm": "Ich brauche einen neuen Helm", "ich brauche keinen neuen helm": NICHTS, "kein unfall, nur probealarm": NICHTS, "m-am lovit, nu pot lucra": "Es gab einen Unfall" };
  expect(Object.keys(J).map((q) => [q, maStimme(q)])).toEqual(Object.entries(J));
  expect(lauf("kein unfall, nur probe alarm gewesen").text).toBe("Gut. Dann melde ich nichts."); expect(lauf("Es gab einen Unfall").text).toMatch(/^Zuerst helfen/u); expect(lauf("Arbeitsunfall melden").ziel).toBe("g:ma_unfall");   /* Z0 : la touche « Unfall melden » sous le 112 ouvre la carte, elle ne tourne pas en rond */ expect(lauf("adam düştü kafası kanıyor").text).toMatch(/^Önce yardım et\..*112.*Zuerst helfen/su);
});
it("eine Frage über jemand anderen wird nie zu einer Frage über mich", () => { for (const q of ["wo arbeitet ali morgen", "gdzie jutro robi ali", "ist ali krank", "wann hat ali urlaub"]) { expect([q, verstehen(q)]).toEqual([q, null]); expect([q, meinst(q)]).toEqual([q, null]); } });
it("nicht sicher : Wily fragt mit zwei Knöpfen, und beide Sätze versteht die App", () => {
  const l = lauf("ich warten bahnhof, keine mensch kommen holen mich"); expect(l.text).toMatch(/^Meinst du „.+“ oder „.+“\?/u);
  const alle = new Set(Object.keys(BREIT.de).filter((k) => !k.startsWith("zeit_") && k !== "fuell").flatMap((k) => meinst(`ich ${BREIT.de[k].split("|")[0]}`) || [])); expect(alle.size).toBeGreaterThan(25);
  expect([...alle].filter((s) => ["nichts", "?"].includes(lauf(s).ziel) || /kein_recht|kenne ich nicht|^Meinst du/u.test(lauf(s).text))).toEqual([]);
});
it("Krankenschein : das Ende steht im Satz, der Anfang ist heute", () => {
  const l = [["Krankenschein gilt bis 30.12.", "bis 30.12."], ["krankschein foto hier bis 30 dezember", "bis 30.12."], ["bin bis 30.12. krankgeschrieben", "bis 30.12."], ["bin von montag bis mittwoch krank", "von Montag bis Mittwoch"], ["jestem chory do piątku", "bis Freitag"], ["hastayım cumaya kadar", "bis Freitag"], ["je suis malade jusqu'à vendredi", "bis Freitag"], ["sunt bolnav pana vineri", "bis Freitag"], ["i'm sick until friday", "bis Freitag"]];
  expect(l.map(([q]) => verstehen(q))).toEqual(l.map(([, b]) => `Ich bin krank ${b}`)); for (const [q, b] of [["noch krank, doktor sagt bis dreißig dezember", "30.12."], ["bin krank bis einschließlich zweiten januar", "2.1."], ["krank geschrieben bis 30ten dezember", "30.12."]]) expect(verstehen(q)).toBe(`Ich bin krank bis ${b}`); expect(verstehen("krank bis zum achtundzwanzigsten")).toMatch(/^Ich bin krank bis 28\.\d+\.$/u); expect(verstehen("krank bis zum dreißigsten")).toMatch(/^Ich bin krank bis 30\./u); expect(verstehen("krank bis 14 uhr")).toBe("Ich bin krank"); for (const q of ["wie lange gilt mein krankenschein", "wo gebe ich den krankenschein ab"]) expect(verstehen(q)).toBe(null);
});
it("eine Tabelle für Tastatur, Mikrofon und KI", () => {
  for (const l of SPRACHEN6) { expect(wortliste(l).length).toBeGreaterThan(300); expect(Object.keys(BREIT[l]).filter((k) => !Object.hasOwn(BREIT.de, k))).toEqual([]); }
  expect(glosse("yarın kaçta başlıyoruz")).toMatchObject({ sprache: "tr", zeit: ["morgen"] }); expect(bestes("")).toBe(null);
});
it("im Quelltext kein Rückblick (alte iPhones laden die App sonst nicht)", () => { for (const d of ["maVerstehen1224", "woerterbuch1224"]) expect(fs.readFileSync(new URL(`../../lib/assistent/${d}.js`, import.meta.url), "utf8")).not.toMatch(/\(\?<[=!]/u); });
it("Examen von Z0, Mitarbeiter : was gefragt war, nicht was daneben liegt", () => {
  const l = [["feiertag morgen arbeit gibt mehr geld ja", "Wie viel Nachtzuschlag bekomme ich?"], ["nächste woche plan bitte ganze woche", "Was arbeite ich nächste Woche?"], ["neue jacke wann kommt, ich warte schon lang", "Wurde mein Antrag genehmigt?"], ["arzt g25 muss ich wieder? wann", "Läuft ein Nachweis von mir ab?"], ["habe ich schlüssel von lager noch bei mir oder abgegeben", "Welches Material habe ich noch?"], ["pause wird abgezogen auch wenn ich keine mache oder wie", "Wird die Pause abgezogen?"]];
  expect(l.map(([q]) => [q, verstehen(q)])).toEqual(l);
  for (const [q, z] of [["Wie lange war ich dieses Jahr krank?", "ma-f42"], ["Bis wann muss ich die Krankmeldung vom Arzt abgeben?", "ma-f90"], ["Welche Arbeitskollegen sind am Montag mit mir auf der Baustelle?", "ma-f17"], ["Wird die Pause abgezogen?", "ma-f90"]]) expect([q, String(lauf(q).ziel)]).toEqual([q, expect.stringContaining(z)]);
});
it("« je connais » d'une vieille couche ne bloque plus ma lecture : arbeiten oder frei, plus stunden ; une phrase correcte ne bouge pas", () => {
  const wie = { kennt: () => true, befehl: () => false };
  expect(maStimme("morgen ich arbeit oder frei", wie)).toBe("Muss ich morgen arbeiten?"); expect(maStimme("wieviel plus stunden ich hab auf konto", wie)).toBe("Wie viele Überstunden habe ich?");
  for (const q of ["Habe ich morgen frei?", "Wie viele Überstunden habe ich?", "Wann fahren wir morgen los?"]) expect([q, maStimme(q, wie)]).toEqual([q, null]);
  expect(maStimme("morgen ich arbeit oder frei", { kennt: () => true, befehl: () => true })).toBe(null);
});
it("Z0 25.12 : ein Schein ist keine neue Krankmeldung, ein angekommenes Ding bin nicht ich, zwei Tage bleiben zwei", () => {
  const wie = { kennt: () => true, befehl: () => false };
  for (const q of ["hier ist das foto vom arzt", "voici la photo du médecin"]) expect([q, maStimme(q, wie)]).toEqual([q, "Hier ist mein Krankenschein"]);
  for (const q of ["mon Krankenschein est arrivé ?", "mon arrêt de travail est arrivé"]) expect([q, maStimme(q, wie)]).toEqual([q, "Ist mein Krankenschein angekommen?"]);
  for (const q of ["mes équipements sont arrivés", "die neuen schuhe sind angekommen", "j'ai quelques camions", "sag dem ben er soll das werkzeug mitbringen", "mein bus fährt nicht kann mich jemand aus dem team mitnehmen"]) expect([q, maStimme(q, { kennt: () => false })]).toEqual([q, null]);
  expect(maStimme("ich bin krank hier ist das attest", wie)).toBe("Ich bin krank"); expect(maStimme("je suis arrivé", wie)).toBe("Ich bin vor Ort");
  expect(maStimme("frei morgen und übermorgen", wie)).toBe("Habe ich morgen und übermorgen frei?"); expect(maStimme("urlaub acht februar bis neunzehn februar", wie)).toBe("Ich möchte Urlaub vom 8.2. bis 19.2."); expect(maStimme("mit wem arbeite ich dienstag", wie)).toBe("Wer ist am Dienstag mit mir im Team?");
  expect(meinst("mes équipements sont arrivés")).toBe(null);
});
