// ============================================================
//  04.09.2026 — BANC DE CONSTRUCTION · UN LN ACCEPTÉ S'INVALIDE.
//
//  CE QUI ÉTAIT MESURÉ (audit ENTSCHEIDUNGEN-OHNE-RUECKWEG, §2, ligne 92) :
//  « LN accepté — ln/managementRepository.js:106 — document validé + haken —
//    reprise UNIQUEMENT dans le legacy App.jsx:6960-6963 (<select> de LN_STATI)
//    — master/chefin/lnb — RÉVISABLE HORS MODULE — porte à écrire :
//    akzeptanzZuruecknehmen({key, grund, akteur}) dans LnManagementView. »
//
//  Le `<select>` du legacy ne demandait aucun motif, n'écrivait aucune ligne de
//  Verlauf, ne consultait aucun rôle et ne prévenait personne. La porte
//  construite ici fait les cinq gestes de la maison.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setActiveLang } from "../../../i18n.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { LN_KEY } from "../repository.js";
import { klaerungRepository } from "../klaerung.js";
import { mapStatus } from "../logic.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import {
  lnManagementRepository, lnEntscheider, LN_ENTSCHEIDER_STANDARD,
} from "../managementRepository.js";

globalThis.__glockenLn = [];
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { globalThis.__glockenLn.push(n); return n; },
    zurueckziehen: async () => {} } };
});

const KEY = "2026-08-24|0|3";
const MONAT = "2026-08";

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  globalThis.__glockenLn.length = 0;
  setActiveLang("de");
});

/** Un LN déposé par le Sakra, puis ACCEPTÉ par le LN-Management. */
async function akzeptiert() {
  const rec = { st: "hochgeladen", quelle: "sakra", wer: "Piotr Zielinski",
    fileId: "f-1", fname: "LN-KW35.pdf" };
  const r = await lnManagementRepository.akzeptieren({ key: KEY, rec,
    akteur: "Tobias", baustelle: "BS-KETTE-NORD", wer: "Piotr Zielinski" });
  expect(r.rec.st).toBe("geprueft");
  return r.rec;
}

describe("la liste des profils — une seule, lue par la porte ET par l'écran", () => {
  it("standard : master, chefin, lnb", () => {
    expect(LN_ENTSCHEIDER_STANDARD).toEqual(["master", "chefin", "lnb"]);
    expect(lnEntscheider(null)).toEqual(["master", "chefin", "lnb"]);
  });

  it("une surcharge remplace la liste — et l'Administrator n'en sort jamais", () => {
    expect(lnEntscheider({ ln: ["lnb", "teamleiter"] })).toEqual(["master", "lnb", "teamleiter"]);
  });

  it("une surcharge vide retombe sur la règle standard, jamais sur « personne »", () => {
    expect(lnEntscheider({ ln: [] })).toEqual(["master", "chefin", "lnb"]);
  });
});

describe("la porte — akzeptanzZuruecknehmen", () => {
  it("le LN redevient « à prüfen » : le fichier reste, l'examen reprend", async () => {
    const rec = await akzeptiert();
    const r = await lnManagementRepository.akzeptanzZuruecknehmen({
      key: KEY, rec, grund: "Eine Seite fehlte", akteur: "Tobias", rolle: "lnb",
      baustelle: "BS-KETTE-NORD", wer: "Piotr Zielinski" });
    expect(r.rec.st).toBe("hochgeladen");
    expect(mapStatus(r.rec), "l'écran le reverra dans « eingereicht »").toBe("eingereicht");
    expect(r.rec.fileId, "le document n'est pas détruit").toBe("f-1");
    expect(r.rec.pruefer, "l'ancien visa ne tient plus").toBeUndefined();
    const ln = await sGet(LN_KEY, {});
    expect(ln[KEY].st).toBe("hochgeladen");
  });

  it("11.09.2026 · un LN reçu « per WhatsApp » se reprend aussi — il redevient angefordert", async () => {
    // Mesuré sur le staging par l'agent des gestes libres : la carte portait « ✓ AKZEPTIERT »,
    // le bouton de reprise était offert, et la porte répondait « Dieser LN ist nicht
    // akzeptiert » parce qu'elle n'acceptait que `geprueft`. Le seul chemin d'acceptation du
    // LN-Management hors app (alsErhalten) écrit `whatsapp`.
    const r0 = await lnManagementRepository.alsErhalten({ key: KEY, rec: null, akteur: "Tobias",
      baustelle: "BS-KETTE-NORD", wer: "Piotr Zielinski" });
    expect(r0.rec.st).toBe("whatsapp");
    expect(mapStatus(r0.rec), "l'écran le montre accepté").toBe("akzeptiert");
    const r = await lnManagementRepository.akzeptanzZuruecknehmen({
      key: KEY, rec: r0.rec, grund: "Falscher Tag", akteur: "Tobias", rolle: "lnb",
      baustelle: "BS-KETTE-NORD", wer: "Piotr Zielinski" });
    expect(r.rec.st, "rien n'avait été déposé dans l'app : il redevient à demander").toBe("");
    expect(mapStatus(r.rec)).toBe("angefordert");
    expect(r.rec.akzeptanzZurueck.grund).toBe("Falscher Tag");
    expect(r.rec.akzeptanzZurueck.warPruefer, "qui avait accepté reste au dossier").toBe("Tobias");
    const ln = await sGet(LN_KEY, {});
    expect(ln[KEY].st).toBe("");
  });

  it("rien n'est effacé : la reprise NOMME qui, quand, pourquoi — et qui avait accepté", async () => {
    const rec = await akzeptiert();
    const r = await lnManagementRepository.akzeptanzZuruecknehmen({
      key: KEY, rec, grund: "Falsche Baustelle", akteur: "le propriétaire", rolle: "master" });
    expect(r.rec.akzeptanzZurueck.von).toBe("le propriétaire");
    expect(r.rec.akzeptanzZurueck.grund).toBe("Falsche Baustelle");
    expect(r.rec.akzeptanzZurueck.warPruefer, "qui avait accepté reste au dossier").toBe("Tobias");
    expect(r.rec.akzeptanzZurueck.ts).toBeTruthy();
  });

  it("SANS MOTIF, la porte refuse", async () => {
    const rec = await akzeptiert();
    await expect(lnManagementRepository.akzeptanzZuruecknehmen({
      key: KEY, rec, grund: "   ", akteur: "Tobias", rolle: "lnb" })).rejects.toThrow(/Grund/);
    const ln = await sGet(LN_KEY, {});
    expect(ln[KEY].st, "un refus n'écrit rien").toBe("geprueft");
  });

  it("un rôle SANS droit est refusé, et le refus NOMME la liste effective", async () => {
    const rec = await akzeptiert();
    for (const rolle of ["einsatzleiter", "teamleiter", "lohn", "verwaltung", "mitarbeiter"]) {
      await expect(lnManagementRepository.akzeptanzZuruecknehmen({
        key: KEY, rec, grund: "Weil", akteur: "Wer", rolle }),
      `« ${rolle} » ne revient pas sur une décision LN`).rejects.toThrow(/Nur/);
    }
    const ln = await sGet(LN_KEY, {});
    expect(ln[KEY].st).toBe("geprueft");
  });

  it("un appelant SANS profil est refusé — la garde est obligatoire", async () => {
    const rec = await akzeptiert();
    await expect(lnManagementRepository.akzeptanzZuruecknehmen({
      key: KEY, rec, grund: "Skript", akteur: "Skript" })).rejects.toThrow(/Rolle/);
  });

  it("la surcharge de la matrice ouvre la porte à qui la GF y met", async () => {
    const rec = await akzeptiert();
    const r = await lnManagementRepository.akzeptanzZuruecknehmen({
      key: KEY, rec, grund: "Vom Teamleiter geprüft", akteur: "Jörg", rolle: "teamleiter",
      schreibRechte: { ln: ["lnb", "teamleiter"] } });
    expect(r.rec.st).toBe("hochgeladen");
  });

  // 28.10.2026 · R3.5.1 L-B1 — ZUSICHERUNG ANGEPASST, Inhaber-Entscheid
  // 28.10 14:5xZ : Rücknahmen erlaubt, ohne Lohnwirkung (Wortlaut PR #20,
  // 6472256730, point 3). La reprise passe dans le mois clos, NOTE le mois
  // (« nach Abschluss ») et la clôture reste intacte. Avant : `.rejects.
  // toThrow(/geschlossen/)` puis la même reprise après réouverture.
  it("MOIS CLOS : la porte passe et le NOTE — ohne Lohnwirkung", async () => {
    const rec = await akzeptiert();
    await abschlussRepository.schliessen({ monat: MONAT, akteur: "le propriétaire", rolle: "master",
      erzwungen: true, schnappschuss: null });
    const r = await lnManagementRepository.akzeptanzZuruecknehmen({
      key: KEY, rec, grund: "Eine Seite fehlte", akteur: "Tobias", rolle: "lnb", monat: MONAT });
    expect(r.rec.st).toBe("hochgeladen");
    expect(r.lohnMonatZu).toBe(MONAT);
    expect(r.nachAbschluss).toBe(true);
    expect(await abschlussRepository.istGeschlossen(MONAT)).toBe(true);
  });

  it("un LN qui N'EST PAS accepté ne se reprend pas", async () => {
    const rec = { st: "hochgeladen", quelle: "sakra", wer: "Piotr Zielinski" };
    await expect(lnManagementRepository.akzeptanzZuruecknehmen({
      key: KEY, rec, grund: "Grund", akteur: "Tobias", rolle: "lnb" })).rejects.toThrow();
  });

  it("la ligne de Verlauf porte akteur, avant, après ET le motif (n°158)", async () => {
    const rec = await akzeptiert();
    await lnManagementRepository.akzeptanzZuruecknehmen({
      key: KEY, rec, grund: "Unterschrift fehlte doch", akteur: "Tobias", rolle: "lnb",
      baustelle: "BS-KETTE-NORD" });
    const zeile = (await verlaufListe()).find((e) => e.aktion === "ln_akzeptanz_zurueckgenommen");
    expect(zeile, "la décision sort du module").toBeTruthy();
    expect(zeile.akteur).toBe("Tobias");
    expect(zeile.vorher).toBe("akzeptiert");
    expect(zeile.nachher).toBe("eingereicht");
    expect(zeile.grund).toBe("Unterschrift fehlte doch");
  });

  it("la cloche part à celui qui a déposé le LN, avec un `id` déterministe", async () => {
    const rec = await akzeptiert();
    await lnManagementRepository.akzeptanzZuruecknehmen({
      key: KEY, rec, grund: "Eine Seite fehlte", akteur: "Tobias", rolle: "lnb",
      baustelle: "BS-KETTE-NORD", maId: "ma-piotr", sprache: "pl" });
    const g = globalThis.__glockenLn.filter((n) => n.typ === "ln_akzeptanz_zurueck");
    expect(g.length, "son document redevient à examiner : il l'apprend").toBe(1);
    expect(g[0].an).toBe("ma:ma-piotr");
    expect(g[0].id).toBe(`ln-akzeptanz-zurueck:${KEY}`);
    expect(g[0].text).toContain("Eine Seite fehlte");
    expect(g[0].ziel, "elle mène là où le fait se traite").toEqual({ tab: "antr", bereich: "ln" });
  });

  // ============================================================
  //  Le second point de mon territoire dans le même audit (§2, ligne 94) :
  //  « Klärung LN clôturée — ln/klaerung.js:117 — porte SANS garde de statut —
  //    écran : LnManagementView.jsx:425 n'affiche le bloc que sur beantwortet —
  //    RÉVISABLE SANS ÉCRAN — un bouton. » Zéro ligne de dépôt : ce banc
  //  MESURE que la porte accepte bien la correction, et l'écran l'ouvre au
  //  rôle habilité (bouton « ↩ Korrigieren », LnManagementView).
  // ============================================================
  it("une Klärung déjà CLOSE se re-décide — la porte n'a jamais eu de garde d'état", async () => {
    const ref = { weekTag: "2026-08-24", bi: 0, tag: 3 };
    const k = await klaerungRepository.fragen(
      { ref, baustelle: "BS-KETTE-NORD", frage: "Laut LN 5 Mann, geplant 4 — wer war der Fünfte?" },
      "Tobias");
    await klaerungRepository.antworten(k.id, "Der Fünfte war ein Springer.", "Nadine");
    const zu = await klaerungRepository.abschliessen(k.id, "Als 4 Mann abgerechnet", "Tobias");
    expect(zu.status).toBe("abgeschlossen");

    const korr = await klaerungRepository.abschliessen(k.id, "Doch 5 Mann — Springer war eingeplant", "Tobias");
    expect(korr.status).toBe("abgeschlossen");
    expect(korr.entscheidung).toBe("Doch 5 Mann — Springer war eingeplant");
    const zeilen = (await verlaufListe()).filter((e) => e.aktion === "klaerung_abgeschlossen");
    expect(zeilen.length, "les DEUX décisions sont au Verlauf, la seconde ne remplace pas la première").toBe(2);
    expect(zeilen.some((z) => z.vorher === "abgeschlossen"),
      "la correction dit d'où elle vient").toBe(true);
  });

  it("sans destinataire connu, la porte fait TOUT le reste et ne sonne rien", async () => {
    const rec = await akzeptiert();
    const r = await lnManagementRepository.akzeptanzZuruecknehmen({
      key: KEY, rec, grund: "Kein Sakra bekannt", akteur: "Tobias", rolle: "lnb" });
    expect(r.rec.st, "la reprise a bien eu lieu").toBe("hochgeladen");
    expect(globalThis.__glockenLn.filter((n) => n.typ === "ln_akzeptanz_zurueck").length,
      "une cloche sans destinataire est une cloche perdue en silence").toBe(0);
  });
});
