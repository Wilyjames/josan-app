// 24.12.2026 — essayé dans la vraie app : 16 ordres du catalogue sur 32 répondaient à côté. Chaque ordre qui ouvre un écran, mot pour mot et dit de trois autres façons, est reconnu avant toute question ;
// l'écran s'ouvre sans « Ja » et par son nom. Une vraie question reste une question.
import { it, expect, beforeEach, afterAll } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { katalogOrdre, katalogSchirm, schirmAuf, schirmRichtig, SCHIRM_NAME } from "../../lib/assistent/katalogOrdre1224.js"; import { alsBefehl } from "../../lib/assistent/hoeflich1224.js";
import { KATALOG_AUFTRAG_1219 as REGEL } from "../../lib/assistent/auftragKatalog1219.js"; import { SMART_KATALOG } from "../../lib/smart/katalog.js"; import { auftragAusSatz } from "../../lib/assistent/auftragAusSatz.js"; import { vollBefehl } from "../../lib/assistent/wissen/vollHandeln.js";
import { nurFrage } from "../../lib/assistent/wissen/planbar1224.js"; import { bueroBefehl } from "../../modules/assistent/handelnBuero.js"; import { ansichtenVon } from "../../lib/roles.js";
const AN = { "josan:zwilling_eins_1223": "an", "josan:auftraege_katalog_1219": "an", "josan:voll_handeln_1213": "an" };
beforeEach(() => schalterLeserSetzen(() => AN)); afterAll(() => schalterLeserSetzen(null));
/** Pour chaque ordre, trois autres façons de le dire (sans « Kannst du … ? », jugé à part). */
const ANDERS = {
  "plan-a3": ["Leg eine Nachtschicht auf dieselbe Zeile", "Bitte die Nachtschicht auf dieselbe Zeile legen", "Lege die Nachtschicht in dieselbe Zeile"],
  "pers-a2": ["Bereite die Aufnahme eines neuen Mitarbeiters oder einer neuen Person vor", "Bitte die Aufnahme einer neuen Person vorbereiten", "Aufnahme einer neuen Person vorbereiten"],
  "ln-a2": ["Ordne den Scan der Baustelle zu", "Scan einer Baustelle zuordnen", "Bitte ordne diesen Scan seiner Baustelle zu"], "ln-a6": ["Erstell das Nachweis-Paket für den Auftrag", "Nachweis-Paket für einen Auftrag erstellen", "Bitte das Nachweis-Paket für den Auftrag erstellen"],
  "lohn-a3": ["Simulier den Abschluss ohne offene Punkte", "Den Abschluss ohne die offenen Punkte simulieren", "Bitte simuliere den Abschluss ohne offene Punkte"], "lohn-a4": ["Nachweise des Monats vorbereiten", "Bereite bitte die Nachweise für den Monat vor", "Bitte die Nachweise vom Monat vorbereiten"],
  "lohn-a5": ["Trage die fehlenden Stundensätze ein", "Fehlende Stundensätze eintragen", "Bitte die fehlenden Stundensätze eintragen"], "lohn-a6": ["Abschluss des Monats vorbereiten", "Bereite den Abschluss vom Monat vor", "Bitte den Abschluss des Monats vorbereiten"],
  "fz-a4": ["Fahrten der Woche vorbereiten", "Bereite die Fahrten für die Woche vor", "Bitte die Fahrten der Woche vorbereiten"], "fz-a5": ["Meldung eines Ereignisses an die Versicherung vorbereiten", "Bereite die Meldung an die Versicherung vor", "Bitte die Meldung des Ereignisses an die Versicherung vorbereiten"],
  "fuel-a2": ["Beleg seiner Fahrt zuordnen", "Ordne den Beleg der Fahrt zu", "Bitte einen Beleg seiner Fahrt zuordnen"], "fuel-a3": ["Schlage eine Einbehaltung vor", "Einbehaltung vorschlagen", "Bitte eine Einbehaltung vorschlagen"],
  "unt-a3": ["Fahrt gegen Unterkunft für einen Auftrag vergleichen", "Vergleich Fahrt gegen Unterkunft für den Auftrag", "Bitte Fahrt und Unterkunft für einen Auftrag vergleichen"], "unt-a4": ["Prüf die Fälle, die nicht beurteilbar sind", "Nicht beurteilbare Fälle prüfen", "Bitte die nicht beurteilbaren Fälle prüfen"],
  "fg-a4": ["Prüf die Fahrten nach einem Ersatz", "Fahrten nach dem Ersatz prüfen", "Bitte die Fahrten nach einem Ersatz prüfen"], "wi-a2": ["Offene Kosten zuordnen", "Ordne bitte die offenen Kosten zu", "Bitte die offenen Kosten zuordnen"],
  "wi-a3": ["Simulier einen Auftrag mit Unterkunft statt Fahrt", "Auftrag mit Unterkunft statt Fahrt simulieren", "Bitte einen Auftrag mit Unterkunft statt Fahrt simulieren"], "wi-a4": ["Monatsbericht für die Geschäftsführung vorbereiten", "Bereite den Monatsbericht vor", "Bitte den Monatsbericht für die Geschäftsführung vorbereiten"],
  "wi-a5": ["Speicher diese Variante", "Diese Variante speichern", "Bitte speichere diese Variante"], "qm-a3": ["Starte eine Audit-Probe für den Auftrag", "Audit-Probe für einen Auftrag starten", "Bitte die Audit-Probe für den Auftrag starten"], "qm-a4": ["Nachweis-Paket vorbereiten", "Bereite ein Nachweis-Paket vor", "Bitte das Nachweis-Paket vorbereiten"],
  "qm-a5": ["Schreibe eine Lektion für die Baustelle", "Lektion für eine Baustelle schreiben", "Bitte eine Lektion für die Baustelle schreiben"], "qm-a6": ["Meldung an den Auftraggeber vorbereiten", "Bereite eine Meldung an den Auftraggeber vor", "Bitte die Meldung an den Auftraggeber vorbereiten"],
  "kom-a2": ["Nachricht mit dem Plan vorbereiten", "Bereite eine Nachricht mit dem Plan vor", "Bitte die Nachricht mit dem Plan vorbereiten"], "kom-a3": ["Übersetze das für eine Person", "Das für eine Person übersetzen", "Bitte übersetz das für eine Person"],
  "dok-a1": ["Lege einen Scan zu seiner Baustelle ab", "Scan zu seiner Baustelle ablegen", "Bitte den Scan zur Baustelle ablegen"], "dok-a2": ["Erstelle die Dokumentation einer Abteilung für den Monat", "Dokumentation einer Abteilung für einen Monat erstellen", "Bitte die Dokumentation der Abteilung für einen Monat erstellen"],
  "sys-a2": ["Setze ein Recht für eine Rolle", "Recht für eine Rolle setzen", "Bitte ein Recht für die Rolle setzen"], "sys-a3": ["Spiele eine Sicherung ein", "Sicherung einspielen", "Bitte eine Sicherung einspielen"], "sys-a4": ["Unbekannte Namen eines Imports bereinigen", "Bereinige unbekannte Namen vom Import", "Bitte die unbekannten Namen des Imports bereinigen"],
};
const alle = SMART_KATALOG.filter((e) => e.art === "auftrag" && REGEL[e.id] && REGEL[e.id].oeffnen);
const befehlFuer = (s, kontext) => { const k = katalogOrdre(alsBefehl(s) || s); return k && { k, b: bueroBefehl(k.satz, { welt: {}, kontext }) || vollBefehl(auftragAusSatz(k.satz, { tueren: { gehZu: () => {} } })) }; };

it("chaque ordre du catalogue est reconnu mot pour mot, poli, et dans trois autres tournures", () => {
  const faux = []; for (const e of SMART_KATALOG.filter((x) => x.art === "auftrag" && x.ansicht && x.id !== "dok-a3")) for (const s of [e.satz, `Bitte ${e.satz[0].toLowerCase()}${e.satz.slice(1)}`, ...(ANDERS[e.id] || [])]) { const k = katalogOrdre(s); if (!k || k.id !== e.id || nurFrage(s)) faux.push([e.id, s, k && k.id]); }
  expect(faux).toEqual([]);
});
it("celui qui n'a pas encore de geste ouvre SON écran, nommé, sans « Ja » ; pas pour un profil qui ne l'a pas", () => {
  const kontext = { drole: "master", person: { name: "Eva Test" } }; const ohne = [];
  for (const e of alle) { const { k, b } = befehlFuer(e.satz, kontext); if (b.buero || b.auftrag.schritte[0].porte !== "gehZu") continue; const a = schirmAuf(b, { kontext, kat: k }); if (!a || !a.ziel || a.ziel.view !== REGEL[e.id].oeffnen || !a.f.saetze[0].text.includes(SCHIRM_NAME[a.ziel.view])) ohne.push([e.id, a && a.f.saetze[0].text]); }
  expect(ohne).toEqual([]); for (const e of alle) if (ansichtenVon("master").includes(e.ansicht)) expect(SCHIRM_NAME[REGEL[e.id].oeffnen]).toBeTruthy();
  const k = katalogOrdre("Spiel eine Sicherung ein."); const z = schirmAuf(katalogSchirm(k), { kontext: { drole: "fuhrpark" }, kat: k }); expect(z.ziel).toBe(null); expect(z.f.saetze[0].text).toContain("gehört nicht zu deinem Profil");
});
it("une vraie question, une autre phrase, la clé éteinte : jamais un ordre du catalogue", () => {
  for (const s of ["Welche Stundensätze fehlen?", "Wer hat offene Kosten zugeordnet?", "Sind die Fahrten der Woche vorbereitet?", "Wie bereite ich den Abschluss des Monats vor?", "Was passiert ohne die offenen Punkte beim Abschluss?", "Hallo Wily", "Bitte die Einbehaltung nicht vorschlagen", "Plane Max Muster morgen in Hanau ein", "Zeig mir die Fahrten"]) expect([s, katalogOrdre(s)]).toEqual([s, null]);
  schalterLeserSetzen(() => ({})); expect(katalogOrdre("Trag die fehlenden Stundensätze ein.")).toBe(null); expect(schirmAuf({ auftrag: { id: "oeffnen", schritte: [{ porte: "gehZu", args: { view: "plan" } }] } })).toBe(null);
});
it("la carte ne montre plus les mots de la machine", () => { const b = vollBefehl(auftragAusSatz("Schick Max Muster eine Nachricht: Bitte melden", { tueren: { sende: () => {}, gehZu: () => {} } })); expect(JSON.stringify([b.entwurf, b.pruefungen])).not.toMatch(/Aktion im Katalog|Stufe \d/); });
it("un ordre que rien ne prépare ouvre son écran au lieu de répondre à côté", () => { const k = katalogOrdre("Bereite die Leistungsnachweise einer Woche für einen Kunden vor."); expect(k.regel).toBe(null); const a = schirmAuf(katalogSchirm(k), { kontext: { drole: "lnb" }, kat: k }); expect(a.ziel).toEqual({ view: "ln" }); expect(a.f.saetze[0].text).toBe("Ich öffne „Leistungsnachweise“."); expect(katalogSchirm(null)).toBe(null); });
it("garde : quels ordres du catalogue n'ouvrent encore qu'un écran (chacun nommé ; un nouvel ordre sans geste fait rougir)", () => {
  const kontext = { drole: "master", person: { name: "Eva Test" } }; const nurSchirm = SMART_KATALOG.filter((e) => e.art === "auftrag" && e.ansicht && e.id !== "dok-a3" && e.ansicht !== "ma").map((e) => { const x = befehlFuer(e.satz, kontext); const b = x && x.b; return !b || (!b.buero && !b.gruppe && b.auftrag && b.auftrag.schritte[0].porte === "gehZu") ? e.id : null; }).filter(Boolean);
  expect(nurSchirm).toEqual([]);
});
it("« Öffne … » : l'écran par son nom du menu, tout de suite ; un mot de plus n'est plus seulement un écran", () => {
  const kontext = { drole: "master" }; const wohin = (s) => { const k = katalogOrdre(s), a = k && schirmAuf(katalogSchirm(k), { kontext, kat: k }); return a && a.ziel && a.ziel.view; };
  for (const [v, n] of Object.entries(SCHIRM_NAME)) if (ansichtenVon("master").includes(v)) expect([n, wohin(`Öffne ${n}`)]).toEqual([n, v]);
  expect([["Öffne den Lohn-Monat", "lohnmonat"], ["Geh zum Wochenplan", "plan"], ["Mach bitte den Plan auf.", "plan"], ["Bring mich zu den Aufgaben", "todos"], ["Öffne die Fahrzeuge", "fzliste"]].filter(([s, v]) => wohin(s) !== v)).toEqual([]);
  for (const s of ["Öffne den November wieder", "Mach den Plan fertig", "Öffne den Leistungsnachweis von Hanau", "Geh"]) expect([s, katalogOrdre(s)]).toEqual([s, null]); const k = katalogOrdre("Öffne den Lohn-Monat"); expect(schirmAuf(katalogSchirm(k), { kontext, kat: k }).f.saetze).toHaveLength(1); expect(schirmAuf(katalogSchirm(k), { kontext: { drole: "fuhrpark" }, kat: k }).ziel).toBe(null);
});
it("A5 24.12. : « Zeig mir den Lohn-Monat November » öffnet den Lohn-Monat ; eine Person dahinter ist kein Bildschirm", () => {
  expect(katalogOrdre("Zeig mir den Lohn-Monat November")).toMatchObject({ ansicht: "lohnmonat", schirm: true }); expect(katalogOrdre("Zeig mir die Lohnabzüge")).toMatchObject({ ansicht: "lohnauto", schirm: true }); expect(katalogOrdre("Öffne die Stundensätze")).toMatchObject({ ansicht: "loehne" });
  expect((katalogOrdre("Zeig mir die Lohnabrechnung von Max Muster") || {}).schirm).toBeUndefined(); expect((katalogOrdre("Zeig mir den Lohn von November") || {}).schirm).toBeUndefined();
});
it("un bouton par son mot clair ou par celui d'avant (klareWorte1225.js) : son écran s'ouvre et la réponse dit le mot qu'on y lit ; un mot de plusieurs écrans, ou « Zeig mir » : comme hier", () => {
  const k = (s) => { const x = katalogOrdre(s); return x && [x.ansicht, x.knopf || null]; };
  for (const s of ["Öffne den Bettenbedarf", "öffne bettenbedarf bitte", "Geh zum Bettenbedarf"]) expect(k(s)).toEqual(["unterkunft", "Bettenbedarf"]);
  expect(k("Öffne die Vorgeschlagenen Fahrgemeinschaften")).toBe(null); expect(k("Öffne Vorgeschlagene Fahrgemeinschaften")).toEqual(["fahrgemeinschaft", "Vorgeschlagene Fahrgemeinschaften"]); expect(k("Öffne Konditionen")).toEqual(["lohnauto", "Lohnkonditionen"]); expect(k("Öffne die Lohnkonditionen")).toEqual(["lohnauto", "Lohnkonditionen"]);
  expect(k("Öffne das Postfach")).toEqual(["postfach", null]); expect(k("Öffne das Archiv")).toBe(null); expect(k("Öffne das Lohn-Postfach")).toEqual(["lohnauto", "Lohn-Postfach"]); expect(k("Zeig mir die Tankanfragen")).toBe(null); expect(k("Öffne den Wochenplan")).toEqual(["plan", null]);
  const kat = katalogOrdre("Öffne Konditionen"), a = schirmAuf(katalogSchirm(kat), { kontext: { drole: "chefin" }, kat }); expect(a.ziel.view).toBe("lohnauto"); expect(a.f.saetze.map((x) => x.text)).toEqual(["Ich öffne „Lohn (automatisch)“.", "Dort findest du „Lohnkonditionen“."]);
  const b = schirmAuf(katalogSchirm(kat), { kontext: { drole: "fuhrpark" }, kat }); expect(b.ziel).toBe(null); expect(b.f.saetze).toHaveLength(1);
});
it("l'écran nommé gagne sur l'écran deviné, dans la chaîne de la vraie app ; le même écran garde ce que la phrase dit de plus", () => {
  const auf = (s) => { const kat = katalogOrdre(s), b = schirmRichtig(kat, vollBefehl(auftragAusSatz(s, { tueren: { gehZu: () => {} } })) || katalogSchirm(kat)), a = schirmAuf(b, { kontext: { drole: "master" }, kat }); return a && a.ziel && a.ziel.view; }; const faux = [];
  for (const [v, n] of Object.entries(SCHIRM_NAME)) if (ansichtenVon("master").includes(v) && auf(`Öffne ${n}`) !== v) faux.push([n, auf(`Öffne ${n}`)]); expect(faux).toEqual([]);
  expect([auf("Öffne die Lohnkonditionen"), auf("Öffne Konditionen"), auf("Öffne den Bettenbedarf"), auf("Öffne die Checkliste")]).toEqual(["lohnauto", "lohnauto", "unterkunft", "postfach"]);
  const gleich = { auftrag: { id: "oeffnen", schritte: [{ args: { view: "lohnmonat", monat: "2026-11" } }] } }; expect(schirmRichtig({ schirm: true, ansicht: "lohnmonat" }, gleich)).toBe(gleich); const buero = { buero: true }; expect(schirmRichtig({ schirm: true, ansicht: "plan" }, buero)).toBe(buero); expect(schirmRichtig(null, gleich)).toBe(gleich);
});
