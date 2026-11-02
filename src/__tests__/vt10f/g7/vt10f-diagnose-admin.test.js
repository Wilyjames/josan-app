// ============================================================
//  VT10F · G7 — MODULE 11 DIAGNOSE/ADMIN
//
//  Auto-Prüfungen, Konstate, System-Health : la part PURE de
//  `modules/diagnose/logic.js` (aucune I/O, aucune dépendance React) et le
//  journal d'erreurs `modules/diagnose/errorLog.js` (ring buffer borné à
//  DIAG_MAX). Profil Master, ce que le contrat nomme « Konten, Rechte,
//  CAS/Guards » : la matrice `lib/roles.js` (SCHREIB_BEREICHE / schreibRollen
//  / darfSchreiben / unentziehbar) et son effet RÉEL à une porte — droit
//  retiré en vol → la porte refuse sans F5 ; droit rétabli → le même geste
//  réussit (§5 du contrat), mesuré sur `ln/managementRepository.js#akzeptanz
//  Zuruecknehmen` (la seule porte qui lit une surcharge `schreibRechte.ln`).
//
//  HORS PÉRIMÈTRE, NOMMÉ : le CAS serveur (`versionen` de `lib/storage.js`)
//  ne s'arme qu'en mode équipe (`!DEMO && istTeamModus()`, via
//  `window.storage`) — le monde VT10F est « à blanc » (§1 du contrat :
//  aucune base, aucun réseau, `setDemo(true)`). Un conflit N/N+1 réel n'est
//  donc pas reproductible dans ce monde ; ce n'est pas un défaut applicatif,
//  c'est la portée que le contrat lui-même fixe. Non testé ici, pour ne pas
//  fabriquer un faux résultat.
//
//  À BLANC : MEM, démo locale, temps piloté.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { weltBauen } from "../welt/welt.js";
import {
  STUFE, schlimmsteStufe, speicherStatistik, supabaseSpeicherStatistik, fmtBytes,
  anomalienKarten, anomalienGesamt, anomalienNachStufe, fehlerZusammenfassung,
  hatSpeicherWarnung, synchroStatus, KONSTAT_STUFE, konstateUebersicht,
  verwaisteAusSchnappschuss, warteschlangeUebersicht,
} from "../../../modules/diagnose/logic.js";
import { DIAG_KEY, DIAG_MAX, pushFehler, getFehler, clearFehler, seedeDemoDiagnose } from "../../../modules/diagnose/errorLog.js";
import {
  SCHREIB_BEREICHE, schreibRollen, darfSchreiben, unentziehbar, schreibRechteFehler,
} from "../../../lib/roles.js";
import { lnRepository } from "../../../modules/ln/repository.js";
import { lnManagementRepository } from "../../../modules/ln/managementRepository.js";

beforeAll(async () => {
  vi.useFakeTimers({ now: new Date(2026, 8, 23), toFake: ["Date"] });
  await weltBauen();
  clearFehler();
}, 60000);

afterAll(() => vi.useRealTimers());

// ============================================================
//  ① AUTO-PRÜFUNGEN — cartes d'anomalies, worst-wins
// ============================================================
describe("① Diagnose · Auto-Prüfungen — cartes d'anomalies et agrégat worst-wins", () => {
  it("schlimmsteStufe : le pire niveau gagne, une liste vide est 'ok'", () => {
    expect(schlimmsteStufe([])).toBe(STUFE.OK);
    expect(schlimmsteStufe([STUFE.OK, STUFE.WARN])).toBe(STUFE.WARN);
    expect(schlimmsteStufe([STUFE.WARN, STUFE.KRITISCH, STUFE.OK])).toBe(STUFE.KRITISCH);
  });

  it("anomalienKarten : une anomalie à 0 est verte, une anomalie déclarée kritisch le reste même à 1", () => {
    const karten = anomalienKarten({ belegeFehlen: 0, dokAblauf: 3, dokAbgelaufen: 1, lnOffen: 2, schichtUnbestaetigt: 0, antraegeOffen: 5 });
    const parKey = Object.fromEntries(karten.map((k) => [k.key, k]));
    expect(parKey.belege.stufe).toBe(STUFE.OK);
    expect(parKey.dokumente.stufe).toBe(STUFE.WARN);
    expect(parKey.dokAbgelaufen.stufe, "abgelaufen = toujours kritisch dès 1").toBe(STUFE.KRITISCH);
    expect(parKey.ln.anzahl).toBe(2);
  });

  it("le compte total et le compte PAR NIVEAU ne se contredisent jamais (défaut n°172 fermé)", () => {
    const karten = anomalienKarten({ dokAbgelaufen: 1, dokAblauf: 7, lnOffen: 0 });
    const gesamt = anomalienGesamt(karten);
    const parNiveau = anomalienNachStufe(karten);
    expect(gesamt).toBe(8);
    expect(parNiveau.kritisch).toBe(1);
    expect(parNiveau.warn).toBe(7);
    expect(parNiveau.kritisch + parNiveau.warn, "kritisch + warn === gesamt").toBe(parNiveau.gesamt);
    expect(parNiveau.gesamt).toBe(gesamt);
  });
});

// ============================================================
//  ② SYSTEM-HEALTH — Speicher, Synchro, journal d'erreurs
// ============================================================
describe("② Diagnose · System-Health — Speicher/Synchro/journal d'erreurs", () => {
  it("speicherStatistik : seuils ok<70%, warn<90%, kritisch≥90%", () => {
    const snap1 = { "state:a": "x".repeat(10) };
    expect(speicherStatistik(snap1, { limit: 1000 }).stufe).toBe(STUFE.OK);
    const snap2 = { "state:a": "x".repeat(750) };
    expect(speicherStatistik(snap2, { limit: 1000 }).stufe).toBe(STUFE.WARN);
    const snap3 = { "state:a": "x".repeat(950) };
    expect(speicherStatistik(snap3, { limit: 1000 }).stufe).toBe(STUFE.KRITISCH);
    expect(speicherStatistik({ "state:vt10f": "12345" }, { limit: 1000 }).appStateEintraege).toBe(1);
  });

  it("supabaseSpeicherStatistik normalise (négatifs/NaN → 0) et fmtBytes est lisible", () => {
    expect(supabaseSpeicherStatistik({ appStateEintraege: -3, dateiBytes: "abc" }))
      .toMatchObject({ appStateEintraege: 0, dateiBytes: 0 });
    expect(supabaseSpeicherStatistik({ storageBytes: 42 }).storageBytes).toBe(42);
    expect(fmtBytes(500)).toBe("500 B");
    expect(fmtBytes(2048)).toBe("2 KB");
    expect(fmtBytes(2 * 1048576)).toBe("2.0 MB");
  });

  it("synchroStatus : la démo n'est jamais 'kritisch' mais reste signalée", () => {
    const demo = synchroStatus({ mode: "lokal", demo: true, backend: "kv" });
    expect(demo.stufe).toBe(STUFE.WARN);
    expect(demo.modeLabel).toBe("Demo (Bench)");
    const reel = synchroStatus({ mode: "team", demo: false, backend: "tables" });
    expect(reel.stufe).toBe(STUFE.OK);
    expect(reel.backendLabel).toBe("Tabellen (v2)");
  });

  it("le journal d'erreurs est un ring buffer borné à DIAG_MAX, le plus récent d'abord", () => {
    clearFehler();
    expect(getFehler()).toHaveLength(0);
    for (let i = 0; i < DIAG_MAX + 5; i++) {
      pushFehler({ typ: "fehler", kategorie: "manuell", message: `VT10F-${i}`, quelle: "banc" });
    }
    const journal = getFehler();
    expect(journal, `borné à DIAG_KEY=${DIAG_KEY}, DIAG_MAX`).toHaveLength(DIAG_MAX);
    expect(journal[0].message).toBe(`VT10F-${DIAG_MAX + 4}`); // le plus récent en tête
    clearFehler();
  });

  it("fehlerZusammenfassung + hatSpeicherWarnung : la démo seedée porte 1 warning mémoire, 2 erreurs", () => {
    clearFehler();
    const journal = seedeDemoDiagnose();
    const resume = fehlerZusammenfassung(journal);
    expect(resume.gesamt).toBe(3);
    expect(resume.fehler).toBe(2);
    expect(resume.warnungen).toBe(1);
    expect(resume.stufe).toBe(STUFE.KRITISCH); // au moins une erreur → rouge
    expect(hatSpeicherWarnung(journal)).toBe(true);
    clearFehler();
  });
});

// ============================================================
//  ③ KONSTATE — Sentinelle, orphelins, file d'attente
// ============================================================
describe("③ Diagnose · Konstate — lecture pure, aucune écriture, aucune garde de rôle", () => {
  it("konstateUebersicht : lohn_cent est le seul kritisch, la somme des écarts est exacte", () => {
    const konstate = [
      { art: "lohn_cent", am: "2026-09-20", diff: 0.03 },
      { art: "lohn_cent", am: "2026-09-21", diff: -0.02 },
      { art: "alle_gesperrt", am: "2026-09-19" },
    ];
    const res = konstateUebersicht(konstate);
    expect(res.gesamt).toBe(3);
    expect(res.stufe).toBe(STUFE.KRITISCH);
    expect(res.lohnCent).toBe(2);
    expect(res.centSumme).toBe(0.05);
    expect(KONSTAT_STUFE.lohn_cent).toBe(STUFE.KRITISCH);
    expect(KONSTAT_STUFE.alle_gesperrt).toBe(STUFE.WARN);
  });

  it("verwaisteAusSchnappschuss : un id que rien ne nomme est orphelin, un id référencé ne l'est pas", () => {
    const res = verwaisteAusSchnappschuss(["vt10f-orphelin", "vt10f-utilise"], {
      "state:ln": JSON.stringify({ "2026-09-23|0|0": { fileId: "vt10f-utilise" } }),
    });
    expect(res.alle).toBe(2);
    expect(res.verwaist).toEqual(["vt10f-orphelin"]);
    expect(res.stufe).toBe(STUFE.WARN);
  });

  it("warteschlangeUebersicht : une écriture qui ATTEND UNE CONFIRMATION est seule à mériter le rouge", () => {
    const attente = warteschlangeUebersicht({ wartend: [{ wartetAufBestaetigung: true }] });
    expect(attente.stufe).toBe(STUFE.KRITISCH);
    const simple = warteschlangeUebersicht({ wartend: [{ nurImSpeicher: true }] });
    expect(simple.stufe).toBe(STUFE.WARN);
    const vide = warteschlangeUebersicht({});
    expect(vide.stufe).toBe(STUFE.OK);
    expect(vide.text).toBe("Warteschlange leer");
  });
});

// ============================================================
//  ④ PROFIL MASTER — Rechte/Guards : droit vivant retiré, droit rétabli
// ============================================================
describe("④ Diagnose/Admin · profil Master — Rechte, Guards (§5 du contrat)", () => {
  it("SCHREIB_BEREICHE.ln : le standard est master/chefin/lnb, unentziehbar protège les décideurs de droits", () => {
    expect(SCHREIB_BEREICHE.ln.standard).toEqual(["master", "chefin", "lnb"]);
    expect(schreibRollen("ln")).toEqual(["master", "chefin", "lnb"]);
    expect(darfSchreiben("ln", "lnb")).toBe(true);
    expect(darfSchreiben("ln", "kraftstoff")).toBe(false);
    // Unentziehbar : seuls ceux qui sont DÉJÀ dans le standard ET dans
    // DARF_RECHTE_AENDERN restent protégés — teamleiter n'est pas dans le
    // standard de 'ln', donc absent de la protection.
    expect(unentziehbar("ln")).toEqual(["master", "chefin"]);
  });

  it("schreibRechteFehler refuse une surcharge vide/inconnue/sans les protégés", () => {
    expect(schreibRechteFehler("ln", [])).toMatch(/leere Liste/);
    expect(schreibRechteFehler("ln", ["vt10f-role-inexistant"])).toMatch(/Unbekannte Rolle/);
    expect(schreibRechteFehler("ln", ["lnb"])).toMatch(/Administrator|Geschäftsführung/);
    expect(schreibRechteFehler("ln", ["master", "chefin", "lnb"])).toBeNull();
  });

  it("droit vivant RETIRÉ : la porte refuse le même geste, sans F5, par surcharge schreibRechte.ln", async () => {
    const key = "2026-09-23|0|9001";
    await lnRepository.einreichen({ key, fileId: "vt10f-admin-1", fname: "n.pdf", wer: "VT10F-Sakra-G7", quelle: "sakra" });
    await lnManagementRepository.akzeptieren({ key, rec: (await lnRepository.list())[key], akteur: "VT10F-LNB" });

    // Surcharge vivante : le domaine 'ln' n'est plus décidé QUE par master.
    const droitRetire = { ln: ["master"] };
    await expect(lnManagementRepository.akzeptanzZuruecknehmen({
      key, rec: (await lnRepository.list())[key], grund: "test droit retiré",
      akteur: "VT10F-LNB", rolle: "lnb", schreibRechte: droitRetire,
    })).rejects.toThrow();
    expect((await lnRepository.list())[key].st, "aucune mutation pendant le droit retiré").toBe("geprueft");
  });

  it("droit RÉTABLI : le même geste, sous le même acteur, réussit dès que le domaine le reprend", async () => {
    const key = "2026-09-23|0|9002";
    await lnRepository.einreichen({ key, fileId: "vt10f-admin-2", fname: "n2.pdf", wer: "VT10F-Sakra-G7", quelle: "sakra" });
    await lnManagementRepository.akzeptieren({ key, rec: (await lnRepository.list())[key], akteur: "VT10F-LNB" });

    const droitRetabli = { ln: ["master", "chefin", "lnb"] };
    const res = await lnManagementRepository.akzeptanzZuruecknehmen({
      key, rec: (await lnRepository.list())[key], grund: "test droit rétabli",
      akteur: "VT10F-LNB", rolle: "lnb", schreibRechte: droitRetabli,
    });
    expect(res.rec.st).toBe("hochgeladen");
  });
});
