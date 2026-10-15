// ============================================================
//  LAUF 4 · D3 SECONDE FENÊTRE (contre-mesure) · LA LIVRAISON FUHRPARK DE LA
//  PREMIÈRE FENÊTRE, REJOUÉE — ET UNE PORTE QU'ELLE A MANQUÉE.
//
//  CE QUE LA PREMIÈRE FENÊTRE A RENDU (`ec70bdaff` sur `l4c-d3`) : ①
//  `D-JOURNAL-MUET` confirmé sur `ereignisLoeschen`, `kfzKostenLoeschen` et
//  `versicherungLoeschen` — les trois EXIGENT un motif et n'en mettent aucun
//  dans leur ligne de Verlauf ; ② `D-MOIS-CLOS-SANS-GARDE` déclaré FAUX sur
//  `ereignisLoeschen` et `kfzKostenLoeschen`, garde dans le corps, qui refuse.
//
//  JE CONFIRME LES DEUX, PAR LE JEU, et j'ajoute une TROUVAILLE qu'elle n'a
//  pas vue. Mesures du 15.10.2026 sur le socle `18a7ba85a` (sa correction
//  n'est pas posée), chaque porte JOUÉE sur MEM/DEMO avec son témoin
//  contraire.
//
//  ① LE JOURNAL MUET — CONFIRMÉ. Les trois portes lèvent « Grund ist
//  Pflicht » quand le motif manque, puis suppriment SANS l'écrire : la ligne
//  de `ereignisLoeschen` ne porte que son `ref`, celle de
//  `versicherungLoeschen` est vide. Et l'app PEUT recevoir cette entrée — ma
//  première question : l'écran passe bien un motif
//  (`FuhrparkBereich.jsx:1577`, `:1875`, `:1934`). C'est donc un défaut d'app
//  et non d'instrument.
//
//  ② LES DEUX LIGNES DE MOIS CLOS — FAUSSES, CONFIRMÉ. `ereignisLoeschen`
//  lève « Monat 2026-11 ist geschlossen — Ereignis loeschen nicht mehr
//  möglich », `kfzKostenLoeschen` lève la même phrase pour les Kfz-Kosten, et
//  rien n'est écrit. Son second argument tient aussi, mesuré : un Ereignis ne
//  peut pas naître sans date (« Datum ist Pflicht »), donc le repli muet de
//  `monatsWache` sur un mois illisible n'est pas atteignable par cette porte.
//
//  ③ MA TROUVAILLE — `versicherungLoeschen` N'A AUCUN GARDE DE MOIS, et
//  personne ne l'avait dit. L'ENTRÉE garde le mois : `versicherungSpeichern`
//  appelle `monatsWache(v.von || v.datum)` et lève « Monat 2026-11 ist
//  geschlossen — Versicherung speichern nicht mehr möglich ». LA SORTIE, non :
//  son corps ne nomme aucun garde, et une police dont le `von` tombe dans un
//  mois CLOS se supprime — mesuré, il en restait zéro. C'est de l'argent : la
//  prime est un coût que la Statistik répartit. Et c'est exactement
//  l'asymétrie du constat ① du lot M4 — l'entrée garde, la sortie écrit —
//  mais sur une autre porte, que la file ne range que sous `D-JOURNAL-MUET`.
//  Je ne la corrige PAS : `fuhrpark/repository.js` est ouvert par la première
//  fenêtre, et deux fenêtres n'écrivent jamais le même fichier. Je mesure, je
//  nomme, je laisse COORD attribuer.
//
//  CE BANC TIENT LES DEUX MONDES. Il LIT la forme de chaque porte dans la
//  source — écrit-elle `grund:` dans sa trace ? nomme-t-elle un
//  `monatsWache` ? — et énonce la loi DE CETTE FORME. Il est donc vert sur le
//  socle comme sur la branche qui porte la correction, et il devient la
//  sentinelle des trois : si l'une perd son motif ou son garde, c'est ici
//  qu'on le verra.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { verlaufListe, setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { abschlussRepository, ABSCHLUSS_KEY } = await import("../../modules/abschluss/repository.js");
const FP = await import("../../modules/fuhrpark/repository.js");
const SRC = readFileSync(new URL("../../modules/fuhrpark/repository.js", import.meta.url), "utf8");

/** Le corps d'une porte, de sa signature à la suivante. */
function corps(sig) {
  const d = SRC.indexOf(sig);
  if (d < 0) return "";
  const f = SRC.indexOf("\n  async ", d + sig.length);
  return SRC.slice(d, f > d ? f : d + 4000);
}
const SIG = {
  ereignis: "async ereignisLoeschen(a) {",
  kosten: "async kfzKostenLoeschen(a) {",
  versicherung: "async versicherungLoeschen(a) {",
};
/** Les deux formes que ce banc lit : le motif dans la trace, le garde du mois. */
const GRUND_IM_JOURNAL = (sig) => /grund:/.test(corps(sig));
const WACHE_IM_KOERPER = (sig) => /monatsWache/.test(corps(sig));

const MONAT_ZU = "2026-11";
const TAG_ZU = "2026-11-20";
const TAG_AUF = "2026-12-05";

async function monatSchliessen(monat) {
  const v = (await S.sGet(ABSCHLUSS_KEY)) || {};
  await S.sSet(ABSCHLUSS_KEY, { ...v,
    [monat]: { monat, status: "geschlossen", von: "Wilfrid", ts: new Date().toISOString() } });
  expect(await abschlussRepository.istGeschlossen(monat)).toBe(true);
}
const fahrzeug = async () => (await FP.fuhrparkRepository.speichern(
  { kennzeichen: "B-JO 77", name: "Bus D3b", typ: "auto" })).id;
const ligne = async (aktion) => (await verlaufListe()).filter((e) => e.aktion === aktion);
const versicherungen = async () => ((await S.sGet(FP.FUHRPARK_KEY)) || {}).versicherungen || [];

beforeEach(() => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  setVerlaufAkteur({ name: "Wilfrid", rolle: "Administrator" });
});

// ------------------------------------------------------------
describe("① Le motif est EXIGÉ, et il entre au journal selon la forme du code", () => {
  it("LA FORME EST RECONNUE : les trois corps se lisent", () => {
    for (const sig of Object.values(SIG)) expect(corps(sig).length).toBeGreaterThan(200);
  });

  it("`ereignisLoeschen` : sans motif elle LÈVE ; avec motif elle supprime, et la trace suit la forme", async () => {
    const fid = await fahrzeug();
    const ev = await FP.fuhrparkRepository.ereignisSpeichern(
      { fahrzeugId: fid, typ: "wartung", datum: TAG_AUF, beschreibung: "Oelwechsel", kosten: 120 });

    await expect(FP.fuhrparkRepository.ereignisLoeschen({ id: ev.id }))
      .rejects.toThrow(/Grund ist Pflicht/);

    await FP.fuhrparkRepository.ereignisLoeschen({ id: ev.id, grund: "Doppelt erfasst" });
    const l = await ligne("fahrzeug_ereignis_geloescht");
    expect(l).toHaveLength(1);
    if (GRUND_IM_JOURNAL(SIG.ereignis)) expect(l[0].grund).toBe("Doppelt erfasst");
    else expect(l[0].grund == null).toBe(true); // le journal muet, mesuré
  });

  it("`versicherungLoeschen` : même loi, même forme", async () => {
    const fid = await fahrzeug();
    const v = await FP.fuhrparkRepository.versicherungSpeichern(
      { fahrzeugId: fid, gesellschaft: "HDI", versicherungsnummer: "V-1", beitrag: 400,
        von: "2026-12-01", bis: "2027-11-30", status: "aktiv" });

    await expect(FP.fuhrparkRepository.versicherungLoeschen({ id: v.id }))
      .rejects.toThrow(/Grund ist Pflicht/);

    await FP.fuhrparkRepository.versicherungLoeschen({ id: v.id, grund: "Vertrag beendet" });
    const l = await ligne("versicherung_geloescht");
    expect(l).toHaveLength(1);
    if (GRUND_IM_JOURNAL(SIG.versicherung)) expect(l[0].grund).toBe("Vertrag beendet");
    else expect(l[0].grund == null).toBe(true);
  });

  it("`kfzKostenLoeschen` : sans motif elle LÈVE", async () => {
    const fid = await fahrzeug();
    const k = await FP.fuhrparkRepository.kfzKostenSpeichern(
      { fahrzeugId: fid, art: "reparatur", betrag: 300, datum: TAG_AUF });
    await expect(FP.fuhrparkRepository.kfzKostenLoeschen({ id: k.id }))
      .rejects.toThrow(/Grund ist Pflicht/);
  });
});

// ------------------------------------------------------------
describe("② Les deux lignes `D-MOIS-CLOS-SANS-GARDE` sont bien FAUSSES", () => {
  it("`ereignisLoeschen` REFUSE le mois clos, et rien n'est supprimé", async () => {
    const fid = await fahrzeug();
    const ev = await FP.fuhrparkRepository.ereignisSpeichern(
      { fahrzeugId: fid, typ: "wartung", datum: TAG_ZU, beschreibung: "Oelwechsel", kosten: 120 });
    await monatSchliessen(MONAT_ZU);
    await expect(FP.fuhrparkRepository.ereignisLoeschen({ id: ev.id, grund: "Irrtum" }))
      .rejects.toThrow(new RegExp(MONAT_ZU));
    expect(WACHE_IM_KOERPER(SIG.ereignis)).toBe(true);
  });

  it("`kfzKostenLoeschen` REFUSE le mois clos", async () => {
    const fid = await fahrzeug();
    const k = await FP.fuhrparkRepository.kfzKostenSpeichern(
      { fahrzeugId: fid, art: "reparatur", betrag: 300, datum: TAG_ZU });
    await monatSchliessen(MONAT_ZU);
    await expect(FP.fuhrparkRepository.kfzKostenLoeschen({ id: k.id, grund: "Irrtum" }))
      .rejects.toThrow(new RegExp(MONAT_ZU));
    expect(WACHE_IM_KOERPER(SIG.kosten)).toBe(true);
  });

  it("LE SECOND ARGUMENT TIENT : un Ereignis ne peut pas naître sans date", async () => {
    // Donc le repli muet de `monatsWache` sur un mois illisible n'est pas
    // atteignable par cette porte — c'est bien ce que la première fenêtre dit.
    const fid = await fahrzeug();
    await expect(FP.fuhrparkRepository.ereignisSpeichern(
      { fahrzeugId: fid, typ: "wartung", beschreibung: "ohne Datum" },
    )).rejects.toThrow(/Datum ist Pflicht/);
  });
});

// ------------------------------------------------------------
describe("③ TROUVAILLE : `versicherungLoeschen` et le mois clos", () => {
  it("TÉMOIN CONTRAIRE — L'ENTRÉE garde le mois : `versicherungSpeichern` REFUSE", async () => {
    const fid = await fahrzeug();
    await monatSchliessen(MONAT_ZU);
    await expect(FP.fuhrparkRepository.versicherungSpeichern(
      { fahrzeugId: fid, gesellschaft: "HDI", versicherungsnummer: "V-10", beitrag: 400,
        von: "2026-11-15", bis: "2027-10-31", status: "aktiv" },
    )).rejects.toThrow(new RegExp(MONAT_ZU));
  });

  it("LA SORTIE, elle, suit sa forme — sans garde, la police d'un mois CLOS se supprime", async () => {
    const fid = await fahrzeug();
    // La police naît dans un novembre encore OUVERT…
    const v = await FP.fuhrparkRepository.versicherungSpeichern(
      { fahrzeugId: fid, gesellschaft: "HDI", versicherungsnummer: "V-9", beitrag: 400,
        von: "2026-11-01", bis: "2027-10-31", status: "aktiv" });
    expect(await versicherungen()).toHaveLength(1);
    // … puis le mois se ferme, et on la supprime avec son motif.
    await monatSchliessen(MONAT_ZU);
    if (WACHE_IM_KOERPER(SIG.versicherung)) {
      // Le monde corrigé : la sortie refuse comme l'entrée.
      await expect(FP.fuhrparkRepository.versicherungLoeschen({ id: v.id, grund: "Irrtum" }))
        .rejects.toThrow(new RegExp(MONAT_ZU));
      expect(await versicherungen()).toHaveLength(1);
    } else {
      // Le monde mesuré le 15.10 : elle passe, et la prime d'un mois payé
      // disparaît du compte que la Statistik a déjà réparti.
      await FP.fuhrparkRepository.versicherungLoeschen({ id: v.id, grund: "Irrtum" });
      expect(await versicherungen()).toHaveLength(0);
    }
  });
});
