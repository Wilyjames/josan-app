# `bestaetigung:erinnerung_ep_server` — die Einsatzplanung wird erinnert, wenn ein Mitarbeiter seine gesendeten Schichten nicht bestätigt hat (PS-03, 07.11.2026)

**Clé** : `read_from["bestaetigung:erinnerung_ep_server"]` — **interrupteur d'arrêt côté serveur** : absente ou toute valeur autre que `"aus"` = la tâche tourne (AN) ;
`"aus"` = la tâche ne fait rien (`{"lauf": "aus"}`). Aucune lecture côté client.
Lue par : supabase/migrations/20261107180100_ps03_einsatzplanung_bestaetigung_erinnerung.sql (`bestaetigung_einsatzplanung_erinnern`, pg_cron « bestaetigung-ep-erinnern », täglich 06:41 UTC) ; complétée par 20261130198600_g4fix_glocke_neues_senden.sql.
Fiche écrite le 19.12.2026 par K-FICHES (compte 3) : la clé était lue par le code sans fiche (`scripts/messung-schalter-manifest.mjs --liste`, « ohne Fiche »).
Source du texte : en-tête des migrations citées (aucune autre).

**Profil** : die Einsatzleitung (Glocke « dispo:einsatzleiter », typ « bestaetigung_offen ») bekommt je Woche und Person eine Erinnerung; der Mitarbeiter sieht nichts Neues.

**Rückweg** : `read_from["bestaetigung:erinnerung_ep_server"] = "aus"` → la tâche quotidienne s'arrête au prochain passage, rien n'est plus écrit ; le reste de l'app est inchangé
(le client continue comme avant). En base : les cloches déjà posées restent (aucune suppression, comme le disent les migrations) ; retirer « aus » la relance,
rien d'autre à défaire. La fonction et le pg_cron restent (leur retrait = ROLLBACK de la migration, par la coordination seulement).

## Valeurs par défaut
Valeurs posées par la migration (source : son en-tête) : Stufe 1 ab Berliner Tag J+1 nach dem ersten Senden, Stufe 2 ab J+3 (wie D4) ; nie nachts (7–21 Uhr Berlin) ; une cloche par (Woche, Person).

**Empfehlung: an** — laisser la clé absente (la tâche tourne aujourd'hui) ; « aus » sert seulement d'arrêt d'urgence. Ni paie ni projet.
