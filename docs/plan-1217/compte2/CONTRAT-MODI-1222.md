# Contrat des quatre modes de la ville (audit du Chef §3 bis)

Écrit par C2-PLAN-ABLAEUFE, responsable de l'animation. Code : `src/modules/planspiel1215/host/plan1222/leben/modus.js`, branche
`c2/plan-leben-1222` @ 612605815d (base h94). Fusionner cette branche, ou importer le fichier une fois qu'elle est dans la version de contrôle.

| Mode | Écrit à l'écran | Signe | Tracé | Ce que veut dire un mouvement | Fenêtre |
|---|---|---|---|---|---|
| `jetzt` | Jetzt | ● | plein | Un fait nouveau. Il passe une fois. | PLAN-ABLAEUFE |
| `verlauf` | Verlauf | ↶ | point creux | Déjà arrivé, rejoué à l'heure des faits. | ROUGES-SUITE |
| `simulation` | Simulation | ◇ | tirets | Une hypothèse. Le réel reste visible, en plein. | PS-WENN-EINS |
| `vorschau` | Vorschau | ↷ | pointillés | Attendu, avec sa date et son incertitude. | KONZEPT-OPTIMUM |

## Règles
1. Un seul mode à la fois. « Jetzt » est le repos : on ne le démarre pas, on y revient. Démarrer un mode quitte celui d'avant.
2. Le nom du mode et l'heure sont toujours écrits près de l'heure de la ville. `leben/` pose cette ligne ; personne n'en pose une deuxième.
3. Hors « Jetzt », aucun fait reçu ne bouge sur la carte : il est compté, et la ligne le dit. Les compteurs du direct ne changent jamais à cause d'un autre mode.
4. Pas de boucle muette : une répétition est annoncée. Pas de caméra imposée : elle ne bouge qu'au clic de la personne.
5. Aucun mouvement ne porte seul une information : le même texte est lisible sans animation, sans survol et sans couleur.
6. `PL.ruhig()` (mouvement réduit) : l'état final s'affiche tout de suite.
7. Clé `planspiel:plan_konzept_1222` AUS : rien n'est chargé.

## Emploi
```js
import { modusStarten, modusHoeren, modusLage, MODI, LINIE } from ".../plan1222/leben/modus.js";
const m = modusStarten("verlauf", {
  titel: "Montag, 21.12.",      // ce qui est rejoué, ou le cas essayé (« Fall A »), ou l'horizon
  uhr: "21.12., 05:40",         // l'heure MONTRÉE, déjà écrite
  stand: "22.12., 11:40",       // l'heure des données de départ
  beenden: () => aufraeumen(),  // appelé une fois quand on quitte, d'où que vienne la sortie
});
m.aendern({ uhr: "21.12., 05:41" });   // l'horloge avance
m.beenden();                           // retour à « Jetzt »
```
- Tracés : `stroke-dasharray` = `LINIE[MODI.simulation.linie]`. Point du Verlauf : cercle sans remplissage.
- `modusHoeren(f)` suit le mode ; `modusLage()` le rend (`ruhe` = « Jetzt »).
- Les commandes propres (lecture, pause, vitesse, A/B/C, horizon) restent chez vous. « Zurück zu Jetzt » est dans la ligne commune et appelle votre `beenden`.
- Une autre semaine choisie dans l'en-tête compte déjà comme Verlauf (passée) ou Vorschau (à venir) : rien à faire.
- La relecture automatique en boucle du Netz-Verlauf (`p3-karte.js#flussTakt`) s'arrête clé AN. ROUGES-SUITE pose la sienne, avec horloge visible, par `modusStarten("verlauf", …)`.
