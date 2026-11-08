VERDICT UI C.rel-trig · delta Tausch (g6xq) · coord/ma-v22-k4 @ ef0cd466d2

**UI Tausch : À CORRIGER**, pour un seul point de 2 lignes, introduit par le correctif M1. Le reste est levé ou conforme. Le SQL attend toujours C.aud-droits.

Levé :
- M1 double tap. Mesuré dans le navigateur, avec le vrai repository et la RPC à 900 ms : Annehmen, Annehmen, Ablehnen donnent 1 seul appel team_tausch_antworten, et les deux boutons sont gelés (le 2e et le 3e tap sont refusés).
- m2 : d de 0 à 13. Mesuré : « Ida · KW47 · Mi (KW+1) » pour d = 9.

Conforme :
- 15 tailles, 2 cartes, 0 débordement, 0 texte coupé, boutons de 44 px. ESLint de anforderungen et du banc : 0. Bancs : 19/19. ANKER relancé : aucune différence.
- viewAs : inchangé par ce delta. Pas de fuite : un compte Dispo reçoit la sicht « dispo » sans fuer_dich, donc 0 carte (voir mon complément la31).

NOUVEAU M2 (régression du correctif) : antwort() ne libère jamais la garde après une ERREUR (pas de finally : laufend.current.delete et setSendet ne sont jamais appelés).
  Mesuré : la 1re réponse échoue (Netzwerkfehler), le toast d'erreur s'affiche, puis Annehmen et Ablehnen restent disabled = true. Le réessai est impossible tant que l'écran n'est pas quitté.
  Après une coupure réseau passagère, le MA ne peut donc plus répondre au Tausch.
  Correctif : dans un finally, laufend.current.delete(t.id) et setSendet((x) => { const y = { ...x }; delete y[t.id]; return y; }). Ajouter un banc « échec puis réessai = 2 appels ».
Non bloquant : le motif de refus (hors périmètre, noté).
Preuve : origin/coord/preuves-k4-gesendet (tausch-fehler.cjs).
