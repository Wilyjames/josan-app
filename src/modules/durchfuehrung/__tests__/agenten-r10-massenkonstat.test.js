// ============================================================
//  R10 · DURCHFÜHRUNG — LE GESTE DE MASSE N'A PAS DE MÉMOIRE.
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

  // DÉFAUT — repository.js l.205-235 : `alleDurchgefuehrt` ne contient AUCUN
  // appel à `logEreignis`. Trois Schichten passent à « durchgeführt », donc
  // trois salaires se mettent à compter, et le Verlauf ne bouge pas d'une
  // ligne — alors qu'il promet « jede Entscheidung der App steht hier ».
  it("un clic de masse laisse UNE trace par Schicht — il n'en laisse aucune", async () => {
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
  it("et la trace nomme QUI a validé et QUELLE Schicht", async () => {
    setVerlaufAkteur({ name: "Wilfrid", rolle: "einsatzleiter" });
    try {
      await durchfuehrungRepository.alleDurchgefuehrt({
        tag: TAG, eintraege: drei, akteur: "Einsatzleitung" });
      const anna = (await durchEintraege())
        .find((e) => e.ref && e.ref.schichtKey === "b0:t0:p0");
      expect(anna).toBeTruthy();
      expect(anna.akteur, "n°159 : la personne, pas le rôle").toBe("Wilfrid");
      expect(anna.rolle, "et le rôle dans SA colonne").toBe("einsatzleiter");
      expect(anna.nachher).toBe("durchgefuehrt");
    } finally { setVerlaufAkteur(null); }
  });
});

describe("R10 · A10 — le geste de masse écrase un constat négatif", () => {
  // Le point de passage est UNIQUE (doctrine S-072, repository.js l.93-94) :
  // la règle ne peut pas dépendre de ce que l'écran a bien voulu filtrer.
  // `alleDurchgefuehrt` n'inspecte JAMAIS l'état antérieur d'une Schicht : la
  // boucle l.224-230 réécrit `st: "durchgefuehrt"` sur tout ce qu'on lui donne.
  it("le magasin confirme l'écrasement : « nicht durchgeführt » devient « durchgeführt »", async () => {
    await durchfuehrungRepository.setzen({
      tag: TAG, name: "Anna", maId: "MA-R10-1", schichtKey: "b0:t0:p0",
      status: "nicht_durchgefuehrt", grundId: "nicht_erschienen", akteur: "Einsatzleitung" });
    await durchfuehrungRepository.alleDurchgefuehrt({
      tag: TAG, eintraege: [drei[0]], akteur: "Einsatzleitung" });
    const S = await sGet(DURCH_KEY, {});
    expect(S[dwKey(TAG, "Anna")].schichten["b0:t0:p0"].st).toBe("durchgefuehrt");
  });

  // La prémisse du défaut suivant, mesurée à part pour qu'aucun `it.fails` ne
  // rougisse pour la mauvaise raison : la pénalité EST bien posée, et `setzen`
  // sait bien la reprendre.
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

  // DÉFAUT — `setzen` retire la pénalité de note quand le constat cesse d'être
  // négatif (l.192-198, « SCÉNARIO 1B »). `alleDurchgefuehrt` ne le fait pas :
  // Anna reste punie de −5 pour une absence que l'app affirme maintenant ne
  // pas avoir eu lieu.
  it("la pénalité de −5 part avec le constat qu'elle punissait", async () => {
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
    await abschlussRepository.schliessen({ monat: "2026-08", akteur: "Lohnbuchhaltung",
      schnappschuss: { lohn: { brutto: 1000 } } });
    const res = await durchfuehrungRepository.alleDurchgefuehrt({
      tag: TAG, eintraege: drei, akteur: "Einsatzleitung" });
    expect(res.anzahl).toBe(0);
    expect(res.uebersprungen).toHaveLength(3);
    expect(await sGet(DURCH_KEY, {})).toEqual({});
  });
});
