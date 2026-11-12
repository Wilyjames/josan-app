---
name: deploiement-prevenir-les-autres-fenetres
description: "Avant un déploiement, écrire aux autres sessions vivantes (ListAgents + SendMessage) et leur donner l'heure exacte de la bascule après coup"
metadata: 
  node_type: memory
  type: feedback
  originSessionId: 6ffeded5-b99b-4a1f-9795-bafe17252919
  modified: 2026-09-13T17:16:06.366Z
---

Ordre de le propriétaire, 13.09.2026 : « synchronise toi avec l'autre fenêtre pour le
déploiement ». Ce n'est pas une politesse : ce jour là une fenêtre rejouait
26 cibles sur le staging depuis 14 h 05 et un verdict pris à cheval sur la
bascule n'aurait rien valu.

**Why:** deux fenêtres partagent l'arbre ET les deux mondes en ligne. Déployer
sans prévenir peut emporter du travail non poussé, doubler un déploiement, ou
— le plus vicieux — fausser des mesures en cours sans que personne sache
pourquoi.

**How to apply:**
- `ListAgents` pour trouver les sessions vivantes, `SendMessage` à chacune :
  ce que je déploie (commit, hash du build, ce que ça change), et trois
  questions — des commits non poussés à embarquer ? un déploiement ou une
  mesure en cours ? un piège connu à me signaler ?
- Vérifier leurs affirmations plutôt que de les croire : `git merge-base
  --is-ancestor`, `git rev-list --count origin/<branche>..HEAD`, et relire
  moi-même les chiffres qu'elles citent. Le 13.09, les deux fenêtres m'ont
  donné des nombres périmés de bonne foi, et l'une m'a attribué un travail qui
  n'était pas le mien.
- APRÈS la bascule, leur donner l'heure exacte (staging et production) pour
  qu'elles marquent la césure dans leurs mesures.
- **Le danger va aussi dans l'AUTRE sens, et il est silencieux.** 13.09, 19 h :
  une troisième fenêtre m'a prévenu que nous étions DEUX à déployer le même
  jour. `merge-base --is-ancestor` m'a rassuré sur mon build (il contenait le
  correctif de l'autre), mais l'inverse restait vrai : si l'autre fenêtre
  redéployait depuis son ancien worktree, elle remettait en ligne un build
  antérieur et effaçait mon correctif, avec un « Success » des deux côtés et
  personne pour s'en apercevoir. Un worktree de déploiement est périmé dès
  qu'un autre a basculé : le leur dire explicitement, et supprimer le mien
  après la bascule.
- Ne jamais faire à leur place ce que leur utilisateur leur a interdit, et ne
  pas amender leurs registres : le 13.09, une fenêtre arrêtée par le propriétaire m'a
  signalé une ligne fausse dans son BEFUNDE.jsonl — elle reste à elle.
Lié : [[deploiement-toujours-moi]], [[ne-pas-ecraser-l-autre-fenetre]], [[deploiement-arbre-propre]].

**17.09.2026 : le correctif qui n'est pas sur la branche partagée est effacé par le
déploiement SUIVANT, en trois minutes.** J'ai basculé bd5309b8 (icônes + correctif de
manifeste) depuis une branche de déploiement à part, à 10 h 37 min 50 ; la fenêtre
Dokumentation a basculé b9252c25 (tête de v2-socle, SANS mon correctif) à 10 h 40 min 00,
de bonne foi et prévenue. La prod a servi le fond blanc jusqu'à la bascule suivante.
Trois fenêtres déployaient le même matin. Règle : le commit que je déploie doit être la
TÊTE de la branche partagée (ou y être poussé AVANT ma bascule), jamais une branche à
côté « pour ne pas embarquer le travail des autres » ; si la tête porte du travail d'un
autre qui n'est pas prêt, on s'accorde sur UN porteur et une heure, on ne contourne pas.
Et « attends une heure » demandé par une fenêtre : le propriétaire a demandé pourquoi attendre ;
la courtoisie entre fenêtres ne prime pas sur son ordre, la mesure coupée se reprend.
