// V2 · L6 · décision ↔ acte ↔ résultat (§15.1, §3.2 E, §14.7), recettes R21, R56, R20, R24. Données fictives.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { beweisLesen, hebelBewerten, nachfassZaehlen, einmalJeSchluessel } from "../beweis.js";
import * as TA from "../../dossier/entscheidung.js";
import * as V from "../dossierBezug.js";
import { gedaechtnisDossier, REGISTER_STATUS, registerAussage } from "../kette.js";
import { wertZumZeitpunkt, wocheZumZeitpunkt, zeileAlsFakten, wochenRejeu } from "../nachspielen.js";
import { prognose, prognoseGegenIst } from "../../zeit/zeitachse.js";

// Vague 2 : AUCUN import du code de l'app (regelschleife.js et statistik/wirtschaft.js tirent la paie par chaîne transitive).
// La concordance se vérifie sur le TEXTE source, lu sans l'exécuter.
const quelle = (rel) => readFileSync(resolve(__dirname, rel), "utf8");
const SCHLEIFE = quelle("../../../zwillingRegler/q1Konzept/regelschleife.js");
const WIRTSCHAFT = quelle("../../../statistik/wirtschaft.js");

const H = 60;
const T = (iso) => Math.floor(Date.parse(iso) / 60000);
/** Un dossier de T-A (vrai code), une opération par schritt ; `antwort` : "bestaetigt" | "gesendet" | null (planifiée). */
function dossierMit(schritte = []) {
  let d = TA.dossierOeffnen({ mandat: { objekt: "Bestätigungen KW 51 (Testdaten)", verantwortlich: "dispo:einsatzleiter" }, ausgang: { stichtag: T("2026-12-14T08:00:00Z") } });
  for (const x of schritte) {
    d = TA.operationPlanen(d, { schritt: x.schritt, modul: "planung", geste: "autopilot:plan_1214", ziel: x.ziel || "" }).dossier;
    const k = TA.operationsSchluessel(d.id, x.schritt);
    if (x.antwort) d = TA.antwortEmpfangen(d, { schluessel: k, status: "gesendet", zeit: T(x.zeit || "2026-12-14T09:00:00Z") }).dossier;
    if (x.antwort === "bestaetigt") d = TA.antwortEmpfangen(d, { schluessel: k, status: "bestaetigt", antwortId: `a-${x.schritt}`, zeit: T(x.zeit || "2026-12-14T09:01:00Z") }).dossier;
  }
  return d;
}

describe("alignement sur T-A (v2/dossier/entscheidung.js)", () => {
  it("mêmes ids et mêmes champs : l'adaptateur réexporte T-A, n'ajoute que des lectures", () => {
    expect(V.operationsId).toBe(TA.operationsId);
    expect(V.operationsSchluessel).toBe(TA.operationsSchluessel);
    expect(V.entscheidungsId).toBe(TA.entscheidungsId);
    const d = dossierMit([{ schritt: "erinnern:1", antwort: "bestaetigt", ziel: "s1" }]);
    const o = d.operationen[0];
    expect(o.id).toMatch(/^op-[0-9a-f]{16}$/);
    expect(o.schluessel).toBe(`v2:${d.id}:erinnern:1`);
    expect(V.gehoertZu(d, o)).toBe(true);
    expect(V.istBelegt(o)).toBe(true);
    expect(V.belegtZeit(o)).toBe(T("2026-12-14T09:01:00Z"));
    expect(Object.keys(o).sort()).toEqual(["abhaengig", "antworten", "art", "extern", "geste", "id", "modul", "nurMensch", "schluessel", "schritt", "status", "versuche", "ziel"]);
    expect(V.istBelegt(dossierMit([{ schritt: "x", antwort: "gesendet" }]).operationen[0])).toBe(false);
    expect(V.istBelegt(dossierMit([{ schritt: "x" }]).operationen[0])).toBe(false);
  });
});

describe("R21 · Hebel starten sans changement, puis confirmations spontanées", () => {
  const aus = [{ regel: "r1", optionen: [{ text: "Jetzt lösen" }, { text: "Bestätigung nachfassen", view: "unbest", katalog: "k1", gewicht: 2, wirkung: { direkt: [3], quer: [] } }] }];
  // l'état que regelschleife.js:85 schleifeStarten puis :69 schleifeSchritt produisent (écart 20 → 12 Std.), en données
  const s2 = { stand: "wirkt", glied: 3, luecke: 12, start_luecke: 20, hebel: aus[0].optionen[1], gestartet: "2026-12-14T08:05:00.000Z",
    versucht: [], messungen: [{ zeit: "2026-12-14T08:05:00.000Z", luecke: 20 }, { zeit: "2026-12-14T12:00:00.000Z", luecke: 12 }] };

  it("la boucle réelle (regelschleife.js, texte source) passe à « wirkt » dès que l'écart baisse sous l'écart de départ", () => {
    expect(SCHLEIFE).toContain('if (l < v.start_luecke) return { ...v, stand: "wirkt", luecke: R1(l), messungen };');
    expect(SCHLEIFE).toContain('return { ...s, stand: "laeuft", gestartet: t, start_luecke: s.luecke');
    expect(s2.luecke).toBeLessThan(s2.start_luecke);
  });
  it("aucune exécution attestée → aucun gain causal, niveau « Vorschlag angesehen »", () => {
    const h = hebelBewerten(s2, []);
    expect(h).toMatchObject({ stand: "wirkt", rueckgang: 8, ausgefuehrt: false, stufe: "vorschlag_offen", gewinn: null });
    expect(h.text).toBe("Abstand um 8 Std. kleiner · gestartet, aber nichts ausgeführt · kein Gewinn zugeschrieben");
    // un envoi SANS réponse du module ne compte pas non plus
    expect(hebelBewerten(s2, dossierMit([{ schritt: "x", antwort: "gesendet" }]).operationen).ausgefuehrt).toBe(false);
  });
  it("les confirmations spontanées sont « gleichzeitige Veränderung », jamais attribuées", () => {
    const b = beweisLesen({ dossier: dossierMit([]), ziel: ["s1"], beobachtungen: [
      { id: "b1", schicht: "s1", minuten: 8 * H, zeit: T("2026-12-14T10:00:00Z") }, { id: "b2", schicht: "x9", minuten: 4 * H, am: "2026-12-14T10:00:00Z" }] });
    expect(b.stufe).toBe("nebenbei_veraendert");
    expect(b.stufen.ausfuehrung_belegt.erreicht).toBe(false);
    expect(b.stufen.antwort_beobachtet.minuten).toBe(0);
    expect(b.stufen.nebenbei_veraendert.minuten).toBe(12 * H);
    expect(b.zugeschriebenMinuten).toBeNull();
    expect(b.gruende[0].code).toBe("keine_ausfuehrung");
    expect(b.text).toBe("ohne belegte Ausführung · 12 Std. von selbst bestätigt · kein Gewinn zugeschrieben");
    const d = gedaechtnisDossier({ dossier: dossierMit([]), schleife: s2 });
    expect(d.hinweise).toContain("Der Abstand sinkt ohne belegte Ausführung — keine Wirkung dieses Hebels belegt");
  });
});

describe("§15.1 · exemple fictif 75 Std. : 39 ciblées, 8 hors intervention", () => {
  it("chronologie décrite, aucune attribution sans méthode ; avec méthode, niveau « Wirkung geschätzt »", () => {
    const beob = [
      { id: "b1", schicht: "s1", minuten: 20 * H, am: "2026-12-14T11:00:00Z" }, { id: "b2", schicht: "s2", minuten: 19 * H, am: "2026-12-14T12:00:00Z" },
      { id: "b3", schicht: "x1", minuten: 8 * H, am: "2026-12-14T12:00:00Z" },
    ];
    const D = dossierMit([{ schritt: "nachfassen:s1", ziel: "s1", antwort: "bestaetigt" }, { schritt: "nachfassen:s2", ziel: "s2" }]);
    const b = beweisLesen({ dossier: D, beobachtungen: beob });
    expect(b.stufe).toBe("nebenbei_veraendert");
    expect(b.stufen.antwort_beobachtet.minuten).toBe(39 * H);
    expect(b.stufen.nebenbei_veraendert.minuten).toBe(8 * H);
    expect(b.zugeschriebenMinuten).toBeNull();
    expect(b.text).toBe("1 Schritt ausgeführt · 39 Std. danach bestätigt · 8 Std. außerhalb des Eingriffs bestätigt · kein Gewinn zugeschrieben");
    const ohneMethode = beweisLesen({ dossier: D, beobachtungen: beob, effekt: { minuten: 39 * H } });
    expect(ohneMethode.zugeschriebenMinuten).toBeNull();
    expect(ohneMethode.gruende.map((g) => g.code)).toContain("effekt_ohne_methode");
    const mit = beweisLesen({ dossier: D, beobachtungen: beob, effekt: { minuten: 20 * H, methode: "Vergleich mit gleichartigen Wochen (Testdaten)", zeitraum: "KW 45–50" } });
    expect(mit.stufe).toBe("effekt_geschaetzt");
    expect(mit.zugeschriebenMinuten).toBe(20 * H);
  });
  it("R9.4 (E2-227) : sur 75 Std. ouvertes, 47 Std. d'amélioration mesurée et 28 Std. encore ouvertes, sans attribution", () => {
    const beob = [
      { id: "b1", schicht: "s1", minuten: 20 * H, am: "2026-12-14T11:00:00Z" }, { id: "b2", schicht: "s2", minuten: 19 * H, am: "2026-12-14T12:00:00Z" },
      { id: "b3", schicht: "x1", minuten: 8 * H, am: "2026-12-14T12:00:00Z" },
    ];
    const D = dossierMit([{ schritt: "nachfassen:s1", ziel: "s1", antwort: "bestaetigt" }, { schritt: "nachfassen:s2", ziel: "s2" }]);
    const b = beweisLesen({ dossier: D, beobachtungen: beob, offenVorher: 75 * H });
    expect(b.bilanz).toEqual({ offenVorher: 75 * H, verbessert: 47 * H, rest: 28 * H, text: "47 Std. Verbesserung gemessen (ohne Zuschreibung) · 28 Std. weiter offen" });
    expect(b.zugeschriebenMinuten).toBeNull();
    expect(beweisLesen({ dossier: D, beobachtungen: beob })).not.toHaveProperty("bilanz");
  });
  it("résultat économique : seulement avec exécution attestée ; un statut « Umgesetzt » n'est pas une exécution", () => {
    const reg = { id: "E1", status: "Umgesetzt", erreicht: null };
    const d = gedaechtnisDossier({ dossier: dossierMit([{ schritt: "x", antwort: "gesendet" }]), register: reg });
    expect(d.register).toEqual({ status: "Umgesetzt", aussage: "als umgesetzt gemeldet" });
    expect(d.hinweise).toContain("Im Register als umgesetzt gemeldet, aber kein Modul hat die Ausführung bestätigt");
    const w = beweisLesen({ dossier: dossierMit([{ schritt: "x", antwort: "bestaetigt" }]), wirtschaft: { status: "Wirkung bestätigt", erreicht: 500, wirkung: { urteil: "Wirkung bestätigt" } } });
    expect(w.stufe).toBe("wirtschaftlich");
    expect(w.stufen.wirtschaftlich.betrag).toBe(500);
    expect(beweisLesen({ dossier: dossierMit([]), wirtschaft: { erreicht: 500 } }).stufen.wirtschaftlich.erreicht).toBe(false);
  });
  it("REGISTER_STATUS = statistik/wirtschaft.js ENTSCHEIDUNG_STATUS ; statut illisible → « nicht gelesen »", () => {
    const m = WIRTSCHAFT.match(/export const ENTSCHEIDUNG_STATUS = \[([^\]]*)\]/);
    expect([...REGISTER_STATUS]).toEqual([...m[1].matchAll(/"([^"]+)"/g)].map((x) => x[1]));
    expect(registerAussage({ status: "??" }).aussage).toBe("nicht gelesen");
  });
});

describe("R56 · §14.7 · relances : tentatives ≠ dossiers", () => {
  it("deux relances attestées sur le même cas ouvert : 2 tentatives, 1 dossier, 0 clôture", () => {
    const d = dossierMit([{ schritt: "erinnern:1", antwort: "bestaetigt", zeit: "2026-12-14T09:01:00Z" }, { schritt: "erinnern:2", antwort: "bestaetigt", zeit: "2026-12-15T09:01:00Z" }]);
    const r = nachfassZaehlen([d]);
    expect(r).toMatchObject({ versuche: 2, belegt: 2, dossiers: 1, mitAntwort: 0, geschlossen: 0 });
    expect(r.jeDossier[0].letzte).toBe(T("2026-12-15T09:01:00Z"));
    expect(r.text).toBe("2 Erinnerungen belegt · 1 Fall · 0 mit Antwort · 0 mit Beleg geschlossen");
  });
  it("la même requête reçue deux fois ne compte qu'une fois (T-A antwortEmpfangen + einmalJeSchluessel, R18)", () => {
    let d = dossierMit([{ schritt: "erinnern:1", antwort: "bestaetigt" }]);
    const k = d.operationen[0].schluessel;
    expect(TA.antwortEmpfangen(d, { schluessel: k, status: "bestaetigt", antwortId: "a-erinnern:1", zeit: 1 }).neu).toBe(false);
    d = TA.operationPlanen(d, { schritt: "erinnern:1", modul: "planung", geste: "autopilot:plan_1214" }).dossier;
    expect(nachfassZaehlen([d]).versuche).toBe(1);
    expect(einmalJeSchluessel([...d.operationen, ...d.operationen])).toHaveLength(1);
  });
  it("exemple 12 dossiers · 10 relancés · 9 attestés · 6 réponses · 4 clos", () => {
    const ds = Array.from({ length: 12 }, (_, i) => {
      let d = TA.dossierOeffnen({ mandat: { objekt: `Fall ${i} (Testdaten)`, verantwortlich: "dispo" }, ausgang: { stichtag: T("2026-12-14T08:00:00Z") } });
      if (i < 10) {
        d = TA.operationPlanen(d, { schritt: "erinnern:1", modul: "planung", geste: "autopilot:plan_1214" }).dossier;
        const k = d.operationen[0].schluessel;
        d = TA.antwortEmpfangen(d, { schluessel: k, status: "gesendet", zeit: T("2026-12-15T09:00:00Z") }).dossier;
        if (i < 9) d = TA.antwortEmpfangen(d, { schluessel: k, status: "bestaetigt", antwortId: `a${i}`, zeit: T("2026-12-15T09:01:00Z") }).dossier;
      }
      if (i < 6) d = TA.pruefungSetzen(d, { beobachtet: "Antwort erhalten (Testdaten)" });
      if (i < 4) d = { ...d, phase: "abgeschlossen" };
      return d;
    });
    expect(nachfassZaehlen(ds)).toMatchObject({ versuche: 10, belegt: 9, dossiers: 10, dossiersGesamt: 12, mitAntwort: 6, geschlossen: 4 });
  });
});

describe("Rejeu · quatre dates d'un fait, connu à l'instant du choix vs corrections (§13.2, R24)", () => {
  it("les quatre dates sont celles de R-A (zeit/zeitachse.js fakt) ; une ligne réelle devient des faits", () => {
    const z = zeileAlsFakten({ montag: "2026-12-07", glied: 3, stunden: 82, geschrieben_am: "2026-12-14T06:00:00Z" }, []);
    expect(z.fakten).toHaveLength(1);
    expect(Object.keys(z.fakten[0]).sort()).toEqual(["eingang", "ersetzt", "id", "meldung", "pruefung", "wert", "wirkung"]);
    expect(z.fakten[0].meldung).toBeNull();
    expect(z.fakten[0].eingang).toBe(T("2026-12-14T06:00:00Z"));
  });
  it("PIÈGE q7b:212 : korrigieren réécrit geschrieben_am → la réception d'origine est « nicht gemessen », la valeur d'avant reste, bekannt = null", () => {
    const q7b = quelle("../../../../../supabase/migrations/20261213650100_q7b_messung_nur_server_leitung.sql");
    expect(q7b).toMatch(/geschrieben_am = now\(\)/);
    const zeile = { montag: "2026-12-07", glied: 3, stunden: 82, geschrieben_am: "2026-12-16T09:00:00Z" };   // réécrit par la correction
    const korr = [{ montag: "2026-12-07", glied: 3, am: "2026-12-16T09:00:00Z", vorher: 90, nachher: 82, grund: "LN korrigiert (Testdaten)" }];
    const z = zeileAlsFakten(zeile, korr);
    expect(z.eingangUnbekannt).toBe(true);
    expect(z.widerspruch).toBe(false);
    expect(wertZumZeitpunkt(zeile, korr, "2026-12-15T12:00:00Z")).toMatchObject({ bekannt: null, damals: 90, heute: 82, eingangUnbekannt: true });
    expect(wertZumZeitpunkt(zeile, korr, "2026-12-16T10:00:00Z")).toMatchObject({ bekannt: true, damals: 82, geaendert: false });
    // vorher null : ligne absente OU non mesurée — reste « nicht gemessen »
    expect(wertZumZeitpunkt(zeile, [{ ...korr[0], vorher: null }], "2026-12-15T12:00:00Z").damals).toBe("nicht gemessen");
    // historique et ligne en désaccord → signalé
    expect(zeileAlsFakten({ ...zeile, stunden: 70 }, korr).widerspruch).toBe(true);
  });
  it("R24 · un LN accepté, corrigé après la clôture : la connaissance d'alors reste visible, la correction à part", () => {
    const zeile = { montag: "2026-12-07", glied: 5, stunden: 82, geschrieben_am: "2026-12-14T06:00:00Z" };   // geschrieben_am antérieur à la correction : réception d origine connue
    const korr = [{ am: "2026-12-16T09:00:00Z", vorher: 90, nachher: 82, grund: "LN korrigiert (Testdaten)" }];
    const damals = wertZumZeitpunkt(zeile, korr, "2026-12-15T12:00:00Z");
    expect(damals).toMatchObject({ bekannt: true, damals: 90, heute: 82, geaendert: true });
    expect(damals.spaeter).toHaveLength(1);
    expect(wertZumZeitpunkt(zeile, korr, "2026-12-16T10:00:00Z")).toMatchObject({ damals: 82, geaendert: false });
    expect(wertZumZeitpunkt(zeile, korr, "2026-12-13T10:00:00Z")).toMatchObject({ bekannt: false, damals: "nicht gemessen" });
    expect(wertZumZeitpunkt({ montag: "2026-12-07", glied: 5, stunden: null, geschrieben_am: "2026-12-14T06:00:00Z" }, [], "2026-12-15T00:00:00Z").damals).toBe("nicht gemessen");
  });
  it("une semaine de zwilling_kette_woche rejouée à l'heure de la décision", () => {
    const z = [{ montag: "2026-12-07", glied: 3, stunden: 211.5, geschrieben_am: "2026-12-14T00:10:00Z" }, { montag: "2026-12-07", glied: 5, stunden: 80, geschrieben_am: "2026-12-14T00:10:00Z" }];
    const v = [{ montag: "2026-12-07", glied: 3, vorher: 205, nachher: 211.5, am: "2026-12-15T01:00:00Z", grund: "spät bestätigt (Testdaten)" }];
    const w = wocheZumZeitpunkt(z, v, "2026-12-14T16:12:00Z");
    expect(w.glieder.map((g) => [g.glied, g.damals, g.heute])).toEqual([[3, 205, 211.5], [5, 80, 80]]);
    expect(w.korrigiert).toEqual([3]);
    expect(w.text).toBe("Stand zur Entscheidung · 1 Glied später korrigiert");
  });
  it("§13.5 · 100 Std. prévues contre 96 / 90 / 82 : trois écarts de R-A (prognoseGegenIst), jamais additionnés", () => {
    const p = prognose({ id: "p1", ausgegeben: T("2026-12-07T06:00:00Z"), faellig: T("2026-12-14T06:00:00Z"), umfang: "betrieb", regelVersion: "test", wert: 100, ziele: ["plan", "durchfuehrung", "nachweis"] });
    expect(prognoseGegenIst(p, {}, T("2026-12-08T06:00:00Z")).stand).toBe("nicht_reif");
    const r = prognoseGegenIst(p, { plan: 96, durchfuehrung: 90 }, T("2026-12-15T06:00:00Z"));
    expect(r.stand).toBe("ergebnis_unvollstaendig");
    expect(r.abweichungen).toHaveLength(3);
  });
  it("§15.1 · semaines réelles rejouées à l'instant d'une décision avec l'alignement corrigé (forme réelle, données inventées)", () => {
    const MO = ["2026-11-02", "2026-11-09", "2026-11-16", "2026-11-23", "2026-11-30", "2026-12-07"];
    const B = [75, 90, 75, 90, 75, null], N = [null, 35, 60, 35, 60, 35];
    const zeilen = MO.flatMap((montag, i) => [{ montag, glied: 1, stunden: 100, geschrieben_am: `${MO[i]}T23:00:00Z` },
      ...(B[i] != null ? [{ montag, glied: 3, stunden: B[i], geschrieben_am: `${MO[i]}T23:00:00Z` }] : []),
      ...(N[i] != null ? [{ montag, glied: 5, stunden: N[i], geschrieben_am: `${MO[i]}T23:00:00Z` }] : [])]);
    // une correction après la décision : la semaine S5, maillon 5, 60 → 61
    const verlauf = [{ montag: MO[4], glied: 5, vorher: 60, nachher: 61, am: "2026-12-15T08:00:00Z", grund: "spät (Testdaten)" }];
    const zeilenHeute = zeilen.map((z) => (z.montag === MO[4] && z.glied === 5 ? { ...z, stunden: 61, geschrieben_am: "2026-12-15T08:00:00Z" } : z));
    const r = wochenRejeu({ zeilen: zeilenHeute, verlauf, zeitpunkt: "2026-12-14T10:00:00Z", nr: 3 });
    expect(r.wochen).toBe(6);
    expect(r.korrigiert).toBe(1);
    expect(r.unsicher).toBe(1);   // geschrieben_am réécrit : réception d'origine perdue
    expect(r.damals.alt.wirkt).toContainEqual({ nr: 5, r: 1 });
    expect(r.damals.neu.gegenlaeufig).toEqual([{ nr: 5, r: -1, n: 4 }]);
    expect(r.damals.zuPruefen.map((x) => x.nr)).toEqual([5]);
    expect(r.autonomErlaubt).toBe(false);
    expect(r.text).toBe("6 Wochen nachgespielt · 1 Werte seither korrigiert · 1 Werte mit unbekanntem Eingang · 1 damalige Aussage prüfen");
    // décision prise avant la clôture de S6 : la semaine S6 n'était pas encore connue
    const frueh = wochenRejeu({ zeilen: zeilenHeute, verlauf, zeitpunkt: "2026-12-07T12:00:00Z", nr: 3 });
    expect(frueh.damals.neu.nichtMessbar.concat(frueh.damals.neu.gegenlaeufig).some((x) => x.nr === 5)).toBe(true);
  });
});
