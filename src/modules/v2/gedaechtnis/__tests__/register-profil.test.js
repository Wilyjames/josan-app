// V2 · L6 · vague 2 — registre réel (forme), trace Autopilot, mémoire PAR PROFIL (§15.1, §14.5), leçon (§15.2),
// assistant (§15.3 logique), intérêt (§18.6). Données INVENTÉES de même forme que la prod ; aucun nom réel.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { registerLesen, spurLesen, profilVon, BEREICH_PROFIL, STANDARD_PROFIL, REGISTER_SCHLUESSEL, GESCHLOSSEN, PROFILE } from "../lesen/register.js";
import { profilGedaechtnis, registerStufe, TITEL } from "../profil.js";
import { lektionAnlegen, schwelleAnpassen } from "../lektion.js";
import { absichtErkennen, frageTyp, antwortRahmen, anwendungPruefen, kontextBehalten, nachEntscheidungAntworten, FRAGETYPEN } from "../assistent.js";
import { nutzenMessen, INDIKATOREN } from "../nutzen.js";
import * as TA from "../../dossier/entscheidung.js";

const quelle = (rel) => readFileSync(resolve(__dirname, rel), "utf8");
const ENT = quelle("../../../statistik/entscheidungen.js");
const WIRT = quelle("../../../statistik/wirtschaft.js");
const SPUR_SQL = quelle("../../../../../supabase/migrations/20261214130000_autopilot_planung.sql");
const TAUSCH_SQL = quelle("../../../../../supabase/migrations/20261214130100_autopilot_planung_tausch.sql");
const T = (iso) => Math.floor(Date.parse(iso) / 60000);
const NAME = "Testperson Alpha";   // un texte libre de forme « nom » : il ne doit JAMAIS ressortir

const v = (status, ts, notiz) => ({ status, ts, von: NAME, ...(notiz ? { notiz } : {}) });
const REGISTER = { entscheidungen: [
  { id: "e1", baustelle: "Baustelle Test 1", problem: "p", massnahme: "m", verantwortlich: NAME, bereich: "kraftstoff", potenzialKosten: 400, potenzialErloes: 0, status: "Vorgeschlagen", erreicht: null, wirkung: null, verlauf: [v("Vorgeschlagen", "2026-12-01T08:00:00Z")], ts: "2026-12-01T08:00:00Z" },
  { id: "e2", baustelle: "Baustelle Test 2", problem: "p", massnahme: "m", verantwortlich: "dispo:einsatzleiter", bereich: "sonstiges", potenzialKosten: 0, potenzialErloes: 300, status: "Umgesetzt", erreicht: null, wirkung: null, verlauf: [v("Vorgeschlagen", "2026-12-01T08:00:00Z"), v("Umgesetzt", "2026-12-03T08:00:00Z")], ts: "2026-12-01T08:00:00Z" },
  { id: "e3", baustelle: "Baustelle Test 3", problem: "p", massnahme: "m", verantwortlich: NAME, bereich: "sonstiges", potenzialKosten: 1000, status: "Wirkung bestätigt", erreicht: 700, wirkung: { urteil: "Wirkung bestätigt", quote: 70 }, verlauf: [v("Vorgeschlagen", "2026-12-01T08:00:00Z"), v("Wirkung bestätigt", "2026-12-10T08:00:00Z", "gemessen (Testdaten)")], ts: "2026-12-01T08:00:00Z" },
  { id: "e4", baustelle: "Baustelle Test 4", problem: "p", massnahme: "m", verantwortlich: NAME, bereich: "lohn", potenzialKosten: 999, status: "Umgesetzt", verlauf: [], ts: "2026-12-01T08:00:00Z" },
  { id: "e5", verantwortlich: NAME, bereich: "unterkunft", status: "Abgelehnt", verlauf: [], ts: "2026-12-02T08:00:00Z" },
  { id: "x y z !", status: "Umgesetzt" },
] };
const SPUR = [
  { id: 1, am: "2026-12-14T06:00:00Z", art: "planungsfall_erinnert", grund: "Planungsfall offen — automatisch erinnert, bis die Einsatzleitung ihn klärt", profil: "dispo:einsatzleiter", anzahl: 6, objekt: null },
  { id: 2, am: "2026-12-14T09:00:00Z", art: "tausch_umgesetzt", grund: "Schichttausch genehmigt — automatisch im Plan eingetragen", profil: "dispo:einsatzleiter", anzahl: 1, objekt: "antrag-17" },
  { id: 3, am: "2026-12-15T09:00:00Z", art: "tausch_umgesetzt", grund: "…", profil: "dispo:einsatzleiter", anzahl: 1, objekt: "antrag-18" },
];

describe("lecteur du registre réel (forme de statistik/entscheidungen.js, lue sans import)", () => {
  it("clé, routage par domaine, statuts clos = le texte source", () => {
    expect(ENT).toContain(`export const ENTSCHEIDUNG_KEY = "${REGISTER_SCHLUESSEL}";`);
    expect(ENT.replace(/\s+/g, " ")).toContain(`const BEREICH_DROLE = { kraftstoff: "${BEREICH_PROFIL.kraftstoff}", fuhrpark: "${BEREICH_PROFIL.fuhrpark}", unterkunft: "${BEREICH_PROFIL.unterkunft}", lohn: "${BEREICH_PROFIL.lohn}" };`);
    expect(ENT).toContain(`|| BEREICH_DROLE[clean(daten.bereich)] || "${STANDARD_PROFIL}"`);
    const m = WIRT.match(/export const ENTSCHEIDUNG_GESCHLOSSEN = \[([^\]]*)\]/);
    expect([...m[1].matchAll(/"([^"]+)"/g)].map((x) => x[1])).toEqual([...GESCHLOSSEN]);
    for (const p of PROFILE) expect(ENT).toMatch(new RegExp(`"(dispo:)?${p}"`));   // chaque profil connu vient du code de routage
  });
  it("assaini : aucun nom, aucun chantier, aucun texte libre ; la paie (bereich lohn) n'est PAS lue ; id illisible écarté", () => {
    const r = registerLesen(REGISTER);
    expect(r.gelesen).toBe(true);
    expect(r.entscheidungen.map((e) => e.id)).toEqual(["e1", "e2", "e3", "e5"]);
    expect(r.lohnNichtGelesen).toBe(1);
    expect(r.unlesbar).toBe(1);
    const json = JSON.stringify(r);
    for (const verboten of [NAME, "Baustelle Test", "gemessen (Testdaten)", "999"]) expect(json).not.toContain(verboten);
    expect(r.text).toBe("4 Entscheidungen gelesen · 1 aus dem Lohnbereich nicht gelesen · 1 unlesbar");
    expect(registerLesen(null)).toMatchObject({ gelesen: false, text: "Entscheidungsregister nicht gelesen" });
    expect(registerLesen("{kaputt").gelesen).toBe(false);
  });
  it("profil : « dispo:<rolle> » ou rôle connu, sinon la règle de routage — jamais le texte d'une personne", () => {
    expect(profilVon({ verantwortlich: NAME, bereich: "kraftstoff" })).toEqual({ profil: "kraftstoff", herkunft: "bereich" });
    expect(profilVon({ verantwortlich: "dispo:einsatzleiter" })).toEqual({ profil: "einsatzleiter", herkunft: "verantwortlich" });
    expect(profilVon({ verantwortlich: NAME })).toEqual({ profil: "einsatzleiter", herkunft: "standard" });
    expect(profilVon({ verantwortlich: "dispo:inconnu" }).profil).toBe("einsatzleiter");
  });
  it("trace Autopilot : forme des migrations 130000/130100 ; `grund` non repris ; Glocken ≠ Fälle", () => {
    expect(SPUR_SQL).toMatch(/insert into public\.autopilot_planung_spur \(art, grund, profil, anzahl\)\s*values \('planungsfall_erinnert'/);
    expect(TAUSCH_SQL).toContain("values ('tausch_umgesetzt', 'Schichttausch genehmigt — automatisch im Plan eingetragen', 'dispo:einsatzleiter', 1, p_objekt)");
    const s = spurLesen(SPUR);
    expect(s.eintraege).toHaveLength(3);
    expect(JSON.stringify(s)).not.toContain("automatisch erinnert");
    expect(s.eintraege[0]).toEqual({ id: 1, am: T("2026-12-14T06:00:00Z"), art: "planungsfall_erinnert", profil: "einsatzleiter", anzahl: 6, objekt: null });
    expect(spurLesen(undefined).gelesen).toBe(false);
  });
});

describe("§15.1 · « Was du entschieden hast und was daraus wurde », PAR PROFIL", () => {
  it("un clic sans exécution ne reçoit aucun gain ; « Umgesetzt » = gemeldet, jamais belegt ; un résultat saisi reste gemeldet", () => {
    expect(registerStufe({ status: "Entschieden" })).toMatchObject({ stufe: "vorschlag_offen", gewinn: null });
    expect(registerStufe({ status: "Umgesetzt" })).toMatchObject({ stufe: "ausfuehrung_gemeldet", ausfuehrung: "gemeldet", gewinn: null });
    expect(registerStufe({ status: "Wirkung bestätigt", geld: { erreicht: 700 } })).toMatchObject({ stufe: "ergebnis_gemeldet", gewinn: null });
    expect(registerStufe({ status: "??" }).stufe).toBe("nicht_gelesen");
  });
  it("profils séparés, actes automatiques comptés, aucun gain attribué, aucune donnée personnelle", () => {
    const g = profilGedaechtnis({ register: registerLesen(REGISTER), spur: spurLesen(SPUR) });
    expect(Object.keys(g.profile).sort()).toEqual(["einsatzleiter", "kraftstoff", "verwaltung"]);
    const el = g.profile.einsatzleiter;
    expect(el).toMatchObject({ titel: TITEL, entscheidungen: 2, offen: 0, gemeldetUmgesetzt: 2, ergebnisGemeldet: 1, geschlossen: 1, zugeschriebenerGewinn: null });
    expect(el.geld).toMatchObject({ geplant: 1300, gemeldetErreicht: 700 });
    expect(el.automatisch.planungsfall_erinnert).toMatchObject({ anzahl: 6, einheit: "Glocken", faelle: "nicht gemessen" });
    expect(el.automatisch.tausch_umgesetzt).toMatchObject({ anzahl: 2, faelle: 2 });
    expect(el.saetze).toEqual([
      "Du hattest 2 Entscheidungen im Register: 0 offen, 0 abgelehnt, 2 als umgesetzt gemeldet.",
      "Umgesetzt hast du gemeldet — kein Modul hat die Ausführung bestätigt.",
      "Für 1 hast du ein Ergebnis erfasst (zusammen 700 €, nur mit Geldsicht sichtbar).",
      "Von allein: Erinnerungen zu offenen Planungsfällen · 6 Glocken · Fälle nicht gemessen.",
      "Von allein: Schichttausch automatisch eingetragen · 2 Anträge · 2 Fälle.",
      "Kein Gewinn zugeschrieben: dafür fehlt eine belegte Ausführung mit gemessener Wirkung.",
    ]);
    expect(g.profile.verwaltung).toMatchObject({ entscheidungen: 1, abgelehnt: 1, geld: { geplant: "nicht gemessen", gemeldetErreicht: "nicht gemessen" } });
    expect(g.profile.chefin).toBeUndefined();   // la seule décision « chefin » était en paie : non lue
    expect(JSON.stringify(g)).not.toContain(NAME);
  });
  it("rien de lu → « nicht gelesen », jamais un faux 0", () => {
    const g = profilGedaechtnis({});
    expect(g.gelesen).toBe(false);
    expect(g.text).toBe("Entscheidungsregister nicht gelesen · Autopilot-Spur nicht gelesen");
    const nurSpur = profilGedaechtnis({ spur: spurLesen(SPUR) }).profile.einsatzleiter.saetze;
    expect(nurSpur[0]).toBe("Deine Entscheidungen: nicht gelesen.");
  });
  it("période : seules les décisions et traces de la période", () => {
    const g = profilGedaechtnis({ register: registerLesen(REGISTER), spur: spurLesen(SPUR), zeitraum: { von: T("2026-12-15T00:00:00Z"), bis: T("2026-12-16T00:00:00Z") } });
    expect(g.profile.einsatzleiter.entscheidungen).toBe(0);
    expect(g.profile.einsatzleiter.automatisch.tausch_umgesetzt.anzahl).toBe(1);
  });
});

describe("§15.2 · la fiche d'une leçon", () => {
  it("non clos et sans donnée ne deviennent pas des succès ; dispersion seulement avec assez de cas ; responsable = profil", () => {
    const f = lektionAnlegen({ frage: "Senkt eine frühere Transportbestätigung kurzfristige Umplanungen bei Nachtabfahrten?", vorfall: "Nachtabfahrt",
      bedingungen: ["Zeitfenster", "Standorttyp", "Transport"], aktion: "Transport früher bestätigen", verantwortlich: "einsatzleiter", revisionAm: T("2027-03-01T00:00:00Z"),
      faelle: [{ id: "f1", abgeschlossen: true, guenstig: true, minuten: 60 }, { id: "f2", abgeschlossen: true, guenstig: false, minuten: 0 }, { id: "f3", abgeschlossen: false, guenstig: true },
        { id: "f4", abgeschlossen: true, guenstig: null }, { id: "f5", abgeschlossen: true, guenstig: true, vergleichbar: false, grund: "ruhigere Woche" }] });
    expect(f).toMatchObject({ auswertbar: 2, guenstig: 1, unguenstig: 1, vollstaendig: true, verantwortlich: "einsatzleiter" });
    expect(f.ausgeschlossen).toEqual([{ id: "f3", grund: "nicht abgeschlossen" }, { id: "f4", grund: "ohne Daten" }, { id: "f5", grund: "ruhigere Woche" }]);
    expect(f.text).toBe("2 auswertbare Fälle · 1 ungünstig · 3 ausgeschlossen · Wirkung im Median 0,5 Std. · Streuung nicht gemessen (zu wenige Fälle)");
    expect(lektionAnlegen({ verantwortlich: NAME }).verantwortlich).toBeNull();
    expect(lektionAnlegen({}).fehlt).toEqual(["frage", "vorfall", "aktion", "bedingungen", "verantwortlich", "revisionAm"]);
    expect(lektionAnlegen({ faelle: [] }).effekt).toBe("nicht gemessen");
  });
  it("seuil : rejoué puis observé ; ancienne valeur gardée ; jamais adopté seul", () => {
    expect(schwelleAnpassen({ alt: 0.5, neu: 0.6 })).toMatchObject({ stand: "vorschlag", autonomErlaubt: false });
    expect(schwelleAnpassen({ alt: 0.5, neu: 0.6, nachgespielt: { faelle: 12, besser: 7, schlechter: 2 } }).stand).toBe("nachgespielt");
    const b = schwelleAnpassen({ alt: 0.5, neu: 0.6, nachgespielt: { faelle: 12 }, beobachtet: { faelle: 4 } });
    expect(b).toMatchObject({ stand: "beobachtet", altWert: 0.5, neuWert: 0.6, autonomErlaubt: false, naechsterSchritt: "Übernahme nach den Stufen der Selbstständigkeit — ein Mensch entscheidet" });
  });
});

describe("§15.3 · Josan-Assistent, logique seulement", () => {
  it("trois intentions distinctes", () => {
    expect(absichtErkennen("Warum sinken die Bestätigungen?")).toBe("frage");
    expect(absichtErkennen("Was wäre wenn der Fahrer fehlt?")).toBe("uebung");
    expect(absichtErkennen("Schick die Erinnerung jetzt")).toBe("anwendung"); expect(absichtErkennen("Üben wir das mal")).toBe("uebung"); expect(absichtErkennen("Eine Übung bitte")).toBe("uebung");
  });
  it("les six types du tableau §15.3", () => {
    expect(FRAGETYPEN).toHaveLength(6);
    expect(frageTyp("Kann ich diese Baustelle am Montag annehmen?").typ).toBe("baustelle_annehmen");
    expect(frageTyp("Warum sinken die Bestätigungen?").typ).toBe("bestaetigungen_sinken");
    expect(frageTyp("Welche Entscheidungen muss ich vor 18 Uhr treffen?").typ).toBe("entscheidungen_vor");
    expect(frageTyp("Wenn der Fahrer ausfällt, wer kommt noch pünktlich?").typ).toBe("fahrer_faellt_aus");
    expect(frageTyp("Wo soll ich investieren, um die meisten Stunden zu halten?").typ).toBe("investition");
    expect(frageTyp("Was ist nach meiner Entscheidung passiert?").typ).toBe("nach_entscheidung");
    expect(frageTyp("Wie ist das Wetter?")).toBeNull();
  });
  it("cadre : date, périmètre, source, calcul, manques, action ; un chiffre sans source moteur est retiré, jamais inventé", () => {
    const r = antwortRahmen({ datum: T("2026-12-16T10:00:00Z"), umfang: "KW 51", quelle: "Plan", rechnung: "Bedarf gegen Zusagen",
      zahlen: [{ name: "Fehlende Tage", wert: 53, einheit: "Tage", quelle: "motor" }, { name: "Preis", wert: 1200, quelle: "assistent" }] });
    expect(r.zahlen).toHaveLength(1);
    expect(r.fehlendeDaten).toEqual(["Preis: keine Quelle im Fachmodul"]);
    expect(r.vollstaendig).toBe(true);
    expect(r.ausgefuehrt).toBe(false);
    expect(antwortRahmen({})).toMatchObject({ datum: "nicht gelesen", umfang: "nicht gelesen", quelle: "nicht gelesen", rechnung: "nicht gelesen", vollstaendig: false });
  });
  it("même circuit d'autorisation que l'écran métier ; même autorisé, rien n'est exécuté ; paie toujours humaine", () => {
    expect(anwendungPruefen("frage", {}, {})).toMatchObject({ erlaubt: false, ausgefuehrt: false, text: "Nur eine Frage — nichts wird ausgeführt" });
    expect(anwendungPruefen("uebung", {}, {}).text).toBe("Übung auf einer Kopie — nichts wird wirklich geändert");
    const lohn = anwendungPruefen("anwendung", { id: "lohn:abrechnen", domaene: "plan" }, {});
    expect(lohn).toMatchObject({ erlaubt: false, ausgefuehrt: false });
    expect(lohn.text).toMatch(/Lohn/);
  });
  it("contexte gardé seulement pour les objets encore autorisés", () => {
    expect(kontextBehalten({ objekte: [{ id: "a" }, { id: "b" }] }, ["b"])).toEqual({ objekte: [{ id: "b" }], entfernt: 1 });
  });
  it("type 6 : relit le dossier (T-A) par niveaux de preuve, sans gain", () => {
    let d = TA.dossierOeffnen({ mandat: { objekt: "Test (Testdaten)", verantwortlich: "dispo:einsatzleiter" }, ausgang: { stichtag: T("2026-12-14T08:00:00Z") } });
    d = TA.operationPlanen(d, { schritt: "erinnern:1", modul: "planung", geste: "autopilot:plan_1214" }).dossier;
    const a = nachEntscheidungAntworten({ dossier: d, jetzt: T("2026-12-16T10:00:00Z") });
    expect(a.beweis.zugeschriebenMinuten).toBeNull();
    expect(a.rahmen.aktion).toEqual({ text: "1 offener Schritt ansehen", geste: null });
    expect(a.text).toBe("ohne belegte Ausführung · kein Gewinn zugeschrieben · 1 offen");
  });
});

describe("§18.6 · mesurer l'intérêt pour Josan", () => {
  it("dix indicateurs ; ce qui n'est pas mesurable reste « nicht gemessen » avec la donnée manquante ; sans référence, pas de comparaison", () => {
    expect(INDIKATOREN).toHaveLength(10);
    const n = nutzenMessen({});
    expect(n.referenz).toBe("ohne Referenzzeitraum");
    expect(n.indikatoren.every((i) => i.wert === "nicht gemessen" && i.fehlt.length > 0)).toBe(true);
  });
  it("mesures partielles à partir de la mémoire : trace, registre, prévisions", () => {
    const n = nutzenMessen({ referenz: { von: 0, bis: 10, beschrieben: "KW 40–47 (Testdaten)" }, spur: spurLesen(SPUR), register: registerLesen(REGISTER),
      prognoseFaelle: [{ prognose: 100, ist: 96, referenz: 90 }, { prognose: 50, ist: null, grund: "nicht reif" }], dossiers: [] });
    const i = Object.fromEntries(n.indikatoren.map((x) => [x.key, x]));
    expect(n.vergleich).toBe("möglich");
    expect(i.autopilot).toMatchObject({ stand: "teilweise", wert: { akte: 2, glocken: 6 } });
    expect(i.wirtschaft.wert).toMatchObject({ entscheidungen: 4, abgeglichen: 1, abweichung: -300 });
    expect(i.wirtschaft.fehlt).toContain("Lohnbereich nicht gelesen");
    expect(i.prognosen).toMatchObject({ stand: "gemessen", wert: { mae: 4, bias: 4, auswertbar: 1, ausgegeben: 2 } });
    expect(i.erinnerungen).toMatchObject({ stand: "nicht gemessen", fehlt: ["Keine Dossiers im Zeitraum"] });   // dossiers: [] → jamais « teilweise » avec 0
    expect(i.planstabilitaet.wert).toBe("nicht gemessen");
  });
});
