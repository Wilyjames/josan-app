# josan:loesung_knopf_1224 — Wily löst (ZWILLING-SMART-1, 24.12.2026)

**Clé** : `read_from["josan:loesung_knopf_1224"] = "an"` — **livrée AUS** (absente). Seul « an » exact allume. COORD l'allume.
Module : `src/lib/assistent/wissen/fragen/loesung1224.js`. Demande `josan:zwilling_eins_1223` allumée.

**Retour / Rückweg** : « aus » ou absente → chaque réponse est celle d'hier, sans question ni bouton de plus. SQL : `update public.app_config set value = value - 'josan:loesung_knopf_1224' where key = 'read_from';`

## Ce que la clé AN change

- Une réponse de Wily qui montre un problème (« Was jetzt? », `folgen.js`) finit par une question et un bouton « Ja, … ». Une tâche, une demande à un service, un rappel : un appui suffit, la carte dit ensuite ce qui est fait et se laisse reprendre. Un rappel n'écrit qu'aux personnes montrées dans la réponse ; s'il ne peut pas s'y tenir, la carte se montre d'abord. Plan, argent, lit, congé : la carte attend son « Ja ».
- L'ordre qui résout, quand le profil a l'écran et le droit : alle erinnern, offene Posten füllen, Ersatz suchen, Leistungsnachweise anmahnen, Ist-Zeiten, Tankbelege, Protokolle anfordern, Rückgaben anmahnen, Unterkunft buchen, Autos zusammenstellen, Fahrten anpassen.
- Sinon, quand un autre service est dran : la tâche part chez lui (jour : morgen, visible sur la carte) ; à la Geschäftsführung, et depuis le QM, une question. Le texte ne porte aucun nom ni montant.
- Sinon c'est à la personne : « Ja, Schicht öffnen » (Fahrzeug, Rechnung, Stundensatz …) ouvre l'écran à la première ligne concernée ; rien n'est écrit. Paie : toujours ainsi, jamais un geste d'argent.
- Material sous le minimum : « nachbestellen » (une tâche pour le Material) ; Kosten ohne Zuordnung : « zuordnen » après la carte ; zu wenig Ruhe : « Ersatz suchen ».
- Dans la ville, « Mach das » ou « Ja » après une proposition de Wily pose tout de suite la carte de cet ordre dans l'assistant (avant : la phrase attendait dans le champ). Elle attend son « Ja ».
- Offene Anträge (Geschäftsführung) : Wily propose de calculer ce qui se passe, puis « Soll ich genehmigen? ».

## Ce que la clé ne change pas

Les droits (l'ordre refait ses contrôles), la paie (aucun ordre d'argent), l'app du Mitarbeiter.
Essai : `src/lib/assistent/wissen/fragen/__tests__/loesung-1224.test.js` (chaque question à problème, chaque profil : la phrase est un ordre permis).
