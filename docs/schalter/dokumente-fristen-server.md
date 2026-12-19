# `dokumente:fristen_server` — « Dein Dokument läuft ab » läutet beim Mitarbeiter auch ohne geöffneten Verwaltung-Bildschirm (AUDIT E6 ①, 05.11.2026)

**Clé** : `read_from["dokumente:fristen_server"]` — **interrupteur d'arrêt côté serveur** : absente ou toute valeur autre que `"aus"` = la tâche tourne (AN) ;
`"aus"` = la tâche ne fait rien (`{"lauf": "aus"}`). Aucune lecture côté client.
Lue par : supabase/migrations/20261105040000_audit_e6_dokument_ablauf_ma_glocken.sql (`dok_ablauf_ma_glocken`), appelée par `ma_fristen_glocken` (20261105040300, pg_cron « ma-fristen-glocken », täglich 06:23 UTC).
Fiche écrite le 19.12.2026 par K-FICHES (compte 3) : la clé était lue par le code sans fiche (`scripts/messung-schalter-manifest.mjs --liste`, « ohne Fiche »).
Source du texte : en-tête des migrations citées (aucune autre).

**Profil** : jeder Mitarbeiter mit einem ablaufenden Dokument bekommt seine Glocke (gleiche Kennung, Titel und Text wie der Client heute) ; Büro unverändert.

**Rückweg** : `read_from["dokumente:fristen_server"] = "aus"` → la tâche quotidienne s'arrête au prochain passage, rien n'est plus écrit ; le reste de l'app est inchangé
(le client continue comme avant). En base : les cloches déjà posées restent (aucune suppression, comme le disent les migrations) ; retirer « aus » la relance,
rien d'autre à défaire. La fonction et le pg_cron restent (leur retrait = ROLLBACK de la migration, par la coordination seulement).

## Valeurs par défaut
Valeurs posées par la migration (source : son en-tête) : mêmes paliers et mêmes textes que le client (`verwaltungRepository.dokumentAblaufMelden`) ; tâche quotidienne 06:23 UTC.

**Empfehlung: an** — laisser la clé absente (la tâche tourne aujourd'hui) ; « aus » sert seulement d'arrêt d'urgence. Ni paie ni projet.
