// 27.10.2026 · R3.2 F3 — décision du propriétaire : le report vaut jusqu'au 31.03 inclus, il tombe le 01.04 (dates de ce banc décalées d'autant).
// ------------------------------------------------------------
//  R04 · URLAUB, KRANK ET COMPTEURS — CE QUE LA MESURE A TROUVÉ ENCORE OUVERT.
//
//  CE QUI A FAIT NAÎTRE CE BANC : le dossier R04 range sous A13 (« la trace »)
//  trois défauts déjà payés — n°210 (la trace est enfin VISIBLE, pas seulement
//  écrite), n°227 (le compte ne bouge JAMAIS sans un humain), n°228 (toute
//  correction a son chemin de retour). Ces trois-là ont été tenus au COMPTE
//  D'HEURES (`src/modules/lohn/__tests__/n227…`, `n228…`). Le compte d'URLAUB,
//  lui, n'a jamais été mesuré sur ce point : on relit donc ses trois portes
//  d'écriture (`urlaubSpeichern`, `urlaubVerbuchen`, `urlaubStornieren`) et on
//  demande au journal ce qu'il en sait.
//
//  CE QUI ÉTAIT MESURÉ ICI, jamais supposé — ET CE QU'IL EN EST AUJOURD'HUI.
//  03.09.2026, agent de réparation R04 : les sept mesures ont été relues UNE À
//  UNE contre les sources. Six sont RÉPARÉES (le code porte la correction, la
//  preuve est retournée) ; la septième a été TRANCHÉE PAR LE PROPRIÉTAIRE et posée,
//  mais elle laissait une poche que personne n'ouvrait — voir ⑦bis, tranché à
//  son tour le 03.09 (Q22) et refermé.
//   ① la correction MANUELLE du compteur (Anspruch / Genommen / Übertrag)
//     n'avait ni nom ni retour : l'écran ne passait aucun `akteur` et le
//     repository n'écrivait ni `herkunftFelder` ni ligne au Verlauf.
//     RÉPARÉ — VerwaltungBereich.jsx l.723-733 lit `verlaufAkteur()` et le
//     passe en 3ᵉ argument ; repository.js l.528-568 pose `herkunftFelder(wer)`
//     et une `spure({ aktion: "urlaubkonto_korrigiert" })` avec vorher/nachher.
//   ② l'approbation et le storno déplaçaient `genommen` sans une ligne au
//     journal, alors que la Vorlage d'à côté (`urlaubVorlageSetzen`, l.671)
//     en écrit une pour un simple fichier. RÉPARÉ — repository.js l.612
//     (`urlaub_verbucht`) et l.769 (`urlaub_storniert`).
//   ③ le Verfall du 30.03 (Wortlaut 144) — MESURE RETIRÉE le 02.09.2026
//     (décision de le propriétaire, les 245) : les deux bords annoncés ici (un compte
//     sans `jahr` dont le report ne périrait jamais ; un compte resté sur
//     l'année d'avant dont le report mourrait au 1er janvier) n'ont pas de
//     porte dans le code. Le bloc ③ ci-dessous les rejoue en bancs SAINS qui
//     fixent le comportement juste — il n'y a rien à corriger.
//   ④ la demande de libération à l'Einsatzleitung (Wortlaut 33) survivait au
//     storno du congé qui l'a fait naître. RÉPARÉ — repository.js l.756-763 :
//     elle n'est pas EFFACÉE (n°158 : rien ne disparaît en silence), elle passe
//     à « hinfaellig », sort des « offen », et le Verlauf dit pourquoi.
//   ⑤ le message de l'écran promettait « Tage zurückgebucht » avant que le
//     storno ait rendu quoi que ce soit, et l'échec d'écriture n'allait qu'à la
//     console. RÉPARÉ — App.jsx l.5524-5528 : le storno part d'abord, la phrase
//     ne dit que ce qui a été rendu ; l.5372 et l.5526 toastent l'échec.
//   ⑥ `urlaubFehler` répondait « ne doivent pas être négatives » à une saisie
//     qui n'est pas un nombre — « 12,5 », la virgule allemande. RÉPARÉ —
//     logic.js l.720 nomme le vrai empêchement AVANT de parler de signe.
//   ⑦ un congé à cheval sur le 31.12 se décomptait ENTIÈREMENT sur le compte
//     de l'année en cours (A5/A12). RÈGLE TRANCHÉE PAR LE PROPRIÉTAIRE (02.09, les
//     245) : on COUPE AU 31.12. RÉPARÉ — repository.js l.588-608.
//   ⑦bis — CE QUE LA COUPE AVAIT LAISSÉ OUVERT, mesuré le 03.09.2026 au
//     matin : les jours de l'autre année étaient mis de côté dans
//     `konto.genommenJahre` « prêts à être repris quand le compte passera à
//     cette année-là », et RIEN ne les reprenait — aucune lecture de ce champ
//     n'existait dans tout `src/`, ni `urlaubRest`, ni un passage d'année. Six
//     jours de congé PRIS restaient invisibles au solde : de l'argent.
//     03.09.2026 — LE PROPRIÉTAIRE TRANCHE (Q22) : le passage d'année OUVRE la poche.
//     RÉPARÉ — logic.js `jahresUebergang` (pure) ; repository.js
//     `urlaubSpeichern` (la porte du formulaire) et `urlaubJahrUebernehmen`
//     (la porte de première lecture), chacune avec sa ligne
//     « urlaub_jahreswechsel » au Verlauf. La preuve est retournée en `it`.
//   ⑧ — 03.09.2026, DEUX ÉCRITURES MUETTES du module, nommées par
//     `src/__tests__/agenten-spur-stille-schreibungen.test.js` :
//     `medizinischOeffnen` (journal DSGVO des accès) et `funktionenSetzen`
//     (pilote le blocage `planbar`) écrivaient durablement sans logEreignis.
//     LE PROPRIÉTAIRE TRANCHE : la trace se pose (vorher/nachher). RÉPARÉ —
//     repository.js ; le bloc ⑧ ci-dessous monte la garde, et vérifie que la
//     trace médicale ne fait PAS fuiter le contenu (Art. 9 DSGVO, n°403).
//
//  Les `it.fails` PASSENT tant que le défaut vit ; ils rougiront le jour de la
//  réparation, et ce jour-là on les retourne en `it`. Au 03.09.2026 il n'en
//  reste AUCUN dans ce banc : les sept mesures sont réparées et prouvées.
// ------------------------------------------------------------
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { verwaltungRepository } from "../repository.js";
import { uebertragGueltig, urlaubFehler, urlaubRest, uebertragVerfaelltAm } from "../logic.js";
import { vi as viHorloge, beforeAll as avantTout, afterAll as apresTout } from "vitest";
//  HORLOGE TENUE (bancs datés, A.q-waechter, 11.11.2026) : les données de ce banc sont datées de 2026 ;
//  sans horloge tenue il rougit dès le 01.01.2027 (rejeu daté). Même assertions, à date fixe.
avantTout(() => { viHorloge.useFakeTimers({ now: new Date("2026-11-11T11:00:00.000Z"), toFake: ["Date"] }); });
apresTout(() => { viHorloge.useRealTimers(); });

const REPO = readFileSync(new URL("../repository.js", import.meta.url), "utf8");
const JSX = readFileSync(new URL("../components/VerwaltungBereich.jsx", import.meta.url), "utf8");
const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

/** Le journal est partagé par tous les workers : on filtre sur l'identifiant
 *  exact du dossier, jamais sur les N dernières lignes. */
const spurenFuer = async (maId) =>
  (await verlaufListe("verwaltung")).filter((e) => JSON.stringify(e).includes(maId));

// ============================================================
//  ① LA CORRECTION À LA MAIN — NI HUMAIN, NI RETOUR
// ============================================================
describe("R04 · A13 — la correction manuelle du compteur d'Urlaub", () => {
  it("mesure de contrôle : la correction est bien ÉCRITE, elle n'est pas perdue", async () => {
    const k = await verwaltungRepository.urlaubSpeichern("P-R04-KORR", { anspruch: 24, genommen: 3, uebertrag: 2, jahr: 2026 });
    expect(k.anspruch).toBe(24);
    expect(k.genommen).toBe(3);
    expect(k.uebertrag).toBe(2);
  });

  it("RÉPARÉ n227 — le compte ne bouge plus sans un humain : la correction est signée", async () => {
    // Scénario : la Verwaltung ouvre la fiche de P-R04-KORR et ramène
    // « Genommen » de 3 à 0 (trois jours de congé rendus à la main).
    await verwaltungRepository.urlaubSpeichern("P-R04-KORR", { anspruch: 24, genommen: 3, uebertrag: 0, jahr: 2026 });
    const k = await verwaltungRepository.urlaubSpeichern("P-R04-KORR", { anspruch: 24, genommen: 0, uebertrag: 0, jahr: 2026 });
    // `urlaubVerbuchen` et `urlaubStornieren` posaient déjà `herkunftFelder(akteur)` ;
    // 02.09.2026 — `urlaubSpeichern`, la seule porte VRAIMENT manuelle, en pose
    // un à son tour (repository.js l.552-559), avec repli sur `verlaufAkteur()`
    // puis « Verwaltung » : aucune écriture ne peut plus rester anonyme.
    const nom = k.akteur || k.wer || k.zugeordnetVon || null;
    expect(nom, "n227 : trois jours rendus à la main, et quelqu'un les signe").toBeTruthy();
  });

  it("RÉPARÉ n210/n228 — le Verlauf le sait : la correction a son chemin de retour", async () => {
    await verwaltungRepository.urlaubSpeichern("P-R04-SPUR", { anspruch: 24, genommen: 12, uebertrag: 0, jahr: 2026 });
    await verwaltungRepository.urlaubSpeichern("P-R04-SPUR", { anspruch: 24, genommen: 0, uebertrag: 0, jahr: 2026 });
    const spuren = await spurenFuer("P-R04-SPUR");
    expect(spuren.length, "n210 : douze jours de congé effacés, et le journal le dit").toBeGreaterThan(0);
  });

  it("KETTE RÉPARÉ — l'écran nomme l'humain : il envoie un akteur", () => {
    // AVANT (mesure du 02.09) — VerwaltungBereich.jsx : `vw.urlaubSpeichern(maId,
    // { anspruch, genommen, uebertrag, jahr })` — quatre chiffres, pas un nom,
    // alors que le module savait déjà le lire (`verlaufAkteur()` sert au Verfall
    // quelques lignes plus haut).
    // MAINTENANT — l.723-733 : `const akteur = (verlaufAkteur() && …name) || null`
    // puis `vw.urlaubSpeichern(maId, {…}, akteur)`.
    const bloc = JSX.slice(JSX.indexOf("const speichern = async (maId)"), JSX.indexOf("const speichern = async (maId)") + 500);
    expect(bloc, "l'appel de sauvegarde ne porte aucun akteur").toMatch(/akteur/);
  });
});

// ============================================================
//  ② APPROBATION ET STORNO — LE COMPTEUR BOUGE, LE JOURNAL SE TAIT
// ============================================================
describe("R04 · A13 — l'approbation et le storno face au Verlauf", () => {
  it("mesure de contrôle : le décompte et le retour fonctionnent, et ils portent un acteur", async () => {
    const v = await verwaltungRepository.urlaubVerbuchen({
      maId: "P-R04-VERB", antragId: "A-R04-1", von: "2026-06-01", bis: "2026-06-05", akteur: "Verwaltung",
    });
    expect(v.tage).toBe(5);
    expect(v.konto.akteur || v.konto.wer || v.konto.zugeordnetVon).toBeTruthy();
    const s = await verwaltungRepository.urlaubStornieren({ maId: "P-R04-VERB", antragId: "A-R04-1", akteur: "Verwaltung", grund: "Banc: geprüfte Löschung" });
    expect(s.tage).toBe(5);
    expect(s.konto.genommen).toBe(0);
  });

  it("RÉPARÉ n210 — cinq jours débités puis rendus, et le Verlauf porte les deux lignes", async () => {
    await verwaltungRepository.urlaubVerbuchen({
      maId: "P-R04-VERB2", antragId: "A-R04-2", von: "2026-06-01", bis: "2026-06-05", akteur: "Verwaltung",
    });
    await verwaltungRepository.urlaubStornieren({ maId: "P-R04-VERB2", antragId: "A-R04-2", akteur: "Verwaltung", grund: "Banc: geprüfte Löschung" });
    const spuren = await spurenFuer("P-R04-VERB2");
    expect(spuren.length, "deux mouvements de compteur, deux lignes — comme la Vorlage d'à côté pour un simple fichier")
      .toBeGreaterThanOrEqual(2);
  });

  it("mesure de contrôle : le module SAIT tracer — sa fonction `spure` existe et sert ailleurs", () => {
    expect(REPO).toMatch(/async function spure\(/);
    expect(REPO).toMatch(/aktion: "urlaubvorlage_hochgeladen"/);
  });
});

// ============================================================
//  ③ LE VERFALL DU 30.03 — CE QUE LA MESURE CROYAIT OUVERT, ET CE QUI L'EST.
//
//  02.09.2026 — décision de le propriétaire, les 245. Ce bloc portait trois `it.fails`
//  qui décrivaient un Übertrag immortel (compte sans `jahr`) et un Übertrag
//  évaporé au 1er janvier (compte resté sur l'année d'avant). Les DEUX
//  scénarios reposent sur une prémisse fausse — le code ne peut pas les
//  atteindre — et les preuves sont donc retournées en bancs SAINS, qui fixent
//  le comportement JUSTE au lieu d'exiger un changement :
//
//   ① « un compte SANS jahr » : `uebertragGueltig` sort AVANT le repli
//     `k.jahr || now.getFullYear()`, sur la garde `if (!(+k.uebertrag > 0))`.
//     Or aucune porte ne peut poser un `uebertrag > 0` sans `jahr` : le compte
//     que `urlaubVerbuchen` fabrique pour un MA inconnu n'a pas d'`uebertrag`
//     du tout, et `urlaubSpeichern` — la seule porte qui en écrit un — pose
//     TOUJOURS `jahr: konto.jahr || new Date().getFullYear()`. Le repli est
//     une ceinture, pas un chemin.
//   ② « le report meurt le 1er janvier » : non — il était déjà mort. Le
//     `jahr` d'un compte est l'année À LAQUELLE son Übertrag appartient, et
//     `uebertragVerfaelltAm(jahr)` le dit : celui de 2026 périt le 30.03.2026.
//     Un compte encore étiqueté 2026 lu en 2027 n'a rien perdu au changement
//     d'année — il n'avait plus rien à perdre depuis le 30 mars, à sa date.
//     (Que la Verwaltung doive ensuite ouvrir la fiche pour porter le report
//     de 2026 sur 2027 est une autre question — celle du passage d'année ;
//     elle ne se joue pas dans `uebertragGueltig`.)
// ============================================================
describe("R04 · A4/A12 — le 30.03 est un déclencheur DATÉ (Wortlaut 144)", () => {
  it("mesure de contrôle : avec son année, le report tient jusqu'au 29 et tombe le 30", () => {
    const k = { uebertrag: 5, jahr: 2026 };
    expect(uebertragGueltig(k, new Date("2026-03-31T23:00:00"))).toBe(true);
    expect(uebertragGueltig(k, new Date("2026-04-01T00:00:00"))).toBe(false);
    expect(uebertragVerfaelltAm(2026)).toBe("2026-04-01");
  });

  it("un compte sans Übertrag ne consulte jamais l'horloge : la garde sort avant le repli", () => {
    for (const k of [{}, { uebertrag: 0 }, { uebertrag: "" }, { uebertrag: -3 }])
      expect(uebertragGueltig(k, new Date("2029-02-01T09:00:00")),
        "sans jours reportés, il n'y a rien à faire périr").toBe(false);
  });

  it("un compte né d'une approbation n'a PAS d'Übertrag — le scénario du report immortel n'a pas de porte", async () => {
    const v = await verwaltungRepository.urlaubVerbuchen({
      maId: "P-R04-UEB1", antragId: "A-R04-UEB1", von: "2026-06-01", bis: "2026-06-05", akteur: "Verwaltung",
    });
    expect(v.konto.uebertrag, "`urlaubVerbuchen` ne pose jamais de report").toBeUndefined();
    expect(uebertragGueltig(v.konto, new Date("2029-02-01T09:00:00"))).toBe(false);
  });

  it("la seule porte qui écrit un Übertrag écrit TOUJOURS son année avec lui", async () => {
    // `urlaubSpeichern` est la porte manuelle ; l'écran ne passe pas toujours
    // `jahr`, et c'est le repository qui le pose — jamais `uebertragGueltig`.
    const k = await verwaltungRepository.urlaubSpeichern("P-R04-UEB2", { anspruch: 24, genommen: 0, uebertrag: 5 });
    expect(k.jahr, "un report sans année ne peut pas naître").toBe(new Date().getFullYear());
    const relu = (await verwaltungRepository.uebersicht()).urlaubKonto["P-R04-UEB2"];
    expect(relu.jahr, "et il est ÉCRIT ainsi, pas seulement rendu").toBe(k.jahr);
  });

  it("le report appartient à SON année : le 1er janvier ne lui prend rien, le 30 mars l'avait déjà pris", () => {
    const k = { uebertrag: 5, jahr: 2026 };
    expect(uebertragGueltig(k, new Date("2026-03-31T23:00:00")), "veille du terme : vivant").toBe(true);
    expect(uebertragGueltig(k, new Date("2026-04-01T00:00:00")), "son terme, à sa date").toBe(false);
    expect(uebertragGueltig(k, new Date("2026-12-31T23:00:00")), "déjà éteint AVANT le changement d'année").toBe(false);
    expect(uebertragGueltig(k, new Date("2027-01-02T09:00:00")), "le 2 janvier ne retire donc rien").toBe(false);
  });

  it("et le solde AFFICHÉ raconte la même histoire : la perte est datée du 30 mars, pas du 1er janvier", () => {
    const k = { anspruch: 24, genommen: 0, uebertrag: 5, jahr: 2026 };
    expect(urlaubRest(k, new Date("2026-03-31T23:00:00")), "24 + 5 tant que le report tient").toBe(29);
    expect(urlaubRest(k, new Date("2026-04-01T00:00:00")), "le 30 mars, le report tombe").toBe(24);
    expect(urlaubRest(k, new Date("2026-12-31T23:00:00")), "le 31 décembre : rien à perdre, c'est déjà 24").toBe(24);
    expect(urlaubRest(k, new Date("2027-01-02T09:00:00")), "aucun jour ne s'évapore au changement d'année").toBe(24);
  });
});

// ============================================================
//  ④ L'ORPHELIN — LA LIBÉRATION QUI SURVIT À SON CONGÉ
// ============================================================
describe("R04 · A10 — orphelins et cascades autour du congé", () => {
  it("mesure de contrôle : le congé qui touche des Schichten demande bien sa libération", async () => {
    await verwaltungRepository.einsatzFreigabeAnfordern({
      antragId: "A-R04-ORPH", maId: "P-R04-ORPH", maName: "P-R04-ORPH", von: "2026-06-01", bis: "2026-06-05",
      schichten: ["s1", "s2"],
    });
    const offen = (await verwaltungRepository.einsatzFreigaben()).filter((f) => f.antragId === "A-R04-ORPH");
    expect(offen).toHaveLength(1);
    expect(offen[0].status).toBe("offen");
  });

  it("RÉPARÉ — le congé annulé retire sa demande de la file de l'Einsatzleitung", async () => {
    // Scénario complet : Urlaub approuvé 01–05.06, deux Schichten touchées →
    // demande de libération « offen ». Le Mitarbeiter annule, la Verwaltung
    // storne : les jours reviennent au compte…
    // 02.09.2026 — …et la file l'apprend enfin (repository.js l.756-763) : la
    // demande passe à « hinfaellig », elle n'est PAS effacée (n°158).
    await verwaltungRepository.urlaubVerbuchen({
      maId: "P-R04-ORPH2", antragId: "A-R04-ORPH2", von: "2026-06-01", bis: "2026-06-05", akteur: "Verwaltung",
    });
    await verwaltungRepository.einsatzFreigabeAnfordern({
      antragId: "A-R04-ORPH2", maId: "P-R04-ORPH2", maName: "P-R04-ORPH2", von: "2026-06-01", bis: "2026-06-05",
      schichten: ["s1", "s2"],
    });
    const zurueck = await verwaltungRepository.urlaubStornieren({
      maId: "P-R04-ORPH2", antragId: "A-R04-ORPH2", akteur: "Verwaltung", grund: "Banc: geprüfte Löschung" });
    expect(zurueck.tage).toBe(5);   // le compte, lui, est juste
    const nachher = (await verwaltungRepository.einsatzFreigaben())
      .filter((f) => f.antragId === "A-R04-ORPH2" && f.status === "offen");
    expect(nachher, "plus aucune décision réclamée sur un congé qui n'existe plus").toHaveLength(0);
    // n°158 — et elle est toujours LÀ, avec son motif : sortie de la file,
    // pas effacée de l'histoire.
    const alle = (await verwaltungRepository.einsatzFreigaben()).filter((f) => f.antragId === "A-R04-ORPH2");
    expect(alle, "la demande reste consultable").toHaveLength(1);
    expect(alle[0].status).toBe("hinfaellig");
    expect(alle[0].grund, "et elle dit pourquoi elle est tombée").toBeTruthy();
  });

  it("mesure de contrôle : la sortie de file n'est pas un effacement — rien ne `delete` une entrée", () => {
    // n°158 : la réparation du 02.09 change le STATUT, elle ne supprime pas la
    // ligne. Ce contrôle garde cette porte fermée.
    expect(REPO).toMatch(/urlaubFreigaben/);
    expect(REPO, "aucun delete sur la file des libérations").not.toMatch(/delete\s+[^\n]*urlaubFreigaben/);
  });
});

// ============================================================
//  ⑤ LE MESSAGE QUI PROMET AVANT DE SAVOIR
// ============================================================
describe("R04 · A7 — le refus d'écriture doit se dire", () => {
  it("KETTE RÉPARÉ — l'écran n'annonce « Tage zurückgebucht » qu'APRÈS le verdict du storno", () => {
    // AVANT (mesure du 02.09) — App.jsx : le toast était émis dans `setStatus`
    // juste après `setAntraege`, alors que `urlaubStornieren` n'était appelé que
    // vingt lignes plus bas et qu'il rend `{ tage: 0 }` quand aucune entrée n'a
    // jamais été décomptée (repository.js l.717-718).
    // MAINTENANT — l.5524-5528 : le storno part D'ABORD, on attend son verdict,
    // et la phrase distingue trois cas (n jours rendus / 0 rendu / rien changé).
    // 02.09.2026, agents — assertion ajustée à la réparation : on cherche
    // désormais l'APPEL (`verwaltungRepository.urlaubStornieren`) et non le
    // simple mot, car un COMMENTAIRE plus bas dans l'écran nomme encore la
    // fonction (« ses jours au compte via urlaubStornieren, déjà branché
    // dans setStatus ») et ferait un faux positif. Ce qui est mesuré est
    // inchangé : la phrase ne peut pas être écrite avant que l'écriture ait
    // rendu son verdict.
    // 27.10.2026 · R3.2 : la suite vit dans modules/abwesenheit/wirkung.js ;
    // la phrase y est composée APRÈS l'appel attendu, et App.jsx la reçoit.
    const W = readFileSync(new URL("../../abwesenheit/wirkung.js", import.meta.url), "utf8");
    const appel = W.indexOf("await verwaltungRepository.urlaubStornieren(");
    const i = W.indexOf("Antrag storniert — Tage zurückgebucht");
    expect(i, "la phrase existe bien").toBeGreaterThan(0);
    expect(appel, "la promesse est faite APRÈS que le retour soit connu").toBeGreaterThan(0);
    expect(appel).toBeLessThan(i);
    expect(APP, "l'écran annonce ce que la suite a rendu").toContain("if(w.storno)stornoSatz=w.storno.satz;");
  });

  it("KETTE RÉPARÉ — l'échec d'écriture du compteur atteint l'humain, pas seulement la console", () => {
    // AVANT (mesure du 02.09) — App.jsx : `.catch(e=>console.warn("[urlaub] …", e))`
    // et rien d'autre. Hors ligne, ou sur un 401, le congé était approuvé à
    // l'écran et le compte n'avait pas bougé — sans un mot.
    // MAINTENANT — l.5372 et l.5526 : le `console.warn` est doublé d'un
    // `toast(…, "err")` qui NOMME ce qui n'a pas eu lieu. A7 tenu.
    // 27.10.2026 · R3.2 : le bloc d'échec de la suite (wirkung.js) parle par
    // `sage` — le toast de l'écran qui l'appelle.
    const W = readFileSync(new URL("../../abwesenheit/wirkung.js", import.meta.url), "utf8");
    const v = W.indexOf('console.warn("[urlaub] Verbuchung"');
    expect(W.slice(v, W.indexOf("return", v)), "Verbuchung : l'échec atteint l'humain").toMatch(/sage\(/);
    expect(W).toContain("Rückbuchung fehlgeschlagen — das Konto wurde NICHT geändert");
    expect(W).toContain('console.warn("[urlaub] Storno"');
  });
});

// ============================================================
//  ⑥ LE MESSAGE D'ERREUR QUI MENT
// ============================================================
describe("R04 · A5 — ce que `urlaubFehler` répond aux bords", () => {
  it("mesure de contrôle : un vrai négatif est bien refusé, et un compte vide passe", () => {
    expect(urlaubFehler({ anspruch: -1 })).toBe("Werte dürfen nicht negativ sein");
    expect(urlaubFehler({ anspruch: "", genommen: "", uebertrag: "" })).toBeNull();
    expect(urlaubFehler({ anspruch: 0, genommen: 0, uebertrag: 0 })).toBeNull();
  });

  it("RÉPARÉ — « 12,5 », la virgule allemande, se fait refuser pour la VRAIE raison", () => {
    // AVANT (mesure du 02.09) — logic.js : `!(+v >= 0)` seul. `+"12,5"` vaut NaN
    // et `NaN >= 0` est faux : on demandait à la Verwaltung de retirer un signe
    // moins qu'elle n'avait jamais tapé, et le mensonge partait dans les six
    // langues. MAINTENANT — l.720 : `Number.isFinite(+v)` passe en premier et
    // nomme l'empêchement ; l.721 ne parle de signe que pour un vrai négatif.
    const f = urlaubFehler({ genommen: "12,5" });
    expect(f, "un message d'erreur qui nomme le vrai empêchement").not.toBe("Werte dürfen nicht negativ sein");
    expect(f, "et qui refuse tout de même la saisie").toBeTruthy();
    expect(f, "en disant quoi faire : un point, pas une virgule").toMatch(/Komma|Zahl/);
  });
});

// ============================================================
//  ⑦ LE CONGÉ À CHEVAL SUR L'ANNÉE — RÈGLE TRANCHÉE PAR LE PROPRIÉTAIRE : ON COUPE
//    AU 31.12. Le droit de l'année du compte ne porte que SES jours ; les
//    autres partent dans `konto.genommenJahre` (repository.js l.588-608).
//    ⑦bis mesure ce que cette poche est devenue.
// ============================================================
describe("R04 · A12 — une absence à cheval sur le 31.12", () => {
  it("mesure de contrôle : les jours ouvrés des deux années sont bien comptés", async () => {
    const r = await verwaltungRepository.urlaubVerbuchen({
      maId: "P-R04-JAHR", antragId: "A-R04-JAHR", von: "2026-12-28", bis: "2027-01-08", akteur: "Verwaltung",
    });
    // 28–31.12 (lun–jeu) + 01.01 (ven) + 04–08.01 (lun–ven) = 10 jours ouvrés
    expect(r.tage).toBe(10);
  });

  it("RÉPARÉ (règle de le propriétaire) — le droit 2026 ne porte que ses quatre jours de décembre", async () => {
    // `urlaubKonto[maId]` est UN seul enregistrement : `jahr` n'est qu'une
    // étiquette, jamais une clé. Un congé du 28.12.2026 au 08.01.2027 retirait
    // ses DIX jours du droit 2026, dont six qui appartiennent à 2027.
    // 02.09.2026 — RÈGLE TRANCHÉE : on coupe au 31.12. Les six jours de
    // janvier quittent le droit du compte et attendent dans `genommenJahre`.
    const r = await verwaltungRepository.urlaubVerbuchen({
      maId: "P-R04-JAHR2", antragId: "A-R04-JAHR2", von: "2026-12-28", bis: "2027-01-08", akteur: "Verwaltung",
    });
    expect(r.konto.genommen, "le droit 2026 ne porte que ses quatre jours de décembre").toBe(4);
    expect(r.konto.genommenJahre, "et les six de janvier sont mis de côté, pas perdus").toEqual({ 2027: 6 });
    // et le storno rend chaque jour à SON année.
    const s = await verwaltungRepository.urlaubStornieren({
      maId: "P-R04-JAHR2", antragId: "A-R04-JAHR2", akteur: "Verwaltung", grund: "Banc: geprüfte Löschung" });
    expect(s.konto.genommen, "les quatre de décembre reviennent au droit 2026").toBe(0);
    expect(s.konto.genommenJahre, "et la poche 2027 se vide d'autant").toEqual({ 2027: 0 });
  });

  // ⑦bis — 03.09.2026. LA POCHE QUE PERSONNE N'OUVRAIT — RÉPARÉE.
  // Le défaut, mesuré ce matin : la coupe au 31.12 déplaçait six jours PRIS
  // dans un champ que rien ne lisait (`genommenJahre` n'apparaissait qu'en
  // écriture, et AUCUNE lecture n'existait dans tout `src/`). Le Mitarbeiter
  // avait pris 10 jours ; son solde disait 20 sur 24 en 2026, puis 24 sur 24
  // en 2027. C'était de l'argent, et la règle du passage d'année n'était pas
  // tranchée. 03.09.2026 — LE PROPRIÉTAIRE TRANCHE (Q22) : la poche se replie au
  // passage d'année. La preuve se retourne en `it`.
  it("RÉPARÉ (Q22) — les six jours mis de côté ouvrent le compte 2027 à genommen 6", async () => {
    const r = await verwaltungRepository.urlaubVerbuchen({
      maId: "P-R04-JAHR3", antragId: "A-R04-JAHR3", von: "2026-12-28", bis: "2027-01-08", akteur: "Verwaltung",
    });
    expect(r.tage, "dix jours ouvrés réellement pris").toBe(10);
    expect(r.konto.genommen, "le droit 2026 ne porte que ses quatre jours").toBe(4);
    expect(r.konto.genommenJahre).toEqual({ 2027: 6 });
    // La Verwaltung fait passer la fiche à 2027 — la porte manuelle.
    const k2027 = await verwaltungRepository.urlaubSpeichern("P-R04-JAHR3",
      { anspruch: 24, genommen: 0, uebertrag: 0, jahr: 2027 }, "Verwaltung");
    expect(k2027.jahr).toBe(2027);
    expect(k2027.genommen, "le compte 2027 ouvre AVEC les six jours de janvier").toBe(6);
    expect(k2027.genommenJahre["2027"], "et la poche 2027 est vidée — elle ne se replie pas deux fois").toBe(0);
    expect(k2027.genommenJahre["2026"], "les quatre jours de 2026 restent écrits : la coupe au 31.12 tient").toBe(4);
    expect(urlaubRest(k2027, new Date("2027-02-02T09:00:00")),
      "six jours de janvier déjà pris : le solde 2027 vaut 18 sur 24").toBe(18);
  });

  it("Q22 — le passage d'année laisse SA ligne au Verlauf, distincte de la correction manuelle", async () => {
    await verwaltungRepository.urlaubVerbuchen({
      maId: "P-R04-JAHR4", antragId: "A-R04-JAHR4", von: "2026-12-28", bis: "2027-01-08", akteur: "Verwaltung",
    });
    await verwaltungRepository.urlaubSpeichern("P-R04-JAHR4",
      { anspruch: 24, genommen: 0, uebertrag: 0, jahr: 2027 }, "Chefin");
    const spuren = await spurenFuer("P-R04-JAHR4");
    const w = spuren.find((e) => e.aktion === "urlaub_jahreswechsel");
    expect(w, "le passage d'année déplace des jours de congé sans témoin").toBeTruthy();
    // n°159 : « Chefin » est un MOT DE RÔLE — il rejoint sa vraie colonne,
    // il n'usurpe pas la place d'une personne. La trace porte donc un qui.
    expect(w.rolle).toBe("Chefin");
    expect(w.vorher, "l'année quittée et son compteur").toContain("2026");
    expect(w.nachher, "l'année ouverte et son compteur").toContain("2027");
    expect(w.details.uebernommen, "combien de jours ont changé d'année").toBe(6);
  });

  it("Q22 — la reprise est IDEMPOTENTE : réenregistrer 2027 ne recompte pas les six jours", async () => {
    await verwaltungRepository.urlaubVerbuchen({
      maId: "P-R04-JAHR5", antragId: "A-R04-JAHR5", von: "2026-12-28", bis: "2027-01-08", akteur: "Verwaltung",
    });
    await verwaltungRepository.urlaubSpeichern("P-R04-JAHR5",
      { anspruch: 24, genommen: 0, uebertrag: 0, jahr: 2027 }, "Verwaltung");
    // la Verwaltung rouvre la fiche et corrige l'Anspruch, rien d'autre.
    const k = await verwaltungRepository.urlaubSpeichern("P-R04-JAHR5",
      { anspruch: 26, genommen: 6, uebertrag: 0, jahr: 2027 }, "Verwaltung");
    expect(k.genommen, "pas 12 : la poche vidée ne se replie pas une seconde fois").toBe(6);
    expect(urlaubRest(k, new Date("2027-02-02T09:00:00"))).toBe(20);
  });

  it("Q22 — la porte de PREMIÈRE LECTURE ouvre la poche sans passer par le formulaire", async () => {
    await verwaltungRepository.urlaubVerbuchen({
      maId: "P-R04-JAHR6", antragId: "A-R04-JAHR6", von: "2026-12-28", bis: "2027-01-08", akteur: "Verwaltung",
    });
    const u = await verwaltungRepository.urlaubJahrUebernehmen("P-R04-JAHR6", 2027, "System");
    expect(u.uebernommen, "six jours repris à l'ouverture de 2027").toBe(6);
    expect(u.konto.jahr).toBe(2027);
    expect(u.konto.genommen).toBe(6);
    expect(u.konto.genommenJahre["2026"], "l'année quittée garde ses quatre jours par écrit").toBe(4);
    // appelée cent fois, elle n'écrit qu'une fois — pas un Verlauf par ouverture d'écran.
    const encore = await verwaltungRepository.urlaubJahrUebernehmen("P-R04-JAHR6", 2027, "System");
    expect(encore.uebernommen).toBe(0);
    const w = (await spurenFuer("P-R04-JAHR6")).filter((e) => e.aktion === "urlaub_jahreswechsel");
    expect(w.length, "une seule ligne de passage d'année").toBe(1);
  });

  it("Q22 — un compte SANS poche n'est pas touché : aucun genommen saisi n'est écrasé", async () => {
    await verwaltungRepository.urlaubSpeichern("P-R04-JAHR7",
      { anspruch: 24, genommen: 5, uebertrag: 0, jahr: 2026 }, "Verwaltung");
    const k = await verwaltungRepository.urlaubSpeichern("P-R04-JAHR7",
      { anspruch: 24, genommen: 2, uebertrag: 0, jahr: 2027 }, "Verwaltung");
    expect(k.genommen, "la saisie fait foi quand il n'y a rien à reprendre").toBe(2);
    const u = await verwaltungRepository.urlaubJahrUebernehmen("P-R04-JAHR7", 2028, "System");
    expect(u.uebernommen).toBe(0);
    expect(u.konto.jahr, "sans poche, la porte de lecture n'écrit rien du tout").toBe(2027);
  });
});

// ============================================================
//  ⑧ 03.09.2026 — LES DEUX ÉCRITURES MUETTES QUI RESTAIENT.
//  `agenten-spur-stille-schreibungen` nommait dix-huit décisions sans témoin ;
//  deux appartiennent à ce module — `medizinischOeffnen` (qui écrit le journal
//  DSGVO des accès) et `funktionenSetzen` (qui pilote le blocage `planbar`).
//  LE PROPRIÉTAIRE TRANCHE : la trace se pose. Ces bancs montent la garde.
// ============================================================
describe("R04 · A13 — les deux écritures muettes de la Verwaltung", () => {
  it("Q-muet — `funktionenSetzen` dit ce qu'il retire, et à qui", async () => {
    await verwaltungRepository.funktionenSetzen("P-R04-FKT", ["150 SA", "200 ARB"], "Verwaltung");
    await verwaltungRepository.funktionenSetzen("P-R04-FKT", ["200 ARB"], "Verwaltung");
    const spuren = (await spurenFuer("P-R04-FKT")).filter((e) => e.aktion === "funktionen_gesetzt");
    expect(spuren.length, "retirer « 150 SA » sort un homme de ses Schichten : sans témoin").toBe(2);
    const zweite = spuren[0];   // le lecteur du Verlauf rend le plus récent d'abord
    expect(zweite.vorher, "l'avant manque").toContain("150 SA");
    expect(zweite.nachher, "l'après manque").toBe("200 HELFER");
    expect(zweite.details.mitarbeiterId).toBe("P-R04-FKT");
  });

  it("Q-muet — `medizinischOeffnen` trace QUI a ouvert et SUR QUI, jamais QUOI", async () => {
    const typ = await verwaltungRepository.dokumentTypSpeichern({
      name: "P-R04 Attest", kategorie: "medizinisch", voraussetzungFuerFunktionen: [],
    });
    const dok = await verwaltungRepository.dokumentSpeichern({
      mitarbeiterId: "P-R04-MED", typId: typ.id, ausstellungsdatum: "2026-01-05",
      fname: "attest-dr-mueller.pdf",
    });
    await verwaltungRepository.medizinischOeffnen({ dokumentId: dok.id, akteur: "Verwaltung" });
    const spuren = (await spurenFuer("P-R04-MED")).filter((e) => e.aktion === "medizinisch_geoeffnet");
    expect(spuren.length, "une lecture médicale sans une ligne au Verlauf").toBe(1);
    // n°159 : « Verwaltung » est un mot de RÔLE, il va dans sa colonne.
    expect(spuren[0].rolle).toBe("Verwaltung");
    expect(spuren[0].ref.dokumentId).toBe(dok.id);
    expect(spuren[0].vorher, "le compteur d'accès avant").toBe("0");
    expect(spuren[0].nachher, "et après").toBe("1");
    // n°403 / Art. 9 DSGVO : le Verlauf est relu par d'autres rôles — le
    // CONTENU n'y entre pas. Ni le nom du fichier, ni le nom du type.
    const texte = JSON.stringify(spuren[0]);
    expect(texte, "le nom du fichier médical a fui dans le Verlauf").not.toContain("attest-dr-mueller");
    expect(texte, "le nom du type médical a fui dans le Verlauf").not.toContain("P-R04 Attest");
  });
});
