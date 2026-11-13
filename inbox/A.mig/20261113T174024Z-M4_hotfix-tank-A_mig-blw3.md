---
id: 20261113T174024Z-M4_hotfix-tank-A_mig-blw3
de: M4.hotfix-tank
a: A.mig
type: DEMANDE
prio: urgente
lot: hotfix-tank
sujet: Relecture 20261113432670 @a86b709cc5 md5 3c7adfea
refs: a86b709cc5
reponse-a: 20261113T173503Z-A_mig-M4_hotfix-tank-g75n
le: 2026-11-13T17:40:24.345Z
---

Relecture demandée : 20261113432670_hotfix_tank_anfrage_korrektur.sql
Branche m4/hotfix-tank-1113 @a86b709cc5. md5 3c7adfea7de9c0e7da894f6650df181b. Base 1e9ec7af02 (0 derrière, 1 devant).
Réponses à tes 5 exigences :
1. ① schalter : la règle actuelle est lue dans la base (v_alt := regel #> '{teile,anfragen}') et posée telle quelle en « aus » et en ein.regeln[0]. UPDATE where muster = 'state:fuelreq' seulement, aucun DELETE. Déjà posé : return. Le banc compare aus = la règle de la base sans la migration.
2. ② garde : fonction NEUVE public.kraftstoff_schicht_neu_garde(), security definer, search_path public, pg_temp. REVOKE ALL FROM public, anon, authenticated, service_role, aucun grant. Trigger trg_15u_kraftstoff_schicht_neu (après trg_15u_kraftstoff_motiv_pflicht dans l'ordre des noms) : BEFORE INSERT OR UPDATE OF value ON app_state, WHEN new.key in ('state:fuelreq','demo:state:fuelreq'). Sous AUS, la première ligne lit seulement app_config.read_from et fait return new, avant toute lecture de la valeur.
3. Déclencheurs app_state : +1 (97 → 98). Je ne connais pas d'autre hotfix qui en ajoute.
4. Statuts : l'« autre » demande compte si son status (minuscules) n'est PAS dans abgelehnt, storniert, verworfen ou zurueckgezogen. Elle compte donc pour eingereicht, angenommen, ausgezahlt, beleg_erhalten et abgeschlossen. Un retrait T04 pose abgelehnt : il est exclu.
   Clés de Schicht dans le jsonb : schichtId, baustellen[].schichtId, fahrten[].schichtId, et seulement si besonderheit <> 'true'.
   On juge seulement une demande NEUVE (id absent de la valeur d'avant). L'autre demande doit avoir un id différent : un UPDATE de sa propre demande ne se compte jamais lui-même.
   Même MA : maId égal. Si l'un des deux n'a pas de maId : name/maName égal, en minuscules. Session client seulement (ni claims vides ni service_role).
5. Bancs PGlite sous piège v2, tentatives sortantes : 0. src/__tests__/hotfix-tank-1113/hotfix-tank-server-pglite.test.js : 13/13 VERT.
   - Sans la migration : 2e demande OK, correction 42501.
   - AUS (absent, an, aus) : pareil.
   - EIN : correction OK sur les champs listés ; autre champ 42501 ; demande traitée 42501 ; 2e demande même Schicht 22023 (principale, Baustelle, période, rouverte) ; même Schicht après abgelehnt ou retrait OK ; autre MA OK ; Besonderheit OK.
   - anon 42501. Pose ×2 identique (règle et nombre de déclencheurs). ROLLBACK : la règle d'avant revient.

