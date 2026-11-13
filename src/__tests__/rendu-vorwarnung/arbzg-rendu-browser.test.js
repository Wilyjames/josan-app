// ============================================================
//  M1.allumage (13.11.2026) — BANC NAVIGATEUR de josan.arbzg_tor (JA4). Pilote : arbzg-rendu.mjs (AUS puis EIN).
//  Base prod 5e92b454df : build de prod local, monde PGlite, double PostgREST, 0 réseau hors 127.0.0.1, téléphone 390×844.
//  AUS = planung:arbzg_streng=an seul ; EIN = les deux clés (josan.arbzg_tor=ein ET planung:arbzg_streng=an).
//  Semaine semée : un Mitarbeiter du monde déjà 8 h (06-14) le jour J dans « Banc ArbZG Lang » ; le poser dans
//  « Banc ArbZG Kurz EL/GF » (15-19) = 12 h ce jour-là et 1 h de repos → T37 refuse.
//  Captures : $BANK_TMP/vorwarnung-bilder/arbzg-*-390-*.png. JSON : $BANK_TMP/arbzg-ergebnis.json.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";

const TMP = process.env.BANK_TMP || os.tmpdir();
const DIST = path.join(TMP, "arbzg-dist");   // nav37 vfqc : un dist PAR banc (4 bancs construisaient le même dossier en parallèle)
const BILDER = path.join(TMP, "vorwarnung-bilder");
const SKRIPT = path.join("src", "__tests__", "rendu-vorwarnung", "arbzg-rendu.mjs");
const VERWEIGERT = "ArbZG: Speichern verweigert";
const lauf = (args) => {
  const a = execFileSync(process.execPath, [SKRIPT, "--dist", DIST, "--bilder", BILDER, ...args],
    { env: { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(VITEST|VITE_TEST|TEST$|NODE_ENV$|MODE$)/.test(k))), TZ: "Europe/Berlin" },
      encoding: "utf8", timeout: 900000, maxBuffer: 1 << 26 });
  return JSON.parse(a.split("\n").find((z) => z.startsWith("ERGEBNIS ")).slice("ERGEBNIS ".length));
};
let aus, ein;
beforeAll(() => { aus = lauf(["--neu-bauen"]); ein = lauf(["--ein"]); }, 2400000);
afterAll(() => { try { fs.writeFileSync(path.join(TMP, "arbzg-ergebnis.json"), JSON.stringify({ aus, ein }, null, 1)); } catch { /* rapport seul */ } });

const sauber = (m, name) => {
  expect(m && m.da, `${name} : présent`).toBe(true);
  expect(m.sichtbar, `${name} : visible`).toBe(true);
  expect(m.nativ, `${name} : boutons natifs`).toEqual([]);
  expect(m.kleber, `${name} : textes collés au bord`).toEqual([]);
  expect(m.ueberlauf, `${name} : déborde de 390 px (${m.links}..${m.rechts} / ${m.fenster})`).toBe(false);
  expect(m.queren, `${name} : la page défile de côté`).toBeLessThanOrEqual(0);
};
const fokusOk = (p, name) => {
  expect(p.feldFokus && p.feldFokus.sichtbar, `${name} : focus du champ du nom invisible ${JSON.stringify(p.feldFokus)}`).toBe(true);
  expect((p.fokus || []).filter((f) => !f.sichtbar), `${name} : focus invisible dans le Kasten`).toEqual([]);
};
const arbzgAmFeld = (p) => (p.versuche || []).some((v) => (v.refus || "").includes(VERWEIGERT));
const arbzgToastFrueh = (p) => (p.versuche || []).some((v) => (v.toastsFrueh || []).some((t) => (t.text || "").includes(VERWEIGERT)));

describe("josan.arbzg_tor · le monde (AUS puis EIN), 390×844", () => {
  it("les clés exactes ; semaine semée ; droits du monde ; 0 sortie ; aucune erreur console neuve sous EIN", () => {
    for (const r of [aus, ein]) {
      expect(r.fehler).toBeUndefined();
      expect(r.fremd).toEqual([]);
      expect(r.readFrom.streng).toBe("an");
      expect(r.kandidaten.length).toBeGreaterThan(0);
      expect(r.seedKontrolle.lang.gefunden && r.seedKontrolle.el.gefunden && r.seedKontrolle.gf.gefunden, JSON.stringify(r.seedKontrolle)).toBe(true);
      expect(r.seedKontrolle.lang.gemeldet).toBe(r.kandidaten[0].name);
      expect(r.seedKontrolle.el.gemeldet).toBe("");
    }
    expect(aus.readFrom.tor).toBeNull();
    expect(ein.readFrom.tor).toBe("ein");
    expect(ein.rechte.einsatzleiter || []).toContain("plan.write");
    expect(ein.rechte.einsatzleiter || []).not.toContain("sonder.arbzg_ausnahme");
    expect(ein.rechte.geschaeftsfuehrung || []).toContain("sonder.arbzg_ausnahme");
    expect(ein.rechte.unterkunft || []).not.toContain("plan.write");
    expect(ein.konsole.filter((x) => !aus.konsole.includes(x))).toEqual([]);
  });
});

describe("Einsatzleitung (plan.write, sans sonder.arbzg_ausnahme)", () => {
  it("EIN : poser le nom → « ArbZG: Speichern verweigert » visible, propre à 390 px, la cellule n'est PAS posée", () => {
    const p = ein.el;
    expect(p.kasten.weg, JSON.stringify(p.kasten)).not.toBeNull();
    expect(p.kasten.nurLesen).toBe(false);
    expect(p.ergebnis, JSON.stringify(p.versuche)).toBeTruthy();
    expect(["arbzg-feld", "arbzg-toast"], JSON.stringify(p.versuche)).toContain(p.ergebnis.art);
    // La Meldung : le motif sous le champ (NamensWahl → zellePruefen) et/ou le toast (setP) ; au moins l'un, propre.
    const meldungen = [p.feldMeldung, p.toastMeldung].filter((m) => m && m.da);
    expect(meldungen.length, "aucune Meldung ArbZG mesurée").toBeGreaterThan(0);
    for (const m of meldungen) { expect(m.text).toContain(VERWEIGERT); sauber(m, "Meldung ArbZG"); }
    expect(p.ergebnis.server.gemeldet, "la cellule est posée au serveur").toBe("");
    // M1 12:56Z : motif sous le champ visible à 390 px, sans débordement, lu (aria-live / role) ou rattaché (aria-describedby).
    if (p.ergebnis.art === "arbzg-feld") {
      const y = p.ergebnis.refusA11y;
      expect(y, "motif sous le champ absent du relevé").toBeTruthy();
      expect(y.sichtbar, "motif visible").toBe(true);
      expect(y.links, "motif dans l'écran (gauche)").toBeGreaterThanOrEqual(0);
      expect(y.rechts, "motif dans l'écran (droite, 390 px)").toBeLessThanOrEqual(y.sicht);
      expect(y.ueberlauf, "texte du motif qui déborde").toBe(false);
      const lu = ["status", "alert"].includes(y.role) || ["polite", "assertive"].includes(y.ariaLive) || y.describedby;
      expect(lu, `motif ni lu ni rattaché : ${JSON.stringify(y)}`).toBe(true);
    }
    expect(p.queren).toBeLessThanOrEqual(0);
    fokusOk(p, "Einsatzleitung EIN");
  });
  it("AUS : pas de refus ArbZG À LA CELLULE (ni sous le champ, ni toast dans la 1re demi-seconde) — le reste relevé", () => {
    const p = aus.el;
    expect(p.kasten.weg, JSON.stringify(p.kasten)).not.toBeNull();
    expect(arbzgAmFeld(p), JSON.stringify(p.versuche)).toBe(false);
    expect(arbzgToastFrueh(p), JSON.stringify(p.versuche)).toBe(false);
    // relevé, non jugé : p.ergebnis.art, p.ergebnis.toastsAlle (porte de T37 au dépôt), p.ergebnis.server
  });
});

describe("Geschäftsführung (sonder.arbzg_ausnahme)", () => {
  it("EIN : pas arrêtée à la cellule (aucun refus ArbZG sous le champ ni toast immédiat) — dépôt et serveur relevés", () => {
    const p = ein.gf;
    expect(p.kasten.weg, JSON.stringify(p.kasten)).not.toBeNull();
    expect(p.ergebnis, JSON.stringify(p.versuche)).toBeTruthy();
    expect(arbzgAmFeld(p), JSON.stringify(p.versuche)).toBe(false);
    expect(arbzgToastFrueh(p), JSON.stringify(p.versuche)).toBe(false);
    expect(p.queren).toBeLessThanOrEqual(0);
    fokusOk(p, "Geschäftsführung EIN");
    // relevé, non jugé : p.ergebnis.toastsAlle (la porte de T37 décide au dépôt), p.ergebnis.server.gemeldet
  });
});

describe("profil sans plan.write (unterkunft)", () => {
  it("l'écran ne change pas entre AUS et EIN ; rien d'écrivable", () => {
    expect(ein.uk.textNorm.length).toBeGreaterThan(0);
    expect(ein.uk.textNorm).toBe(aus.uk.textNorm);
    if (ein.uk.kastenTextNorm != null || aus.uk.kastenTextNorm != null) expect(ein.uk.kastenTextNorm).toBe(aus.uk.kastenTextNorm);
    expect(ein.uk.schreibbar).toBe(false);
    expect(aus.uk.schreibbar).toBe(false);
    expect(ein.uk.queren).toBeLessThanOrEqual(0);
  });
});

// M1 13:16Z : 4/5 jugé « rouge = Kasten préexistant, pas la clé ». Preuve : sous AUS, les champs Name de la ligne
// « Gemeldet als » dépassent déjà 390 px, comme sous EIN. Cet it ne change AUCUNE attente des its ci-dessus.
describe("preuve : le débordement est celui du Kasten (AUS comme EIN)", () => {
  it("einsatzleiter : champs Name au-delà de 390 px sous AUS, au même bord que sous EIN", () => {
    const a = (aus.el || {}).nameFelder; const e = (ein.el || {}).nameFelder;
    console.log("KASTEN-BREITE", JSON.stringify({ aus: a && { max: a.maxRechts, n: a.anzahl, sel: a.minLinksSelect }, ein: e && { max: e.maxRechts, n: e.anzahl, sel: e.minLinksSelect } }));
    expect(a && a.anzahl, "champs Name relevés sous AUS").toBeGreaterThan(0);
    expect(a.maxRechts, "AUS : champ Name au-delà de 390 px").toBeGreaterThan(a.sicht);
    expect(a.maxRechts, "même bord droit sous AUS et EIN").toBe(e.maxRechts);
  });
});
