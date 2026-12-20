# fix:planspiel_innen_bau_ln_1220

**Clé** : `read_from["fix:planspiel_innen_bau_ln_1220"]` = "an". Livrée AUS. Clé `fix:` : aucune ligne dans plan.js.
**Profil** : jedes Büro-Profil mit Planspiel, das das Innere einer „Baustelle“ öffnet und die Ansicht `ln` hat. Wirkt nur mit `planspiel:innen_quellen_1218` UND `fix:planspiel_innen_quellen_1220`.
**Rückweg** : clé absente, illisible ou différente de "an" → `host/innenBauLesen1220.js#jeBau1220` rend l'objet reçu lui-même (point d'accroche de 9d60604025, aucune lecture de plus, rendu identique à l'octet ; banc `host/__tests__/innen-bau-lesen-1220.test.jsx`). SQL : `update public.app_config set value = value - 'fix:planspiel_innen_bau_ln_1220' where key = 'read_from';`

**Pourquoi** : ordre COORD2 n°99 (B). En prod l'intérieur Baustelle ne reçoit pas `ln` → « nicht gelesen ».

**Le lien sûr par id** (aucun nom) : la CLÉ d'une fiche de `state:ln` est `<woche>|<bi>|<tag>` (`src/modules/ln/hooks.js:771`, `ln/logic.js:61`) = le Kasten n° `bi` de la semaine du Wochenplan, jour `tag`. La semaine de l'hôte (`weeks[].tag`, `monday`) donne la date ; les Schichten de l'hôte (`kasten` = `bi`, `datum`, `lesen/innen/_schichten.js`) donnent l'id Stammdaten de la Baustelle. Le champ texte `baustelle` et le nom `wer` de la fiche ne sont JAMAIS lus (P-INNEN-LIEN-MA § 3 : un nom n'est pas une identité).

**La lecture** (existante, aucune écriture, aucune migration) : `sGet("state:ln")` (`src/lib/storage.js`), la lecture de l'écran LN-Management (`ln/repository.js:63`, `kv.list`). `ln/repository.js` n'est PAS importé (il tire `lib/lohn.js`). Lecture tombée (`lib/leseFehler.js`) → null → « nicht gelesen ». Sortie : `[{ baustelle, datum, status }]` ; `status` = `st` de la fiche ; JAMAIS `wer`, `baustelle` (texte), `motiv`, `fileId`, `fname`, `dateien`, `zeitraum`.

**Écarts déclarés** : en backend « tables », l'écran lit les tables et retombe sur le KV ; ici seul le KV est lu (il est TOUJOURS écrit au dépôt, `ln/repository.js` « le KV est TOUJOURS écrit ») ; une fiche dont le Kasten n'a ce jour-là aucune Schicht avec une Baustelle connue (jour storniert, nom de Kasten inconnu des Stammdaten), ou une semaine que l'hôte n'a pas lue, ne sort pas ; une fiche « zeitraum » (plusieurs jours) compte au jour de sa clé.

**BESOIN** : aucun pour la Baustelle (le lien Kasten → Baustelle existe). Pour l'intérieur Mitarbeiter, le BESOIN de P-INNEN-LIEN-MA § 3 reste entier (`werId` au dépôt, ou une RPC `ln_je_mitarbeiter`).

**Ce que la clé ne fait PAS** : aucune écriture, aucune minuterie, aucune paie, aucun nom de salarié, aucun motif de refus, aucun fichier.

**Fichiers** : `src/modules/planspiel1215/host/innenBauLesen1220.js` (`BAU_LN_SCHALTER`, `LN_KEY`, `JE_BAU_LN_1220`, `lnBaustelleFlach`, `jeBau1220`) ; `host/innenQuellenJe.js` (la même ligne que la clé A).
**Bancs** : `src/modules/planspiel1215/host/__tests__/innen-bau-lesen-1220.test.jsx` (dont le banc PIÈGE : un rec `state:ln` portant `betrag`, `stunden`, `summe`, `grund`, `motiv`, `name`, `wer` (valeurs FALLE-…-777) → aucune dans le HTML ni les attributs, Liste et Bild ; seuls la clé et l'état `st` sont lus).
**Valeurs par défaut posées** : aucune.

## Pose — Empfehlung

**Empfehlung: an** — nach Relecture.
**Paie/Projekte : manuell, auf Wunsch des Chefs.** Ne lit aucun montant de paie ; ni projet.
