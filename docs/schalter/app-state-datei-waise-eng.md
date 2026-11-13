# Interrupteur `app_state.datei_waise_eng` — un fichier que rien ne référence ne se lit plus par les 15 profils Dispo (orphelins)

13.11.2026 · M2.s-lib37, constat M1.ba-04 (…srks), ordre M2 03:12Z (a). Serveur seul : migration
`20261113439990_app_state_datei_waise_eng.sql` (numéro PROVISOIRE, à remplacer par celui d'A.mig).

**Position par défaut : AUS.** La correction retire une vue.

## Mesure prod (M2, 13.11 03:15Z, lecture seule, agrégée, `orph-mesure-b.sql` ea22b98a)
69 file:* ; **13 sans référence** dans app_state (12,2 Mo, tous de 8 à 30 jours, tous dans state:fileindex). Les
références tenues par des tables n'y étaient pas comptées : sous AN, le nombre fermé peut être plus petit.

## Ce qu'il change (session Dispo seulement ; MA, service, anonyme : inchangés)
| file:* | AUS (aujourd'hui) | AN |
|---|---|---|
| jugé par un juge nommé (paie, santé, Personalakte, AU d'une Krankmeldung…) | son verdict | inchangé (les juges nommés passent avant) |
| id présent dans une AUTRE valeur app_state (state:ln, state:antraege…) | 15 Dispo (ligne '*' / else true) | inchangé |
| id tenu par une colonne de table (`*datei*`, `*file*`, `*foto*`, `*bild*`, `*beleg*`, `*anhang*`, `*scan*`, `*pdf*`, `*signatur*`, lues au catalogue, hors event_log*) | 15 Dispo | inchangé |
| orphelin vrai | 15 Dispo | son auteur (`app_state_ma_dateiautor`) + `sonder.vollzugriff` (Administrator, Geschäftsführung) |

Limite déclarée : un dépôt bureau d'avant le 07.11 (D-4) n'a pas d'auteur noté → Admin/GF seulement.
Coût : la recherche (valeurs app_state, puis colonnes) ne tourne que pour un file:* que rien n'a tranché, sous AN, en
session Dispo. À mesurer sur le staging avant EIN (SystemLupe ouvre beaucoup de fichiers).

## Allumer
Ordre : migration en prod → staging → preuve (banc ci-dessous + lecture agrégée avant/après) → prod.
```sql
update public.app_config set value = value || '{"app_state.datei_waise_eng": "ein"}'::jsonb where key = 'read_from';
```
## Retour
```sql
update public.app_config set value = value - 'app_state.datei_waise_eng' where key = 'read_from';
```
## Banc
`src/__tests__/s-lib37-waise/datei-waise-eng-pglite.test.js` (12 tests) : AUS identique à un monde sans la migration
(6 fichiers), AN (orphelin → auteur + Admin/GF ; app_state, colonne arbeitsunfaelle.foto_datei, ln_dateien.datei_key et AU
de Krankmeldung inchangés ; MA inchangé), anon et authenticated → 42501, greffe unique et rejouable.
