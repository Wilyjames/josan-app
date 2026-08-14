# CAPSULE — Einsatzsteuerung 360°

**Étape E0 SOCLE : CLOSE** · **Curseur → E1 BEFUND, unité U1.1**
Prochain défaut libre : **n153**

## E0 — ce qui est acquis (chiffres, pas adjectifs)
| unité | verdict | preuve à l'écran |
|---|---|---|
| U0.1 `maId` sur la Schicht | PASS-JOUE | `★ 4.6` disparaît quand on désigne l'autre Daniel · défaut **n152** |
| U0.2 une seule porte | PASS-JOUE | refus + `🔒 Nicht verfügbar [URLAUB]`, les deux côtés |
| U0.3 état de donnée | PASS-MESURE | pure ; premier écran à U5.4 |

Revue d'étape : **6 trouvailles, 2 graves**, toutes corrigées et benchées
(congés rapprochés par nom · discriminant non unique · date de référence des
documents · `summe([])` · « ca. » de trop · `isoVon` UTC). Sécurité : rien de
HIGH/MEDIUM ; téléphone retiré de la désambiguïsation.
**Gardes G8 et G1 rejouées à l'écran** sur build `D_ZOY-F2`.
Suite : 373 fichiers / 6478 tests / 0 échec.

## U1.1 — L'UNITÉ À OUVRIR MAINTENANT
`befund(kontext, entwurf)` PURE dans `mod/logic.js`. **Trois couches, jamais
fondues** :
· **A interdits** — vient de `darfEingeplantWerden` (déjà écrit, U0.2)
· **B avertissements** — ArbZG (`arbzgMap`), Ruhezeit, certificat expiré
  (`expiredCerts`), pas de lit (module unterkunft). NE BLOQUENT JAMAIS.
· **D Datenlage** — ce qu'il ne sait pas. Producteurs déjà en place :
  `personDerZelle` rend `quelle:"unbekannt"` + `grund` ; la porte rend
  `unbekannt:true` ; `summe` rend `fehlend[]`.
**Chaque item porte son motif ET SA RÉPARATION** — c'est la clause du
concept, et c'est elle qui fait de E1 le moteur de qualité des données.

## Action suivante exacte
1. banc `mod/__tests__/u1-1-befund-drei-schichten.test.js` AVANT le code :
   les trois couches ne se mélangent jamais ; un avertissement ne bloque
   jamais ; chaque item a une réparation nommée.
2. réutiliser, ne pas réécrire : `arbzgMap` et `expiredCerts`
   (`lib/planungsAssistent.js`), `darfEingeplantWerden` (mod/logic.js).
3. `npx eslint …` puis `npx vitest run > $SCRATCH/vitest.log; echo EXIT=$?`
   — **lire le code de sortie DANS LE FICHIER**. Le harness annonce celui du
   `echo` : il a annoncé « 0 » sur une suite à 6 échecs et sur un déploiement
   réseau échoué, le 14.08.

## Piège de méthode à ne pas répéter (14.08)
Un banc dont le montage ne déclenche pas la règle et qui **s'en excuse par un
commentaire** ne teste rien. Vérifier les CHAMPS réels que lit la fonction
appelée : `maPlanbar` veut `typ.pflicht` et `dok.pruefung:{status}`.

## Navigateur — état à reprendre tel quel
Onglet `seed`, `https://josan-cockpit.de`, **connecté** (`wilfried_r@yahoo.fr`).
Profil `master` — JAMAIS changé. Mode démo : **éteint**.
Recettes : démo = `sessionStorage.josan_demo="1"` + reload · congé approuvé
Teddy Noumsi le **2026-08-20** · la tabulation dans `computer{type}` ne change
pas de champ · le Kasten empile les jours (chercher le texte « Donnerstag »).
Aucun objet `P-*` en production.

## Tâches de fond / fichiers
Aucune tâche en cours. Arbre propre au commit `594b38a`.

## Trois derniers commits
594b38a etape E0 close — le socle, et six trouvailles de revue sur mon propre code
44735f9 E0 U0.3 : l etat de donnee, et le total qui refuse de mentir
720fca2 E0 U0.2 : une seule porte pour la couche A, appelee par les cinq cotes
