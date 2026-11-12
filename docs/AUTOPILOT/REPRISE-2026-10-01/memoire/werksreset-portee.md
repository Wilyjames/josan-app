---
name: werksreset-portee
description: "La règle qui partage ce que la sortie d'usine efface et ce qu'elle garde — décidée le 08.08.2026, étendue sur ordre de le propriétaire"
metadata: 
  node_type: memory
  type: project
  originSessionId: 81a92691-43c7-42cf-b18e-d803a1970623
  modified: 2026-08-08T13:19:22.579Z
---

**La règle : ce qui se PARAMÈTRE reste, ce qui se SAISIT part.**

Il existe deux fonctions de remise à zéro et elles ne font pas la même chose :
`dashboardsZuruecksetzen` (`lib/backup.js`) laisse 9 magasins et les semaines du
plan debout — ce **n'est pas** une sortie d'usine. La vraie est `werksReset`
(`modules/demo/global.js`).

Portée arrêtée le 08.08.2026 après confrontation aux 60 clés réelles de la
production, puis **étendue sur ordre de le propriétaire** le même jour :

- **Restent** : `*_regeln`, `*konfig`, `kundenkataloge`, `dispoprofiles`,
  `qualis`, `lohnkonfig`, `psaArtikel`, l'inventaire du Lager, la flotte, les
  logements, les `foto:` des Mitarbeiter, `maDokumente`, `admin_reset_audit`,
  et le **droit** à congé (`anspruch`, `uebertrag`).
- **Partent** : tout le reste, dont les cinq magasins que l'ancienne version
  oubliait (`projekte`, `nachtraege`, `sonstige_antraege`, `lohnklaerung`,
  `verf`), les clés sœurs des modules récents, les commandes PSA, et la
  **consommation** de congé (`genommen`, `gebuchteAntraege`).

Trois pièges à ne jamais rouvrir :

1. **Les blobs avant les index.** Il n'existe pas d'API de listage de clés :
   `state:chatindex` et `state:fileindex` sont le SEUL chemin vers
   `chat:konv:*` et `file:*`. Vider l'index d'abord rend les blobs
   inatteignables sans les effacer — en base, invisibles, à jamais.
2. **La forme vide, pas `{}` par défaut.** Rendre `{}` à un lecteur qui attend
   `{vorschlaege: []}` ne montre pas « aucune donnée » : il montre un écran
   blanc, et on s'en aperçoit au premier vrai jour. Voir `LEER_LISTE` /
   `LEER_FORM`.
3. **`genommen` sans `state:antraege`.** Les Anträge partent ; garder les jours
   consommés ampute chaque salarié de jours qu'aucun Antrag ne peut plus
   expliquer.

**Why:** « efface juste toutes les données de test dans tous les modules » — la
version d'origine laissait projets, avances, clarifications de paie,
disponibilités et pièces jointes de la recette en place.

**How to apply:** tout nouveau magasin `state:*` doit être classé dans cette
règle **au moment de sa création**, et `BACKUP_KEYS` doit le porter avant que
`KOMPLETT_LEEREN` ne le vide — sinon l'acte cesse d'être réversible. Le banc
`src/__tests__/werksreset.rien-ne-casse.test.js` (45 contrôles) vérifie
exactement cela. Voir [[decisions-08-08]], [[reprise-v2-etat]].
