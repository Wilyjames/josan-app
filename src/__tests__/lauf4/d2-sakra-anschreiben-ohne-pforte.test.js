// ============================================================
//  LAUF 4 · LOT D2 · « SAKRA ANSCHREIBEN » : LA PORTE QUI VIT DANS UN HOOK
//  (BEFUNDE-M4-K4-POSE.jsonl, ligne 4 — classe A, verdict `defaut-a-jouer`,
//   gravité « integrite », module `ln`, donc D2.)
//
//  K4 a POSÉ le fait et M4 l'a mis en forme avec QUATRE points, sans le
//  jouer : la porte n'a aucune garde (1), deux écritures en vol s'écrasent
//  (2), le rejeu n'est pas neutre (3), l'audit n'a pas de domaine (4). Le
//  verdict dit `defaut-a-jouer` : ce banc le JOUE, et il tranche chaque point
//  par l'exécution ou par la mesure du code d'aujourd'hui (clause 546), pas
//  par relecture du constat.
//
//  CE QU'IL TROUVE, point par point :
//    ④ N'EST PAS UN DÉFAUT. Le constat lit `logEreignis` au site d'appel
//       (hooks.js:772) et conclut « SANS champ domaene ». Mais ce n'est pas
//       `logEreignis` de la bibliothèque : le hook importe celui du module
//       (hooks.js:33), et ce dernier POSE `domaene: "ln"` pour tout le module
//       (managementRepository.js:66-68). Joué sur le vrai magasin : l'acte
//       sort bien dans `verlaufListe("ln")` — la file que l'écran lui-même
//       interroge (hooks.js:131) — et pas dans `"app"`. Le balayage par
//       domaine le retrouve. Point refermé, sans une ligne de code touchée.
//    ① ② ③ SONT RÉELS, et le seuil de leur réparation n'est pas dans ce
//       module. ① le geste n'appelle aucune porte gardée, quand les autres
//       gestes du même hook passent tous par un repository sous
//       `torWache("ln")`. ② l'écrasement a DEUX formes, et la seconde — celle
//       que le constat décrit à l'écran, deux ONGLETS — ne se répare pas par
//       un setter fonctionnel : deux états React distincts écrivent le même
//       miroir, et le dernier gagne. ③ chaque envoi fabrique `uid()` et
//       `new Date()` : deux clics écrivent deux fois le même message.
//
//  POURQUOI CE BANC EST VERT EN PROUVANT TROIS DÉFAUTS. La réparation des
//  trois passe par UN SEUL seuil : `setMsgs`, src/legacy/App.jsx:1975, qui
//  est la seule écriture de `state:msgs` — elle ne prend qu'une VALEUR et
//  double chaque écriture d'un miroir. Tant que ce seuil n'accepte pas une
//  fonction de mise à jour (ou tant que le geste ne passe pas par un
//  repository qui lit-modifie-écrit le magasin), aucun correctif dans
//  `ln/hooks.js` ne peut tenir : la section ③ de ce banc le MONTRE en jouant
//  une mise à jour fonctionnelle sur le seuil recopié ligne pour ligne. D2
//  n'écrit pas dans `App.jsx` sans le jeton de la coordinatrice : le banc
//  fixe donc l'état exact, et la demande de jeton nomme la ligne.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { koerperAb } from "../_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { readFileSync } from "node:fs";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { verlaufListe } = await import("../../lib/verlauf.js");
const { logEreignis } = await import("../../modules/ln/managementRepository.js");

const strip = (s) => s.split("\n").filter((l) => !l.trim().startsWith("//")).join("\n");
const HOOKS_ROH = readFileSync(new URL("../../modules/ln/hooks.js", import.meta.url), "utf8");
const HOOKS = strip(HOOKS_ROH);
const MGMT_REPO = readFileSync(new URL("../../modules/ln/managementRepository.js", import.meta.url), "utf8");
const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");

/** LE SEUIL, recopié de src/legacy/App.jsx:1975 — une VALEUR, et un miroir.
 *  Le vrai `spiegelSchreiben` écrit dans le magasin ; ici il garde ce qu'on
 *  lui donne, ce qui suffit à montrer CE QUE le seuil accepte. */
import { frischerWert } from "../../lib/bugs947/frischerWert.js";

const machSeuil = () => {
  const etat = { wert: [] }, spiegel = { wert: null };
  const setMsgs = (v) => { etat.wert = v; spiegel.wert = v; };
  return { etat, spiegel, setMsgs };
};

/** `sendMitteilung` tel qu'il est écrit (hooks.js:244-250) : il LIT `msgs`
 *  dans `ref.current`, construit, puis écrit une valeur. */
const sendMitteilung = (ref, add) => {
  const { msgs: M, setMsgs: setM } = ref.current;
  if (!setM) return 0;
  if (add.length) setM([...(M || []), ...add]);
  return add.length;
};

const brief = (name, titel) => ({ id: `uid-${name}-${titel}`, name, titel });

beforeEach(() => { for (const k of Object.keys(S.MEM)) delete S.MEM[k]; });

// ------------------------------------------------------------
//  ① LE POINT ④ DU CONSTAT, JOUÉ : L'AUDIT A BIEN SON DOMAINE
// ------------------------------------------------------------
describe("① L'audit de `sakra_angeschrieben` et son domaine", () => {
  it("le hook importe le `logEreignis` DU MODULE, qui pose `domaene: \"ln\"`", () => {
    expect(HOOKS).toContain('import { lnManagementRepository, logEreignis, TANKBELEG_ZUORDNUNG_QK } from "./managementRepository.js";');
    expect(MGMT_REPO).toContain('return logEreignisLib({ domaene: "ln", akteur: "LN-Management", ...e });');
  });

  it("joué sur le vrai magasin : l'acte sort dans `verlaufListe(\"ln\")`, pas dans `\"app\"`", async () => {
    await logEreignis({ aktion: "sakra_angeschrieben", akteur: "LN-Management",
      ref: "17.08-23.08.26|0", details: { baustelle: "P-TEST17", sakra: "T4-MA", anTeam: false } });
    const ln = await verlaufListe("ln");
    expect(ln.filter((e) => e.aktion === "sakra_angeschrieben")).toHaveLength(1);
    expect(ln[0].domaene).toBe("ln");
    expect((await verlaufListe("app")).filter((e) => e.aktion === "sakra_angeschrieben")).toHaveLength(0);
  });

  it("et c'est la file que l'écran LN interroge lui-même", () => {
    // Le point ④ tombe par là : un balayage par domaine le retrouve, et
    // l'écran qui vient de poser l'acte le voit.
    expect(HOOKS).toContain('queryFn: () => lnManagementRepository.verlaufListe("ln")');
  });
});

// ------------------------------------------------------------
//  ② LE POINT ① : LE GESTE NE PASSE PAR AUCUNE PORTE GARDÉE
// ------------------------------------------------------------
describe("② La garde du geste, cherchée dans le code d'aujourd'hui", () => {
  it("`sakraAnschreiben` écrit par le seuil d'écran — et porte désormais SA garde de droit", () => {
    // 17.10.2026 (BUGS-947 · train 4, W1) — RETOURNÉE POUR LE POINT ① : la
    // porte exige rolle et schreibRechte de l'écran et refuse par
    // `darfSchreiben("ln", …)` (même règle que `akzeptanzZurueck`). Les
    // points ② et ③ restent tels que ce banc les joue : l'écriture passe
    // toujours par le seuil d'écran (`sendMitteilung`), pas par un repository.
    const i = HOOKS.indexOf("const sakraAnschreiben = async (e, text, rolle = null, schreibRechte = null) => {");
    expect(i).toBeGreaterThan(0);
    const corps = HOOKS.slice(i, HOOKS.indexOf("\n    };", i));
    expect(corps).toContain("sendMitteilung(e, text)");
    expect(corps).toMatch(/darfSchreiben\(\s*"ln"/);
    expect(corps).not.toMatch(/torWache|Repository\./);
  });

  it("la garde du fichier est `darfSchreiben`, jamais `torWache` — qui reste un commentaire", () => {
    // 17.10.2026 (train 4) — avant ce jour, AUCUNE garde ne vivait ici et
    // cette clause le mesurait. Le point ① est fermé par `darfSchreiben`
    // importé de roles.js ; `torWache` reste aux repositories.
    expect(HOOKS).not.toMatch(/torWache\(/);
    expect(HOOKS).toMatch(/darfSchreiben\(/);
    expect(HOOKS_ROH).toMatch(/\/\/.*torWache/);
  });

  it("TÉMOIN CONTRAIRE : les repositories voisins du module en ont une", () => {
    expect(MGMT_REPO).toMatch(/torWache\(/);
  });
});

// ------------------------------------------------------------
//  ③ LE POINT ② : LES DEUX FORMES DE L'ÉCRASEMENT, ET LE SEUIL
// ------------------------------------------------------------
describe("③ Deux écritures en vol, et où se trouve leur seuil", () => {
  it("PREMIÈRE FORME, un seul onglet : deux appels synchrones, le second écrase", () => {
    const { etat, setMsgs } = machSeuil();
    // `ref.current` n'est pas réaffecté entre deux appels synchrones : les
    // deux lisent le MÊME tableau de départ. C'est le piège que le fichier
    // nomme lui-même (hooks.js, « react writes: two synchronous writes
    // collapse »), corrigé pour la relance groupée (n°199) et non pour le
    // geste unitaire.
    const ref = { current: { msgs: etat.wert, setMsgs } };
    expect(sendMitteilung(ref, [brief("T4-MA", "A")])).toBe(1);
    expect(sendMitteilung(ref, [brief("T14-MA", "B")])).toBe(1);
    expect(etat.wert.map((m) => m.name), "deux construits, un seul survit").toEqual(["T14-MA"]);
  });

  it("le fichier nomme ce piège, et le geste unitaire n'en est pas sorti", () => {
    expect(HOOKS_ROH).toContain("react writes: two synchronous writes collapse");
    const i = HOOKS.indexOf("const sendMitteilung = (e, text, topic = \"ln\") => {");
    expect(koerperAb(HOOKS, i)).toContain("setM([...(M || []), ...add])");
  });

  it("SECONDE FORME, deux onglets : deux états distincts, un seul miroir — le dernier gagne", async () => {
    // C'est la mesure du constat (« deux onglets LN-Management ouverts »). Un
    // setter fonctionnel ne la répare PAS : chaque onglet a son propre état
    // React, et la fonction de mise à jour ne verrait que le sien.
    const depart = [brief("ALT", "X")];
    const A = machSeuil(), B = machSeuil();
    const refA = { current: { msgs: depart, setMsgs: A.setMsgs } };
    const refB = { current: { msgs: depart, setMsgs: B.setMsgs } };
    sendMitteilung(refA, [brief("T4-MA", "A")]);
    sendMitteilung(refB, [brief("T14-MA", "B")]);
    // Le miroir est partagé : les deux écrivent `state:msgs` tour à tour.
    await S.sSet("state:msgs", A.spiegel.wert);
    await S.sSet("state:msgs", B.spiegel.wert);
    const imSpeicher = await S.sGet("state:msgs", []);
    expect(imSpeicher.map((m) => m.name)).toEqual(["ALT", "T14-MA"]);
    expect(imSpeicher.some((m) => m.name === "T4-MA"), "le premier onglet est perdu").toBe(false);
  });

  // ============================================================
  //  16.10.2026 · BUGS-947 · L01 — CE CAS EST RETOURNE, ET C'ETAIT PREVU.
  //
  //  Il ne gardait pas une propriete : il DECRIVAIT UN DEFAUT et NOMMAIT
  //  son remede (« donc le correctif ne peut pas vivre dans ln/hooks.js
  //  seul »). Le seuil est franchi : les neuf enveloppes a miroir de
  //  App.jsx passent par `frischerWert` (src/lib/bugs947/frischerWert.js),
  //  qui RESOUT la mise a jour fonctionnelle avant d'ecrire le miroir, et
  //  redepose le resultat pour que deux appels dans le meme tic
  //  s'enchainent. Un banc qui garde un defaut doit etre retourne le jour
  //  ou le defaut tombe, sinon il defend le defaut.
  //
  //  CE QUI NE CHANGE PAS : le cas ② ci-dessus, deux onglets, reste tel
  //  quel et reste ROUGE DE VERITE — chaque onglet a son propre etat
  //  React, le miroir est partage, le dernier qui ecrit gagne. La
  //  resolution fonctionnelle ne repare QUE les fermetures perimees d'un
  //  MEME onglet, et c'est exactement ce que ce cas-ci mesure maintenant.
  // ============================================================
  it("LE SEUIL EST FRANCHI : `setMsgs` resout la fonction AVANT le miroir", () => {
    const l = (APP.match(/^.*const setMsgs=.*$/m) || [""])[0];
    // ① l'enveloppe resout la mise a jour contre la valeur fraiche…
    expect(l).toMatch(/frischerWert\(frisch,"msgs",v\)/);
    // ② …et c'est la valeur RESOLUE qui part au miroir, jamais `v` :
    expect(l).toMatch(/spiegelSchreiben\("state:msgs",n\)/);
    expect(l).not.toMatch(/spiegelSchreiben\("state:msgs",v\)/);
    // ③ et la regle elle-meme, jouee : une fonction ne franchit plus le seuil.
    const boite = { current: {} };
    const etat = { wert: null }, spiegel = { wert: null };
    const setMsgs = (v) => {
      const n = frischerWert(boite, "msgs", v);
      etat.wert = n; spiegel.wert = n;
    };
    setMsgs([brief("ALT", "X")]);
    setMsgs((vorher) => [...(vorher || []), brief("T4-MA", "A")]);
    expect(Array.isArray(etat.wert), "l'état reçoit un tableau, pas la fonction").toBe(true);
    expect(Array.isArray(spiegel.wert), "le miroir reçoit un tableau").toBe(true);
    expect(spiegel.wert.map((m) => m.name)).toEqual(["ALT", "T4-MA"]);
  });
});

// ------------------------------------------------------------
//  ④ LE POINT ③ : LE REJEU N'EST PAS NEUTRE
// ------------------------------------------------------------
describe("④ Deux clics sur le même bouton", () => {
  it("chaque envoi fabrique une identité neuve : `uid()` et `new Date()`", () => {
    const i = HOOKS.indexOf("const baueMitteilungen = (e, text, topic = \"ln\") => {");
    const corps = HOOKS.slice(i, HOOKS.indexOf("return add;", i));
    expect(corps).toContain("id: uid()");
    expect(corps).toContain("const now = new Date().toISOString();");
    // Aucune clé déterministe, aucune fenêtre de déduplication.
    expect(corps).not.toMatch(/sakra:|clientRequestId|dedup|schluessel/);
  });

  it("joué : le même geste deux fois écrit deux fois le même message", () => {
    const { etat, setMsgs } = machSeuil();
    const un = () => {
      const ref = { current: { msgs: etat.wert, setMsgs } };
      return sendMitteilung(ref, [{ id: `uid-${Math.random()}`, name: "T4-MA", titel: "A",
        text: "📄 LN fehlt: P-TEST17" }]);
    };
    un(); un();
    expect(etat.wert).toHaveLength(2);
    expect(etat.wert[0].text).toBe(etat.wert[1].text);
    expect(etat.wert[0].id).not.toBe(etat.wert[1].id);
    // La forme de l'identité d'un geste est la décision de le propriétaire en attente
    // (recommandation : un `clientRequestId` par envoi, le second ignoré) et
    // le lot D-IDEM la pose. D2 ne l'invente pas ici.
  });
});
