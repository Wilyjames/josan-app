// MA-2 (24.12.2026) — 980 phrases de sept profils, lues comme dans l'app (_lauf.js). Avant (zug24) : 154 des 350 premières ; un jeu écrit par quelqu'un d'autre après les corrections : 70 → 130 de 154, avant qu'on le regarde.
import { it, expect, vi, beforeAll, describe } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { A, B, C, D } from "./_saetze.js";
const K = {};
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => K, schalterAn: (k) => K[k] === "an" }));
const { lauf, laden, KARTE, welt } = await import("./_lauf.js");
const { siebenOrdre } = await import("../../modules/assistent/siebenOrdre1224.js");
const { siebenFrage, woerterKlar } = await import("../../lib/assistent/gesprochenSieben1224.js");
const { schriftlich } = await import("../../lib/assistent/gesprochen.js");
const { bueroBefehl, bueroLesen } = await import("../../modules/assistent/handelnBuero.js");
beforeAll(async () => { Object.assign(K, KARTE); schalterLeserSetzen(() => K); await laden(); });

const DROLE = { qualitaet: "qm", projektmanagement: "projektmanager" };
const EIGEN = { fuhrpark: /^fz-|^g:(fz_|fahrzeug|termin)/, material: /^mat-|^g:(mt_|ausgabe|rueckgabe)/, unterkunft: /^unt-|^unterkunft-buchen|^g:uk_/, fahrgemeinschaft: /^fg-|^fahrgem|^g:fg_|fg-a|besatzung/, kraftstoff: /^fuel-|^g:(kf_|tank|beleg)/, qualitaet: /^qm-|^g:(abweichung|massnahme)|qm-a/, projektmanagement: /^pro-|^nachtrag|^g:nachtrag|pro-a/ };
/** MA-3 24.12 : plus rien ne reste. Trois « wer schuldet einen Beleg » nomment la personne (fuel-f2, la même liste) ; « kriegen wir den Auftrag gestemmt » sans nom d'Auftrag dit si des Leute sont frei (plan-f29, index.js) ; les trois autres sont réparées. */
const AUCH = { "probeaudit starten": "unterwegs", "auditprobe starten": "unterwegs", "üb das audit mit mir": "unterwegs",   // K7 25.12 : Wily fragt gleich nach der Baustelle
  "max nimmt donnerstag anna und ben mit": "g:fg_dazu", "sag der besatzung bescheid wann abfahrt is": "g:fg_abfahrt", "sag der besatzung vom sprinter bescheid wann abfart ist": "g:fg_abfahrt", "prüf ma nen anderen fahrer statt anna": "g:fg_fahrer", "wir brauchen wen anders der fährt, Max kann morgen net ans steuer. find mal jemand": "g:fg_fahrer",   // A4 25.12
  "der beleg vom Ben gehört zur fahrt nach Bahnhof Muster, ordne den da zu": "g:tankbeleg-setzen",   // S5 25.12 : dieselbe Zuordnung « Tankbeleg zuordnen », mit der genannten Baustelle
  "der vito is wieder heile": "g:fz_behoben", ...Object.fromEntries(["wir brauchen neues absperrband", "kauf neue warnbaken", "absperrband nachbestellen", "bestell absperrband nach", "neue warnbaken ordern bitte", "bestell ma absperband nach, is fast alle", "eine warnbake wurde geklaut"].map((s) => [s, "unterwegs"])),   // Z1 25.12 : Wily fragt sofort nach der Menge oder dem Ort, statt erst die leere Karte zu öffnen
  "caddy an anna musterfrau ab montag": "g:fz_ab", "anna braucht ab morgen den caddy": "g:fz_ab", "Ben kriegt ab montag den Combo": "g:fz_ab", "gib dem Max Muster ab montag den Vito, der hat ja sonst nix zum fahren": "g:fz_ab",   // 25.12. (Zug 52) : « ab Montag » ohne Ende hat eine eigene Karte, die Zuteilung bleibt offen (fehlt1225.js)
  "wer schuldet mir noch nen beleg": "fuel-f2", "wer hat seinen tankbon noch nicht abgegeben": "wissen:kraftstoff_belege", "von wem krieg ich noch quittungen": "fuel-f2", "die Probe GmbH will was im märz, kriegen wir den auftrag überhaupt gestemmt": "plan-f29",
  // A5 25.12 : S1 hat am 24.12. für diese Sätze eine genauere Antwort gebaut (themen1224.js), jede hier von Hand verglichen.
  "was muss ich freigeben": "sm-f17", "wer is noch ohne auto": "fg-f2", "wann ist das muster-projekt fertig": "pro-f20",   // S1 25.12 : die Tankanfragen und der Zwilling in einer Antwort
  "steht noch irgendwo ein bus rum": "fz-f22", "welche fahrer haben noch kein auto": "fg-f2", "wer hat gestern getankt": "fuel-f20", "bester kunde nach aufträgen": "wi-f13", "größter kunde": "wi-f13", "sind wir über den stunden": "plan-f40", "was läuft demnächst aus an projekten": "pro-f21",
  "braucht ben ne unterkunft": "unt-f3", "haben wir noch betten": "unt-f21", "is hotel billiger als sprit": "unt-f24", "entfernung haus beispiel gleis beispiel": "fg-f22", "wie weit is es vom haus muster zur baustelle": "fg-f22", "wie weit ises von Haus Beispiel zum Bahnhof Muster": "fg-f22", "wie weit isses vom Haus Muster bis zum Bahnhof Muster": "fg-f22",
  "was kost die nacht im haus muster": "unt-f20", "was kostet die nacht im haus beispiel": "unt-f20", "was kostet uns das haus muster": "unt-f20", "was zahlen wir im monat für haus muster": "unt-f20", "wer wohnt alles im Haus Muster": "unt-f20", "wieviel plätze sind noch im haus muster": "unt-f20" };
/** A4 (24.12.2026, 323363df47a) : diese sieben beantwortet kraftFragen1224.js aus der Quelle des Schirms, mit Betrag ; ihr eigener Test ist kraftstoff-fragen-1224. Nur sie. */
const A4_KRAFT = new Set(["was haben wir diese woche vertankt", "wer verbraucht am meisten sprit", "was ham wir für diesel ausgegeben", "wer verbraucht den meisten sprit", "wie viel ham wir letzten monat für sprit ausgegeben", "Diesel wird ja immer teurer, was kostet uns das dieses Jahr bisher", "hat da einer zweimal am selben tag getankt oder sonst was verdächtiges"]);
describe("chaque phrase trouve sa question ou son geste ; « x » reste à l'autre bureau", () => {
  for (const [n, J] of Object.entries({ A, B, C, D })) for (const p of Object.keys(J)) it(`${n} · ${p} · ${J[p].length}`, () => {
    const falsch = J[p].filter(([s, soll]) => { const z = lauf(s, DROLE[p] || p).ziel.map((x) => (x === "g:fz_ab" ? "g:fahrzeug" : x));   /* Zug 53 : « ab Montag » hat seine eigene Karte, dieselbe Zuteilung */ return soll[0] === "x" ? z.some((x) => EIGEN[p].test(x)) : !z.some((x) => soll.includes(x) || x === AUCH[s] || (x === "unterwegs" && A4_KRAFT.has(s))); }).map(([s]) => s);
    expect(falsch).toEqual([]);
  });
});
it("cinquante phrases par profil, questions et ordres", () => { for (const p of Object.keys(A)) expect([p, A[p].length]).toEqual([p, 50]); });
const W = () => ({ welt: welt(), jetzt: new Date("2026-12-16T09:00:00Z") });
const O = (drole, s) => siebenOrdre(s, { ...W(), kontext: { drole, person: { name: "Muster Büro" } } });
it("l'ordre court garde le nom, la quantité et le jour dits, et n'en ajoute pas", () => {
  expect([O("fuhrpark", "caddy an anna musterfrau ab montag"), O("fuhrpark", "gib max den caddy"), O("material", "schick 3 rollen absperrband zum gleis beispiel"), O("unterkunft", "hotel für max 21.12. bis 22.12."), O("kraftstoff", "ben ablehnen zu teuer"), O("qm", "mach ne abweichung absperrung fehlt am gleis beispiel")]).toEqual([
    "Weise Anna Musterfrau das Fahrzeug MU-ST 2 zu, ab Montag", "Weise Max Muster das Fahrzeug MU-ST 2 zu", "Gib 3 Absperrband aus für Gleis Beispiel", "Buche eine Unterkunft für Max Muster von 21.12. bis 22.12.", "Lehn die Tankanfrage von Beispiel Ben ab, zu teuer", "Erfasse eine Abweichung zu Gleis Beispiel: Absperrung fehlt"]);
});
it("la carte du geste est remplie, et ce qui manque se demande", async () => {
  const karte = async (drole, s) => { const o = { ...W(), kontext: { drole, person: { name: "Muster Büro" } } }; return bueroLesen(bueroBefehl(O(drole, s), o), o); }, halt = (b) => ((b.pruefungen || []).find((p) => p.art === "halt") || {}).text;
  expect((await karte("qm", "neue abweichung: helm fehlt, bahnhof muster")).entwurf.zeilen).toEqual([["Baustelle", "Bahnhof Muster"], ["Abweichung", "Helm fehlt"]]);
  expect(halt(await karte("fuhrpark", "gib max den caddy"))).toBeUndefined();   // S5 25.12 : ohne Tag gilt « ab heute »
  expect(halt(await karte("material", "absperrband an ben rausgeben"))).toContain("Menge");
});
it("vers un geste qui écrit : le lieu et les personnes dits restent, jamais un autre lieu à leur place", () => {   // A5 24.12 : « anna fährt morgen bei max mit » : les noms entiers, puis le geste « Mitfahrer eintragen », dans l'auto de Max
  expect([O("projektmanager", "leg gleis beispiel als baustele an"), O("projektmanager", "nachtrag für muster-projekt 10 stunden mehr"), O("projektmanager", "gleis beispiel is fertig, mach die baustelle zu"), O("fahrgemeinschaft", "anna fährt morgen bei max mit"), O("fahrgemeinschaft", "Ben is krank, such mir nen ersatzfahrer"), O("unterkunft", "such ne unterkunft für anna am bahnhof muster")]).toEqual([
    "Lege die Baustelle Gleis Beispiel aus dem Auftrag an", "Lege einen Nachtrag an für Muster-Projekt: 10 stunden mehr", "Schließ die Baustelle Gleis Beispiel ab", "Anna Musterfrau fährt morgen bei Max Muster mit", "Prüfe die Fahrten von Beispiel Ben nach einem Ersatz", "Buche eine Unterkunft für Anna Musterfrau in Bahnhof Muster"]);
});
it("une question n'est jamais un ordre ; un ordre déjà écrit reste mot pour mot", () => {
  for (const [d, s] of [["fuhrpark", "wer hat den caddy"], ["fuhrpark", "ist der caddy kaputt?"], ["material", "wer hat 2 warnbaken"], ["kraftstoff", "warum wurde max abgelehnt"], ["unterkunft", "wann zieht max aus"], ["fahrgemeinschaft", "fährt max mit anna"], ["qm", "welche abweichung ist neu"], ["fuhrpark", "Schick Max Muster eine Nachricht: Der Sprinter ist kaputt"], ["fuhrpark", "Weise Max Muster das Fahrzeug MU-ST 2 zu, ab Montag"]]) expect([s, O(d, s)]).toEqual([s, null]);
});
it("les autres profils ne changent pas ; un nom de la maison n'est jamais corrigé", () => {
  const w = { personen: ["Max Muster", "Nich Fahrzeuk"], baustellen: ["Gleis Beispiel"] };
  for (const d of ["chefin", "master", "einsatzleiter", "lohn", "verwaltung", "teamleiter", "lnb", "statistiker", null]) for (const s of ["tüv caddy", "freie plätze", "was wird knapp"]) { expect(siebenFrage(s, w, d)).toBe(s); expect(schriftlich(s, w, d)).not.toMatch(s === "freie plätze" ? /^⇢(?:fz-f3|unt-f2)/ : /^⇢(?:fz-f3|fg-f5|unt-f2)/);   /* « freie plätze » : seit S1 (24.12.) die Plätze im Auto, für jeden */ }
  expect(O("chefin", "gib max den caddy")).toBe(null); expect(woerterKlar("is nich fahrzeuk da", w.personen)).toBe("ist nich fahrzeuk da");
  for (const s of ["wer hat morgen urlaub", "wie hoch ist mein lohn", "hat ben einen vorschuss bekommen"]) expect(siebenFrage(s, w, "material")).not.toMatch(/^⇢/);
});
it("clé éteinte : aucun ordre court", () => { delete K["josan:zwilling_eins_1223"]; expect(lauf("gib max den caddy", "fuhrpark").ziel).not.toContain("g:fahrzeug"); K["josan:zwilling_eins_1223"] = "an"; });
it("MA-3 24.12 : les mots dictés à la Besatzung partent ; « verloren gegangen, bitte vermerken » ; le Caddy et ses Meldungen", async () => {
  expect(O("fahrgemeinschaft", "schreib den mitfahrern dass es morgen um fünf losgeht")).toBe("Informiere die Besatzung morgen: Bitte beachten, dass es morgen um fünf losgeht");
  expect(O("fahrgemeinschaft", "sag den mitfahrern von max bescheid dass wir morgen um 5 fahren.")).toBe("Informiere die Besatzung von Max Muster morgen: Bitte beachten, dass wir morgen um 5 fahren");
  expect(O("material", "GSM-R 7 verloren gegangen, bitte vermerken")).toBe("GSM-R 7 ist weg"); expect(O("material", "ein helm ist kaputt gegangen")).toBe("Ein Helm ist kaputt");
  expect([lauf("is am caddy noch was kaputt gemeldet", "fuhrpark").ziel, lauf("is der caddy kaputt", "fuhrpark").ziel]).toEqual([["fz-f7"], ["fz-f8"]]);
});
