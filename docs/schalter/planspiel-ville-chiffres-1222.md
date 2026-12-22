# planspiel:ville_chiffres_1222 — Planspiel : la vérité des chiffres dans la ville (compte 4, paquet K9)

**Clé** : `read_from["planspiel:ville_chiffres_1222"] = "an"` — **livrée AUS** (absente). Côté client seulement : aucune migration, aucune écriture. « Warum? » prend le graphe que `plan1222/dinge` a déjà construit ; s'il manque, il lance cette même lecture une fois.
**Retour / Rückweg** : clé absente ou ≠ « an » → `plan1222/ville-chiffres/teil.js` ne charge rien, aucun bloc, aucun pied, aucun style : la ville d'hier.
**Dépend de** : `planspiel:plan_konzept_1222` « an » (l'état commun `app.stunde`). Sans elle, cette clé n'a aucun effet. « Wahrheit der Zahlen » n'est aligné que si `planspiel:konzept_engagement_1221` est « an » (il l'est en prod).
**Nom** : trait bas, comme les autres clés ; le trait d'union n'est pas reconnu par `scripts/messung-schalter-manifest.mjs`. Le dossier reste `ville-chiffres/`.

**Pourquoi** : concept V2 (`docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md`) 5.2, 5.3, 6.2 à 6.7, 13.3.

## Ce que fait la clé AN
- **Überblick**, en tête, quatre réponses repliées : « Bedrohte Stunden, jede einmal » (heures à venir menacées, chacune une fois ; ce que chaque cause pèse, ce que rend sa seule levée, ce que rendent toutes ; les mêmes Schichten pour tous les bureaux ; le rapprochement avec le Leitstand), « Was zuerst? » (la règle qui a décidé l'ordre est écrite), « Wartet oder zu spät? », « Woher die Zahlen kommen ».
- **Les 7 gares** (intérieur et fiche) : « Wie sicher ist die Zahl? » (nature, fraîcheur, sources, conclusion permise) et, pour les gares 2 à 5, « Wartet oder zu spät? ».
- **Les 8 conditions** (intérieur et fiche) : leurs heures menacées, et celles qu'un autre bureau retient aussi.
- **Überblick**, deux réponses de plus : « Kennzahlen mit Zähler und Nenner » (les huit indicateurs du 6.4 ; ce qui n'est pas lisible ici est dit : Reserve, Mehrkosten) et « Zwei Zahlen vergleichen » (choisir deux chiffres, voir leurs jours, le même calcul sur les Schichten communes, le reste avec son motif, la part mesurable).
- **« Warum? »** : toucher une Schicht, partout dans ces blocs, montre son chemin (contrat, besoin, engagement, conditions, constat, LN, Freigabe, Bilanz). Chaque lien s'ouvre : début, fin, obligation ou alternative, source, lecture, vérification, visibilité. Toucher un véhicule, un logement ou un matériel montre toutes les Schichten qui en dépendent. « Zurück » rend la ligne de départ marquée.
- **Prochain geste** (audit AU-2.2) : chaque Schicht d'une liste dit sa cause, son délai, qui fait quoi maintenant. Une confirmation en retard dit « kein Verlust » : seule une Durchführung constatée « nein » est une perte. Code : `lage.js`.
- **Quatre comptes à part** (AU-5.6), dans « Bedrohte Stunden » : offene Posten, Gruppen, in denen jemand fehlt, verschiedene Personen, offene Stunden ; personne illisible : « mindestens ».
- « Wahrheit der Zahlen » prend les mêmes échéances : un seul chiffre « überfällig » par gare.

**Échéances** : gares 2 et 3 : début de la Schicht ; gare 4 : fin + 24 h, gare 5 : fin + 72 h (les délais du Leitstand, `conceptReste/totzeit.js`). LN refusé : « Korrektur nötig ». Source non lue : « zu prüfen », jamais rouge.
**Calculs réutilisés** : `v2/dossier/segmente.js`, `v2/zeit/zahlen.js` (`fristStand`, `reihenfolge`), `v2/zeit/zeitachse.js` (`quelleBewerten`), `v2/zeit/audit13.js`, `v2/modell/achsen62.js`, `v2/zeit/zahlen.js#angleichen`, `v2/modell/entscheidung.js#restErklaeren`, `v2/modell/wahrheit06.js`, `v2/modell/tafel64.js`, `v2/dossier/beziehung.js`, `plan1222/dinge/graph.js` ; les Schichten et les heures viennent de `plan1222/stunde`.
**Limites** : une cause touche la Schicht entière, aucune source ne donne une heure de blocage plus fine ; la semaine lue seulement. Freigegeben et Bilanz ne sont pas lus par Schicht : absents du choix « Zwei Zahlen ». Aucune source ne donne un numéro de version : dit tel quel. Les remplaçants possibles sont comptés, jamais nommés.

**Bancs** : `plan1222/ville-chiffres/__tests__/`, en `TZ=UTC` et `TZ=Europe/Berlin` ; app montée : `scripts/planspiel-plan-1222-ville-chiffres.mjs`.
**Standardwerte** : Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.

Empfehlung: an
