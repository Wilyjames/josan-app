# perf:app_start_spaeter_1223 — au démarrage, l'écran d'abord, les compteurs du menu juste après

**Clé** : `read_from["perf:app_start_spaeter_1223"] = "an"` — **livrée AUS** (absente). Aucune migration, rien d'écrit.

**Pourquoi** : mesuré au téléphone (processeur ×4), cinq sources du menu sont calculées dans le même rendu que l'écran, et l'écran attend : écarts du Lohn
(ungesehene Abrechnungen, Abweichung der Ist-Stunden), sources C2, « Pflicht vor Einsatz », radar des Nachweise, Auffälligkeiten der Dokumente.

**Ce que fait la clé** (`src/lib/start1223/spaeter.js`) : le même calcul, avec les mêmes données, passe dans un temps mort après l'écran, par morceaux de 30 ms au
plus entre deux arrêts possibles, et arrive en un seul nouveau rendu. D'ici là l'entrée du menu dit ce qu'elle dit déjà quand une lecture n'est pas arrivée
(« nicht gemessen » ou rien), jamais 0. Une donnée change : la valeur d'avant reste quelques instants, puis la neuve. Autre profil : la valeur du
précédent n'est jamais montrée.

**La liste publiée au serveur attend** (`zwillingZustand/zustand.js`) : la première publication part quand ces calculs sont finis. Sans cela elle partirait sans eux, et la
suivante ne vient qu'une minute plus tard (vu à l'essai : « Rechnung fehlt » manquait une minute pour la Verwaltung et le Lohn).

**Rückweg** : « aus » ou absente → `useMemo` comme hier, la même valeur au même moment.

**Empfehlung: an** — après un essai sur un vrai téléphone.

**Banc** : `src/lib/start1223/__tests__/spaeter.test.js`, `gleiches-ergebnis.test.js`.

## Remesuré le 23.12. au soir, sur la tête réunie (360, CPU ×4, Direction, avec les trois clés du lot vitesse et `VITE_PERF_CSS_DATEI_1223`)
Lage, app visible, six essais alternés : 2,97 → **2,69 s** en médiane (bruit : 2,4 à 4,0 s). Avant la réunion, aucun gain n'était mesurable.

**Les nombres** : à la première ouverture du monde de banc, l'app d'aujourd'hui dit « 3 mit Handlungsbedarf » pendant 55 s, puis 21. Avec la clé : 20 après 2 s, 21 après 10 s.
Aujourd'hui le menu garde aussi d'anciens nombres (« Bestätigungen 2 », quand la liste de la Lage dit « 7 Fälle »). Avec l'une des quatre clés du lot vitesse, il suit la liste : 7.
Une fois la minute passée, le contenu de la Lage est le même avec et sans la clé (Direction, Teamleiter ; Qualität : seuls les nombres du menu diffèrent).
