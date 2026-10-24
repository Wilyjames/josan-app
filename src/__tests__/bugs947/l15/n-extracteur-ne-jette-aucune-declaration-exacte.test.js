// ============================================================
//  24.10.2026 — L'INSTRUMENT QUI MESURE N'EST GARDÉ PAR RIEN.
//
//  CE BANC EST NÉ D'UNE FAUTE, ET IL FAUT LA DIRE EN ENTIER. Le banc
//  `josan-v2-001` ⑥ compare le semis SQL des droits à une matrice RECALCULÉE
//  depuis le code par `_matrix-aus-dem-code.js`. Il a rougi. Nous avons
//  soupçonné, dans cet ordre : le registre (« le semis est en retard »), le
//  code (« la porte a changé de main »), le décor du banc, l'ordre des
//  migrations. Deux migrations ont été posées en production sur la première
//  lecture. Le défaut était dans l'instrument, le seul jamais mis en doute.
//
//  CE QU'IL FAISAIT : il range la déclaration EXACTE — la clef ET son domaine
//  dans le MÊME appel, `seriellesRepository(<clef>, repo, { wache:
//  torWache(<domaine>) })`, ce que son propre commentaire appelle « la seule
//  source EXACTE » — puis la boucle de sortie ne la relisait que pour les
//  clefs d'une HEURISTIQUE sur les écritures du fichier. Un dépôt qui écrit
//  par l'objet enveloppé n'en déclenche aucune : la déclaration était JETÉE.
//  Il ne s'est pas trompé en comptant : il a bien vu, puis il a jeté.
//
//  POURQUOI UN BANC ET PAS SEULEMENT UN CORRECTIF : la perte n'était visible
//  que par une sonde posée à la main dans la boucle. Les portes de pose
//  vérifient la TÊTE — la chaîne, les empreintes, la sonde des deux mondes —
//  et AUCUNE n'éprouve l'outil qui dit quoi écrire. Un outil qui est un banc
//  inspire confiance, et c'est précisément ce qui l'exempte d'être mesuré.
//
//  LA RÈGLE GARDÉE ICI N'EST PAS UNE ORTHOGRAPHE, C'EST UNE RÈGLE : une
//  déclaration exacte ne disparaît JAMAIS EN SILENCE. Elle sort dans la
//  matrice, ou bien sa clef est nommée dans l'une des trois exclusions
//  délibérées de l'extracteur. Pas de quatrième issue.
//
//  ─────────────────────────────────────────────────────────────────────
//  SI VOUS REJOUEZ LE TÉMOIN DE CE BANC : DITES LEQUEL VOUS CASSEZ.
//  Il y en a DEUX, ils ne rendent pas le même rouge, et les deux sont
//  justes. La pose et moi avons mesuré chacun le nôtre et annoncé deux
//  comptes différents sur la même garde — personne n'avait tort, et c'est
//  exactement ainsi qu'on fait croire à l'autre qu'il s'est trompé.
//
//   · TÉMOIN ÉTROIT — neutraliser la seule boucle de repêchage de
//     `_matrix-aus-dem-code.js` (le bloc du 24.10 qui relit `exakt` pour
//     les clefs hors de `keys`). `exaktAlle` existe toujours, donc le
//     registre reste jugeable : ① et ③ rougissent, ② RESTE VERTE.
//     C'est le témoin qui prouve la RÈGLE — une déclaration vue puis jetée.
//
//   · TÉMOIN LARGE — rendre le fichier entier à sa version d'avant le
//     24.10. `exaktAlle` n'existe plus : LES TROIS rougissent, et ② tombe
//     faute de registre à juger, PAS faute de perte.
//
//  Donc : ② verte sous le témoin étroit n'est pas une faiblesse de ②, et
//  ② rouge sous le témoin large n'est pas une seconde perte. Un témoin se
//  cite avec ce qu'il a cassé, sinon son compte ne veut rien dire.
//  ─────────────────────────────────────────────────────────────────────
// ============================================================
import { describe, it, expect } from "vitest";
import process from "node:process";
import { matrixAusDemCode } from "./_matrix-aus-dem-code.js";

const R = matrixAusDemCode(process.cwd());

/** La déclaration est-elle sortie dans la matrice ? */
const sortie = (d) => R.paare.some(([k, b]) => k === d.schluessel && b === d.bereich);

/** Le motif d'exclusion, parmi les TROIS que l'extracteur assume — ou null. */
const motiv = (d) =>
  R.offen.has(d.schluessel) ? "offen"            // un chemin sans porte écrit cette clef
    : R.ausnahmen.has(d.schluessel) ? "ausnahmen" // une méthode exclue de la porte l'écrit
      : R.befreit.has(d.schluessel) ? "befreit"   // écrivain exempté
        : null;

describe("L'EXTRACTEUR DE LA MATRICE — il ne jette aucune déclaration exacte", () => {
  it("① toute déclaration exacte SORT dans la matrice, ou son exclusion est NOMMÉE", () => {
    const muettes = R.exaktAlle
      .filter((d) => !sortie(d) && !motiv(d))
      .map((d) => `${d.datei} · ${d.schluessel} | ${d.bereich}`);
    //  Le message porte la liste : une perte muette doit se lire, pas se compter.
    expect(muettes, "des déclarations exactes disparaissent sans motif").toEqual([]);
  });

  it("② et la clause ① ne mesure pas le vide — le registre est peuplé et motivé", () => {
    //  Mesuré le 24.10 : 79 déclarations exactes, 21 absentes de la matrice,
    //  TOUTES motivées (19 `ausnahmen`, 2 `offen`, 0 sans motif). Le plancher
    //  est un plancher et non un compte épinglé : une porte neuve le fait
    //  monter sans rien casser, et la clause ① reste la vraie garde.
    expect(R.exaktAlle.length,
      "le registre des déclarations exactes est vide : la clause ① serait verte sans rien juger")
      .toBeGreaterThan(50);
    //  et l'exclusion ne sert pas de fourre-tout : la majorité SORT bien.
    expect(R.exaktAlle.filter(sortie).length).toBeGreaterThan(R.exaktAlle.length / 2);
  });

  it("③ la porte qui avait été perdue est là — une porte sérielle dont le fichier n'écrit rien de visible", () => {
    //  LE CAS DE LA FAUTE, gardé par sa ROUTE et non par son nom : ce qui
    //  compte est qu'une porte déclarée par `seriellesRepository(<clef>, …)`
    //  sorte même quand l'heuristique d'écriture du fichier ne voit rien.
    //  `ABWESENHEIT_KEY = "state:antraege"` (abwesenheit/repository.js:57),
    //  garde `wache: torWache("abwesenheit")` (l.161).
    const d = R.exaktAlle.find((x) =>
      x.datei === "src/modules/abwesenheit/repository.js" && x.bereich === "abwesenheit");
    expect(d, "la déclaration exacte de la porte des absences n'est plus trouvée").toBeTruthy();
    expect(d.schluessel).toBe("state:antraege");
    expect(sortie(d), "elle est trouvée puis jetée — c'est la faute du 24.10").toBe(true);
    expect(motiv(d), "et elle n'est écartée par aucune exclusion").toBeNull();
  });
});
