# `fix:wochenplan_beides_gespeichert_1224` : une phrase quand deux personnes ont changé la même semaine (24.12.2026, K7)

**Clé** : `read_from["fix:wochenplan_beides_gespeichert_1224"] = "an"`, livrée AUS. Client seulement, aucune migration.
**Profil** : alle Profile, die den Wochenplan schreiben. Kein neues Recht.

## Ce qu'elle fait
La fusion du Wochenplan garde déjà les deux changements (`planMerge.js`). L'écran ne le disait pas. Sous « an », celui qui enregistre en second lit : « Der Plan wurde inzwischen auch woanders geändert. Beide Änderungen sind gespeichert. »
Même champ, deux valeurs : rien de neuf, la carte « Gleichzeitige Änderungen im Plan » montre les deux valeurs et la personne choisit ; la phrase se tait.

## Ce qu'elle remplace
Le lot du 11.11. (`docs/schalter/feld-merge.md`) avait une partie app, retirée le même jour. Elle n'est pas remise :
- `feld_merge.plan_week` faisait gagner la dernière valeur SANS question pour l'adresse, le titre, l'Ansprechpartner et le Treffpunkt. Aujourd'hui la personne choisit, c'est mieux. **Ne pas l'allumer.**
- `feld_merge.koordination` : aucun formulaire de l'app ne réenregistre une tâche entière ; chaque geste relit la tâche et ne change que son champ (essai `src/__tests__/zwei-personen-1224`, deux sessions). **Rien à allumer.**

## Retour
Retirer l'entrée : aucune phrase, tout le reste identique.

## Avec la phrase, deux réparations (même clé)
- **Un nom de Baustelle changé des deux côtés** : une seule question, avec les jours (« Mo, Di, Mi, Do, Fr »). Avant : une par jour, donc cinq clics, et un nom différent selon le jour si on s'arrêtait en route.
- **Téléphone (jusqu'à 620 px)** : le Kasten ouvert couvrait la carte des choix ; on lisait « Zu entscheiden » sans bouton. La carte s'ouvre maintenant en haut du Kasten.

Essai à deux navigateurs (app montée, monde inventé, Geschäftsführung et Einsatzleitung, 1440 et 390) : clé éteinte puis allumée. Seul à travailler : aucune phrase.
