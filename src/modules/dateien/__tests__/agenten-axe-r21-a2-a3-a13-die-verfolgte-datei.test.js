// ============================================================
//  R21 · DATEIEN ET POSTFACH — BATTERIE V10 JOUEE EN MACHINE (03.09.2026)
//  A2 (un chiffre suivi de bout en bout) · A3 (le cycle de vie) ·
//  A13 (la trace)
//
//  CE QUE LA BATTERIE DEMANDE, mot pour mot (DOSSIERS/R21.md §III) :
//   A2 — « Un fichier suivi : depose, range tout seul (31), visionne, lu par
//        son module (LN, recette, protocole), archive. »
//   A3 — « Un fichier : depose, classe, re-classe, supprime (qui le lisait est
//        prevenu) ; un dossier : ouvert, rempli, ferme. »
//   A13 — « Qui a depose, qui a classe, qui a supprime ; le re-classement
//        garde l'histoire. »
//
//  ON JOUE PAR LES PORTES REELLES, sur le magasin en memoire (MEM/DEMO) :
//  `saveFile`/`getFile` (le binaire + `state:fileindex`), le repository
//  `dateien` (photos + statuts), `logic.js` (le dossier), `lib/verlauf.js`
//  (le journal). Rien n'est simule : chaque etape relit le magasin.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { EVENTLOG_KEY } from "../../../lib/verlauf.js";
import { saveFile, getFile } from "../../../lib/files.js";
import { emptyBlock } from "../../../lib/woche.js";
import {
  postfachBaustellen, baustelleAusKey, postfachLn, postfachKraftstoff,
  statusVon, statusMeta, DATEI_STATUS,
} from "../logic.js";
import { dateienRepository, BAUSTELLENFOTOS_KEY, DATEIEN_STATUS_KEY } from "../repository.js";

const TAG = "15.02-21.02.27";
const MONDAY = new Date(2027, 1, 15).toISOString();

/** Une semaine avec UN Kasten travaille — le dossier existe et se laisse lire. */
function mkWeek(titel = "Kaiserslautern Hbf") {
  const b = emptyBlock();
  b.titles[0] = titel;
  b.days[0] = { ...b.days[0], uhrzeit: "08:00-16:00", kunde: "InfraGo", anr: "A-77", ln: "X", re: "X", status: "Erfolgreich" };
  return { tag: TAG, monday: MONDAY, blocks: [b] };
}

const journal = async () => (await sGet(EVENTLOG_KEY, [])) || [];
const derDatei = (log, ref) => log.filter((e) => e && e.ref === ref);

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

// ------------------------------------------------------------
describe("A2 · un fichier suivi de bout en bout", () => {
  it("depose -> indexe -> range dans SON dossier -> visionne -> travaille -> archive", async () => {
    const weeks = [mkWeek()];
    const kasten = postfachBaustellen(weeks)[0];
    expect(kasten.key, "le dossier du chantier existe et porte sa clef").toBe(`${TAG}|0`);

    // ① LE DEPOT — le binaire, par la porte reelle (aucun DOM : sGet/sSet).
    await saveFile("foto-abnahme-1", {
      name: "Gleisbereich_vorher.jpg", type: "image/jpeg", data: "data:image/jpeg;base64,AAAA",
    });
    expect((await getFile("foto-abnahme-1")).name).toBe("Gleisbereich_vorher.jpg");
    // ② L'INDEX — la ligne existe, une seule fois (c'est elle qui ramene le
    //    binaire a la restauration : lib/backup.js l.189).
    expect(await sGet("state:fileindex", [])).toEqual(["foto-abnahme-1"]);

    // ③ IL SE RANGE DANS SON DOSSIER, tout seul (Wortlaut 31) : la porte ne
    //    recoit QUE la clef du chantier, rien a re-saisir.
    await dateienRepository.fotoHinzufuegen(kasten.key, {
      fileId: "foto-abnahme-1", name: "Gleisbereich (vorher)",
      note: "Zustand bei Ankunft", von: "Dorian Hellmann",
    });
    const fotos = await dateienRepository.fotosList();
    expect(fotos[kasten.key], "le dossier du chantier, et LUI SEUL").toHaveLength(1);
    expect(Object.keys(fotos), "aucun autre dossier n'a ete cree").toEqual([kasten.key]);

    // ④ IL SE VISIONNE — l'entree du dossier ramene au binaire deposé en ①.
    const eintrag = fotos[kasten.key][0];
    const binaer = await getFile(eintrag.fileId);
    expect(binaer && binaer.data, "l'apercu se visionne : le binaire repond").toBeTruthy();

    // ⑤ SON MODULE LE LIT — le dossier du chantier le montre par sa clef, et
    //    l'entree porte son auteur et son heure (Wortlaut 24.07 : « nom et date »).
    expect(baustelleAusKey(weeks, kasten.key).title).toBe("Kaiserslautern Hbf");
    expect(eintrag.von).toBe("Dorian Hellmann");
    expect(String(eintrag.ts)).toMatch(/^\d{4}-\d{2}-\d{2}T/);

    // ⑥ IL SE TRAVAILLE PUIS S'ARCHIVE — le statut vit dans le sidecar ; le
    //    binaire, lui, n'est JAMAIS deplace (le path est immuable).
    const ref = "foto:" + eintrag.id;
    await dateienRepository.statusSetzen(ref, "in_bearbeitung", "Einsatzleitung");
    await dateienRepository.statusSetzen(ref, "bearbeitet", "Einsatzleitung");
    await dateienRepository.statusSetzen(ref, "archiviert", "Verwaltung");
    const overlay = await dateienRepository.statusList();
    expect(statusVon({ id: ref }, overlay)).toBe("archiviert");
    expect(statusMeta("archiviert").label).toBe("Archiviert");
    expect((await getFile("foto-abnahme-1")).data, "archive ≠ efface : le binaire est intact").toBeTruthy();
    expect(await sGet("state:fileindex", []), "l'index n'a pas bouge non plus").toEqual(["foto-abnahme-1"]);
  });
});

// ------------------------------------------------------------
describe("A3 · le cycle de vie", () => {
  it("les cinq etats du fichier s'enchainent, et le retour est possible", async () => {
    expect(DATEI_STATUS).toEqual(["neu", "in_bearbeitung", "bearbeitet", "archiviert", "geloescht"]);
    const ref = "tankbeleg:tb-9";
    // Sans overlay, l'etat de depart derive de la source — jamais « rien ».
    expect(statusVon({ id: ref }, {})).toBe("neu");
    expect(statusVon({ id: ref, startStatus: "bearbeitet" }, {})).toBe("bearbeitet");
    for (const s of DATEI_STATUS) await dateienRepository.statusSetzen(ref, s, "Kraftstoff");
    expect(statusVon({ id: ref }, await dateienRepository.statusList())).toBe("geloescht");
    // « löschen » = soft-delete REVERSIBLE : la piece revient, elle n'est pas perdue.
    await dateienRepository.wiederherstellen(ref, "Verwaltung");
    expect(statusVon({ id: ref }, await dateienRepository.statusList())).toBe("neu");
  });

  it("le dossier s'ouvre, se remplit, se ferme — et le retrait ne laisse aucun trou", async () => {
    const weeks = [mkWeek()];
    const key = postfachBaustellen(weeks)[0].key;
    // OUVERT : le dossier existe des que le chantier a un jour actif, meme vide.
    expect(await sGet(BAUSTELLENFOTOS_KEY, {})).toEqual({});
    expect(baustelleAusKey(weeks, key), "un dossier ouvert AVANT toute piece").toBeTruthy();
    // REMPLI
    for (const n of [1, 2, 3]) {
      await saveFile("f" + n, { name: `p${n}.jpg`, type: "image/jpeg", data: "data:x," + n });
      await dateienRepository.fotoHinzufuegen(key, { fileId: "f" + n, name: "Bild " + n, von: "Timon Neuber" });
    }
    expect((await dateienRepository.fotosList())[key]).toHaveLength(3);
    // RE-CLASSE : le meme binaire redepose avec un NOUVEAU nom reste UN exemplaire.
    await dateienRepository.fotoHinzufuegen(key, { fileId: "f2", name: "Bild 2 (Nachtrag)", von: "Timon Neuber" });
    const nach = (await dateienRepository.fotosList())[key];
    expect(nach, "re-classer ne duplique pas").toHaveLength(3);
    expect(nach.find((f) => f.fileId === "f2").name).toBe("Bild 2 (Nachtrag)");
    // FERME : le retrait laisse un dossier propre — pas de trou, pas de fantome.
    await dateienRepository.fotoLoeschen(key, "foto-f1", "Disposition", "", "Doppelt hochgeladen");
    const rest = (await dateienRepository.fotosList())[key];
    expect(rest.map((f) => f.fileId)).toEqual(["f2", "f3"]);
    expect(rest.every(Boolean), "aucune case vide dans la liste").toBe(true);
  });

  it("A3 · CE QUI LE LISAIT EST PREVENU : le retrait invalide la clef que l'ecran ecoute", async () => {
    // « qui le lisait est prevenu » — en machine, cela s'appelle l'invalidation
    // de la clef de cache que les hooks lisent (n°39 : « immediatement »).
    const { queryClient } = await import("../../../data/queryClient.js");
    const gesehen = [];
    const echt = queryClient.invalidateQueries.bind(queryClient);
    queryClient.invalidateQueries = (arg) => { gesehen.push(JSON.stringify(arg && arg.queryKey)); return echt(arg); };
    try {
      const key = `${TAG}|0`;
      await dateienRepository.fotoHinzufuegen(key, { fileId: "fx", name: "Bild", von: "A" });
      await dateienRepository.fotoLoeschen(key, "foto-fx", "B", "", "Falsch einsortiert");
      await dateienRepository.statusSetzen("foto:foto-fx", "geloescht", "B");
    } finally { queryClient.invalidateQueries = echt; }
    expect(gesehen.filter((k) => k.includes("dateien")), "depot, retrait et statut previennent chacun leur lecteur")
      .toEqual(['["dateien","fotos"]', '["dateien","fotos"]', '["dateien","status"]']);
    expect(gesehen.filter((k) => k.includes("eventlog")).length, "et le journal se rafraichit avec eux").toBe(3);
  });
});

// ------------------------------------------------------------
describe("A13 · la trace — qui a depose, qui a classe, qui a supprime", () => {
  it("les quatre gestes du dossier nomment leur auteur (n°158)", async () => {
    const key = `${TAG}|0`;
    await dateienRepository.fotoHinzufuegen(key, { fileId: "f7", name: "Absperrung", note: "Ostseite", von: "Dorian Hellmann" });
    await dateienRepository.fotoHinzufuegen(key, { fileId: "f7", name: "Absperrung montiert", note: "Ostseite", von: "Dorian Hellmann" });
    await dateienRepository.statusSetzen("foto:foto-f7", "bearbeitet", "Julia Frank");
    await dateienRepository.fotoLoeschen(key, "foto-f7", "Sarah Kim", "", "Veraltetes Foto");

    const log = await journal();
    const arten = derDatei(log, "foto-f7").map((e) => e.aktion);
    expect(arten, "depot, seconde version NOMMEE, retrait — chacun sa ligne")
      .toEqual(["foto_hinzugefuegt", "foto_aktualisiert", "foto_geloescht"]);
    const akteure = derDatei(log, "foto-f7").map((e) => e.akteur);
    expect(akteure).toEqual(["Dorian Hellmann", "Dorian Hellmann", "Sarah Kim"]);
    // le classement (le statut) porte le sien, sur sa propre reference
    //
    // 04.09.2026 — UNE LIGNE DE PLUS, ET C'EST LA REPARATION QUI L'AJOUTE.
    // `fotoLoeschen` appelle desormais `statusEntfernen` (audit SZENARIEN :
    // la porte etait ecrite et n'avait AUCUN appelant — le 🗑 du Postfach
    // laissait « bearbeitet · Julia Frank » sur une photo qui n'existe plus).
    // Le retrait du suivi est donc trace, ici, sur la meme reference que le
    // classement. Ce banc dit « les gestes du dossier NOMMENT leur auteur » :
    // le geste neuf le nomme aussi — c'est Sarah Kim, celle qui a supprime.
    // On etend la mesure, on ne desarme pas l'assertion.
    const st = derDatei(log, "foto:foto-f7");
    expect(st.map((e) => [e.aktion, e.akteur])).toEqual([
      ["datei_status_bearbeitet", "Julia Frank"],
      ["datei_status_entfernt", "Sarah Kim"],
    ]);
  });

  it("A13 · un ROLE n'est jamais deguise en personne (n°159) — il rejoint sa colonne", async () => {
    // L'ecran passe parfois le profil (« Einsatzleitung ») la ou une personne
    // est attendue. La trace du lieu ne doit pas laisser croire qu'un homme a
    // signe : le mot part en `rolle`, et `akteur` retombe sur « System ».
    await dateienRepository.statusSetzen("ln:42", "archiviert", "Einsatzleitung");
    const [e] = derDatei(await journal(), "ln:42");
    expect(e.akteur).toBe("System");
    expect(e.rolle).toBe("Einsatzleitung");
  });

  it("le re-classement GARDE l'histoire : le vorher/nachher dit ce qui a change", async () => {
    const key = `${TAG}|0`;
    await dateienRepository.fotoHinzufuegen(key, { fileId: "f8", name: "Bild", note: "roh", von: "A" });
    await dateienRepository.fotoHinzufuegen(key, { fileId: "f8", name: "Gleisbereich (vorher)", note: "Zustand bei Ankunft", von: "A" });
    const [dep, neu] = derDatei(await journal(), "foto-f8");
    expect(dep.vorher, "un depot ne remplace rien").toBe(null);
    expect(neu.vorher, "la seconde version dit ce qu'elle remplace").toBe("Bild · roh");
    expect(neu.nachher).toBe("Gleisbereich (vorher) · Zustand bei Ankunft");
    // Q20 : le rejeu STRICTEMENT identique ne decide rien — pas de ligne de plus.
    await dateienRepository.fotoHinzufuegen(key, { fileId: "f8", name: "Gleisbereich (vorher)", note: "Zustand bei Ankunft", von: "A" });
    expect(derDatei(await journal(), "foto-f8"), "le double-clic n'ecrit pas une histoire fausse").toHaveLength(2);
  });

  it("le statut repose a l'identique ne fabrique pas de trace (Q20)", async () => {
    await dateienRepository.statusSetzen("ln:9", "bearbeitet", "LN-Manager");
    await dateienRepository.statusSetzen("ln:9", "bearbeitet", "LN-Manager");
    expect(derDatei(await journal(), "ln:9")).toHaveLength(1);
  });

  it("un retrait SANS OBJET n'ecrit ni magasin ni journal (le refus est silencieux)", async () => {
    await sSet(DATEIEN_STATUS_KEY, {});
    await dateienRepository.fotoLoeschen(undefined, "foto-x", "Personne");
    await dateienRepository.fotoLoeschen(`${TAG}|9`, "foto-nie-da", "Personne");
    expect(await sGet(BAUSTELLENFOTOS_KEY, {}), "aucune clef fantome").toEqual({});
    expect(await journal(), "rien retire ⇒ rien a raconter").toHaveLength(0);
  });
});

// ------------------------------------------------------------
describe("A2 · le meme chiffre, du justificatif au dossier (frontiere R19/R3)", () => {
  it("le Tankbeleg approuve arrive dans le dossier avec SON montant, sans double saisie", async () => {
    // Wortlaut (31) VERBATIM : « le document doit DIRECTEMENT etre ZUGEORDNET
    // a la Baustelle correspondante, DANS LE BAUSTELLEN-POSTFACH. Sans geste
    // supplementaire de personne. » Cote R21 : la Zuordnung ecrite par le
    // Kraftstoff (R19) suffit — le Postfach ne re-saisit rien.
    const weeks = [mkWeek()];
    const kasten = postfachBaustellen(weeks)[0];
    const fuelreq = {
      anfragen: [{ id: "a1", name: "Milan Alder", zielAdresse: "Kaiserslautern Hbf" }],
      transaktionen: [{ id: "t1", anfrageId: "a1", liter: 48.2, betrag: 8140, km: 320 }],
      belege: [{ id: "b1", transaktionId: "t1", dateiId: "beleg-1", belegBetrag: 6240 }],
    };
    const zuordnung = { b1: { baustelleKey: kasten.key, note: "Tankstopp Hinfahrt", wer: "Kraftstoff", ts: "2027-02-15T09:12:00.000Z" } };
    const volet = postfachKraftstoff(fuelreq, kasten, zuordnung);
    expect(volet.belege).toHaveLength(1);
    expect(volet.belege[0].belegBetrag, "le centime traverse la frontiere sans se perdre").toBe(6240);
    expect(volet.belege[0].dateiId, "et il ramene SON binaire").toBe("beleg-1");
    expect(volet.belege[0].herkunft, "qui a rattache, et quand").toBeTruthy();
    // La frontiere se prouve des DEUX cotes : un Beleg rattache AILLEURS
    // n'entre pas dans ce dossier-ci.
    const ailleurs = postfachKraftstoff(fuelreq, kasten, { b1: { baustelleKey: `${TAG}|5` } });
    expect(ailleurs.belege, "le dossier voisin ne recoit rien").toHaveLength(0);
  });

  it("le volet LN du dossier suit le meme jour que le plan (frontiere R2, cote box)", async () => {
    const weeks = [mkWeek()];
    const ln = { [`${TAG}|0|0`]: { st: "akzeptiert", fileId: "ln-1", fname: "LN_15.02.pdf", wer: "LN-Manager", ts: "2027-02-16T07:00:00.000Z" } };
    const v = postfachLn(weeks[0], 0, ln);
    expect(v.tage).toHaveLength(1);
    expect(v.tage[0].lnDatei, "le LN accepte en R2 ramene son fichier ici").toBe("ln-1");
    expect(v.tage[0].lnHerkunft, "avec le nom et la date (Wortlaut 24.07)").toBeTruthy();
    expect(v.komplett).toBe(true);
  });
});
