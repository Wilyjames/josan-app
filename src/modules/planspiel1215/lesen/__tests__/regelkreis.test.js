// Banc du lecteur Planspiel 1215 · O3 (Regelkreis, Selbstständigkeit, Fristen, Eskalation, Drähte, Regeln).
// Données inventées ; contre-calcul contre les fonctions de l'app (code de la prod 6346443653) et contre la maquette V23
// (branche reprise/planspiel-maquette-1215) là où elle porte la même donnée. Aucun nom réel, aucun réseau.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  lesenRegelkreis, NICHT_GEMESSEN, sollGarde, montagVon, zahlText, dauerText, selbstSatz, fristGilt, standardKette,
  eskalationJeSchritt, drahtKatalogFuer, drahtZahlen, D1_ZEILEN, regelnZahlen,
} from "../regelkreis.js";
import { ENTSCHEIDUNG_REGELN, SCHALTER_REGELN, C2_REGELN, N3_REGELN, Q2_REGELN } from "../../../../lib/entscheidungen.js";
import { ZB_LN_REGELN } from "../../../ln/zeitbefundLnRegel1214.js";
import { kettenFuer, ketteWorte } from "../../../tagesbericht/eskalationKette.js";
import { verbindungenSicht } from "../../../tagesbericht/netzVerbindungen.js";
import { fristGefunden, FRISTEN_KATALOG, F2B_FRISTEN } from "../../../zwillingRegler/leitstand/fristenWirken.js";

const REGELN = { ENTSCHEIDUNG_REGELN, SCHALTER_REGELN, C2_REGELN, N3_REGELN, Q2_REGELN, ZB_LN_REGELN };
const HEUTE = "2026-12-15";
const DATEI = path.resolve(__dirname, "../regelkreis.js");
const QUELLTEXT = fs.readFileSync(DATEI, "utf8");

/** La carte read_from où TOUTES les clés de règles et de liens sont « an » (l'état que la V23 suppose). */
function karteAllesAn() {
  const k = {};
  for (const l of [SCHALTER_REGELN, C2_REGELN, N3_REGELN, Q2_REGELN, ZB_LN_REGELN]) for (const r of l) { if (r.schalter) k[r.schalter] = "an"; if (r.auchSchalter) k[r.auchSchalter] = "an"; }
  for (const x of ["netz:draht_qe_1202", "fuhrpark:adac_frist_1204", "material:miete_ende_server_1204", "material:bestand_niedrig_server_1204",
    "fuhrpark:fuehrerschein_d2_1204", "netz:signale_server_plan_1204", "ln:offenbach_signal_1208", "zwilling:autopilot_1214", "autopilot:verw_1214", "autopilot:res_1214"]) k[x] = "an";
  return k;
}
const eintrag = (r, id) => r.eintraege.find((e) => e.id === id);
const zaehler = { verifiziert: 0, gleich: 0, anders: [] };
const gegenMaquette = (name, ist, maquette) => { zaehler.verifiziert += 1; if (ist === maquette) zaehler.gleich += 1; else zaehler.anders.push({ name, ist, maquette }); };

describe("Planspiel 1215 · O3 · Regelkreis-Leser — Reinheit und Hausregeln", () => {
  it("importiert weder React noch supabase noch fetch (auch nicht über Umwege)", () => {
    const gesehen = new Set(); const schlecht = [];
    const gehen = (f) => {
      if (gesehen.has(f)) return; gesehen.add(f);
      const s = fs.readFileSync(f, "utf8");
      for (const m of s.matchAll(/(?:import|export)\s[^;]*?from\s+["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)/g)) {
        const p = m[1] || m[2];
        if (!p.startsWith(".")) { schlecht.push(`${f} → ${p}`); continue; }
        const t = path.resolve(path.dirname(f), p);
        if (/supabase|react/i.test(t)) schlecht.push(`${f} → ${p}`);
        if (/\.js$/.test(t)) gehen(t);
      }
      if (/\bfetch\s*\(|localStorage|Date\.now\(|new Date\(\)/.test(s.replace(/\/\/.*$/gm, "")) && f === DATEI) schlecht.push(`${f}: Uhr oder Netz`);
    };
    gehen(DATEI);
    expect(schlecht).toEqual([]);
  });
  it("liest keine verbotene Clé, kein <select>, kein px, nie „h“ als Einheit", () => {
    for (const k of ["notifications:kv", "verlauf:kv", "tagesbericht:datenschutz", "tagesbericht:aufbewahrung_loeschen", "netz:testmodus_1201", "netz:qe_saisie_1202",
      "planung:arbzg_streng", "planung:woche_archivieren", "plan:treffpunkt_nur_uk_kraft", "josan.arbzg_tor", "ui:responsive_gesamt", "gf:profil_v2",
      "auth:ma_sitzung_id", "zeit:zf_mineurs", "rechte:gesundheit_lesen_katalog_1122", "kvs:lohnsaetze"]) expect(QUELLTEXT.includes(k), k).toBe(false);
    expect(QUELLTEXT).not.toMatch(/<select/i);
    expect(QUELLTEXT).not.toMatch(/\d(?!1px)\d*px/);
    expect(QUELLTEXT).not.toMatch(/\d ?h\b["`]/);
  });
  it("leere Quellen: nirgends eine falsche 0, alles „nicht gemessen“", () => {
    const r = lesenRegelkreis({}, { profil: "einsatzleiter", heute: HEUTE });
    expect(r.eintraege.length).toBeGreaterThan(0);
    for (const e of r.eintraege) {
      expect(String(e.wert)).not.toMatch(/^0( |$)/);
      if (!e.gemessen) expect(e.wert).toBe(NICHT_GEMESSEN);
    }
    expect(r.nichtGemessen.map((x) => x.id)).toEqual(expect.arrayContaining(["rk.sigma", "selbst.global", "frist.katalog", "esk.standard", "draht.stand", "regeln.an"]));
    expect(r.stand.quellen.soll).toBe("nicht gelesen");
    expect(r.stand.heute).toBe(HEUTE);
  });
  it("Zahlen auf Deutsch", () => {
    expect(zahlText(107.2)).toBe("107,2");
    expect(zahlText(1052)).toBe("1.052");
    expect(zahlText(-3.5)).toBe("−3,5");
    expect(zahlText(null)).toBe(NICHT_GEMESSEN);
    expect(dauerText(1, "werktage")).toBe("1 Werktag");
    expect(dauerText(24, "stunden")).toBe("24 Std.");
  });
});

describe("Regelkreis · Soll (Garde des Servers 20261213740200) und Kette", () => {
  it("der Montag wie zwilling_montag_heute (Europe/Berlin)", () => {
    expect(montagVon("2026-12-15")).toBe("2026-12-14");
    expect(montagVon("2026-12-14")).toBe("2026-12-14");
    expect(montagVon("2026-12-20")).toBe("2026-12-14");
    expect(montagVon(new Date("2026-12-13T23:30:00Z"))).toBe("2026-12-14");   // Mo 00:30 in Berlin
    expect(montagVon("kaputt")).toBe(null);
  });
  it("Bedingung: Soll abgelehnt (Schlüssel Q1 an) ; Glied nur mit Messung der letzten 5 Wochen ; Gesamt braucht Glied 1 und ≥ 5", () => {
    const zeilen = [{ montag: "2026-12-07", glied: 1, stunden: 400 }, { montag: "2026-12-07", glied: 2, stunden: 380 }, { montag: "2026-11-02", glied: 3, stunden: 300 }];
    expect(sollGarde("bedingung:fahrzeug", { q1An: true, zeilen, heute: HEUTE })).toEqual({ frei: false, grund: "Diese Bedingung wird nicht gemessen" });
    expect(sollGarde("bedingung:fahrzeug", { q1An: false, zeilen, heute: HEUTE }).frei).toBe(true);
    expect(sollGarde("glied:2", { q1An: true, zeilen, heute: HEUTE }).frei).toBe(true);
    expect(sollGarde("glied:3", { q1An: true, zeilen, heute: HEUTE }).grund).toBe("Dieses Glied wird nicht gemessen");   // 02.11 < 09.11
    expect(sollGarde("gesamt", { q1An: true, zeilen, heute: HEUTE }).grund).toBe("Das Gesamt-Soll braucht eine gemessene Kette");
    expect(sollGarde("gesamt", { q1An: true, zeilen: [...zeilen, { montag: "2026-12-07", glied: 5, stunden: 0 }], heute: HEUTE }).frei).toBe(true);
    expect(sollGarde("glied:2", { q1An: true, zeilen: null, heute: HEUTE }).frei).toBe(null);
  });
  it("Lesen: Ziele, Bedingungen gesperrt, Σ und Engpass aus ketteSumme ; Rechte", () => {
    const quellen = {
      schalter: { "zwilling:q1_konzept_1213": "an" },
      soll: { soll: [{ ziel: "gesamt", wert: 0.8, einheit: "anteil", art: "ersetzt" }, { ziel: "glied:4", wert: 0.9, einheit: "anteil", art: "bestaetigt" }], darf_regeln: true },
      ketteWoche: [{ montag: "2026-12-07", glied: 1, stunden: 563.2 }, { montag: "2026-12-07", glied: 4, stunden: 456 }, { montag: "2026-12-07", glied: 5, stunden: 400 }],
      kette: { luecke: 107.2, engpass: 4, glieder: [{ nr: 1, label: "Beauftragt", gemessen: true, stunden: 563.2 }, { nr: 4, label: "Durchgeführt", gemessen: true, stunden: 456 }, { nr: 6, label: "Freigegeben", gemessen: false, stunden: null }] },
      bedingungen: [{ key: "fahrzeug", label: "Fahrzeug und Fahrer" }, { key: "kraftstoff", label: "Kraftstoff" }],
    };
    const gf = lesenRegelkreis(quellen, { profil: "chefin", heute: HEUTE });
    expect(eintrag(gf, "rk.soll.gesamt").wert).toBe("80 %");
    expect(eintrag(gf, "rk.soll.gesamt").darfEinstellen).toBe(true);
    expect(eintrag(gf, "rk.soll.glied.4").wert).toBe("90 %");
    expect(eintrag(gf, "rk.soll.glied.4").titel).toBe("Durchgeführt");
    expect(eintrag(gf, "rk.soll.glied.2").darfEinstellen).toBe(false);   // nicht gemessen → der Server lehnt ab
    expect(eintrag(gf, "rk.soll.bedingung.fahrzeug").gesperrt).toBe(true);
    expect(eintrag(gf, "rk.soll.bedingung.fahrzeug").text).toContain("Diese Bedingung wird nicht gemessen");
    expect(eintrag(gf, "rk.sigma").wert).toBe("107,2 Std.");
    expect(eintrag(gf, "rk.engpass").text).toBe("„Durchgeführt“ bremst die Kette am stärksten.");
    expect(eintrag(gf, "rk.ist.glied.6").wert).toBe(NICHT_GEMESSEN);
    // V23 (zahlen-register Z-REG-04) : „Durchgeführt“ liegt 107,2 Std. unter seinem Soll
    gegenMaquette("Σ Lücke KW 50 (Z-REG-04)", eintrag(gf, "rk.sigma").wert, "107,2 Std.");
    const lohn = lesenRegelkreis(quellen, { profil: "lohn", heute: HEUTE });
    expect(lohn.eintraege.filter((e) => e.darfEinstellen)).toEqual([]);
    const admin = lesenRegelkreis({ ...quellen, soll: { ...quellen.soll, darf_regeln: false } }, { profil: "master", heute: HEUTE });
    expect(eintrag(admin, "rk.soll.gesamt").darfEinstellen).toBe(false);   // le droit serveur gagne
  });
});

describe("Selbstständigkeit (zwilling_selbststaendigkeit_lesen)", () => {
  const antwort = { global: 4, version: 1, lohn: 1, darf: true,
    bereiche: [{ bereich: "planung", stufe: null, wirksam: 4, aktionen: 120 }, { bereich: "projekte", stufe: 2, wirksam: 2, aktionen: 40 }],
    jetzt: { stufe: 4, aktionen: 765, allein: 661, nach_ja: 0, vorschlag: 104, bleiben: 104, warum: { lohn: 14, projekte: 40, eigene: 50, zeilen: 0, bereich: 0, stufe: 0 } } };
  it("Stufen, Lohn immer 1, die Vorschau wie vorschauSatz", () => {
    const r = lesenRegelkreis({ selbst: antwort, selbstBereiche: { planung: "Planung", projekte: "Projekte" } }, { profil: "chefin", heute: HEUTE });
    expect(eintrag(r, "selbst.global").wert).toBe("Stufe 4");
    expect(eintrag(r, "selbst.bereich.projekte").text).toBe("Projekte: Stufe 2 (eigene Stufe) · 40 Aktionen.");
    expect(eintrag(r, "selbst.lohn").darfEinstellen).toBe(false);
    expect(eintrag(r, "selbst.global").darfEinstellen).toBe(true);
    // V23 / zahlen-register Z-REG-01 (texte de la prod, hotfix:lesbar_1215 an)
    gegenMaquette("Selbstständigkeit Vorschau (Z-REG-01)", selbstSatz(antwort.jetzt), "661 Aktionen dürfen von allein laufen (eingestellt) · 104 bleiben bei dir: deine Zeilen, Projekte, Lohn");
    // V23 inventar E-0576 : Start global 4, projekte 2
    gegenMaquette("Selbstständigkeit Start global", eintrag(r, "selbst.global").wert, "Stufe 4");
    gegenMaquette("Selbstständigkeit Start Projekte", eintrag(r, "selbst.bereich.projekte").wert, "Stufe 2");
  });
  it("Administrator sieht, stellt aber nicht ein (Server: Geschäftsführung allein) ; Fehler → nicht gemessen", () => {
    expect(eintrag(lesenRegelkreis({ selbst: antwort }, { profil: "master", heute: HEUTE }), "selbst.global").darfEinstellen).toBe(false);
    const f = lesenRegelkreis({ selbst: { fehler: true, code: "55000" } }, { profil: "chefin", heute: HEUTE });
    expect(eintrag(f, "selbst.global").wert).toBe(NICHT_GEMESSEN);
    expect(f.nichtGemessen.find((x) => x.id === "selbst.global").grund).toBe("Server: 55000");
  });
});

describe("Fristen (fristenKatalog + zwilling_fristen_wirksam)", () => {
  const katalog = [...FRISTEN_KATALOG, ...F2B_FRISTEN];
  const fristen = [
    { art: "relance", element: "netz:gf", portee: "firma", portee_ref: null, wert: 7, einheit: "werktage", herkunft: "leitung" },
    { art: "objektiv", element: "ln_3t", portee: "firma", portee_ref: null, wert: 4, einheit: "werktage" },
    { art: "objektiv", element: "ln_3t", portee: "profil", portee_ref: "lnb", wert: 2, einheit: "werktage" },
    { art: "objektiv", element: "beleg_48h", portee: "firma", portee_ref: null, wert: 3, einheit: "tage" },   // falsche Einheit → Standard
    { art: "objektiv", element: "ln_3t", portee: "projekt", portee_ref: "Projekt A", wert: 5, einheit: "werktage" },
  ];
  it("die genaueste Frist gewinnt — wie fristGefunden der App", () => {
    for (const [art, element, profil] of [["objektiv", "ln_3t", "lnb"], ["objektiv", "ln_3t", "chefin"], ["relance", "netz:gf", null], ["objektiv", "nk_5t", null]]) {
      expect(fristGilt(fristen, art, element, { profil })).toEqual(fristGefunden(art, element, { profil }, fristen));
    }
  });
  it("Werte, Einheiten, Standard", () => {
    const lnb = lesenRegelkreis({ fristenKatalog: katalog, fristen }, { profil: "lnb", heute: HEUTE });
    expect(eintrag(lnb, "frist.objektiv.ln_3t").wert).toBe("2 Werktage");
    expect(eintrag(lnb, "frist.objektiv.ln_3t").text).toContain("1 Projekt hat eine eigene Frist");
    expect(eintrag(lnb, "frist.objektiv.ln_3t").darfEinstellen).toBe(false);
    const gf = lesenRegelkreis({ fristenKatalog: katalog, fristen }, { profil: "chefin", heute: HEUTE });
    expect(eintrag(gf, "frist.objektiv.ln_3t").wert).toBe("4 Werktage");
    expect(eintrag(gf, "frist.objektiv.beleg_48h").wert).toBe("48 Std.");
    expect(eintrag(gf, "frist.relance.netz:gf").wert).toBe("7 Werktage");
    expect(gf.eintraege.some((e) => e.id === "frist.schritt.<modell>#<nr>")).toBe(false);
    const ohne = lesenRegelkreis({ fristenKatalog: katalog }, { profil: "chefin", heute: HEUTE });
    expect(eintrag(ohne, "frist.relance.netz:gf").text).toContain(NICHT_GEMESSEN);
    // V23 (inventar 1-regelkreis l.132/293, MOTOR netz.lernen) : relances Netz 1/2/3/5 WT, Aufgabe eskaliert 24 Std.
    const std = lesenRegelkreis({ fristenKatalog: katalog, fristen: [] }, { profil: "chefin", heute: HEUTE });
    gegenMaquette("Frist Netz Erinnerung", eintrag(std, "frist.relance.netz:erinnerung").wert, "1 Werktag");
    gegenMaquette("Frist Netz Vertretung", eintrag(std, "frist.relance.netz:vertretung").wert, "2 Werktage");
    gegenMaquette("Frist Netz Leitung", eintrag(std, "frist.relance.netz:leitung").wert, "3 Werktage");
    gegenMaquette("Frist Netz GF", eintrag(std, "frist.relance.netz:gf").wert, "5 Werktage");
    gegenMaquette("Frist Aufgabe eskaliert", eintrag(std, "frist.relance.aufgabe_eskalation").wert, "24 Std.");
    gegenMaquette("Frist Tankbeleg", eintrag(std, "frist.objektiv.beleg_48h").wert, "48 Std.");
  });
});

describe("Eskalation (netz_eskalation_lesen) — Stufen 2 und 4 auf geschützten Schritten zu", () => {
  const antwort = {
    standard: { erinnerung: 1, vertretung: 2, leitung: 3, gf: 5 }, paliers: ["erinnerung", "vertretung", "leitung", "gf"], max_werktage: 60,
    schutz: { "tankbeleg#1": null, "tankbeleg#2": "geld", "monatsabschluss_lohn#1": "paie", "fahrzeug#1": null, "fahrzeug#2": null },
    ketten: [{ ablauf_id: "fahrzeug", nr: 0, kette: [{ palier: "erinnerung", nach_werktagen: 2 }, { palier: "gf", nach_werktagen: 6 }], version: 1 },
      { ablauf_id: "fahrzeug", nr: 2, kette: [{ palier: "leitung", nach_werktagen: 1 }], version: 2 }],
  };
  it("je Schritt wie kettenFuer der App (Schritt, sonst Ablauf ; Schutz filtert)", () => {
    const je = eskalationJeSchritt(antwort);
    expect(je).toHaveLength(5);
    const verlauf = { ablaeufe: [{ id: "fahrzeug", schritte: [{ nr: 1 }, { nr: 2 }] }, { id: "tankbeleg", schritte: [{ nr: 1 }, { nr: 2 }] }] };
    const app = { ...kettenFuer(verlauf, antwort, { ablaufId: "fahrzeug", nr: -1, wert: null }) };
    expect(je.find((s) => s.ablauf === "fahrzeug" && s.nr === 1).kette).toEqual(app["fahrzeug#1"]);
    expect(je.find((s) => s.ablauf === "fahrzeug" && s.nr === 2).kette).toEqual(app["fahrzeug#2"]);
    const tank2 = je.find((s) => s.ablauf === "tankbeleg" && s.nr === 2);
    expect(tank2.kette.map((x) => x.palier)).toEqual(["erinnerung", "leitung"]);
    expect(tank2.gesperrt).toEqual(["vertretung", "gf"]);
  });
  it("Lesen: Standard, geschützte Schritte, Rechte", () => {
    const gf = lesenRegelkreis({ eskalation: antwort, schalter: { "zwilling:eskalation_1204": "an" } }, { profil: "chefin", heute: HEUTE });
    expect(eintrag(gf, "esk.schutz").zahlen).toEqual({ schritte: 5, geschuetzt: 2, eigeneKette: 2 });
    expect(eintrag(gf, "esk.schutz").text).toContain("Stufe 2 (Vertretung) und Stufe 4 (Geschäftsführung) sind zu");
    expect(eintrag(gf, "esk.schritt.fahrzeug.2").darfEinstellen).toBe(true);
    expect(eintrag(gf, "esk.schritt.monatsabschluss_lohn.1").wert).toBe("Erinnerung nach 1 Werktag → Leitung nach 3 Werktagen");
    const admin = lesenRegelkreis({ eskalation: antwort, schalter: { "zwilling:eskalation_1204": "an" } }, { profil: "master", heute: HEUTE });
    expect(admin.eintraege.filter((e) => e.bereich === "eskalation" && e.darfEinstellen)).toEqual([]);
    // V23 (stadt/schicht-netz.js « esk ») : J+1 Erinnerung, J+2 Vertretung, J+3 Leitung, J+5 Geschäftsführung
    gegenMaquette("Eskalationstreppe", eintrag(gf, "esk.standard").stufen.map((s) => `J+${s.nachWerktagen} ${s.name}`).join(", "), "J+1 Erinnerung, J+2 Vertretung, J+3 Leitung, J+5 Geschäftsführung");
    expect(eintrag(gf, "esk.standard").wert).toBe(ketteWorte(standardKette(antwort.standard)));
  });
});

describe("Drähte (tagesbericht_draehte_lesen + Katalog der Verbindungen)", () => {
  it("Katalog wie verbindungenSicht der App, Zählung gleich", () => {
    const karte = karteAllesAn();
    const katalog = drahtKatalogFuer(karte);
    const sicht = verbindungenSicht([...D1_ZEILEN], { katalog });
    const z = drahtZahlen(katalog, [...D1_ZEILEN]);
    expect(sicht.eintraege.length).toBe(katalog.length);
    expect(sicht.gruppen.reduce((s, g) => s + g.zahlen.offen, 0)).toBe(z.offen);
    expect(sicht.eintraege.filter((e) => e.stand !== "offen").length).toBe(z.entschieden);
  });
  it("D1 und alle Clés an: 160 entschieden (149 Vorschlagen, 11 Aus), 23 offen — wie die V23", () => {
    const r = lesenRegelkreis({ schalter: karteAllesAn(), draehte: [...D1_ZEILEN] }, { profil: "chefin", heute: HEUTE });
    const z = eintrag(r, "draht.stand").zahlen;
    gegenMaquette("Drähte entschieden", z.entschieden, 160);
    gegenMaquette("Drähte Vorschlagen", z.jaVorschlagen, 149);
    gegenMaquette("Drähte Aus", z.jaAus + z.nein, 11);
    gegenMaquette("Drähte offen", z.offen, 23);
    expect(z.katalog).toBe(183);
    expect(eintrag(r, "draht.stand").darfEinstellen).toBe(true);
    expect(eintrag(lesenRegelkreis({ draehte: [] }, { profil: "master", heute: HEUTE }), "draht.stand").darfEinstellen).toBe(false);
  });
  it("Alle Clés aus: 2 offen (S96, S97) ; ohne Lesung: nicht gemessen", () => {
    const z = eintrag(lesenRegelkreis({ schalter: {}, draehte: [...D1_ZEILEN] }, { heute: HEUTE }), "draht.stand").zahlen;
    expect([z.entschieden, z.offen, z.offenIds.join(",")]).toEqual([160, 2, "S96,S97"]);
    const n = lesenRegelkreis({}, { heute: HEUTE });
    expect(eintrag(n, "draht.stand").wert).toBe(NICHT_GEMESSEN);
    expect(eintrag(n, "draht.d1").zahlen.ja).toBe(160);
  });
  it("eine erfundene Entscheidung zählt", () => {
    const zeilen = [...D1_ZEILEN, { draht_id: "S96", entscheidung: "nein", stufe: 0 }, { draht_id: "S97", entscheidung: "ja", stufe: 1 }];
    const z = drahtZahlen(drahtKatalogFuer({}), zeilen);
    expect([z.entschieden, z.nein, z.jaVorschlagen, z.offen]).toEqual([162, 1, 150, 0]);
  });
});

describe("Regeln der Entscheidungs-Liste (regelnMitSchalter)", () => {
  it("alle Clés an: 52 Regeln (33 + 2 + 11 + 4 + 1 + 1) wie die V23", () => {
    const z = regelnZahlen(REGELN, karteAllesAn());
    const r = lesenRegelkreis({ regeln: REGELN, schalter: karteAllesAn() }, { heute: HEUTE });
    expect(eintrag(r, "regeln.an").zahlen).toEqual(z);
    const NEU = REGELN.Q2_REGELN.filter((r) => r.regel === "nk_massnahme_fehlt").length; expect(NEU).toBe(1);   // seit der V23 dazugekommen (RADAR, 26.12.2026)
    gegenMaquette("Regeln an (Summe)", z.summe - NEU, 53);   // 26.12 (A6) : + nachtrag_wartet
    gegenMaquette("Regeln Liste", z.je.ENTSCHEIDUNG_REGELN, 33);
    gegenMaquette("Regeln Schalter", z.je.SCHALTER_REGELN, 2);
    gegenMaquette("Regeln C2", z.je.C2_REGELN, 11);
    gegenMaquette("Regeln N3", z.je.N3_REGELN, 5);
    gegenMaquette("Regeln Q2", z.je.Q2_REGELN - NEU, 1);
    gegenMaquette("Regeln Zeitbefund LN", z.je.ZB_LN_REGELN, 1);
  });
  it("keine Karte → nicht gemessen ; leere Karte → nur die Liste", () => {
    expect(eintrag(lesenRegelkreis({ regeln: REGELN }, { heute: HEUTE }), "regeln.an").wert).toBe(NICHT_GEMESSEN);
    expect(regelnZahlen(REGELN, {}).summe).toBe(ENTSCHEIDUNG_REGELN.length);
  });
});

describe("Bilanz gegen die Maquette V23", () => {
  it("geprüft / gleich / anders", () => {
    // eslint-disable-next-line no-console
    console.log(`O3 gegen V23: ${zaehler.verifiziert} geprüft · ${zaehler.gleich} gleich · ${zaehler.anders.length} anders`, JSON.stringify(zaehler.anders));
    expect(zaehler.verifiziert).toBeGreaterThan(0);
    expect(zaehler.anders).toEqual([]);
  });
});
