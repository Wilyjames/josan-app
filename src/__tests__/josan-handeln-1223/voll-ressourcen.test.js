// JOSAN HANDELN 15 (A4, 24.12.2026, N3) — Fuhrpark, Kraftstoff, Material : chaque ordre va jusqu'au bout après le « Ja », se vérifie dans la donnée et se reprend. Vraies portes, monde inventé.
import { it, expect, vi, beforeEach } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = {};
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session: null } }) } } }));
schalterLeserSetzen(() => KARTE);
const { MEM, setDemo } = await import("../../lib/storage.js");
const { bueroBefehl, bueroLesen, mitBueroTueren } = await import("../../modules/assistent/handelnBuero.js");
const { auftragAusfuehren, rueckgaengigAusfuehren } = await import("../../lib/assistent/auftragLauf.js");
const { artikelStand } = await import("../../modules/material/logic.js");

const JETZT = new Date(); const T = (n) => new Date(JETZT.getTime() + n * 864e5).toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });   /* le jour de Berlin, comme l app : en UTC, ce banc tombait chaque nuit entre 0 h et 1 h */ const TS = (n) => new Date(JETZT.getTime() + n * 864e5).toISOString();
const MA = [{ id: "m1", name: "Max Muster" }, { id: "m2", name: "Erika Beispiel" }, { id: "m3", name: "Stefan Probe" }];
const sieben = (f) => Array.from({ length: 7 }, (_, d) => f(d)); const mo = (() => { let n = 0; while (new Date(`${T(n)}T12:00:00Z`).getUTCDay() !== 1) n -= 1; return T(n); })();
const WELT = { wissen: {}, file: {}, data: { stammdaten: { mitarbeiter: MA, kunden: [] }, weeks: [{ tag: "KWx", monday: mo, blocks: [{ titles: sieben(() => "Hanau"), days: sieben(() => ({ uhrzeit: "06:00-14:00" })), pers: [{ perDay: sieben(() => ({ gemeldet: "Max Muster", maId: "m1", funktion: "SI", status: "bestaetigt" })) }] }] }] } };
const K = (drole) => ({ drole, person: { name: "Mia Master" } }); const M = K("master");
const FUHR = (mehr = {}) => { MEM["state:fuhrpark"] = { fahrzeuge: [{ id: "f1", kennzeichen: "XX-UE 101", name: "Bus 6", typ: "bus", status: "verfuegbar", mitarbeiterId: "m1", tuevBis: T(400) }, { id: "f2", kennzeichen: "XX-UE 103", name: "Kleinwagen 8", typ: "auto", status: "verfuegbar", mitarbeiterId: null, tuevBis: T(400) }, { id: "f3", kennzeichen: "XX-UE 104", name: "Bus 5", typ: "bus", status: "werkstatt", mitarbeiterId: null, tuevBis: T(400) }],
  zuordnungen: [{ id: "z1", fahrzeugId: "f1", mitarbeiterId: "m1", mitarbeiterName: "Max Muster", von: TS(-30), bis: null }, { id: "z2", fahrzeugId: "f2", mitarbeiterId: "m2", mitarbeiterName: "Erika Beispiel", von: TS(-3), bis: `${T(3)}T00:00:00.000Z` }],
  ereignisse: [{ id: "e1", typ: "panne", fahrzeugId: "f3", datum: T(0), beschreibung: "Kupplung", kosten: null, panneStatus: "gemeldet" }], protokolle: [], fuehrerscheine: Object.fromEntries(["m1", "m2", "m3"].map((m) => [m, { nummer: "X", klassen: ["B"], gueltigBis: T(900), kontrolliertAm: T(-1) }])), ...mehr }; };
const fuhr = () => MEM["state:fuhrpark"]; const auto = (id) => fuhr().fahrzeuge.find((f) => f.id === id);
const TANK = (l) => { MEM["state:fuelreq"] = { anfragen: l || [{ id: "a1", status: "eingereicht", maId: "m1", name: "Max Muster", createdAt: TS(-1), betragVorschlag: 25, besonderheit: true, besonderheitGrund: "Material geholt" }], transaktionen: [], belege: [], bewegungen: [], konten: {} }; };
const tank = (id = "a1") => MEM["state:fuelreq"].anfragen.find((a) => a.id === id);
const MAT = (mehr = {}) => { MEM["state:material"] = { inventar: [{ id: "i1", name: "Warnleuchte", bestand: 10, einheit: "Stück" }, { id: "i2", name: "Schutzhelm", bestand: 5, einheit: "Stück" }], bewegungen: [{ id: "b1", typ: "ausgabe", artikelId: "i1", menge: 4, baustelle: "Hanau", empfaenger: "Erika Beispiel", empfaengerId: "m2", ts: TS(-2) }], rueckgaben: [], audit: [], ...mehr }; };
const mat = () => MEM["state:material"]; const stand = (id = "i1") => { const s = artikelStand(mat().inventar.find((a) => a.id === id), mat().bewegungen); return [s.gesamt ?? mat().inventar.find((a) => a.id === id).bestand, s.imLager, s.defekt]; };

const karte = (satz, { k = M, lesen = {}, welt = WELT } = {}) => { const b = bueroBefehl(satz, { welt, kontext: k, jetzt: JETZT }); return b && b.buero ? bueroLesen(b, { welt, kontext: k, jetzt: JETZT, lesen: { rsPause: 0, ...lesen } }) : Promise.resolve(b); };
const Tu = () => mitBueroTueren({ sende: async () => ({}), gehZu: () => {} });
const ja = (b, k = M) => auftragAusfuehren(b.auftrag, { akteur: { name: k.person.name, rolle: k.drole }, tueren: Tu(), speicher: null, frage: "x" });
const zurueck = (lauf) => rueckgaengigAusfuehren(lauf, { tueren: Tu(), akteur: { name: "Mia Master" } });
const grund = (b) => ((b.pruefungen || []).at(-1) || {}).text || ""; const bericht = (l) => JSON.stringify(l.bericht); const zeile = (b, k) => (b.entwurf.zeilen.find((z) => z[0] === k) || [])[1];
const gut = async (satz, o) => { const b = await karte(satz, o); expect(b.blockiert, `${satz}: ${grund(b)}`).toBe(false); const lauf = await ja(b, (o || {}).k); expect(lauf.ok, bericht(lauf)).toBe(true); return { b, lauf }; };
const weg = async (lauf) => { const r = await zurueck(lauf); expect(r.ok, JSON.stringify(r.bericht)).toBe(true); };
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(false); schalterLeserSetzen(() => KARTE); for (const k of Object.keys(KARTE)) delete KARTE[k]; KARTE["josan:zwilling_eins_1223"] = "an"; FUHR(); TANK(); MAT(); });

it("un véhicule se reprend et se rend : le conducteur permanent, puis une période bornée", async () => {
  const { b, lauf } = await gut("Nimm Max Muster das Auto weg"); expect(zeile(b, "Bisher bei")).toBe("Max Muster"); expect(auto("f1").mitarbeiterId).toBeNull(); expect(fuhr().zuordnungen.find((z) => z.id === "z1").bis).toBeTruthy(); expect(grund(await karte("Nimm Max Muster das Auto weg"))).toContain("kein Fahrzeug");
  await weg(lauf); expect(auto("f1").mitarbeiterId).toBe("m1"); expect(fuhr().zuordnungen.find((z) => z.id === "z1").bis).toBeNull(); expect(fuhr().zuordnungen).toHaveLength(2);
  const zwei = await gut("Nimm Erika Beispiel den Kleinwagen 8 weg"); expect(fuhr().zuordnungen.find((z) => z.id === "z2").bis.slice(0, 10)).toBe(T(-1)); await weg(zwei.lauf); expect(fuhr().zuordnungen.find((z) => z.id === "z2").bis.slice(0, 10)).toBe(T(3));
});
it("entre la carte et le oui, un autre conducteur : rien n'est écrasé ; après le oui non plus", async () => {
  const b = await karte("Nimm Max Muster den Bus 6 weg"); auto("f1").mitarbeiterId = "m3"; Object.assign(fuhr().zuordnungen[0], { mitarbeiterId: "m3" }); const lauf = await ja(b); expect(lauf.ok).toBe(false); expect(bericht(lauf)).toContain("inzwischen geändert"); expect(auto("f1").mitarbeiterId).toBe("m3");
  FUHR(); const { lauf: l2 } = await gut("Nimm Max Muster den Bus 6 weg"); auto("f1").mitarbeiterId = "m3"; expect((await zurueck(l2)).ok).toBe(false); expect(auto("f1").mitarbeiterId).toBe("m3");
});
it.each([["sans la clé Werkstatt", false], ["avec la clé Werkstatt", true]])("une panne se note et se retire, %s", async (_, an) => {
  if (an) KARTE["business:fz_panne_werkstatt_1213"] = "an"; const k = K("fuhrpark"); const { b, lauf } = await gut("Der Bus 6 springt nicht an", { k }); const e = fuhr().ereignisse.at(-1); expect(e).toMatchObject({ typ: "panne", fahrzeugId: "f1", beschreibung: "Der Bus 6 springt nicht an", panneStatus: "gemeldet" }); expect(auto("f1").status).toBe(an ? "werkstatt" : "verfuegbar"); expect(zeile(b, "Heute frei")).toBeTruthy();
  const noch = await ja(b, k); expect(noch.ok).toBe(true); expect(fuhr().ereignisse).toHaveLength(2); expect(grund(await karte("Der Bus 6 springt nicht an", { k }))).toContain("schon eingetragen"); await weg(lauf); expect(fuhr().ereignisse).toHaveLength(1); expect(auto("f1").status).toBe("verfuegbar");
});
it("un véhicule réparé : la panne est close et le statut revient ; le retour remet les deux", async () => {
  const { lauf } = await gut("Der Bus 5 ist wieder ganz"); expect(fuhr().ereignisse[0].panneStatus).toBe("erledigt"); expect(auto("f3").status).toBe("verfuegbar"); expect(grund(await karte("Der Bus 5 ist wieder ganz"))).toContain("schon verfügbar"); await weg(lauf); expect(fuhr().ereignisse[0].panneStatus).toBe("gemeldet"); expect(auto("f3").status).toBe("werkstatt");
});

it("une Tankanfrage se refuse avec un motif et se rouvre ; sans motif, Josan le demande", async () => {
  expect(grund(await karte("Lehn die Tankanfrage von Max Muster ab"))).toContain("Warum?"); const { b, lauf } = await gut("Lehn die Tankanfrage von Max Muster ab, weil die Fahrt ausfällt"); expect(zeile(b, "Dein Grund")).toBe("die Fahrt ausfällt"); expect(tank()).toMatchObject({ status: "abgelehnt", ablehnungsgrund: "die Fahrt ausfällt" }); await weg(lauf); expect(tank().status).toBe("eingereicht");
});
it("une Tankanfrage se libère au montant proposé ou dit ; reprise : la demande est de nouveau ouverte, et la carte l'avait dit", async () => {
  const { b, lauf } = await gut("Gib die Tankanfrage von Max Muster frei"); expect(zeile(b, "Freigegeben wird")).toBe("25,00 €"); expect(JSON.stringify(b.pruefungen)).toContain("wieder offen"); expect(tank()).toMatchObject({ status: "angenommen", betragFreigegeben: 25 }); expect(MEM["state:fuelreq"].transaktionen).toHaveLength(1); expect((await ja(b)).ok).toBe(false); expect(MEM["state:fuelreq"].transaktionen).toHaveLength(1);
  await weg(lauf); expect(tank()).toMatchObject({ status: "eingereicht" }); expect(tank().betragFreigegeben).toBeUndefined(); expect(MEM["state:fuelreq"].transaktionen).toHaveLength(0); TANK(); await gut("Genehmige die Tankanfrage von Max Muster mit 18,50 Euro"); expect(tank().betragFreigegeben).toBe(18.5);
});
it("les gardes de l'écran tiennent : Beleg à regarder, permis manquant, deux demandes, rien dit, autre décision entre-temps", async () => {
  TANK([{ ...tank(), dateiId: "x1" }]); const mitBeleg = await karte("Gib die Tankanfrage von Max Muster frei"); expect(mitBeleg.auftrag.schritte[0].porte).toBe("gehZu"); expect(JSON.stringify(mitBeleg.pruefungen)).toContain("selbst ansehen");
  TANK([{ id: "a1", status: "eingereicht", maId: "m1", name: "Max Muster", createdAt: TS(-1), betragVorschlag: 25, besonderheit: true, fahrzeugId: "f2" }]); fuhr().fuehrerscheine = {}; expect(grund(await karte("Gib die Tankanfrage von Max Muster frei"))).toContain("nur mit einem Grund"); await gut("Gib die Tankanfrage von Max Muster frei, weil er nur mitfährt"); expect(tank().bearbeitungNotiz).toContain("Trotz Hinweis");
  TANK([{ id: "a1", status: "eingereicht", maId: "m1", name: "Max Muster", createdAt: TS(-1), betragVorschlag: 25, besonderheit: true }, { id: "a2", status: "eingereicht", maId: "m2", name: "Erika Beispiel", createdAt: TS(-2), betragVorschlag: 30, besonderheit: true }]); const zwei = await karte("Lehn die Tankanfrage ab, zu teuer"); expect(grund(zwei)).toContain("den Namen"); expect(zwei.entwurf.zeilen).toHaveLength(2); expect(grund(await karte("Prüf die Tankanfrage von Max Muster"))).toContain("freigeben oder ablehnen");
  const b = await karte("Lehn die Tankanfrage von Max Muster ab, zu teuer"); tank().status = "angenommen"; const lauf = await ja(b); expect(lauf.ok).toBe(false); expect(bericht(lauf)).toContain("inzwischen entschieden"); expect(tank().status).toBe("angenommen");
});

it("une Rückgabe en attente s'accepte ; reprise, elle vaut refusée", async () => {
  MAT({ rueckgaben: [{ id: "r1", status: "pruefung", artikelId: "i1", menge: 2, maName: "Erika Beispiel", maId: "m2", baustelle: "Hanau", createdAt: TS(-1) }] }); const { lauf } = await gut("Nimm die Rückgabe an"); expect(mat().rueckgaben[0].status).toBe("akzeptiert"); expect(stand()[1]).toBe(8); await weg(lauf); expect(mat().rueckgaben[0].status).toBe("abgelehnt"); expect(stand()[1]).toBe(6);
});
it("du matériel rentre au Lager et ressort ; deux porteurs du même chantier : l'écran", async () => {
  const { b, lauf } = await gut("Hol 3 Warnleuchten von Erika Beispiel zurück"); expect(zeile(b, "Kommt zurück")).toBe("3"); expect(stand()[1]).toBe(9); await weg(lauf); expect(stand()[1]).toBe(6); expect(grund(await karte("Hol 9 Warnleuchten von Erika Beispiel zurück"))).toContain("So viel ist dort nicht");
  mat().bewegungen.push({ id: "b2", typ: "ausgabe", artikelId: "i1", menge: 1, baustelle: "Hanau", empfaenger: "Max Muster", empfaengerId: "m1", ts: TS(-1) }); const c = await karte("Hol 2 Warnleuchten von Erika Beispiel zurück"); expect(c.auftrag.schritte[0].porte).toBe("gehZu"); expect(JSON.stringify(c.pruefungen)).toContain("mehrere Personen");
});
it("un dommage et une perte se comptent et se retirent", async () => {
  const w = await karte("Eine Warnleuchte ist kaputt"); expect(w.blockiert).toBe(true); expect(JSON.stringify(w.antwort)).toContain("Im Lager"); /* 25.12. : niemand genannt, dann fragt Wily */ const s = await gut("Eine Warnleuchte bei Erika Beispiel ist kaputt"); expect(stand()).toEqual([10, 6, 1]); await weg(s.lauf); expect(stand()).toEqual([10, 6, 0]); const v = await gut("Zwei Warnleuchten bei Erika Beispiel sind weg"); expect(mat().inventar[0].bestand).toBe(8); expect(mat().bewegungen.at(-1)).toMatchObject({ typ: "verlust", menge: 2, empfaenger: "Erika Beispiel" }); await weg(v.lauf); expect(mat().inventar[0].bestand).toBe(10); expect(mat().bewegungen).toHaveLength(1);
  const b = await karte("Eine Warnleuchte bei Erika Beispiel ist kaputt"); mat().bewegungen[0].menge = 3; expect((await ja(b)).ok).toBe(false); expect(mat().bewegungen).toHaveLength(1);
});
it("commander : une tâche du Material, avec un jour ; « nicht erhalten » se règle par une sortie", async () => {
  const { b, lauf } = await gut("Bestell zehn Warnleuchten nach"); expect(b.auftrag.schritte[0].args).toMatchObject({ an: "material", titel: "10 × Warnleuchte nachbestellen", bis: T(7) }); await weg(lauf); expect(grund(await karte("Bestell Warnleuchten nach"))).toContain("Wie viele?");
  MAT({ nichtErhalten: [{ id: "n1", schluessel: "n1", sid: "s1", artikelId: "i2", artikel: "Schutzhelm", menge: 2, person: "Max Muster", baustelle: "Hanau", datum: T(0), gemeldetAm: TS(0) }] }); const n = await gut("Bearbeite die Meldung zum Material"); expect(mat().bewegungen.at(-1)).toMatchObject({ typ: "ausgabe", artikelId: "i2", menge: 2, empfaenger: "Max Muster" }); await weg(n.lauf); expect(stand("i2")[1]).toBe(5);
});

const ORDRES = [["Nimm Max Muster das Auto weg", "rsFuhrpark"], ["Der Bus 5 ist wieder ganz", "rsFuhrpark"], ["Lehn die Tankanfrage von Max Muster ab, zu teuer", "rsKraftstoff"], ["Gib die Tankanfrage von Max Muster frei", "rsKraftstoff"], ["Gib die Tankanfrage von Max Muster frei", "rsFuhrpark"], ["Hol die Warnleuchte von Erika Beispiel zurück", "rsMaterial"], ["Die Warnleuchte ist weg", "rsMaterial"], ["Bestell zehn Warnleuchten nach", "rsMaterial"], ["Bearbeite die Meldung zum Material", "rsMaterial"]];
const LEER = { rsFuhrpark: { fahrzeuge: [], zuordnungen: [], ereignisse: [] }, rsKraftstoff: { anfragen: [] }, rsMaterial: { inventar: [], bewegungen: [], rueckgaben: [], nichtErhalten: [] } };
it.each(ORDRES)("%s · %s : pleine, vide, tombée une fois, tombée deux fois — jamais « nicht gelesen »", async (satz, was) => {
  const { RS_LESEN } = await import("../../modules/assistent/voll1224/rsLesen.js"); const alles = (b) => JSON.stringify([b.pruefungen, b.entwurf, b.antwort || null]);
  for (const f of [RS_LESEN[was], async () => LEER[was]]) expect(alles(await karte(satz, { lesen: { [was]: f } }))).not.toMatch(/nicht gelesen|zweimal versucht/u);
  let n = 0; const einmal = await karte(satz, { lesen: { [was]: async () => { n += 1; if (n === 1) throw new Error("Netz"); return RS_LESEN[was](); } } }); expect(n).toBe(2); expect(alles(einmal)).toBe(alles(await karte(satz)));
  const nie = await karte(satz, { lesen: { [was]: async () => { throw new Error("Netz"); } } }); expect(nie.blockiert).toBe(true); expect(alles(nie)).toContain("zweimal versucht"); expect(nie.antwort.vorschlaege).toEqual([{ text: "Nochmal lesen", frage: satz }]);
});
it("les gestes d'hier lisent eux aussi leur source : une remise de matériel sans rien de chargé", async () => { const { lauf } = await gut("Gib Max Muster 2 Schutzhelme"); expect(stand("i2")[1]).toBe(3); await weg(lauf); expect(stand("i2")[1]).toBe(5); });
it("un profil sans ce domaine : un non, aucune donnée, aucune lecture", async () => { let n = 0; const zu = async () => { n += 1; return null; }; for (const s of ORDRES.map(([x]) => x)) { const b = await karte(s, { k: K("lnb"), lesen: { rsFuhrpark: zu, rsKraftstoff: zu, rsMaterial: zu } }); expect(b ? b.entwurf.zeilen : [], s).toEqual([]); if (b) expect(grund(b)).toContain("nicht zu deinem Bereich"); } expect(n).toBe(0); });
it("rien n'est chargé : chaque ordre lit lui-même, et la carte porte la valeur de la base", async () => {
  const t = await karte("Bereite die Entscheidung über eine Tankanfrage vor."); expect([zeile(t, "Älteste von"), zeile(t, "Vorschlag")]).toEqual([tank().name, "25,00 €"]);
  const f = await karte(`Weise Stefan Probe den Kleinwagen 8 zu, vom ${T(10).split("-").reverse().join(".")} bis ${T(12).split("-").reverse().join(".")}`); expect(f.blockiert, grund(f)).toBe(false); expect(zeile(f, "Fahrzeug")).toBe(`${auto("f2").kennzeichen}, ${auto("f2").name}`);
  MEM["state:fuelreq"].anfragen[0] = { ...tank(), status: "angenommen", schichtInfo: { datum: T(-20) } }; MEM["state:fuelreq"].transaktionen = [{ id: "t1", anfrageId: "a1", betrag: 25, gesendetAm: TS(-20) }]; MEM["state:fuelreq"].belege = [{ id: "k1", transaktionId: "t1", status: "fehlt", createdAt: TS(-20) }]; expect(zeile(await karte("Fordere die fehlenden Tankbelege an"), "Personen mit fehlendem Tankbeleg")).toBe("1");
  mat().bewegungen[0].ts = TS(-60); mat().bewegungen[0].baustelle = "Altbau Fertig"; const r = await karte("Mahne die Rückgabe von Erika Beispiel an"); expect(JSON.stringify(r)).toContain("4 × Warnleuchte (Altbau Fertig)");
});

it("la phrase déjà complète reste mot pour mot, « Nochmal lesen » la repose entière, et la raison d'une phrase courte ne se perd pas", async () => {
  KARTE["josan:zwilling_eins_1223"] = "an"; const { unterwegs } = await import("../../modules/assistent/unterwegs.js"); const { siebenOrdre } = await import("../../modules/assistent/siebenOrdre1224.js");
  const welt = { ...WELT, wissen: { r_material: { inventar: [{ id: "a1", name: "Warnleuchte" }] } } };
  for (const [drole, s] of [["kraftstoff", "Lehn die Tankanfrage von Max Muster ab, weil die Fahrt ausfällt"], ["kraftstoff", "Gib die Tankanfrage von Max Muster frei, weil der Umweg nötig war"], ["material", "1 Warnleuchte ist verloren"]]) expect([s, unterwegs(s, { welt, kontext: K(drole), faden: [], jetzt: JETZT })]).toEqual([s, null]);
  const kurz = (s, drole) => siebenOrdre(s, { welt, kontext: K(drole) }); expect(kurz("max freigeben weil der umweg nötig war", "kraftstoff")).toBe("Gib die Tankanfrage von Max Muster frei, weil der umweg nötig war"); expect(kurz("max ablehnen zu teuer", "kraftstoff")).toBe("Lehn die Tankanfrage von Max Muster ab, zu teuer"); expect(kurz("eine warnleuchte kaputt", "material")).toBe("Eine Warnleuchte ist kaputt");
});
