// ============================================================
//  S45 — « KEIN SCHEIN, KEINE ZUORDNUNG », LE VOLET QUI RESTAIT OUVERT :
//  LE DROIT RETIRÉ AGIT SUR LA SESSION VIVANTE, ÉCRAN **ET** RÉSEAU.
//
//  LE TERRAIN, mot pour mot : « Mar. 08.09, 08:35 — le propriétaire, en master, retire
//  à Silke Adam le droit d'écriture `fuhrpark` PENDANT SA SESSION VIVANTE.
//  Adam, sans se reconnecter, voit le bouton disparaître et le refus
//  s'afficher AU RÉSEAU AUSSI. » Valeur attendue de la cellule « Rollen &
//  droits » : « bouton absent + refus serveur ». Signature d'échec nommée par
//  le scénario : « le droit retiré reste actif jusqu'à la reconnexion ».
//
//  CE QUI ÉTAIT MESURÉ (45.fix.json, `offen` ②, laissé ouvert le 05.09 au
//  matin) : dans TOUT `fuhrpark/repository.js`, `darfSchreiben("fuhrpark", …)`
//  n'était appelé QU'UNE fois — dans `protokollWiderrufen`. Ni `speichern`, ni
//  `zuordnen`, ni `zuordnungPeriodeSpeichern`, ni `fuehrerscheinSetzen` ne
//  regardaient le rôle : le refus au RÉSEAU n'existait pas, seul l'écran
//  cachait le bouton. C'est n°403 mot pour mot — « la porte écran n'est pas la
//  porte réseau ».
//
//  LA FORME DE LA GARDE, ET POURQUOI. Le modèle strict de `protokollWiderrufen`
//  (refus dès que `rolle` est absent) aurait rendu rouges trente appelants —
//  App.jsx, hooks.js, SaatPanel.jsx, les semis, une vingtaine de bancs — qui
//  n'ont personne à nommer. On reprend le modèle que la maison a posé la
//  veille pour LA MÊME famille de défaut (S71,
//  `kraftstoff/repository.js#entscheidungsRechtFehler`) :
//     LE DOUTE NE REFUSE JAMAIS — un appel SANS rôle passe comme avant ;
//     ce qui est refusé, c'est un rôle NOMMÉ à qui la maison a retiré le
//     domaine.
//  C'est exactement le geste de S45 : la session d'Adam PORTE son rôle.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../repository.js";
import { darfSchreiben, FUHRPARK_SCHREIBT } from "../../../lib/roles.js";

const REFUS = "Kein Schreibrecht „Fuhrpark“ — die Freigabe wurde entzogen";
/** Le tableau SCHREIBRECHTE des Stammdaten, tel que le propriétaire le règle à 08:35 :
 *  la Verwaltung — donc Silke Adam — sort du domaine `fuhrpark`. */
const OHNE_VERWALTUNG = { fuhrpark: ["master", "chefin", "fuhrpark"] };
const MIT_VERWALTUNG = { fuhrpark: ["master", "chefin", "fuhrpark", "verwaltung"] };

/** Un permis VALABLE au dossier : sans lui, c'est l'AUTRE loi de S45 (« kein
 *  Schein, keine Zuordnung ») qui refuserait, et on ne mesurerait plus le
 *  droit. L'ordre des deux gardes est d'ailleurs prouvé par ① : le refus lu
 *  est celui du DROIT, pas celui du permis. */
const SCHEIN = { nummer: "F-9033-26", klasse: "B", gueltigBis: "2031-08-14" };
const parkplatz = () => ({
  fahrzeuge: [{ id: "FZ-88", kennzeichen: "P-FZ-HAN-JS-88", typ: "auto", status: "verfuegbar",
    mitarbeiterId: null }],
  zuordnungen: [], einstellungen: {}, ereignisse: [], kfzKosten: [], versicherungen: [],
  fuehrerscheine: { "P-MA-LEROY": SCHEIN, "P-MA-1": SCHEIN, "P-MA-2": SCHEIN },
  protokolle: [], dokumente: [], fahrzeugAnfragen: [],
});
const uebersicht = () => fuhrparkRepository.uebersicht();

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  await sSet(FUHRPARK_KEY, parkplatz());
});

describe("S45 · LES QUATRE PORTES REFUSENT LE RÔLE À QUI LE DROIT A ÉTÉ RETIRÉ", () => {
  it("① `zuordnen` — la porte même du scénario", async () => {
    await expect(fuhrparkRepository.zuordnen({ fahrzeugId: "FZ-88",
      mitarbeiterId: "P-MA-LEROY", mitarbeiterName: "P-Michel Leroy",
      akteur: "P-Silke Adam", rolle: "verwaltung", schreibRechte: OHNE_VERWALTUNG }))
      .rejects.toThrow(REFUS);
    const u = await uebersicht();
    expect(u.fahrzeuge[0].mitarbeiterId, "et la voiture n'a PAS changé de main").toBe(null);
    expect(u.zuordnungen, "aucune période ouverte en douce").toHaveLength(0);
  });

  it("② `zuordnungPeriodeSpeichern` — les deux moitiés du même geste, le même droit", async () => {
    await expect(fuhrparkRepository.zuordnungPeriodeSpeichern({ fahrzeugId: "FZ-88",
      mitarbeiterId: "P-MA-LEROY", mitarbeiterName: "P-Michel Leroy",
      von: "2026-09-08", bis: "2026-09-18", akteur: "P-Silke Adam",
      rolle: "verwaltung", schreibRechte: OHNE_VERWALTUNG }))
      .rejects.toThrow(REFUS);
    expect((await uebersicht()).zuordnungen).toHaveLength(0);
  });

  it("③ `fuehrerscheinSetzen` — LE VERROU DU MODULE, et c'est pourquoi il compte le plus", async () => {
    // Sans garde ici, celui à qui on retire le droit rouvrait les trois autres
    // portes en repoussant simplement une date de permis.
    // Le geste du 08.09 : Adam corrige un permis. Sur un homme SANS dossier —
    // rien ne doit naître ; et sur celui qui en a un — rien ne doit bouger.
    await expect(fuhrparkRepository.fuehrerscheinSetzen("P-MA-NEU",
      { nummer: "F-9033-26", klasse: "B", gueltigBis: "2031-08-14",
        rolle: "verwaltung", schreibRechte: OHNE_VERWALTUNG }))
      .rejects.toThrow(REFUS);
    await expect(fuhrparkRepository.fuehrerscheinSetzen("P-MA-LEROY",
      { nummer: "F-FAUX-99", klasse: "B", gueltigBis: "2099-01-01",
        rolle: "verwaltung", schreibRechte: OHNE_VERWALTUNG }))
      .rejects.toThrow(REFUS);
    const fs = (await uebersicht()).fuehrerscheine;
    expect(fs["P-MA-NEU"], "aucun dossier neuf").toBeUndefined();
    expect(fs["P-MA-LEROY"].nummer, "et l'ancien n'a pas bougé d'un caractère").toBe("F-9033-26");
    expect(fs["P-MA-LEROY"].gueltigBis).toBe("2031-08-14");
  });

  it("④ `speichern` — la fiche du véhicule (Kennzeichen, statut, TÜV, ADAC)", async () => {
    await expect(fuhrparkRepository.speichern({ kennzeichen: "P-NEU 1", typ: "auto",
      rolle: "verwaltung", schreibRechte: OHNE_VERWALTUNG }))
      .rejects.toThrow(REFUS);
    expect((await uebersicht()).fahrzeuge, "aucune voiture neuve").toHaveLength(1);
  });
});

describe("S45 · CE QUE LA GARDE NE DOIT PAS CASSER", () => {
  it("⑤ LE DOUTE NE REFUSE JAMAIS — la machine, le semis, le rejeu passent comme avant", async () => {
    await fuhrparkRepository.speichern({ kennzeichen: "P-OHNE ROLLE", typ: "auto" });
    await fuhrparkRepository.zuordnen({ fahrzeugId: "FZ-88", mitarbeiterId: "P-MA-1",
      mitarbeiterName: "P-Eins", akteur: "System" });
    await fuhrparkRepository.fuehrerscheinSetzen("P-MA-1", { nummer: "X", gueltigBis: "2030-01-01" });
    const u = await uebersicht();
    expect(u.fahrzeuge).toHaveLength(2);
    expect(u.fahrzeuge.find((f) => f.id === "FZ-88").mitarbeiterId).toBe("P-MA-1");
    expect(u.fuehrerscheine["P-MA-1"].nummer).toBe("X");
    // Un rôle vide ou tout blanc est un non-dit, pas un rôle.
    await fuhrparkRepository.speichern({ kennzeichen: "P-LEER", typ: "auto", rolle: "  " });
    expect((await uebersicht()).fahrzeuge).toHaveLength(3);
  });

  it("⑥ le Fuhrpark-Manager, lui, écrit — la garde ne ferme pas la maison", async () => {
    for (const rolle of FUHRPARK_SCHREIBT) {
      expect(darfSchreiben("fuhrpark", rolle, OHNE_VERWALTUNG), rolle).toBe(true);
    }
    const f = await fuhrparkRepository.speichern({ kennzeichen: "P-MAREK 1", typ: "auto",
      rolle: "fuhrpark", schreibRechte: OHNE_VERWALTUNG });
    await fuhrparkRepository.zuordnen({ fahrzeugId: f.id, mitarbeiterId: "P-MA-2",
      mitarbeiterName: "P-Zwei", akteur: "P-Marek Feld", rolle: "fuhrpark",
      schreibRechte: OHNE_VERWALTUNG });
    expect((await uebersicht()).fahrzeuge.find((x) => x.id === f.id).mitarbeiterId).toBe("P-MA-2");
  });

  it("⑦ LA SESSION VIVANTE — le MÊME rôle, avant et après le geste de le propriétaire", async () => {
    // 08:34 : la Verwaltung a encore le domaine (surcharge des Stammdaten).
    await fuhrparkRepository.zuordnen({ fahrzeugId: "FZ-88", mitarbeiterId: "P-MA-LEROY",
      mitarbeiterName: "P-Michel Leroy", akteur: "P-Silke Adam",
      rolle: "verwaltung", schreibRechte: MIT_VERWALTUNG });
    expect((await uebersicht()).fahrzeuge[0].mitarbeiterId).toBe("P-MA-LEROY");
    // 08:35 : le propriétaire le retire. Aucune reconnexion, aucun rechargement — la
    // MÊME session, le MÊME rôle, la surcharge neuve : la porte refuse.
    await expect(fuhrparkRepository.zuordnen({ fahrzeugId: "FZ-88", mitarbeiterId: null,
      mitarbeiterName: null, akteur: "P-Silke Adam",
      rolle: "verwaltung", schreibRechte: OHNE_VERWALTUNG }))
      .rejects.toThrow(REFUS);
    expect((await uebersicht()).fahrzeuge[0].mitarbeiterId,
      "la voiture reste où elle était : le refus n'a rien défait").toBe("P-MA-LEROY");
  });

  it("⑧ le refus est UNE phrase allemande, la même aux quatre portes (traduite chez le lecteur)", async () => {
    const messages = [];
    const essais = [
      () => fuhrparkRepository.speichern({ kennzeichen: "P-X 1", typ: "auto",
        rolle: "einsatzleiter", schreibRechte: OHNE_VERWALTUNG }),
      () => fuhrparkRepository.zuordnen({ fahrzeugId: "FZ-88", mitarbeiterId: "m",
        mitarbeiterName: "M", rolle: "einsatzleiter", schreibRechte: OHNE_VERWALTUNG }),
      () => fuhrparkRepository.zuordnungPeriodeSpeichern({ fahrzeugId: "FZ-88", mitarbeiterId: "m",
        mitarbeiterName: "M", von: "2026-09-08", bis: null,
        rolle: "einsatzleiter", schreibRechte: OHNE_VERWALTUNG }),
      () => fuhrparkRepository.fuehrerscheinSetzen("m", { nummer: "Y",
        rolle: "einsatzleiter", schreibRechte: OHNE_VERWALTUNG }),
    ];
    for (const essai of essais) {
      try { await essai(); messages.push("(kein Refus)"); }
      catch (e) { messages.push(e.message); }
    }
    expect(new Set(messages).size, "un seul mot pour un seul fait").toBe(1);
    expect(messages[0]).toBe(REFUS);
  });
});

describe("S45 · L'ÉCRAN PORTE LE DROIT JUSQU'À LA PORTE (sans quoi elle ne peut rien refuser)", () => {
  const JSX = readFileSync(new URL("../components/FuhrparkBereich.jsx", import.meta.url), "utf8");

  it("⑨ les quatre portes reçoivent `rolle` et `schreibRechte` de la session vivante", () => {
    expect(JSX, "la surcharge des Stammdaten voyage").toContain("const recht = { rolle: drole, schreibRechte }");
    for (const porte of ["speichern", "zuordnen", "zuordnenPeriode", "fuehrerscheinSetzen"])
      expect(JSX, `${porte} doit porter le droit`)
        .toMatch(new RegExp(`${porte}: \\(\\w+\\) => fpRoh\\.${porte}\\(\\{ \\.\\.\\.\\w+, \\.\\.\\.recht \\}\\)`));
  });

  it("⑩ et le dépôt garde AUSSI sa porte stricte là où elle était (protokollWiderrufen)", () => {
    const REPO = readFileSync(new URL("../repository.js", import.meta.url), "utf8");
    expect(REPO, "révoquer un PV signé reste un acte de Fuhrpark-Manager, jamais de machine")
      .toContain("Nur der Fuhrpark darf ein unterschriebenes Protokoll widerrufen");
  });
});
