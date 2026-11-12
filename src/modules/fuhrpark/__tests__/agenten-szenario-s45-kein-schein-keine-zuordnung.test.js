// ============================================================
//  S45 — « KEIN SCHEIN, KEINE ZUORDNUNG » (SZENARIEN-100-TERRAIN, l.1749)
//  Banc du CORRECTEUR, vague du 05.09.2026.
//
//  CE QUE L'ÉCRAN A MESURÉ (rendu du mesureur, 05.09) : les deux premières
//  cellules du tableau d'impact sont VERTES à l'écran — chaque option sans
//  permis porte déjà « ⛔ <nom> — Kein Führerschein erfasst » dans son propre
//  libellé, la sélection fait naître un refus NOMMÉ et ACTIONNABLE, aucune
//  Zuordnung ne naît, et le compteur de la FÜHRERSCHEIN-DATENBANK dit le même
//  nombre que son tableau. Le reste de la colonne — permis périmé, permis
//  corrigé, Zuordnung réussie, Verlauf — n'a pas été joué faute de temps.
//
//  CE QUE LA LECTURE DU CODE A TROUVÉ DERRIÈRE CES CELLULES NON LUES, et que
//  ce banc mesure :
//
//   ⓐ LA ZUORDNUNG IMMÉDIATE ÉTAIT MUETTE. La colonne Verlauf du scénario
//     attend `zuordnung_angelegt`. `zuordnungPeriodeSpeichern` trace, la
//     remise des clés trace, la révocation d'un PV trace — mais `zuordnen`,
//     le geste que l'écran `fzzuord` déclenche au select « Aktueller Fahrer
//     (sofort) », écrivait l'état SANS écrire une ligne. Le détecteur de la
//     clause ⑦ du banc n158 ne pouvait pas le voir : il trouvait dans le
//     corps de la méthode le `logEreignis` du `hinweis` — qui ne part QUE
//     pour un véhicule à l'atelier. Une trace conditionnelle rendait
//     l'écriture muette invisible à sa propre garde.
//
//   ⓑ LE NUMÉRO DU PERMIS N'AVAIT PAS D'AVANT. Le scénario attend au Verlauf
//     « avant/après du n° de permis » : le 08.09, Adam remplace `F-2211-04`
//     par `F-9033-26`. La ligne portait la date d'avant et celle d'après,
//     mais le numéro seulement APRÈS — un renouvellement de papier était
//     indiscernable d'une simple prolongation.
//
//  CE QUI TIENT DÉJÀ et que ce banc verrouille, pour que la réparation ne
//  paie pas le prix d'une régression ailleurs : l'absent et le périmé ne se
//  disent PAS pareil (n°332), le périmé porte sa date, le double geste ne
//  crée pas deux Zuordnungen, la loi du conducteur de la Fahrgemeinschaft
//  refuse le conducteur sans permis et laisse passer le PASSAGER — « un
//  passager ne conduit pas ».
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { fuehrerscheinPruefen } from "../../fahrgemeinschaft/logic.js";

// Le sol du scénario, préfixé P-/KETTE : un homme neuf sans le moindre papier
// au dossier, et le fourgon qu'on veut lui confier.
const LEROY = { id: "P-MA-LEROY", name: "P-MA-LEROY (Michel Leroy)" };
const ADAM = { id: "P-MA-ADAM", name: "P-MA-ADAM (Silke Adam)" };
const FZ = "P-FZ-HAN-JS-88";

// Les deux papiers du terrain : celui du 07.09, périmé le 30.06.2026, et
// celui du 08.09, valable jusqu'au 14.08.2031.
const SCHEIN_ABGELAUFEN = { nummer: "F-2211-04", klasse: "B", gueltigBis: "2026-06-30" };
const SCHEIN_GUELTIG = { nummer: "F-9033-26", klasse: "B", gueltigBis: "2031-08-14" };

const ETAT = () => ({
  fahrzeuge: [
    { id: FZ, kennzeichen: "HAN-JS 88", typ: "bus", status: "verfuegbar",
      name: "P-KETTE-Crafter", tuevBis: "2030-01-01", mitarbeiterId: null },
  ],
  zuordnungen: [],
  einstellungen: {},
  ereignisse: [],
  kfzKosten: [],
  versicherungen: [],
  // Adam a son permis, Leroy n'a RIEN — c'est tout le scénario.
  fuehrerscheine: { [ADAM.id]: SCHEIN_GUELTIG },
  protokolle: [],
  dokumente: [],
  fahrzeugAnfragen: [],
});

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setVerlaufAkteur({ name: "P-Marek Feld", rolle: "Fuhrpark" });
  await sSet(FUHRPARK_KEY, ETAT());
});

/** Toutes les lignes du Verlauf du Fuhrpark portant ce verbe — relues par le
 *  LECTEUR RÉEL de l'écran, jamais par une relecture du magasin à la main. */
async function spuren(aktion) {
  return (await verlaufListe("fuhrpark")).filter((e) => e.aktion === aktion);
}

/** La cloche de Leroy, RÉDUITE aux notifications que ce scénario provoque :
 *  le magasin de démonstration en sème d'autres pour tout le monde, et les
 *  compter reviendrait à mesurer le semis, pas le geste. */
async function cloche(typ) {
  return (await notificationsRepository.list({ art: "ma", id: LEROY.id }))
    .filter((n) => n.typ === typ);
}

const fahrzeugVon = async () =>
  (await fuhrparkRepository.uebersicht()).fahrzeuge.find((f) => f.id === FZ);

describe("S45 · ce que l'écran a déjà montré vert — la porte refuse et se NOMME", () => {
  it("① 14:35 — sans permis au dossier, la Zuordnung est refusée, la lacune est nommée ET l'endroit où combler", async () => {
    await expect(fuhrparkRepository.zuordnen({
      fahrzeugId: FZ, mitarbeiterId: LEROY.id, mitarbeiterName: LEROY.name, akteur: "P-Marek Feld",
    })).rejects.toThrow(/Kein Führerschein erfasst/);
    // Le refus dit OÙ compléter — un refus sans son remède est une impasse.
    await expect(fuhrparkRepository.zuordnen({
      fahrzeugId: FZ, mitarbeiterId: LEROY.id, mitarbeiterName: LEROY.name,
    })).rejects.toThrow(/Führerscheine/);
    expect((await fahrzeugVon()).mitarbeiterId, "aucune Zuordnung n'est née du refus").toBe(null);
    expect((await fuhrparkRepository.uebersicht()).zuordnungen.length).toBe(0);
  });

  it("② 09:20 — le PÉRIMÉ ne se dit pas comme l'ABSENT, et il porte sa date", async () => {
    await fuhrparkRepository.fuehrerscheinSetzen(LEROY.id, SCHEIN_ABGELAUFEN);
    let motif = "";
    await fuhrparkRepository.zuordnen({
      fahrzeugId: FZ, mitarbeiterId: LEROY.id, mitarbeiterName: LEROY.name,
    }).catch((e) => { motif = String(e.message); });
    expect(motif, "n°332 — l'absent est une lacune de dossier, le périmé un fait établi")
      .toMatch(/abgelaufen/);
    expect(motif, "le refus du périmé ne récite pas le mot de l'absent").not.toMatch(/Kein Führerschein erfasst/);
    // RESSERRÉ 05.09.2026 — DÉCISION DE LE PROPRIÉTAIRE n°26c-date (ENTSCHEIDUNGEN-26
    // §C) : le scénario S45 attend MOT POUR MOT « abgelaufen seit 30.06.2026 ».
    // Ce banc se contentait de la date en ISO, la forme que l'app rendait alors ;
    // il exige maintenant la valeur que le scénario nomme — et l'interdit de
    // l'ISO avec, pour qu'aucun retour en arrière ne repasse en vert.
    expect(motif, "la date du papier mort est DANS le refus (signature d'échec du scénario)")
      .toContain("abgelaufen seit 30.06.2026");
    expect(motif, "n°26c-date : plus jamais la forme machine").not.toContain("2026-06-30");
    expect((await fahrzeugVon()).mitarbeiterId).toBe(null);
  });

  it("③ bord ② du scénario — deux clics sur « zuordnen » avec un permis périmé : deux refus, zéro Zuordnung", async () => {
    await fuhrparkRepository.fuehrerscheinSetzen(LEROY.id, SCHEIN_ABGELAUFEN);
    const gefangen = [];
    for (let i = 0; i < 2; i++)
      await fuhrparkRepository.zuordnen({ fahrzeugId: FZ, mitarbeiterId: LEROY.id, mitarbeiterName: LEROY.name })
        .catch((e) => gefangen.push(String(e.message)));
    expect(gefangen.length, "les deux gestes sont refusés, pas seulement le premier").toBe(2);
    expect((await fuhrparkRepository.uebersicht()).zuordnungen.length).toBe(0);
    expect((await cloche("fahrzeug_zugeordnet")).length,
      "colonne Notifications : « 0 notification à l'échec »").toBe(0);
  });
});

describe("S45 · ⓐ la cellule Verlauf — la Zuordnung immédiate ne peut plus être muette", () => {
  it("④ 08.09, 08:30 — le permis corrigé, la Zuordnung passe ET s'écrit au Verlauf", async () => {
    await fuhrparkRepository.fuehrerscheinSetzen(LEROY.id, SCHEIN_ABGELAUFEN);
    await fuhrparkRepository.fuehrerscheinSetzen(LEROY.id, SCHEIN_GUELTIG);
    const r = await fuhrparkRepository.zuordnen({
      fahrzeugId: FZ, mitarbeiterId: LEROY.id, mitarbeiterName: LEROY.name, akteur: "P-Marek Feld",
    });
    expect(r.mitarbeiterId, "la Zuordnung passe une fois le papier valable").toBe(LEROY.id);
    expect((await fahrzeugVon()).mitarbeiterId).toBe(LEROY.id);

    const [e] = await spuren("zuordnung_angelegt");
    expect(e, "n°158 — le geste le plus courant du Fuhrpark écrivait l'état sans écrire sa ligne").toBeTruthy();
    expect(e.ref, "la ligne se range sous le véhicule").toBe(FZ);
    expect(e.nachher, "elle NOMME celui qui prend la voiture").toContain("LEROY");
    expect(e.details.kennzeichen, "et la plaque, pour la lire sans ouvrir le Fuhrpark").toBe("HAN-JS 88");
    expect(e.akteur, "un acte signe son auteur").toBe("P-Marek Feld");
  });

  it("⑤ rendre la voiture est un acte aussi — `zuordnung_beendet` porte le nom de celui qui la perd", async () => {
    await fuhrparkRepository.fuehrerscheinSetzen(LEROY.id, SCHEIN_GUELTIG);
    await fuhrparkRepository.zuordnen({
      fahrzeugId: FZ, mitarbeiterId: LEROY.id, mitarbeiterName: LEROY.name, akteur: "P-Marek Feld",
    });
    await fuhrparkRepository.zuordnen({ fahrzeugId: FZ, mitarbeiterId: null, akteur: "P-Marek Feld" });
    const [e] = await spuren("zuordnung_beendet");
    expect(e, "retirer une voiture ne peut pas être plus muet que la donner").toBeTruthy();
    expect(e.vorher, "on lit QUI la perd").toContain("LEROY");
    expect(e.nachher, "et que personne ne la prend").toBe(null);
    expect((await fahrzeugVon()).mitarbeiterId).toBe(null);
  });

  it("⑥ un non-geste ne s'écrit pas — réassigner le même homme ne pose pas une seconde ligne", async () => {
    await fuhrparkRepository.fuehrerscheinSetzen(LEROY.id, SCHEIN_GUELTIG);
    for (let i = 0; i < 2; i++)
      await fuhrparkRepository.zuordnen({
        fahrzeugId: FZ, mitarbeiterId: LEROY.id, mitarbeiterName: LEROY.name, akteur: "P-Marek Feld",
      });
    expect((await spuren("zuordnung_angelegt")).length,
      "le second appel sort avant l'écriture (« rien à faire ») — le Verlauf ne raconte pas deux fois le même fait").toBe(1);
  });

  it("⑦ colonne Notifications — le conducteur désigné apprend qu'il a la voiture", async () => {
    await fuhrparkRepository.fuehrerscheinSetzen(LEROY.id, SCHEIN_GUELTIG);
    await fuhrparkRepository.zuordnen({
      fahrzeugId: FZ, mitarbeiterId: LEROY.id, mitarbeiterName: LEROY.name, akteur: "P-Marek Feld",
    });
    const n = await cloche("fahrzeug_zugeordnet");
    expect(n.length, "1 notification à la réussite").toBe(1);
    expect(JSON.stringify(n[0]), "elle nomme la voiture, pas un identifiant").toContain("HAN-JS 88");
  });
});

describe("S45 · ⓑ la Personalakte — le papier remplacé se lit avant ET après", () => {
  it("⑧ `fuehrerschein_gesetzt` ×2, et le second dit de QUEL numéro il vient", async () => {
    await fuhrparkRepository.fuehrerscheinSetzen(LEROY.id, SCHEIN_ABGELAUFEN);
    await fuhrparkRepository.fuehrerscheinSetzen(LEROY.id, SCHEIN_GUELTIG);
    const alle = await spuren("fuehrerschein_gesetzt");
    expect(alle.length, "colonne Verlauf : « fuehrerschein_gesetzt ×2 »").toBe(2);
    // verlaufListe rend le plus récent d'abord — la correction du 08.09.
    const korrektur = alle[0];
    expect(korrektur.vorher, "la date d'avant").toBe("2026-06-30");
    expect(korrektur.nachher, "la date d'après").toBe("2031-08-14");
    expect(korrektur.details.nummerVorher, "S45 : « avant/après du n° de permis » — sans le numéro d'avant, "
      + "un changement de papier est indiscernable d'une prolongation").toBe("F-2211-04");
    expect(korrektur.details.nummer).toBe("F-9033-26");
  });

  it("⑨ la porte du permis est bien celle qui rouvre la Zuordnung — même homme, même véhicule, deux verdicts", async () => {
    await fuhrparkRepository.fuehrerscheinSetzen(LEROY.id, SCHEIN_ABGELAUFEN);
    await expect(fuhrparkRepository.zuordnen({
      fahrzeugId: FZ, mitarbeiterId: LEROY.id, mitarbeiterName: LEROY.name,
    })).rejects.toThrow(/abgelaufen/);
    await fuhrparkRepository.fuehrerscheinSetzen(LEROY.id, SCHEIN_GUELTIG);
    const r = await fuhrparkRepository.zuordnen({
      fahrzeugId: FZ, mitarbeiterId: LEROY.id, mitarbeiterName: LEROY.name,
    });
    expect(r.mitarbeiterId).toBe(LEROY.id);
  });
});

describe("S45 · la loi du conducteur voyage — Fahrgemeinschaft, 07.09 10:00", () => {
  it("⑩ conducteur sans permis : refusé, avec l'endroit où combler — passager : accepté sans condition", () => {
    const scheine = { [ADAM.id]: SCHEIN_GUELTIG };
    expect(() => fuehrerscheinPruefen(LEROY.id, scheine, "2026-09-07"),
      "« Même loi, même refus » — le covoiturage ne rouvre pas la porte que le Fuhrpark ferme")
      .toThrow(/Führerschein/);
    // Le PASSAGER n'est jamais soumis à cette porte : elle ne se pose que sur
    // le `fahrerId`. Un passager ne conduit pas — le scénario le dit ainsi.
    expect(fuehrerscheinPruefen(null, scheine, "2026-09-07"),
      "aucun jugement n'est porté sur un homme qui monte à l'arrière").toBe(null);
    // Et le permis VALABLE passe : une règle juste qui interdit tout est une panne.
    expect(fuehrerscheinPruefen(ADAM.id, scheine, "2026-09-07").fahrbereit).toBe(true);
  });

  it("⑪ le périmé se distingue de l'absent jusque dans le covoiturage", () => {
    const scheine = { [LEROY.id]: SCHEIN_ABGELAUFEN };
    expect(() => fuehrerscheinPruefen(LEROY.id, scheine, "2026-09-07"))
      .toThrow(/abgelaufenem Führerschein/);
    const leer = { [LEROY.id]: { nummer: "", klasse: "B", gueltigBis: null } };
    expect(() => fuehrerscheinPruefen(LEROY.id, leer, "2026-09-07"))
      .toThrow(/ohne Führerschein im Dossier/);
  });
});
