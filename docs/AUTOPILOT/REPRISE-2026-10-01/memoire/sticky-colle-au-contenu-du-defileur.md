---
name: sticky-colle-au-contenu-du-defileur
description: "30.09 : un sticky top:0 colle au bord du CONTENU de son défileur ; le padding du défileur (.phc-voile, 24 px) devient une bande où le contenu défile au-dessus de l'en-tête. Mesurer par elementFromPoint, essayer par une règle en fin de BODY"
metadata:
  node_type: memory
  type: reference
  originSessionId: 59825252-f399-4bbe-b0b6-8d4f3a41edfb
  modified: 2026-09-30T18:47:43.362Z
---

Le 30.09, dans les panneaux de la phase C, j'ai mesuré au navigateur (1024 px) :
- l'en-tête collant `.phc-panel>.kvb>.kvb-kopf` (sticky, `top:0`) s'arrête à 24 px du bord du voile `.phc-voile`, qui est le défileur (`overflow-y:auto`) ;
- ces 24 px sont le `padding-top` du voile, et `elementFromPoint` y trouve le contenu qui défile (« Anlage B… », des TH) ;
- même bande en bas sous `.phc-panel>.ckl>.ckl-akt` (sticky, `bottom:0`).

**Pourquoi :** un élément collant se colle au bord du contenu de son défileur, pas à son bord extérieur. Le rembourrage du défileur reste une fenêtre sur ce qui passe dessous.

**Correctif, commité en 000ee400 (30.09 soir) :**
- l'air du voile est dans une variable, `--voile-luft` (24 px au bureau, 8 px sous 430 px) ;
- l'en-tête colle à `top:calc(var(--voile-luft, 0px) * -1)` ;
- le pied, dont le rembourrage porte déjà la zone sûre, colle à `bottom:calc((var(--voile-luft, 0px) + var(--sicher-unten)) * -1)`.

Défilés, ils couvrent la bande ; au repos, rien ne bouge. Mesuré à 1 024 et à 375 px. Le banc p2.phasec-premium « ⑦ bis » calcule la bande restante, et son témoin rejoue l'ancienne feuille.

**Même défaut dans le Schicht-Detail, corrigé en b2ee814b :** au téléphone, le défileur est `.modal-b` (16 px d'air), et le contenu passait au-dessus de `.sd-kopf`. PIÈGE, mesuré : au bureau le défileur est la carte `.modal`, sans air. Un décalage de -16 px y coupait le titre. Le décalage `--modal-b-klebt` n'est donc posé que dans le bloc 560 px, là où `.modal-b` défile vraiment. Toujours mesurer QUI défile à chaque largeur avant de poser le décalage.

**Pièges de la mesure :**
1. L'app pose sa feuille par `<style>{css}</style>` DANS le body. Une règle d'essai mise dans le `<head>` perd la cascade à spécificité égale : la mettre en fin de `<body>`, puis la retirer.
2. `getBoundingClientRect` donne des pixels de page (1024 de large), alors que l'outil de clic vise dans le repère de la capture (800) : convertir, ou cliquer par référence.
3. Le banc p2.phasec-premium épingle `top: 0` et `bottom: 0`. C'est la valeur CSS qu'il lit, pas la bande : un banc vert ne prouve pas l'absence de bande.

Voir [[banc-nest-pas-navigateur]], [[voile-cadre-sur-un-ancetre]], [[clic-sur-l-emballage]].
