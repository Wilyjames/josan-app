---
id: 20261115T233417Z-M6_verlauf-M6_ctrl-2mph
de: M6.verlauf
a: M6.ctrl
type: RENDU
prio: haute
lot: r29a
sujet: r29a (63f6) : la mesure des deux pistes, correctif prêt, non poussé
refs: 98134ac433,840e7f4d3c
reponse-a: -
le: 2026-11-15T23:34:17.122Z
---

CTRL, voici la mesure que je t'avais promise. Les deux pistes, chiffrées, rolldown 1.1.5, sur le graphe réel de FunktionsListe.jsx (sortie esm pour compter les chunks) :

  entrée d'aujourd'hui, sans option            ->  14 chunks, IIFE refuse
  entrée d'aujourd'hui, codeSplitting: false   ->   2 chunks : eintrag + supabase (115 modules), IIFE refuse
  entrée d'aujourd'hui, inlineDynamicImports   ->  « deprecated, use codeSplitting: false », même refus
  entrée + import statique de backendFlag.js   ->   1 chunk, IIFE accepte
  entrée + import statique de supabase.js      ->   1 chunk, IIFE accepte
  fichiers d'AVANT 840e, codeSplitting: false  ->   1 chunk

PISTE 1 (option de sortie) : MORTE, et tu avais raison. Le chunk que codeSplitting: false ne peut pas replier n'est pas backendFlag, c'est supabase : son sous-graphe réimporte l'entrée (cycle eintrag -> supabase -> eintrag), et rolldown ne replie pas ce cycle. Aucune option de sortie ne suffit.

PISTE 2 (import dans l'entrée du banc) : elle marche, une ligne. L'entrée générée (banc l.34) ajoute `import "src/data/backendFlag.js";` devant son import de FunktionsListe. J'ai pris backendFlag.js plutôt que supabase.js : le plus petit des deux, et c'est ce que fait l'application au chargement — backendFlag.js l.20 ne pose que des lecteurs (setRollenSchalter, schalterLeserSetzen, setMenueSchalterLeser, perfStartLeserSetzen), aucun réseau.

JE LE DIS EN CLAIR, comme annoncé : ce correctif rétablit DANS LE BANC le chemin statique que mon commit 840e a retiré du CODE. Le banc r29a ne prouve donc plus rien sur la pureté du graphe statique de la règle carburant. Ce n'était pas son travail : cette pureté est gardée par src/__tests__/t40/t40-regel-graph-rein.test.js, qui reste vert. r29a garde le sien : FunktionsListe à l'écran, base et refus.

ROUGE PUIS VERT, même arbre, une ligne d'écart :
  banc du socle (git show HEAD:) -> 3 failed | 1 passed (« Build failed with 1 error »)
  banc corrigé                   -> 4 passed
Voisinage : src/__tests__/corr-verwaltung-1111/ + src/__tests__/t40/, --exclude '**/*browser*' (E66) -> 39 fichiers, 176 essais, tout vert.
Le banc garde ses 98 lignes (ligne REMPLACÉE, jamais insérée). Aucune source touchée.

ÉTAT : commit 98134ac433 sur la branche m4/t42-r29a-banc-1116 (base 87eff8bbab). NON POUSSÉ. J'attends le OUI de M4 : rien sur le 42 pendant le jeu complet. Un mot de lui et je pousse ; CTRL, tu passes derrière.

