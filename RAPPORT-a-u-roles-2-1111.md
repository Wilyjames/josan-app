# RAPPORT — A.u-roles — a/u-roles-2-1111 (remplace a/u-roles-1111 @dca57502d0, jamais fondue)

Base : origin/claude/coord-trains-27-28-pamhni @ 2a8b95bc09 (candidate du train 30).
Lignes (avant = après, aucun des trois fichiers touché) : App.jsx 22520 · styles.js 21440 · roles.js 1901.

## 1. R6 — rechte/rollen-inventar-wache.test.js:44

- Rejoué sur la base : `npx vitest run src/__tests__/rechte/rollen-inventar-wache.test.js` → 12 verts, 1 rouge :
  `src/modules/koordination/logic.js:1575 r !== "qm"` (NEUE Stelle).
- Cause : commit 9056cb1ef (10.11, « mod-koordination 10 », déjà dans le train) a écrit un 2ᵉ `r !== "qm"`
  dans `berichtAnlageNachgereichtNotifs`. L'inventaire ne connaît que le 1ᵉʳ (`…#r !== "qm"#1`, l.1547,
  einordnung `empfaenger`, « Bericht-Glocke ohne QM »). Ce n'est NI roles.js NI l'inventaire qui est en
  retard : c'est un nom de rôle neuf dans le code du module koordination.
- Bon côté de la correction : le module (M1.r31). On n'ajoute pas de ligne à la liste datée pour une
  redite (ce serait monter la borne du banc).
- `origin/a/rev-koordination-1111` @ 70719f19d1 : **CORRIGE R6**. Son dernier commit (« rev-koordination 7 »)
  remplace la l.1575 par les destinataires de `berichtGemeldetNotifs` (aucun rôle nommé). Preuve, jouée ici
  avec les deux fichiers de cette tête (logic.js, hooks.js) posés sur la base puis retirés :
  - rollen-inventar-wache : 13/13 verts ;
  - d3-ein-einziger-bericht-leser + mod-koordination-1111-10-anhang-glocke-ohne-qm : 41/41 verts
    (mêmes destinataires qu'avant, QM toujours sans cloche).
  Elle ne cause ni n'aggrave R6. Pas de FAUTE à envoyer à M1.r31.
- `git merge-tree --write-tree origin/coord/train-ecrans-5 origin/a/rev-koordination-1111` : propre
  (arbre 07532ed984, 0 conflit) ; la branche est à 24 devant / 3 derrière le train.
- Ce qu'il faut pour verdir le train : fondre a/rev-koordination-1111 @ 70719f19d1 (wagon de M1.r31).
  Rien à écrire dans roles.js, rien dans scripts/rechte/rollen-inventar-bestand.json.

## 2. Lot J — antraege.vorschuss_betrag_sehen / material.miete_geld

Lu : origin/a/lot-j-geld-sicht-1111 @ 9287a29b8c (RAPPORT, geldSicht.js, migrations 109000/109100, diff client).
- Le lot J ne touche PAS roles.js et n'en attend aucune ligne : les deux droits sont lus par
  `rechtOderStandard(<droit>, drole, <liste>)` ; les listes de repli vivent hors de roles.js
  (`MIETE_GELD_ROLLEN` dans material/miete.js, `VORSCHUSS_BETRAG_STANDARD` dans lib/geldSicht.js) ;
  geldSicht.js n'importe de roles.js que `DISPO_ALLOW` et `siehtLohnJePerson`, qui existent.
- Manque constaté HORS de mon fichier (→ A.q-dette / A.chef-lib, propriétaires de src/lib) :
  1. `src/lib/rechteKatalog.js` (SONDERRECHTE) ne porte ni `material.miete_geld` ni
     `antraege.vorschuss_betrag_sehen` : l'écran des droits ne peut pas les régler (le modèle
     `antraege.vorschuss_entscheiden` n'y est pas non plus : dette déjà existante, pas une régression).
  2. `src/lib/rechteModulKarte.js` KOPPLUNG_NIE_LISTE : deux droits d'argent, à ranger avec
     `lohn.betraege_lesen` / `antraege.vorschuss_entscheiden` (jamais donnés par un menu). À trancher
     par le propriétaire du fichier ; ajout pur, ne retire rien.
- Lignes roles.js de A.q-dette : aucune reçue (boîte vide à 04:55Z). Dès réception : écrites SUR une ligne
  existante (1901 inchangé), banc rouge→vert dans src/__tests__/u-roles-1111/.

## 3. Fautes routées vers roles.js

Aucune sur le bus (inbox A.u-roles vide ; aucune FAUTE roles.js dans inbox/ ni cc/ à 04:55Z).

## Bancs joués (codes nus)

- src/__tests__/rechte/rollen-inventar-wache.test.js sur la base : 1 failed | 12 passed
- idem avec koordination de 70719f19d1 : 13 passed
- d3-ein-einziger-bericht-leser + mod-koordination-1111-10 avec 70719f19d1 : 41 passed

## POINT D'ARRÊT

R6 instruit : se verdit par la fonte de a/rev-koordination-1111 @ 70719f19d1 (rien chez moi).
En attente : lignes roles.js de A.q-dette (lot J) et fautes routées. Aucun fichier de code modifié sur cette branche.
