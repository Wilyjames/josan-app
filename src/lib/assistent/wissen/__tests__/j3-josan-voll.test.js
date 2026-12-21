// Z1 · J3 (13.12.2026) — clé josan:voll_handeln_1213 : les trois manques laissés par josan-voll2.
//  ① chaque « Ja » exécuté est mesuré (zwilling_josan_ja_messen) : réussi, annulé, corrigé — la mesure ne change rien au
//    lauf, ne règle aucun niveau, et n'existe pas clé éteinte ;
//  ② « Was wäre wenn <Baustelle> stoppt » : heures et Schichten des 4 semaines, personnes, LV, Unterkunft, Fahrzeuge libérés,
//    puis le simulateur commun (baustelle_stopp) et « Als Szenario speichern » (toujours en Übung) après « Ja » ;
//  ③ « Was wäre wenn <Person> ausfällt » : ses heures du plan sur 4 semaines et les Schichten à couvrir, sans motif.
//  Monde inventé (noms « Muster », « Beispiel »).
import { describe, it, expect, beforeEach, vi } from "vitest";
// K-ROUGES-77 P7 (21.12) : lib/woche.js et lib/lohn.js sont de la PAIE ; sous vitest le code non-paie que ce banc vise en reçoit un
// bouchon neutre depuis be5b6b196f1 / 9683a976dbf : le banc mesurait le bouchon. Les Einsätze passent maintenant par le module
// neutre lib/schichtKern.js (L9, 7c42b5186a) ; seul netMinutes est inventé (src/__tests__/_erfunden/wocheUeberSchichtKern.js).
// Aucun fichier de paie lu ; seuils et assertions inchangés.
vi.mock("../../../woche.js", async (orig) => ({ ...(await orig()), ...(await import("../../../../__tests__/_erfunden/wocheUeberSchichtKern.js")).WOCHE_KERN }));
vi.mock("../../../lohn.js", async (orig) => ({ ...(await orig()), ...(await import("../../../../__tests__/_erfunden/wocheUeberSchichtKern.js")).LOHN_KERN }));
import { schalterLeserSetzen } from "../../../schalterKarte.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { VOLL_HANDELN_SCHALTER, autonomieAnwenden } from "../vollHandeln.js";
import { szenarioStellen, szenarioErkennen, baustelleEingaben } from "../szenario.js";
import { auftragAusfuehren, rueckgaengigAusfuehren } from "../../auftragLauf.js";
import { STUFE } from "../../auftraege.js";
import { frageStellen } from "../../faktenraum.js";
import { formulieren } from "../../formulierung.js";
import { mitVollTueren, gesteVoll, szenarioNachrechnen, jaMessen, JA_MESSEN_TUER, SZENARIO_TUER } from "../../../../modules/assistent/vollHandelnTueren.js";

let karte = {};
const setzen = (k) => { karte = k; schalterLeserSetzen(() => karte); _readFromFuerBank(karte); };
const AN = { "josan:wissen_voll_1213": "an", "zwilling:stundenkette_1213": "an", "zwilling:regler_1213": "an" };
const MIT = { ...AN, [VOLL_HANDELN_SCHALTER]: "an" };
beforeEach(() => setzen({ ...MIT }));
const ruhe = () => new Promise((r) => setTimeout(r, 0));

const tage = (f) => Array.from({ length: 7 }, (_, d) => f(d));
const JETZT = new Date("2026-12-16T10:00:00Z");   // mercredi : fenêtre 16.12 → 11.01
const block = (titel, n, uhr, name, maId, anr, funktion) => ({ titles: tage((d) => (d < n ? titel : "")),
  days: tage((d) => (d < n ? { uhrzeit: uhr, anr } : {})), pers: [{ perDay: tage((d) => (d < n ? { gemeldet: name, maId, funktion } : {})) }] });
const KW51 = { tag: "KW51", monday: "2026-12-14", blocks: [block("Bahnhof Muster", 5, "06:00-14:00", "Muster Anna", "m3", "4711", "SAKRA"),
  block("Gleis Beispiel", 5, "22:00-06:00", "Beispiel Ben", "m4", "5001", "SIPO")] };
const KW52 = { tag: "KW52", monday: "2026-12-21", blocks: [block("Gleis Beispiel", 3, "22:00-06:00", "Beispiel Ben", "m4", "5002", "SIPO"),
  block("Bahnhof Muster", 2, "06:00-14:00", "Beispiel Ben", "m4", "4711", "SIPO")] };
const KW02 = { tag: "KW02", monday: "2027-01-11", blocks: [block("Gleis Beispiel", 5, "22:00-06:00", "Beispiel Ben", "m4", "5003", "SIPO")] };   // hors fenêtre (sauf le 11.01)
const welt = (wissen = {}) => ({
  jetzt: JETZT,
  data: { weeks: [KW51, KW52, KW02], stammdaten: { mitarbeiter: [{ id: "m3", name: "Muster Anna" }, { id: "m4", name: "Beispiel Ben" }, { id: "m5", name: "Max Muster" }] } },
  antraege: [], lnState: {}, file: {},
  wissen: {
    r_unterkuenfte: [{ id: "u1", name: "Haus Muster", baustelle: "Gleis Beispiel", plaetze: 4, belegungen: [{ maId: "m4", name: "Beispiel Ben", von: "2026-12-14", bis: "2026-12-24" }] },
      { id: "u2", name: "Haus Alt", baustelle: "Gleis Beispiel", plaetze: 2, archiviert: true, belegungen: [] }],
    r_fuhrpark: { fahrzeuge: [], zuordnungen: [{ fahrzeugId: "f1", mitarbeiterId: "m3", mitarbeiterName: "Muster Anna", von: "2026-11-01", bis: null },
      { fahrzeugId: "f2", mitarbeiterId: "m4", mitarbeiterName: "Beispiel Ben", von: "2026-11-01", bis: null }] },
    zwillingKatalog: { vertretungen: [] },
    ...wissen,
  },
});
const CHEFIN = { drole: "chefin", person: { name: "Muster Chefin" } };
const T = () => ({ sende: vi.fn(async () => ({ id: "n1" })), logEreignis: vi.fn(async () => {}), gehZu: vi.fn(() => true), planSchreiben: vi.fn(async () => ({ ok: true, zelle: "c1" })),
  planZuruecknehmen: vi.fn(async () => ({ ok: true })) });
const ERINNERN = { id: "erinnern", titel: "Erinnern", stufe: STUFE.AUSFUEHREN, schritte: [{ porte: "sende", args: { an: "ma:m3", titel: "Tankbeleg" }, text: "Die Erinnerung senden" }] };

describe("① chaque « Ja » exécuté est mesuré", () => {
  it("réussi → « ausgefuehrt » avec l'identifiant du lauf ; le lauf lui-même est inchangé", async () => {
    const rpc = vi.fn(async () => ({ zeile: "8636d4653c", neu: true, stufe: 2, verlauf: { ausgefuehrt: 1, erlaubt: 2 } }));
    const t = T();
    const lauf = await auftragAusfuehren(ERINNERN, { akteur: { name: "Muster Chefin" }, tueren: mitVollTueren(t, { rpc }), speicher: null });
    const ohne = await auftragAusfuehren(ERINNERN, { akteur: { name: "Muster Chefin" }, tueren: t, speicher: null });
    await ruhe();
    expect(lauf.ok).toBe(true);
    expect(Object.keys(lauf)).toEqual(Object.keys(ohne));
    expect(rpc).toHaveBeenCalledTimes(1);
    expect(rpc).toHaveBeenCalledWith("zwilling_josan_ja_messen", { p_auftrag: "erinnern", p_lauf: lauf.auftragId, p_ausgang: "ausgefuehrt", p_vorbereitet: false });
  });
  it("une étape refusée → « abgebrochen » ; une préparation (niveau 2) se mesure comme telle", async () => {
    const rpc = vi.fn(async () => ({ neu: true }));
    const t = { ...T(), sende: vi.fn(async () => ({ ok: false, refus: { code: "x", text: "Nein" } })) };
    const lauf = await auftragAusfuehren(ERINNERN, { akteur: { name: "Muster Chefin" }, tueren: mitVollTueren(t, { rpc }), speicher: null });
    await ruhe();
    expect(lauf.ok).toBe(false);
    expect(rpc.mock.calls[0][1]).toMatchObject({ p_auftrag: "erinnern", p_ausgang: "abgebrochen" });
    // niveau 2 lu : Josan prépare seulement (ouvrir l'écran) — le « Ja » de la préparation est mesuré, marqué « vorbereitet »
    const b = autonomieAnwenden({ auftrag: ERINNERN, titel: "Erinnern" }, { welt: { wissen: { zwillingAutonomie: { zeilen: [{ id: "8636d4653c", stufe: 2 }] } } } });
    expect(b.auftrag.id).toBe("erinnern:vorbereitet");
    const lauf2 = await auftragAusfuehren(b.auftrag, { akteur: { name: "Muster Chefin" }, tueren: mitVollTueren(T(), { rpc }), speicher: null });
    await ruhe();
    expect(rpc.mock.calls[1][1]).toEqual({ p_auftrag: "erinnern", p_lauf: lauf2.auftragId, p_ausgang: "ausgefuehrt", p_vorbereitet: true });
  });
  it("l'humain défait → « korrigiert » sur le même lauf ; rien à défaire → aucune mesure", async () => {
    const rpc = vi.fn(async () => ({ neu: true }));
    const PLAN = { id: "plan-schreiben", titel: "Im Plan schreiben", stufe: STUFE.AUSFUEHREN, schritte: [{ porte: "planSchreiben", args: { zelle: "c1" }, text: "Eintragen" }] };
    const t = T();
    const lauf = await auftragAusfuehren(PLAN, { akteur: { name: "Muster Chefin" }, tueren: mitVollTueren(t, { rpc }), speicher: null });
    await ruhe();
    const z = await rueckgaengigAusfuehren(lauf, { tueren: mitVollTueren(t, { rpc }), akteur: { name: "Muster Chefin" } });
    await ruhe();
    expect(z.ok).toBe(true);
    expect(rpc.mock.calls.map((c) => c[1].p_ausgang)).toEqual(["ausgefuehrt", "korrigiert"]);
    expect(rpc.mock.calls[1][1]).toMatchObject({ p_auftrag: "plan-schreiben", p_lauf: lauf.auftragId });
    const OEFFNEN = { id: "oeffnen", titel: "Öffnen", stufe: STUFE.ZEIGEN, schritte: [{ porte: "gehZu", args: { ziel: "plan" }, text: "Öffnen" }] };
    const l2 = await auftragAusfuehren(OEFFNEN, { akteur: { name: "Muster Chefin" }, tueren: mitVollTueren(t, { rpc }), speicher: null });
    await rueckgaengigAusfuehren(l2, { tueren: mitVollTueren(t, { rpc }), akteur: { name: "Muster Chefin" } });
    await ruhe();
    expect(rpc.mock.calls.map((c) => c[1].p_ausgang)).toEqual(["ausgefuehrt", "korrigiert", "ausgefuehrt"]);
  });
  it("ce qui n'est pas une ligne du catalogue ne se mesure pas ; une erreur du serveur ne casse rien", async () => {
    const rpc = vi.fn(async () => { throw Object.assign(new Error("x"), { code: "55000" }); });
    expect(await jaMessen({ auftrag: "szenario-speichern", lauf: "l1", ausgang: "ausgefuehrt" }, { rpc })).toMatchObject({ ok: false, grund: "keine_zeile" });
    expect(await jaMessen({ lauf: "inconnu", ausgang: "korrigiert" }, { rpc })).toMatchObject({ ok: false });
    expect(rpc).not.toHaveBeenCalled();
    expect(await jaMessen({ auftrag: "erinnern", lauf: "l2", ausgang: "ausgefuehrt" }, { rpc })).toMatchObject({ ok: false, grund: "fehler" });
    const lauf = await auftragAusfuehren(ERINNERN, { akteur: { name: "x" }, tueren: mitVollTueren(T(), { rpc }), speicher: null });
    await ruhe();
    expect(lauf.ok).toBe(true);
  });
  it("clé éteinte : aucune porte de mesure, aucun appel", async () => {
    setzen({ ...AN });
    const rpc = vi.fn();
    const t = T();
    expect(mitVollTueren(t, { rpc })).toBe(t);
    expect(mitVollTueren(t, { rpc })[JA_MESSEN_TUER]).toBeUndefined();
    await auftragAusfuehren(ERINNERN, { akteur: { name: "x" }, tueren: mitVollTueren(t, { rpc }), speicher: null });
    await ruhe();
    expect(rpc).not.toHaveBeenCalled();
  });
});

describe("② « Was wäre wenn <Baustelle> stoppt » : le simulateur commun", () => {
  it("les entrées : 4 semaines, Schichten, personnes, LV, Unterkunft, Fahrzeuge libérés — des nombres", () => {
    const e = baustelleEingaben("Gleis Beispiel", welt());
    expect(e).toMatchObject({ baustelle: "Gleis Beispiel", von: "2026-12-16", bis: "2027-01-12" });
    expect(e.plan.schichten).toBe(3 + 3 + 2);   // 16–18.12, 21–23.12, 11–12.01 (fenêtre de 28 jours)
    expect(e.plan.personen).toBe(1);
    expect(e.plan.geplant).toBe(e.plan.beauftragt);
    expect(e.plan.beauftragt).toBeGreaterThan(0);
    expect(e.lv.map((x) => x.anr).sort()).toEqual(["5001", "5002", "5003"]);
    expect(e.unterkunft).toEqual({ haeuser: 1, betten: 4, belegungen: 1 });   // l'archivée ne compte pas
    expect(e.fahrzeuge).toEqual({ frei: 0 });   // Beispiel Ben roule aussi pour Bahnhof Muster
    expect(baustelleEingaben("Bahnhof Muster", welt()).fahrzeuge).toEqual({ frei: 1 });   // Muster Anna ne va qu'à Bahnhof Muster
    expect(JSON.stringify(e)).not.toMatch(/Beispiel Ben|Muster Anna|m4|m3/);   // aucun nom ni identifiant de personne au serveur
    // sources non lues : dit « nicht gelesen », jamais zéro
    const ohne = baustelleEingaben("Gleis Beispiel", welt({ r_unterkuenfte: null, r_fuhrpark: null }));
    expect(ohne.unterkunft).toBeNull();
    expect(ohne.fahrzeuge).toBeNull();
  });
  it("la réponse, la lecture baustelle_stopp, puis « Als Szenario speichern » en Übung après « Ja »", async () => {
    const w = welt();
    const e = frageStellen("Was wäre wenn Gleis Beispiel stoppt?", CHEFIN, w);
    expect(e.frage).toBe("wissen:zwilling_szenario");
    const texte = e.antwort.zeilen.map((z) => z.text).join("\n");
    expect(texte).toMatch(/Geplant: [\d,]+ Std\. in 8 Schichten werden frei · 1 Person wird/);
    expect(texte).toMatch(/LV: 3 Auftragsnummern betroffen — 500\d/);
    expect(texte).toMatch(/Unterkunft: 1 Haus an dieser Baustelle · 4 Plätze · 1 Belegung im Zeitraum/);
    expect(texte).toMatch(/Fahrzeuge: keines wird frei/);
    const rpc = vi.fn(async (name, args) => {
      expect(name).toBe("zwilling_szenario_vorschau");
      expect(args.p_art).toBe("baustelle_stopp");
      expect(args.p_eingaben).toEqual(e.antwort.szenario.eingaben);
      return { art: "baustelle_stopp", profile: { je_profil: { einsatzleiter: 40, lnb: 60, projektmanager: 30, unterkunft: 20, fuhrpark: 0 }, zeilen: 150 } };
    });
    const e2 = await szenarioNachrechnen(e, { rpc });
    const t2 = e2.antwort.zeilen.map((z) => z.text);
    expect(t2.some((x) => /wird gerechnet/.test(x))).toBe(false);
    expect(t2.at(-1)).toBe("Betroffene Profile (Punkte des Katalogs): LN-Management 60 · Einsatzleitung 40 · Projektmanager 30 · Unterkunft 20");
    expect(e.antwort.kopf).toMatch(/^Stopp Gleis Beispiel: [\d,]+ Std\. der Kette der Stunde fallen in den nächsten vier Wochen weg \(bis 12\.01\.\), alle schon geplant\.$/);
    const g = formulieren(e2, "de").gesten.find((x) => x.art === "auftrag");
    expect(g.text).toBe("Als Szenario speichern");
    // le geste ne fait rien ; au « Ja » : speichern en Übung, même pour la Geschäftsführung ; retour : verwerfen
    const save = vi.fn(async () => ({ id: "sz9", ergebnis: {} }));
    const r = gesteVoll(g, { tueren: T(), kontext: CHEFIN, welt: w });
    expect(save).not.toHaveBeenCalled();
    expect(r.befehl.auftrag.schritte[0]).toMatchObject({ porte: SZENARIO_TUER, args: { art: "baustelle_stopp", modus: "training", titel: "Szenario: Stopp Gleis Beispiel" } });
    expect(r.befehl.auftrag.schritte[0].text).toMatch(/als Übung/);
    const lauf = await auftragAusfuehren(r.befehl.auftrag, { akteur: { name: "Muster Chefin" }, tueren: mitVollTueren(T(), { rpc: save }), speicher: null });
    await ruhe();
    expect(lauf.ok).toBe(true);
    expect(save.mock.calls[0]).toEqual(["zwilling_szenario_speichern", { p_titel: "Szenario: Stopp Gleis Beispiel", p_art: "baustelle_stopp", p_modus: "training", p_eingaben: e.antwort.szenario.eingaben }]);
    expect(save).toHaveBeenCalledTimes(1);   // « Als Szenario speichern » n'est pas une ligne mesurée
  });
  it("un refus du simulateur : en allemand, sans geste", async () => {
    const e = frageStellen("Was wäre wenn Gleis Beispiel stoppt?", CHEFIN, welt());
    const e2 = await szenarioNachrechnen(e, { rpc: vi.fn(async () => { throw Object.assign(new Error("boom"), { code: "55000" }); }) });
    expect(e2.antwort.zeilen.at(-1).text).toBe("Gemeinsamer Simulator: Der Regler ist gerade ausgeschaltet.");
    expect(e2.antwort.auftraege).toBeUndefined();
  });
  it("aucune heure dans le plan : rien à simuler, rien à enregistrer", () => {
    const e = frageStellen("Was wäre wenn Gleis Beispiel stoppt?", CHEFIN, { ...welt(), jetzt: new Date("2027-03-01T10:00:00Z") });
    expect(e.antwort.kopf).toMatch(/keine Stunde im Plan/);
    expect(e.antwort.szenario).toBeUndefined();
  });
});

describe("③ « Was wäre wenn <Person> ausfällt » : ses heures du plan, les Schichten à couvrir", () => {
  it("heures sur 4 semaines, Schichten, Baustellen ; aucun motif ; le geste « Ersatz suchen »", () => {
    expect(szenarioErkennen("Was wäre, wenn Beispiel Ben ausfällt?", welt())).toEqual({ art: "person", person: "Beispiel Ben" });
    const e = frageStellen("Was wäre, wenn Beispiel Ben ausfällt?", CHEFIN, welt());
    expect(e.frage).toBe("wissen:zwilling_szenario");
    const a = e.antwort;
    expect(a.kopf).toMatch(/^Ausfall Beispiel Ben: [\d,]+ Std\. im Plan der nächsten vier Wochen, 10 Schichten auf 2 Baustellen zu besetzen\.$/);
    expect(a.zeilen[0].text).toMatch(/^Mi 16\.12\. · Gleis Beispiel · [^·]+ · [\d,]+ Std\. zu besetzen$/);   // la Funktion telle que le plan la normalise
    expect(a.zeilen.at(-1).text).toBe("… und 6 weitere Schichten bis 12.01.");
    expect(a.grenze).toMatch(/kein Grund, keine Gesundheitsangabe/);
    expect(JSON.stringify(a)).not.toMatch(/krank|Krankheit|Arzt|Diagnose|Urlaub/i);
    const g = formulieren(e, "de").gesten.find((x) => x.art === "auftrag");
    expect(g.text).toBe("Ersatz suchen");
  });
  it("les heures = la somme des Schichten planifiées de la personne dans la fenêtre", () => {
    const e = frageStellen("Was wäre, wenn Muster Anna ausfällt?", CHEFIN, welt());
    const stunden = Number(/: ([\d,]+) Std\./.exec(e.antwort.kopf)[1].replace(",", "."));
    const je = e.antwort.zeilen.map((z) => /· ([\d,]+) Std\. zu besetzen/.exec(z.text)).filter(Boolean).map((m) => Number(m[1].replace(",", ".")));
    expect(je.length).toBe(3);
    expect(stunden).toBeCloseTo(je.reduce((s, x) => s + x, 0), 5);
  });
  it("personne sans Schicht : zéro dit en clair, sans geste", () => {
    const e = frageStellen("Was wäre, wenn Max Muster ausfällt?", CHEFIN, welt());
    expect(e.antwort.kopf).toBe("Ausfall Max Muster: in den nächsten vier Wochen ist keine Schicht für Max Muster geplant.");
    expect(e.antwort.auftraege).toBeUndefined();
  });
  it("sans la vue « plan » (le Mitarbeiter) : la question reste à FACH.SIMULATION ; clé éteinte : null", () => {
    expect(szenarioStellen("Was wäre, wenn Beispiel Ben ausfällt?", { drole: null, person: { name: "Muster Anna", maId: "m3" } }, welt())).toBeNull();
    setzen({ ...AN });
    expect(szenarioStellen("Was wäre, wenn Beispiel Ben ausfällt?", CHEFIN, welt())).toBeNull();
    expect(frageStellen("Was wäre, wenn Beispiel Ben ausfällt?", CHEFIN, welt()).frage).toBe("simulation");
  });
});
