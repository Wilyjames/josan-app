// Z1 (13.12.2026) — clé josan:voll_handeln_1213 : les Aufträge de Josan voll, l'échelle d'autonomie, les scénarios.
// Bancs exigés : chaque geste refuse sans le droit ; rien n'est écrit sans « Ja » ; clé éteinte = Josan voll d'aujourd'hui.
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync, writeFileSync } from "fs";
import { schalterLeserSetzen } from "../../../schalterKarte.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { ansichtenVon, DROLE_LABEL } from "../../../roles.js";
import {
  AUFTRAG_ZEILEN, AUFTRAG_ANZAHL, autonomieVon, autonomieAnwenden, vollBefehl, auftragVorschlaege, mitAuftragGesten, auftragGesten,
  gesteBefehl, darfAuftrag, auftragVorWissen, VOLL_HANDELN_SCHALTER,
} from "../vollHandeln.js";
import { szenarioErkennen, szenarioStellen, szenarioMitVorschau, profilStunden } from "../szenario.js";
import { vorausblickZusatz, teilweiseText } from "../vorausblickVoll.js";
import { AUFTRAG_IDS, ZUSATZ_ORDNUNG, BUERO_ORDNUNG } from "../../auftragKatalog.js";
import { auftragAusSatz } from "../../auftragAusSatz.js";
import { auftragAusfuehren, rueckgaengigPlan } from "../../auftragLauf.js";
import { frageStellen, woerterDerWelt } from "../../faktenraum.js";
import { formulieren } from "../../formulierung.js";
import { mitVollTueren, gesteVoll, szenarioNachrechnen, SZENARIO_TUER } from "../../../../modules/assistent/vollHandelnTueren.js";

// La sortie d'aujourd'hui (base eef50815e3, avant ce lot ; banc écrit le 13.12) : un fichier figé. Il se régénère depuis une copie de la base
// (`git archive eef50815e3 src | tar -x -C $Z1_BASE/..`) avec Z1_FIXTURE_SCHREIBEN=1 ; jamais depuis le code de ce lot.
const BASE = process.env.Z1_BASE || "/dev/shm/z1tmp/base/src";
const FIXTURE = "src/lib/assistent/wissen/__tests__/voll-handeln-aus-1213.json";

let karte = {};
const setzen = (k) => { karte = k; schalterLeserSetzen(() => karte); _readFromFuerBank(karte); };
const AN = { "josan:wissen_voll_1213": "an", "josan:buero_auftraege_1121": "an", "zwilling:stundenkette_1213": "an", "zwilling:ablauf_kontrolle_1213": "an",
  "zwilling:regler_1213": "an", "zwilling:katalog_verteilung_1213": "an" };
const MIT = { ...AN, [VOLL_HANDELN_SCHALTER]: "an" };
beforeEach(() => setzen({ ...MIT }));

// ---------- un monde inventé (noms « Muster », « Beispiel ») ----------
const tage = (f) => Array.from({ length: 7 }, (_, d) => f(d));
const JETZT = new Date("2026-12-16T10:00:00Z");
const KW50 = { tag: "KW50", monday: "2026-12-07", blocks: [{ titles: tage((d) => (d < 5 ? "Bahnhof Muster" : "")),
  days: tage((d) => (d < 5 ? { uhrzeit: "06:00-14:00", kunde: "Muster AG" } : {})),
  pers: [{ perDay: tage((d) => (d < 5 ? { gemeldet: "Muster Anna", funktion: "SAKRA" } : {})) }] }] };
const KW51 = { tag: "KW51", monday: "2026-12-14", blocks: [
  { titles: tage((d) => (d < 5 ? "Bahnhof Muster" : "")), days: tage((d) => (d < 5 ? { uhrzeit: "06:00-14:00", kunde: "Muster AG" } : {})),
    pers: [{ perDay: tage((d) => (d < 5 ? { gemeldet: "Muster Anna", funktion: "SAKRA" } : {})) }, { perDay: tage((d) => (d < 5 ? { funktion: "SAKRA" } : {})) }] },
  { titles: tage((d) => (d < 5 ? "Gleis Beispiel" : "")), days: tage((d) => (d < 5 ? { uhrzeit: "22:00-06:00" } : {})),
    pers: [{ perDay: tage((d) => (d < 5 ? { gemeldet: "Beispiel Ben", funktion: "SIPO" } : {})) }] }] };
const KW52 = { tag: "KW52", monday: "2026-12-21", blocks: [{ titles: tage((d) => (d < 3 ? "Gleis Beispiel" : "")),
  days: tage((d) => (d < 3 ? { uhrzeit: "22:00-06:00" } : {})), pers: [{ perDay: tage((d) => (d < 3 ? { gemeldet: "Beispiel Ben", funktion: "SIPO" } : {})) }] }] };
const welt = (extra = {}) => ({
  jetzt: JETZT,
  data: { weeks: [KW50, KW51, KW52], stammdaten: { mitarbeiter: [{ id: "m1", name: "Max Muster" }, { id: "m3", name: "Muster Anna" }, { id: "m4", name: "Beispiel Ben" }] } },
  antraege: [], lnState: {},
  file: { lnLeistungOhneNachweis: [{ baustelle: "Bahnhof Muster", tag: "2026-12-15" }], lnAbgelehnt2x: [], unterkunftFehlt: [{ person: "Max Muster", baustelle: "Bahnhof Muster", tag: "2026-12-17", grund: "Kein Bett" }] },
  wissen: {
    r_kraftstoff: { anfragen: [{ id: "k1", maId: "m1", name: "Max Muster", status: "angenommen", createdAt: "2026-12-01", transaktion: { id: "t1", betrag: 40 }, schichtInfo: { datum: "2026-12-02", baustelle: "Bahnhof Muster" } }] },
    zwillingSoll: { soll: [], stand: "2026-12-16T09:00:00Z" },
    zwillingKatalog: { vertretungen: [{ profil: "lnb", vertretung: "verwaltung" }] },
    ...extra,
  },
});
const CHEFIN = { drole: "chefin", person: { name: "Muster Chefin" } };
const tuerenSpion = () => ({ sende: vi.fn(async () => ({ id: "n1" })), logEreignis: vi.fn(async () => {}), gehZu: vi.fn(() => true),
  veilleSetzen: vi.fn(() => ({ ok: true })), ketteStarten: vi.fn(() => ({ ok: true })), planSchreiben: vi.fn(async () => ({ ok: true })),
  unterkunftEntscheiden: vi.fn(() => ({ ok: true })), empfaengerFuer: vi.fn(async () => "ma:m1") });

describe("① les 18 Aufträge sont les actions du catalogue", () => {
  it("18 Aufträge, chacun rattaché à une ligne réelle de KATALOG-1213.json", () => {
    const ids = [...AUFTRAG_IDS, ...ZUSATZ_ORDNUNG.map((o) => o.id), ...BUERO_ORDNUNG.map((o) => o.id)];
    expect(AUFTRAG_ANZAHL).toBe(18);
    expect(new Set(ids)).toEqual(new Set(Object.keys(AUFTRAG_ZEILEN)));
    const katalog = JSON.parse(readFileSync("docs/ZWILLING-1213/KATALOG-1213.json", "utf8"));
    const byId = new Map(katalog.map((z) => [z.id, z]));
    for (const [id, z] of Object.entries(AUFTRAG_ZEILEN)) {
      expect(byId.has(z.zeile), id).toBe(true);
      expect(byId.get(z.zeile).art, id).toBe(z.art);
    }
  });
  it("chacun se reconnaît depuis une phrase (sous la clé, une réponse de domaine cède à l'ordre)", () => {
    const w = welt();
    const T = tuerenSpion();
    const saetze = {
      "tankbeleg-hochladen": ["Ich möchte einen Tankbeleg melden", null], "urlaub-beantragen": ["Ich möchte Urlaub melden", null],
      "ersatz-suchen": ["Such Ersatz für Max Muster", "chefin"], "veille-setzen": ["Sag mir Bescheid, wenn das LN kommt", "chefin"],
      "erinnern": ["Erinnere Max Muster an den Tankbeleg", "chefin"], "nachricht-senden": ["Schick Max Muster eine Nachricht", "chefin"],
      "verfuegbarkeit-fragen": ["Frage Max Muster nach seiner Verfügbarkeit", "chefin"], "monat-pruefen": ["Prüfe den Monat", "chefin"],
      "plan-schreiben": ["Plane Max Muster am Montag in Bahnhof Muster als SAKRA ein", "chefin"], "unterkunft-buchen": ["Bereite die Unterkunft in Bahnhof Muster vor", "chefin"],
      "krank-melden": ["Ich bin krank", null], "material-anfragen": ["Ich brauche Handschuhe", null],
      "nachtrag-anlegen": ["Bereite einen Auftrag vor", "chefin"], "aufgabe-zuweisen": ["Ordne die Aufgabe zu", "chefin"],
      "fahrzeug-zuweisen": ["Ordne das Fahrzeug zu", "chefin"], "fahrgemeinschaft-zusammenstellen": ["Bereite die Fahrgemeinschaft vor", "chefin"],
    };
    for (const [id, [s, d]] of Object.entries(saetze)) {
      const k = d ? { drole: d, person: { name: "Test" } } : { drole: null, person: { name: "Muster Anna", maId: "m3" } };
      const e = frageStellen(s, k, w);
      const r = auftragAusSatz(s, { erkannt: !!e.erkannt && !auftragVorWissen(e, s), tueren: T, woerter: woerterDerWelt(w), zusatz: ["antrag", "buero"] });
      expect(r && (r.auftrag ? r.auftrag.id : r.id), s).toBe(id);
    }
    // « LN vorbereiten » reste la famille du Faktenraum (d'hier) ; l'Auftrag vient du geste. « Zeig … » reste une question.
    expect(frageStellen("Bereite die LN für KW 51 vor", CHEFIN, w).frage).toBe("ln_vorbereiten");
    expect(auftragVorWissen(frageStellen("Zeig mir die Fahrzeuge", CHEFIN, w), "Zeig mir die Fahrzeuge")).toBe(false);
  });
});

describe("② l'échelle d'autonomie de la ligne", () => {
  const befehl = (id, stufe, schritte) => ({ titel: id, auftrag: { id, titel: id, stufe, schritte, vorschau: schritte.map((s) => s.text) }, fehlt: [] });
  const erinnern = () => befehl("erinnern", "ausfuehren", [{ porte: "sende", args: { an: "Max Muster" }, text: "Die Erinnerung senden" }]);
  it("niveau non lu (25.12.) : « nach deinem Ja », jamais « ich bereite das nur vor » ; réglé à 2 : seulement préparé, et Wily dit pourquoi", () => {
    const u = autonomieAnwenden(erinnern(), { welt: welt() });
    expect(u.auftrag.schritte.map((s) => s.porte)).toEqual(["sende"]); expect(u.autonomie).toMatchObject({ stufe: 3, erlaubt: true, gelesen: false }); expect(u.wartetAufJa).toBe(true);
    const b = autonomieAnwenden(erinnern(), { welt: welt({ zwillingAutonomie: { zeilen: [{ id: "8636d4653c", stufe: 2, grenze: 4 }] } }) });
    expect(b.auftrag.id).toBe("erinnern:vorbereitet");
    expect(b.auftrag.schritte.map((s) => s.porte)).toEqual(["gehZu"]);
    expect(b.autonomie).toMatchObject({ zeile: "8636d4653c", stufe: 2, noetig: 3, erlaubt: false, gelesen: true });
    expect(b.pruefungen[0].text).toMatch(/Stufe 2 · Vorschlagen.*braucht Stufe 3.*Wily bereitet nur vor/);
  });
  it("niveau 3 réglé : l'Auftrag part tel quel après « Ja »", () => {
    const w = welt({ zwillingAutonomie: { zeilen: [{ id: "8636d4653c", stufe: 3, grenze: 4 }] } });
    const b = autonomieAnwenden(erinnern(), { welt: w });
    expect(b.auftrag.schritte.map((s) => s.porte)).toEqual(["sende"]);
    expect(b.autonomie).toMatchObject({ stufe: 3, erlaubt: true, gelesen: true });
  });
  it("préparer (2) et ouvrir (1) passent au niveau de départ ; une ligne de paie est plafonnée à 1", () => {
    expect(autonomieVon("ln-vorbereiten", welt()).stufe).toBe(3);
    expect(autonomieVon("monat-pruefen", welt()).stufe).toBe(1);
    const b = autonomieAnwenden(befehl("ersatz-suchen", "vorbereiten", [{ porte: "ketteStarten", args: {}, text: "x" }]), { welt: welt() });
    expect(b.auftrag.id).toBe("ersatz-suchen");
  });
});

describe("③ des réponses de domaine aux gestes", () => {
  it("un LN manquant propose « LN vorbereiten », un Tankbeleg manquant « Erinnern: <Name> »", () => {
    const w = welt();
    const ln = mitAuftragGesten(frageStellen("Welche LN fehlen?", CHEFIN, w), { kontext: CHEFIN, welt: w });
    expect(ln.antwort.auftraege.map((g) => g.auftrag)).toContain("ln-vorbereiten");
    const kf = mitAuftragGesten(frageStellen("Welche Tankbelege fehlen noch?", CHEFIN, w), { kontext: CHEFIN, welt: w });
    expect(kf.antwort.auftraege[0]).toMatchObject({ auftrag: "erinnern", werte: { name: "Max Muster" } });
    const f = formulieren(kf, "de");
    expect(f.gesten.find((g) => g.art === "auftrag").text).toBe("Erinnern: Max Muster");
  });
  it("le geste ne fait rien : il rend un befehl qui attend « Ja » ; seul le « Ja » appelle les portes, avec trace", async () => {
    const w = welt({ zwillingAutonomie: { zeilen: [{ id: "8636d4653c", stufe: 3, grenze: 4 }] } });
    const kf = mitAuftragGesten(frageStellen("Welche Tankbelege fehlen noch?", CHEFIN, w), { kontext: CHEFIN, welt: w });
    const g = auftragGesten(kf.antwort)[0];
    const T = tuerenSpion();
    const r = gesteVoll(g, { tueren: T, kontext: CHEFIN, welt: w });
    expect(r.befehl.auftrag.id).toBe("erinnern");
    for (const f of Object.values(T)) expect(f).not.toHaveBeenCalled();
    const lauf = await auftragAusfuehren(r.befehl.auftrag, { akteur: { name: "Muster Chefin", rolle: "chefin" }, tueren: mitVollTueren(T), speicher: null });
    expect(lauf.ok).toBe(true);
    expect(T.sende).toHaveBeenCalledTimes(1);
    expect(T.sende.mock.calls[0][0]).toMatchObject({ an: "ma:m1", typ: "erinnerung" });
    expect(T.logEreignis).toHaveBeenCalledTimes(1);
    expect(rueckgaengigPlan(lauf)[0].art).toBe("gegenmeldung");
  });
  it("chaque geste refuse sans le droit (proposé : non ; cliqué quand même : refus kein_recht)", () => {
    const profile = Object.keys(DROLE_LABEL);
    for (const [id, z] of Object.entries(AUFTRAG_ZEILEN)) {
      const ohne = z.recht === "mitarbeiter" ? "chefin" : z.recht ? profile.find((p) => !ansichtenVon(p).includes(z.recht)) : null;
      const kontexte = [null, { drole: null, person: null }, ...(ohne ? [{ drole: ohne, person: { name: "Test" } }] : [])];
      for (const k of kontexte) {
        expect(darfAuftrag(id, k), `${id} ${k && k.drole}`).toBe(false);
        expect(gesteBefehl({ art: "auftrag", auftrag: id, lesart: {} }, { kontext: k, tueren: tuerenSpion() }).refus, id).toMatchObject({ code: "kein_recht" });
      }
    }
    // la vue du domaine compte aussi : « Erinnern » d'un Tankbeleg sans la vue Kraftstoff
    const lnb = { drole: "lnb", person: { name: "Test" } };
    expect(gesteBefehl({ art: "auftrag", auftrag: "erinnern", lesart: { verb: "erinnere" }, ansicht: "fuel" }, { kontext: lnb }).refus.code).toBe("kein_recht");
    const w = welt();
    expect(auftragVorschlaege({ art: "wissen", domain: "kraftstoff_belege", gemessen: true, zeilen: [{ text: "x" }] }, { kontext: lnb, welt: w })).toEqual([]);
    // « Als Szenario speichern » : bureau avec Lage seulement
    expect(gesteVoll({ art: "auftrag", szenario: { art: "vertretung", eingaben: {} } }, { kontext: { drole: null, person: { name: "x" } } }).refus.code).toBe("kein_recht");
  });
});

describe("④ « Was wäre wenn » : la chaîne en heures et le simulateur commun", () => {
  // J3 (13.12) : l'ordre de la propriétaire veut les heures d'une personne nommée qui fait défaut — la personne n'est plus
  // laissée à FACH.SIMULATION sous la clé (sauf sans la vue « plan ») ; voir j3-josan-voll.test.js.
  it("lit un profil, une Baustelle ou une personne (J3) ; sans la vue plan, la personne reste à FACH.SIMULATION", () => {
    const w = welt();
    expect(szenarioErkennen("Was wäre, wenn die Einsatzleitung ausfällt?", w)).toEqual({ art: "profil", profil: "einsatzleiter" });
    expect(szenarioErkennen("Was wäre wenn Bahnhof Muster stoppt?", w)).toEqual({ art: "baustelle", baustelle: "Bahnhof Muster" });
    expect(szenarioErkennen("Was wäre, wenn Max Muster ausfällt?", w)).toEqual({ art: "person", person: "Max Muster" });
    expect(szenarioErkennen("Die Einsatzleitung fällt aus", w)).toBeNull();
    expect(frageStellen("Was wäre, wenn Max Muster ausfällt?", CHEFIN, w).frage).toBe("wissen:zwilling_szenario");
    expect(frageStellen("Was wäre, wenn Max Muster ausfällt?", { drole: null, person: { name: "Muster Anna", maId: "m3" } }, w).frage).toBe("simulation");
  });
  it("un profil : les heures de ses maillons, puis la lecture du simulateur et le geste « Als Szenario speichern »", async () => {
    const w = welt();
    const e = frageStellen("Was wäre, wenn die Einsatzleitung ausfällt?", CHEFIN, w);
    expect(e.frage).toBe("wissen:zwilling_szenario");
    expect(e.antwort.kopf).toMatch(/^Ausfall Einsatzleitung: [\d,]+ Std\. der Kette der Stunde .*laufen über die Glieder Geplant, Bestätigt, Durchgeführt/);
    expect(e.antwort.zeilen.map((z) => z.text).join("\n")).toMatch(/Geplant: [\d,]+ Std\. laufen durch dieses Glied/);
    const kopfStd = Number(/: ([\d,]+) Std\./.exec(e.antwort.kopf)[1].replace(",", "."));
    const gliedStd = e.antwort.zeilen.map((z) => /^\w+: ([\d,]+) Std\./.exec(z.text)).filter(Boolean).map((m) => Number(m[1].replace(",", ".")));
    expect(kopfStd).toBe(Math.max(...gliedStd));   // les mêmes heures traversent trois maillons : jamais additionnées
    expect(e.antwort.szenario.eingaben).toEqual({ abwesend: ["einsatzleiter"], vertretung: {} });
    const rpc = vi.fn(async (name, args) => {
      expect(name).toBe("zwilling_szenario_vorschau");
      expect(args).toEqual({ p_art: "vertretung", p_eingaben: { abwesend: ["einsatzleiter"], vertretung: {} } });
      return { art: "vertretung", heute: { je_profil: { einsatzleiter: 80, teamleiter: 40 }, ohne_empfaenger: 0 }, simuliert: { je_profil: { einsatzleiter: 0, teamleiter: 60 }, ohne_empfaenger: 12 } };
    });
    const e2 = await szenarioNachrechnen(e, { rpc });
    expect(rpc).toHaveBeenCalledTimes(1);
    const text = e2.antwort.zeilen.map((z) => z.text).join("\n");
    expect(text).toMatch(/12 Punkte hätten keinen Empfänger mehr \(heute 0\)/);
    expect(text).toMatch(/Teamleiter bekäme 60 statt 40 Punkte/);
    const f = formulieren(e2, "de");
    const g = f.gesten.find((x) => x.art === "auftrag");
    expect(g.text).toBe("Als Szenario speichern");
    // le geste → un befehl ; rien n'est écrit avant « Ja »
    const save = vi.fn(async () => ({ id: "sz1", ergebnis: {} }));
    const T = tuerenSpion();
    const r = gesteVoll(g, { tueren: T, kontext: CHEFIN, welt: w });
    expect(r.befehl.auftrag.schritte[0]).toMatchObject({ porte: SZENARIO_TUER, args: { modus: "entwurf", art: "vertretung" } });
    const lauf = await auftragAusfuehren(r.befehl.auftrag, { akteur: { name: "Muster Chefin" }, tueren: mitVollTueren(T, { rpc: save }), speicher: null });
    expect(lauf.ok).toBe(true);
    expect(save.mock.calls[0][0]).toBe("zwilling_szenario_speichern");
    expect(rueckgaengigPlan(lauf)[0]).toMatchObject({ art: "widerruf", porte: "szenarioVerwerfen" });
  });
  it("un refus du simulateur se dit en allemand, sans message technique", () => {
    const e = frageStellen("Was wäre, wenn die Lohnbuchhaltung ausfällt?", CHEFIN, welt());
    const e2 = szenarioMitVorschau(e, { fehler: true, code: "55000" }, { refusText: () => "Der Regler ist gerade ausgeschaltet." });
    expect(e2.antwort.zeilen.at(-1).text).toBe("Gemeinsamer Simulator: Der Regler ist gerade ausgeschaltet.");
    expect(e2.antwort.auftraege).toBeUndefined();
  });
  // J3 (13.12) : le simulateur commun connaît désormais « baustelle_stopp » — la limite d'hier (« noch keine Baustellen »,
  // pas d'enregistrement) est levée par l'ordre ; le détail est dans j3-josan-voll.test.js.
  it("une Baustelle : les heures du plan qui tombent, puis le simulateur commun (baustelle_stopp)", () => {
    const e = frageStellen("Was wäre wenn Gleis Beispiel stoppt?", CHEFIN, welt());
    expect(e.antwort.kopf).toMatch(/^Stopp Gleis Beispiel: [\d,]+ Std\. der Kette der Stunde fallen/);
    expect(e.antwort.grenze).toMatch(/nur als Übung/);
    expect(e.antwort.szenario).toMatchObject({ art: "baustelle_stopp", rechnen: true });
  });
  it("profilStunden : les heures arrivées au maillon d'avant", () => {
    const k = { glieder: [{ nr: 1, profil: "projektmanager", gemessen: true, wirksam: 40 }, { nr: 2, profil: "einsatzleiter", label: "Geplant", gemessen: true, wirksam: 30 }] };
    expect(profilStunden(k, "einsatzleiter")).toEqual([{ nr: 2, label: "Geplant", stunden: 40 }]);
  });
  it("sans la Lage : refus, avec la boîte Relais d'hier", () => {
    expect(szenarioStellen("Was wäre, wenn die Verwaltung ausfällt?", { drole: null, person: { name: "x" } }, welt()).refus.code).toBe("kein_recht");
  });
});

describe("⑤ Vorausblick : ce qui manquait", () => {
  it("documents, types et Schulungen passent à la prévision ; ce qui manque encore est nommé", () => {
    const w = welt({ zVorausblickVoll: { maDokumente: [], dokumentTypen: [], schulungen: [] } });
    expect(Object.keys(vorausblickZusatz(w)).sort()).toEqual(["dokumentTypen", "maDokumente", "schulungen"]);
    expect(teilweiseText({ stand: "teilweise", fehlend: ["verf", "qualis"] })).toBe("Die Vorschau rechnet ohne: Verfügbarkeit, Nachweise (auf diesem Gerät nicht geladen oder nicht in deinem Bereich).");
  });
});

describe("⑥ clé éteinte = Wily voll d'aujourd'hui, au caractère près", () => {
  it("chaque crochet rend son entrée", () => {
    setzen({ ...AN });
    const e = { erkannt: true, frage: "wissen:kf_ln", antwort: { art: "wissen", domain: "kf_ln", gemessen: true, zeilen: [{ text: "x" }] } };
    expect(mitAuftragGesten(e, { kontext: CHEFIN, welt: welt() })).toBe(e);
    const b = { auftrag: { id: "erinnern", stufe: "ausfuehren", schritte: [] } };
    expect(vollBefehl(b, { welt: welt() })).toBe(b);
    const T = tuerenSpion();
    expect(mitVollTueren(T)).toBe(T);
    expect(auftragVorWissen(e, "Erinnere Max Muster")).toBe(false);
    expect(szenarioStellen("Was wäre, wenn die Einsatzleitung ausfällt?", CHEFIN, welt())).toBeNull();
    expect(vorausblickZusatz(welt({ zVorausblickVoll: { maDokumente: [], dokumentTypen: [] } }))).toEqual({});
  });
  it("szenarioNachrechnen : aucun appel", async () => {
    setzen({ ...AN });
    const rpc = vi.fn();
    expect(await szenarioNachrechnen({ antwort: { szenario: { rechnen: true } } }, { rpc })).toBeNull();
    expect(rpc).not.toHaveBeenCalled();
  });
  it("Faktenraum + formulierung : la même sortie que la base d'aujourd'hui, question par question", async () => {
    const schreiben = process.env.Z1_FIXTURE_SCHREIBEN === "1";
    const base = schreiben ? {
      karte: await import(/* @vite-ignore */ `${BASE}/lib/schalterKarte.js`), flag: await import(/* @vite-ignore */ `${BASE}/data/backendFlag.js`),
      f: await import(/* @vite-ignore */ `${BASE}/lib/assistent/faktenraum.js`), form: await import(/* @vite-ignore */ `${BASE}/lib/assistent/formulierung.js`),
    } : null;
    const fixture = schreiben ? {} : JSON.parse(readFileSync(FIXTURE, "utf8"));
    const aus = { ...AN };
    setzen(aus); if (base) { base.karte.schalterLeserSetzen(() => aus); base.flag._readFromFuerBank(aus); }
    const fragen = ["Welche LN fehlen?", "Welche Tankbelege fehlen noch?", "Was wäre, wenn die Einsatzleitung ausfällt?", "Was wäre wenn Gleis Beispiel stoppt?",
      "Was wäre, wenn Max Muster ausfällt?", "Was droht?", "Was kommt?", "Wo verlieren wir diese Woche Stunden?", "Was ist offen?", "Was kannst du?",
      "Fehlende Unterkünfte?", "Welche Schichten sind unbesetzt?", "Erinnere Max Muster an den Tankbeleg", "Ich bin krank", "Ordne das Fahrzeug zu",
      "Bereite die Unterkunft in Bahnhof Muster vor", "Welche Fahrzeuge haben wir?", "Wie steht der Monatsabschluss?", "Projekte?", "Was blockiert den Monatsabschluss?"];
    const kontexte = [CHEFIN, { drole: "unterkunft", person: { name: "Test" } }, { drole: "lnb", person: { name: "Test" } }, { drole: null, person: { name: "Muster Anna", maId: "m3" } }];
    let n = 0;
    for (const k of kontexte) for (const q of fragen) {
      const w = welt({ zVorausblickVoll: { maDokumente: [], dokumentTypen: [], schulungen: [] } });
      const neu = formulieren(mitAuftragGesten(frageStellen(q, k, w), { kontext: k, welt: w }), "de");
      const schluessel = `${k.drole} · ${q}`;
      if (base) fixture[schluessel] = JSON.stringify(base.form.formulieren(base.f.frageStellen(q, k, welt()), "de"));
      if (q === "Was kannst du?") { expect(neu.vorschlagTitel, schluessel).toBe("Zum Beispiel"); n += 1; continue; }   // S5 24.12 (Chef) : kurze Antwort, geprüft in wily-1224/hilfe.test.js
      expect(JSON.stringify(neu).replaceAll("Wily", "Josan"), schluessel).toBe(fixture[schluessel]);   // WILY-1224 : seul le nom de l'assistant a changé
      n += 1;
    }
    expect(n).toBe(80);
    if (base) writeFileSync(FIXTURE, `${JSON.stringify(fixture, null, 0).replace(/","/g, '",\n"')}\n`);
  }, 120000);
});
