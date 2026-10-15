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
  it("`sakraAnschreiben` écrit par le seuil d'écran, sans repository", () => {
    const i = HOOKS.indexOf("const sakraAnschreiben = async (e, text) => {");
    expect(i).toBeGreaterThan(0);
    const corps = HOOKS.slice(i, HOOKS.indexOf("\n    };", i));
    expect(corps).toContain("sendMitteilung(e, text)");
    expect(corps).not.toMatch(/torWache|darfSchreiben|Repository\./);
  });

  it("le fichier n'appelle AUCUNE garde, nulle part — les deux mentions sont des commentaires", () => {
    expect(HOOKS).not.toMatch(/torWache\(/);
    expect(HOOKS).not.toMatch(/darfSchreiben\(/);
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
    expect(HOOKS.slice(i, i + 320)).toContain("setM([...(M || []), ...add])");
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

  it("LE SEUIL : `setMsgs` (App.jsx:1975) ne prend qu'une VALEUR — une fonction irait au miroir", () => {
    // La ligne d'aujourd'hui, mot pour mot.
    expect(APP).toContain('const setMsgs=(v)=>{setMsgsS(v);spiegelSchreiben("state:msgs",v);};');
    const { etat, spiegel, setMsgs } = machSeuil();
    setMsgs((vorher) => [...vorher, brief("T4-MA", "A")]);   // la forme fonctionnelle
    expect(typeof etat.wert, "l'état reçoit la fonction, pas le tableau").toBe("function");
    expect(typeof spiegel.wert, "et le miroir l'écrirait telle quelle").toBe("function");
    // Donc le correctif de ② ne peut pas vivre dans `ln/hooks.js` seul.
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
    // La forme de l'identité d'un geste est la décision de Wilfrid en attente
    // (recommandation : un `clientRequestId` par envoi, le second ignoré) et
    // le lot D-IDEM la pose. D2 ne l'invente pas ici.
  });
});

// ------------------------------------------------------------
//  ⑤ LE POINT ③, RE-MESURÉ : LA MESURE EST VRAIE, MAIS CE N'EST PAS
//     UN DÉFAUT D'APP — C'EST UNE DÉCISION, ET VOICI DE QUOI LA PRENDRE
//
//  La section ④ ci-dessus a raison : deux clics écrivent deux fois le même
//  message. Ce qu'elle laissait ouvert — « la forme de l'identité est la
//  décision de Wilfrid en attente » — se tranche maintenant, parce que la
//  maison a DÉJÀ un précédent, un seul, et qu'il dit exactement à quelle
//  classe de message l'idempotence appartient.
//
//  LE PRÉCÉDENT (n°303, `App.jsx` : `bday-<maId>-<ANNÉE>` + `msgs.some(idb)`)
//  est un dépôt AUTOMATIQUE par un `useEffect`, et son propre commentaire en
//  donne la raison : « une visite n'est pas un geste ». Son identité est
//  bornée à une PÉRIODE NATURELLE — l'année — donc idempotente DANS l'année
//  et répétable l'année suivante. C'est ce qui le rend juste : il n'interdit
//  jamais le vœu suivant.
//
//  LES DEUX GESTES SAKRA ne sont pas de cette classe : ce sont des gestes
//  HUMAINS derrière un bouton, et le domaine ne nomme AUCUNE période à
//  laquelle borner une relance. Une identité par contenu, sans période,
//  n'empêcherait pas seulement le double clic : elle rendrait `anmahnen`
//  incapable de relancer DEMAIN un LN toujours manquant. La section ⑤.d le
//  JOUE. Réparer la mesure de ④ par là serait donc poser une régression.
//
//  ET RIEN DANS LA CAMPAGNE NE MESURE CE REJEU : sur les 14 jours de preuve,
//  `ln.sakraAnschreiben` est joué UNE seule fois, avec ZÉRO contrôle attaché.
//
//  VERDICT D2 : la mesure de ④ est vraie, le rejeu n'est pas neutre, et ce
//  n'est PAS un défaut d'app à corriger ici. Les deux formes possibles sont
//  nommées en ⑤.e, et D2 n'en invente aucune.
// ------------------------------------------------------------
import { readdirSync } from "node:fs";

const SRC_APP = APP.replace(/\r\n/g, "\n");
const VUE_LNM = readFileSync(
  new URL("../../modules/ln/components/LnManagementView.jsx", import.meta.url), "utf8",
).replace(/\r\n/g, "\n");

describe("⑤ le point ③ re-mesuré : une décision, pas un correctif", () => {
  it("⑤.a la maison n'a QU'UN message idempotent, et c'est un dépôt automatique", () => {
    // La garde, mot pour mot, et la raison que la maison en donne.
    expect(SRC_APP).toContain("if(msgs.some(m=>m.id===idb))return;");
    // La phrase de la maison court sur deux lignes de commentaire : on la
    // mesure en deux morceaux plutôt que de la recoller à la main.
    expect(SRC_APP).toContain("Même famille que le n°302 : une visite");
    expect(SRC_APP).toContain("n'est pas un geste.");
    expect(SRC_APP).toContain("la garde `msgs.some(idb)` le rend idempotent");
    // Elle est posée dans un useEffect : personne n'a cliqué.
    const i = SRC_APP.split("\n").findIndex((l) => l.includes("if(msgs.some(m=>m.id===idb))return;"));
    const avant = SRC_APP.split("\n").slice(i - 2, i).join("\n");
    expect(avant, "le dépôt est fait par un effet, pas par un bouton").toContain("useEffect(");
  });

  it("⑤.b et son identité est bornée à une PÉRIODE NATURELLE : l'année", () => {
    expect(SRC_APP).toContain('const idb="bday-"+me.id+"-"+new Date().getFullYear();');
    // Donc : une fois par an, et répétable l'an prochain. L'idempotence de la
    // maison ne supprime jamais le geste suivant, elle borne le même geste.
  });

  it("⑤.c les deux gestes Sakra, eux, sont des gestes humains derrière un bouton", () => {
    expect(VUE_LNM).toContain("onClick={() => mgmt.sakraAnschreiben(box)}");
    expect(VUE_LNM).toContain("onClick={() => mgmt.anmahnen()}");
    // et aucun des deux n'est déposé par un effet
    expect(VUE_LNM).not.toMatch(/useEffect\([^)]*sakraAnschreiben/);
  });

  it("⑤.d JOUÉ : une identité par contenu interdirait la relance de DEMAIN", () => {
    // La forme candidate : identité par contenu (destinataire + slot + texte),
    // sans période — et la garde de la maison par-dessus.
    const boite = [];
    const idStable = (m) => `ln-mitteilung:ln:${m.slot}:${m.maId}:${m.text}`;
    const envoyer = (m) => {
      const id = idStable(m);
      if (boite.some((x) => x.id === id)) return 0;       // la garde n°303
      boite.push({ id, ...m }); return 1;
    };
    const relance = { maId: "M07", slot: "VT2609-B06|2026-11-29", text: "📄 LN fehlt" };

    // ① le double clic est bien arrêté — c'est ce que la mesure de ④ visait
    expect(envoyer(relance), "premier clic : la lettre part").toBe(1);
    expect(envoyer(relance), "second clic immédiat : rien").toBe(0);
    expect(boite).toHaveLength(1);

    // ② MAIS demain, le LN est TOUJOURS manquant et le dispatcheur relance.
    //    Même destinataire, même slot, même texte : la garde l'avale.
    expect(envoyer({ ...relance }), "la relance de DEMAIN est avalée").toBe(0);
    expect(boite, "une seule lettre, pour toujours").toHaveLength(1);
    // C'est la régression : `anmahnen` existe POUR être réutilisé tant que le
    // LN manque. Le précédent de la maison l'évite par sa période ; ici,
    // aucune période n'est nommée par le domaine.
  });

  it("⑤.e rien dans la campagne ne mesure ce rejeu : un geste, zéro contrôle", async () => {
    const dir = new URL("../../../docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/", import.meta.url);
    const jours = readdirSync(dir).filter((f) => /^\d{4}-\d{2}-\d{2}\.v3\.json$/.test(f));
    expect(jours.length, "les jours de preuve sont bien là").toBeGreaterThan(10);
    let gestes = 0, controles = 0;
    for (const f of jours) {
      const d = JSON.parse(readFileSync(new URL(f, dir), "utf8"));
      for (const g of d.gesten || []) {
        if (g.tor !== "ln.sakraAnschreiben") continue;
        gestes += 1; controles += (g.kontrollen || []).length;
      }
    }
    expect(gestes, "joué une seule fois sur les 14 jours").toBe(1);
    expect(controles, "et aucun contrôle n'y est attaché").toBe(0);
    // DONC : poser une identité ici ne réparerait aucun rouge de la campagne,
    // et en poserait un dans l'usage réel. Les deux formes qui RESTENT
    // possibles, pour Wilfrid et non pour D2 :
    //   (i)  une identité bornée à une période nommée par le métier (le jour,
    //        la semaine du Kasten) — comme n°303 borne à l'année ;
    //   (ii) la `frage()` de confirmation, qui est déjà ce que la maison
    //        emploie sur CE geste dans l'autre écran (App.jsx, « Fehlende LN
    //        anmahnen? ») et qui arrête le double clic sans rien interdire.
  });

  it("⑤.f la forme (ii) est déjà écrite dans la maison, sur ce geste exact", () => {
    expect(SRC_APP).toContain('titel:tt("Fehlende LN anmahnen?")');
    // et elle manque à l'écran du hook : asymétrie réelle, mais c'est une
    // confirmation d'écran, pas l'idempotence que le constat ③ réclamait.
    expect(VUE_LNM).not.toContain("Fehlende LN anmahnen?");
  });
});
