---
name: arbre-partage-avec-proprietaire
description: "le propriétaire ET les workers freres editent/commitent dans le MEME arbre pendant un tick : les numeros de ligne bougent, et un frere qui fait `git add docs/` emporte tes fichiers deja stages dans SON commit"
metadata: 
  node_type: memory
  type: feedback
  originSessionId: 8db7b918-07f4-4f4c-90c6-35296bde2113
  modified: 2026-09-23T17:35:16.027Z
---

Le 27.08.2026, pendant un tick marathon, `docs/TEST-ULTIME/RETEST-QUEUE.md` a
gagne 8 lignes entre le boot et l ecriture du verdict : deux commits de le propriétaire
(`ffd4e08d`, `6133cb51`) tranchant Q10 a Q17 sont arrives sur `v2-socle` depuis
sa session interactive, dans le meme repertoire de travail. Tous les numeros de
ligne ont glisse de 6, puis de 8, et le curseur est passe d une `P3` a une `P1`.

**Why:** un worker headless n est PAS seul dans l arbre. Un fichier lu au boot
peut ne plus etre le meme trente minutes plus tard, alors que `git status` le
disait propre aux deux moments (parce que l autre session avait commite entre
les deux). Editer par index de ligne aurait ferme la mauvaise ligne de file.

**How to apply:**
- adresser toute ligne de registre **par son titre**, jamais par son numero ;
  faire echouer bruyamment le script si le titre est introuvable ;
- avant d ecrire un verdict, relire `git log --oneline -6` : si HEAD a bouge
  depuis le boot, recompter la file avant de choisir le curseur suivant ;
- n ecrire dans les gros registres qu en `append` pur, et verifier
  `git diff --numstat` = `N insertions, 0 suppression` pour prouver que rien de
  l autre session n a ete ecrase ;
- ce n est ni un worker concurrent ni de la saleté d arbre : ne pas emettre
  `BLOCKED_DIRTY_WORKTREE`, et ne jamais annuler le travail humain.

Voir [[test-final-termine]], [[banc-nest-pas-navigateur]], [[wortlaut-fait-foi]].

**Ce n est pas que le propriétaire (29.08.2026).** Des workers freres de la meme serie
tournent en parallele dans cet arbre. Pendant la cloture de K-0082, j avais
stage `BAUJOURNAL.md` et `KAMPAGNE-STAND.json` ; un tick R12 concurrent a fait
un `git add docs/` large et les a emportes dans SON commit (`cbee7bf3`) avant
que je committe les miens. Rien n a ete perdu -- mon texte etait bien dans HEAD
-- mais mes fichiers avaient disparu de `git status` sans que je les aie
commites, ce qui ressemble a s y meprendre a une perte.

**How to apply (ajout) :**
- ne jamais supposer qu un fichier stage le restera : entre le `git add` et le
  `git commit`, un frere peut le committer a ta place ;
- si un fichier a toi disparait de `git status`, verifier `git show HEAD:<f>`
  AVANT de conclure a une perte et de le reecrire -- le reecrire par dessus
  ecraserait le travail du frere ;
- stager par chemins explicites, jamais `git add docs/` en fin de tick, pour ne
  pas emporter soi-meme le travail en cours d un autre.

**Troisieme forme, mesuree le 12.09.2026 : l autre fenetre JETTE tes edits non
commites.** Pendant l audit de securite, mes modifications d `index.html` (police
hebergee localement) et de `src/AuthGate.jsx` (liens legaux, plancher du mot de
passe) ont disparu de l arbre partage. Mesure : `git status` ne les listait plus
et `git diff 8c629a36 HEAD -- index.html src/AuthGate.jsx` etait VIDE, donc
personne ne les avait modifies -- un `checkout`/`restore` de l autre fenetre les
avait simplement effaces. Les fichiers NEUFS (`public/_headers`, les deux pages
legales, la migration) avaient survecu : un checkout ne touche pas les fichiers
non suivis.

**How to apply (ajout) :**
- un fichier DEJA SUIVI que tu modifies dans l arbre partage est volatil ;
  un fichier NEUF ne l est pas. Commiter vite, ou travailler dans l arbre isole ;
- distinguer les deux causes avant d accuser : `git diff <base> HEAD -- <f>` vide
  = personne n a edite, c est un checkout ; non vide = vraie edition concurrente ;
- le refuge est un arbre de deploiement NEUF, fige sur le commit a verifier
  (voir [[deploiement-arbre-propre]]) : c est la que la verification (banc +
  build) dit la verite sur TON seul changement. L ancien refuge permanent
  `Temp/vt2609-deploy` (fige a 3c2b134d, a moitie demonte) a ete SUPPRIME le
  23.09 sur ordre de le propriétaire : un arbre de deploiement qui survit a sa bascule
  devient un piege, un redeploiement depuis lui remet l ancien paquet en ligne.
  On le cree pour la bascule, on le retire apres (jonction `node_modules` d abord) ;
- `git push origin HEAD:v2-socle` pousse AUSSI les commits locaux des autres fenêtres
  (23.09 : le `82d70d2e` de la fenêtre BE est parti avec le mien). Avant chaque push,
  `git log origin/v2-socle..HEAD` et contrôler chaque commit (fichiers, jetons,
  adresses) ; ou pousser un commit précis (`git push origin <sha>:v2-socle`) ;
- pour commiter sans emporter leur ouvrage quand un gros fichier est partage
  (`src/i18n.auto.js`) : sauvegarder le fichier, y poser `git show HEAD:<f>`,
  rejouer TES seules additions, `git add <f>`, restaurer la sauvegarde, puis
  committer. L index garde ton sous-ensemble, leur arbre de travail est rendu
  intact. Mesure de controle : `git diff --cached --numstat` doit montrer TES
  lignes seules.
