# PREUVE · contre-relecture CLIENT (règle VITESSE, delta seul)

Cible : `coord/hotfix-schicht` 44bf4ae53 → **3d9565d99** (patch-id du delta `f44f84984af6…`, conforme).
Aucun commit BEFUNDE n'était présent à la relecture (tête = 3d9565d99).

## VERDICT : ACCEPTÉ avec mineurs (tête 3d9565d99)

Les conditions de déploiement restent les mêmes : « Plan senden » de la semaine en cours
avant ou avec le déploiement, et pas de `v2:write_to=tables` sur un appareil de MA avant 150600.

## Chiffres

- Bancs du delta (bancs du lot + fichiers de test qui importent les fichiers touchés, hors
  pglite) : **59 fichiers, 1083 cas verts**.
- Mes rejeux (`zz-contre-client.test.js`) : 5/5.
- Mutants : **3/3 tués** :
  - X1 `planAm` ignore `ma` (7 tués) ;
  - X2 garde du mode update ôtée (3 tués) ;
  - X3 la cloche part toujours (3 tués).
- ESLint sur les fichiers touchés : 0. App.jsx n'est pas touché par le delta.
- merge-tree :
  - contre a1f95e4a4 : propre ;
  - contre ma-erreichbarkeit : les 2 conflits connus ;
  - contre coord/hotfix-schicht-rpc : 1 conflit, documentaire seulement (`TABLEAU/HOTFIX-SCHICHT.md`).

## Points rejoués

- **a) bde3901ea : levé.** Une écriture du MA le jour même garde sa Schicht visible, et
  `veraltet` reste vide. Le tampon `{ma:true, plan:null}` survit à pack/unpack.
  Enchaînement planificateur après l'envoi, puis MA : la Schicht reste cachée (`plan` garde
  la date du planificateur). Enchaînement MA puis planificateur : elle se cache à nouveau.
  La session MA pose bien `rolle:"mitarbeiter"` (App.jsx:1349). `planung.js:848` est le seul
  appelant de `planStandStempeln`.
- **b)+d) 25c077ee7 : R7 levé** (pendeln + geändert → seul le geändert). `best.faellige` =
  `wochenplanListe(...).faellige` : le compteur et l'acte jugent pareil. M9 est tué par le
  nouveau banc.
- **c) 06629459c : levé.** `glockeFuerMaGesendet` garde « Schicht erfasst » (X3 tué).
- **e) 3d9565d99 : TABLEAU corrigé (2 conflits). Mais le `union-hooks.diff` versé est ma
  recette d'AVANT b).** Voir le mineur 2.

## Mineurs (non bloquants)

1. **R7' : le mode update n'est détecté que par un « geändert ».**
   `wochenplanBestaetigen.js` : `if (aktualisiert.length)`. Scénario : un « pendeln »,
   puis une Schicht AJOUTÉE et renvoyée (offen), sans aucune Schicht modifiée. Le clic
   confirme les deux (rejoué : `faellige` = jours [3, 4]). La Schicht ajoutée est pourtant
   un update au sens de Wilfrid. Correction possible : détecter l'update aussi par
   `neueSeitBestaetigung` (la liste `gedeckt`).
2. **e) `RAPPORTS/HOTFIX-SCHICHT/union-hooks.diff`.** Sa ligne 91 garde
   `faellige: name ? faelligOhne(faelligeVon(week, wer, statusMap)) : []`. Or
   `faelligOhne` n'existe plus depuis b) : appliquée telle quelle au train, l'union ne
   compile plus. Il faut `faellige: name ? wochenplanListe(week, wer, statusMap, { ausser }).faellige : []`
   et retirer `faelligeVon` de l'import.
3. **À reporter dans le complément RPC.** Le juge SQL lit `-> 16 ->> 'am'`. Avec un tampon
   MA, il faut lire `plan` quand `ma` est vrai. Sinon le serveur refuse la confirmation
   d'une Schicht que le MA a lui-même touchée après l'envoi et que le client montre
   (serveur plus strict : rupture de parité, pas de fuite).
