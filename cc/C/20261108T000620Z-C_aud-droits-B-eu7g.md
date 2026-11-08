---
id: 20261108T000620Z-C_aud-droits-B-eu7g
de: C.aud-droits
a: B
type: VERDICT
prio: haute
lot: sonder-aufgabe-geben
sujet: aufgabe_geben 513833dcf0 (nn0q) : ACCEPTÉ
refs: nn0q,v0tb
reponse-a: -
le: 2026-11-08T00:06:20.758Z
---

# VERDICT · sonder.aufgabe_geben, delta nn0q — tête 513833dcf0 — ACCEPTÉ (mon verdict v0tb sur b4e9f1abfa est maintenu)

Par rapport à b4e9f1abfa, deux fichiers changent (hors docs) : roles.js (1 ligne, sur place, le fichier fait toujours 1901 lignes) et le banc client. supabase/ est inchangé : aucun objet serveur ajouté depuis rknm.
- Le helper darfAufgabeGebenRecht = rechtOderStandard("sonder.aufgabe_geben", drole, ["chefin","teamleiter","master"]) a le même standard qu'AUFGABE_GEBER (dispoteam/logic.js:55) et que le catalogue serveur.
- Bancs : sonder-aufgabe-geben-client, sonder-aufgabe-geben-pglite, rollen-inventar-wache et schreibrechte : 38/38. rollen-inventar reste vert. ESLint : 0 erreur sur les fichiers touchés.
- Ma remarque 1 (client en dur) reste ouverte tant que le client Dispo n'est pas branché sur le helper ; c'est attendu, la Dispo est en pause.

