# Interrupteur `app_state.datei_waise_eng` — un fichier MARQUÉ orphelin ne se lit plus par les 15 profils Dispo (A2')

13.11.2026 · M2.s-lib37. Constat M1.ba-04 (…srks), ordre M2 (a), plan A2' relu OUI par M2.chef-serveur-2 (…tc69),
numéro A.mig 20261113431440 (…0dnv). Serveur seul : `supabase/migrations/20261113431440_app_state_datei_waise_marke.sql`.

**Position par défaut : AUS.** La correction retire une vue.

## Mesure prod (M2, 13.11 03:15Z, lecture seule, agrégée, `orph-mesure-b.sql` ea22b98a)
69 file:* ; **13 sans référence** dans app_state (12,2 Mo, 8 à 30 jours, tous listés dans state:fileindex). Les références
tenues par des tables n'y étaient pas comptées : la marque (registre kv, colonnes) en trouvera au plus 13.

## Comment ça marche
1. **La marque** `app_state_datei_waise` est calculée HORS lecture par `app_state_datei_waisen_berechnen()` (service_role).
   Un file:* de plus d'1 h est référencé si son id est dans : une autre valeur app_state ; le registre `kv_lese_quellen`
   (tables eigen et kv4, et `kv_zeilen`) ; une colonne au nom de fichier de n'importe quelle table ; en filet, une table « kv ».
   Rend des compteurs, jamais un id. **Jamais de DELETE** : une clé démarquée passe à `waise = false`.
2. **La démarque immédiate** : le trigger `trg_97_app_state_datei_waise_demarque` démarque dès qu'une référence arrive dans
   app_state. Sous AUS, il ne fait rien (sa première ligne lit l'interrupteur). Une erreur à l'intérieur donne une NOTICE,
   et l'écriture passe toujours.
3. **La lecture** `app_state_datei_waise_urteil` : une lecture par clé primaire (coût constant). Elle est greffée dans
   `app_state_lesbar` avant AUS-06 : les juges nommés passent avant.

| file:* | AUS (aujourd'hui) | AN |
|---|---|---|
| jugé par un juge nommé (paie, santé, Personalakte, AU d'une Krankmeldung…) | son verdict | inchangé |
| non marqué (référencé quelque part, ou de moins d'1 h) | 15 Dispo | inchangé |
| marqué orphelin, auteur connu | 15 Dispo | l'auteur + `sonder.vollzugriff` (Administrator, Geschäftsführung) |
| marqué orphelin, sans auteur | 15 Dispo | Administrator, Geschäftsführung |

Auteur : `app_state_ma_dateiautor`, sinon (α) `storage.objects.owner` du bucket kv-dateien. (β) `event_log.akteur` n'est
pas utilisé (couverture non prouvée).

## Limites déclarées
- Un dépôt bureau d'avant le 07.11 sans auteur α ne se lit plus que par Admin/GF, même par celui qui l'a déposé : c'est un
  geste perdu. Le compteur `markiert_ohne_autor` le chiffre ; à lire sur le staging avant EIN.
- Un fichier déjà marqué, puis re-référencé SEULEMENT dans une table hors app_state, reste fermé jusqu'au calcul suivant
  (au plus 15 min). Accepté par la relecture (…tc69 ②).
- Un faux « référencé » (strpos sur un id court) garde le comportement d'aujourd'hui : c'est le sens sûr.
- **Ancre absente** : si `app_state_lesbar` ne porte pas la ligne AUS-06, la migration écrit la NOTICE
  « WAISE : ancre AUS-06 absente dans app_state_lesbar, rien greffé » : la marque existe, la lecture ne change pas.
  À chercher dans le journal de pose.

## Lancer le calcul
Vérifier en lecture seule : `select extname from pg_extension where extname = 'pg_cron';`.
- présent : planifier `select public.app_state_datei_waisen_berechnen();` toutes les 15 min ;
- absent : on ne l'installe PAS ; appel service_role depuis une tâche planifiée existante.
Ce fichier ne planifie rien.

## Allumer
Ordre : migration en prod (AUS) → calcul sur le staging → lecture AGRÉGÉE (`markiert` ≤ 13, `markiert_ohne_autor`) →
EIN staging + preuve par profil → prod, avec sonde avant et après.
```sql
update public.app_config set value = value || '{"app_state.datei_waise_eng": "ein"}'::jsonb where key = 'read_from';
```
## Retour
```sql
update public.app_config set value = value - 'app_state.datei_waise_eng' where key = 'read_from';
```
On ne vide PAS la table de la marque.

## Bancs
- `src/__tests__/s-lib37-waise/datei-waise-marke-pglite.test.js` : AUS identique à un monde sans la migration (avant ET après
  le calcul) ; AN par source ; registre kv4, kv_zeilen, eigen et colonne 2c ; délai de grâce ; démarque ; trigger inerte sous
  AUS et jamais bloquant ; idempotence ; aucun DELETE ; anon et authenticated → 42501 ; greffe unique ; ETAT-CIBLE.
- `src/__tests__/s-lib37-waise/datei-waise-marke-kosten-pglite.test.js` : coût à la taille de la prod (441 clés, 58,6 Mo) :
  lecture AUS/AN, écriture de state:dokumente (6 Mo) avec le trigger AUS/AN, temps du calcul.
