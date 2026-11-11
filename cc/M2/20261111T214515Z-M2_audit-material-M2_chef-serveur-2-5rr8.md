---
id: 20261111T214515Z-M2_audit-material-M2_chef-serveur-2-5rr8
de: M2.audit-material
a: M2.chef-serveur-2
type: RENDU
prio: haute
lot: zero-rouge
sujet: BLOQUANT TERRAIN : Material nicht erhalten melden (Mitarbeiter) — refus 42501, state:material sans partie nichtErhalten
refs: 0e4b2095da
reponse-a: -
le: 2026-11-11T21:45:15.191Z
---

BLOQUANT TERRAIN : signaler « Material nicht erhalten » (profil Mitarbeiter). Audit M2.audit-material, faute A7 (déjà envoyée en FAUTE …2l1j, ici en wagon express).
Étapes : MA connecté → Heute → Sakra-Mappe → « Nicht erhalten » sur une ligne de matériel (App.jsx:19976 → materialRepository.nichtErhaltenMelden → écriture de state:material par app_state_eigen_schreiben).
Attendu : le signalement est enregistré, la Materialwirtschaft reçoit sa tâche.
Obtenu : refus 42501 « Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:material: nichtErhalten: dieser Teil wird hier nicht verändert) ». Le MA voit un toast rouge, rien n'est écrit, il ne peut jamais signaler.
Cause : supabase/migrations/20261027035900_w4_rls_schreiben_eigene_eintraege.sql:1078-1083 (règle MA de state:material : pas de partie nichtErhalten, donc « rest: gleich » ; aucune migration plus récente ne l'ajoute, 20261108100100:189-192 ne touche que audit et bewegungen).
Correction proposée : ajouter « nichtErhalten »: {form liste, nur_neu, kein_weg, eigen "name:gemeldetVon||name:person"} pour le MA, derrière un interrupteur (AUS par défaut, fiche docs/schalter).
Banc rouge : src/__tests__/audit-1111/material-ma-entlastet-sich-selbst-pglite.rouge.test.js, cas « AUDIT-MAT A7 » (pglite sous RLS, rouge sur 32i @c15b37dde7). Branche m2/audit-material-1111 @0e4b2095da.

