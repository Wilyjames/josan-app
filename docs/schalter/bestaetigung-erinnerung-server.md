# `bestaetigung:erinnerung_server` — LAUF 4 · D4 : le rappel des confirmations de Schicht lit les vraies données (interrupteur d'urgence) (fiche rattrapée, C · AUDIT-CLÉS 19.12.2026)

**Clé** : `read_from["bestaetigung:erinnerung_server"]` = « aus » pour COUPER. ATTENTION, sens inverse : absente = « an » (le lauf tourne) ; seule la valeur « aus » l'arrête (Notschalter ohne DDL). Serveur : `supabase/migrations/20261106120600_lauf4_bestaetigung_erinnerung.sql`, `20261106150200_lauf4_d4_abwesenheit_letzte_erinnerung.sql`, `20261130198600_g4fix_glocke_neues_senden.sql` (`bestaetigung_erinnern`).

**Profil** : Mitarbeiter (bekommt die Glocke, wenn die Schicht-Bestätigung offen ist); Disposition (Sendezeit). Kein Lohn.

**Ce que fait la clé** : Tant que la clé n'est pas « aus » : `bestaetigung_erinnern` lit state:wa (envoi), state:conf2 / state:conf (confirmations) et le plan, et pose une cloche par (semaine, maId) pour les Schichten non confirmées, par paliers. Source illisible → rien, mais jamais en silence (event_log « bestaetigung_erinnerung.quelle_unlesbar »).

**État prod (relevé COORD 19.12 05:32Z)** : an.

**Rückweg** : `read_from["bestaetigung:erinnerung_server"] = "aus"` : le lauf s'arrête au début, sans DDL ; plus aucune cloche de rappel posée. Retirer la valeur « aus » le relance.

**Banc** : `src/__tests__/ma-erreichbarkeit/d4-bestaetigung-erinnerung-pglite.test.js`.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun calcul de paie lu ni modifié par cette clé.

_Fiche écrite après coup à partir du code lecteur et de son en-tête (sources citées ci-dessus) ; elle décrit, elle ne change rien._
