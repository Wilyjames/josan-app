# Interrupteur `material:entwurf_veraltet_pruefen` — le brouillon périmé est refusé (MT-05, P064-02)

14.11.2026, M1.ba-22, train 41. Client seul, aucune migration, aucun droit ne change.
Code : `src/modules/material/entwurfVeraltet.js`, lu par `src/modules/material/repository.js`
(`mieteSpeichern`, la seule porte d'écriture d'une location) ; l'état lu est posé par
`entwurfAus` dans `src/modules/material/mieteGesten.js` (champ `stand`).
Banc : `src/modules/material/__tests__/mt05-miete-entwurf-veraltet.test.js` (clé EIN/AUS, deux onglets).

## Ce que fait l'interrupteur
- AUS (défaut) : l'enregistrement d'aujourd'hui. Le dernier qui enregistre gagne, en silence.
- EIN (`"an"`) : le brouillon porte l'état qu'il a LU. Si cet état n'est plus celui du magasin,
  la porte refuse avec « Der Mietvorgang wurde inzwischen geändert — bitte neu öffnen ».
  Rien n'est écrit, le premier enregistrement reste entier ; il suffit de rouvrir la fiche.
- Un brouillon SANS `stand` (création, onglet ouvert avant la pose) n'est jamais jugé.

Mesure d'origine (P064-02) : deux personnes ouvrent « ✎ Bearbeiten » sur la même location ;
la seconde écrasait tout ce que la première avait écrit, sans un mot.

## Pourquoi une clé
Décision M5 …5wf7 : un REFUS qui n'existait pas est un comportement neuf, donc PROTOCOLE §5 —
il s'allume sur décision, pas à la pose. Le texte du motif (P064-06) reste, lui, sans clé.

## Contrôle avant d'allumer
- Contrôle visuel (règle du propriétaire du 13.11) : Material › Mietmaterial › « ✎ Bearbeiten »,
  deux onglets sur la même location, à 390 et 1440 px, en clair et en sombre — le motif doit se lire
  en entier dans la boîte et le formulaire ne doit rien perdre.
- Vérifier avec le propriétaire qu'un refus est préférable à l'écrasement silencieux : sous EIN,
  une personne qui enregistre un vieil onglet verra une erreur au lieu d'un succès.
