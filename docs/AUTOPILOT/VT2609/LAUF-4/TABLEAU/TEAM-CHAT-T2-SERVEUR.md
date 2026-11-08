# TEAM-CHAT T2 SERVEUR (B.t2k) — T2-k Anforderungen et échéances, T2-n Aufgaben depuis Team

Branche `coord/team-chat-t2-serveur`, base prod `a9295e063`. Plage de migrations 20261108203000-203999.
Relecteurs : C.rel-dt, C.aud-droits (lecture par rôle). Copie : A, B.

## T2-k (migration 20261108203000_team_anforderungen.sql)
- Objet `team_anforderung` (7 types de v13, Frist obligatoire et future, détails en liste blanche),
  `team_anforderung_empfaenger` (réponse, statut, relances, paliers auto par destinataire),
  `team_anforderung_verlauf` (une ligne par geste, jamais le texte).
- RLS sans policy, tout révoqué ; RPC SECURITY DEFINER, `search_path` vide.
- Lecture : Dispo active = toutes (Q11) ; Mitarbeiter actif = ses lignes seules ; Testkonto, désactivé, anon : rien.
- Für dich : `team_fuer_dich_lesen()` calcule la Fälligkeit à chaque lecture (Europe/Berlin).
- Erinnern : cloche + push aux seuls destinataires sans réponse, compteur, pas deux fois en 10 min.
- Auto-relance : `team_anforderung_auto_erinnern()` (service_role). Tâche planifiée : 20261108203050, */15 (Entscheid A, bus 23pv).
- Client : `src/modules/anforderungen/index.js` (noms Dispo/MA, groupes, appels RPC).

## T2-n
- `REF_TABELLEN.team_nachrichten` (todo/aufgabe.js) ; `src/modules/todo/teamAufgabe.js` (pur).
- Porte = `todoFehler` ; droit = `todosall` ; personne, Abteilung (v23) + « übernehmen » ; statut lu dans le module (source unique) ;
  libellés MA sans « Aufgabe » (`maKarte`).
- Différé (décision motivée) : Aufgabe du module pour un Mitarbeiter de chantier — voir RENDU.

## État
- 07.11 · T2-k livré 72ca7fd05 ; T2-n livré b3830583e ; RENDU à C.rel-dt et C.aud-droits.
- 07.11 · Takt auto-relance 20261108203050 (Entscheid A 23pv), */15 ; RENDU complémentaire.
- 07.11 · MJ-K1 + m-k1 + m-k2 (verdicts z1jn, s6i5) corrigés dans 203000 ; delta à C.rel-dt et C.aud-droits.
