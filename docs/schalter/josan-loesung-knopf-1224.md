# josan:loesung_knopf_1224 — Wily löst (ZWILLING-SMART-1, 24.12.2026)

**Clé** : `read_from["josan:loesung_knopf_1224"] = "an"` — **livrée AUS** (absente). Seul « an » exact allume. COORD l'allume.
Module : `src/lib/assistent/wissen/fragen/loesung1224.js`. Demande `josan:zwilling_eins_1223` allumée.

**Retour / Rückweg** : « aus » ou absente → chaque réponse est celle d'hier, sans question ni bouton de plus. SQL : `update public.app_config set value = value - 'josan:loesung_knopf_1224' where key = 'read_from';`

## Ce que la clé AN change

- Une réponse de Wily qui montre un problème (« Was jetzt? », `folgen.js`) finit par une question et un bouton « Ja, … ». Toucher, « Ja » ou « Mach das » pose la carte de l'ordre ; elle attend son propre « Ja ».
- L'ordre qui résout, quand le profil a l'écran et le droit : alle erinnern, offene Posten füllen, Ersatz suchen, Leistungsnachweise anmahnen, Ist-Zeiten, Tankbelege, Protokolle anfordern, Rückgaben anmahnen, Unterkunft buchen, Autos zusammenstellen, Fahrten anpassen.
- Sinon, quand un autre service est dran : la tâche part chez lui (jour : morgen, visible sur la carte) ; à la Geschäftsführung, et depuis le QM, une question. Le texte ne porte aucun nom ni montant.
- Offene Anträge (Geschäftsführung) : Wily propose de calculer ce qui se passe, puis « Soll ich genehmigen? ».

## Ce que la clé ne change pas

Les droits (l'ordre refait ses contrôles), la paie (aucun ordre d'argent), l'app du Mitarbeiter. Quand c'est à la personne elle-même et que Wily ne sait pas exécuter le geste, il n'y a pas de bouton : la réponse ouvre l'écran, comme avant.
Essai : `src/lib/assistent/wissen/fragen/__tests__/loesung-1224.test.js` (chaque question à problème, chaque profil : la phrase est un ordre permis).
