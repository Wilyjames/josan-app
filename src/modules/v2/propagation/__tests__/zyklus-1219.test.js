// V2 · C2-SIGNALE-CYCLE (lot F3, compte 2) · concept 12.3 r. 3 et 14.7 : la trace d'exécution du dossier complète le cycle
// du signal (exécuté, vérifié) ; lu et pris en charge restent humains ; vers l'avant seulement ; clé AUS = app identique.
import { describe, it, expect, vi } from "vitest";
import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { reinheit } from "../../kern/__tests__/reinheit.js";
import { berlinMinuten } from "../../kern/zeit.js";
import { dossiersBilden } from "../dossier.js";
import { signaleBilden } from "../benachrichtigung.js";
import { markenAusSpuren, zyklusAn, ZYKLUS_SCHALTER } from "../zyklus.js";
import { readdirSync as __readdir } from "node:fs";   // PAIE (V2-RECETTE 19.12, ordre COORD) : chaque parcours de ce banc passe par __ohnePaie
import __fsStandard from "node:fs";   // I170e : espionné par la contre-épreuve PAIE (0 lecture)
import { join as __join, relative as __relativ } from "node:path";
import { PAIE_NAME as __PAIE_NAME } from "../../../../../docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs";
const __paieWurzel = new URL("../../../../../", import.meta.url).pathname;
// un fichier de paie (PAIE_NAME, plus tout chemin contenant « lohn », casse ignorée : LohnAusgleichHinweis.jsx, app-audit-lohn-*) est
// retiré de la liste par son NOM, AVANT stat et lecture : aucun parcours de ce banc ne peut l'ouvrir.
const __istPaie = (p) => { const r = (String(p).startsWith("/") ? __relativ(__paieWurzel, String(p)) : String(p)).split("\\").join("/"); return /lohn/i.test(r) || __PAIE_NAME.test(r) || __PAIE_NAME.test(`${r}/`); };
const __ohnePaie = (d, o) => __readdir(d, o).filter((e) => !__istPaie(__join(d instanceof URL ? d.pathname : String(d), typeof e === "string" ? e : e.name)));
const readdirSync = __ohnePaie;

const T0 = berlinMinuten("2026-12-14", "06:00");
const { dossiers } = dossiersBilden({ ereignisse: [
  { typ: "panne", objektRef: "fz1", zeit: T0, frist: T0 + 240, engagementIds: ["e1"] },
  { typ: "rechnung", objektRef: "p9", zeit: T0, frist: T0 + 240 },
] });
const panne = dossiers.find((d) => d.quelle.startsWith("fahrzeug"));
const rechnung = dossiers.find((d) => d.geld);
const HANDELN = panne.reagieren[0];
const op = (status, gesendet = true) => ({ status, antworten: gesendet ? [{ status: "gesendet" }, ...(status === "bestaetigt" ? [{ status: "bestaetigt" }] : [])] : [] });

describe("concept 12.3 · cycle du signal alimenté par la trace (14.7 action ≠ résultat)", () => {
  it("demande envoyée seulement (angefragt) : aucune marque déduite", () => {
    const r = markenAusSpuren({}, dossiers, [{ dossierId: panne.id, op: op("gesendet") }]);
    expect(r.abgeleitet).toEqual([]);
    expect(r.marken).toEqual({});
  });
  it("exécution confirmée par le module (attestiert) → « ausgefuehrt » au profil qui agit, rien d'autre", () => {
    const r = markenAusSpuren({}, dossiers, [{ dossierId: panne.id, op: op("bestaetigt") }]);
    expect(r.marken).toEqual({ [`${panne.id}|${HANDELN}`]: { ausgefuehrt: true } });
    expect(r.abgeleitet).toEqual([{ schluessel: `${panne.id}|${HANDELN}`, art: "ausgefuehrt", niveau: "attestiert" }]);
  });
  it("résultat relu (ergebnis_geprueft) → « ausgefuehrt » + « ergebnisGeprueft » : le signal se ferme et l'escalade tombe", () => {
    const spuren = [{ dossierId: panne.id, op: op("bestaetigt"), relesen: { antwort: true, ergebnis: true } }];
    const vorher = signaleBilden(dossiers, { jetzt: T0 + 300 }).find((s) => s.an.profil === HANDELN && s.dossierId === panne.id);
    expect(vorher.eskalation).not.toBeNull();
    const { marken } = markenAusSpuren({}, dossiers, spuren);
    const nachher = signaleBilden(dossiers, { jetzt: T0 + 300, marken }).find((s) => s.an.profil === HANDELN && s.dossierId === panne.id);
    expect(nachher.zustand).toBe("ergebnis_geprueft");
    expect(nachher.eskalation).toBeNull();
  });
  it("réponse sans résultat vérifié (antwort) : exécuté, pas vérifié", () => {
    const { marken } = markenAusSpuren({}, dossiers, [{ dossierId: panne.id, op: op("bestaetigt"), relesen: { antwort: true, ergebnis: null } }]);
    expect(marken[`${panne.id}|${HANDELN}`]).toEqual({ ausgefuehrt: true });
  });
  it("« gelesen » et « übernommen » jamais déduits ; marques humaines gardées ; vers l'avant seulement ; entrée non modifiée", () => {
    const k = `${panne.id}|${HANDELN}`;
    const ein = { [k]: { gelesen: true, uebernommen: true, ausgefuehrt: true, ergebnisGeprueft: true } };
    const r = markenAusSpuren(ein, dossiers, [{ dossierId: panne.id, op: op("gesendet") }]);
    expect(r.marken[k]).toEqual(ein[k]);
    expect(r.abgeleitet).toEqual([]);
    expect(r.marken).not.toBe(ein);
  });
  it("plusieurs opérations : le meilleur niveau du dossier compte ; dossier inconnu ignoré", () => {
    const r = markenAusSpuren({}, dossiers, [
      { dossierId: panne.id, op: op("gesendet") },
      { dossierId: panne.id, op: op("bestaetigt"), relesen: { antwort: true, ergebnis: true } },
      { dossierId: "dossier:unbekannt", op: op("bestaetigt") },
    ]);
    expect(r.abgeleitet.map((a) => a.art)).toEqual(["ausgefuehrt", "ergebnisGeprueft"]);
  });
  it("Lohn/Projekte : un dossier Geld (rechnung) ne reçoit aucune marque déduite (manuell)", () => {
    const r = markenAusSpuren({}, dossiers, [{ dossierId: rechnung.id, op: op("bestaetigt"), relesen: { antwort: true, ergebnis: true } }]);
    expect(r.abgeleitet).toEqual([]);
  });
});

describe("concept 16.6 · clé concept:v2_signal_zyklus_1219 AUS = app identique", () => {
  it("la clé n'allume que sur « an »", () => {
    expect(ZYKLUS_SCHALTER).toBe("concept:v2_signal_zyklus_1219");
    expect([zyklusAn(), zyklusAn({}), zyklusAn({ [ZYKLUS_SCHALTER]: "aus" }), zyklusAn({ [ZYKLUS_SCHALTER]: "an" })]).toEqual([false, false, false, true]);
  });
  it("pur, sans paie", () => {
    const f = new URL("../zyklus.js", import.meta.url).pathname;
    const r = reinheit(f, { erlaubtUnter: new URL("../../", import.meta.url).pathname });
    expect(r.verboten).toEqual([]);
    expect(r.dateien.filter((x) => /lohn|AbwesenheitenView|feiertag/i.test(x))).toEqual([]);
  });
  it("aucun fichier hors de src/modules/v2 n'importe zyklus.js", () => {
    const SRC = new URL("../../../../", import.meta.url).pathname;
    const alle = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? alle(p) : /\.(js|jsx)$/.test(n) ? [p] : []; });
    expect(alle(SRC).filter((p) => !p.includes("/modules/v2/") && /propagation\/zyklus/.test(readFileSync(p, "utf8")))).toEqual([]);
  });
});

describe("PAIE (V2-RECETTE 19.12, ordre COORD) : les parcours de ce banc ne voient aucun fichier de paie", () => {
  it("le filtre retire, AVANT toute lecture, les fichiers de paie présents (des NOMS seulement, rien n'est ouvert)", () => {
    const vus = ["src/components", "src/lib", "src/__tests__"].flatMap((d) => __ohnePaie(__join(__paieWurzel, d)).map((n) => `${d}/${n}`));
    expect(vus.filter((f) => __istPaie(f))).toEqual([]);
    // I170e (COORD2 10:41Z) : la PREUVE devient prouvable sous le surveillant (qui cache les vrais noms de paie) — des NOMS
    // fabriqués passés au même prédicat que __ohnePaie (__istPaie), AVANT toute lecture : fs espionné, 0 appel. La garde reste.
    { const __spione = ["readFileSync", "openSync", "statSync", "readdirSync"].map((m) => vi.spyOn(__fsStandard, m));
      try {
        const __namen = ["LohnX.jsx", "lohnY.js", "AbwesenheitenView.jsx", "Normal.jsx"];
        expect(__namen.filter((n) => !__istPaie(__join(__paieWurzel, "src/components", n)))).toEqual(["Normal.jsx"]);
        expect(__spione.map((s) => s.mock.calls.length)).toEqual([0, 0, 0, 0]);
      } finally { __spione.forEach((s) => s.mockRestore()); } }
    expect(vus.length).toBeGreaterThan(50);
    for (const f of ["src/lib/woche.js", "src/modules/abwesenheit/components/AbwesenheitenView.jsx", "src/modules/tagesbericht/vertretungQuelle.js", "src/modules/zeitbefund/maLohnSicht.js", "src/components/LohnAusgleichHinweis.jsx", "src/__tests__/app-audit-lohn-1128/x.test.js", "src/lib/lohn.js"]) expect(__istPaie(f), f).toBe(true);
  });
});
