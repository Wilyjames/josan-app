# `ln:unterschrift_server` — Leistungsnachweis zur Unterschrift: Erinnerung zu J+2 und J+4, höchstens zwei, zurückgezogen sobald erledigt (AUDIT E6 ③, 05.11.2026)

**Clé** : `read_from["ln:unterschrift_server"]` — **interrupteur d'arrêt côté serveur** : absente ou toute valeur autre que `"aus"` = la tâche tourne (AN) ;
`"aus"` = la tâche ne fait rien (`{"lauf": "aus"}`). Aucune lecture côté client.
Lue par : supabase/migrations/20261105040200_audit_e6_ln_unterschrift_erinnerung.sql (`ln_unterschrift_erinnern`) et 20261105050100_audit_e6_ln_unterschrift_fehlt_erinnerung.sql, appelées par `ma_fristen_glocken` (20261105040300).
Fiche écrite le 19.12.2026 par K-FICHES (compte 3) : la clé était lue par le code sans fiche (`scripts/messung-schalter-manifest.mjs --liste`, « ohne Fiche »).
Source du texte : en-tête des migrations citées (aucune autre).

**Profil** : der Empfänger eines Leistungsnachweises zur Unterschrift (Sakra der Schicht, sonst das Team) bekommt höchstens zwei Erinnerungen ; keine Unterschrift wird gesetzt.

**Rückweg** : `read_from["ln:unterschrift_server"] = "aus"` → la tâche quotidienne s'arrête au prochain passage, rien n'est plus écrit ; le reste de l'app est inchangé
(le client continue comme avant). En base : les cloches déjà posées restent (aucune suppression, comme le disent les migrations) ; retirer « aus » la relance,
rien d'autre à défaire. La fonction et le pg_cron restent (leur retrait = ROLLBACK de la migration, par la coordination seulement).

## Valeurs par défaut
Valeurs posées par la migration (source : son en-tête) : rappels à J+2 et J+4, deux au plus, retirés dès que signé ou refusé (décision du propriétaire 05.11.2026, en-tête de la migration).

**Empfehlung: an** — laisser la clé absente (la tâche tourne aujourd'hui) ; « aus » sert seulement d'arrêt d'urgence. Ni paie ni projet.
