// ============================================================
//  LAUF 4 · LOT M4 · LA GARDE RAPIDE QUI VÉRIFIE LA GARDE LENTE
//
//  J'AVAIS DEUX MAUVAISES RÉPONSES, PAS UNE, ET LES DEUX SONT CHIFFRÉES.
//   ① Mettre mes gardes lentes dans la suite partagée. K12 a payé le chiffre :
//      son `gate-sweep.test.js` tenait 11 386 ms sous un plafond de 20 000 —
//      8,6 s de marge — parce que son coût suivait LE NOMBRE DE VERTS, donc
//      grandissait à chaque jour joué. Un timeout n'est pas un vert, et mes
//      deux gardes ont la même forme : leur coût suit l'historique.
//   ② « Une commande avec son code de sortie dans `TABLEAU/M4.md` ». K1 l'a
//      mesuré : un `console.log` dans un essai VERT est MUET sous le lecteur
//      de la maison — 0 occurrence avant, 1 après. Une commande que personne
//      ne lance est une garde par son nom seul.
//
//  LA TROISIÈME VOIE, D'ELLE : la garde lente POSE son résultat avec sa
//  provenance, et cet essai-ci — RAPIDE — vérifie que la provenance vaut
//  encore. Quand il rougit, il NOMME LA COMMANDE à relancer, pas un compte.
//
//  CE QU'IL ATTRAPE VRAIMENT, et c'est le cas qui m'est arrivé ce matin :
//  mon composite dépend de `gate-sweep.mjs` et de `g8-bildschirm-je-tuer.mjs`,
//  que K12 corrige en ce moment. Son correctif de `hilfsFunktionen` a fait
//  passer le composite du témoin de 121 à 136 lignes. **J'ai publié 121 sans
//  rien pour m'avertir.** Cet essai rougira la prochaine fois.
//
//  CE QU'IL N'ATTRAPE PAS, ET JE LE DIS PLUTÔT QUE DE LAISSER CROIRE. Il ne
//  refait AUCUN calcul : il compare des blobs et leurs tailles (`git
//  rev-parse`, `git cat-file -s` — aucun contenu lu). Il ne redérive pas les
//  225, les 559 ni le rendement : cela demanderait les minutes qu'on retire
//  justement de la suite. Il dit « la pose ne décrit plus ses entrées »,
//  jamais « le chiffre est faux ».
//
//  ET LE PIÈGE ÉVITÉ PAR CONSTRUCTION, nommé par K12 parce qu'elle l'a dans
//  son propre fichier : **aucune empreinte sur la TÊTE git.** Une entrée est
//  `{ rev, chemin, blob }` et la comparaison porte sur LE BLOB — un commit de
//  plus sur `origin/l4c-d2` ne rougit rien tant que le fichier lu n'a pas
//  changé. Une garde qui rougit pour rien finit désarmée par celui qu'elle
//  fatigue.
// ============================================================
import { it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { derives } from "./herkunft.mjs";

const POSES = ["POSE-M4-CONDITION-COMPOSITE.json"];

for (const nom of POSES) {
  it(`M4 — la pose « ${nom} » décrit encore ses entrées`, () => {
    const chemin = join(import.meta.dirname, nom);
    expect(existsSync(chemin), `pose absente : relancer la garde lente avec --poser`).toBe(true);
    const bloc = JSON.parse(readFileSync(chemin, "utf8"));
    const d = derives(bloc.herkunft);
    expect(
      d.map((x) => `${x.quoi} (attendu ${x.attendu}, vu ${x.vu})`),
      `la pose de « ${bloc.outil} » ne décrit plus ses entrées — RELANCER :  ${bloc.commande}`,
    ).toEqual([]);
  });
}
