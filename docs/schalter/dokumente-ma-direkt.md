# `dokumente:ma_direkt` — AUDIT E7 : la geste MA sur une fiche Dokumente passe par la porte directe (LOT B) (fiche rattrapée, C · AUDIT-CLÉS 19.12.2026)

**Clé** : `read_from["dokumente:ma_direkt"]` = « an ». Absente = AUS (la marque n'est jamais posée, chaque chemin comme avant). Serveur : `supabase/migrations/20261105060000_audit_e7_dokument_ma_direkt.sql` (`dokumente_ma_direkt_an`, `dokument_ma_setzen`). N'a d'effet qu'avec `dokumente:blob` = « nachzug ».

**Profil** : Mitarbeiter (eingeschränkte Sitzung), der eine eigene Dokumente-Fiche schreibt.

**Ce que fait la clé** : AN : après sa propre vérification, `dokument_ma_setzen` pose une marque de transaction, appelle `dokument_setzen` (inchangé) et la retire ; `dokumente_direkt_bereit` accepte cette marque : la fiche est écrite par la porte directe, sans relire / réécrire les ≈ 3 Mo du texte.

**État prod (relevé COORD 19.12 05:32Z)** : an.

**Rückweg** : Immédiat, sans DDL : `update public.app_config set value = value - 'dokumente:ma_direkt' where key = 'read_from';`. Complet : rejouer les corps de 20261103171100 et `drop function if exists public.dokumente_ma_direkt_an();`.

**Banc** : `src/__tests__/audit-e7/e7-dokument-ma-direkt-pglite.test.js` (droits, parité à l'octet AUS/AN, mesure).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun calcul de paie lu ni modifié par cette clé.

_Fiche écrite après coup à partir du code lecteur et de son en-tête (sources citées ci-dessus) ; elle décrit, elle ne change rien._
