# `push:abo_erinnerung` — montags eine leise Glocke an aktive Konten ohne Gerät für Benachrichtigungen (rappels-push P4, 06.11.2026)

**Clé** : `read_from["push:abo_erinnerung"]` — **interrupteur d'arrêt côté serveur** : absente ou toute valeur autre que `"aus"` = la tâche tourne (AN) ;
`"aus"` = la tâche ne fait rien (`{"lauf": "aus"}`). Aucune lecture côté client.
Lue par : supabase/migrations/20261106150350_rappels_push_abdeckung.sql (`push_abo_erinnern`, pg_cron « push-abo-erinnerung », 37 7 * * * UTC) ; 20261106150351_rappels_push_aktivitaet.sql.
Fiche écrite le 19.12.2026 par K-FICHES (compte 3) : la clé était lue par le code sans fiche (`scripts/messung-schalter-manifest.mjs --liste`, « ohne Fiche »).
Source du texte : en-tête des migrations citées (aucune autre).

**Profil** : jedes aktive Konto (Disposition und Mitarbeiter, ohne Testkonten) ohne Gerät in den letzten 30 Tagen sieht montags „Benachrichtigungen fehlen auf deinem Handy“ ; nie gepusht.

**Rückweg** : `read_from["push:abo_erinnerung"] = "aus"` → la tâche quotidienne s'arrête au prochain passage, rien n'est plus écrit ; le reste de l'app est inchangé
(le client continue comme avant). En base : les cloches déjà posées restent (aucune suppression, comme le disent les migrations) ; retirer « aus » la relance,
rien d'autre à défaire. La fonction et le pg_cron restent (leur retrait = ROLLBACK de la migration, par la coordination seulement).

## Valeurs par défaut
Valeurs posées par la migration (source : son en-tête) : lundi (jour de Berlin), une cloche par semaine ISO et par compte (`push-fehlt:<ISO-Woche>`), retirée chaque jour dès qu'un appareil existe ; fenêtre de 30 jours.

**Empfehlung: an** — laisser la clé absente (la tâche tourne aujourd'hui) ; « aus » sert seulement d'arrêt d'urgence. Ni paie ni projet.
