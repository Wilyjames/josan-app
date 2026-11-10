# Revue « assistent » 11.11.2026 — fautes HORS périmètre, à router

## H1 · `src/lib/assistent/auftragLauf.js:123-128` (fenêtre « lib » / propriétaire de lib/assistent)
- Cas : un ordre (« Ja, ausführen ») est inscrit `Offen` dans la liste des Aufträge AVANT de partir ; si l'app se ferme ou plante pendant les portes, la ligne reste `Offen` (stufe `vorbereiten`/`ausfuehren`) pour toujours.
- Obtenu : l'onglet « Aufträge » montre « Ja, ausführen » sur cette ligne ; le clic appelle `gesteAusfuehren({ art: "auftrag", auftrag })`, que `lib/assistent/geste.js` ne sait pas exécuter → la ligne passe « Nicht ausgeführt » avec un motif de porte, alors que la personne croyait relancer l'ordre.
- Attendu : une ligne `geste.art === "auftrag"` restée `Offen` plus vieille que la session se lit « abgebrochen » (motif : « Die App wurde während der Ausführung geschlossen. ») et n'offre pas « Ja, ausführen ».
- Correction proposée : dans `lib/assistent/auftraege.js`, `brauchtJa(stufe)` → ajouter le garde `a.geste?.art !== "auftrag"` dans un helper `annehmbar(a)` lu par `AuftraegeListe.jsx:77` (ligne à remplacer : `const jaNoetig = brauchtJa(a.stufe) && txt(a.stand) === STAND.OFFEN;` → `const jaNoetig = annehmbar(a);`) ; et `auftraegeLage` signale ces lignes. Le module assistent remplacera sa ligne 77 quand le helper existera.
