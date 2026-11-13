# Interrupteur `unterkunft:meldung_status` (T03) — Unterkunft : le signalement du MA devient un cas

M1.ba-01, 12.11.2026, sur la FAUTE de M1.ba-05 (…062958Z-3ahu) et l'ordre de M1. Branche `m1/ba-01-unterkunft-probleme-1112`.

- **Allumer** : `read_from["unterkunft:meldung_status"] = "an"` dans `app_config`. Le cache client se relit toutes les 5 minutes, sans redéploiement.
- **Éteint** (absent, ou toute autre valeur) : l'écran et la porte d'aujourd'hui, à l'identique.
  - « Melden » écrit le Verlauf et trois cloches, et rien d'autre.
  - Pas de section « Gemeldete Probleme » au bureau, pas de « Meine Meldungen » ni de photo chez le MA.

## Allumé
- **MA** (MEINE UNTERKUNFT) :
  - « Melden » écrit un CAS dans `state:unterkunft_probleme` : maison, texte, photo facultative, statut `offen`, `maId`.
  - Les trois cloches (unterkunft, verwaltung, einsatzleiter) portent l'id du cas.
  - Sous le bouton, « Meine Meldungen » : statut (offen / in Bearbeitung / erledigt), commentaire et réponse.
- **Bureau** (UnterkunftBereich, en tête) : « Gemeldete Probleme ».
  - Les cas à traiter (offen et in Bearbeitung) : « ▶ Übernehmen » sur un cas offen (commentaire facultatif → statut `in_bearbeitung`, Verlauf `problem_in_bearbeitung`, cloche au MA) ; « ✓ Erledigt » sur les deux, réponse obligatoire.
  - Cycle T03 : offen → in_bearbeitung → erledigt. Un signalement identique tant que le cas n'est pas erledigt ne s'empile pas.
  - Les cas clos, avec leur réponse, et « alle erledigten Fälle zeigen ».
  - Le geste « Erledigt » écrit le Verlauf `problem_erledigt`, envoie une cloche au MA (`ma:<maId>`) et retire les trois cloches du signalement.

## Serveur (migration `20261113432200_m1_unterkunft_probleme_fall.sql`, ex-418420 jamais posé, renuméroté par A.mig …tgec)
- Le MA **ajoute** SES signalements : `nur_neu`, `kein_weg`, `eigen id:maId`, statut `offen` à la naissance.
  - Il ne change, ne clôt ni ne retire rien. Il ne lit que les siens (projecteur `uk_probleme`).
- Les profils du domaine Unterkunft (master, chefin, einsatzleiter, verwaltung, unterkunft) lisent et écrivent tout. Les autres profils Dispo n'écrivent pas.
- **Aucun droit n'est retiré.** Le droit ajouté est une écriture MA bornée à ses propres entrées.

## Retour en arrière
- Retirer la valeur de l'interrupteur. Les cas déjà écrits restent dans la clé : rien n'est effacé.
- Le ROLLBACK SQL est en tête de la migration : il retire la spec, la leseliste, la schreibregel et la schreibmatrix.

## Bancs
- `src/__tests__/m1-ba01-unterkunft-probleme/uk-probleme-pglite.test.js` (8, avec le rouge sans la migration).
- `src/modules/unterkunft/__tests__/ba01-uk-problem-fall.test.js` (7, dont « éteint = aujourd'hui »).
- `src/modules/unterkunft/__tests__/ba01-uk-probleme-schirm.test.jsx` (4).
