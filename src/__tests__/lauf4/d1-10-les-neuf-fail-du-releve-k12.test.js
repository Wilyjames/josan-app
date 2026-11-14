// ============================================================
//  LAUF 4 · D1 — LES NEUF CELLULES FAIL QUE LE RELEVÉ DE K12 ME DONNE,
//  JUGÉES UNE À UNE, SUR MON BANC.
//
//  POURQUOI SUR MON BANC, ET PAS SUR LA PREUVE. Le relevé garde l'EMPREINTE
//  de l'entrée du geste (`gespielt.eingabe`), pas l'entrée. Un FAIL qui
//  s'explique par ce que le geste a PASSÉ est donc irréjugeable sur pièce
//  après coup : il n'y a qu'un endroit où le trancher, c'est ici, en rejouant
//  la porte avec l'entrée nommée. C'est une dette d'instrument, pas une
//  faiblesse du relevé — et elle est à K2.
//
//  NEUF CELLULES, SIX PORTES. Le compte réel, mesuré :
//   · UN défaut déjà corrigé — `belegPruefen`, l'avis qui ne partait pas
//     quand la Prüfung ne change pas le montant (banc `d1-04`, VERT).
//   · UN défaut réel, ouvert ici : `tankbelegDirektAnlegen`.
//   · QUATRE portes, six cellules, qui ne sont PAS des défauts d'app : la
//     porte refuse, et elle refuse BIEN — mais pour une autre raison que
//     celle que le contrôle attendait. Chacune est épinglée ci-dessous pour
//     qu'aucune ne se reperde, et pour qu'on ne « corrige » pas une garde qui
//     marche.
//
//  CE QUE CE BANC NE FAIT PAS : il ne touche à aucun contrôle, à aucun
//  Drehbuch, à aucun relevé. Ce sont les fichiers d'autres lots.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sSet } from "../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../lib/verlauf.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../../modules/kraftstoff/repository.js";
import { FUHRPARK_KEY } from "../../modules/fuhrpark/repository.js";
import { _resetDemo, notificationsRepository } from "../../modules/notifications/repository.js";

const K = "VT2609 Kraftstoff · Hakan Öz";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setVerlaufAkteur({ name: K, rolle: "Kraftstoff" });
});

const direkte = () =>
  ((MEM[FUELREQ_KEY] && MEM[FUELREQ_KEY].belege) || []).filter((b) => b.direkt && !b.geloescht);

// ------------------------------------------------------------
//  ① LE DÉFAUT RÉEL — `tankbelegDirektAnlegen`, DOUBLE CLICK + IDEMPOTENCE
//  (`BEWEIS-BANC-2026-12-04.jsonl:78`, geste `tankbeleg-postfach|B06#v3`).
//
//  La garde ⑦ du 17.09 EXISTE ici, et elle dit exactement ce qu'il faut :
//  « LE MÊME JUSTIFICATIF, DÉPOSÉ DEUX FOIS, EST UN SEUL JUSTIFICATIF … le
//  chantier payait son plein deux fois dans `kraftstoffProBaustelle` ». Mais
//  elle est ACCROCHÉE AU `dateiId` — et la signature de la porte le laisse
//  absent (`{ dateiId, … }`, puis `dateiId: dateiId || null`). Un Tankbeleg
//  du Postfach SANS fichier passait donc deux fois la garde, et le chantier
//  payait deux fois : exactement le dommage que le commentaire de la garde
//  dit empêcher.
// ------------------------------------------------------------
const POSTFACH = { belegBetrag: 300, von: "2026-08-01", bis: "2026-08-31",
  akteur: K, tankstelle: "Aral Speyer", note: "Postfach" };

describe("① `tankbelegDirektAnlegen` — le Postfach sans fichier comptait double", () => {
  it("TÉMOIN GARDÉ : AVEC un fichier, la garde ⑦ rend le Beleg existant", async () => {
    const arg = { ...POSTFACH, dateiId: "f-1" };
    const a = await kraftstoffRepository.tankbelegDirektAnlegen({ ...arg });
    const b = await kraftstoffRepository.tankbelegDirektAnlegen({ ...arg });
    expect(direkte()).toHaveLength(1);
    expect(b.beleg.id).toBe(a.beleg.id);
  });

  it("SANS fichier, le même dépôt rejoué ne fabrique pas un second Beleg", async () => {
    await kraftstoffRepository.tankbelegDirektAnlegen({ ...POSTFACH });
    await kraftstoffRepository.tankbelegDirektAnlegen({ ...POSTFACH });
    expect(direkte()).toHaveLength(1);
  });

  it("et le montant du chantier n'est donc pas compté deux fois", async () => {
    await kraftstoffRepository.tankbelegDirektAnlegen({ ...POSTFACH });
    await kraftstoffRepository.tankbelegDirektAnlegen({ ...POSTFACH });
    const summe = direkte().reduce((s, b) => s + (+b.belegBetrag || 0), 0);
    expect(summe).toBe(300);
  });

  it("un SECOND dépôt réel passe toujours — la garde ne ferme pas la porte", async () => {
    await kraftstoffRepository.tankbelegDirektAnlegen({ ...POSTFACH });
    // un autre montant : un autre plein.
    await kraftstoffRepository.tankbelegDirektAnlegen({ ...POSTFACH, belegBetrag: 120 });
    // une autre période : un autre Einsatz.
    await kraftstoffRepository.tankbelegDirektAnlegen(
      { ...POSTFACH, von: "2026-09-01", bis: "2026-09-30" });
    // et un fichier, qui a sa propre garde.
    await kraftstoffRepository.tankbelegDirektAnlegen({ ...POSTFACH, dateiId: "f-9" });
    expect(direkte()).toHaveLength(4);
  });

  it("le non-geste n'écrit pas non plus de ligne de Verlauf", async () => {
    await kraftstoffRepository.tankbelegDirektAnlegen({ ...POSTFACH });
    await kraftstoffRepository.tankbelegDirektAnlegen({ ...POSTFACH });
    const lignes = (await verlaufListe("kraftstoff"))
      .filter((e) => e.aktion === "tankbeleg_direkt_angelegt");
    expect(lignes).toHaveLength(1);
  });
});

// ------------------------------------------------------------
//  ② `einreichen` — « un refus a fait partir un avis »
//  (`BEWEIS-BANC-2026-12-03.jsonl:33`). CE N'EST PAS UN DÉFAUT D'AVIS : le
//  verdict premier de la même ligne dit la vraie histoire — « l'oracle attend
//  « refus », le banc obtient « ok » ». La porte a ACCEPTÉ, donc sa cloche
//  normale (`kraftstoff_anfrage`) est partie, et le contrôle, qui attendait un
//  refus, l'a lue comme « un refus a sonné ».
//
//  POURQUOI LA PORTE A ACCEPTÉ : l'objet joué est `{ maId:"m13", grund:null }`
//  — SANS `fahrzeugId`. Or `tuevTor` juge le VÉHICULE (`tuevSperreVon(fzId)`,
//  « if (!fzId) return null »). Le refus que le geste attend est donc
//  IMPOSSIBLE à produire avec l'entrée qu'il a passée : il ne désigne pas la
//  voiture bloquée. L'entrée du geste est en cause, pas la porte — et le
//  contrôle AUDIT de cette même ligne le dit déjà, mot pour mot, pour son
//  propre compte.
//
//  ET LA CLOCHE SUR REFUS EST UNE DÉCISION DE LA MAISON, pas un défaut :
//  décision n°11 ② (K029, 06.09.2026), « le refus que personne n'apprenait ».
//  Un contrôle NOTIFICATION qui interdit tout avis sur un refus la nie.
// ------------------------------------------------------------
const ANFRAGE = {
  maId: "m13", name: "Fiktiv Fahrer Zwei", maName: "Fiktiv Fahrer Zwei",
  besonderheit: true, besonderheitGrund: "Sonderfahrt",
  startAdresse: "Bahnhofstr. 5, Speyer", zielAdresse: "Hauptstr. 12, Mannheim",
  kmBerechnet: 42.4, betragVorschlag: 61.63,
};
const FZ_OHNE_TUEV = { id: "SB-VT 2604", kennzeichen: "SB-VT 2604", tuevBis: "2026-08-03" };

describe("② `einreichen` — le refus TÜV demande qu'on NOMME la voiture", () => {
  it("SANS `fahrzeugId`, aucun refus TÜV n'est possible : la porte accepte", async () => {
    await sSet(FUHRPARK_KEY, { fahrzeuge: [FZ_OHNE_TUEV] });
    const a = await kraftstoffRepository.einreichen({ ...ANFRAGE });
    expect(a.status).toBe("eingereicht");
    // et l'avis qui part est celui de l'ACCEPTATION, pas celui d'un refus.
    const avis = await notificationsRepository.list({ art: "dispo", drole: "kraftstoff" });
    expect(avis.some((n) => n.typ === "kraftstoff_anfrage")).toBe(true);
  });

  it("AVEC la voiture nommée, la porte refuse — et la décision n°11 ② sonne", async () => {
    await sSet(FUHRPARK_KEY, { fahrzeuge: [FZ_OHNE_TUEV] });
    await expect(kraftstoffRepository.einreichen(
      { ...ANFRAGE, fahrzeugId: FZ_OHNE_TUEV.id }))
      .rejects.toThrow("Kraftstoff-Anfrage nicht möglich");
    // ② de la décision n°11 : le Fuhrpark APPREND la tentative. C'est VOULU.
    const fp = await notificationsRepository.list({ art: "dispo", drole: "fuhrpark" });
    expect(fp.some((n) => n.typ === "fahrzeug_tuev")).toBe(true);
    // ① la trace, du même acte.
    expect((await verlaufListe("kraftstoff"))
      .some((e) => e.aktion === "anfrage_tuev_abgelehnt")).toBe(true);
  });

  it("et deux tentatives ne font pas deux cloches : l'id est fixe par véhicule", async () => {
    await sSet(FUHRPARK_KEY, { fahrzeuge: [FZ_OHNE_TUEV] });
    const g = { ...ANFRAGE, fahrzeugId: FZ_OHNE_TUEV.id };
    await expect(kraftstoffRepository.einreichen({ ...g })).rejects.toThrow();
    await expect(kraftstoffRepository.einreichen({ ...g })).rejects.toThrow();
    const fp = await notificationsRepository.list({ art: "dispo", drole: "fuhrpark" });
    expect(fp.filter((n) => n.typ === "fahrzeug_tuev")).toHaveLength(1);
  });
});

// ------------------------------------------------------------
//  ③ `lohnabzugVorschlagen` — MISSING REASON
//  (`BEWEIS-BANC-2026-11-28.jsonl:321`). La porte refuse « Keine offene
//  Differenz — nichts abzuziehen » : il n'y a RIEN à retenir. Ce refus ne
//  parle pas de motif, et le verdict premier de la ligne le dit déjà
//  (« l'oracle attend « ok », le banc obtient « refus » »).
//
//  CE QUI MÉRITE D'ÊTRE NOMMÉ À K2 : sur cette même ligne, CINQ contrôles
//  (GOOD ACTOR, AUDIT, NOTIFICATION, DOUBLE CLICK, IDEMPOTENCE) se sont
//  déclarés NON JOUABLES avec le bon motif — « un acte refusé n'écrit rien …
//  le refus est jugé par l'oracle ». Le sixième, MISSING REASON, a conclu
//  FAIL sur le même refus. Ce n'est pas un défaut d'app : c'est un contrôle
//  qui ne se range pas comme ses cinq frères.
// ------------------------------------------------------------
describe("③ `lohnabzugVorschlagen` — sans différence ouverte, il n'y a rien à retenir", () => {
  it("le refus nomme la différence absente, jamais un motif manquant", async () => {
    await expect(kraftstoffRepository.lohnabzugVorschlagen(
      { maId: "m13", maName: "Fiktiv Fahrer Zwei", monat: "2026-08", bearbeiter: K }))
      .rejects.toThrow("Keine offene Differenz");
  });

  it("et un motif fourni n'y change rien : la cause n'est pas le motif", async () => {
    await expect(kraftstoffRepository.lohnabzugVorschlagen(
      { maId: "m13", maName: "Fiktiv Fahrer Zwei", monat: "2026-08", bearbeiter: K,
        grund: "Ein ausdrücklicher Grund" }))
      .rejects.toThrow("Keine offene Differenz");
  });
});

// ------------------------------------------------------------
//  ④ et ⑤ LES DEUX PORTES D'AVIS, CLOSED MONTH
//  (`BEWEIS-BANC-2026-12-04.jsonl:404` et `:529`). Le contrôle affirme M2 — un
//  écrit sur un mois clos doit être refusé PAR LA GARDE DU MOIS. Les deux
//  portes refusent, mais AVANT d'arriver au mois, sur ce que le geste n'a pas
//  passé : l'identifiant de la Meldung, et le motif. Un refus plus TÔT n'est
//  pas un défaut : c'est l'ordre des serrures.
// ------------------------------------------------------------
describe("④⑤ Les deux portes d'avis refusent sur l'entrée, avant le mois", () => {
  it("`ablehnungGrundKorrigieren` sans identifiant : « Meldung fehlt »", async () => {
    await expect(notificationsRepository.ablehnungGrundKorrigieren(
      { art: "ma", id: "m13" }, null, { neuerGrund: "Neu", grund: "Korrektur" }))
      .rejects.toThrow("Meldung fehlt");
  });

  it("`letzteLesemarkierungZuruecknehmen` sans motif : le motif EST la garde", async () => {
    await expect(notificationsRepository.letzteLesemarkierungZuruecknehmen(
      { art: "dispo", drole: "einsatzleiter" }, {}))
      .rejects.toThrow("Ohne Begründung ist keine Korrektur möglich");
  });

  it("avec le motif, la garde suivante parle — et c'est une AUTRE garde", async () => {
    await expect(notificationsRepository.letzteLesemarkierungZuruecknehmen(
      { art: "dispo", drole: "einsatzleiter" }, { grund: "Versehen" }))
      .rejects.toThrow("Keine Lesemarkierung zum Zurücknehmen");
  });
});

// ------------------------------------------------------------
//  ⑥ `sende` — DOUBLE CLICK et IDEMPOTENCE, « 226 → 227 avis »
//  (`BEWEIS-BANC-2026-11-26.jsonl:476`). EMPILER EST LE CONTRAT ÉCRIT DE
//  `sende` quand la charge n'a PAS d'`id` — et ce contrat est juste : deux
//  sauvegardes, deux restaurations, deux Werksresets sont deux actes réels,
//  qu'un id commun écraserait l'un l'autre. Le geste du Drehbuch appelle donc
//  `sende` sans identité et mesure la seule chose que la porte promet.
//  Ce n'est pas un défaut d'app : c'est le GESTE qui est incomplet.
//
//  (Deux contrôles de cette même ligne se contredisent, et cela aussi est à
//  K2 : AUDIT et NOTIFICATION ont conclu « le geste n'écrit rien dans l'état
//  (il rend « ok » sans effet) » pendant que DOUBLE CLICK et IDEMPOTENCE
//  mesuraient `<meldungen> : 226 → 227`.)
// ------------------------------------------------------------
describe("⑥ `sende` — l'identité est au GESTE, pas à la porte", () => {
  const avis = (id) => ({ ...(id ? { id } : {}), an: "dispo:einsatzleiter",
    typ: "nachricht", prioritaet: "info", titel: "Probe", text: "Derselbe Text",
    ziel: { view: "plan" } });
  const combien = async () => (await notificationsRepository
    .list({ art: "dispo", drole: "einsatzleiter" }))
    .filter((n) => n.typ === "nachricht" && n.titel === "Probe").length;

  it("SANS id, rejouer empile — et c'est le contrat, écrit dans le dépôt", async () => {
    await notificationsRepository.sende(avis(null));
    await notificationsRepository.sende(avis(null));
    expect(await combien()).toBe(2);
  });

  it("AVEC un id, rejouer à l'identique n'écrit rien : même entrée, même date", async () => {
    const a = await notificationsRepository.sende(avis("probe-1"));
    const b = await notificationsRepository.sende(avis("probe-1"));
    expect(await combien()).toBe(1);
    expect(b.created_at).toBe(a.created_at);     // la cloche VIEILLIT, elle ne rajeunit pas
  });

  it("AVEC le même id et un texte neuf, la ligne est REMPLACÉE, pas doublée", async () => {
    await notificationsRepository.sende(avis("probe-1"));
    await notificationsRepository.sende({ ...avis("probe-1"), text: "Neuer Text" });
    expect(await combien()).toBe(1);
    const l = await notificationsRepository.list({ art: "dispo", drole: "einsatzleiter" });
    expect(l.find((n) => n.id === "probe-1").text).toBe("Neuer Text");
  });
});
