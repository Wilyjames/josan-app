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
//     MESURE pour que la forme se décide sur des faits. La clause ⑦ est le
//     **témoin du défaut** : elle est verte aujourd'hui et **elle DOIT
//     rougir le jour où la forme est posée.** C'est son travail.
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
  it("le `splice` du plan précède l'appel de la porte, dans un bloc DÉTACHÉ", () => {
    const splice = CORPS.indexOf("w.blocks[bi].pers.splice(pi,1)");
    const detache = CORPS.indexOf("(async()=>{try{");
    const porte = CORPS.indexOf("bestaetigungRepository.zeileEntfernt(");
    expect(splice, "le `splice` est bien dans ce corps").toBeGreaterThan(-1);
    expect(detache, "et le bloc détaché aussi").toBeGreaterThan(splice);
    expect(porte, "la porte est appelée APRÈS, dedans").toBeGreaterThan(detache);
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

  it("⑦ TÉMOIN DU DÉFAUT — CETTE CLAUSE DOIT ROUGIR LE JOUR OÙ LA FORME EST POSÉE", () => {
    const attrape = CORPS.slice(CORPS.indexOf("}catch(e){"));
    // Ce que l'homme lit aujourd'hui : une histoire de numérotation, et un
    // geste sans effet (« recharger »). Ce qu'il ne lit jamais : le mot du
    // refus. Les deux ensemble SONT le défaut — pas une exigence.
    expect(attrape, "on lui parle de numérotation").toContain("Nummerierung");
    expect(attrape, "et on lui prescrit un rechargement, qui ne répare rien").toContain("neu laden");
    expect(/Berechtigung|Rolle|Recht/.test(attrape),
      "et le mot du refus ne l'atteint JAMAIS par ce chemin").toBe(false);
  });
});
