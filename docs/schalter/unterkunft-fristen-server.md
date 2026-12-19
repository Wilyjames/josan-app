# `unterkunft:fristen_server` — die Glocken „Miete“ und „Vertrag“ der Unterkunft läuten auch ohne geöffnete Übersicht (AUDIT E3, AUD-D12-006, 05.11.2026)

**Clé** : `read_from["unterkunft:fristen_server"]` — **interrupteur d'arrêt côté serveur** : absente ou toute valeur autre que `"aus"` = la tâche tourne (AN) ;
`"aus"` = la tâche ne fait rien (`{"lauf": "aus"}`). Aucune lecture côté client.
Lue par : supabase/migrations/20261105010200_audit_e3_unterkunft_fristen_glocken.sql (`uk_fristen_glocken`, pg_cron « unterkunft-fristen-glocken », täglich 05:47 UTC) ; reprise par 20261113432840_a2m_uk_glocke_ma.sql et 20261130198000_g4_meneurs_garde_1064.sql.
Fiche écrite le 19.12.2026 par K-FICHES (compte 3) : la clé était lue par le code sans fiche (`scripts/messung-schalter-manifest.mjs --liste`, « ohne Fiche »).
Source du texte : en-tête des migrations citées (aucune autre).

**Profil** : Unterkunft und Verwaltung (Glocken « dispo:unterkunft », « dispo:verwaltung ») bekommen Miete- und Vertrag-Glocken wie heute aus der Übersicht, ohne Zwilling.

**Rückweg** : `read_from["unterkunft:fristen_server"] = "aus"` → la tâche quotidienne s'arrête au prochain passage, rien n'est plus écrit ; le reste de l'app est inchangé
(le client continue comme avant). En base : les cloches déjà posées restent (aucune suppression, comme le disent les migrations) ; retirer « aus » la relance,
rien d'autre à défaire. La fonction et le pg_cron restent (leur retrait = ROLLBACK de la migration, par la coordination seulement).

## Valeurs par défaut
Valeurs posées par la migration (source : son en-tête) : mêmes règles que le module (`zahlungStatus`, `vertragsAlarm`, fenêtre `vertragWarnTage` 60 par défaut) ; tâche quotidienne 05:47 UTC.

**Empfehlung: an** — laisser la clé absente (la tâche tourne aujourd'hui) ; « aus » sert seulement d'arrêt d'urgence. Ni paie ni projet.
