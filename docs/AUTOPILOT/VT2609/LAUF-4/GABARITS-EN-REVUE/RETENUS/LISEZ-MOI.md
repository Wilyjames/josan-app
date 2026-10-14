# Gabarits retenus : non jouables par dessein, gardés pour la séance finale

Ces gabarits sont relus mais **hors du catalogue** : le juge (`scripts/v10/lauf4/ecran/pruefen.mjs`) ne lit
que `scripts/v10/lauf4/ecran/rezepte/`, donc rien ici ne s'applique à un geste. Leur jeu détruit ou clôt un
état partagé. Ils attendent le re-tag des essais d'écran par K4 en séance finale du 07.01 (décision de la
coordination). Le registre les liste dans « Non jouables par dessein », à la fin de
`scripts/v10/lauf4/ecran/rezepte/PORTES-SANS-GABARIT.md`.

Règle (CET, 13.10) : un gabarit se juge à ce que son clic ferait, pas à la porte qu'il touche ; si le seul
chemin d'écran vers une porte entraîne une écriture que le geste ne demande pas, ou clôt ou détruit un état
partagé (un mois, une Baustelle, un homme), la porte est non jouable par dessein — retenue pour la séance
finale ou écartée, avec ce motif au registre — et non un trou à combler.

| Gabarit | Auteur | Ce que son jeu fait |
|---|---|---|
| `tor-backup-adminProtokolleLoeschen.json` | CET | efface les protocoles d'administration |
| `tor-backup-backupWiederherstellen.json` | CET | restaure une sauvegarde par-dessus l'état courant |
| `tor-backup-dashboardsZuruecksetzen.json` | CET | remet les tableaux de bord à zéro |
| `tor-baustelleCascade-verwaisteBaustellendatenBereinigen.json` | CET | purge les données de Baustellen orphelines |
| `tor-materialRepository-bewegungenLeeren.json` | CET | vide les mouvements de matériel |
| `tor-notationRepository-regelnZuruecksetzen.json` | CET | remet les règles de notation de toute la maison au standard |
| `tor-dateienRepository-baustelleArchivieren.json` | S2 (W26) | supprime une Baustelle partout, toutes les semaines |
| `tor-dokumentationRepository-monatArchivieren.json` | S2 (W27) | clique « Monat schließen » : CLÔTURE un mois |
| `tor-wirtschaftRegelnRepository-zuruecksetzen.json` | S2 (W35) | écrase les QUATRE seuils de rentabilité de toute la maison par le standard ; l’app dit elle-même que l’écrasement est définitif et que l’ancien état n’est plus que dans le Verlauf |
| `tor-global-globalDemoAktivieren.json` | S2 (W37) | **le plus destructeur de la liste** : vide TOUT le monde de démo (conversations, fichiers, photos, Stammdaten, chaque semaine du plan) puis le recopie du monde réel — or la fenêtre entière se mesure dans ce monde |
| `tor-global-globalDemoDeaktivieren.json` | S2 (W37) | n’efface rien, mais fait SORTIR l’app du monde de démo : tout geste joué après lui viserait les données réelles (interdit absolu de la campagne) |

À régler avant d'être joué : `monatArchivieren` clôt le mois **de l'écran**, pas `eingabe.monat` (le
Lohn-Monat ne se déplace que par flèches, LohnBereich). Les portes `*.mitarbeiterEntfernt` (Austritt
irréversible) n'ont pas de gabarit et n'en auront pas : elles sont « jamais en fenêtre ».
