// ============================================================
//  Planspiel 1215 · O4 « Was wäre, wenn? » — banc du lecteur lesen/wasWaere.js.
//  DONNÉES INVENTÉES (aucun nom réel). Chaque chiffre du lecteur est recalculé ici par la fonction de la prod
//  (sollJeGliederVoll, fristGefunden, vorschlagFuer, vorschauSatz, entwurfAuswerten + simuliereEinstellung + ergebnisKurz),
//  puis comparé à la maquette V23 là où elle porte la même donnée (constantes MAQUETTE_V23, copiées de
//  origin/reprise/planspiel-maquette-1215 : stadt/einstellungen-1.json, einstellungen-2.json, stadt/motor-echt.gen.js).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { lesenWasWaere, GRAU, prozent } from "../wasWaere.js";
import { sollJeGliederVoll, anteileAusHistorie } from "../../../zwillingRegler/leitstand/kette.js";
import { fristGefunden } from "../../../zwillingRegler/leitstand/fristenWirken.js";
import { SELBST_STUFEN, vorschauSatz } from "../../../zwillingRegler/selbst/selbst.js";
import { entwurfAuswerten, ergebnisKurz } from "../../../tagesbericht/netzSteuerung.js";
import { simuliereEinstellung, STANDARD } from "../../../../lib/zwilling/reglerSimulation.js";

const HEUTE = "2026-12-15";

/** La maquette V23 (même donnée que l'app). */
const MAQUETTE_V23 = Object.freeze({
  // stadt/einstellungen-1.json · soll.glied.N.start (en %) et gesperrt
  sollStart: { 1: 100, 2: 100, 3: 97, 4: 97, 5: 95, 6: 95, 7: 95 },
  sollGesperrt: { 1: true, 2: false, 3: false, 4: false, 5: false, 6: true, 7: false },
  // stadt/motor-echt.gen.js · VERTRETUNG_VORSCHLAG
  vertretung: { master: "chefin", chefin: "teamleiter", teamleiter: "einsatzleiter", einsatzleiter: "teamleiter", statistiker: "projektmanager",
    kraftstoff: "fuhrpark", fuhrpark: "kraftstoff", verwaltung: "qm", lohn: "chefin", material: "fuhrpark", lnb: "projektmanager",
    projektmanager: "lnb", unterkunft: "fahrgemeinschaft", fahrgemeinschaft: "unterkunft", qm: "verwaltung" },
  // stadt/einstellungen-2.json · selbst.global.optionen
  selbst: ["Ich informiere", "Ich schlage vor", "Ich mache es nach deinem Ja", "Ich mache es selbst, du kannst widersprechen", "Ich passe auch meine Schwellen an"],
});
const LABEL = { master: "Administrator", chefin: "Geschäftsführung", teamleiter: "Teamleiter", einsatzleiter: "Einsatzleitung", statistiker: "Statistiker",
  kraftstoff: "Kraftstoff", fuhrpark: "Fuhrpark", verwaltung: "Verwaltung", material: "Materialwirtschaft", lnb: "LN-Management",
  projektmanager: "Projektmanager", unterkunft: "Unterkunft", fahrgemeinschaft: "Fahrgemeinschaft", qm: "Qualitätsmanagement" };

const zaehler = { geprueft: 0, richtig: 0, anders: 0 };
const maquette = (ist, soll) => { zaehler.geprueft += 1; if (JSON.stringify(ist) === JSON.stringify(soll)) zaehler.richtig += 1; else zaehler.anders += 1; expect(ist).toEqual(soll); };

/** 6 semaines inventées : Glied 1 = 100 Std., les autres en parts. */
const HISTORIE = { zeilen: ["2026-11-02", "2026-11-09", "2026-11-16", "2026-11-23", "2026-11-30", "2026-12-07"].flatMap((montag, i) => [
  { montag, glied: 1, stunden: 100 }, { montag, glied: 2, stunden: 99 }, { montag, glied: 3, stunden: 90 + i },
  { montag, glied: 4, stunden: 88 }, { montag, glied: 5, stunden: 80 + i }, { montag, glied: 6, stunden: 70 }, { montag, glied: 7, stunden: 60 }]) };
const SOLL = { soll: [{ ziel: "glied:3", wert: 0.92, einheit: "anteil", art: "ersetzt", stand: "2026-12-01" }], darf_regeln: true };
const ein = (r, id) => r.eintraege.find((e) => e.id === id);

describe("O4 · module pur", () => {
  it("aucun import React, supabase ou fetch ; aucune horloge ; pas de « h » pour les heures", () => {
    const src = fs.readFileSync(path.join(process.cwd(), "src/modules/planspiel1215/lesen/wasWaere.js"), "utf8");
    const code = src.replace(/\/\/[^\n]*/g, "");
    expect(code).not.toMatch(/from\s+["'](react|@supabase)|supabase|fetch\(|Date\.now|new Date\(/);
    expect(code).not.toMatch(/\d\s?h\b|"\s?h"/);
    expect(src).toMatch(/zwilling_soll_lesen/);
    expect(src).toMatch(/netz_zwilling_verlauf/);
  });
  it("sans source : rien d'inventé — « nicht gelesen », Lohn et Machbarkeit gris", () => {
    const r = lesenWasWaere({}, { profil: "chefin", heute: HEUTE });
    expect(r.stand.heute).toBe(HEUTE);
    expect(r.eintraege.map((e) => e.id)).toEqual(["grau:lohn", "grau:machbarkeit"]);
    expect(r.eintraege.every((e) => e.grau && e.zeilen.length === 0 && e.darfEinstellen === false)).toBe(true);
    expect(r.nichtGemessen).toEqual([{ id: "vertretung:matrix", was: "Vertretungen (zwilling_regler_lesen)", grund: "nicht gelesen" }]);
    expect(lesenWasWaere(null).eintraege.length).toBe(2);
  });
});

describe("O4 · Soll (sollJeGliederVoll)", () => {
  it("Gesamt-Soll : chaque maillon avant/après = la fonction de la prod ; Glied 6 jamais affiché", () => {
    const versuch = { art: "soll", eingabe: { ziel: "gesamt", geste: "ersetzen", wert: 0.9 } };
    const r = lesenWasWaere({ leitstand: { soll: SOLL, historie: HISTORIE }, gemessen: [1, 2, 3, 4, 5, 7], versuche: [versuch] }, { profil: "master", heute: HEUTE });
    const e = ein(r, "soll:0");
    const anteile = anteileAusHistorie(HISTORIE.zeilen); const opt = { gemessen: new Set([1, 2, 3, 4, 5, 7]) };
    const vor = sollJeGliederVoll(SOLL.soll, anteile, opt);
    const nach = sollJeGliederVoll([...SOLL.soll, { ziel: "gesamt", wert: 0.9, einheit: "anteil", art: "ersetzt", stand: "Probe" }], anteile, opt);
    const erwartet = [2, 3, 4, 5, 7].filter((nr) => vor[nr].wert !== nach[nr].wert).map((nr) => ({ nr, vorher: prozent(vor[nr].wert), nachher: prozent(nach[nr].wert) }));
    expect(erwartet.length).toBeGreaterThan(0);
    expect(e.zeilen.map((z) => ({ nr: Number(z.text.split(" ")[1]), vorher: z.vorher, nachher: z.nachher }))).toEqual(erwartet);
    expect(e.zeilen.some((z) => /Glied 6/.test(z.text))).toBe(false);
    expect(JSON.stringify(e)).not.toMatch(/Freigegeben/);
    expect(e.darfEinstellen).toBe(true);
    expect(r.nichtGemessen).toEqual([]);   // 2..5 et 7 mesurés ; le 6 n'est jamais listé
  });
  it("Glied 6 : gris ; Glied 1 : refusé (contrat) ; maillon non mesuré → « nicht gemessen »", () => {
    const r = lesenWasWaere({ leitstand: { soll: SOLL, historie: HISTORIE }, gemessen: [1, 2, 3], versuche: [
      { art: "soll", eingabe: { ziel: "glied:6", geste: "ersetzen", wert: 0.5 } },
      { art: "soll", eingabe: { ziel: "glied:1", geste: "ersetzen", wert: 0.5 } },
      { art: "soll", eingabe: { ziel: "glied:3", geste: "zuruecksetzen" } }] }, { profil: "teamleiter", heute: HEUTE });
    expect(ein(r, "soll:0").grau).toBe(true);
    expect(ein(r, "soll:0").zeilen).toEqual([]);
    expect(ein(r, "soll:1").nein).toBe(true);
    expect(ein(r, "soll:2").darfEinstellen).toBe(false);   // teamleiter : voit, ne règle pas
    expect(r.nichtGemessen.filter((n) => n.id.startsWith("soll:2:glied")).map((n) => n.id)).toEqual(["soll:2:glied:4", "soll:2:glied:5", "soll:2:glied:7"]);
    // zurücksetzen : Glied 3 repasse à la source suivante (Historie), recalculée par la prod
    const h = sollJeGliederVoll([], anteileAusHistorie(HISTORIE.zeilen), { gemessen: new Set([1, 2, 3]) });
    expect(ein(r, "soll:2").zeilen).toEqual([expect.objectContaining({ text: "Glied 3 · Bestätigt", vorher: "92 %", nachher: prozent(h[3].wert), quelleNachher: h[3].label })]);
  });
  it("contre-calcul maquette V23 : la valeur de départ de chaque maillon (sans Soll ni historique)", () => {
    for (const nr of [2, 3, 4, 5, 7]) {
      const r = lesenWasWaere({ leitstand: { soll: { soll: [] }, historie: { zeilen: [] } }, versuche: [{ art: "soll", eingabe: { ziel: `glied:${nr}`, geste: "ersetzen", wert: 0.5 } }] }, { profil: "chefin", heute: HEUTE });
      const z = ein(r, "soll:0").zeilen.find((x) => x.text.startsWith(`Glied ${nr} `));
      maquette(z.vorher, `${MAQUETTE_V23.sollStart[nr]} %`);
      maquette(z.quelleVorher, "Startwert des Konzepts");
    }
    for (const nr of [1, 6]) {
      const e = ein(lesenWasWaere({ versuche: [{ art: "soll", eingabe: { ziel: `glied:${nr}`, geste: "ersetzen", wert: 0.5 } }] }), "soll:0");
      maquette(!!(e.grau || e.nein), MAQUETTE_V23.sollGesperrt[nr]);
    }
  });
});

describe("O4 · Fristen (fristGefunden)", () => {
  const FRISTEN = [
    { art: "schritt", element: "nachtrag#2", portee: "firma", portee_ref: "", wert: 5, einheit: "werktage", aktiv: true },
    { art: "schritt", element: "nachtrag#2", portee: "profil", portee_ref: "projektmanager", wert: 3, einheit: "werktage", aktiv: true },
  ];
  it("la plus précise gagne, avant et après = la fonction de la prod", () => {
    const r = lesenWasWaere({ regler: { fristen: FRISTEN, matrix: [] }, versuche: [
      { art: "fristen", eingabe: { art: "schritt", element: "nachtrag#2", portee: "profil", ref: "projektmanager", wert: 2, einheit: "werktage" } },
      { art: "fristen", eingabe: { art: "vorwarnung", element: "abfahrt", portee: "firma", wert: 36, einheit: "stunden" } },
      { art: "fristen", eingabe: { art: "schritt", element: "nachtrag#2", portee: "profil", ref: "projektmanager", wert: null, einheit: "werktage" } },
      { art: "fristen", eingabe: { art: "schritt", element: "monatsabschluss_lohn#1", portee: "firma", wert: 3, einheit: "werktage" } }] }, { profil: "chefin", heute: HEUTE });
    expect(fristGefunden("schritt", "nachtrag#2", { profil: "projektmanager" }, FRISTEN).wert).toBe(3);
    expect(ein(r, "fristen:0").zeilen[0]).toEqual({ text: "nachtrag#2 · Projektmanager", vorher: "3 Werktage", nachher: "2 Werktage" });
    expect(ein(r, "fristen:1").zeilen[0]).toEqual({ text: "abfahrt", vorher: "Standard der App", nachher: "36 Std." });
    expect(ein(r, "fristen:2").zeilen[0].nachher).toBe("5 Werktage");   // enlevée : la Frist firma reprend
    expect(ein(r, "fristen:3").grau).toBe(true);
    expect(ein(r, "fristen:3").zeilen).toEqual([]);
  });
  it("liste non lue → « nicht gelesen », jamais 0", () => {
    const r = lesenWasWaere({ versuche: [{ art: "fristen", eingabe: { art: "schritt", element: "nachtrag#2", wert: 4, einheit: "werktage" } }] }, { heute: HEUTE });
    expect(ein(r, "fristen:0").zeilen[0].vorher).toBe("nicht gelesen");
    expect(r.nichtGemessen.some((n) => n.id === "fristen:0:fristen" && n.grund === "nicht gelesen")).toBe(true);
  });
});

describe("O4 · Vertretung (vorschlagFuer)", () => {
  it("sans brouillon : les propositions du Zwilling ; Lohnbuchhaltung grise, jamais proposée", () => {
    const matrix = Object.keys(MAQUETTE_V23.vertretung).map((profil) => ({ profil, vertretung: profil === "qm" ? "verwaltung" : null, abwesend: profil === "fuhrpark" }));
    const r = lesenWasWaere({ regler: { matrix } }, { profil: "chefin", heute: HEUTE });
    const v = r.eintraege.filter((e) => e.vorschlag);
    expect(v.some((e) => /Lohnbuchhaltung/.test(JSON.stringify(e)))).toBe(false);
    expect(v.some((e) => e.id.endsWith(":qm"))).toBe(false);   // déjà réglée : jamais remplacée par une proposition
    for (const e of v) {
      const profil = e.id.split(":").pop();
      maquette(e.zeilen[0].nachher, LABEL[MAQUETTE_V23.vertretung[profil]]);
    }
    expect(v.length).toBe(13);
    expect(ein(r, "vertretung:vorschlag:fuhrpark").satz).toMatch(/Heute ist niemand da: Kraftstoff bekommt die Aufgaben\./);
  });
  it("brouillon : avant/après, refus, Lohn gris", () => {
    const matrix = [{ profil: "lnb", vertretung: "projektmanager", abwesend: false }];
    const r = lesenWasWaere({ regler: { matrix }, versuche: [
      { art: "vertretung", eingabe: { profil: "lnb", vertretung: "keine" } },
      { art: "vertretung", eingabe: { profil: "lnb", vertretung: "lnb" } },
      { art: "vertretung", eingabe: { profil: "lohn", vertretung: "chefin" } },
      { art: "vertretung", eingabe: { profil: "qm", vertretung: "verwaltung" } }] }, { profil: "master", heute: HEUTE });
    expect(ein(r, "vertretung:0").zeilen[0]).toEqual({ text: "LN-Management", vorher: "Projektmanager", nachher: "keine" });
    expect(ein(r, "vertretung:1").nein).toBe(true);
    expect(ein(r, "vertretung:2").grau).toBe(true);
    expect(ein(r, "vertretung:3").zeilen[0].vorher).toBe("nicht gelesen");
  });
});

describe("O4 · Selbstständigkeit (vorschau du serveur, vorschauSatz)", () => {
  const LESEN = { global: 2, bereiche: [{ bereich: "planung", stufe: 3 }], vorschau: [{ stufe: 4, allein: 12, nach_ja: 3, bleiben: 5, warum: { lohn: 2, projekte: 3 } }] };
  it("les chiffres sont ceux de la lecture, mis en phrase par la prod ; chefin seule", () => {
    const r = lesenWasWaere({ selbst: LESEN, versuche: [{ art: "selbst", eingabe: { stufe: 4 } }, { art: "selbst", eingabe: { stufe: 5, bereich: "planung" } },
      { art: "selbst", eingabe: { stufe: 2, bereich: "lohn" } }, { art: "selbst", eingabe: { stufe: 3 } }] }, { profil: "master", heute: HEUTE });
    const e = ein(r, "selbst:0");
    expect(e.satz).toContain(vorschauSatz(LESEN.vorschau[0]));
    expect(e.zeilen[0]).toEqual({ text: "überall", vorher: "Stufe 2", nachher: `Stufe 4 · ${SELBST_STUFEN[3].satz}` });
    expect(e.darfEinstellen).toBe(false);   // le droit serveur : chefin seule
    expect(lesenWasWaere({ selbst: LESEN, versuche: [{ art: "selbst", eingabe: { stufe: 4 } }] }, { profil: "chefin" }).eintraege[0].darfEinstellen).toBe(true);
    expect(ein(r, "selbst:1").zeilen[0]).toEqual({ text: "Planung", vorher: "Stufe 3", nachher: `Stufe 5 · ${SELBST_STUFEN[4].satz}` });
    expect(ein(r, "selbst:2").grau).toBe(true);
    expect(r.nichtGemessen.some((n) => n.id === "selbst:3:vorschau" && n.grund === "nicht gemessen")).toBe(true);
  });
  it("contre-calcul maquette V23 : les cinq crans", () => {
    for (let n = 1; n <= 5; n += 1) {
      const z = ein(lesenWasWaere({ selbst: { global: null }, versuche: [{ art: "selbst", eingabe: { stufe: n } }] }), "selbst:0").zeilen[0];
      maquette(z.nachher, `Stufe ${n} · ${MAQUETTE_V23.selbst[n - 1]}`);
    }
  });
});

describe("O4 · Netz (entwurfAuswerten + simuliereEinstellung)", () => {
  const STICHTAG = "2026-11-30";
  const uid = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
  const vorgang = (i, auf, zu) => {
    const id = uid(100 + i);
    return { v: { id, ablauf_id: "arbeitsunfall", nr: 1, anlass: `d${i}`, signal: null, herkunft: "dossier", funktion_id: null, traeger_da: true,
      frist: auf.slice(0, 10), eroeffnet_am: auf, stand: "offen", geschlossen_am: null, durch_motor: false, grund: null, vorschlag_id: null },
    a: [{ id: uid(500 + i), schluessel: `sim:schliessen:vorgang:${id}`, aktion: "schliessen", vorgang_id: id, vorschlag_id: null, ablauf_id: "arbeitsunfall",
      nr: 1, signal: null, palier: null, grund: "erledigt", stufe: 1, simuliert: true, zustand: "simuliert", erstellt_am: zu, erledigt_am: null, durch_motor: false, durch_mensch: false }] };
  };
  const d = [vorgang(1, "2026-11-03T08:00:00Z", "2026-11-04T08:00:00Z"), vorgang(2, "2026-11-10T08:00:00Z", "2026-11-12T08:00:00Z")];
  const VERLAUF = {
    format: 1, stichtag: STICHTAG, von: "2026-11-02", tage: 28,
    einstellungen: { version: 1, werte: { ...STANDARD, testmodus: false } }, stufen: [],
    ablaeufe: [{ id: "arbeitsunfall", schritte: [{ nr: 1, funktion_id: "einsatzleitung", frist_werktage: 0 }] },
      { id: "lohn_monat", schritte: [{ nr: 1, funktion_id: "verwaltung", frist_werktage: 2 }] }],
    schutz: { "ablauf:arbeitsunfall": null, "schritt:arbeitsunfall#1": null, "ablauf:lohn_monat": "paie", "schritt:lohn_monat#1": "paie", "signal:glocke:arbeitsunfall": null },
    feiertage: [], funktionen: [{ id: "einsatzleitung", ohne_traeger: [], ohne_vertretung: [] }, { id: "verwaltung", ohne_traeger: [], ohne_vertretung: [] }],
    gf_anzahl: 2, vorschlaege: [], vorgaenge: d.map((x) => x.v), aktionen: d.flatMap((x) => x.a), dossiers: [],
  };
  const ENTWURF = { werte: {}, stufen: { "ablauf|arbeitsunfall|schliessen": 3, "ablauf|arbeitsunfall|weitergeben": 3 } };
  it("chaque chiffre = ergebnisKurz(simuliereEinstellung(…)) de la prod", () => {
    const r = lesenWasWaere({ netzVerlauf: VERLAUF, versuche: [{ art: "netz", eingabe: { entwurf: ENTWURF } }] }, { profil: "chefin", heute: HEUTE });
    const a = entwurfAuswerten(VERLAUF, ENTWURF);
    const k = ergebnisKurz(simuliereEinstellung(VERLAUF, a.alt, a.neu, { stichtag: STICHTAG }));
    const e = ein(r, "netz:0");
    const z = (t) => e.zeilen.find((x) => x.text === t);
    expect(z("Von allein erledigt")).toEqual({ text: "Von allein erledigt", vorher: String(k.alt.ausgefuehrt), nachher: String(k.neu.ausgefuehrt) });
    expect(z("Vorgeschlagen").nachher).toBe(String(k.neu.vorgeschlagen));
    expect(z("Erinnerungen").vorher).toBe(String(k.alt.glocken));
    expect(e.satz).toContain(`${k.geaendert} `);
    expect(e.satz).toContain(`${k.hoch} höher`);
    expect(k.neu.ausgefuehrt).toBeGreaterThan(k.alt.ausgefuehrt);   // le réglage a bien un effet
    const dauer = z("Mittlere Dauer");
    expect(dauer.vorher).toBe(k.alt.mittel_stunden == null ? "nicht gemessen" : `${String(Math.round(k.alt.mittel_stunden * 10) / 10).replace(".", ",")} Std.`);
  });
  it("un réglage qui touche la paie : gris, aucun chiffre ; sans verlauf : « nicht gelesen » ; brouillon vide : refus", () => {
    const r = lesenWasWaere({ netzVerlauf: VERLAUF, versuche: [{ art: "netz", eingabe: { entwurf: { werte: {}, stufen: { "ablauf|lohn_monat|schliessen": 3 } } } },
      { art: "netz", eingabe: { entwurf: { werte: {}, stufen: {} } } }] }, { profil: "chefin", heute: HEUTE });
    expect(ein(r, "netz:0").grau).toBe(true);
    expect(ein(r, "netz:0").zeilen).toEqual([]);
    expect(ein(r, "netz:1").nein).toBe(true);
    const s = lesenWasWaere({ versuche: [{ art: "netz", eingabe: { entwurf: ENTWURF } }] }, { heute: HEUTE });
    expect(ein(s, "netz:0").zeilen).toEqual([]);
    expect(s.nichtGemessen.some((n) => n.id === "netz:0:verlauf" && n.grund === "nicht gelesen")).toBe(true);
  });
});

describe("O4 · gris : jamais la paie, jamais la Machbarkeit", () => {
  it("un essai Lohn ou Machbarkeit reste gris, sans chiffre ni droit", () => {
    const r = lesenWasWaere({ versuche: [{ art: "lohn", eingabe: { wert: 1 } }, { art: "machbarkeit", eingabe: {} }, { art: "irgendwas", eingabe: {} }] }, { profil: "chefin", heute: HEUTE });
    expect(ein(r, "grau:lohn:0")).toMatchObject({ grau: true, zeilen: [], darfEinstellen: false, satz: GRAU[0].satz });
    expect(ein(r, "grau:machbarkeit:1")).toMatchObject({ grau: true, zeilen: [], darfEinstellen: false, satz: GRAU[1].satz });
    expect(ein(r, "unbekannt:2").nein).toBe(true);
    expect(JSON.stringify(r)).not.toMatch(/\b0 Std\.|"0"/);
  });
  it("compte « vérifié / juste / différent de la maquette »", () => {
    console.log(`O4 maquette V23 : ${zaehler.geprueft} geprüft · ${zaehler.richtig} richtig · ${zaehler.anders} anders`);
    expect(zaehler.anders).toBe(0);
    expect(zaehler.geprueft).toBe(30);
  });
});
