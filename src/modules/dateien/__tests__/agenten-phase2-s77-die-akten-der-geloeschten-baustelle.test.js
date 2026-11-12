// ============================================================
//  05.09.2026 · S77 — « Wenn eine Baustelle verschwindet ».
//  LA MOITIÉ DOCUMENTS DE LA CASCADE : LES PIÈCES CLASSÉES NE DISPARAISSENT
//  PAS AVEC LE CHANTIER.
//
//  CE QUE LE SCÉNARIO EXIGE (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md, S77,
//  tableau d'impact, verbatim) :
//
//    | Dateien/Postfach | le Postfach P-4102 se ferme, pièces marquées |
//      BaustellenPostfach | `Baustelle entfallen`, 8 pièces lisibles,
//      NON DÉTRUITES |
//    | Datencenter | pièces `neu`/`bearbeitet` → `archiviert`, origine
//      conservée | DatencenterView | 8 entrées, statut `archiviert`,
//      ORIGINAUX INTACTS |
//
//  et il range, tout aussi verbatim, parmi ses SIGNATURES D'ÉCHEC : « les
//  pièces classées disparaissent avec le chantier ». La décision de le propriétaire
//  du 05.09 (16 h) la tranche en un mot : « S77 — les pièces d'un chantier
//  supprimé passent `archiviert` au Datencenter ».
//
//  LES HUIT PIÈCES sont celles du récit, à la ligne près : P-4102 « Offenbach
//  Süd » porte 4 photos de terrain, 1 LN accepté, 1 Rechnung attribuée
//  (RE-2026-0938, 9 654,30 €) et 2 Tankbelege.
//
//  CE QUE LA CASCADE FAISAIT : elle vidait `state:ln`,
//  `state:rechnungzuordnung` et `state:baustellenfotos` pour le Kasten
//  supprimé, mettait leurs binaires à null et retirait leurs lignes d'index.
//  La preuve sur laquelle se règle un litige de Nachtrag partait avec le
//  Kasten, et plus aucun écran ne pouvait la rouvrir.
//
//  LA DOCTRINE EST CELLE DE LA MOITIÉ MATÉRIEL, écrite le même jour dans le
//  même fichier (`baustelleCascade.js`, banc frère
//  `agenten-phase2-kaskade-s77-was-draussen-ist-kommt-nicht-zurueck`) : ce qui
//  n'appartient pas au chantier ne part pas avec lui. Un document appartient à
//  la MAISON — il prouve, il se relit, il s'oppose. On le MARQUE.
//
//  DEUX FORMES DE PIÈCE, et ce banc les mesure séparément :
//   · celle dont la SOURCE part (photo, LN, Zuordnung de Rechnung) — l'archive
//     la porte, et c'est elle qui la rend au centre, sous « entfallen:<id> » ;
//   · le TANKBELEG, dont la source (`state:fuelreq`) SURVIT à la cascade — le
//     centre continue de l'agréger sous son id d'origine ; seul son statut
//     bouge. Le reprendre dans l'archive le compterait deux fois : neuf pièces
//     pour huit.
//
//  PORTES RÉELLES, NON MOQUÉES : `baustellenLoeschplan` +
//  `baustelleSidecarsLoeschen` (lib/baustelleCascade.js),
//  `dateienRepository.archivList` (la porte du domaine qui archive, décision
//  18 du 05.09 : « seul Dateien & Postfach archive »), et la lecture réelle du
//  centre (`sammleDokumente` + `wendeOverlayAn`), sur le magasin en mémoire.
// ============================================================
import { beforeEach, describe, expect, it } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { saveFile } from "../../../lib/files.js";
import { FILEINDEX_KEY, verwaisteDateien } from "../../../lib/fileindex.js";
import { EVENTLOG_KEY } from "../../../lib/verlauf.js";
import { emptyBlock } from "../../../lib/woche.js";
import { baustellenLoeschplan, baustelleSidecarsLoeschen } from "../../../lib/baustelleCascade.js";
import { sammleDokumente, wendeOverlayAn } from "../../datencenter/logic.js";
import { datencenterRepository } from "../../datencenter/repository.js";
import { dateienRepository, DATEIEN_ARCHIV_KEY, DATEIEN_STATUS_KEY } from "../repository.js";

const TAG = "07.09-13.09.26";
const ZIEL = "P-4102";            // Offenbach Süd, annulé par le client
const NACHBAR = "P-4101";
const KEY = `${TAG}|1`;           // le Kasten du chantier annulé
const NACHBAR_KEY = `${TAG}|0`;
const GRUND = "Baustelle vom Kunden storniert";

const blob = (n) => ({ name: n + ".jpg", type: "image/jpeg", data: "data:image/jpeg;base64," + n });

function mkWeek() {
  const mk = (titel) => {
    const b = emptyBlock();
    b.titles[0] = titel;
    b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "InfraGo", anr: "A-1", status: "Erfolgreich" };
    return b;
  };
  return { tag: TAG, monday: "2026-09-07", blocks: [mk(NACHBAR), mk(ZIEL)] };
}

// Les 8 fichiers du chantier + 1 chez le voisin (le témoin qui ne doit rien
// perdre et ne rien gagner).
const FOTOS = ["f-1", "f-2", "f-3", "f-4"];
const LN_DATEI = "f-ln";
const RE_DATEI = "f-re";
const TB_DATEIEN = ["f-tb1", "f-tb2"];
const ALLE_DATEIEN = [...FOTOS, LN_DATEI, RE_DATEI, ...TB_DATEIEN];

async function sol() {
  for (const id of [...ALLE_DATEIEN, "f-nachbar"]) await saveFile(id, blob(id));
  await sSet("state:baustellenfotos", {
    [NACHBAR_KEY]: [{ id: "foto-n", fileId: "f-nachbar", name: "P-4101 Gleis", von: "Kadir Yıldız",
      ts: "2026-09-10T08:00:00.000Z" }],
    [KEY]: FOTOS.map((fid, i) => ({ id: "foto-" + (i + 1), fileId: fid,
      name: `Offenbach Süd ${i + 1}`, von: "Kadir Yıldız", ts: "2026-09-11T09:0" + i + ":00.000Z" })),
  });
  await sSet("state:ln", {
    [`${KEY}|2`]: { fileId: LN_DATEI, fname: "LN_P-4102_2026-09-09.jpg", st: "akzeptiert",
      ts: "2026-09-09T17:00:00.000Z", wer: "Ralf Kaiser" },
  });
  await sSet("state:rechnungzuordnung", {
    [KEY]: { nr: "RE-2026-0938", dateiId: RE_DATEI, fname: "RE-2026-0938.pdf", betrag: 9654.3,
      ts: "2026-09-10T11:00:00.000Z", von: "Meike Sander" },
  });
  await sSet("state:fuelreq", {
    anfragen: [], transaktionen: [], bewegungen: [], konten: {}, chats: [],
    belege: TB_DATEIEN.map((fid, i) => ({ id: "tb-" + (i + 1), transaktionId: "tx-" + (i + 1),
      dateiId: fid, dateien: [fid], belegBetrag: 62.4 + i, status: "eingereicht",
      createdAt: "2026-09-11T12:0" + i + ":00.000Z", erfasstVon: "Kadir Yıldız",
      baustellen: [{ schichtId: `${TAG}_1_0`, baustelle: ZIEL }] })),
  });
  await sSet("state:tankbelegzuordnung", Object.fromEntries(TB_DATEIEN.map((_, i) => [
    "tb-" + (i + 1), { ziele: [{ baustelleKey: KEY, baustelle: ZIEL }], note: "Offenbach",
      modus: "manuell", ts: "2026-09-11T12:30:00.000Z" }])));
}

const plan = () => baustellenLoeschplan([mkWeek()], { weekTag: TAG, bi: 1, baustelle: ZIEL });

/** Ce que le centre MONTRE réellement, sources vraies + overlay de suivi. */
async function zentrum(restWeeks) {
  const roh = sammleDokumente({
    weeks: restWeeks,
    lnState: await sGet("state:ln", {}),
    fuelreq: await sGet("state:fuelreq", null),
    rechnungZuordnung: await sGet("state:rechnungzuordnung", {}),
    fotos: await sGet("state:baustellenfotos", {}),
    archivierte: Object.values(await dateienRepository.archivList()),
  });
  return wendeOverlayAn(roh, {}, { statusOverlay: await dateienRepository.statusList() });
}

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

describe("S77 · les pièces d'un chantier supprimé passent archiviert, elles ne sont pas détruites", () => {
  it("① HUIT pièces au Datencenter, toutes `archiviert` — le chiffre du tableau d'impact", async () => {
    await sol();
    const p = plan();
    await baustelleSidecarsLoeschen(p, { wer: "Nina Brandt", grund: GRUND });

    const gezeigt = await zentrum(p.weeks);
    const archiviert = gezeigt.filter((d) => d.bearbStatus === "archiviert");
    expect(archiviert, "8 entrées, statut `archiviert`").toHaveLength(8);
    // 4 photos + 1 LN + 1 Rechnung + 2 Tankbelege, exactement le récit.
    const jeKategorie = {};
    for (const d of archiviert) jeKategorie[d.kategorie] = (jeKategorie[d.kategorie] || 0) + 1;
    expect(jeKategorie).toEqual({ foto: 4, ln: 1, rechnung: 1, tankbeleg: 2 });
    // Aucune pièce comptée deux fois : le Tankbeleg vit chez sa source ET dans
    // l'archive — il ne doit paraître qu'UNE fois au centre.
    expect(new Set(archiviert.map((d) => d.id)).size).toBe(8);
    expect(new Set(archiviert.map((d) => d.dateiId)).size, "huit fichiers distincts").toBe(8);
  });

  it("② AUCUNE SUPPRESSION : les huit originaux et leurs lignes d'index sont intacts", async () => {
    await sol();
    const audit = await baustelleSidecarsLoeschen(plan(), { wer: "Nina Brandt", grund: GRUND });

    for (const id of ALLE_DATEIEN)
      expect((await sGet("file:" + id, null)) && (await sGet("file:" + id, null)).data,
        `l'original ${id} est intact`).toBeTruthy();
    const idx = await sGet(FILEINDEX_KEY, []);
    expect(idx.slice().sort(), "aucune ligne d'index retirée")
      .toEqual([...ALLE_DATEIEN, "f-nachbar"].sort());
    // Les compteurs de l'acte disent les DEUX nombres — ce qui est parti et ce
    // qui est resté. « 0 Datei » ne doit jamais se lire « rien n'existait ».
    expect(audit.dateien, "zéro binaire détruit").toBe(0);
    expect(audit.indexzeilen, "zéro ligne retirée").toBe(0);
    expect(audit.archiviert, "huit pièces archivées").toBe(8);
    // Et l'invariant du lieu tient : l'archive est le lecteur qui réclame les
    // fichiers que le Postfach supprimé ne porte plus.
    const archiv = await sGet(DATEIEN_ARCHIV_KEY, {});
    const gelesen = [...Object.values(await sGet("state:baustellenfotos", {})).flat().map((f) => f.fileId),
      ...Object.values(archiv).map((x) => x.dateiId)];
    expect(verwaisteDateien(idx, gelesen).verwaist, "aucun orphelin derrière la cascade").toEqual([]);
  });

  it("③ ORIGINE LISIBLE : chaque pièce dit de quel chantier disparu elle vient", async () => {
    await sol();
    await baustelleSidecarsLoeschen(plan(), { wer: "Nina Brandt", grund: GRUND });

    const archiv = await dateienRepository.archivList();
    expect(Object.keys(archiv), "les huit pièces sont au magasin d'archive").toHaveLength(8);
    for (const x of Object.values(archiv)) {
      expect(x.entfalleneBaustelle, "le chantier disparu est nommé").toBe(ZIEL);
      expect(x.entfallenGrund, "et le motif de sa disparition aussi").toBe(GRUND);
      expect(x.archiviertVon).toBe("Nina Brandt");
      expect(String(x.entfallenAm).slice(0, 4), "la date du fait").toMatch(/^\d{4}$/);
      expect(x.herkunft, "la porte d'où la pièce venait").toBeTruthy();
      expect(x.dateiId, "et son fichier").toBeTruthy();
    }
    // La forme des DEUX familles : celle que l'archive rend au centre, et
    // celle dont la source a survécu.
    expect(archiv[`ln:${KEY}|2`].dokId).toBe(`entfallen:ln:${KEY}|2`);
    expect(archiv[`ln:${KEY}|2`].herkunft).toEqual({ view: "ln", key: `${KEY}|2` });
    expect(archiv["foto:foto-1"].dokId).toBe("entfallen:foto:foto-1");
    expect(archiv["foto:foto-1"].herkunft).toEqual({ view: "postfach", key: KEY });
    expect(archiv[`re:${KEY}`].name).toBe("RE-2026-0938.pdf");
    expect(archiv["tb:tb-1"].quelleBleibt, "sa source vit encore : le centre l'agrège").toBe(true);
    expect(archiv["tb:tb-1"].dokId, "…donc elle garde son id d'origine").toBe("tb:tb-1");
  });

  it("④ le Kasten, lui, est bien parti — l'archive ne ressuscite rien", async () => {
    await sol();
    const p = plan();
    await baustelleSidecarsLoeschen(p, { wer: "Nina Brandt", grund: GRUND });

    expect((await sGet("state:baustellenfotos", {}))[KEY], "le Postfach est fermé").toBeUndefined();
    expect(await sGet("state:ln", {}), "le LN n'est plus coché sur un Kasten").toEqual({});
    expect(await sGet("state:rechnungzuordnung", {}), "la Zuordnung est défaite").toEqual({});
    expect(await sGet("state:tankbelegzuordnung", {})).toEqual({});
    expect(p.weeks[0].blocks.map((b) => b.titles[0]), "0 Kasten P-4102").toEqual([NACHBAR]);
    // L'ancienne adresse de suivi part avec la pièce : sans cela, après la
    // réindexation, « bearbeitet · Julia Frank » se collerait au LN VIVANT du
    // chantier qui hérite de la place.
    const overlay = await sGet(DATEIEN_STATUS_KEY, {});
    expect(overlay["foto:foto-1"]).toBeUndefined();
    expect(overlay["entfallen:foto:foto-1"].status).toBe("archiviert");
    expect(overlay["entfallen:foto:foto-1"].bearbeiter).toBe("Nina Brandt");
  });

  it("⑤ le voisin ne bouge pas — ni archive, ni statut, ni fichier", async () => {
    await sol();
    const p = plan();
    await baustelleSidecarsLoeschen(p, { wer: "Nina Brandt", grund: GRUND });

    const fotos = await sGet("state:baustellenfotos", {});
    expect(fotos[NACHBAR_KEY].map((f) => f.fileId), "son dossier est intact").toEqual(["f-nachbar"]);
    const archiv = await dateienRepository.archivList();
    expect(archiv["foto:foto-n"], "sa pièce n'est pas archivée").toBeUndefined();
    const gezeigt = await zentrum(p.weeks);
    const seine = gezeigt.find((d) => d.dateiId === "f-nachbar");
    expect(seine.bearbStatus, "elle reste du travail à faire").toBe("neu");
  });

  it("⑥ une SECONDE cascade ne repousse pas le jour du fait, et n'invente pas de pièce", async () => {
    await sol();
    await baustelleSidecarsLoeschen(plan(), { wer: "Nina Brandt", grund: GRUND });
    const erst = await dateienRepository.archivList();
    const amErsten = erst["foto:foto-1"].entfallenAm;

    // Le rejeu part du plan d'ORIGINE (double clic, reprise après coupure) :
    // les magasins sont déjà vides, l'archive ne doit ni grossir ni glisser.
    await baustelleSidecarsLoeschen(plan(), { wer: "Nina Brandt", grund: "zweiter Anlauf" });
    const zweit = await dateienRepository.archivList();
    expect(Object.keys(zweit), "toujours huit pièces").toHaveLength(8);
    expect(zweit["foto:foto-1"].entfallenAm, "la première marque est la bonne").toBe(amErsten);
    expect(zweit["foto:foto-1"].entfallenGrund, "et son motif aussi").toBe(GRUND);
    for (const id of ALLE_DATEIEN)
      expect((await sGet("file:" + id, null)).data, `${id} survit au rejeu`).toBeTruthy();
  });

  it("⑦ l'acte se TRACE : le journal nomme les pièces, l'auteur et le chantier", async () => {
    await sol();
    await baustelleSidecarsLoeschen(plan(), { wer: "Nina Brandt", grund: GRUND });

    const log = await sGet(EVENTLOG_KEY, []);
    const spur = log.find((e) => e && e.aktion === "dokument_archiviert");
    expect(spur, "archiver est une décision, elle a un témoin").toBeTruthy();
    expect(spur.akteur).toBe("Nina Brandt");
    expect(spur.grund).toBe(GRUND);
    expect(spur.details.anzahl).toBe(8);
    expect(spur.details.baustelle).toBe(ZIEL);
    expect(spur.details.dokumente, "chaque pièce est nommée (n°129)").toHaveLength(8);
    const kaskade = log.find((e) => e && e.aktion === "baustelle_geloescht");
    expect(kaskade.details.archiviert, "et la suppression dit ce qu'elle a gardé").toBe(8);
    expect(kaskade.details.dateien, "…comme ce qu'elle n'a PAS détruit").toBe(0);
  });

  it("⑧ OÙ S'ARRÊTE LA RÈGLE : « toute l'Einsatzplanung » promet la suppression, et la tient", async () => {
    // S77 nomme UN chantier qui disparaît. « Gesamte Einsatzplanung entfernen »
    // (App.jsx, `clearWeeks`) est un autre geste : une remise à zéro de
    // l'import, dont la boîte promet en toutes lettres que les Dateien partent
    // et qui exige le mot écrit. On ne retourne pas cette promesse dans le dos
    // de celui qui l'a lue — la question part à le propriétaire.
    await sol();
    const p = baustellenLoeschplan([mkWeek()], { alles: true });
    const audit = await baustelleSidecarsLoeschen(p, { wer: "Administration", grund: "Gesamte Einsatzplanung entfernt" });
    expect(await dateienRepository.archivList(), "aucune archive : le geste n'est pas celui de S77").toEqual({});
    expect(audit.archiviert).toBe(0);
    expect(audit.dateien, "les binaires partent, comme la boîte l'annonce").toBeGreaterThan(0);
    expect(await sGet("file:" + FOTOS[0], null)).toBe(null);
  });

  it("⑨ le centre lit l'archive par sa vraie porte (`quellen`), pas par une lecture de banc", async () => {
    await sol();
    await baustelleSidecarsLoeschen(plan(), { wer: "Nina Brandt", grund: GRUND });
    const q = await datencenterRepository.quellen();
    expect(Array.isArray(q.archivierte), "la source est déroulée en liste").toBe(true);
    // Les six que l'archive REND au centre (les deux Tankbelege viennent de
    // `state:fuelreq`, qui vit toujours).
    expect(q.archivierte.filter((x) => !x.quelleBleibt)).toHaveLength(6);
    expect(q.archivierte).toHaveLength(8);
  });
});
