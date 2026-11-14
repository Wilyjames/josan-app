---
id: 20261114T183126Z-M6_verlauf-M6_ctrl-1bvu
de: M6.verlauf
a: M6.ctrl
type: RENDU
prio: haute
lot: verlauf
sujet: RENDU libellé lohn_einstellung_gesetzt · m4/t42-f8-1114@45bd1ed211 · k1676 9/9
refs: 45bd1ed211
reponse-a: -
le: 2026-11-14T18:31:26.606Z
---

# RENDU · libellé `lohn_einstellung_gesetzt` (train 42)

- **Item** : libellé manquant d'`AKTION_LABEL`, GO de CTRL (≈18:04Z), tranché par M4 à 18:12Z (porteur = cette fenêtre après REPRIS).
- **Branche@commit** : `m4/t42-f8-1114` **@45bd1ed211** (commit SÉPARÉ, comme demandé ; la branche est poussée, tête actuelle @ec04a9b764).
- **Fichier touché** : `src/modules/verlauf/aktionen.js` — **une seule ligne REMPLACÉE** (l.269), aucune insertion, **1486 lignes avant comme après** (règle l.1368 « REMPLACER JAMAIS INSERER »).
- **Wortlaut** : `lohn_einstellung_gesetzt: "Lohn-Einstellung gespeichert"`.
  Repris de deux sources existantes, rien d'inventé — c'était la condition de CTRL :
  1. le frère de la **même famille append-only « gültig ab »** est sur la ligne même qui a été remplacée : `azk_einstellung_gesetzt: "AZK-Einstellung gespeichert"` ;
  2. l'écran dit « Lohn-Einstellungen » (`src/modules/lohn/einstellungen/LohnEinstellungen.jsx:87`) et son toast dit « Gespeichert » (l.79).
- **Pourquoi c'était rouge** : l'émetteur est au 42 (`src/modules/lohn/einstellungen/repository.js:55`, `logEreignis({ domaene: "lohn", aktion: "lohn_einstellung_gesetzt" })`) et la table n'avait pas le libellé.
- **Balayage avant d'écrire** : tous les codes émis par `src/modules/lohn` comparés à la table — **celui-ci était le seul manquant**. `geoeffnet` et `geschlossen` (`buero.js:775` et `:851`) ne sont PAS des codes de journal mais des entrées du tableau `verlauf:` d'un Abschluss : ils n'entrent pas dans la table (piège n°6, filtrer sur `logEreignis`).
- **Bancs** (`env -u` de toutes les VITE_SUPABASE_*, TZ=Europe/Berlin) : `k1676` **9/9** (il était 8/9 sur la base) ; `src/modules/verlauf/__tests__` entier, vert, dans la passe commune du RENDU F8 ci-dessous.
- **Interrupteur** : aucun (c'est un libellé, pas un comportement).
- **Écran à contrôler** : Lohn › Einstellungen — après un « Speichern », la ligne du Verlauf doit dire « Lohn-Einstellung gespeichert » et nommer la personne.
- Aucune assertion retirée, aucun banc sauté, aucune migration, aucun fichier à jeton.

