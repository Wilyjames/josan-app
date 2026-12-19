# `unterweisung:fristen_server` — „Deine Unterweisung läuft ab“: eine Glocke an den Mitarbeiter zu J-14, J-3 und am Tag selbst (AUDIT E6 ②, 05.11.2026)

**Clé** : `read_from["unterweisung:fristen_server"]` — **interrupteur d'arrêt côté serveur** : absente ou toute valeur autre que `"aus"` = la tâche tourne (AN) ;
`"aus"` = la tâche ne fait rien (`{"lauf": "aus"}`). Aucune lecture côté client.
Lue par : supabase/migrations/20261105040100_audit_e6_unterweisung_faellig_glocken.sql (`uw_faellig_glocken`), appelée par `ma_fristen_glocken` (20261105040300).
Fiche écrite le 19.12.2026 par K-FICHES (compte 3) : la clé était lue par le code sans fiche (`scripts/messung-schalter-manifest.mjs --liste`, « ohne Fiche »).
Source du texte : en-tête des migrations citées (aucune autre).

**Profil** : jeder Mitarbeiter mit einer ablaufenden Unterweisung bekommt drei Glocken (J-14, J-3, Tag J), eine je Stufe ; Büro unverändert.

**Rückweg** : `read_from["unterweisung:fristen_server"] = "aus"` → la tâche quotidienne s'arrête au prochain passage, rien n'est plus écrit ; le reste de l'app est inchangé
(le client continue comme avant). En base : les cloches déjà posées restent (aucune suppression, comme le disent les migrations) ; retirer « aus » la relance,
rien d'autre à défaire. La fonction et le pg_cron restent (leur retrait = ROLLBACK de la migration, par la coordination seulement).

## Valeurs par défaut
Valeurs posées par la migration (source : son en-tête) : paliers J-14, J-3, J (décision du propriétaire 05.11.2026) ; tâche quotidienne 06:23 UTC.

**Empfehlung: an** — laisser la clé absente (la tâche tourne aujourd'hui) ; « aus » sert seulement d'arrêt d'urgence. Ni paie ni projet.
