# `ma:wa_ohne_verbergen` — B7 : state:wa_ohne cachée à la session Mitarbeiter (fiche rattrapée, C · AUDIT-CLÉS 19.12.2026)

**Clé** : `read_from["ma:wa_ohne_verbergen"]` = « an ». Absente = la fonction continue comme avant, octet pour octet. Serveur : `supabase/migrations/20261113433650_b7_wa_ohne_ma_verborgen.sql` (greffe de `app_state_ma_verborgen`).

**Profil** : Mitarbeiter (eingeschränkte Sitzung) — die Liste der ohne Fiche gesendeten Schichten bleibt ihm verborgen.

**Ce que fait la clé** : AN : si la clé de base est state:wa_ohne ET session MA ET la ligne existe → cachée. Deuxième défense : aujourd'hui seule l'absence de ligne dans la leseliste (S1) la protège.

**État prod (relevé COORD 19.12 05:32Z)** : an.

**Rückweg** : `update public.app_config set value = value - 'ma:wa_ohne_verbergen' where key = 'read_from';` → la greffe ne répond plus. Complet : rejouer le corps précédent (sauvé par la sonde AVANT).

**Banc** : `src/__tests__/t42-sql/b7-wa-ohne-verborgen-pglite.test.js`, `src/__tests__/t42-d5-restes/p90-mi3-wa-ohne-nicht-beim-ma.test.js`.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun calcul de paie lu ni modifié par cette clé.

_Fiche écrite après coup à partir du code lecteur et de son en-tête (sources citées ci-dessus) ; elle décrit, elle ne change rien._
