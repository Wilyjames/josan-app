// ============================================================
//  03.09.2026 — NACHSPIEL DES « SAINS » (R10 · massenkonstat + ist-zeiten).
//
//  POURQUOI CE BANC EXISTE. Six entrées de la campagne du 02-03.09 ont été
//  classées SAINES sur ces deux bancs. le propriétaire n'accepte plus un verdict
//  rendu en LISANT le code : chaque cas est REJOUÉ ici par les portes réelles
//  — `durchfuehrungRepository.alleDurchgefuehrt` / `.setzen`,
//  `abschlussRepository.schliessen`, `arbeitsliste`, `abschlussDatenJeSchicht`,
//  `abschlussAmpel` — contre le magasin en mémoire de la maison (MEM), et
//  POUSSÉ D'UN CRAN à chaque fois : on tente de produire l'état dénoncé par un
//  bord que la preuve d'origine n'avait pas joué.
//
//  CE QUI EN EST SORTI, cas par cas :
//   · « il ÉCRIT bien les trois constats »  → SAIN, et vérifié sur les bords
//     que le lot peut vraiment porter (doublon, maId absent, date absente).
//   · « la note −5 est posée puis reprise »  → SAIN, y compris quand le maId
//     ne vient QUE du magasin (l'écran ne le porte pas sur sa ligne).
//   · « liste vide / mois CLOS »            → SAIN pour les deux bords cités,
//     et un TROISIÈME bord mesuré ici : un lot MIXTE (un mois clos, un mois
//     ouvert) laisse passer l'ouvert et nomme le fermé.
//   · « aucune heure réelle ⇒ zeitenErfasst FAUX » → SAIN.
//   · « le câblage de bout en bout »        → SAIN pour la partie jouable ;
//     la dernière main (JSX) est dite en fin de fichier.
//   · « le dossier RÉEL est déjà en main »  → un DÉFAUT est sorti du rejeu,
//     et il est réparé ici : voir le bloc ⑤.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { durchfuehrungRepository } from "../repository.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { NOTATION_KEY } from "../../notation/repository.js";
import { DURCH_KEY, dwKey, arbeitsliste } from "../logic.js";
import { abschlussDatenJeSchicht, abschlussAmpel, ISTZEIT_PFLICHT_AB } from "../abschluss.js";
import { EVENTLOG_KEY } from "../../../lib/verlauf.js";

const TAG = "03.08-09.08.26";
const drei = [
  { name: "Anna", schichtKey: "b0:t0:p0", datum: "2026-08-03" },
  { name: "Bruno", schichtKey: "b0:t0:p1", datum: "2026-08-03" },
  { name: "Clara", schichtKey: "b0:t1:p0", datum: "2026-08-04" },
];

const spuren = async () =>
  (await sGet(EVENTLOG_KEY, [])).filter((x) => x && x.domaene === "durchfuehrung");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

// ------------------------------------------------------------
//  ① « il ÉCRIT bien les trois constats » — rejoué sur les bords du LOT.
// ------------------------------------------------------------
describe("R10 · rejeu — le geste de masse écrit-il vraiment tout ce qu'il promet ?", () => {
  it("SAIN — trois Schichten, trois constats, trois traces, et le compte le dit", async () => {
    const res = await durchfuehrungRepository.alleDurchgefuehrt({
      tag: TAG, eintraege: drei, akteur: "Einsatzleitung" });
    expect(res.anzahl).toBe(3);
    const S = await sGet(DURCH_KEY, {});
    for (const e of drei)
      expect(S[dwKey(TAG, e.name)].schichten[e.schichtKey].st).toBe("durchgefuehrt");
    expect((await spuren()).length, "une ligne de Verlauf par Schicht qui change").toBe(3);
  });

  // BORD NEUF n°1 — le même homme deux fois dans le lot (une liste d'écran
  // reconstruite pendant que l'utilisateur clique). L'écriture doit rester
  // idempotente : un seul constat, et surtout PAS deux lignes de Verlauf pour
  // une seule décision (clause ③ de la garde n158).
  it("SAIN — la même Schicht deux fois dans le lot : un constat, UNE trace", async () => {
    const doppelt = [drei[0], { ...drei[0] }];
    await durchfuehrungRepository.alleDurchgefuehrt({
      tag: TAG, eintraege: doppelt, akteur: "Einsatzleitung" });
    const S = await sGet(DURCH_KEY, {});
    expect(S[dwKey(TAG, "Anna")].schichten["b0:t0:p0"].st).toBe("durchgefuehrt");
    const lignes = (await spuren()).filter((x) => x.ref && x.ref.schichtKey === "b0:t0:p0");
    expect(lignes.length, "une seule décision : une seule ligne").toBe(1);
  });

  // BORD NEUF n°2 — le rejeu du même geste (F5, double-clic sur « Alle
  // bestätigen »). Q20 : une Schicht DÉJÀ « durchgeführt » ne décide rien.
  it("SAIN — rejouer le lot n'écrit pas une seconde fois au Verlauf", async () => {
    await durchfuehrungRepository.alleDurchgefuehrt({ tag: TAG, eintraege: drei, akteur: "E" });
    const apresUn = (await spuren()).length;
    await durchfuehrungRepository.alleDurchgefuehrt({ tag: TAG, eintraege: drei, akteur: "E" });
    expect((await spuren()).length, "le second clic ne décide rien").toBe(apresUn);
  });

  // BORD NEUF n°3 — une ligne SANS date. La garde du mois clos la laisse
  // passer (elle ne sait pas à quel mois la rattacher) : on le MESURE, pour
  // que ce ne soit pas une surprise le jour où une ligne sans date existera.
  it("SAIN — une ligne sans date entre quand même, et son constat est écrit", async () => {
    const res = await durchfuehrungRepository.alleDurchgefuehrt({
      tag: TAG, eintraege: [{ name: "Dora", schichtKey: "b0:t2:p0" }], akteur: "E" });
    expect(res.anzahl).toBe(1);
    const S = await sGet(DURCH_KEY, {});
    expect(S[dwKey(TAG, "Dora")].schichten["b0:t2:p0"].st).toBe("durchgefuehrt");
  });
});

// ------------------------------------------------------------
//  ② « la note −5 posée, puis reprise » — rejoué là où l'écran ne porte rien.
// ------------------------------------------------------------
describe("R10 · rejeu — la pénalité suit-elle le constat qui la portait ?", () => {
  const refId = `${TAG}:b0:t0:p0`;

  it("SAIN — posée par le constat négatif, retirée par le constat positif", async () => {
    await durchfuehrungRepository.setzen({ tag: TAG, name: "Anna", maId: "MA-1",
      schichtKey: "b0:t0:p0", status: "nicht_durchgefuehrt",
      grundId: "nicht_erschienen", akteur: "E" });
    expect(JSON.stringify(await sGet(NOTATION_KEY, {}))).toContain(refId);
    await durchfuehrungRepository.setzen({ tag: TAG, name: "Anna", maId: "MA-1",
      schichtKey: "b0:t0:p0", status: "durchgefuehrt", akteur: "E" });
    expect(JSON.stringify(await sGet(NOTATION_KEY, {}))).not.toContain(refId);
  });

  // BORD NEUF — le lot de masse ne porte PAS le maId (la ligne d'écran ne l'a
  // pas toujours). Le seul endroit où il vit alors est le magasin, écrit par
  // `setzen`. Si la seconde porte ne le relisait pas, la pénalité resterait :
  // l'homme resterait puni pour une absence que l'app vient de démentir.
  it("SAIN — le lot SANS maId retire quand même la note : il la relit dans le magasin", async () => {
    await durchfuehrungRepository.setzen({ tag: TAG, name: "Anna", maId: "MA-1",
      schichtKey: "b0:t0:p0", status: "nicht_durchgefuehrt",
      grundId: "nicht_erschienen", akteur: "E" });
    expect(JSON.stringify(await sGet(NOTATION_KEY, {}))).toContain(refId);
    // Le lot tel que l'écran le construit : name + schichtKey + datum. Pas de maId.
    await durchfuehrungRepository.alleDurchgefuehrt({
      tag: TAG, eintraege: [{ name: "Anna", schichtKey: "b0:t0:p0", datum: "2026-08-03" }],
      akteur: "Einsatzleitung" });
    expect(JSON.stringify(await sGet(NOTATION_KEY, {})),
      "le maId vient du magasin, pas de la ligne d'écran").not.toContain(refId);
  });
});

// ------------------------------------------------------------
//  ③ « liste vide / mois CLOS » — plus le bord MIXTE, jamais joué.
// ------------------------------------------------------------
describe("R10 · rejeu — la clôture du mois tient-elle la porte de masse ?", () => {
  it("SAIN — liste vide : rien n'est écrit, rien n'est promis", async () => {
    const res = await durchfuehrungRepository.alleDurchgefuehrt({ tag: TAG, eintraege: [] });
    expect(res).toEqual({ anzahl: 0, uebersprungen: [] });
    expect(await sGet(DURCH_KEY, {})).toEqual({});
    expect((await spuren()).length).toBe(0);
  });

  it("SAIN — mois clos : rien n'entre, et on DIT lesquelles (§5.2)", async () => {
    await abschlussRepository.schliessen({ rolle: "master", monat: "2026-08",
      akteur: "Lohnbuchhaltung", schnappschuss: { lohn: { brutto: 1000 } } });
    const res = await durchfuehrungRepository.alleDurchgefuehrt({
      tag: TAG, eintraege: drei, akteur: "Einsatzleitung" });
    expect(res.anzahl).toBe(0);
    expect(res.uebersprungen).toHaveLength(3);
    expect(await sGet(DURCH_KEY, {})).toEqual({});
    expect((await spuren()).length, "rien d'écrit : rien à tracer").toBe(0);
  });

  // BORD NEUF — un lot À CHEVAL sur deux mois, l'un clos, l'autre ouvert.
  // C'est le cas réel d'une semaine qui enjambe la fin du mois. Le compte doit
  // dire la vérité des deux côtés : ce qui est passé ET ce qui a été écarté.
  it("SAIN — lot MIXTE : l'ouvert passe, le clos est nommé, et le compte ne ment pas", async () => {
    await abschlussRepository.schliessen({ rolle: "master", monat: "2026-08",
      akteur: "Lohnbuchhaltung", schnappschuss: { lohn: { brutto: 1000 } } });
    const mixte = [
      { name: "Anna", schichtKey: "b0:t4:p0", datum: "2026-08-31" },  // mois CLOS
      { name: "Bruno", schichtKey: "b0:t5:p0", datum: "2026-09-01" }, // mois OUVERT
    ];
    const res = await durchfuehrungRepository.alleDurchgefuehrt({
      tag: "31.08-06.09.26", eintraege: mixte, akteur: "Einsatzleitung" });
    expect(res.anzahl, "seule la Schicht du mois ouvert est traitée").toBe(1);
    expect(res.uebersprungen.map((e) => e.name)).toEqual(["Anna"]);
    const S = await sGet(DURCH_KEY, {});
    expect(S[dwKey("31.08-06.09.26", "Bruno")].schichten["b0:t5:p0"].st).toBe("durchgefuehrt");
    expect(S[dwKey("31.08-06.09.26", "Anna")], "rien n'est entré sur le mois clos").toBeUndefined();
    expect((await spuren()).length, "une seule décision, une seule trace").toBe(1);
  });
});

// ------------------------------------------------------------
//  ④ « aucune heure réelle ⇒ zeitenErfasst FAUX » — rejoué par la chaîne.
// ------------------------------------------------------------
const MONTAG_ALT = new Date("2026-07-20T00:00:00.000Z").toISOString();   // avant la bascule
const MONTAG_NEU = new Date("2026-09-07T00:00:00.000Z").toISOString();   // après la bascule
const APRES_ALT = new Date("2026-07-20T23:30:00");
const APRES_NEU = new Date("2026-09-07T23:30:00");
const weekAlt = { tag: "T", monday: MONTAG_ALT };
const weekNeu = { tag: "N", monday: MONTAG_NEU };
const EINE = [{ id: "T_0_0_0", block: 0, tag: 0, pi: 0, name: "Anna",
  von: "07:00", bis: "15:00", baustelle: "Hafen" }];
const ZWEI_NEU = [
  { id: "N_0_0_0", block: 0, tag: 0, pi: 0, name: "Anna", von: "07:00", bis: "15:00" },
  { id: "N_0_0_1", block: 0, tag: 0, pi: 1, name: "Bernd", von: "07:00", bis: "15:00" },
];
const CONSTATE_ALT = { "T_anna": { schichten: { "b0:t0:p0": { st: "durchgefuehrt" } } } };
const CONSTATE_NEU = {
  "N_anna": { schichten: { "b0:t0:p0": { st: "durchgefuehrt" } } },
  "N_bernd": { schichten: { "b0:t0:p1": { st: "durchgefuehrt" } } },
};

describe("R10 · rejeu — l'Ampel réclame-t-elle le RÉEL, et à qui ?", () => {
  it("SAIN — pas une heure réelle saisie : le point rouge se lève et la clôture est refusée", () => {
    const liste = arbeitsliste(weekAlt, CONSTATE_ALT, APRES_ALT, EINE);
    expect(liste[0].von, "le PLAN, lui, porte bien un horaire").toBe("07:00");
    const [d] = abschlussDatenJeSchicht(liste, () => "Erfolgreich", {});
    expect(d.zeitenErfasst).toBe(false);
    const a = abschlussAmpel(d);
    expect(a.ampel).toBe("rot");
    expect(a.abschliessbar).toBe(false);
    expect(a.text).toContain("Ist-Zeiten fehlen");
  });

  it("SAIN — le relevé RÉEL lève le point, et lui seul", () => {
    const liste = arbeitsliste(weekAlt, CONSTATE_ALT, APRES_ALT, EINE);
    const [d] = abschlussDatenJeSchicht(liste, () => "Erfolgreich",
      { "T_0_0_0": { von: "07:12", bis: "16:40", st: "ok" } });
    expect(d.zeitenErfasst).toBe(true);
    expect(abschlussAmpel(d).ampel).toBe("gruen");
  });
});

// ------------------------------------------------------------
//  ⑤ LE DÉFAUT SORTI DU REJEU — RÉPARÉ ICI (abschluss.js).
//
//  CE QUI A ÉTÉ MESURÉ. La même question, deux surfaces, deux réponses. Q27
//  (03.09, ENTSCHEIDUNGEN-31) a fermé l'Ampel du Wochenplan en exigeant une
//  Ist-Zeit « de CHAQUE personne de la Schicht » (legacy/App.jsx l.3830,
//  `istAlleErfasst = b.pers.every(…)`), avec la date de bascule
//  ISTZEIT_PFLICHT_AB = "2026-09-01". L'Ampel de la DURCHFÜHRUNG, elle, jugeait
//  encore `mitZeit > 0` : DEUX hommes constatés sur la journée, UN SEUL relevé
//  réel saisi, et `zeitenErfasst` rendait `true` — Ampel VERTE, « alles
//  vollständig », clôture autorisée, alors que la paie du second vaut 0 h.
//  Chiffres du rejeu, semaine du 07.09.2026 (après la bascule) : personen = 2,
//  mitZeit = 1 → AVANT : zeitenErfasst true, ampel "gruen", abschliessbar true.
//  APRÈS : zeitenErfasst false, ampel "rot", « Ist-Zeiten fehlen ».
//
//  LA RÉPARATION reprend la décision telle qu'elle est écrite, date comprise :
//  avant le 01.09.2026 l'ancienne question survit mot pour mot (rendre
//  l'exigence rétroactive repeindrait en rouge des mois déjà payés — c'est
//  exactement ce que Q27 refuse), à partir d'elle le réel se réclame de chacun.
// ------------------------------------------------------------
describe("R10 · DÉFAUT RÉPARÉ — un seul relevé sur deux ne rend plus la journée verte", () => {
  it("la bascule est celle de Q27, à la lettre", () => {
    expect(ISTZEIT_PFLICHT_AB).toBe("2026-09-01");
  });

  it("RÉPARÉ — deux hommes dehors, un seul relevé : la journée reste ROUGE", () => {
    const liste = arbeitsliste(weekNeu, CONSTATE_NEU, APRES_NEU, ZWEI_NEU);
    expect(liste, "les deux lignes sont bien constatées").toHaveLength(2);
    const halb = { "N_0_0_0": { von: "07:12", bis: "16:40", st: "ok" } };
    const [d] = abschlussDatenJeSchicht(liste, () => "Erfolgreich", halb);
    expect(d.zeitenErfasst,
      "Q27 : le réel se réclame de CHAQUE personne de la Schicht").toBe(false);
    const a = abschlussAmpel(d);
    expect(a.ampel).toBe("rot");
    expect(a.abschliessbar).toBe(false);
    expect(a.text).toContain("Ist-Zeiten fehlen");
  });

  it("RÉPARÉ — les deux relevés saisis : la journée redevient verte", () => {
    const liste = arbeitsliste(weekNeu, CONSTATE_NEU, APRES_NEU, ZWEI_NEU);
    const beide = { "N_0_0_0": { von: "07:12", bis: "16:40" },
      "N_0_0_1": { von: "07:05", bis: "15:20" } };
    const [d] = abschlussDatenJeSchicht(liste, () => "Erfolgreich", beide);
    expect(d.zeitenErfasst).toBe(true);
    expect(abschlussAmpel(d).ampel).toBe("gruen");
  });

  // LA MOITIÉ QUI COMPTE AUTANT : le passé ne se repeint pas. Même figure,
  // même lacune, mais AVANT la date de bascule — le comportement d'hier tient.
  it("et le PASSÉ garde sa règle : avant la bascule, un relevé suffit encore", () => {
    const ZWEI_ALT = [
      { id: "T_0_0_0", block: 0, tag: 0, pi: 0, name: "Anna", von: "07:00", bis: "15:00" },
      { id: "T_0_0_1", block: 0, tag: 0, pi: 1, name: "Bernd", von: "07:00", bis: "15:00" },
    ];
    const state = { "T_anna": { schichten: { "b0:t0:p0": { st: "durchgefuehrt" } } },
      "T_bernd": { schichten: { "b0:t0:p1": { st: "durchgefuehrt" } } } };
    const liste = arbeitsliste(weekAlt, state, APRES_ALT, ZWEI_ALT);
    const [d] = abschlussDatenJeSchicht(liste, () => "Erfolgreich",
      { "T_0_0_0": { von: "07:12", bis: "16:40" } });
    expect(d.zeitenErfasst, "juillet 2026 ne se repeint pas en rouge").toBe(true);
  });

  // Et l'appelant qui ne passe PAS par `arbeitsliste` (ses lignes n'ont pas de
  // date) garde lui aussi l'ancienne règle : on ne casse pas une porte au
  // passage d'une réparation qui ne la vise pas.
  it("une ligne sans date garde l'ancienne question — aucune porte n'est cassée au passage", () => {
    const sansDatum = [
      { id: "x1", name: "A", block: 0, tag: 3, status: "durchgefuehrt" },
      { id: "x2", name: "B", block: 0, tag: 3, status: "durchgefuehrt" },
    ];
    const [d] = abschlussDatenJeSchicht(sansDatum, () => "Erfolgreich",
      { x1: { von: "07:00", bis: "15:00" } });
    expect(d.zeitenErfasst).toBe(true);
  });
});
