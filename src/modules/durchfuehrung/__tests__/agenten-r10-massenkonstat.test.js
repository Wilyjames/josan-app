// ============================================================
//  R10 · DURCHFÜHRUNG — LE GESTE DE MASSE A RETROUVÉ SA MÉMOIRE.
//  (Titre du 02.09.2026 : « LE GESTE DE MASSE N'A PAS DE MÉMOIRE ».
//   Mis à jour le 03.09.2026 — l'état qu'il décrivait a disparu, voir plus bas.)
//
//  CE QUI L'A FAIT NAÎTRE. Le banc `verlauf-immer` (défaut n°62) a payé une
//  règle et l'a écrite en toutes lettres dans `repository.js` l.126-140 :
//  « Le constat de Durchführung COMMANDE LA PAIE (`betrifftGeld: true`).
//  Il se journalise TOUJOURS. » La règle a été posée dans `setzen`. Elle
//  n'a jamais été posée dans la SECONDE porte du même magasin :
//  `alleDurchgefuehrt` (repository.js l.205-235), le bouton « Alle noch
//  offenen Schichten als durchgeführt bestätigen » du DurchfuehrungBoard
//  (l.219). Famille (iii) du dossier R10 · A4 : la règle est écrite, elle
//  est juste, et rien ne l'appelle quand le fait arrive par cette porte-là
//  — exactement le défaut n°239, une porte plus loin.
//
//  CE QUI EST MESURÉ ICI, jamais supposé :
//   · le nombre d'entrées `domaene: "durchfuehrung"` du Verlauf central
//     (state:eventlog) avant et après UN clic de masse sur trois Schichten ;
//   · le contenu de state:durchfuehrung, pour prouver que l'écriture, elle,
//     a bien eu lieu — le silence n'est pas une non-écriture ;
//   · le contenu de state:notation, pour la pénalité de fiabilité qu'un
//     écrasement de masse laisse en place.
//
//  CE QUE CE BANC MESURE DEPUIS LA RÉPARATION (02.09.2026, agents ; en-tête
//  relu et remis à jour le 03.09). Les TROIS `it.fails` que ce fichier portait
//  (FIX-ARBEITSLISTE.json #803 et #816, dossier R10 · D1 et D2) sont retournés :
//  la seconde porte tient maintenant les deux règles de
//  la première. `alleDurchgefuehrt` retient ce qu'elle écrase (`gebucht`,
//  `rueckgaengig`, repository.js l.296-297 et l.301-308), écrit UNE ligne de
//  Verlauf par Schicht qui CHANGE (l.320-332 — Q20 : une Schicht déjà
//  « durchgeführt » ne décide rien) et rend la note ET la cloche que le
//  démenti emporte (l.334-337). Chiffres avant/après, trois mêmes Schichten :
//  entrées Verlauf 0 → 3 ; pénalité de fiabilité d'Anna −5 restée en place
//  → retirée. Le banc épingle désormais l'état réparé : plus aucun `it.fails`.
//
//  R10 · A13 (la trace), A6 (la répétition), A10 (orphelins et cascades).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { durchfuehrungRepository } from "../repository.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { NOTATION_KEY } from "../../notation/repository.js";
import { DURCH_KEY, dwKey } from "../logic.js";
import { EVENTLOG_KEY, setVerlaufAkteur } from "../../../lib/verlauf.js";

const TAG = "03.08-09.08.26";
const drei = [
  { name: "Anna", schichtKey: "b0:t0:p0", datum: "2026-08-03" },
  { name: "Bruno", schichtKey: "b0:t0:p1", datum: "2026-08-03" },
  { name: "Clara", schichtKey: "b0:t1:p0", datum: "2026-08-04" },
];

const durchEintraege = async () =>
  (await sGet(EVENTLOG_KEY, [])).filter((x) => x && x.domaene === "durchfuehrung");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("R10 · A13 — le constat de masse commande la paie de trois personnes", () => {
  it("il ÉCRIT bien les trois constats — le magasin, lui, a bougé", async () => {
    const res = await durchfuehrungRepository.alleDurchgefuehrt({
      tag: TAG, eintraege: drei, akteur: "Einsatzleitung" });
    expect(res.anzahl).toBe(3);
    const S = await sGet(DURCH_KEY, {});
    expect(S[dwKey(TAG, "Anna")].schichten["b0:t0:p0"].st).toBe("durchgefuehrt");
    expect(S[dwKey(TAG, "Bruno")].schichten["b0:t0:p1"].st).toBe("durchgefuehrt");
    expect(S[dwKey(TAG, "Clara")].schichten["b0:t1:p0"].st).toBe("durchgefuehrt");
  });

  // RÉPARÉ le 02.09.2026 (agents · FIX-ARBEITSLISTE #803, dossier R10 · D1) —
  // le titre disait « il n'en laisse aucune » : c'était vrai, ce ne l'est plus,
  // et un test VERT ne peut pas porter l'affirmation qu'il vient de démentir.
  //
  // L'ÉTAT MESURÉ LE 02.09 : repository.js l.205-235 ne contenait AUCUN appel à
  // `logEreignis`. Trois Schichten passaient à « durchgeführt », donc trois
  // salaires se remettaient à compter, et le Verlauf ne bougeait pas d'une
  // ligne — alors qu'il promet « jede Entscheidung der App steht hier ».
  // Chiffres : 0 entrée `domaene:"durchfuehrung"` avant, 0 après.
  //
  // L'ÉTAT MESURÉ ICI : repository.js l.320-332 écrit une ligne par Schicht qui
  // CHANGE (`gebucht`). Chiffres : 0 avant, 3 après. La preuve est retournée.
  it("RÉPARÉ — un clic de masse laisse UNE trace par Schicht : trois Schichten, trois lignes", async () => {
    const avant = (await durchEintraege()).length;
    await durchfuehrungRepository.alleDurchgefuehrt({
      tag: TAG, eintraege: drei, akteur: "Einsatzleitung" });
    const apres = await durchEintraege();
    expect(apres.length - avant).toBe(3);
  });

  // 02.09.2026, agents — ASSERTION ADAPTÉE À LA RÈGLE DE LA MAISON. Le défaut
  // (aucune trace du tout) est réparé ; mais « Einsatzleitung » est un LIBELLÉ
  // DE RÔLE, et le n°159 (lib/verlauf.js:83-95) interdit qu'un rôle occupe la
  // case QUI : il rejoint `rolle`, sa vraie colonne, et QUI prend l'acteur de
  // session. Mesurer `akteur === "Einsatzleitung"` aurait donc exigé de casser
  // cette règle-là. Ce que le défaut voulait — la trace nomme la personne, son
  // rôle et SA Schicht — se mesure ici sous la règle en vigueur.
  it("RÉPARÉ — et la trace nomme QUI a validé et QUELLE Schicht", async () => {
    setVerlaufAkteur({ name: "le propriétaire", rolle: "einsatzleiter" });
    try {
      await durchfuehrungRepository.alleDurchgefuehrt({
        tag: TAG, eintraege: drei, akteur: "Einsatzleitung" });
      const anna = (await durchEintraege())
        .find((e) => e.ref && e.ref.schichtKey === "b0:t0:p0");
      expect(anna).toBeTruthy();
      expect(anna.akteur, "n°159 : la personne, pas le rôle").toBe("le propriétaire");
      expect(anna.rolle, "et le rôle dans SA colonne").toBe("einsatzleiter");
      expect(anna.nachher).toBe("durchgefuehrt");
    } finally { setVerlaufAkteur(null); }
  });
});

describe("R10 · A10 — le geste de masse écrase un constat négatif", () => {
  // Le point de passage est UNIQUE (doctrine S-072, repository.js l.93-94) :
  // la règle ne peut pas dépendre de ce que l'écran a bien voulu filtrer.
  //
  // 03.09.2026 — CE PARAGRAPHE DISAIT UN ÉTAT DISPARU, il est mis à jour, pas
  // effacé. Il disait : « `alleDurchgefuehrt` n'inspecte JAMAIS l'état antérieur
  // d'une Schicht : la boucle l.224-230 réécrit `st: "durchgefuehrt"` sur tout
  // ce qu'on lui donne. » L'écrasement, lui, reste VOULU — c'est ce que le
  // bouton promet, et c'est ce que ce test épingle. Ce qui a changé, c'est que
  // la boucle REGARDE maintenant ce qu'elle écrase (`vorherSt`, l.301-308),
  // pour en tirer la trace et le démenti mesurés juste en dessous.
  it("le magasin confirme l'écrasement : « nicht durchgeführt » devient « durchgeführt »", async () => {
    await durchfuehrungRepository.setzen({
      tag: TAG, name: "Anna", maId: "MA-R10-1", schichtKey: "b0:t0:p0",
      status: "nicht_durchgefuehrt", grundId: "nicht_erschienen", akteur: "Einsatzleitung" });
    await durchfuehrungRepository.alleDurchgefuehrt({
      tag: TAG, eintraege: [drei[0]], akteur: "Einsatzleitung" });
    const S = await sGet(DURCH_KEY, {});
    expect(S[dwKey(TAG, "Anna")].schichten["b0:t0:p0"].st).toBe("durchgefuehrt");
  });

  // La prémisse de la preuve suivante, mesurée à part pour qu'aucun `it.fails`
  // ne rougisse pour la mauvaise raison (elle a servi à ça le 02.09, quand la
  // preuve d'en dessous en était encore un) : la pénalité EST bien posée, et
  // `setzen` sait bien la reprendre. Elle garde la PREMIÈRE porte sous mesure.
  it("la note −5 est posée par le constat négatif, et reprise par `setzen` (SAIN)", async () => {
    const refId = `${TAG}:b0:t0:p0`;
    await durchfuehrungRepository.setzen({
      tag: TAG, name: "Anna", maId: "MA-R10-1", schichtKey: "b0:t0:p0",
      status: "nicht_durchgefuehrt", grundId: "nicht_erschienen", akteur: "Einsatzleitung" });
    expect(JSON.stringify(await sGet(NOTATION_KEY, {}))).toContain(refId);
    await durchfuehrungRepository.setzen({
      tag: TAG, name: "Anna", maId: "MA-R10-1", schichtKey: "b0:t0:p0",
      status: "durchgefuehrt", akteur: "Einsatzleitung" });
    expect(JSON.stringify(await sGet(NOTATION_KEY, {}))).not.toContain(refId);
  });

  // RÉPARÉ le 02.09.2026 (agents · FIX-ARBEITSLISTE #816, dossier R10 · D2).
  //
  // L'ÉTAT MESURÉ LE 02.09 : `setzen` retirait la pénalité de note quand le
  // constat cessait d'être négatif (« SCÉNARIO 1B », l.192-198 au 02.09,
  // l.260-262 aujourd'hui) ; la seconde porte, elle, ne le faisait pas.
  // Chiffres : Anna constatée « nicht
  // durchgeführt » (motif `nicht_erschienen`, maId MA-R10-1) → state:notation
  // porte refId « 03.08-09.08.26:b0:t0:p0 », −5 ; après `alleDurchgefuehrt`,
  // state:durchfuehrung dit « durchgeführt » et le −5 est TOUJOURS là. Anna
  // restait punie pour une absence que l'app affirmait n'avoir pas eu lieu.
  //
  // L'ÉTAT MESURÉ ICI : la boucle retient les constats que le geste dément
  // (`rueckgaengig`, l.308) et leur rend la note ET la cloche (l.334-337).
  // Le maId manquait aux lignes d'écran : `setzen` le range désormais dans le
  // magasin (l.150-151), et la seconde porte le relit. Chiffres : −5 posé,
  // −5 retiré. La preuve est retournée.
  it("RÉPARÉ — la pénalité de −5 part avec le constat qu'elle punissait", async () => {
    await durchfuehrungRepository.setzen({
      tag: TAG, name: "Anna", maId: "MA-R10-1", schichtKey: "b0:t0:p0",
      status: "nicht_durchgefuehrt", grundId: "nicht_erschienen", akteur: "Einsatzleitung" });
    const refId = `${TAG}:b0:t0:p0`;
    expect(JSON.stringify(await sGet(NOTATION_KEY, {}))).toContain(refId);
    await durchfuehrungRepository.alleDurchgefuehrt({
      tag: TAG, eintraege: [drei[0]], akteur: "Einsatzleitung" });
    expect(JSON.stringify(await sGet(NOTATION_KEY, {}))).not.toContain(refId);
  });
});

describe("R10 · A5/A12 — les bords du geste de masse (SAIN)", () => {
  it("liste vide : rien n'est écrit, rien n'est promis", async () => {
    const res = await durchfuehrungRepository.alleDurchgefuehrt({ tag: TAG, eintraege: [] });
    expect(res).toEqual({ anzahl: 0, uebersprungen: [] });
    expect(await sGet(DURCH_KEY, {})).toEqual({});
  });

  it("un mois CLOS sort du lot, et on DIT lesquelles — §5.2 tenu", async () => {
    await abschlussRepository.schliessen({ rolle: "master", monat: "2026-08", akteur: "Lohnbuchhaltung",
      schnappschuss: { lohn: { brutto: 1000 } } });
    const res = await durchfuehrungRepository.alleDurchgefuehrt({
      tag: TAG, eintraege: drei, akteur: "Einsatzleitung" });
    expect(res.anzahl).toBe(0);
    expect(res.uebersprungen).toHaveLength(3);
    expect(await sGet(DURCH_KEY, {})).toEqual({});
  });
});
