// ============================================================
//  LAUF 4 · GS-0 · D2 ③ — LE CANAL SIGNE DU NOM DU CANAL :
//  `kanalRepository.senden` AUDIT.
//
//  CE QUE LA PREUVE DIT (BEWEIS-BANC-2026-12-16.jsonl:96, geste
//  `sakra-kanal|B08-M09`) :
//    AUDIT  FAIL  « aucune entrée au nom de « VT2609 LN-Management · Carla
//                   Ihde » (vus : Kanal) »
//    mesure : [{ domaene: "ln", aktion: "sakra_nachricht", akteur: "Kanal",
//                rolle: "lnb", grund: null }]
//  L'entrée EST là, au bon domaine, à la bonne action. Elle est signée
//  **« Kanal »** — ni une personne, ni un rôle : le nom du tuyau.
//
//  D'OÙ VIENT CETTE SIGNATURE. La porte écrit
//  (`ln/kanalRepository.js:101`) :
//      akteur: vonName || vonRolle || "Kanal",
//  et l'entrée du geste ne nomme PERSONNE :
//      { an: "Mehmet Yıldız (M09), Sakra de B08",
//        baustelle: "VT2609-B08 Ludwigshafen", text: "Bitte den InfraGO-…" }
//  Trois champs, aucun `vonName`, aucun `vonRolle`. Le troisième terme du
//  repli gagne, et c'est un littéral.
//
//  POURQUOI L'ENTRÉE NE LE NOMME PAS — ET C'EST LA MÊME CAUSE QU'EN D1 ②.
//  `aufrufer.mjs` n'a aucun adaptateur pour cette porte (l'appel tombe au
//  repli `modus: "objet"`, ce que la preuve enregistre), et `SITZUNGSFELD`
//  — la table par laquelle la session se glisse dans un champ que la porte
//  lit — connaît `akteur`, `wer`, `bearbeiter`, `name`, `rolle`, `drole`,
//  `clientRequestId`, `schreibRechte` … et **pas** `vonName`. La main qui
//  parle n'a donc aucun chemin jusqu'à la porte. C'est mot pour mot le
//  défaut de D1 ② (`backup.backupWiederherstellen`, où c'était `rolle`) :
//  l'identité de la session n'atteint pas le champ où la porte la cherche.
//
//  ET LE LITTÉRAL COUPE LA RÈGLE DE LA MAISON. `logEreignis` a son PROPRE
//  repli, et il est juste : `akteurPerson(akteur) || (AKTEUR && AKTEUR.name)
//  || "System"` — à défaut d'auteur nommé, **la personne de la session**.
//  Mais `akteurPerson("Kanal")` rend « Kanal » (mesuré ici : ce n'est pas un
//  mot de rôle, rien ne l'écarte), donc le littéral passe pour une personne
//  et le repli de la maison ne joue jamais. La porte voisine du MÊME fichier
//  fait l'inverse et c'est l'idiome : `pinnen` (`:134`) n'écrit aucun
//  `akteur` et laisse la session signer.
//
//  CE QUI NE CHANGE PAS ICI, ET POURQUOI. La production ne passe JAMAIS par
//  ce repli : son unique appelant (`ln/hooks.js:1300`) calcule
//  `vonName = (m && m.name) || DROLE_LABEL[m.drole] || "—"` — une valeur
//  jamais vide. Le littéral « Kanal » est donc du code mort côté maison, et
//  **le retirer serait un nettoyage, pas un correctif** : je ne l'élargis
//  pas au lot. Je le NOMME, avec son propriétaire.
//
//  PROPRIÉTAIRE DU REMÈDE : **K2**, `banc/aufrufer.mjs` — soit `SITZUNGSFELD`
//  apprend `vonName`/`vonRolle`/`vonId` (les noms que la maison donne à « qui
//  parle »), soit cette porte reçoit un `registerTor` avec
//  `sitzung: { vonName: "name", vonRolle: "drole" }`, exactement comme la
//  table le fait déjà pour `akteur` et `wer`. **Aucune ligne de produit ne
//  change.**
//  ET UNE NOTE POUR LA COORDINATION, hors de ce lot : tant que le littéral
//  reste, une porte qui perdrait son `vonName` signerait « Kanal » au lieu de
//  la personne connectée — un auteur qui n'est personne.
//
//  CE QUE CE BANC NE DIT PAS : si d'autres portes signent d'un littéral de
//  dernier recours. Je n'en joue qu'une.
//
//  ------------------------------------------------------------
//  14.11.2026 · F4 (M4, train 42) — LE LITTÉRAL EST PARTI, ET ① ET ④ SONT
//  RETOURNÉS. Rien de ce qui est écrit au-dessus n'est retiré : la mesure du
//  16.12 tient, le chemin de la main (③) est posé et reste joué. Ce qui a
//  changé, c'est la décision : l'AUDIT a mesuré le MÊME défaut à deux autres
//  portes (`distanzRepository.adresseGeaendert`, où l'acteur était un ENDROIT
//  — « stammdaten » ; `fuhrparkRepository.fahrzeugDokumentAnlegen`, où c'était
//  un POSTE — « Fuhrpark-Manager »), et le partage du n°159 a donc été tranché
//  aux trois portes ensemble (Gate Sweep ④) : la PERSONNE dans `akteur`, le
//  RÔLE dans `rolle`, et plus de littéral de dernier recours dans la colonne
//  de la personne. Ce n'était pas un nettoyage de code mort : ce banc avait
//  nommé le risque — « tant que le littéral reste, une porte qui perdrait son
//  `vonName` signerait « Kanal » au lieu de la personne connectée » — et le
//  Drehbuch du 16.12 est exactement cette porte-là.
//  CE QUE ① ET ④ MESURENT MAINTENANT : le même geste, le même journal, et
//  l'autre réponse — la personne de session signe, et le littéral n'est plus
//  dans le fichier. Aucune assertion n'est retirée : chacune est gardée dans
//  l'autre sens, et ② ③ ne bougent pas. Le retrait du message
//  (`zuruecknehmen`) porte la même correction, mesurée par le banc de F4
//  (__tests__/m4-t42-verlauf/f4-der-akteur-ist-die-person.test.js).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { setVerlaufAkteur, verlaufListe, akteurPerson } = await import("../../lib/verlauf.js");
const { kanalRepository } = await import("../../modules/ln/kanalRepository.js");

const KANAL = "src/modules/ln/kanalRepository.js";
const AUFRUFER = "scripts/v10/lauf4/banc/aufrufer.mjs";
const VERLAUF = "src/lib/verlauf.js";
const HOOKS = "src/modules/ln/hooks.js";

/** L'entrée du geste du 16.12, recopiée de sa recette — trois champs. */
const GESTE = {
  an: "Mehmet Yıldız (M09), Sakra de B08",
  baustelle: "VT2609-B08 Ludwigshafen",
  text: "Bitte den InfraGO-Leistungsnachweis der KW01 2027 am 08.01 nach Schichtende in der App unterschreiben.",
};

const ruhe = () => new Promise((r) => setTimeout(r, 0));
const journal = async () => { await ruhe(); return verlaufListe("ln"); };

beforeEach(() => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  setVerlaufAkteur({ name: "VT2609 LN-Management · Carla Ihde", drole: "lnb" });
});

describe("LAUF 4 · GS-0 · D2 ③ le canal signe du nom du canal", () => {
  it("① LE DÉFAUT EST FERMÉ (F4) : l'entrée du geste ne nomme toujours personne, et le journal signe LA PERSONNE DE LA SESSION", async () => {
    const r = await kanalRepository.senden({ ...GESTE });
    expect(r.msg).toBeTruthy();
    const j = (await journal()).find((e) => e.aktion === "sakra_nachricht");
    expect(j).toBeTruthy();
    expect(j.akteur).toBe("VT2609 LN-Management · Carla Ihde");   // le repli de `logEreignis` joue enfin : la main qui parle
    expect(j.akteur).not.toBe("Kanal");             // ni une personne, ni un rôle : le nom du tuyau a quitté la colonne
    expect(j.domaene).toBe("ln");
  });

  it("② LE MÊME GESTE, LA MAIN NOMMÉE : la personne signe", async () => {
    await kanalRepository.senden({ ...GESTE, vonName: "Carla Ihde", vonRolle: "lnb", vonId: "p-lnb" });
    const j = (await journal()).find((e) => e.aktion === "sakra_nachricht");
    expect(j.akteur).toBe("Carla Ihde");
  });

  // 05.11.2026 — LE CHEMIN EST POSÉ : un adaptateur joue l'écran (ln/hooks.js:1360-1365),
  // `vonName`/`vonRolle`/`vonId` viennent de la SESSION. La table générale, elle, reste sans.
  it("③ LA MAIN A SON CHEMIN JUSQU'À LA PORTE : un adaptateur, pas un champ de session", () => {
    const a = readFileSync(AUFRUFER, "utf8");
    expect(a).toContain('"kanalRepository.senden": async (eingabe, ctx) => {');
    expect(a).toContain("vonName: a.name || e.vonName");
    // la table des champs de session, telle qu'elle est — et ce qui n'y est pas
    const i = a.indexOf("const SITZUNGSFELD = {");
    const tabelle = a.slice(i, a.indexOf("\n};", i));
    for (const f of ["akteur:", "wer:", "bearbeiter:", "name:", "rolle:", "drole:", "clientRequestId:"]) {
      expect(tabelle).toContain(f);
    }
    expect(tabelle.includes("vonName")).toBe(false);
    expect(tabelle.includes("vonRolle")).toBe(false);
  });

  it("④ LE LITTÉRAL N'EST PLUS LÀ : le repli de la maison joue — et la porte voisine faisait déjà ainsi", () => {
    // le repli de `logEreignis` est juste : à défaut d'auteur, la session
    expect(readFileSync(VERLAUF, "utf8"))
      .toContain('akteur: autorAnzeige(akteurPerson(akteur) || (AKTEUR && AKTEUR.name) || "System",');   // AUD-E1 (05.11) : le même repli, passé par autorAnzeige (jamais une adresse)
    // mais « Kanal » passe pour une personne : rien ne l'écarte
    expect(akteurPerson("Kanal")).toBe("Kanal");
    expect(akteurPerson("lnb")).toBe(null);          // un mot de rôle, lui, est écarté
    const k = readFileSync(KANAL, "utf8");
    expect(k).not.toContain('akteur: vonName || vonRolle || "Kanal",');   // F4 : le littéral a quitté la colonne de la personne
    expect(k).toContain("akteur: vonName || null, rolle: vonRolle || null,");   // … et le rôle a sa propre colonne (n°159)
    // la voisine du même fichier ne signe pas : elle laisse la session signer
    const p = k.indexOf('aktion: on ? "nachricht_gepinnt"');
    expect(k.slice(p - 200, p + 300).includes("akteur:")).toBe(false);
    // et la production ne passe jamais par ce repli
    expect(readFileSync(HOOKS, "utf8"))
      .toContain('const vonName = (m && m.name) || (m && m.drole && DROLE_LABEL[m.drole]) || "—";');
  });
});
