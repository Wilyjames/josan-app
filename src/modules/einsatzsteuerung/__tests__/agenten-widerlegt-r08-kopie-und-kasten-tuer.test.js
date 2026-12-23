// ============================================================
//  03.09.2026 — REJEU FONCTIONNEL DE DEUX « REFUTES A LA MESURE » (R08).
//
//  LES CAS REJOUES (bilan du 02.09, « les 39 graves refutes ») :
//    ⓐ « R08 — La copie de semaine ne pose pas une seule question a la porte
//        (Wortlaut 171 et 33). »  REFUS : « ni sortie fausse determinee, ni
//        contournement — la copie est un brouillon. »
//    ⓑ « R08 — Dupliquer un Kasten decale tous les index et n'en previent que
//        le chat : une Bestaetigung verte glisse sur le Kasten voisin. »
//        REFUS : « la sortie annoncee ne se produit pas. »
//  Les deux verdicts ont ete rendus en LISANT `src/legacy/App.jsx`, et le
//  banc qui a suivi (agenten-r08-wochenkopie-und-kasten.test.js) epingle du
//  TEXTE : `expect(copyWeek).toContain('pd.gemeldet="";pd.maId="";')`. Un
//  banc de texte ne dit pas si la porte REFUSE vraiment quelqu'un — il dit
//  que la ligne existe.
//
//  CE QUE CE BANC FAIT DE PLUS. `copyWeek` et `dupB` vivent dans des
//  fermetures React : elles ne s'importent pas. On ne les RECOPIE pas non
//  plus (une copie a la main ment le jour ou la source change) — on
//  EXTRAIT leur source telle quelle et on l'EXECUTE, avec les vraies
//  dependances de la maison : la vraie porte (`darfEingeplantWerden` +
//  `sperrText`), les vraies dates (`revDate` / `weekTagFor` / `dayDate`),
//  le vrai journal (`logEreignis`, garde n158) et le vrai repository de
//  chat. Ce qui est mesure ci-dessous est donc le comportement du code de
//  production, sur un magasin en memoire.
//
//  SCENARIO. Semaine du lundi 24.08.26, un Kasten P-R08-BAUSTELLE, le
//  mercredi 26.08 : P-R08-MA-A (« 100 SI ») et P-R08-MA-OK. P-R08-MA-A a un
//  Urlaub GENEHMIGT du 31.08 au 04.09 — il couvre le mercredi 02.09, jour
//  ou la copie retombe, et PAS le 26.08, jour de la source. C'est donc bien
//  la DATE CIBLE qui doit decider.
//
//  VERDICT RENDU ICI : SAIN (defaut deja repare le 02-03.09, les 245) — et
//  la reparation TIENT, mesuree sur le comportement. Le banc reste comme
//  garde-fou : il rougira le jour ou la copie ou la duplication cesseront
//  d'interroger la porte, meme si la ligne de code reste ecrite.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { kontingentWocheSperre } from "../../../lib/planung/kontingentDurchgehend.js";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { MEM, setDemo, sGet, sSet, sSeriell } from "../../../lib/storage.js";
import { setVerlaufAkteur, logEreignis, verlaufListe } from "../../../lib/verlauf.js";
import { clean } from "../../../lib/format.js";
import { revDate, weekTagFor, dateLabel, dayDate } from "../../../lib/dates.js";
import { emptyBlock, weekEinsaetze, blockMitNeuenSids, wocheMitNeuenSids,
  setDurchfuehrung } from "../../../lib/woche.js";
// 28.09.2026 · A5 (F1, clause 219) — `dupB` REINDEXE desormais les magasins
// que la suppression reindexait deja, et `copyWeek` pose des identites neuves.
// Les deux fonctions de production ont donc gagne des dependances : sans
// elles, la source levait « wocheMitNeuenSids is not defined » et les douze
// cas de ce banc etaient rouges — le banc mesurait un code qu'il ne pouvait
// plus executer. Aucune assertion n'est affaiblie ; le monde grandit.
import { nachDuplikationReindexieren, DUPLIKATION_PIPE_SPEICHER,
  DUPLIKATION_SCHICHT_SPEICHER } from "../../../lib/baustelleCascade.js";
// 06.11.2026 · R1 / ZF-06 bis (B.r1) — `dupB` décale aussi state:ist/anwesen/psaq
// (`ZEILE_EINSATZ_SPEICHER`) et rafraîchit l'écran par `setIst`/`setAnwesen`/`setPsaq`
// (props de PlanEdit). Le monde grandit ; aucune assertion n'est affaiblie.
import { ZEILE_EINSATZ_SPEICHER } from "../../../lib/schichtSpeicher.js";
// 28.10.2026 · EXT-26 (3.5.4, Listen-Wache) — `dupB` ecrit la reindexation
// par `duplikationSchreiben` (les cles de state:ln que le decalage retire
// s'annoncent ; sinon trg_19_app_state_listen_wache refuse). C'est une
// dependance de plus de la source evaluee : sans elle, `dupB` levait
// « duplikationSchreiben is not defined » dans l'IIFE, son `catch` l'avalait
// et le LN du voisin ne suivait plus (SAIN l.509 rouge). Aucune assertion
// n'est affaiblie ; la vraie porte est injectee telle quelle.
import { duplikationSchreiben } from "../../../lib/duplikationSchreiben.js";
// 28.10.2026 · EXT-26 (Hotfix 3.5.4.1) — `dupB` verifie avant et apres la
// question que la semaine de l'ecran est encore celle du magasin
// (`wocheNochFrisch`) ; la vraie porte est injectee (le banc ne range pas sa
// semaine au magasin : rien a contredire, le geste continue comme mesure).
// 28.10.2026 · EXT-26 (3.5.5) — `dupB` ne decale plus les magasins qu'APRES
// l'ecriture de la semaine telle qu'annoncee (`duplikatGespeichert`). Le banc
// n'a pas de file d'ecriture : `mut` change `week` en place ; la vraie
// fonction est injectee avec une ecriture « faite » qui relit CETTE semaine
// (le verdict reste le sien : la copie doit etre a bi+1, le reste inchange).
import { wocheNochFrisch, DUPLIZIEREN_VERALTET, kastenKennungen, duplikatGespeichert, DUPLIKAT_NICHT_NACHGEZOGEN, duplikatAnlegen } from "../../../lib/duplikationFrisch.js";
// 29.10.2026 · K4-DUPLIKAT-KOLLISION — `dupB` ECRIT la copie AVANT l'ecran et
// les magasins (`duplikatAnlegen`, deux postes a la fois : un seul passe).
// Le banc n'a pas de magasin de semaine : la VRAIE fonction est injectee avec
// une ecriture qui relit CETTE semaine (copie) et rend la semaine ecrite ;
// `dupB` la pose a l'ecran par `mut`, comme en production. Aucune assertion
// n'est affaiblie : la copie, la porte des noms et la reindexation restent
// celles de la source executee.
import { darfEingeplantWerden, sperrText } from "../logic.js";
import { chatRepository } from "../../chat/repository.js";
// 03.09.2026 (rejeu des « refutes ») — le magasin des Bestaetigungen est
// desormais une dependance de `dupB` : il entre au banc comme les autres.
import { bestaetigungRepository } from "../../bestaetigung/repository.js";
// R3.3 (Koordinator-Entscheid a) : `dupB` fragt vor dem Duplizieren, ob die
// Kopie ans Ende muss. Die ECHTE Funktion wird injiziert ; ohne Dokumente im
// Magasin bleibt es beim Einschieben dahinter — genau der Weg, den R08 misst.
import { kastenDuplikatZiel, DUPLIKAT_ANS_ENDE_HINWEIS } from "../../ln/kastenNummern.js";
import { kopieDurchDieTuer } from "../../../lib/kopieTuer.js";
import { ausDerZeile } from "../../../lib/schichtSpuren.js";
import { zeilenIdsVergeben, reihenfolgeFuerKopie } from "../../../lib/wochenplanZeilen.js";

const APP = readFileSync(path.join(process.cwd(), "src", "legacy", "App.jsx"), "utf8");

/** 16.10.2026 · BUGS-947 (train 2) — LA GARDE DE DOUBLE-COPIE EXISTE-T-ELLE ?
 *  Le cas qui la mesure ne se joue que la ou elle est ecrite : sur un arbre
 *  qui ne la porte pas, l'exiger serait mesurer le code d'un autre lot au
 *  lieu du mien, et le banc rougirait pour un manque qui n'est pas un defaut. */
const HAT_KOPIER_GARDE = APP.includes("if(kopierRef.current===tag)return nd;");

/** La source d'une fonction du plan, prise VERBATIM entre deux ancres. */
function quelltext(debut, fin) {
  const a = APP.indexOf(debut);
  expect(a, `ancre introuvable : ${debut}`).toBeGreaterThan(-1);
  const b = APP.indexOf(fin, a);
  expect(b, `ancre de fin introuvable : ${fin}`).toBeGreaterThan(a);
  // 07.10.2026 (Wortlaut 435) : le commentaire qui annonce `delB` se pose
  // entre les deux fonctions. Les lignes `//` de queue sont retirees avant
  // le `;` final, sinon la source evaluee se terminait par `};` + commentaire.
  return APP.slice(a + debut.length, b).replace(/(\s*\/\/[^\n]*)+\s*$/, "").trim().replace(/;$/, "");
}

/** La fonction de production, RENDUE APPELABLE : sa source est evaluee avec
 *  les dependances nommees. Rien n'est reecrit — si App.jsx change, c'est le
 *  nouveau code qui tourne ici. */
function ausApp(debut, fin, deps) {
  const noms = Object.keys(deps);
  const fabrik = new Function(...noms, `"use strict"; return (${quelltext(debut, fin)});`);
  return fabrik(...noms.map((n) => deps[n]));
}

const MA_GESPERRT = "P-R08-MA-A";
const MA_OK = "P-R08-MA-OK";

/** L'effectif, les conges : le contexte que l'ecran donne a la porte. */
const KONTEXT = {
  stammdaten: { mitarbeiter: [
    { id: "p-r08-a", name: MA_GESPERRT }, { id: "p-r08-ok", name: MA_OK }] },
  // Urlaub GENEHMIGE du 31.08 au 04.09 : il couvre le mercredi 02.09 (la
  // cible de la copie) et PAS le mercredi 26.08 (la source).
  antraege: [{ id: "p-r08-u1", mitarbeiterId: "p-r08-a", name: MA_GESPERRT,
    typ: "urlaub", status: "genehmigt", von: "2026-08-31", bis: "2026-09-04" }],
  maDokumente: [], dokumentTypen: [], verfuegbarkeit: {}, maFunktionen: {},
};
/** La porte de l'ecran (`tuerFuerName`), telle que PlanEdit la fabrique. */
const tuerFuerName = (name, datum, funktion) => darfEingeplantWerden(
  ((KONTEXT.stammdaten.mitarbeiter || []).find((m) => clean(m.name) === clean(name)) || null),
  { datum, funktion, name }, KONTEXT);

/** Semaine du lundi 24.08.26 : UN Kasten, le mercredi, deux personnes. */
function KW35() {
  const b = emptyBlock();
  b.titles[2] = "P-R08-BAUSTELLE";
  b.rechnr = "26010";
  b.days[2] = { ...b.days[2], uhrzeit: "07:00-15:00", kunde: "P-R08-KUNDE",
    anr: "A-4711", status: "Durchgeführt", kritisch: "JA", shareId: "SH-2026-0001" };
  for (const nm of [MA_GESPERRT, MA_OK]) {
    const row = { perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) };
    row.perDay[2] = { funktion: "100 SI", gemeldet: nm, abgerechnet: "", auto: "", maId: "" };
    b.pers.push(row);
  }
  return { tag: weekTagFor(new Date(2026, 7, 24).toISOString()),
    monday: new Date(2026, 7, 24).toISOString(), blocks: [b] };
}

/** `logEreignis` part sans `await` dans App.jsx (`.catch(()=>{})`) : on
 *  laisse la boucle rendre la main avant de relire le journal. */
const spurenAbwarten = () => new Promise((r) => setTimeout(r, 0));
/** 03.09.2026 (rejeu des « refutes ») — `dupB` lance DEUX decalages sans les
 *  attendre (chat, puis conf2, chacun `.catch(...)`), et le magasin des
 *  Bestaetigungen serialise ses ecritures : un seul tour de boucle ne suffit
 *  pas pour relire ce qu'il vient d'ecrire. */
const magasinAbwarten = async () => { for (let i = 0; i < 12; i++) await new Promise((r) => setTimeout(r, 1)); };
/** Un SECOND Kasten le meme mercredi, avec la meme personne : le cas ordinaire
 *  d'une equipe qui revient sur deux Baustellen la meme semaine. */
function zweiterKasten() {
  const b = emptyBlock();
  b.titles[2] = "P-R08-BAUSTELLE-2";
  b.days[2] = { ...b.days[2], uhrzeit: "16:00-20:00", kunde: "P-R08-KUNDE-2" };
  const row = { perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) };
  row.perDay[2] = { funktion: "100 SI", gemeldet: MA_OK, abgerechnet: "", auto: "", maId: "" };
  b.pers.push(row);
  return b;
}
const namen = (block) => (block.pers || []).map((p) => clean(p.perDay[2].gemeldet)).filter(Boolean);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur(null);
});

// ============================================================
//  ⓐ LA COPIE DE SEMAINE
// ============================================================
describe("R08 rejoue · copyWeek, EXECUTE avec la vraie porte", () => {
  /** Monte `copyWeek` depuis App.jsx et le fait tourner sur un etat reel. */
  function bank({ doppelt = false } = {}) {
    let d = { weeks: [KW35()] };
    const toasts = []; const persiste = []; let wi = -1;
    // 16.10.2026 · BUGS-947 (train 2) — LA COPIE A GAGNE UNE GARDE DE
    // DOUBLE-CLIC, et c'est un `useRef` de la fermeture React : la source
    // levait « kopierRef is not defined » et les six cas de ce describe
    // etaient rouges — le banc mesurait un code qu'il ne pouvait plus
    // executer. Le ref est NEUF a chaque banc, comme au premier rendu de
    // l'ecran ; la premiere copie passe donc exactement comme avant, et
    // aucune assertion n'est affaiblie. Ce que la nouvelle forme GARDE est
    // mesure a part, plus bas (« la meme semaine copiee deux fois »).
    const kopierRef = { current: null };
    const copyWeek = ausApp("const copyWeek=", "const loadFile=(f)=>{", {
      // `doppelt` imite l'invocation DOUBLE d'un updateur React : le mode
      // strict appelle `fn` deux fois avec le MEME etat, et les effets de bord
      // de `copyWeek` (persistAll, setWi, toast) vivent DANS l'updateur.
      setData: (fn) => { const avant = d; d = fn(avant); if (doppelt) d = fn(avant); },
      revDate, weekTagFor, dateLabel, clean, sperrText, logEreignis, kopieDurchDieTuer,
      // 28.09.2026 · A5 — la copie de semaine pose des `sid` NEUFS.
      wocheMitNeuenSids,
      // 08.10.2026 · Wortlaut 455, lot E : la copie donne a chaque ligne son
      // id stable et emporte l ordre retenu. Les deux portes de production
      // sont injectees telles quelles, sinon la source levait « is not defined ».
      zeilenIdsVergeben, reihenfolgeFuerKopie,
      kopierRef, verankerRef: { current: null },
      // 22.11.2026 (HF Planung nach Vertrag, 5) — `copyWeek` consulte `kontingentWocheSperre` AVANT de poser
      // la semaine copiee (cle planung:vertrag_kontingent_monat_1122). La VRAIE porte est injectee telle
      // quelle : cle eteinte (ce banc), elle rend "" sans rien lire — les mesures restent celles d hier.
      kontingentWocheSperre,
      JAHR_MIN: 2000, JAHR_MAX: 2099,
      tt: (x) => x,
      toast: (msg, art) => toasts.push({ msg, art }),
      // 05.09.2026 (verificateur) — LE DOUBLE DOIT RESSEMBLER A L'ORIGINAL.
      // `persistAll` est ASYNCHRONE en production, et `copyWeek` s'en sert
      // comme tel : `persistAll(nd).catch(…)` (App.jsx l.1313 — la copie qui
      // echoue doit le DIRE, pas mourir en silence). Le double rendait le
      // resultat de `push`, un NOMBRE : les six mesures de ce banc tombaient
      // sur « persistAll(...).catch is not a function » avant d'avoir rien
      // mesure. Il rend desormais une promesse, comme la vraie porte.
      persistAll: (nd) => { persiste.push(nd); return Promise.resolve(); },
      setWi: (i) => { wi = i; },
      // 16.10.2026 (BUGS-947 L01) — `copyWeek` a gagne une GARDE
      // D'IDEMPOTENCE : `kopierRef` retient le `tag` deja copie, et un second
      // passage sur le meme tag ressort sans re-persister (App.jsx l.2729).
      // Sans cette dependance, la source de production levait « kopierRef is
      // not defined » et les six mesures de ce describe etaient ROUGES : le
      // banc mesurait un code qu'il ne pouvait plus executer. Le double est la
      // vraie forme d'un `useRef(null)`, et il est NEUF a chaque `bank()` —
      // chaque cas copie une fois, donc la garde ne doit rien retenir d'un cas
      // precedent. La dependance est servie par la forme abregee kopierRef
      // posee plus haut dans cet objet : UNE clef, la declaration du banc
      // (resolution de fusion 16.10, prescrite par L01 : ses deux clefs en
      // double retirees, la declaration gardee, l adresse gardee ici).
    });
    return { copyWeek, etat: () => d, toasts, persiste, wi: () => wi, kopierRef };
  }

  it("LE FAIT — la porte REFUSE bien P-R08-MA-A le 02.09 (cible) et l'accepte le 26.08 (source)", () => {
    expect(tuerFuerName(MA_GESPERRT, new Date(2026, 7, 26), "100 SI").erlaubt,
      "le 26.08 il n'est pas en conge").toBe(true);
    const u = tuerFuerName(MA_GESPERRT, new Date(2026, 8, 2), "100 SI");
    expect(u.erlaubt, "le 02.09 il l'est").toBe(false);
    expect(sperrText(u.gruende, (x) => x, dateLabel)).toContain("Urlaub genehmigt");
  });

  it("SAIN — la copie VIDE le nom que la porte refuse, et garde le poste ouvert", () => {
    const b = bank();
    b.copyWeek(0, tuerFuerName);
    const ziel = b.etat().weeks.find((w) => w.tag !== KW35().tag);
    expect(ziel, "la semaine cible a bien ete creee").toBeTruthy();
    // L'ETAT DENONCE : P-R08-MA-A pose le 02.09 alors qu'il est en conge.
    expect(namen(ziel.blocks[0]), "le nom refuse est parti, l'autre est reste")
      .toEqual([MA_OK]);
    // Le POSTE, lui, reste : la fonction et la Schicht sont toujours la.
    expect(ziel.blocks[0].pers[0].perDay[2].funktion, "le travail a faire reste").toBe("100 SI");
    expect(ziel.blocks[0].days[2].uhrzeit).toBe("07:00-15:00");
  });

  it("SAIN — l'ecarte est NOMME a l'ecran, avec le motif de la porte (n189)", () => {
    const b = bank();
    b.copyWeek(0, tuerFuerName);
    const t = b.toasts.map((x) => x.msg).join(" | ");
    expect(t).toContain(MA_GESPERRT);
    expect(t, "le motif vient de la porte, pas d'un texte d'ici").toContain("Urlaub genehmigt");
    expect(t, "et l'autre n'est pas denonce").not.toContain(MA_OK);
  });

  it("n158 SAIN — la copie ecrit au Verlauf, et la trace dit qui n'est pas venu", async () => {
    const b = bank();
    b.copyWeek(0, tuerFuerName);
    await spurenAbwarten();
    const spuren = await verlaufListe("plan");
    const ligne = spuren.find((s) => s && s.aktion === "woche_kopiert");
    expect(ligne, "aucun acte sans trace").toBeTruthy();
    expect((ligne.details.abgewiesen || []).map((a) => a.name)).toEqual([MA_GESPERRT]);
    expect(ligne.details.abgewiesen[0].gruende[0].text).toContain("Urlaub genehmigt");
  });

  it("SAIN — sans aucun refus, la copie reporte tout le monde (la porte n'est pas un tamis aveugle)", () => {
    const b = bank();
    // Meme geste, porte ouverte : la contre-preuve du test precedent.
    b.copyWeek(0, () => ({ erlaubt: true, gruende: [] }));
    const ziel = b.etat().weeks.find((w) => w.tag !== KW35().tag);
    expect(namen(ziel.blocks[0])).toEqual([MA_GESPERRT, MA_OK]);
  });

  it("SAIN — l'argent ne suit pas la copie : ni rechnr, ni shareId, ni statut du jour (A11)", () => {
    const b = bank();
    b.copyWeek(0, tuerFuerName);
    const ziel = b.etat().weeks.find((w) => w.tag !== KW35().tag);
    expect(ziel.blocks[0].rechnr, "le numero de facture reste a la semaine vecue").toBe("");
    expect(ziel.blocks[0].days[2].shareId).toBe("");
    expect(ziel.blocks[0].days[2].status).toBe("");
    expect(ziel.blocks[0].days[2].kritisch).toBe("");
  });

  it("SAIN — une semaine cible qui existe deja n'est PAS ecrasee (A6)", () => {
    const b = bank();
    b.copyWeek(0, tuerFuerName);
    const avant = b.etat().weeks.length;
    b.copyWeek(0, tuerFuerName);
    expect(b.etat().weeks.length, "le second clic n'ajoute rien").toBe(avant);
    expect(b.toasts.map((x) => x.msg).join(" | ")).toContain("Zielwoche existiert bereits");
  });

  // 16.10.2026 · BUGS-947 (train 2) — CE QUE LA FORME NEUVE GARDE.
  // `kopierRef` n'est pas un nom de plus a nourrir : c'est une garde, et elle
  // tient quelque chose que A6 juste au-dessus ne tient PAS. A6 mesure deux
  // CLICS (deux updateurs, sur un etat deja copie) ; la garde, elle, repond a
  // l'updateur REJOUE — React appelle `setData(fn)` deux fois avec le meme
  // etat, et les effets de bord de `copyWeek` (persistAll, setWi, toast)
  // vivent DANS `fn`. Sans elle, une seule copie etait persistee DEUX fois et
  // annoncee DEUX fois ; le test A6 restait vert, puisqu'il compte des
  // semaines et non des ecritures.
  it.skipIf(!HAT_KOPIER_GARDE)(
    "CE QUE LA GARDE NEUVE TIENT — l'updateur rejoue ne persiste et n'annonce QU'UNE copie", () => {
      const b = bank({ doppelt: true });
      b.copyWeek(0, tuerFuerName);
      expect(b.etat().weeks, "la semaine cible est bien la, une seule fois").toHaveLength(2);
      expect(b.persiste, "UNE seule ecriture persistee, pas deux").toHaveLength(1);
      expect(b.toasts.filter((t) => String(t.msg).startsWith("Woche kopiert")),
        "UNE seule annonce a l'ecran, pas deux").toHaveLength(1);
      expect(b.kopierRef.current, "et la garde retient le tag qu'elle vient de copier")
        .toBe(b.etat().weeks.find((w) => w.tag !== KW35().tag).tag);
    });
});

// ============================================================
//  ⓑ LA DUPLICATION D'UN KASTEN
// ============================================================
describe("R08 rejoue · dupB, EXECUTE avec la vraie porte", () => {
  /** Le conge couvre CETTE fois le mercredi 26.08 : le clone retombe sur le
   *  MEME jour que sa source, c'est donc ce jour-la qui doit decider. */
  const KONTEXT_TAG = { ...KONTEXT,
    antraege: [{ id: "p-r08-u2", mitarbeiterId: "p-r08-a", name: MA_GESPERRT,
      typ: "krank", status: "genehmigt", von: "2026-08-25", bis: "2026-08-28" }] };
  const tuerAmTag = (name, datum, funktion) => darfEingeplantWerden(
    ((KONTEXT_TAG.stammdaten.mitarbeiter || []).find((m) => clean(m.name) === clean(name)) || null),
    { datum, funktion, name }, KONTEXT_TAG);

  function bank(tuer) {
    const week = KW35();
    const toasts = [];
    const dup = ausApp("const dupB=", "const delB=async(bi,{nurZeile=false}={})=>{", {
      mut: (fn) => { fn(week); },
      // 03.09.2026 (rejeu des « refutes ») — `dupB` a gagne un DEUXIEME
      // decalage : les Bestaetigungen (conf2) suivent desormais les fils de
      // chat. Sans cette dependance, la source de production levait
      // « bestaetigungRepository is not defined » et les quatre cas de ce
      // describe etaient ROUGES : le banc mesurait un code qu'il ne pouvait
      // plus executer. La vraie porte du magasin est injectee telle quelle.
      week, clean, dayDate, dateLabel, sperrText, logEreignis, chatRepository, console, kopieDurchDieTuer, ausDerZeile,
      bestaetigungRepository, kastenDuplikatZiel, DUPLIKAT_ANS_ENDE_HINWEIS,
      // 28.09.2026 · A5 (F1) — les sept cellules du clone recoivent des
      // identites neuves, et les six magasins indexes par position sont
      // reindexes par la MEME porte que la suppression. Le magasin en memoire
      // du banc joue la chaine pour de vrai.
      blockMitNeuenSids, nachDuplikationReindexieren,
      DUPLIKATION_PIPE_SPEICHER, DUPLIKATION_SCHICHT_SPEICHER,
      sGet, sSet, sSeriell, setDurchfuehrung,
      duplikationSchreiben,   // 28.10.2026 · EXT-26 (voir l'import)
      wocheNochFrisch, DUPLIZIEREN_VERALTET,   // 28.10.2026 · EXT-26 3.5.4.1 (voir l'import)
      kastenKennungen, DUPLIKAT_NICHT_NACHGEZOGEN,   // 28.10.2026 · EXT-26 3.5.5 (voir l'import)
      // 29.10.2026 · K4-DUPLIKAT (voir l'import) : l'ecriture relit `week` et rend la semaine avec la copie.
      duplikatAnlegen: (w, bi, pos, kopieBauen) => duplikatAnlegen(w, bi, pos, kopieBauen, {
        schreiben: async (_tag, _w, { ausServer }) => {
          const neu = ausServer(JSON.parse(JSON.stringify(week)));
          return neu ? { gespeichert: true, woche: neu } : { gespeichert: false, abgelehnt: true, woche: null };
        } }),
      duplikatGespeichert: (tag, bi, vorher) => duplikatGespeichert(tag, bi, vorher,
        { abonnieren: (f) => { queueMicrotask(() => f(tag)); return () => {}; }, lesen: async () => week }),
      setLnState: () => {},
      // 16.10.2026 · BUGS-947 (train 2) — ET LE SECOND SYNC DE L'ECRAN.
      // `setHinweise` est un prop de PlanEdit (App.jsx:6937) que le reindex
      // appelle sur la MEME ligne que `setLnState` (App.jsx:8600). Il manquait
      // ici, et son absence ne se voyait NULLE PART : la reference levait dans
      // l'IIFE `(async()=>{...})()` que `dupB` ne attend pas, son `catch`
      // l'avalait, et le banc restait VERT alors que les deux derniers syncs
      // du reindex ne se faisaient pas. Mesure : la sonde a compte 7 appels
      // une fois le nom injecte — la ligne est bien atteinte.
      setHinweise: () => {},
      ZEILE_EINSATZ_SPEICHER, setIst: () => {}, setAnwesen: () => {}, setPsaq: () => {},   // R1 / ZF-06 bis
      // 16.10.2026 · BUGS-947 (train 2) — LE REINDEX PORTE DESORMAIS L'INDEX
      // DE LA SEMAINE, et son absence ne CRIAIT pas : la source levait
      // « wi is not defined » DANS le try du reindex, que la production
      // rattrape par `console.warn("[plan] dup-reindex", e)`. Le banc ne
      // voyait donc pas une erreur mais un RESULTAT FAUX — le LN du Kasten
      // voisin ne suivait plus, et c'est l'assertion F1 qui tombait, trois
      // etages plus loin que la cause. Le monde de ce banc n'a qu'UNE semaine
      // (`week`), son index est donc 0 ; `nachDuplikationReindexieren` ne lit
      // d'ailleurs que `weekTag`, `speicher` et `bi` (baustelleCascade.js:354-359)
      // et ignore ce champ — mais la REFERENCE, elle, doit exister pour que la
      // source s'evalue.
      wi: 0,
      // 04.09.2026, ronde 7 — `dupB` a gagné DEUX dépendances de plus et il est
      // devenu ASYNC : la confirmation `frage()` réclamée par l'audit chat
      // (« la porte RENOMME des fils entiers et son déclencheur n'avait PAS de
      // confirmation, contrairement à delB ») et la garde `nurLesen`. Sans
      // elles, la source de production levait « nurLesen is not defined » et
      // les cinq cas de ce describe étaient rouges : le banc mesurait un code
      // qu'il ne pouvait plus exécuter. On injecte donc le CAS OÙ L'ON
      // CONFIRME — c'est celui que les assertions d'en dessous décrivent ; le
      // refus a son propre cas, juste après.
      nurLesen: false,
      frage: async () => true,
      // 16.10.2026 (BUGS-947 L01, tache tranchee par la fenetre) — la cascade
      // de reindexation recoit desormais l'INDEX DE SEMAINE en plus du
      // `weekTag` : `nachDuplikationReindexieren({weekTag,wi,speicher},bi)`
      // (App.jsx l.8585). Sans cette dependance, la source levait « wi is not
      // defined » DANS la cascade ; l'erreur etait avalee par le `catch` du
      // semis, le banc n'en voyait que la consequence — « le LN du voisin a
      // SUIVI son Kasten » rendait `undefined` — et le motif etait introuvable.
      // Le banc ne monte qu'UNE semaine (`KW35()`), donc son index est 0 —
      // la clef wi est deja posee plus haut dans cet objet : UNE clef
      // (meme resolution de fusion, l adresse App.jsx l.8585 reste ci-dessus).
      tuerFuerName: tuer,
      tt: (x) => x,
      toast: (msg, art) => toasts.push({ msg, art }),
    });
    return { dup, week, toasts };
  }

  it("LE FAIT — la porte refuse P-R08-MA-A le 26.08 (Krank), le jour ou le clone retombe", () => {
    const u = tuerAmTag(MA_GESPERRT, new Date(2026, 7, 26), "100 SI");
    expect(u.erlaubt).toBe(false);
    expect(sperrText(u.gruende, (x) => x, dateLabel)).toContain("Krank");
  });

  it("SAIN — le clone n'emporte pas le nom que la porte refuse", async () => {
    const b = bank(tuerAmTag);
    await b.dup(0);
    expect(b.week.blocks, "le Kasten est bien duplique, juste apres sa source").toHaveLength(2);
    expect(namen(b.week.blocks[0]), "la source n'est PAS touchee")
      .toEqual([MA_GESPERRT, MA_OK]);
    expect(namen(b.week.blocks[1]), "le clone, si").toEqual([MA_OK]);
    expect(b.week.blocks[1].pers[0].perDay[2].funktion, "et le poste reste ouvert").toBe("100 SI");
  });

  it("SAIN — l'ecarte est nomme, avec le motif de la porte", async () => {
    const b = bank(tuerAmTag);
    await b.dup(0);
    const t = b.toasts.map((x) => x.msg).join(" | ");
    expect(t).toContain(MA_GESPERRT);
    expect(t).toContain("Krank");
  });

  it("n158 SAIN — la duplication ecrit au Verlauf (A13)", async () => {
    const b = bank(tuerAmTag);
    await b.dup(0);
    await spurenAbwarten();
    const ligne = (await verlaufListe("plan")).find((s) => s && s.aktion === "kasten_dupliziert");
    expect(ligne, "aucun acte sans trace").toBeTruthy();
    expect(ligne.details.zielBlock).toBe(1);
    expect((ligne.details.abgewiesen || []).map((a) => a.name)).toEqual([MA_GESPERRT]);
  });

  it("SAIN — LA SORTIE ANNONCEE REJOUEE : aucun vert ne glisse sur le clone", async () => {
    // Le grief d'origine : « une Bestaetigung verte glisse sur le Kasten
    // voisin ». On le joue jusqu'au bout avec la vraie fonction de lecture.
    // 03.09.2026 (rejeu des « refutes ») — et desormais par le MAGASIN REEL :
    // la confirmation est posee par `bestaetigungRepository.antwort` (la porte
    // que la cloche du Mitarbeiter appelle), relue par
    // `bestaetigungRepository.list`. L'ancienne version fabriquait un objet
    // `conf2` a la main : elle ne pouvait pas voir le decalage que `dupB`
    // ecrit maintenant dans state:conf2.
    const { wochenStatus, sKey, schnappschuss } = await import("../../bestaetigung/logic.js");
    const b = bank(() => ({ erlaubt: true, gruende: [] }));
    // P-R08-MA-OK a confirme SA Schicht du mercredi sur le Kasten 0.
    const einsatzVorher = weekEinsaetze(b.week).find((e) => e.name === MA_OK);
    await bestaetigungRepository.antwort({ tag: b.week.tag, name: MA_OK,
      schichtKey: sKey(einsatzVorher), status: "bestaetigt", quelle: "app",
      snap: schnappschuss(einsatzVorher, b.week.monday) });
    await b.dup(0);
    await magasinAbwarten();
    const d = await bestaetigungRepository.list(b.week.tag);
    const status = wochenStatus(b.week, d.conf, d.conf2);
    const verts = weekEinsaetze(b.week).filter((e) => (status.get(e.id) || {}).st === "bestaetigt");
    expect(verts, "un seul vert, celui qui a ete signe").toHaveLength(1);
    expect(verts[0].block, "et il est reste sur le Kasten d'origine").toBe(0);
    expect(verts[0].name).toBe(MA_OK);
  });

  // ------------------------------------------------------------
  //  03.09.2026 (rejeu des « refutes ») — LE CAS ORDINAIRE, celui que la
  //  refutation du 02.09 n'avait PAS joue : la MEME personne dans le Kasten
  //  duplique ET dans son VOISIN. C'est la que le splice mordait des deux
  //  cotes — le clone passait vert, le voisin reellement signe retombait
  //  « offen ». Ce banc-ci le rejoue de bout en bout, magasin compris.
  // ------------------------------------------------------------
  it("SAIN — le vert du Kasten VOISIN suit son Kasten quand on duplique celui d'avant", async () => {
    const { wochenStatus, sKey, schnappschuss } = await import("../../bestaetigung/logic.js");
    const b = bank(() => ({ erlaubt: true, gruende: [] }));
    // Un second Kasten, le meme mercredi, avec la meme personne : le cas
    // ordinaire d'une equipe qui revient sur deux Baustellen la meme semaine.
    b.week.blocks.push(zweiterKasten());
    const voisin = weekEinsaetze(b.week).find((e) => e.name === MA_OK && e.block === 1);
    expect(voisin, "le Kasten voisin porte bien une Schicht de P-R08-MA-OK").toBeTruthy();
    await bestaetigungRepository.antwort({ tag: b.week.tag, name: MA_OK,
      schichtKey: sKey(voisin), status: "bestaetigt", quelle: "app",
      snap: schnappschuss(voisin, b.week.monday) });
    await b.dup(0);                       // le clone s'insere en 1, le voisin passe en 2
    await magasinAbwarten();
    const d = await bestaetigungRepository.list(b.week.tag);
    const status = wochenStatus(b.week, d.conf, d.conf2);
    const verts = weekEinsaetze(b.week).filter((e) => (status.get(e.id) || {}).st === "bestaetigt");
    expect(verts, "un seul vert — celui qui a ete signe, et lui seul").toHaveLength(1);
    expect(verts[0].block, "il a SUIVI son Kasten (1 → 2), il n'est pas reste sur le clone").toBe(2);
    expect(verts[0].name).toBe(MA_OK);
    // Et le clone, que personne n'a jamais confirme, reste « offen ».
    const clone = weekEinsaetze(b.week).filter((e) => e.block === 1);
    expect(clone.length, "le clone porte bien des Schichten").toBeGreaterThan(0);
    for (const e of clone)
      expect((status.get(e.id) || { st: "offen" }).st, "aucun vert sur le clone").toBe("offen");
  });

  // ------------------------------------------------------------
  //  28.09.2026 · A5 (F1, clause 219) — LE MEME GRIEF, UN ETAGE PLUS BAS :
  //  LE LEISTUNGSNACHWEIS DU VOISIN.
  //
  //  Le 03.09 avait ferme les deux decalages visibles (chat, Bestaetigungen).
  //  Les six autres magasins indexes par `tag|bi[|d]` ou `b<bi>:t<d>` — LN,
  //  affectations de facture, photos, statut des pieces, controles,
  //  Durchfuehrung — ne bougeaient toujours pas : apres une duplication, le LN
  //  accepte du Kasten voisin se lisait sur le CLONE, et le « nicht
  //  durchgefuehrt » d'un homme coupait la paie d'un autre. Mesure de bout en
  //  bout, magasin compris : rien n'est lu dans le texte du fichier ici.
  // ------------------------------------------------------------
  it("SAIN — le LN et la Durchfuehrung du Kasten VOISIN suivent leur Kasten (F1)", async () => {
    const b = bank(() => ({ erlaubt: true, gruende: [] }));
    b.week.blocks.push(zweiterKasten());
    const tag = b.week.tag;
    // Le Kasten 0 et son voisin 1 portent chacun une piece, le mercredi.
    await sSet("state:ln", { [`${tag}|0|2`]: { fileId: "f-quelle" },
      [`${tag}|1|2`]: { fileId: "f-voisin" } });
    await sSet("state:durchfuehrung", { [`${tag}_p-r08-ma-ok`]:
      { schichten: { "b1:t2:p0": { st: "nein" } } } });
    await b.dup(0);
    await magasinAbwarten();
    const ln = await sGet("state:ln", {});
    expect(ln[`${tag}|0|2`], "la source ne bouge pas").toEqual({ fileId: "f-quelle" });
    expect(ln[`${tag}|2|2`], "le LN du voisin a SUIVI son Kasten (1 → 2)")
      .toEqual({ fileId: "f-voisin" });
    expect(ln[`${tag}|1|2`], "et rien n'est pose sur le clone").toBeUndefined();
    const df = (await sGet("state:durchfuehrung", {}))[`${tag}_p-r08-ma-ok`].schichten;
    expect(df["b2:t2:p0"], "le constat a suivi lui aussi").toEqual({ st: "nein" });
    expect(df["b1:t2:p0"], "le clone n'herite d'aucun constat").toBeUndefined();
    // 16.10.2026 · BUGS-947 (train 2) — ET LE REINDEX N'AVALE RIEN. Son
    // `catch` transforme n'importe quel nom libre manquant en `toast(..., "err")`
    // au lieu d'une erreur : c'est ainsi que `wi` puis `setHinweise` ont
    // disparu sans bruit, l'un en faussant l'assertion trois etages plus haut,
    // l'autre en ne faussant RIEN du tout. Cette ligne nomme la cause a
    // l'endroit de la cause.
    expect(b.toasts.filter((t) => t.art === "err").map((t) => t.msg),
      "le reindex n'a RIEN avale en chemin").toEqual([]);
  });

  it("n158 SAIN — le decalage des Bestaetigungen laisse sa trace au Verlauf", async () => {
    const { sKey, schnappschuss } = await import("../../bestaetigung/logic.js");
    const b = bank(() => ({ erlaubt: true, gruende: [] }));
    b.week.blocks.push(zweiterKasten());
    const voisin = weekEinsaetze(b.week).find((e) => e.name === MA_OK && e.block === 1);
    await bestaetigungRepository.antwort({ tag: b.week.tag, name: MA_OK,
      schichtKey: sKey(voisin), status: "bestaetigt", quelle: "app",
      snap: schnappschuss(voisin, b.week.monday) });
    await b.dup(0);
    await magasinAbwarten();
    const ligne = (await verlaufListe("bestaetigung"))
      .find((s) => s && s.aktion === "bestaetigungen_verschoben");
    expect(ligne, "aucune ecriture de decision sans trace (n158)").toBeTruthy();
    expect(ligne.details.abBlock).toBe(1);
    expect(ligne.details.verschoben).toBeGreaterThan(0);
  });
});
