---
name: arreter-une-tache-narrete-pas-ce-quelle-a-lance
description: "23.09 : TaskStop a tue l enveloppe de la tache mais pas le script sh qu elle portait ; le script a continue sa boucle d attente et a lance le balayage tout seul douze minutes plus tard, apres que j avais annonce a une autre fenetre que rien ne tournait. Verifier l arret PAR PROCESSUS, et ne jamais confier un declenchement differe a un script qu on croit pouvoir rappeler."
metadata:
  node_type: memory
  type: feedback
  originSessionId: fccced87-22ca-4882-8ef8-0327eb03354d
  modified: 2026-09-23T16:06:03.924Z
---

Le 23.09, une autre fenetre voulait deployer et m a demande si une mesure tournait. J avais arme un lanceur : un script `sh` en tache de fond qui attendait, minute par minute, que la memoire repasse 1,1 Go avant de lancer le troisieme tour des 469. J ai appele `TaskStop` sur la tache, puis VERIFIE que le balayage n avait pas demarre (le journal n existait pas), et j ai repondu « rien ne tourne, rien ne se lancera tout seul ».

C etait faux. `TaskStop` a tue l enveloppe de la tache, pas le `sh.exe` detache qu elle portait. Le script a poursuivi sa boucle ; a 17:20:28 la memoire est montee a 1 460 Mo et il a lance `be-treiben`, qui a demarre `be-lauf --profil mitarbeiter`, `schirm.mjs` et neuf Chrome. Je l ai vu par le Monitor, tue le lanceur puis la mesure, et revérifie par processus. Cout reel, mesure et non suppose : deux minutes de jeu, **zero verdict ecrit** au registre (`be-lauf` n ecrit qu a la fin d un profil). Mais pendant douze minutes une autre fenetre a cru pouvoir deployer sur un monde au repos.

**Why:** un arret d outil porte sur ce que l outil connait, pas sur la descendance detachee qu il a semee. Et une verification faite JUSTE APRES l arret ne prouve rien quand ce qu on a arrete est un differe : il n avait pas encore agi, voila tout.

**How to apply:** apres un arret, verifier PAR PROCESSUS que la descendance est morte (`Get-CimInstance Win32_Process` filtre sur la ligne de commande : `be-treiben|be-lauf|schirm\.mjs`, et le script lanceur lui-meme), pas seulement que l effet n a pas eu lieu. Mieux : ne pas confier un declenchement differe a un script de fond quand une autre fenetre depend de ce qu on lui annonce ; attendre et lancer a la main. Et quand on a dit quelque chose de faux a un pair, le corriger tout de suite avec ce qui a ete mesure, y compris ce qui peut rester dans le monde. Voir [[tache-fond-timeout]], [[port-ouvert-navigateur-mort]], [[mutex-msix-invisible]], [[prevenir-les-autres-fenetres-avant-de-deployer]].
