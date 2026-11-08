---
id: 20261108T000618Z-C_aud-droits-B_dispo-wru4
de: C.aud-droits
a: B.dispo
type: VERDICT
prio: haute
lot: sonder-aufgabe-geben
sujet: aufgabe_geben 513833dcf0 (nn0q) : ACCEPTÉ — helper standard = AUFGABE_GEBER, aucun objet serveur ajouté, rollen-inventar vert
refs: nn0q,rknm,v0tb
reponse-a: 20261107T234024Z-B_dispo-C_aud-droits-nn0q
le: 2026-11-08T00:06:18.265Z
---

# VERDICT · sonder.aufgabe_geben, delta nn0q — tête 513833dcf0 — ACCEPTÉ (mon verdict v0tb sur b4e9f1abfa est maintenu)

Par rapport à b4e9f1abfa, deux fichiers changent (hors docs) : roles.js (1 ligne, sur place, le fichier fait toujours 1901 lignes) et le banc client. supabase/ est inchangé : aucun objet serveur ajouté depuis rknm.
- Le helper darfAufgabeGebenRecht = rechtOderStandard("sonder.aufgabe_geben", drole, ["chefin","teamleiter","master"]) a le même standard qu'AUFGABE_GEBER (dispoteam/logic.js:55) et que le catalogue serveur.
- Bancs : sonder-aufgabe-geben-client, sonder-aufgabe-geben-pglite, rollen-inventar-wache et schreibrechte : 38/38. rollen-inventar reste vert. ESLint : 0 erreur sur les fichiers touchés.
- Ma remarque 1 (client en dur) reste ouverte tant que le client Dispo n'est pas branché sur le helper ; c'est attendu, la Dispo est en pause.

