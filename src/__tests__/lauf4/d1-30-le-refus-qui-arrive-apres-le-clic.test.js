// ============================================================
//  LAUF 4 · D1 · LE REFUS QUI ARRIVE APRÈS LE CLIC —
//  `bestaetigungRepository.zeileEntfernt`, APPELÉE DANS UN BLOC DÉTACHÉ.
//
//  16.10.2026 · ATTRIBUÉ par la coordination, relevé par K2 sans qu'il y
//  touche : « la porte est appelée APRÈS la suppression, dans un bloc
//  asynchrone détaché (`App.jsx:9396-9400`) — l'écran a déjà écrit quand la
//  porte répond, donc un refus ne défait pas le clic. »
//
//  LA COORDINATION A POSÉ L'ORDRE, ET IL EST BON : **mesurer d'abord si le
//  refus EXISTE et où il va. Si la porte ne refuse jamais rien dans ce
//  chemin, il n'y a pas de défaut — seulement une porte appelée pour sa
//  trace, et c'est une bonne nouvelle à écrire, pas un correctif.**
//
//  ─────────────────────────────────────────────────────────────
//  ① RÉPONSE : LE REFUS EXISTE, IL EST ATTEIGNABLE, ET IL A UN NOM.
//
//  Mais PAS celui que la définition du défaut fait attendre. Le refus écrit
//  dans la porte (`refus: "ohne_grund"`) est, lui, INATTEIGNABLE par ce
//  chemin : l'écran garantit un motif non vide sur ses DEUX branches — la
//  question obligatoire avec retour anticipé si le texte est vide, et le
//  littéral `"leere Zeile"` quand la rangée ne porte aucun nom. Ce n'est
//  donc pas là que ça casse.
//
//  CE QUI CASSE EST LA GARDE DE RÔLE, ET ELLE CASSE PARCE QUE **LES DEUX
//  CÔTÉS NE GARDENT PAS LE MÊME DOMAINE** :
//    l'écran   : `if(nurLesen)return;`      → droit d'écrire **`plan`**
//    la porte  : `wache: torWache(...)`     → droit d'écrire **`bestaetigung`**
//  et les deux listes de la matrice ne sont pas les mêmes :
//    plan         = master, chefin, teamleiter, einsatzleiter
//    bestaetigung = master, chefin,             einsatzleiter
//
//  **UN SEUL PROFIL SUR LES QUATORZE TOMBE DANS L'ÉCART : `teamleiter`.**
//  Il passe l'écran, la rangée part, le Verlauf est écrit, le toast dit
//  « Zeile gelöscht » — PUIS la porte lève, dans un bloc que personne
//  n'attend. Le clic n'est pas défait.
//
//  > **DEUX GARDES QUI NE GARDENT PAS LE MÊME DOMAINE NE SE RELAIENT PAS :
//  > ELLES LAISSENT PASSER EXACTEMENT CE QUI SÉPARE LEURS DEUX LISTES. ET
//  > L'ÉCART NE SE VOIT NI DANS L'UNE NI DANS L'AUTRE — IL N'EXISTE QUE
//  > DANS LEUR DIFFÉRENCE.**
//
//  ② ET CE QUE LE REFUS LAISSE DERRIÈRE LUI EST UNE DONNÉE FAUSSE, PAS
//     SEULEMENT UN MESSAGE MANQUÉ. Les Bestätigungen sont clés par POSITION
//     (`b:t:p`). La rangée retirée, celles du dessous remontent d'un cran —
//     mais le décalage de `state:conf2` est le TRAVAIL DE LA PORTE QUI VIENT
//     DE LEVER. Donc les réponses des rangées du dessous **restent sur
//     l'ancienne position et désignent désormais la mauvaise personne.** La
//     maison l'a écrit elle-même en tête du bloc : « un décalage muet serait
//     la faute qu'on répare ». C'est cette faute-là, par la porte de service.
//
//  ③ K2 A RAISON SUR L'ORDRE ET SE TROMPE SUR LE SILENCE — et il faut le
//     dire, parce que la différence change la forme du correctif. Le `catch`
//     existe, il CRIE au journal (`console.warn`) **et il parle à l'homme**
//     (`toast(…, "err")`). Ce n'est donc pas « un refus que personne ne
//     reçoit ». **C'est pire d'une autre manière : ce que l'homme reçoit est
//     FAUX.** On lui parle de NUMÉROTATION et on lui dit de RECHARGER LA
//     PAGE, quand la vérité est « ton rôle n'a pas le droit de toucher aux
//     Bestätigungen » — et recharger ne répare rien, le décalage est écrit.
//
//  > **UN MESSAGE D'ERREUR QUI NOMME LA MAUVAISE CAUSE EST PIRE QU'UN
//  > SILENCE : LE SILENCE LAISSE L'HOMME CHERCHER, LE FAUX MESSAGE LUI DIT
//  > OÙ NE PAS CHERCHER — ET ICI IL LUI PRESCRIT UN GESTE SANS EFFET.**
//
//  ④ POURQUOI MON PROPRE BANC `d1-06` NE L'AVAIT PAS VU, ET C'EST INSTRUCTIF.
//     Il pose son acteur avec `rolle: "Einsatzleiter"` — un champ que la
//     garde ne lit pas : elle lit `drole`. Sans `drole`, « hors session :
//     rien à juger », la garde se TAIT (clause 250 ⑥, l'appelant muet
//     passe). Mes sept clauses ont donc mesuré la porte **sans jamais
//     rencontrer sa garde de rôle.** Le banc était juste et incomplet.
//
//  > **UN BANC QUI POSE UN ACTEUR DANS LE CHAMP QUE LA GARDE NE LIT PAS NE
//  > MESURE PAS UNE PORTE GARDÉE : IL MESURE LA MÊME PORTE SANS SA GARDE, ET
//  > IL PASSE.**
//
//  ⑤ CE BANC NE TRANCHE PAS LA FORME DU CORRECTIF — C'EST À LA
//     COORDINATION, ET `App.jsx` EST GELÉ (train 97 en vol). Il POSE LA
//     MESURE pour que la forme se décide sur des faits.
//
//  ⑥ 15.10.2026 · LA FORME ① A ÉTÉ POSÉE, et deux clauses de ce banc ont
//     changé de verdict avec la source qu'elles lisent — c'est leur travail.
//     ④ s'est INVERSÉE (l'ordre a changé). ⑦, qui promettait de rougir, est
//     restée VERTE : son instrument était trop grossier pour voir sa propre
//     guérison, et elle le dit maintenant chez elle. Le banc qui a exigé la
//     forme en ROUGE puis l'a vérifiée en VERT est `d1-31`.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sGet, sSet } from "../../lib/storage.js";
import { bestaetigungRepository } from "../../modules/bestaetigung/repository.js";
import { wKey } from "../../modules/bestaetigung/logic.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { ALLE_PROFILE, darfSchreiben } from "../../lib/roles.js";

const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
const CONF2_KEY = "state:conf2";
const TAG = "07.12-13.12.26";
const BI = 3;

/** Le corps de `delPersonenZeile`, lu et non cité de mémoire. */
const CORPS = (() => {
  const d = APP.indexOf("const delPersonenZeile=async(bi,pi)=>{");
  return APP.slice(d, APP.indexOf("\n  const ", d + 10));
})();

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  // `Bert` a répondu sur une rangée PLUS BASSE que celle qu'on retire :
  // c'est lui qui se décale, donc lui que le refus abandonne.
  await sSet(CONF2_KEY, {
    [wKey(TAG, "Anna")]: { schichten: { [`b${BI}:t0:p1`]: { st: "bestaetigt" } } },
    [wKey(TAG, "Bert")]: { schichten: { [`b${BI}:t0:p3`]: { st: "bestaetigt" } } },
  });
});
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

const positionsDeBert = async () =>
  Object.keys(((await sGet(CONF2_KEY, {}))[wKey(TAG, "Bert")] || {}).schichten || {});

describe("① L'ÉCART ENTRE LES DEUX GARDES EXISTE, ET IL A UN SEUL NOM", () => {
  it("`teamleiter` écrit `plan` et N'ÉCRIT PAS `bestaetigung`", () => {
    expect(darfSchreiben("plan", "teamleiter", null), "il passe l'écran").toBe(true);
    expect(darfSchreiben("bestaetigung", "teamleiter", null), "et la porte le refuse").toBe(false);
  });

  it("et il est le SEUL des quatorze profils dans cet écart", () => {
    // La liste est IMPORTÉE, jamais recopiée (S-072) : le quinzième profil du
    // jour où il naît sera jugé par cette clause sans qu'on y revienne.
    const ecart = ALLE_PROFILE.filter((r) =>
      darfSchreiben("plan", r, null) && !darfSchreiben("bestaetigung", r, null));
    expect(ecart).toEqual(["teamleiter"]);
  });
});

describe("② LE REFUS N'EST PAS THÉORIQUE : LA PORTE LÈVE POUR CE PROFIL-LÀ", () => {
  it("`teamleiter` : la porte LÈVE, et elle nomme le droit", async () => {
    setVerlaufAkteur({ name: "Tom Teamleiter", drole: "teamleiter" });
    await expect(bestaetigungRepository.zeileEntfernt(TAG, BI, 1, "Störung: doppelt erfasst"))
      .rejects.toThrow(/Berechtigung/);
  });

  it("TÉMOIN CONTRAIRE : `einsatzleiter`, le même geste PASSE", async () => {
    setVerlaufAkteur({ name: "Marek Wolf", drole: "einsatzleiter" });
    const r = await bestaetigungRepository.zeileEntfernt(TAG, BI, 1, "Störung: doppelt erfasst");
    expect(r.refus, "aucun refus").toBeUndefined();
    expect(r.entfernt, "la réponse d'Anna part").toBe(1);
  });

  it("ET L'APPELANT MUET PASSE — c'est le trou de mon propre `d1-06`", async () => {
    // `rolle` n'est pas `drole` : la garde ne lit que le second.
    setVerlaufAkteur({ name: "Marek Wolf", rolle: "Einsatzleiter" });
    const r = await bestaetigungRepository.zeileEntfernt(TAG, BI, 1, "Störung: doppelt erfasst");
    expect(r.refus, "hors session : rien à juger").toBeUndefined();
  });
});

describe("③ CE QUE LE REFUS LAISSE DERRIÈRE LUI EST UNE DONNÉE FAUSSE", () => {
  it("la réponse de Bert RESTE sur l'ancienne position — elle désigne la mauvaise rangée", async () => {
    setVerlaufAkteur({ name: "Tom Teamleiter", drole: "teamleiter" });
    await expect(bestaetigungRepository.zeileEntfernt(TAG, BI, 1, "Störung: doppelt erfasst"))
      .rejects.toThrow();
    // La rangée 1 est partie côté plan (l'écran a déjà `splice`é) ; Bert
    // devrait être remonté de p3 à p2. Il n'a pas bougé.
    expect(await positionsDeBert()).toEqual([`b${BI}:t0:p3`]);
  });

  it("TÉMOIN CONTRAIRE : quand la porte passe, Bert REMONTE d'un cran", async () => {
    setVerlaufAkteur({ name: "Marek Wolf", drole: "einsatzleiter" });
    await bestaetigungRepository.zeileEntfernt(TAG, BI, 1, "Störung: doppelt erfasst");
    expect(await positionsDeBert()).toEqual([`b${BI}:t0:p2`]);
  });
});

describe("④ L'ÉCRAN A DÉJÀ ÉCRIT QUAND LA PORTE RÉPOND", () => {
  it("L'ORDRE S'EST INVERSÉ — la porte précède le `splice` (forme ① posée)", () => {
    // 16.10.2026, AVANT la pose, cette clause mesurait l'ordre FAUTIF, et
    // elle était verte — c'était le défaut :
    //     expect(detache).toBeGreaterThan(splice);
    //     expect(porte).toBeGreaterThan(detache);
    // La forme ① a été posée le 15.10 (`App.jsx:9399-9420`, 22 lignes → 22,
    // zéro insertion, `numstat` 18/18). L'ordre s'est inversé, donc la
    // mesure s'inverse avec lui. Le banc qui l'a exigée en ROUGE puis
    // vérifiée en VERT est `d1-31-la-porte-avant-le-geste`.
    const splice = CORPS.indexOf("w.blocks[bi].pers.splice(pi,1)");
    const detache = CORPS.indexOf("(async()=>{try{");
    const porte = CORPS.indexOf("bestaetigungRepository.zeileEntfernt(");
    expect(splice, "le `splice` est bien dans ce corps").toBeGreaterThan(-1);
    expect(porte, "la porte est appelée AVANT lui").toBeLessThan(splice);
    expect(detache, "le bloc détaché existe toujours, pour la Durchführung")
      .toBeGreaterThan(-1);
    expect(porte, "et la porte parle avant lui").toBeLessThan(detache);
  });

  it("et le motif, lui, N'EST JAMAIS VIDE par ce chemin : `ohne_grund` est inatteignable", () => {
    expect(CORPS, "le littéral de la rangée sans nom").toContain('let zeileGrund="leere Zeile"');
    expect(CORPS, "la question obligatoire").toContain("pflicht:true");
    expect(CORPS, "et le retour anticipé sur texte vide").toContain("if(!zeileGrund)return;");
  });

  it("l'écran garde `plan` (lecture seule), la porte garde `bestaetigung`", () => {
    expect(CORPS, "le seul verrou de l'écran").toContain("if(nurLesen)return;");
    const DEPOT = readFileSync(
      new URL("../../modules/bestaetigung/repository.js", import.meta.url), "utf8");
    expect(DEPOT, "et celui de la porte, sur un AUTRE domaine")
      .toContain('wache: torWache("bestaetigung")');
  });
});

describe("⑤ K2 A RAISON SUR L'ORDRE, ET SE TROMPE SUR LE SILENCE", () => {
  it("le `catch` crie au journal ET parle à l'homme — ce n'est pas un silence", () => {
    const attrape = CORPS.slice(CORPS.indexOf("}catch(e){"));
    expect(attrape, "le journal").toContain("console.warn");
    // La forme exacte serait une mesure fragile (« UNE MESURE QUI EXIGE UNE
    // FORME EXACTE CASSE DÈS QUE LA CHOSE MESURÉE GRANDIT ») : ce qui compte
    // est qu'un toast part, et qu'il part en ERREUR.
    expect(attrape, "un toast part").toContain("toast(");
    expect(attrape, "et il part en erreur, pas en avertissement").toContain('"err"');
  });

  it("⑦ LE DÉFAUT EST GUÉRI — ET CETTE CLAUSE N'A PAS SU LE VOIR TOUTE SEULE", () => {
    // Son titre du 16.10 promettait : « CETTE CLAUSE DOIT ROUGIR LE JOUR OÙ
    // LA FORME EST POSÉE ». La forme a été posée le 15.10, le défaut est
    // guéri — et elle est restée VERTE. Pourquoi, mesuré et non supposé :
    // sa tranche partait du PREMIER `}catch(e){` et courait jusqu'au bout du
    // corps. Il y en a MAINTENANT DEUX, sur deux chemins différents. Elle
    // lisait « Nummerierung » et « neu laden » dans le catch de la
    // Durchführung — qui a le droit de les dire, lui — pendant que le chemin
    // du refus, le seul qu'elle prétendait juger, avait cessé de les dire.
    //
    // > UNE TRANCHE QUI PART D'UN REPÈRE ET COURT JUSQU'À LA FIN NE MESURE
    // > PAS UN CHEMIN : ELLE MESURE TOUT CE QUI SUIT. LE JOUR OÙ UN SECOND
    // > REPÈRE APPARAÎT DERRIÈRE ELLE, ELLE RÉPOND POUR LUI SANS LE DIRE.
    //
    // Elle mesure donc le chemin du refus, et lui seul :
    const porte = CORPS.indexOf("bestaetigungRepository.zeileEntfernt(");
    const refus = CORPS.slice(porte, CORPS.indexOf("w.blocks[bi].pers.splice(pi,1)"));
    expect(refus, "plus d'histoire de numérotation sur ce chemin-là")
      .not.toContain("Nummerierung");
    expect(refus, "plus de rechargement prescrit, qui ne réparait rien")
      .not.toContain("neu laden");
    expect(refus, "et le mot de la porte voyage jusqu'à l'homme").toContain("e.message");
    // Et le catch de la Durchführung garde les siens, légitimement : là, la
    // numérotation EST le sujet, et le rechargement la seule issue honnête.
    const durch = CORPS.slice(CORPS.indexOf("(async()=>{try{"));
    expect(durch, "la numérotation reste le sujet du best-effort")
      .toContain("Nummerierung");
  });
});
