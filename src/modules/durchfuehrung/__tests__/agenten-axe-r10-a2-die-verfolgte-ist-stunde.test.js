// ============================================================
//  R10 · BATTERIE V10 — A2 (un chiffre suivi de bout en bout),
//  A12 (le temps : le réel contre le planifié) et A11 (l'argent).
//  Joué en machine le 03.09.2026, magasin en mémoire.
//
//  LA QUESTION DE A2, telle que le dossier l'écrit : « Une heure réelle
//  suivie : le pointage, l'Ist corrigé, le Stundenzettel (frontière R2), la
//  paie (frontière R1) ; la virgule survit (132). »
//
//  Le chiffre suivi ici : la Schicht du 03.09.2026 est planifiée 07:00–15:00
//  (450 min nettes, pause déduite) et le réel constaté à la main est
//  07:00–13:45 (375 min nettes). On suit ce 375 depuis la saisie (`state:ist`, la
//  table même que la Präsenz-Kontrolle écrit) jusqu'à l'euro (`lohnVoll`), en
//  passant par la question de clôture (`abschlussDatenJeSchicht` +
//  `abschlussAmpel`). À chaque étage, on mesure ce que le module REND, jamais
//  ce qu'on suppose qu'il rendrait.
//
//  Wortlaut (109), VERBATIM : « Dans le projet, la ligne IST (h) par fonction
//  est ÉDITABLE : le plan propose (valeur automatique en filigrane), la
//  réalité corrige — une valeur saisie remplace celle du plan pour CE code ».
//  Wortlaut (132) : l'empreinte « ne connaissait ni la fonction ni la
//  virgule » — ici la virgule est celle de l'euro et celle de l'heure : 6,25 h
//  n'est pas 6 h, et 137,50 € n'est pas 165,00 €.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { lohnVoll, istEinsatz, statusWirkung } from "../../../lib/lohn.js";
import { durchfuehrungRepository } from "../repository.js";
import { DURCH_KEY, dwKey, wirkungVon, arbeitsliste, istAbgesagt } from "../logic.js";
import { abschlussDatenJeSchicht, abschlussAmpel, ISTZEIT_PFLICHT_AB } from "../abschluss.js";
import { EVENTLOG_KEY } from "../../../lib/verlauf.js";

const TAG = "31.08-06.09.26";
const MONTAG = new Date(2026, 7, 31);      // lundi 31.08.2026
const SCHICHT = "b0:t3:p0";                // jeudi 03.09.2026
const MA = "MA-R10-A2";

/** Les Stammdaten : 22,00 €/h pour la fonction « 100 SI ». */
const SD = { mitarbeiter: [{ id: MA, name: "Anna Weiß" }],
  loehne: { [MA]: { "100 SI": 22 } } };
/** L'Einsatz du PLAN : 07:00–15:00, 450 min nettes. */
const EINSATZ = { id: "e-a2", name: "Anna Weiß", funktion: "100 SI",
  block: 0, tag: 3, pi: 0, von: "07:00", bis: "15:00",
  uhrzeit: "07:00-15:00", net: 450, status: "" };
const DATUM = new Date(2026, 8, 3);
/** L'Ist saisi À LA MAIN — la table que la paie relit (`istEinsatz`). */
const IST = { st: "ok", von: "07:00", bis: "13:45" };

const basis = { tag: TAG, name: "Anna Weiß", maId: MA, schichtKey: SCHICHT,
  akteur: "Einsatzleitung", baustelle: "R10-BAU-A2", datumLabel: "Do 03.09.26",
  schichtDatum: "2026-09-03" };

const spuren = async () =>
  (await sGet(EVENTLOG_KEY, [])).filter((x) => x && x.domaene === "durchfuehrung");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

// ------------------------------------------------------------
//  A2 — LE CHIFFRE, ÉTAGE PAR ÉTAGE.
// ------------------------------------------------------------
describe("R10 · A2 — une heure réelle suivie du pointage jusqu'à l'euro", () => {
  it("① sans Ist, la paie retient le PLAN — 450 min, 165,00 €", () => {
    const L = lohnVoll(SD, EINSATZ, DATUM, null);
    expect(L.net).toBe(450);
    expect(L.grund).toBeCloseTo(165, 2);
    expect(L.ist, "aucun réel n'a servi").toBe(false);
  });

  it("② l'Ist saisi à la main REMPLACE le plan — 375 min nettes, et le quart d'heure survit", () => {
    const { e, ist } = istEinsatz(EINSATZ, IST);
    expect(ist).toBe(true);
    // 07:00–13:45 = 405 min brutes, moins la pause légale de 30 min = 375
    // nettes. La pause est la règle de la maison (`netMinutes`, lohn.js
    // l.321-324) : elle vaut pour le réel comme pour le plan (480 → 450).
    expect(e.net, "07:00–13:45 = 375 min nettes").toBe(375);
    const L = lohnVoll(SD, EINSATZ, DATUM, IST);
    expect(L.net).toBe(375);
    // 375/60 = 6,25 h — LA VIRGULE (entrée 132) : 6,25 × 22 = 137,50 €.
    expect(L.grund, "6,25 h × 22,00 € = 137,50 €").toBeCloseTo(137.5, 2);
    expect(L.grund).not.toBeCloseTo(132, 2); // 6 h, arrondi vers le bas
    expect(L.grund).not.toBeCloseTo(154, 2); // 7 h, arrondi vers le haut
    expect(L.von, "la plage payée est celle du RÉEL").toBe("07:00");
    expect(L.bis).toBe("13:45");
  });

  it("③ le constat NÉGATIF coupe le chiffre à la source — 0,00 € et zéro minute", async () => {
    await durchfuehrungRepository.setzen({ ...basis,
      status: "nicht_durchgefuehrt", grundId: "nicht_erschienen" });
    const S = await sGet(DURCH_KEY, {});
    const st = S[dwKey(TAG, basis.name)].schichten[SCHICHT].st;
    const w = wirkungVon(st);
    expect(w, "wirkungVon se prononce sur un constat négatif").toBeTruthy();
    expect(w.lohn).toBe(false);
    // Ce que la paie fait de cette wirkung — la Schicht ne paie plus rien,
    // même avec un Ist parfaitement saisi.
    const L = lohnVoll(SD, { ...EINSATZ, wirk: w }, DATUM, IST);
    expect(L.total).toBe(0);
    expect(L.net).toBe(0);
  });

  it("④ le chiffre suivi arrive à la question de CLÔTURE (§5.2) avec son nom", () => {
    const liste = [{ ...EINSATZ, schichtKey: SCHICHT, status: "durchgefuehrt",
      datum: DATUM }];
    // sans aucune Ist-Zeit : le point ROUGE se lève (entrée 109 — le réel ne
    // se déduit pas du plan, et le plan porte pourtant 07:00-15:00).
    const [ohne] = abschlussDatenJeSchicht(liste, () => "Erfolgreich", {});
    expect(ohne.zeitenErfasst).toBe(false);
    const rot = abschlussAmpel(ohne);
    expect(rot.ampel).toBe("rot");
    expect(rot.abschliessbar).toBe(false);
    expect(rot.text).toContain("Ist-Zeiten fehlen");
    // avec l'Ist de CETTE ligne (clé = l'id de l'Einsatz, celle de la paie) :
    const [mit] = abschlussDatenJeSchicht(liste, () => "Erfolgreich", { "e-a2": IST });
    expect(mit.zeitenErfasst).toBe(true);
    expect(abschlussAmpel(mit).ampel).toBe("gruen");
  });

  it("⑤ Q27 — le réel se réclame de CHAQUE personne, à partir de la bascule", () => {
    expect(ISTZEIT_PFLICHT_AB).toBe("2026-09-01");
    const zwei = [
      { ...EINSATZ, id: "e-a2", schichtKey: SCHICHT, status: "durchgefuehrt", datum: DATUM },
      { ...EINSATZ, id: "e-a2b", pi: 1, name: "Bruno", schichtKey: "b0:t3:p1",
        status: "durchgefuehrt", datum: DATUM },
    ];
    // un seul des deux a déclaré ses heures — la journée n'est PAS complète
    const [g] = abschlussDatenJeSchicht(zwei, () => "Erfolgreich", { "e-a2": IST });
    expect(g.zeitenErfasst, "deux hommes dehors, un seul relevé").toBe(false);
    const [h] = abschlussDatenJeSchicht(zwei, () => "Erfolgreich",
      { "e-a2": IST, "e-a2b": { st: "ok", von: "07:00", bis: "15:00" } });
    expect(h.zeitenErfasst).toBe(true);
  });
});

// ------------------------------------------------------------
//  A12 — LE TEMPS : le réel contre le planifié, la correction après coup,
//  et « après la Schicht, c'est quelqu'un d'AUTRE qui écrit » (entrée 135).
// ------------------------------------------------------------
describe("R10 · A12 — le réel contre le planifié, et la main qui écrit après", () => {
  it("① un constat n'est possible qu'APRÈS la fin de la Schicht (istFaellig)", () => {
    // 03.09 à 12:00 : la Schicht de 07:00–15:00 n'est pas finie.
    const avant = arbeitsliste({ monday: MONTAG, tag: TAG }, {},
      new Date(2026, 8, 3, 12, 0), [EINSATZ]);
    expect(avant, "on ne constate pas ce qui n'est pas terminé").toHaveLength(0);
    // le même jour à 16:00 : elle l'est.
    const apres = arbeitsliste({ monday: MONTAG, tag: TAG }, {},
      new Date(2026, 8, 3, 16, 0), [EINSATZ]);
    expect(apres).toHaveLength(1);
    expect(apres[0].status, "rien constaté ⇒ « offen »").toBe("offen");
  });

  it("② entrée 135 — la ligne porte la main de l'Einsatzplanung, pas celle du Mitarbeiter", async () => {
    await durchfuehrungRepository.setzen({ ...basis, status: "durchgefuehrt" });
    const S = await sGet(DURCH_KEY, {});
    const rec = S[dwKey(TAG, basis.name)].schichten[SCHICHT];
    expect(rec.akteur).toBe("Einsatzleitung");
    expect(rec.maId, "le Mitarbeiter est DÉSIGNÉ, il n'est pas l'auteur").toBe(MA);
    // herkunftFelder : le nom ET la date, comme partout dans la maison.
    expect(rec.ts).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    // n°159 : « Einsatzleitung » est un RÔLE, pas une personne — il rejoint sa
    // vraie colonne et ne prend jamais la place d'un nom.
    const [e] = await spuren();
    expect(e.rolle).toBe("Einsatzleitung");
    expect(e.akteur, "aucune personne de session : la trace le DIT").toBe("System");
  });

  it("③ la correction APRÈS COUP se lit dans l'ordre : offen → durchgeführt → nicht", async () => {
    await durchfuehrungRepository.setzen({ ...basis, status: "durchgefuehrt" });
    await durchfuehrungRepository.setzen({ ...basis,
      status: "nicht_durchgefuehrt", grundId: "verspaetet_weg" });
    const e = await spuren();
    expect(e.map((x) => `${x.vorher}→${x.nachher}`))
      .toEqual(["offen→durchgefuehrt", "durchgefuehrt→nicht_durchgefuehrt"]);
  });

  it("④ l'écart plan ⇄ réel est LISIBLE — 7:30 prévu, 6:15 payé", () => {
    const L = lohnVoll(SD, EINSATZ, DATUM, IST);
    expect(EINSATZ.net, "le plan : 7:30 nettes").toBe(450);
    expect(L.net, "le réel : 6:15 nettes").toBe(375);
    expect(EINSATZ.net - L.net, "75 minutes d'écart, nommées").toBe(75);
  });
});

// ------------------------------------------------------------
//  A11 — L'ARGENT : bezahlt contre unbezahlt. « La distinction EST de
//  l'argent » (frontière R1, TEST 49 là-bas).
// ------------------------------------------------------------
describe("R10 · A11 — l'Ausfall payé et l'Ausfall non payé ne coûtent pas pareil", () => {
  it("① les trois statuts d'Ausfall se distinguent au centime", () => {
    const bezahlt = statusWirkung("Ausfallschicht bezahlt");
    const unbezahlt = statusWirkung("Ausfallschicht unbezahlt");
    const offen = statusWirkung("Ausfallschicht");
    expect(bezahlt.lohn).toBe(true);
    expect(unbezahlt.lohn).toBe(false);
    expect(offen.pending, "la décision n'est pas prise — ce n'est pas un refus").toBe(true);
    expect(lohnVoll(SD, { ...EINSATZ, status: "Ausfallschicht bezahlt" }, DATUM, null).grund)
      .toBeCloseTo(165, 2);
    expect(lohnVoll(SD, { ...EINSATZ, status: "Ausfallschicht unbezahlt" }, DATUM, null).total)
      .toBe(0);
  });

  it("② l'Ausfall PAYÉ reste constatable — c'est de l'argent, il se constate", () => {
    const jetzt = new Date(2026, 8, 3, 16, 0);
    expect(istAbgesagt({ status: "Ausfallschicht bezahlt" })).toBe(false);
    expect(istAbgesagt({ status: "Ausfallschicht" }), "décision ouverte").toBe(false);
    expect(istAbgesagt({ status: "Ausfallschicht unbezahlt" })).toBe(true);
    expect(istAbgesagt({ status: "Storniert" })).toBe(true);
    const liste = arbeitsliste({ monday: MONTAG, tag: TAG }, {}, jetzt, [
      { ...EINSATZ, status: "Ausfallschicht bezahlt" },
      { ...EINSATZ, pi: 1, name: "Bruno", status: "Ausfallschicht unbezahlt" },
      { ...EINSATZ, pi: 2, name: "Clara", status: "Storniert" },
    ]);
    expect(liste.map((z) => z.name), "seule celle qui paie reste à constater")
      .toEqual(["Anna Weiß"]);
  });

  it("③ le constat négatif retire l'argent ET pose sa pénalité — les deux ensemble", async () => {
    await durchfuehrungRepository.setzen({ ...basis,
      status: "nicht_durchgefuehrt", grundId: "nicht_erschienen" });
    const notation = await sGet("state:notation", {});
    const alle = Object.values(notation).flatMap((v) => Array.isArray(v) ? v : []);
    const meine = alle.filter((b) => b && b.refId === `${TAG}:${SCHICHT}`);
    expect(meine.length, "une pénalité, une seule").toBe(1);
    expect(meine[0].delta).toBe(-5);
    expect(wirkungVon("nicht_durchgefuehrt").lohn).toBe(false);
  });
});
