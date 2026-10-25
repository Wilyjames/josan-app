---
name: dokumenttyp-kategorie-defaut
description: Une catégorie absente du catalogue condamne sa fiche en silence ; le symptôme visible était « pourquoi Aufenthaltstitel ne peut pas être Pflicht ? »
metadata: 
  node_type: memory
  type: project
  originSessionId: 969975d8-bd2e-4ef6-b601-7840735f457e
  modified: 2026-08-21T22:05:10.658Z
---

Corrigé et déployé le 22.08.2026. `standardTypenSicherstellen()` semait
**Aufenthaltstitel** et **Arbeitserlaubnis** avec `kategorie: "aufenthalt"`, une valeur
absente de `DOKUMENT_KATEGORIEN` **et** de l'enum SQL `public.dokument_kategorie`
(six valeurs : schein, pruefung, medizinisch, vertrag, psa_quittung, sonstiges).

**Why:** le défaut avait deux étages. L'écran repliait l'affichage sur « Sonstiges », donc
personne ne voyait d'anomalie. Mais `dokumentTypSpeichern` VALIDE avant d'écrire et rendait
« Unbekannte Kategorie » ; or le bouton « Pflicht » réenregistre la fiche telle quelle. Ces
deux types étaient donc **définitivement figés**, sans message compréhensible et sans champ
pour se corriger, puisque la catégorie fautive n'était même pas affichée. C'est la famille
« le garde-fou qui cache le manque » ([[garde-fou-cache-manque]]) : la valeur de repli
masquait l'invalidité au lieu de la signaler.

**How to apply:** ne jamais inventer une valeur d'énumération côté JS sans la porter aussi
dans l'enum SQL, sinon l'écriture jumelle échoue et pas seulement l'affichage. Et une valeur
stockée illisible ne doit jamais empêcher de RÉÉCRIRE sa fiche : `dokumentTypSpeichern`
ramène désormais l'inconnu sur « sonstiges » avant de valider. Deux bancs dans
`src/modules/verwaltung/__tests__/repository.test.js` épinglent les deux moitiés, tous deux
vérifiés rouges sans le correctif. Voir aussi [[banc-nest-pas-navigateur]].
