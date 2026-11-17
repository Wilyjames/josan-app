// ============================================================
//  LAUF 4 · GS-0 · D3 ⑤ — « stammdaten » SIGNAIT LES CHANGEMENTS D'ADRESSE.
//
//  LA PREUVE. Cellule AUDIT de `distanzRepository.adresseGeaendert`
//  (BEWEIS-BANC-2026-11-28.jsonl:272) :
//    « aucune entrée au nom de "VT2609 Einsatzleitung · Marek Wolf"
//      (vus : stammdaten) »
//  et la ligne mesurée : `{aktion:"distanzen_veraltet", akteur:"stammdaten",
//  rolle:"einsatzleiter"}`. **`rolle` était juste** — la session était donc
//  connue, et seule la colonne `akteur` portait un nom de MODULE.
//
//  LA RÈGLE EST ÉCRITE DANS LE FICHIER FAUTIF LUI-MÊME. `App.jsx:39-42` :
//  « `akteurPerson` : la garde "UN RÔLE N'EST JAMAIS UN AUTEUR" (n°159) vit
//  dans lib/verlauf.js, pas chez ses appelants. » Et `verlauf.js:317-321` la
//  tient : la personne d'abord, et un non-personne rejoint `rolle`. Elle était
//  INOPÉRANTE ici parce qu'`akteurPerson("stammdaten")` rend une valeur — la
//  chaîne ressemble à un nom, donc elle gagnait sur la session.
//
//  DEUX SITES, LE MÊME LITTÉRAL, tous deux des gestes d'un homme :
//    · `App.jsx:8801`  — `setAddr`, on renomme l'adresse d'un Kasten au plan ;
//    · `App.jsx:18576` — la fiche Stammdaten, champ `start`.
//  Correctif 1:1, une expression pour un littéral, avec les deux helpers que
//  ce fichier importe déjà (l.43) : `akteurPerson(verlaufAkteur())||null`.
//  `null` n'efface rien — c'est exactement ce que `logEreignis` attend pour
//  retomber sur la personne de session (`verlauf.js:319`).
//
//  CE QUE LE REGISTRE DU BANC EN DIT, ET POURQUOI LA CELLULE RESTERA ROUGE.
//  `kontrollen.mjs:1684` porte `"akteur":"stammdaten"` dans l'`eingabe` du
//  geste, et son `tagBeleg` dit d'où il le tient : « setTitle et setAddr
//  appellent cette porte (App.jsx) ». **Le registre a recopié le défaut de
//  production, fidèlement.** Le joueur apporte donc son propre « stammdaten »
//  et n'appelle jamais l'écran : le rouge ne tombera qu'avec cette entrée de
//  registre (K2/K4). Ce qui est réparé ici est la PRODUCTION — et M4 refuse
//  d'absorber ce genre de rouge exprès (`banc/pruefer.mjs:124-128`).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { quelle } from "../_quelle.js";   // T36 : App.jsx + écrans sortis (Stammdaten…)

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { distanzRepository, DISTANZ_KEY } = await import("../../modules/einsatzsteuerung/repository.js");
const { distanzSchluessel, MATRIX_ART } = await import("../../modules/einsatzsteuerung/logic.js");
const { setVerlaufAkteur, verlaufListe } = await import("../../lib/verlauf.js");

const PERSONNE = { name: "VT2609 Einsatzleitung · Marek Wolf", drole: "einsatzleiter", rolle: "einsatzleiter" };
const ALT = "Im Hauptbahnhof, 60329 Frankfurt";
const NEU = "Hauptbahnhof Süd, 60329 Frankfurt";

/** Une case de la matrice qui MENTIONNE l'ancienne adresse — bâtie par la clef
 *  de la maison, jamais à la main (deux vérités sur une clef, c'en est une de trop). */
async function semerUneCase() {
  const k = distanzSchluessel({ art: MATRIX_ART.BAU_BAU, von: ALT, nach: "Willy-Brandt-Platz 17, 68161 Mannheim" });
  expect(k).toBeTruthy();
  await S.sSet(DISTANZ_KEY, { eintraege: { [k]: { km: 80, min: 60, quelle: "osrm" } } });
  return k;
}
const ligne = async () => ((await verlaufListe()) || []).find((e) => e.aktion === "distanzen_veraltet") || null;

beforeEach(async () => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  setVerlaufAkteur(PERSONNE);
});

describe("LAUF 4 · GS-0 · D3 ⑤ un rôle n'est jamais un auteur", () => {
  //  14.11.2026 · P3 P52 part 1 (M3.plan-b, train 41) — CE TÉMOIN EST RETOURNÉ.
  //  Il reproduisait le défaut par le SECOND chemin : les deux sites d'App.jsx
  //  ne portent plus le littéral (④ ci-dessous, lot gate-sweep-0 du 25.10), mais
  //  la PORTE, elle, acceptait encore un nom de magasin que n'importe quel autre
  //  appelant lui passerait. GS④ (t10-gs-audit @90b2935986, 24.10) la ferme à son
  //  tour : `akteurPerson` écarte désormais le nom de MAGASIN comme il écartait
  //  déjà les mots de rôle, et la maison retombe sur la personne de session.
  //  Le défaut n'est donc plus reproductible — c'est ce que ce banc mesure
  //  maintenant. Les assertions ②, ③ et ④ ne bougent pas.
  it("① LE DÉFAUT EST FERMÉ À LA PORTE AUSSI : « stammdaten » ne gagne plus sur la session connue", async () => {
    await semerUneCase();
    const n = await distanzRepository.adresseGeaendert({ alt: ALT, neu: NEU }, "stammdaten");
    expect(n).toBeGreaterThan(0);              // une case a bien été retirée
    const e = await ligne();
    expect(e.akteur).not.toBe("stammdaten");   // un MODULE ne signe plus
    expect(e.akteur).toBe(PERSONNE.name);      // la personne de session reprend sa colonne
    expect(e.rolle).toBe("einsatzleiter");     // et le rôle garde la sienne
  });

  it("② le correctif : avec `null`, la maison retombe sur la personne de session", async () => {
    await semerUneCase();
    const n = await distanzRepository.adresseGeaendert({ alt: ALT, neu: NEU }, null);
    expect(n).toBeGreaterThan(0);
    const e = await ligne();
    expect(e.akteur).toBe(PERSONNE.name);
    expect(e.rolle).toBe("einsatzleiter");     // la colonne du rôle reste juste
  });

  it("③ et la personne passée en clair est gardée telle quelle", async () => {
    await semerUneCase();
    await distanzRepository.adresseGeaendert({ alt: ALT, neu: NEU }, PERSONNE.name);
    expect((await ligne()).akteur).toBe(PERSONNE.name);
  });

  it("④ LES DEUX SITES D'App.jsx ne portent plus le littéral", () => {
    const src = quelle();
    const appels = src.split("\n").filter((l) => l.includes("distanzRepository.adresseGeaendert("));
    expect(appels.length).toBe(2);
    for (const l of appels) {
      expect(l).toContain("akteurPerson(verlaufAkteur())||null");
      expect(l).not.toContain('"stammdaten"');
    }
  });
});
