PRÊT · ligne 24, la page en direct à l'écran · reprise/plan-1217, `seite/` (la page vit ici ; rien sur c2/direkt-seite-1223) · épreuve 145/145 (1440, 1440 sans mouvement, 390, sous une CSP proche de celle de l'app) · échange 144–163 ms, premier affichage 221–252 ms

- Mode d'emploi, format des messages et points d'accroche : `seite/DIREKT-SEITE.md`. L'hôte ouvre `direkt.html`, pas `index.html`.
- Temps mesurés dans ce conteneur, données reçues → page montrée ; pas sur un vrai téléphone. L'hôte est simulé : l'essai avec la vraie app reste à faire (lignes 2, 29, 40). Le plein écran relayé n'est pas éprouvé.
- `muster/` n'a pas `profil`, que `echt.js` exige : la page ne démarre pas sur l'exemplaire tel quel. J'ai ajouté une liste d'essai. À compléter par qui tient `muster/`.
- Branchés côté page : autopilote (K7), passation (K5), Josan et « In der App übernehmen » (relais), dates et nombres en dur (K7, K9). L'hôte doit encore envoyer `autopilot` et `dran`. Josan et « übernehmen » : relais éprouvé avec un message d'essai, pas avec leur vraie moitié dans l'app.
- Les positions des personnes et chantiers viennent de D1 : si D1 les attribue par rang, elles sauteront quand la liste change (ligne 6).
- Onglets des pièces (défaut mesuré par C2-PLAN-ABNAHME) : corrigé dans `seite/stil-direkt.css`, vaut aussi pour la version avec copie. 7 maisons, onglets qui répondent : 13/49 → 49/49 à 1920, 26/49 → 49/49 à 1440, 49/49 à 1280 et 390.

## Sur la page réunie de 02:50 (demande de COORD2)
PRÊT · `seite/` · `pruefen-direkt.mjs` 261/261 (1440, 1440 sans mouvement, 1920, 390) · `pruefen.mjs` 4 parties × 2 tailles : 0 défaut
1. **Mots et motifs.** Onze motifs retirés de `WEICH`. Il en reste un pour la date de `teile/b4-meldung.js` (`JETZTD`, encore `2026, 11, 22` dans la source : sans lui, « überfällig » serait faux). Plus aucun « Kopie » visible dans la version directe. « Entwurf » reste trois fois, au sens de brouillon du Zwilling : voulu.
2. **Autopilote en direct.** Il n'est plus jamais « nicht verbunden » dans la scène. Si l'hôte n'envoie pas `autopilot`, l'heure de la lecture affichée compte après 5 s ; jamais avant, pour ne pas rajeunir une chaîne plus vieille.
3. **Plein écran et échange.** Contrôle image par image pendant l'échange : la ville va d'un bord à l'autre, sans trou ni saut, et l'échange ne fait pas sortir du plein écran. Défaut trouvé et corrigé : après un échange, Échap laissait la page en mode plein écran. À 390 : l'heure du Stand manquait et un voile noir couvrait le haut de la ville ; corrigés dans `stil-direkt.css`.
4. **Semaine passée (L8).** Elle se perdait à l'échange ; la même semaine reste maintenant ouverte, retrouvée par sa date.
5. **K1.** « Verloren 0 Std. » → « nicht gerechnet » ; « 1 Schicht », « 1 Person » ; les champs nouveaux sont lus (« Hier handeln: Unterkunft », « In … ansehen », ou la raison). « 7 Tage » vient des données : la page montre la fin de période reçue, le compte juste arrive avec `KOMMTBAU` de K1.
Touchés pour cela : `teile/b2-werte.js`, `teile/b9-sim.js`, `teile/b10-voraus.js` (une ligne ou deux chacun).
Captures (données inventées) : `compte2/captures/direkt-seite-1223/`.
Pas éprouvé : vrai téléphone, vrai hôte. Sur iPhone, le plein écran du navigateur n'existe pas ; la page remplit alors la fenêtre.
