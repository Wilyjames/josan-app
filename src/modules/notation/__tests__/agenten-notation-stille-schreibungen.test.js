// ============================================================
//  NOTATION · LES DEUX ÉCRITURES QUI FAISAIENT BOUGER UNE NOTE SANS RIEN DIRE.
//
//  CE QUI L'A FAIT NAÎTRE. La liste BEKANNT de la garde n°158
//  (src/__tests__/n158-kein-akt-ohne-spur.test.js) tolérait encore QUATRE
//  méthodes muettes pour « notation ». Deux avaient déjà été réparées le
//  03.09 au matin (`bewertungZuruecknehmen`, `stellungnahmeLoeschen`) et leur
//  nom n'était plus qu'une dette périmée. Les deux autres écrivaient
//  vraiment sans un mot :
//
//   · `bewertungHinzufuegen` — LE geste qui fait bouger une note. Manuel (le
//     ★ de l'écran), objectif (`bewertungEinmalig`, appelé par durchfuehrung)
//     ou de ponctualité (`puenktlichkeitBuchen`, appelé par antraege au
//     check-in) : tout point posé sur un homme passe par là. Le journal
//     universel voyait le RETRAIT d'un malus (`bewertung_zurueckgenommen`,
//     tracé le matin même) sans avoir jamais vu son arrivée.
//
//   · `stellungnahmeSpeichern` — la NAISSANCE d'une mise en cause, et sa
//     modification. Nommer quelqu'un, c'est lui réclamer sa version des faits
//     dans une affaire qui pèse sur sa note ; le retirer fait tomber son malus
//     ET ses cloches (n°204). La clôture (`stellungnahmeStatus`) et la
//     suppression (`stellungnahmeLoeschen`) étaient tracées — l'ouverture,
//     celle qu'on relit en premier six mois plus tard, ne l'était pas.
//
//  03.09.2026 — LE PROPRIÉTAIRE TRANCHE : « corrige tout ».
//
//  Ce banc ne lit PAS le texte des sources : il joue le repository sur le
//  backend kv en mémoire, puis relit par `verlaufListe`, le lecteur RÉEL de
//  l'écran Verlauf.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { notationRepository } from "../repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
});

const eintraege = async (aktion) =>
  (await verlaufListe("notation")).filter((e) => e.aktion === aktion);

// ------------------------------------------------------------
//  bewertungHinzufuegen
// ------------------------------------------------------------
describe("NOTATION · bewertungHinzufuegen — un point posé se dit", () => {
  it("la pose d'un malus inscrit QUI, QUAND, et le total avant → après", async () => {
    const b = await notationRepository.bewertungHinzufuegen({
      mitarbeiterId: "m1", quelle: "manuell", delta: -10,
      notiz: "Warnweste vergessen", erstelltVon: "Anna",
    });

    const [e] = await eintraege("bewertung_hinzugefuegt");
    expect(e, "poser un point de note ne laisse aucune trace").toBeTruthy();
    // Cahier §1 : QUAND, QUI, ancien → nouveau.
    expect(e.domaene).toBe("notation");
    expect(e.ts).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(e.akteur).toBe("Anna");
    expect(e.rolle).toBe("Administrator");
    expect(e.ref, "la trace ne nomme pas l'événement posé").toBe(b.id);
    expect(e.vorher).toBe("0");
    expect(e.nachher).toBe("-10");
    expect(e.details).toMatchObject({ mitarbeiterId: "m1", quelle: "manuell",
      delta: -10, notiz: "Warnweste vergessen" });
  });

  it("le total avant → après suit le MITARBEITER, pas le magasin entier", async () => {
    await notationRepository.bewertungHinzufuegen({ mitarbeiterId: "m1", quelle: "manuell", delta: -5 });
    await notationRepository.bewertungHinzufuegen({ mitarbeiterId: "m2", quelle: "manuell", delta: -30 });
    await notationRepository.bewertungHinzufuegen({ mitarbeiterId: "m1", quelle: "manuell", delta: -3 });

    const alle = await eintraege("bewertung_hinzugefuegt"); // plus récent d'abord
    expect(alle).toHaveLength(3);
    // m1 : 0 → -5, puis -5 → -8. m2 n'entre pas dans son compte.
    expect(alle[0]).toMatchObject({ vorher: "-5", nachher: "-8" });
    expect(alle[0].details.mitarbeiterId).toBe("m1");
    expect(alle[1]).toMatchObject({ vorher: "0", nachher: "-30" });
  });

  it("les points POSÉS PAR LA MACHINE se tracent aussi — ponctualité et détection objective", async () => {
    // `puenktlichkeitBuchen` (antraege, au check-in) et `bewertungEinmalig`
    // (durchfuehrung) passent tous deux par bewertungHinzufuegen : la trace
    // vaut donc pour eux, sans la réécrire trois fois.
    // 05.09.2026 — DÉCISION n°20 DE LE PROPRIÉTAIRE (S65), ≠ recommandation : « la
    // ponctualité devient une PROPOSITION ». Le check-in ne pose donc plus le
    // point lui-même. La clause de ce banc — AUCUNE écriture muette — ne se
    // desserre pas d'un cran : le constat a sa trace (`notenvorschlag_erstellt`),
    // la décision a la sienne, et le point posé garde la sienne.
    const v = await notationRepository.puenktlichkeitBuchen({
      mitarbeiterId: "m1", minutenVerspaetung: 40, refId: "z1" });
    await notationRepository.bewertungEinmalig({
      mitarbeiterId: "m1", quelle: "dokument_spaet", delta: -2, refId: "d1" });

    const constat = await eintraege("notenvorschlag_erstellt");
    expect(constat, "le constat de la machine se dit, même sans toucher la note").toHaveLength(1);
    expect(constat[0].details).toMatchObject({ mitarbeiterId: "m1",
      quelle: "puenktlichkeit", refId: "z1" });
    expect(constat[0]).toMatchObject({ vorher: "0", nachher: "1" });
    // Rien dans la note tant que personne n'a tranché.
    expect((await eintraege("bewertung_hinzugefuegt")).map((e) => e.details.quelle))
      .toEqual(["dokument_spaet"]);

    await notationRepository.ereignisEntscheiden({ id: v.id, entscheidung: "angenommen",
      begruendung: "40 Min. ohne Meldung", wer: "le propriétaire" });
    const entschieden = await eintraege("notenvorschlag_entschieden");
    expect(entschieden).toHaveLength(1);
    expect(entschieden[0]).toMatchObject({ vorher: "vorgeschlagen", nachher: "angenommen" });

    const alle = await eintraege("bewertung_hinzugefuegt");
    expect(alle.map((e) => e.details.quelle)).toEqual(["puenktlichkeit", "dokument_spaet"]);
    expect(alle[0].details.refTabelle).toBe("checkins");
    expect(alle[0].details.refId).toBe("z1");
  });

  it("un doublon REFUSÉ par `bewertungEinmalig` n'écrit rien — ni note, ni journal", async () => {
    await notationRepository.bewertungEinmalig({
      mitarbeiterId: "m1", quelle: "tankbeleg_fehlt", delta: -4, refId: "t1" });
    await notationRepository.bewertungEinmalig({
      mitarbeiterId: "m1", quelle: "tankbeleg_fehlt", delta: -4, refId: "t1" });
    expect((await eintraege("bewertung_hinzugefuegt")).length,
      "le second scan re-journalise un point qu'il n'a pas posé").toBe(1);
  });

  it("un Mitarbeiter MANQUANT ne passe pas — ni au magasin, ni au Verlauf", async () => {
    await expect(notationRepository.bewertungHinzufuegen({ delta: -1 })).rejects.toThrow(/Mitarbeiter/);
    expect((await eintraege("bewertung_hinzugefuegt")).length).toBe(0);
  });
});

// ------------------------------------------------------------
//  stellungnahmeSpeichern
// ------------------------------------------------------------
describe("NOTATION · stellungnahmeSpeichern — nommer des hommes se dit", () => {
  it("OUVRIR une mise en cause inscrit le dossier, son statut et le nombre de nommés", async () => {
    const s = await notationRepository.stellungnahmeSpeichern({
      baustelle: "A7", betreff: "Beschaedigte Absperrung",
      verursacher: ["m1", "m2"], erstelltVon: "Anna",
    });

    const [e] = await eintraege("stellungnahme_erstellt");
    expect(e, "ouvrir une Stellungnahme ne laisse aucune trace").toBeTruthy();
    expect(e.domaene).toBe("notation");
    expect(e.ts).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(e.akteur).toBe("Anna");
    expect(e.ref).toBe(s.id);
    expect(e.vorher, "une affaire qui naît n'a pas d'état d'avant").toBe(null);
    expect(e.nachher).toBe("offen");
    expect(e.details).toMatchObject({ betreff: "Beschaedigte Absperrung",
      baustelle: "A7", verursacher: 2, neuGenannt: 2, nichtMehrGenannt: 0, malusEntfernt: 0 });
  });

  it("MODIFIER dit qui ENTRE et qui SORT de la liste — et combien de malus tombent", async () => {
    const s = await notationRepository.stellungnahmeSpeichern({
      baustelle: "B", betreff: "X", verursacher: ["m1", "m2"] });
    await notationRepository.schuldEntscheiden({ id: s.id, mitarbeiterId: "m2",
      entscheidung: "verschuldet", begruendung: "Verstoss eingeraeumt", entschiedenVon: "le propriétaire" });
    // m2 sort (son malus tombe avec lui), m3 entre.
    await notationRepository.stellungnahmeSpeichern({ id: s.id, baustelle: "B", betreff: "X",
      verursacher: ["m1", "m3"] });

    const [e] = await eintraege("stellungnahme_geaendert");
    expect(e, "modifier la liste des mis en cause est muet").toBeTruthy();
    expect(e.ref).toBe(s.id);
    expect(e.vorher).toBe("offen");
    expect(e.nachher).toBe("offen");
    expect(e.details).toMatchObject({ verursacher: 2, neuGenannt: 1, nichtMehrGenannt: 1,
      malusEntfernt: 1 });
    // La création et la modification ne portent pas le même verbe : sinon le
    // journal ne saurait plus dire quand l'affaire a commencé.
    expect((await eintraege("stellungnahme_erstellt")).length).toBe(1);
  });

  it("la trace nomme le DOSSIER, jamais le chiffre de la note (Wortlaut 32)", async () => {
    const s = await notationRepository.stellungnahmeSpeichern({
      baustelle: "B", betreff: "X", verursacher: ["m1"] });
    await notationRepository.schuldEntscheiden({ id: s.id, mitarbeiterId: "m1",
      entscheidung: "verschuldet", begruendung: "Verstoss eingeraeumt", entschiedenVon: "le propriétaire" });
    await notationRepository.stellungnahmeSpeichern({ id: s.id, baustelle: "B", betreff: "X",
      verursacher: [] });

    for (const aktion of ["stellungnahme_erstellt", "stellungnahme_geaendert"]) {
      const [e] = await eintraege(aktion);
      const texte = JSON.stringify(e.details).toLowerCase();
      for (const verboten of ["delta", "punkte", "gesamt", "note"])
        expect(texte, `${aktion} divulgue « ${verboten} »`).not.toContain(verboten);
    }
    // `malusEntfernt` compte les malus tombés — un NOMBRE d'événements, pas
    // leur valeur : le lecteur sait que la note a bougé, pas de combien.
    const [e] = await eintraege("stellungnahme_geaendert");
    expect(e.details.malusEntfernt).toBe(1);
  });

  it("`erstelltVon` répond de la CRÉATION ; la modification revient à l'acteur de session", async () => {
    // 03.09.2026 — lecture prudente (n°159) : à la modification, `erstelltVon`
    // nomme encore le créateur d'origine, pas celui qui édite. On le tait
    // plutôt que d'attribuer le geste à quelqu'un qui ne l'a pas fait.
    const s = await notationRepository.stellungnahmeSpeichern({
      baustelle: "B", betreff: "X", verursacher: ["m1"], erstelltVon: "Anna" });
    setVerlaufAkteur({ name: "Bernd", rolle: "Einsatzleitung" });
    await notationRepository.stellungnahmeSpeichern({ id: s.id, baustelle: "B", betreff: "Y",
      verursacher: ["m1"], erstelltVon: "Anna" });

    expect((await eintraege("stellungnahme_erstellt"))[0].akteur).toBe("Anna");
    const [mod] = await eintraege("stellungnahme_geaendert");
    expect(mod.akteur).toBe("Bernd");
    expect(mod.rolle).toBe("Einsatzleitung");
    expect(mod.details.betreff).toBe("Y");
  });

  it("une Stellungnahme REFUSÉE à la validation n'écrit rien — ni au magasin, ni au Verlauf", async () => {
    await expect(notationRepository.stellungnahmeSpeichern({ baustelle: "B" })).rejects.toThrow();
    expect((await eintraege("stellungnahme_erstellt")).length).toBe(0);
    expect((await verlaufListe("notation")).length).toBe(0);
  });
});
