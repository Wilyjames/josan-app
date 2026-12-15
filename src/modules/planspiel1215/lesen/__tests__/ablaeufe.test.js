// Banc du lot O1 (Planspiel 1215) : lecteur « Abläufe » — vraie source (profilVerteilungV2.json), copie prod du 07.12,
// contre-calcul sur la maquette V23, puis données inventées (aucun nom réel).
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { lesenAblaeufe, ablaufModelle, dranLesen, ABLAEUFE_SCHLUESSEL } from "../ablaeufe.js";
import V2 from "../../../tagesbericht/profilVerteilungV2.json";
import PROD from "../../../tagesbericht/__tests__/fixtures/ablaeufe-prod-20261207-nach-v1.json";
import MAQ from "./fixtures/maquette-v23-ablaeufe.json";

const AN = Object.fromEntries(ABLAEUFE_SCHLUESSEL.map((k) => [k, true]));
const NAMEN = { einsatzleiter: "Einsatzleitung", teamleiter: "Teamleiter", lnb: "LN-Management", kraftstoff: "Kraftstoff", verwaltung: "Verwaltung", lohn: "Lohnbuchhaltung", qm: "Qualitätsmanagement", master: "Administrator" };
const HEUTE = "2026-12-15";
const sortiert = (a) => [...a].sort().join(",");

describe("O1 · die echte Quelle (profilVerteilungV2.json, Schlüssel an wie in Prod)", () => {
  const r = lesenAblaeufe({ schalter: AN }, { heute: HEUTE });
  it("53 Abläufe, 252 Schritte, 9 beim Träger der Funktion", () => {
    expect(r.stand.ablaeufe).toBe(53);
    expect(r.stand.schritte).toBe(252);
    expect(r.stand.beiFunktion).toBe(9);
    expect(r.stand.quelle).toBe("src/modules/tagesbericht/profilVerteilungV2.json");
  });
  it("Kraftstoff: 13 Schritte auf 10 Abläufen", () => {
    expect(r.stand.kraftstoff).toEqual({ schritte: 13, ablaeufe: 10 });
    const k = lesenAblaeufe({ schalter: AN }, { profil: "kraftstoff", heute: HEUTE });
    expect(k.stand.meineSchritte).toBe(13);
    expect(k.stand.meineAblaeufe).toBe(10);
    expect(k.eintraege.filter((e) => e.art === "ablauf")).toHaveLength(10);
  });
  it("die 9 Schritte ohne Profil gehen an die Funktion (Lohn-Wache, vier Augen), bei keinem Profil gezählt", () => {
    const mod = ablaufModelle(V2);
    const f = mod.flatMap((a) => a.schritte.filter((s) => s.traeger === "funktion").map((s) => `${a.id}#${s.nr}`));
    expect(sortiert(f)).toBe(sortiert(V2.nicht_anwendbar.map((x) => `${x.ablauf_id}#${x.nr}`)));
    const summe = Object.keys(V2.codes).map((c) => V2.codes[c]).reduce((s, p) => s + (lesenAblaeufe({ schalter: AN }, { profil: p }).stand.meineSchritte || 0), 0);
    // chaque pas à profil compte une fois par profil ; les teile une fois par profil distinct ; les 9 pas de fonction jamais
    const erwartet = mod.reduce((s, a) => s + a.schritte.reduce((t, x) => t + x.profile.length, 0), 0);
    expect(summe).toBe(erwartet);
  });
  it("die Geschäftsführung trägt keinen Schritt (GF führt keinen Teil aus)", () => {
    const g = lesenAblaeufe({ schalter: AN }, { profil: "chefin" });
    expect(g.stand.meineSchritte).toBe(0);
    expect(g.eintraege).toEqual([]);
  });
  it("nie das alte katalogModelle-1204.gen.json#funktionen", () => {
    const src = fs.readFileSync(path.resolve(__dirname, "../ablaeufe.js"), "utf8");
    expect(src).not.toMatch(/^import .*katalogModelle/m);
    expect(src).not.toMatch(/^import .*(react|supabase)/im);
    expect(src).not.toMatch(/\bfetch\(/);
  });
});

describe("O1 · Gegenrechnung gegen die Prod-Kopie vom 07.12 (ablaeufe-prod-20261207-nach-v1.json)", () => {
  const mod = ablaufModelle(V2);
  it("mit den Vorlagen der Prod gelesen: genau der Prod-Titel", () => {
    const m2 = ablaufModelle(V2, { modelle: new Map(PROD.ablaeufe.map((a) => [a.id, a.schritte])) });
    let n = 0;
    for (const a of PROD.ablaeufe) a.schritte.forEach((s, i) => { const x = m2.find((y) => y.id === a.id).schritte[i]; expect(x.titel).toBe(s.titel); expect(x.frist).toBe(s.frist_werktage); expect(x.funktion_id).toBe(s.funktion_id); n += 1; });
    expect(n).toBe(252);
  });
  it("jeder Schritt: gleicher Titel an gleicher Stelle, gleiche Profile", () => {
    let gleich = 0;
    for (const a of PROD.ablaeufe) {
      const m = mod.find((x) => x.id === a.id);
      expect(m, a.id).toBeTruthy();
      expect(m.schritte).toHaveLength(a.schritte.length);
      a.schritte.forEach((s, i) => {
        const x = m.schritte[i];
        expect(x.nr).toBe(s.nr);
        expect(x.titelVarianten, `${a.id}#${s.nr}`).toContain(s.titel);   // le titre prod est une des identités (kennung) de la v2
        const ps = s.profil ? [s.profil] : [...new Set((s.teile || []).map((t) => t.profil))];
        expect(sortiert(x.profile), `${a.id}#${s.nr}`).toBe(sortiert(ps));
        gleich += 1;
      });
    }
    expect(gleich).toBe(252);
  });
});

describe("O1 · Gegenrechnung gegen die Maquette V23 (listen.json)", () => {
  const mod = ablaufModelle(V2);
  const zeilen = [];
  for (const a of MAQ.ablaeufe) {
    const m = mod.find((x) => x.id === a.id);
    for (const s of a.schritte) {
      const x = m && m.schritte.find((y) => y.nr === s.nr);
      zeilen.push({ key: `${a.id}#${s.nr}`, titel: !!x && x.titelVarianten.includes(s.titel), profile: !!x && sortiert(x.profile) === sortiert(s.ps), quelle: s.quelle });
    }
  }
  const juste = zeilen.filter((z) => z.titel && z.profile), anders = zeilen.filter((z) => !(z.titel && z.profile));
  it("geprüft 252 · richtig 243 · anders als die Maquette 9", () => {
    expect(zeilen).toHaveLength(252);
    expect(juste).toHaveLength(243);
    expect(anders).toHaveLength(9);
  });
  it("die 9 Unterschiede = genau die 9 Schritte, die die Maquette über Funktion → Abteilung (katalogModelle) einem Profil gibt", () => {
    expect(anders.every((z) => z.titel && z.quelle === "funktion")).toBe(true);
    expect(sortiert(anders.map((z) => z.key))).toBe(sortiert(V2.nicht_anwendbar.map((x) => `${x.ablauf_id}#${x.nr}`)));
  });
});

// ---- données inventées ----------------------------------------------------------------------------------------------------
const ERFUNDEN = {
  version: "test", codes: {},
  ablaeufe: [
    { id: "a_test", name: "Test-Ablauf A", schritte: [
      { nr: 1, titel: "Erfassen", kennung: [{ funktion_id: "f_eins", titel: "Erfassen" }], profil: "teamleiter" },
      { nr: 2, titel: "Prüfen", kennung: [{ funktion_id: "f_zwei", titel: "Prüfen" }], teile: [{ profil: "kraftstoff", titel: "Beleg prüfen", frist_werktage: 2 }, { profil: "lnb", titel: "LN prüfen", frist_werktage: 1 }] },
      { nr: 4, titel: "Abschließen", kennung: [{ funktion_id: "f_eins", titel: "Abschließen" }], profil: "lohn" },
    ], neu: [{ nach_nr: 4, funktion_id: "f_drei", titel: "Konto anlegen", frist_werktage: 2, profil: "master" }] },
  ],
  nicht_anwendbar: [{ id: "schritt:a_test#3", ablauf_id: "a_test", nr: 3, titel: "Stunden vermerken", profil: "verwaltung", grund: "lohn", text: "Lohn-Schritt" }],
};
const kette = (id, schritte, extra = {}) => ({ id, kette: "funktion_folge", kontext: { folge: { modell: { id: "a_test", name: "Test-Ablauf A" }, schritte } }, ...extra });
const S = [
  { nr: 1, titel: "Erfassen", funktion_id: "f_eins", profil: "teamleiter", frist_werktage: 1 },
  { nr: 2, titel: "Prüfen", funktion_id: "f_zwei", teile: [{ profil: "kraftstoff", titel: "Beleg prüfen" }, { profil: "lnb", titel: "LN prüfen" }], frist_werktage: 2 },
  { nr: 3, titel: "Stunden vermerken", funktion_id: "f_vier", frist_werktage: 3 },
];

describe("O1 · erfundene Daten", () => {
  it("Reihenfolge und Nummern: nicht_anwendbar an seiner Stelle, „neu“ nach nach_nr", () => {
    const m = ablaufModelle(ERFUNDEN)[0];
    expect(m.schritte.map((s) => `${s.nr}:${s.titel}:${s.traeger}`)).toEqual(["1:Erfassen:profil", "2:Prüfen:teile", "3:Stunden vermerken:funktion", "4:Abschließen:profil", "5:Konto anlegen:profil"]);
    expect(m.schritte[2].geschuetzt).toBe(true);
    expect(m.schritte[3].geschuetzt).toBe(true);
    expect(m.schritte[4].frist).toBe(2);
  });
  it("Fristen und Funktionen nur aus den gelesenen Vorlagen; sonst nichtGemessen", () => {
    const ohne = lesenAblaeufe({ verteilung: ERFUNDEN, schalter: AN }, { profil: "teamleiter", heute: HEUTE });
    expect(ohne.nichtGemessen.map((x) => x.id)).toContain("fristen");
    expect(ohne.eintraege[0].schritte[0].frist).toBe(null);
    const mit = lesenAblaeufe({ verteilung: ERFUNDEN, schalter: AN, modelle: [{ id: "a_test", schritte: S }] }, { profil: "teamleiter", heute: HEUTE });
    expect(mit.nichtGemessen.map((x) => x.id)).not.toContain("fristen");
    expect(mit.eintraege[0].schritte[0].frist).toBe(1);
    expect(mit.eintraege[0].schritte[0].text).toBe("Dein Schritt 1 von 5: Erfassen · Frist: 1 Werktag");
  });
  it("Teile: jeder Teil bei seinem Profil, mit „zusammen mit“", () => {
    const r = lesenAblaeufe({ verteilung: ERFUNDEN, schalter: AN, profilNamen: NAMEN }, { profil: "kraftstoff" });
    expect(r.stand.meineSchritte).toBe(1);
    expect(r.eintraege[0].schritte[0].text).toBe("Dein Teil 2 von 5: Beleg prüfen (zusammen mit LN-Management) · Frist: 2 Werktage");
  });
  it("Teile aus (netz:profil_teile_1206): der Schritt geht an die Funktion", () => {
    const r = lesenAblaeufe({ verteilung: ERFUNDEN, schalter: { ...AN, "netz:profil_teile_1206": false } }, { profil: "kraftstoff" });
    expect(r.stand.meineSchritte).toBe(0);
    expect(r.nichtGemessen.map((x) => x.id)).toContain("teile");
  });
  it("Verteilung aus oder nicht gelesen: nichts wird einem Profil zugerechnet, nie 0", () => {
    for (const schalter of [undefined, { ...AN, "netz:profil_verteilung_1207": false }]) {
      const r = lesenAblaeufe({ verteilung: ERFUNDEN, schalter }, { profil: "teamleiter" });
      expect(r.stand.meineSchritte).toBe(null);
      expect(r.stand.kraftstoff).toBe(null);
      expect(r.eintraege).toEqual([]);
      expect(r.nichtGemessen.map((x) => x.id)).toContain("verteilung");
    }
  });
  it("Lohnbuchhaltung: Schritte grau sichtbar, nie „Du bist dran“", () => {
    const dossiers = { ketten: [{ kette: kette("k1", [...S, { nr: 4, titel: "Abschließen", funktion_id: "f_eins", profil: "lohn" }]), lage: [{ nr: 1, stand: "erledigt" }, { nr: 2, stand: "erledigt" }, { nr: 3, stand: "erledigt" }, { nr: 4, stand: "offen", titel: "Abschließen" }] }] };
    const r = lesenAblaeufe({ verteilung: ERFUNDEN, schalter: AN, dossiers }, { profil: "lohn", heute: HEUTE });
    expect(r.eintraege.every((e) => e.art === "ablauf" && e.geschuetzt)).toBe(true);
    expect(r.stand.dran).toBe(null);
    expect(r.nichtGemessen.map((x) => x.id)).toContain("dran_lohn");
  });
  describe("„Du bist dran“", () => {
    const dossiers = { ketten: [
      { kette: kette("k1", S), lage: [{ nr: 1, stand: "offen", titel: "Erfassen", funktion_id: "f_eins", aufgabe: { deadline: "2026-12-14" } }, { nr: 2, stand: "spaeter" }, { nr: 3, stand: "spaeter" }] },
      { kette: kette("k2", S), lage: [{ nr: 1, stand: "erledigt" }, { nr: 2, stand: "offen", titel: "Prüfen", teile: [{ profil: "kraftstoff", stand: "erledigt" }, { profil: "lnb", stand: "offen" }], aufgabe: { deadline: "2026-12-15" } }, { nr: 3, stand: "spaeter" }] },
      { kette: kette("k3", S), lage: [{ nr: 1, stand: "erledigt" }, { nr: 2, stand: "erledigt" }, { nr: 3, stand: "wartet", titel: "Stunden vermerken", funktion_id: "f_vier" }] },
      { kette: kette("k4", S, { abgebrochen: true }), lage: [{ nr: 1, stand: "offen", titel: "Erfassen" }] },
    ] };
    const q = { verteilung: ERFUNDEN, schalter: AN, dossiers, profilNamen: NAMEN };
    it("Teamleiter: sein Schritt, Frist vorbei", () => {
      const r = lesenAblaeufe(q, { profil: "teamleiter", heute: HEUTE });
      const d = r.eintraege.filter((e) => e.art === "dran");
      expect(r.stand.dran).toBe(1);
      expect(d[0].text).toBe("Teamleiter ist dran: Test-Ablauf A · Schritt 1 von 3: Erfassen · Frist vorbei (14.12.)");
      expect(r.stand.dossiers).toBe(4);
    });
    it("Teile: nur der offene Teil ist dran (LN ja, Kraftstoff erledigt)", () => {
      expect(lesenAblaeufe(q, { profil: "lnb", heute: HEUTE }).stand.dran).toBe(1);
      expect(lesenAblaeufe(q, { profil: "lnb", heute: HEUTE }).eintraege.find((e) => e.art === "dran").text).toBe("LN-Management ist dran: Test-Ablauf A · Schritt 2 von 3: Prüfen · Frist: heute");
      expect(lesenAblaeufe(q, { profil: "kraftstoff", heute: HEUTE }).stand.dran).toBe(0);
    });
    it("Kommt bald: der nächste Schritt gehört dem Profil", () => {
      const r = lesenAblaeufe(q, { profil: "kraftstoff", heute: HEUTE });
      expect(r.stand.bald).toBe(1);
      expect(r.eintraege.find((e) => e.art === "bald").text).toBe("Kommt bald zu Kraftstoff: Test-Ablauf A · jetzt Schritt 1 bei Teamleiter, danach Kraftstoff: Prüfen");
    });
    it("ein Schritt ohne Profil (Funktion) ist bei keinem Profil dran; abgebrochene Dossiers zählen nicht", () => {
      const D = dranLesen(dossiers.ketten, { heute: HEUTE });
      expect(D.dran.filter((x) => x.beiFunktion)).toHaveLength(1);
      expect(D.jeProfil).toEqual({ teamleiter: 1, lnb: 1 });
    });
    it("die eigene Liste fehlerhaft gelesen: Rückfall auf die Dossiers, in der Du-Form", () => {
      const r = lesenAblaeufe({ ...q, meinZwilling: { profil: "teamleiter", antwort: { fehler: "x", code: "500" } } }, { profil: "teamleiter", heute: HEUTE });
      expect(r.stand.dranQuelle).toBe("dossiers");
      expect(r.eintraege.find((e) => e.art === "dran").text).toBe("Du bist dran: Test-Ablauf A · Schritt 1 von 3: Erfassen · Frist vorbei (14.12.)");
      expect(r.nichtGemessen.find((x) => x.id === "dran").text).toBe("Deine offenen Schritte: nicht gelesen (x).");
    });
    it("ein Lohn-Schritt in einem Dossier: „Bleibt bei …“, ohne Frist, nie „dran“", () => {
      const ds = { ketten: [{ kette: kette("k9", [...S, { nr: 4, titel: "Abschließen", funktion_id: "f_eins", profil: "lohn" }, { nr: 5, titel: "Konto anlegen", profil: "master" }]),
        lage: [{ nr: 1, stand: "erledigt" }, { nr: 2, stand: "erledigt" }, { nr: 3, stand: "offen", titel: "Stunden vermerken", aufgabe: { deadline: "2026-12-01" } }] }] };
      // le pas 3 (garde Lohn) est porté ici, dans la copie du dossier, par la Verwaltung
      ds.ketten[0].kette.kontext.folge.schritte[2] = { ...S[2], profil: "verwaltung" };
      const r = lesenAblaeufe({ verteilung: ERFUNDEN, schalter: AN, dossiers: ds, profilNamen: NAMEN }, { profil: "verwaltung", heute: HEUTE });
      expect(r.stand.dran).toBe(0);
      expect(r.stand.bleibt).toBe(1);
      expect(r.eintraege.find((e) => e.art === "bleibt").text).toBe("Bleibt bei Verwaltung: Test-Ablauf A · Schritt 3 von 5: Stunden vermerken · Lohn");
    });
    it("Dossiers nicht gelesen ({ fehler }) → nichtGemessen, dran = null, nie 0", () => {
      const r = lesenAblaeufe({ ...q, dossiers: { fehler: "Abläufe konnten nicht geladen werden." } }, { profil: "teamleiter", heute: HEUTE });
      expect(r.stand.dran).toBe(null);
      expect(r.stand.dossiers).toBe(null);
      expect(r.nichtGemessen.find((x) => x.id === "dran").text).toBe("Laufende Abläufe: nicht gelesen (Abläufe konnten nicht geladen werden.).");
    });
  });
  describe("„Du bist dran“ aus der eigenen Liste (meinZwillingProfilLesen)", () => {
    const antwort = { schritte_gelesen: true,
      schritte: [{ kette_id: "k1", ablauf_id: "a_test", name: "Test-Ablauf A", nr: 1, anzahl: 5, titel: "Erfassen", frist: "2026-12-16", vertretung: false },
        { kette_id: "k7", ablauf_id: "a_test", name: "Test-Ablauf A", nr: 1, anzahl: 5, titel: "Erfassen", frist: null, vertretung: true, ueber_funktion: true }],
      schritte_nur_titel: [{ name: "Test-Ablauf A", nr: 4, anzahl: 5, titel: "Abschließen", klasse: "paie" }, { name: "Test-Ablauf B", nr: 2, anzahl: 3, titel: "Auszahlen", klasse: "geld" }] };
    const q = { verteilung: ERFUNDEN, schalter: AN, profilNamen: NAMEN, meinZwilling: { profil: "teamleiter", antwort } };
    it("die Schritte der Liste, mit Frist und Vertretung; Lohn und Geld nur als Titel", () => {
      const r = lesenAblaeufe(q, { profil: "teamleiter", heute: HEUTE });
      expect(r.stand.dranQuelle).toBe("mein_zwilling");
      expect(r.stand.dran).toBe(2);
      expect(r.stand.bleibt).toBe(2);
      expect(r.eintraege.filter((e) => e.art === "dran").map((e) => e.text)).toEqual([
        "Du bist dran: Test-Ablauf A · Schritt 1 von 5: Erfassen · Frist 16.12.",
        "Du bist dran: Test-Ablauf A · Schritt 1 von 5: Erfassen · in Vertretung"]);
      expect(r.eintraege.filter((e) => e.art === "bleibt").map((e) => e.text)).toEqual([
        "Bleibt bei dir: Test-Ablauf A · Schritt 4 von 5: Abschließen · Lohn",
        "Bleibt bei dir: Test-Ablauf B · Schritt 2 von 3: Auszahlen · Geld"]);
      expect(r.eintraege.filter((e) => e.art === "bleibt").every((e) => e.frist === undefined)).toBe(true);
      expect(r.nichtGemessen.map((x) => x.id)).toContain("bald");
    });
    it("schritte_gelesen = false → nicht gelesen, nie eine leere Liste", () => {
      const r = lesenAblaeufe({ ...q, meinZwilling: { profil: "teamleiter", antwort: { ...antwort, schritte_gelesen: false } } }, { profil: "teamleiter", heute: HEUTE });
      expect(r.stand.dran).toBe(null);
      expect(r.nichtGemessen.find((x) => x.id === "dran").text).toBe("Deine offenen Schritte: nicht gelesen.");
    });
    it("die Lohnbuchhaltung sieht ihre eigene Liste (wie in der App), ohne Lohn-Schritte darin", () => {
      const r = lesenAblaeufe({ ...q, meinZwilling: { profil: "lohn", antwort: { schritte_gelesen: true, schritte: [], schritte_nur_titel: [antwort.schritte_nur_titel[0]] } } }, { profil: "lohn", heute: HEUTE });
      expect(r.stand.dran).toBe(0);
      expect(r.stand.bleibt).toBe(1);
    });
  });
  describe("spätere Verteilung (v3) aus netz_profil_verteilung_lesen", () => {
    const V = (versionen) => ({ versionen });
    it("nur v2 gilt → v2, keine Notiz", () => {
      const r = lesenAblaeufe({ schalter: AN, verteilungLesung: V([{ version: 1, art: "anwenden", gilt: true }]) }, { profil: "kraftstoff" });
      expect(r.stand.v3Uebernommen).toBe(false);
      expect(r.stand.meineSchritte).toBe(13);
      expect(r.nichtGemessen.map((x) => x.id)).not.toContain("v3");
    });
    it("nicht gelesen → v2 gezeigt, mit Notiz", () => {
      const r = lesenAblaeufe({ schalter: AN }, { profil: "kraftstoff" });
      expect(r.stand.v3Uebernommen).toBe(null);
      expect(r.stand.meineSchritte).toBe(13);
      expect(r.nichtGemessen.map((x) => x.id)).toContain("v3");
    });
    it("v3 gilt, Vorlagen nicht gelesen → nicht gemessen, nie die Zahlen der v2", () => {
      const r = lesenAblaeufe({ schalter: AN, verteilungLesung: V([{ version: 2, art: "anwenden", gilt: true }, { version: 1, art: "anwenden", gilt: true }]) }, { profil: "kraftstoff" });
      expect(r.stand.meineSchritte).toBe(null);
      expect(r.stand.kraftstoff).toBe(null);
    });
    it("v3 gilt, Vorlagen gelesen → Profile aus den Vorlagen der Prod", () => {
      const vor = PROD.ablaeufe.map((a) => ({ id: a.id, schritte: a.schritte.map((s) => (a.id === "tank_kontrolle" && s.nr === 2 ? { ...s, teile: undefined, profil: "kraftstoff" } : s)) }));
      const r = lesenAblaeufe({ schalter: AN, modelle: vor, verteilungLesung: V([{ version: 2, art: "anwenden", gilt: true }]) }, { profil: "fuhrpark" });
      expect(r.stand.ausVorlagen).toBe(true);
      expect(r.stand.meineSchritte).toBe(25);   // 26 en v2, moins tank_kontrolle#2 passé au seul Kraftstoff dans la Vorlage
    });
  });
  it("Überblick ohne Profil: alle Schritte mit ihrem Träger, Funktion ohne Namen", () => {
    const r = lesenAblaeufe({ verteilung: ERFUNDEN, schalter: AN, profilNamen: NAMEN }, {});
    expect(r.eintraege).toHaveLength(1);
    expect(r.eintraege[0].schritte.map((s) => s.wer)).toEqual(["Teamleiter", "Kraftstoff · LN-Management", "Wer die Funktion heute trägt", "Lohnbuchhaltung", "Administrator"]);
  });
  it("Texte: deutsch, „du“, kein „h“ als Einheit, kein px", () => {
    const r = lesenAblaeufe({ schalter: AN, profilNamen: NAMEN }, { profil: "einsatzleiter", heute: HEUTE });
    const alle = JSON.stringify(r);
    expect(alle).not.toMatch(/\d\s?h\b/);
    expect(alle).not.toMatch(/\dpx/);
    expect(r.eintraege.length).toBeGreaterThan(0);
  });
});
