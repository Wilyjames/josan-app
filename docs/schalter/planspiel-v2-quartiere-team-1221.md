# planspiel:v2_quartiere_team_1221 — Planspiel : « Quartiere » monte Team, Posten et Ressourcen V2 (C3, 21.12.2026, ordre n°138, lot L7 P-V2-QUARTIERE-TEAM)

**Clé** : `read_from["planspiel:v2_quartiere_team_1221"] = "an"` — **livrée AUS** (absente). Lue par le client seulement : `src/modules/planspiel1215/host/quartiereTeamTor1221.jsx` et `src/modules/planspiel1215/host/quartiereTeam1221.js` (`quartiereTeamAn`, même littéral), appelée par `host/innenMotor.jsx` (lecture des Quartiere) ; la vue d'ensemble la suit par `host/montageAnsichten.jsx` (champ `team1221` du modèle).
**Retour** : « aus » ou absente → rien n'est chargé ni lu, le modèle des Quartiere n'a pas de champ `team1221`, `QuartiereStufe` rend la vue d'hier : à l'octet. Aucune donnée écrite.

**Pourquoi** : carte du concept V2 dans le Planspiel (docs/plan-1217/compte3/PLANSPIEL-CARTE-CONCEPT-1221.md) : §3.2 (essais 2 et 3), §7.2, §7.6, §7.8 n'étaient pas dans le Planspiel. Ordre du Chef : tout le concept faisable dans le Planspiel.

**Profil** : wer heute „Quartiere“ öffnet (Büroprofile, Schlüssel planspiel:quartiere_echt_1218 und concept:v2_echte_daten_1217). Posten und Ressourcen nur mit dem Recht „Plan“ bzw. dem Recht des Bereichs (Unterkunft, Material, Fuhrpark) ; sonst „nicht freigegeben“.

## Ce que fait la clé AN

- Planspiel › en-tête › « Quartiere » : sous les six tuiles, le bloc « Team, Posten, Ressourcen » ; dans la barre du haut, le bouton « Team · Posten · Ressourcen ↓ » y mène.
- ① « Neue Baustelle: Team, Termin, Nächte » : la carte EXISTANTE `NeueBaustelleKarte` (Mein Zwilling, K-TEAM-ECRAN) montée telle quelle — équipe choisie dans les Stammdaten lues, date imposée ou négociable, équipe complète oui/non, premier manque, nuits par personne. Simulation : le Wochenplan ne change pas. Ses clés : `concept:v2_team_ecran_1219`, `concept:v2_team_unterkunft_1219`, `concept:v2_echte_daten_1217`.
- ② « Posten nach vertraglicher Priorität » : le moteur EXISTANT `postenNachPrioritaet` (lot 21) sur les postes de la semaine que l'app a déjà calculée ; sa clé `concept:v2_vertrag_prioritaet_1220`. L'app ne lit aucun Auftrag avec priorité aujourd'hui : chaque poste dit « Vertragliche Priorität nicht hinterlegt » (jamais une priorité inventée).
- ③ « Bett, Material, Fahrzeug je Schicht » : les verdicts déjà calculés (gesamtPruefen) de chaque Schicht de la semaine, puis « Doppelt entnommen oder belegt » (BETT_DOPPELT, BETT_ZWEI_HAEUSER, MAT_DOPPELT, FZ_ALLE_VERGEBEN), dits par les mots des moteurs. Seulement les codes : jamais le texte d'un motif qui nommerait une personne.
- Aucun nom de personne en ② et ③ (postes = fonctions, Schichten = jour et Baustelle). Non lu : « nicht gelesen ».

## Correctif K-PS-QUART2 (21.12.2026)

Garde zeit V2_HOSTS (liste inchangée, COORD2 n°146) : le lot n'importe plus rien de `src/modules/v2`. Le calcul et la vue sont dans `src/modules/planspiel1215/host/` (`quartiereTeam1221.js`, `QuartiereTeamBlock1221.jsx`) et lisent la semaine déjà calculée par le lecteur des Quartiere de `host/innenMotor.jsx` (`MONTAGE_LESER.quartiere` : `appStand`, `echt.lauf` ; ses cibles V2 d'hier, inchangées).
- ③ §7.8 : **FAISABLE**, comme décrit ci-dessus (les mots du double retrait recopiés des moteurs ; le banc tient l'égalité).
- ① §3.2 / §7.2 et ② §7.6 : **BLOQUÉ** — « Hier nicht verfügbar. » (la carte `NeueBaustelleKarte` n'est montée que dans la V2 par `anschluss/EchtAnsicht.jsx` ; `postenNachPrioritaet` est dans `v2/modell` ; aucun hôte inscrit ne les expose).

## Empfehlung

**Empfehlung: an** — avec `planspiel:quartiere_echt_1218` (le bouton « Quartiere ») ; pour ①, `concept:v2_team_ecran_1219` ; pour ②, `concept:v2_vertrag_prioritaet_1220` (AN, ordre n°135).

## Rückweg

Clé à « aus » : effet immédiat. Retrait complet : supprimer `src/modules/planspiel1215/host/quartiereTeamTor1221.jsx`, `src/modules/planspiel1215/host/{quartiereTeam1221.js,QuartiereTeamBlock1221.jsx}`, leurs lignes dans `host/innenMotor.jsx` (5) et `host/montageAnsichten.jsx` (3), les deux mentions de `src/modules/v2/zeit/__tests__/zeit.test.js` (V2_HOSTS), la ligne de `src/modules/v2/pilot/plan.js`, cette fiche.

## Bancs

`src/modules/planspiel1215/host/__tests__/quartiere-team-1221.test.jsx` (AUS : même objet, même rendu ; AN : les trois parties, données inventées, non lu, droits, aucun nom ; UTC et Europe/Berlin). Captures 390 : `docs/plan-1217/compte3/captures-planspiel-quartiere-team-1221/`.

## Standardwerte

Aucune valeur propre.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.**
