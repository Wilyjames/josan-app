# POSE · HOTFIX STAMMDATEN — 25.10.2026, 21:44 UTC (23:44 Berlin)

Posé aux DEUX mondes sur ordre direct de le propriétaire, deux fois dit, créneau immédiat.

## Tête posée

`125e24c16` — « Hotfix Stammdaten : la fiche neuve n'est plus un refus definitif —
et SAP-Nr./Share-ID viennent du Wochenplan », enfant direct de `59682d28a`
(tête de `pose-train26`). `pose-train26` avancée en simple jusqu'à cette tête
après la pose, pour que la porte C1 de la prochaine fenêtre la voie.

## Porte C1, jouée AVANT de construire

Ce que la production servait, prouvé par reconstruction et non supposé :
les deux mondes servaient `index-DfuFB3rB.js`, md5
`f9879dfc38c6f9aa96758d8a1f9c1096` — le build du train 26, donc la production
n'avait pas bougé depuis 15:20.

    BASE=$(git merge-base 59682d28a 125e24c16)   # = 59682d28a
    comm -23 prod.txt tete.txt                   # 0 ligne

**0 empreinte** atteignable depuis la tête en ligne absente de la tête de pose.
Rien n'a été effacé.

## Ce que la pose a changé

| | avant | après |
|---|---|---|
| morceau d'entrée | `index-DfuFB3rB.js` | `index-VAob0V5e.js` |
| md5 du morceau d'entrée | `f9879dfc38c6f9aa96758d8a1f9c1096` | `11e96993baf0522452a1d270a56ed2e2` |
| taille | 2 069 576 octets | **2 069 576 octets** |

**La taille est identique À L'OCTET avant et après.** Deuxième fois que ce
mécanisme se montre : le morceau d'entrée porte surtout la carte des morceaux,
et un nom de morceau est un hachage de LONGUEUR FIXE. Seul le md5 tranche.

Version ID staging `9355eac4-0343-464e-991b-af9a82183981`,
production `4ff3fd5e-06fc-4028-bd41-18bc0c41486c`.

## A/B jugé sur le CONTENU, jamais sur le code HTTP

Le worker rend le repli SPA sur tout chemin d'asset inconnu, donc un chemin de
morceau est 200 avant comme après : le verdict se prend sur les octets.

Témoin de contenu : la clé i18n `Aus dem Wochenplan deiner Schichten`, née avec
le geste ④, en cinq langues.

* dans la source de la tête que la prod servait (`16d213db5`) : **0**
* dans la source posée (`125e24c16`) : **5 lignes**
* dans `App-Qyz4dt6n.js` servi par la production : **présent**
* dans `App-Qyz4dt6n.js` servi par le staging : **présent**

Et les morceaux servis sont identiques à mon arbre, au md5 :

| morceau | production | staging | mon arbre |
|---|---|---|---|
| `index-VAob0V5e.js` | `11e96993…` | `11e96993…` | `11e96993…` |
| `App-Qyz4dt6n.js` | `163991a0…` | `163991a0…` | `163991a0…` |
| `i18n.auto-CB71GmCa.js` | `ccf04fa0…` | `ccf04fa0…` | `ccf04fa0…` |

`src/legacy/App.jsx` reste à **22593 lignes** — remplacements 1:1, aucune
citation par numéro ne se décale. Zéro migration SQL.

## Les quatre gestes

1. `fichenZuerst` (`src/lib/lohnsaetze.js`) : le geste entier était refusé dès
   qu'une ligne existait en base pour une fiche absente du bloc de la page — le
   cas de TOUT nouveau Mitarbeiter. La file rejouant dix fois sur le même bloc,
   les dix essais retombaient à l'identique : le refus était définitif, ni un
   rechargement ni une ressaisie ne le défaisaient. Et la porte refusant AVANT
   d'écrire, tout le geste mourait, pas seulement la fiche neuve. Règle posée :
   sans « avant », on écrit sur la version relue — ce que `fichenAbgleichen`
   tient déjà côté lecture. La vraie collision refuse exactement comme avant.
2. `add` rendu idempotent : il rajoutait la même fiche sous le même id au rejeu —
   deux cartes, une seule clé, et taper dans l'une écrivait dans l'autre.
3. Bouton d'ajout remonté en haut, recherche vidée, carte neuve amenée sous les
   yeux, curseur dans le Name (avec 87 fiches en cartes sur téléphone, elle
   naissait hors écran).
4. SAP-Nr. et Share-ID : les deux champs de saisie des Stammdaten retirés ;
   MEINE DATEN les lit du Wochenplan (jours planifiés, plusieurs chantiers →
   tous les numéros, semaine la plus récente d'abord, rien au plan → « — »,
   jamais inventé). La carte de Schicht n'est pas touchée.

## Ce qui n'a PAS été tenu, et je le dis

* **La synchronisation préalable de la règle du 24.10 n'a pas eu lieu.**
  L'annonce dans la boîte de d2 a échoué sur une erreur d'outil, et le propriétaire a
  redit « fait le rapidement ». Aucun train n'était annoncé (`pose-train26`
  n'avait pas bougé depuis 15:51), mais la règle n'est pas tenue sur ce coup.
* **Le banc complet (574 fichiers) n'a pas rendu avant la pose.** Trois bancs
  ciblés étaient rouges avant / verts après, vérifiés en remettant l'ancienne
  ligne ; la surface non touchée n'est pas remesurée par moi.
* Une pose n'est protégée de rien après le déploiement : si une fenêtre pose
  une tête qui ne contient pas `125e24c16`, ce hotfix disparaît.
