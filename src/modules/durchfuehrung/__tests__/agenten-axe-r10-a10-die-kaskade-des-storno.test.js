// ============================================================
//  R10 · BATTERIE V10 — A10 (orphelins et cascades, LA rubrique reine du
//  territoire), A4 (les déclencheurs) et A3 (le cycle de vie).
//  Joué en machine le 03.09.2026, magasin en mémoire.
//
//  TEST 17 (docs/TEST-ULTIME-COMPLET.md l.474-482), VERBATIM :
//      « Storniere une Schicht.
//        Vérifie : motif · Verlauf · Lohn · Leistungsnachweis · matériel
//        planifié · Kraftstoff · Fahrgemeinschaft · Unterkunft ·
//        notification au Mitarbeiter. »
//
//  Wortlaut (116), VERBATIM : « un Schicht storniert ou supprimé emporte TOUT
//  ce qui le concerne, dans TOUTE l'app, y compris chez le Mitarbeiter ».
//
//  CE QUE CE BANC PROUVE, ET CE QU'IL NE PROUVE PAS. Une frontière se prouve
//  DES DEUX CÔTÉS : ici on prouve le côté R10 — ce que la Durchführung DIT à
//  ses voisins, c'est-à-dire la `wirkung` qu'ils lisent tous. Le côté voisin
//  (R11 le stock, R14 le covoiturage, R13 les lits, R2 le Stundenzettel,
//  R1 la paie) se prouve chez eux. On compte donc les canaux UN À UN, sur la
//  source unique qu'ils partagent (`statusWirkung` / `wirkungVon`), et on
//  vérifie qu'aucun lecteur du territoire n'offre encore le jour annulé
//  (étalon n°244) et qu'aucune consigne morte ne reste (étalon n°187).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { statusWirkung } from "../../../lib/lohn.js";
import { durchfuehrungRepository } from "../repository.js";
import { notificationsRepository } from "../../notifications/repository.js";
import { NOTATION_KEY } from "../../notation/repository.js";
import { DURCH_KEY, dwKey, wirkungVon, arbeitsliste, abgesagteEinsaetze,
  bilanz, badge, istAbgesagt } from "../logic.js";
import { EVENTLOG_KEY } from "../../../lib/verlauf.js";

const TAG = "03.08-09.08.26";
const MONTAG = new Date(2026, 7, 3);
const SCHICHT = "b0:t2:p0";
const MA = "MA-R10-KASKADE";
const JETZT = new Date(2026, 7, 6, 20, 0);   // jeudi 06.08 à 20:00

const basis = { tag: TAG, name: "Daniel Hebinger", maId: MA, schichtKey: SCHICHT,
  akteur: "Einsatzleitung", baustelle: "R10-BAU-KASK", datumLabel: "Mi 05.08.26",
  schichtDatum: "2026-08-05" };

const einsatz = (over = {}) => ({ id: "e-" + (over.pi ?? 0), name: "Daniel Hebinger",
  funktion: "100 SI", block: 0, tag: 2, pi: 0, von: "07:00", bis: "15:00",
  uhrzeit: "07:00-15:00", net: 450, status: "", ...over });

const spuren = async () =>
  (await sGet(EVENTLOG_KEY, [])).filter((x) => x && x.domaene === "durchfuehrung");
const meineGlocken = async () =>
  (await notificationsRepository.list({ art: "ma", id: MA }) || [])
    .filter((n) => n && n.id === `durchfuehrung:${TAG}:${SCHICHT}`);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

// ------------------------------------------------------------
//  A10 — LA CASCADE DU STORNO, COMPTÉE CANAL PAR CANAL.
// ------------------------------------------------------------
describe("R10 · A10 — un Storno et ses six canaux, comptés un à un", () => {
  it("① la source unique du territoire ferme les CINQ canaux d'un coup", () => {
    const w = statusWirkung("Storniert");
    // Chaque booléen est le canal que lit un voisin — on les NOMME.
    expect(w.zaehlt, "R2 · le Stundenzettel ne compte plus l'heure").toBe(false);
    expect(w.lohn, "R1 · la paie ne paie plus").toBe(false);
    expect(w.zuschl, "R1 · aucune majoration").toBe(false);
    expect(w.fuel, "Kraftstoff · aucun carburant").toBe(false);
    expect(w.pending, "et ce n'est PAS une décision en attente").toBe(false);
    expect(w.label, "l'acte annonce son nom (étalon n°219)").toBe("Storniert");
  });

  it("② le sixième canal : la Schicht annulée QUITTE la liste de travail (n°177)", () => {
    const week = { monday: MONTAG, tag: TAG };
    const liste = arbeitsliste(week, {}, JETZT, [
      einsatz({ status: "Storniert" }),
      einsatz({ pi: 1, name: "Eva", status: "" }),
    ]);
    expect(liste.map((z) => z.name), "l'annulée ne contraint plus rien")
      .toEqual(["Eva"]);
  });

  it("③ … mais elle ne disparaît pas EN SILENCE — elle se dit (n°193)", () => {
    const week = { monday: MONTAG, tag: TAG };
    const raus = abgesagteEinsaetze(week, JETZT, [
      einsatz({ status: "Storniert" }),
      einsatz({ pi: 1, name: "Eva", status: "Ausfallschicht unbezahlt" }),
      einsatz({ pi: 2, name: "Frank", status: "" }),
    ]);
    expect(raus.map((e) => e.name).sort(),
      "l'écran peut dire « 2 annulées, non constatables »")
      .toEqual(["Daniel Hebinger", "Eva"]);
  });

  it("④ les trois lecteurs du MÊME statut disent la même chose (étalon n°244)", () => {
    const week = { monday: MONTAG, tag: TAG };
    const einsaetze = [
      einsatz({ status: "Storniert" }),
      einsatz({ pi: 1, name: "Eva", status: "" }),
      einsatz({ pi: 2, name: "Frank", status: "" }),
    ];
    const liste = arbeitsliste(week, {}, JETZT, einsaetze);
    const b = bilanz(liste);
    // Lecteur 1 : la liste. Lecteur 2 : le bilan d'en-tête. Lecteur 3 : le badge.
    expect(liste).toHaveLength(2);
    expect(b.faellig, "le compteur d'en-tête ne compte pas l'annulée").toBe(2);
    expect(b.offen).toBe(2);
    expect(badge(liste), "et le badge de navigation non plus").toBe(2);
    // Aucun des trois n'offre le jour annulé.
    expect(liste.some((z) => istAbgesagt(z))).toBe(false);
  });

  it("⑤ étalon n°187 — la Dispo ne garde AUCUNE consigne morte sur l'annulée", async () => {
    // Une consigne existe : le constat négatif a posé sa cloche et sa note.
    await durchfuehrungRepository.setzen({ ...basis,
      status: "nicht_durchgefuehrt", grundId: "krank" });
    expect(await meineGlocken()).toHaveLength(1);
    // La Schicht est ensuite reconnue annulée : le constat est RETIRÉ.
    await durchfuehrungRepository.setzen({ ...basis, status: "offen" });
    expect(await meineGlocken(), "la cloche part avec le fait qu'elle annonçait")
      .toHaveLength(0);
    const roh = await sGet(NOTATION_KEY, {});
    const alle = Object.values(roh).flatMap((v) => Array.isArray(v) ? v : []);
    expect(alle.filter((b) => b && b.refId === `${TAG}:${SCHICHT}`),
      "et la pénalité aussi — rien ne survit à son parent").toHaveLength(0);
    // Et le magasin lui-même : plus d'entrée du tout pour cette Schicht.
    const S = await sGet(DURCH_KEY, {});
    expect(S[dwKey(TAG, basis.name)].schichten[SCHICHT]).toBeUndefined();
  });
});

// ------------------------------------------------------------
//  A4 — LES DÉCLENCHEURS : chaque changement de statut déclenche ses suites
//  NOMMÉES, et le balayage prouve qu'aucune ne manque.
// ------------------------------------------------------------
describe("R10 · A4 — un constat négatif et ses TROIS suites, comptées", () => {
  it("① les trois retombées partent ensemble (trace · cloche · note)", async () => {
    await durchfuehrungRepository.setzen({ ...basis,
      status: "nicht_durchgefuehrt", grundId: "nicht_erschienen" });
    // ① la trace
    const e = await spuren();
    expect(e, "une décision, une ligne").toHaveLength(1);
    expect(e[0].aktion).toBe("durchfuehrung_nicht_durchgefuehrt");
    expect(e[0].grund, "étalon n°183 — le motif voyage").toBe("Nicht erschienen (ohne Abmeldung)");
    // ② la cloche du Mitarbeiter, avec SON motif
    const [g] = await meineGlocken();
    expect(g).toBeTruthy();
    expect(g.text).toContain("Nicht erschienen");
    expect(g.ziel, "elle mène à SON plan, pas à un écran blanc").toEqual({ tab: "plan" });
    // ③ la note de fiabilité
    const roh = await sGet(NOTATION_KEY, {});
    const alle = Object.values(roh).flatMap((v) => Array.isArray(v) ? v : []);
    expect(alle.filter((b) => b && b.refId === `${TAG}:${SCHICHT}`)).toHaveLength(1);
  });

  it("② le balayage inverse : le DÉMENTI reprend les trois, dans le même geste", async () => {
    await durchfuehrungRepository.setzen({ ...basis,
      status: "nicht_durchgefuehrt", grundId: "nicht_erschienen" });
    await durchfuehrungRepository.setzen({ ...basis, status: "durchgefuehrt" });
    expect(await meineGlocken(), "la cloche est retirée").toHaveLength(0);
    const roh = await sGet(NOTATION_KEY, {});
    const alle = Object.values(roh).flatMap((v) => Array.isArray(v) ? v : []);
    expect(alle.filter((b) => b && b.refId === `${TAG}:${SCHICHT}`),
      "la pénalité est reprise").toHaveLength(0);
    const e = await spuren();
    expect(e, "et le démenti est LUI AUSSI une décision : deux lignes").toHaveLength(2);
    expect(e[1].vorher).toBe("nicht_durchgefuehrt");
    expect(e[1].nachher).toBe("durchgefuehrt");
  });

  it("③ un constat POSITIF n'accuse personne : ni cloche, ni note, mais une trace", async () => {
    await durchfuehrungRepository.setzen({ ...basis, status: "durchgefuehrt" });
    expect(await meineGlocken()).toHaveLength(0);
    const roh = await sGet(NOTATION_KEY, {});
    const alle = Object.values(roh).flatMap((v) => Array.isArray(v) ? v : []);
    expect(alle.filter((b) => b && b.refId === `${TAG}:${SCHICHT}`)).toHaveLength(0);
    expect(await spuren(), "mais la paie bouge : elle se journalise TOUJOURS")
      .toHaveLength(1);
  });

  it("④ le geste de MASSE déclenche les mêmes suites que le geste unitaire", async () => {
    await durchfuehrungRepository.setzen({ ...basis,
      status: "nicht_durchgefuehrt", grundId: "krank" });
    await durchfuehrungRepository.alleDurchgefuehrt({ tag: TAG, akteur: "Einsatzleitung",
      eintraege: [{ name: basis.name, schichtKey: SCHICHT, maId: MA, datum: "2026-08-05" }] });
    expect(await meineGlocken(), "la seconde porte tient la règle de la première")
      .toHaveLength(0);
    const roh = await sGet(NOTATION_KEY, {});
    const alle = Object.values(roh).flatMap((v) => Array.isArray(v) ? v : []);
    expect(alle.filter((b) => b && b.refId === `${TAG}:${SCHICHT}`)).toHaveLength(0);
  });
});

// ------------------------------------------------------------
//  A3 — LE CYCLE DE VIE d'un statut : posé, propagé, lu partout, annulé.
//  TEST 21 (l.515-525), VERBATIM : « offen → Erfolgreich → Problem →
//  Ausfallschicht → Storniert … et qu'aucun état intermédiaire ne laisse de
//  trace fantôme. »
// ------------------------------------------------------------
describe("R10 · A3 — le cycle de vie complet d'un constat", () => {
  it("① offen → durchgeführt → nicht durchgeführt → offen : quatre états, trois décisions", async () => {
    const S0 = await sGet(DURCH_KEY, {});
    expect(S0[dwKey(TAG, basis.name)], "rien de posé : rien d'écrit").toBeUndefined();
    await durchfuehrungRepository.setzen({ ...basis, status: "durchgefuehrt" });
    await durchfuehrungRepository.setzen({ ...basis,
      status: "nicht_durchgefuehrt", grundId: "krank" });
    await durchfuehrungRepository.setzen({ ...basis, status: "offen" });
    const S = await sGet(DURCH_KEY, {});
    expect(S[dwKey(TAG, basis.name)].schichten[SCHICHT],
      "retour à « rien constaté » : l'entrée est SUPPRIMÉE, pas maquillée")
      .toBeUndefined();
    const e = await spuren();
    expect(e.map((x) => `${x.vorher}→${x.nachher}`)).toEqual([
      "offen→durchgefuehrt",
      "durchgefuehrt→nicht_durchgefuehrt",
      "nicht_durchgefuehrt→offen",
    ]);
    // aucun état fantôme : ni cloche, ni note, ne survit au dernier geste
    expect(await meineGlocken()).toHaveLength(0);
  });

  it("② la cascade des statuts de JOUR : chaque étape a sa wirkung, aucune n'est muette", () => {
    const kette = ["", "Erfolgreich", "Problem", "Ausfallschicht",
      "Ausfallschicht bezahlt", "Ausfallschicht unbezahlt", "Storniert"];
    const gesehen = kette.map((st) => ({ st, w: statusWirkung(st) }));
    for (const { st, w } of gesehen) {
      expect(w, `« ${st} » a une wirkung`).toBeTruthy();
      expect(typeof w.zaehlt).toBe("boolean");
      expect(typeof w.lohn).toBe("boolean");
    }
    // et les trois familles se distinguent vraiment
    expect(gesehen.filter((x) => x.w.lohn).map((x) => x.st))
      .toEqual(["", "Erfolgreich", "Problem", "Ausfallschicht bezahlt"]);
    expect(gesehen.filter((x) => x.w.pending).map((x) => x.st))
      .toEqual(["Ausfallschicht"]);
  });

  it("③ le constat par PERSONNE et le statut du JOUR restent deux faits distincts", async () => {
    // Trois personnes sur la même Schicht : une seule ne s'est pas présentée.
    for (const [name, key] of [["Daniel Hebinger", SCHICHT],
      ["Eva", "b0:t2:p1"], ["Frank", "b0:t2:p2"]]) {
      await durchfuehrungRepository.setzen({ ...basis, name, schichtKey: key,
        maId: null, status: name === "Eva" ? "nicht_durchgefuehrt" : "durchgefuehrt",
        grundId: name === "Eva" ? "krank" : undefined });
    }
    const S = await sGet(DURCH_KEY, {});
    expect(S[dwKey(TAG, "Eva")].schichten["b0:t2:p1"].st).toBe("nicht_durchgefuehrt");
    expect(S[dwKey(TAG, "Frank")].schichten["b0:t2:p2"].st).toBe("durchgefuehrt");
    // le statut du JOUR (Erfolgreich / Storniert) n'a pas bougé d'un pouce :
    expect(wirkungVon("durchgefuehrt"), "un constat positif ne se prononce pas sur le jour")
      .toBeNull();
  });
});
