# rev-verlauf-1111 — fautes HORS du périmètre `src/modules/verlauf/` (décrites, non corrigées)

Les constats H1–H4 de l'audit (`src/__tests__/mod-verlauf-1111/BEFUNDE-AUSSERHALB.md`) ont été relus : ils sont justes et restent à router tels quels.

## P001-5 (routée par le chef de groupe 5, parcours 001) — REFUSÉE ici, motif : hors périmètre
`src/lib/verlauf.js` et `src/lib/verlaufTabelle.js` sont des fichiers d'ÉCRITURE du journal : ils ne sont ni dans `src/modules/verlauf` ni dans le lot `lib` (qui exclut « tout fichier d'écriture/synchronisation »). Les modifier depuis cette fenêtre créerait une collision sur le chemin d'écriture de toute l'app.

Constat relu et confirmé à la lecture :
- `src/lib/verlauf.js:525` — la garde « journal KV fermé à ce compte (S1) » exige `frischGelesen(EVENTLOG_KEY)`. Hors ligne, rien n'est relu au serveur → la garde ne s'arme pas → l'écriture de `state:eventlog` part dans la file hors ligne → rejouée au retour → 403 (42501) et toast « Eingabe vom Server abgelehnt · Verlauf — keine Berechtigung … Papierkorb ». La ligne n'arrive pas en table.
- `src/lib/verlaufTabelle.js:51-58` — `kvJournalOffen` : `fragen()` rend `true` sur une erreur réseau (`error || data !== false`, et `catch → true`) ET ce verdict est mis en cache par compte pour toute la session. Donc retirer seulement `frischGelesen` ne suffit pas pour un MA qui a démarré hors ligne : le verdict « ouvert » est figé.

Correction proposée (deux lignes remplacées une pour une) :
1. `verlauf.js:525` : retirer `frischGelesen(EVENTLOG_KEY) &&`.
2. `verlaufTabelle.js:56-58` : ne pas garder en cache un verdict obtenu sur erreur —
   `if (!kvJournalUrteil.has(k)) { const p = fragen(); kvJournalUrteil.set(k, p); p.then((v) => { if (v !== false && v !== true) kvJournalUrteil.delete(k); }); }`
   avec `fragen` qui rend `"unbekannt"` (et non `true`) sur erreur réseau, traité comme « ouvert » par l'appelant mais non retenu.
Risque : chemin d'écriture de tous les profils ; à jouer avec les 41 bancs Verlauf/journal cités par le parcours, et le banc `verlauf-offline-journal-zu` du parcours 001.

## R1 · `src/lib/verlauf.js` (lecture bornée, OPT-01) — les corrections hors période ne sont pas lues
Corrigé CÔTÉ ÉCRAN dans ce lot (rev-verlauf 4 : lecture ciblée `verlaufListeGezielt` des `eintrag_richtiggestellt`). Mais `verlaufListeGezielt` ne lit que la fenêtre vive (`liveGrenze()`, 14 jours) en mode `tables` : une ligne corrigée il y a plus de 14 jours, regardée sous une période bornée, perd encore sa marque tant que l'archive n'est pas dépliée. Correction proposée hors périmètre : un paramètre `{ mitArchiv: true }` à `verlaufListeGezielt` (même RPC `verlauf_gezielt` sans borne `von`).
