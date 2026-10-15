// ============================================================
//  LAUF 4 · LOT D3 · LA DERNIÈRE LIGNE DE `D-JOURNAL-MUET` —
//  `dokumentTypenDublettenZusammenfuehren` N'EST PAS MUETTE : IL N'Y AVAIT
//  RIEN À DIRE.
//
//  D'OÙ ELLE VIENT. `BEFUNDE-M4-PART-D-APP.jsonl`, dernière ligne au nom de
//  D3 : `D-JOURNAL-MUET`, 1 geste. Le banc du Vollunternehmenstest a mesuré
//  le contrôle AUDIT en FAIL avec « aucune entrée au journal »
//  (`FAIL-BANC-K12-POUR-M4.json`, preuve `BEWEIS-BANC-2026-11-26.jsonl:514`).
//
//  VERDICT : **PAS UN DÉFAUT D'APP.** Les deux lignes de preuve :
//
//  ① L'INSTRUMENT LE DIT LUI-MÊME. Le champ `zweifel` de la fiche de cette
//     porte, dans `scripts/v10/lauf4/kontrollen.mjs`, porte déjà la cause :
//     « la ligne dokumenttypen_dubletten_zusammengefuehrt n'est écrite que
//     s'il existe des doublons (fusionen.length) ; dans VT2609 le catalogue
//     n'en a aucun, donc aucune ligne le 26.11 (IL FAUT DES DOUBLONS POSÉS
//     PAR L'ESSAI) ». La condition préalable du geste n'a pas été posée. Ce
//     banc relit ce champ : c'est le constat de l'auteur de l'instrument,
//     pas mon interprétation.
//
//  ② LA PORTE PARLE DÈS QU'ELLE A QUELQUE CHOSE À DIRE, et ce banc le joue :
//     deux types de document de même nom posés au catalogue, la porte
//     fusionne, et la ligne `dokumenttypen_dubletten_zusammengefuehrt` est
//     au Verlauf, avec le nom du type gardé et le compte des documents
//     rattachés.
//
//  ET CE QU'ELLE ÉCRIT SANS TRACER N'EST PAS UN ACTE. Sans doublon, la porte
//  touche quand même le magasin : elle pose sa marque de migration
//  (`dokumentTypenDublettenVersion`) pour ne pas recommencer à chaque
//  chargement. Rien des données de la maison ne change. La doctrine du
//  n°158 est écrite dans CE fichier, vingt portes plus bas
//  (`dokumentAblaufMelden`) : « une écriture muette, que le garde n°158
//  refuse à juste titre : IL N'Y A RIEN À RACONTER AU VERLAUF QUAND RIEN NE
//  CHANGE ». Ajouter ici une ligne de journal pour vider une file serait
//  écrire exactement ce que la maison refuse — et faire dire au Verlauf
//  qu'une fusion a eu lieu quand il n'y en a eu aucune.
//
//  CE QU'IL RESTE À FAIRE, ET CE N'EST PAS DANS L'APP : le geste du 26.11
//  doit poser ses doublons avant d'appeler. `kontrollen.mjs` est le fichier
//  du lot K4 ; ce lot mesure et nomme, il n'y écrit pas.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { setVerlaufAkteur, verlaufListe } = await import("../../lib/verlauf.js");
const { verwaltungRepository, VERWALTUNG_KEY } = await import("../../modules/verwaltung/repository.js");
const { FAKTEN } = await import("../../../scripts/v10/lauf4/kontrollen.mjs");

const AKTION = "dokumenttypen_dubletten_zusammengefuehrt";
const spur = async () => ((await verlaufListe("verwaltung")) || []).filter((e) => e.aktion === AKTION);

/** Le catalogue, posé à la main : deux types de MÊME nom, l'un portant un
 *  document rattaché. C'est la condition préalable que le geste ne pose pas. */
async function katalogMitDublette() {
  const alt = (await S.sGet(VERWALTUNG_KEY, null)) || {};
  await S.sSet(VERWALTUNG_KEY, { ...alt,
    dokumentTypen: [
      { id: "typ-a", name: "Führerschein", pflicht: true },
      { id: "typ-b", name: "Führerschein", pflicht: true },
    ],
    maDokumente: [{ id: "dok-1", typId: "typ-a", mitarbeiterId: "m10" }],
    dokumentTypenDublettenVersion: 0 });
}

beforeEach(async () => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  setVerlaufAkteur({ name: "Petra Sommer", rolle: "verwaltung" });
});

describe("la dernière ligne de `D-JOURNAL-MUET` : il n'y avait rien à dire", () => {
  it("LIGNE DE PREUVE ① : l'instrument nomme lui-même la condition qui manque", () => {
    const f = FAKTEN["verwaltungRepository.dokumentTypenDublettenZusammenfuehren"];
    expect(f.eingabe).toEqual({});
    expect(f.audit.aktion).toBe(AKTION);
    expect(f.zweifel).toContain("il faut des doublons posés par l'essai");
    expect(f.zweifel).toContain("dans VT2609 le catalogue n'en a aucun");
  });

  it("LIGNE DE PREUVE ② : sans doublon, rien n'est fusionné — et rien n'est dû", async () => {
    const r = await verwaltungRepository.dokumentTypenDublettenZusammenfuehren();
    expect(r).toEqual({ zusammengefuehrt: 0, fusionen: [] });
    expect(await spur()).toHaveLength(0);
  });

  it("LE TÉMOIN CONTRAIRE : avec un doublon, la porte PARLE", async () => {
    await katalogMitDublette();
    const r = await verwaltungRepository.dokumentTypenDublettenZusammenfuehren();
    expect(r.zusammengefuehrt).toBe(1);
    expect(r.fusionen[0]).toMatchObject({ name: "Führerschein", behalten: "typ-a",
      entfernt: ["typ-b"], pflicht: true });
    const lignes = await spur();
    expect(lignes).toHaveLength(1);
    expect(lignes[0].details.fusionen[0].name).toBe("Führerschein");
  });

  it("et la fusion se LIT au dossier : le type en double est parti, le document est rattaché", async () => {
    await katalogMitDublette();
    await verwaltungRepository.dokumentTypenDublettenZusammenfuehren();
    const S2 = (await S.sGet(VERWALTUNG_KEY, null)) || {};
    expect((S2.dokumentTypen || []).map((t) => t.id)).toEqual(["typ-a"]);
    expect((S2.dokumentTypenPapierkorb || []).map((t) => t.id)).toEqual(["typ-b"]);
    expect((S2.maDokumente || [])[0].typId).toBe("typ-a");
  });

  it("la marque de migration n'est PAS un acte : rejouée, la porte ne redit rien", async () => {
    await katalogMitDublette();
    await verwaltungRepository.dokumentTypenDublettenZusammenfuehren();
    const r2 = await verwaltungRepository.dokumentTypenDublettenZusammenfuehren();
    expect(r2).toEqual({ zusammengefuehrt: 0, fusionen: [] });
    // Une seule ligne au total : la marque empêche le second passage, et un
    // second passage n'aurait de toute façon rien à raconter (n°158).
    expect(await spur()).toHaveLength(1);
  });
});
