# sicherheit:f2b_nur_service_1217

**Clé** : `read_from["sicherheit:f2b_nur_service_1217"]` = "an" (AUS par défaut), serveur seulement.

**Profil** : Kein Bildschirm: die Server-Gesten f2b nur noch für den service_role; jedes andere Konto, Geschäftsführung eingeschlossen, wird abgelehnt (der Client ruft sie nicht). Rechte enger.

**Rückweg** : clé AUS → `zwilling_f2b_anwenden()` et `zwilling_f2b_zurueck()` rendent, pour chaque appelant, ce que rendait
le corps de 20261213700000 (banc ②). Rien n'est écrit au journal. Inverse SQL :
`supabase/rollback/20261217410000_c14_f2b_nur_service_inverse.sql`. Il remet les deux corps de 700000 à l'octet et retire
les fonctions `c14_f2b_*`. Le journal `sicherheit_journal_1217` reste, pour la trace. Aucun DELETE.

**Ce que fait la clé** (C14 ①, constat de l'audit 2 sur 20261213700000) : les deux gestes réécrivent par DDL dynamique le
corps de 11 fonctions existantes (les greffes f2b:1 à f2b:11). Sous la clé, seul le **service_role** (ou la pose elle-même)
peut les lancer. Tout autre appelant, Geschäftsführung comprise, reçoit `{ fehler: "42501", text }`, aucun corps n'est
touché, et une ligne « abgelehnt » est écrite au journal. Un geste permis laisse une ligne « erlaubt » avec les marques
posées ou retirées. Le refus n'est pas une exception, pour que la ligne de journal reste.

**Pourquoi pas retirer les gestes** : la pose en a besoin (greffes appliquées par le service). Le client ne les appelle
pas : aucun appel dans `src/`.

**Audit** : `public.sicherheit_journal_1217` (am, punkt, geste, wer, rolle, ergebnis, detail). La RLS est fermée au client,
qui n'a aucun droit sur la table. Rien n'est jamais effacé ; la classe `system` est inscrite dans `tabellen_klassen`.

**Mode d'emploi** : appliquer `20261217410000`, puis allumer la clé.
Banc : `src/__tests__/c14-securite-1217/1-f2b-nur-service-pglite.test.js`.
