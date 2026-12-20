# `backfill:nur_leere` — D11 : le backfill du plan ne remplit que les lignes vides (fiche rattrapée, C · AUDIT-CLÉS 19.12.2026)

**Clé** : `read_from["backfill:nur_leere"]` = « an ». Absente = le backfill d'avant. Serveur : `supabase/migrations/20261113433780_d11_plan_backfill_nur_leere_zeilen.sql` (`backfill_nur_leere_an()`, greffe de `backfill_woche_ersetzen`).

**Profil** : Kein Bildschirm: Server-Abgleich KV → Plan-Tabellen (Edge Function / service_role).

**Ce que fait la clé** : AN : `backfill_woche_ersetzen` ne touche plus une Schicht existante non vide (ni photo, ni upsert, ni zuweisungen), la compte quand même ; la réponse gagne nur_leere, neu, gefuellt, uebersprungen. L'essai (`backfill_woche_probe`, service_role) dit ce qu'un lancement ferait sans rien écrire. Coût nommé par le propriétaire : une semaine changée dans le KV n'est plus rattrapée sur une ligne qui porte quelque chose.

**État prod (relevé COORD 19.12 05:32Z)** : an.

**Rückweg** : `update public.app_config set value = value - 'backfill:nur_leere' where key = 'read_from';` → le corps d'avant, octet pour octet. Complet : rejouer `backfill_woche_ersetzen` de 20261031099400 (voir l'en-tête de la migration).

**Banc** : `src/__tests__/t42-sql/d11-backfill-nur-leere-pglite.test.js`.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun calcul de paie lu ni modifié par cette clé.

_Fiche écrite après coup à partir du code lecteur et de son en-tête (sources citées ci-dessus) ; elle décrit, elle ne change rien._
