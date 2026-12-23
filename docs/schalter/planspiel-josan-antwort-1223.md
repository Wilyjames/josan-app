# planspiel:josan_antwort_1223 — Planspiel : Josan répond dans la ville (compte 2, C2-ANTWORTEN, ligne 15 de la section G, 23.12.2026)

**Clé** : `read_from["planspiel:josan_antwort_1223"] = "an"` — **livrée AUS** (absente). Lue par le client seulement :
`src/modules/planspielFassung/josanStadt/schalter.js` (`josanStadtAn`), appelée par `josanStadt/anschluss.js` (hôte de la ville).

**AUS** : l'app n'écoute pas et ne pose pas la marque `josan-planspiel-josan-an` ; « Josan fragen » ouvre l'assistant avec la phrase, comme hier.

**Migration** : aucune. **Droits** : aucun nouveau ; il faut `planspiel.lesen`. Rien n'est écrit, ni en base ni ailleurs.

## Ce que fait la clé AN

1. La question posée dans la ville reçoit sa réponse dans la même fenêtre, avec sa source et l'heure de la lecture.
2. D'abord la ville elle-même : ce qui brennt, la Lücke, la plus grande cause, geplant gegen gearbeitet, les sept Bahnhöfe, l'âge des données.
   C'est le texte de la Tafel, donc le même nombre et le même ordre.
3. Puis le cerveau de Josan (compte 4, `planspielFassung/josan/`), sur la lecture déjà faite : aucune deuxième lecture (6 à 11 s avant, moins de 1 s au banc).
4. Chaque bouton ouvre la bonne place : le cas, la maison, le Bahnhof, ou l'Ausfall dans la simulation.
5. Ce que la ville ne sait pas va à l'assistant, la phrase déjà dans le champ.

**Dit, jamais deviné** : ce que le profil ne lit pas est nommé, et la somme dit « mindestens ».

**Dépend de** : la page `/planspiel-fassung/` rebâtie avec `josan-antwort.js`. **Ne dépend pas** de `josan:zwilling_eins_1223`.
**Limite connue** : les phrases reconnues sont celles du compte 4 et celles de la page ; « Was liegt bei mir? » reste à l'assistant.

## Empfehlung

**Empfehlung: an** — lecture seule, et l'ancien chemin reste pour tout le reste.
