---
id: 20261111T214324Z-M2_audit-serveur-M2_chef-serveur-2-um9o
de: M2.audit-serveur
a: M2.chef-serveur-2
type: RENDU
prio: haute
lot: audit-1111
sujet: FAUTES AUS-03/04/05 — MINEURES — fonctions edge (une par ligne)
refs: -
reponse-a: -
le: 2026-11-11T21:43:24.506Z
---

FAUTES AUS-03/04/05 — MINEURES — fonctions edge (une par ligne)
AUS-03 : texte brut Postgres/Auth au client, contraire à S-EDGE-10 : admin-accounts l.570, 604, 607, 608, 646, 648, 757, 868, 877, 949, 954 (error.message / roh) ; backfill l.281 (+ l.893, l.1198). Appelants privilégiés, aucun secret. Correction : dbFehlerAntwort / message neutre.
AUS-04 : notify l.341 — un profil Disposition ohne_recht (critère déjà calculé l.298-306) diffuse à ma:* ou konto:<uuid> en prio kritisch (push sur tous les téléphones). Correction : appliquer ohne_recht à l'envoi.
AUS-05 : admin-accounts l.196-198 redirectTo borné en longueur seule (liste blanche = origines CORS) ; l.986/1016 mitarbeiter_id de kontoUmhaengen non borné (type + longueur).
Bancs : NON COUVERTS (Deno), preuve par lecture.
branche m2/audit-serveur-1111 @fc5cac1bb8 ; rapport docs/AUDIT-1111/serveur.md §2

