// V2 · L6 · décision ↔ acte ↔ résultat (§15.1, §3.2 E, §14.7), recettes R21, R56, R20, R24. Données fictives.
import { describe, it, expect } from "vitest";
import { schleifeSchritt, schleifeStarten } from "../../../zwillingRegler/q1Konzept/regelschleife.js";
import { ENTSCHEIDUNG_STATUS } from "../../../statistik/wirtschaft.js";
import { beweisLesen, hebelBewerten, nachfassZaehlen, einmalJeSchluessel } from "../beweis.js";
import * as TA from "../../dossier/entscheidung.js";
import * as V from "../vertrag.local.js";
import { gedaechtnisDossier, REGISTER_STATUS, registerAussage } from "../kette.js";
import { vierDaten, wertZumZeitpunkt, wocheZumZeitpunkt, prognoseVergleichen } from "../nachspielen.js";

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
  const t0 = new Date("2026-12-14T08:00:00Z"), t1 = new Date("2026-12-14T08:05:00Z"), t2 = new Date("2026-12-14T12:00:00Z");
  const s0 = schleifeSchritt(null, { kette: { engpass: 3, engpassLuecke: 20 }, aus, jetzt: t0 });
  const s1 = schleifeStarten(s0, t1);
  const s2 = schleifeSchritt(s1, { kette: { engpass: 3, engpassLuecke: 12 }, aus, jetzt: t2 });

  it("la boucle réelle (regelschleife.js) passe à « wirkt » : l'écart diminue", () => {
    expect(s1.stand).toBe("laeuft");
    expect(s2.stand).toBe("wirkt");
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
    expect([...REGISTER_STATUS]).toEqual(ENTSCHEIDUNG_STATUS);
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
  it("les quatre dates ; une absente reste « nicht gemessen »", () => {
    const d = vierDaten({ wirkungAm: "2026-12-14", gemeldetAm: "2026-12-14T20:00:00Z", eingegangenAm: "2026-12-14T20:05:00Z" });
    expect(d.pruefung).toBe("nicht gemessen");
    expect(d.fehlend).toEqual(["pruefung"]);
    expect(d.widerspruch).toBe(false);
  });
  it("R24 · un LN accepté, corrigé après la clôture : la connaissance d'alors reste visible, la correction à part", () => {
    const zeile = { stunden: 82, geschrieben_am: "2026-12-14T06:00:00Z" };
    const korr = [{ am: "2026-12-16T09:00:00Z", vorher: 90, nachher: 82, grund: "LN korrigiert (Testdaten)" }];
    const damals = wertZumZeitpunkt(zeile, korr, "2026-12-15T12:00:00Z");
    expect(damals).toMatchObject({ bekannt: true, damals: 90, heute: 82, geaendert: true });
    expect(damals.spaeter).toHaveLength(1);
    expect(wertZumZeitpunkt(zeile, korr, "2026-12-16T10:00:00Z")).toMatchObject({ damals: 82, geaendert: false });
    expect(wertZumZeitpunkt(zeile, korr, "2026-12-13T10:00:00Z")).toMatchObject({ bekannt: false, damals: "nicht gemessen" });
    expect(wertZumZeitpunkt({ stunden: null, geschrieben_am: "2026-12-14T06:00:00Z" }, [], "2026-12-15T00:00:00Z").damals).toBe("nicht gemessen");
  });
  it("une semaine de zwilling_kette_woche rejouée à l'heure de la décision", () => {
    const z = [{ montag: "2026-12-07", glied: 3, stunden: 211.5, geschrieben_am: "2026-12-14T00:10:00Z" }, { montag: "2026-12-07", glied: 5, stunden: 80, geschrieben_am: "2026-12-14T00:10:00Z" }];
    const v = [{ montag: "2026-12-07", glied: 3, vorher: 205, nachher: 211.5, am: "2026-12-15T01:00:00Z", grund: "spät bestätigt (Testdaten)" }];
    const w = wocheZumZeitpunkt(z, v, "2026-12-14T16:12:00Z");
    expect(w.glieder.map((g) => [g.glied, g.damals, g.heute])).toEqual([[3, 205, 211.5], [5, 80, 80]]);
    expect(w.korrigiert).toEqual([3]);
    expect(w.text).toBe("Stand zur Entscheidung · 1 Glied später korrigiert");
  });
  it("§13.5 · 100 Std. prévues contre 96 / 90 / 82 : −4, −10, −18, jamais additionnés", () => {
    const p = prognoseVergleichen({ minuten: 100 * H }, [{ ziel: "plan", minuten: 96 * H }, { ziel: "ausfuehrung", minuten: 90 * H }, { ziel: "ln", minuten: 82 * H }, { ziel: "ln_spaeter", minuten: null }]);
    expect(p.vergleiche.map((x) => x.abweichung)).toEqual([-4 * H, -10 * H, -18 * H, "nicht gemessen"]);
    expect(p.summiert).toBe(false);
  });
});
