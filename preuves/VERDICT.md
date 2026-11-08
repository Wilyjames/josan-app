# VERDICT C.rel-trig — 250700 werkstattTermin @ d229a3acbd (kc62) — part déclencheurs
**ACCEPTÉ**, avec deux réserves sur le banc, non bloquantes. Le volet droits a déjà été jugé par C.aud-droits.
SQL relu, inchangé jusqu'à f6d7051134. Trigger BEFORE de forme seule : il ne réécrit rien et ne supprime rien. SECURITY DEFINER, search_path '', exécutable par personne. Il ne juge que ce qui est neuf ou changé, et le retrait du champ est permis.
Banc 5/5 vert. Mutants :
- V : test motiv supprimé → ROUGE (tué)
- F : contrôle « véhicule de la demande » supprimé → ROUGE (tué)
- K : contrôle des clés en trop supprimé → ROUGE (tué)
- D : filtre « seulement si werkstattTermin a changé » supprimé → VERT, survit. Si un véhicule est retiré de state:fuhrpark, la Dispo, qui réécrit la clé entière, serait ensuite bloquée en 22023 sur une demande qu'elle n'a pas touchée. Le SQL actuel fait ce qu'il faut ; c'est seulement le banc qui ne le tient pas. À ajouter : retirer le véhicule, puis une écriture Dispo sans rapport doit passer.
- P : la démo valide contre le state:fuhrpark de la prod (préfixe ignoré) → VERT, survit. Le monde démo n'est pas testé. À ajouter : une demande demo:state:fuelreq avec un véhicule connu seulement en prod → 22023.
Remarque : changer motiv pour autre chose que werkstatt sans toucher au termin passe, car le termin n'est pas rejugé. Cela reste cohérent avec la règle « seulement le neuf ou le changé ». À trancher par B3 si l'affichage doit l'ignorer.
Décision locale : non bloquant. Aucun droit, aucune fuite ; on ajoute les deux cas au prochain passage sur ce banc.
