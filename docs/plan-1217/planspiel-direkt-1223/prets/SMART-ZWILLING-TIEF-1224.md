# Smart et Zwilling, à fond (ordre du Chef, 24.12., 15:47) — fenêtres Fable 5.2

Le Chef n'est pas satisfait : « On peut faire plus que ça. » Aujourd'hui, le Zwilling calcule beaucoup et Josan sait beaucoup, mais il faut aller chercher l'un dans la ville et l'autre dans sa bulle. But : une seule tête, présente partout, qui prévoit, prépare, agit après « Ja », et apprend.

## Ce qui existe déjà : s'en servir, ne rien doubler
- Moteurs du Zwilling : `src/modules/planspielFassung/direkt/teile/` (motoren, folgen, machbarkeit, wege, stunde, kosten, autopilot, gedächtnis), page `c4/seite-1223` (KOMB « Der beste Plan », RE.ziel, R.woche, NEHMEN, ANFAHRT, KOSTEN).
- Josan : `src/lib/assistent/`, `src/modules/assistent/` (questions, Aufträge, carte « Ja », Rückgängig), pont `src/modules/planspielFassung/josan/`.
- Smart : `src/modules/smart/`, `src/lib/smart/` (Lage, Radar, Herkunft, Verbunden, Bilanz, Gedächtnis, Daueraufträge, Staffelstab).
- Serveur : tâches de nuit, `zwilling_fakten`, autopilote et ses niveaux.
**Première heure de chaque fenêtre : lire le code et écrire ici, dans sa part, ce qui existe, ce qui dort (écrit, pas branché) et ce qui manque.** Un moteur qui existe et ne se voit nulle part est la première chose à brancher.

## Les six capacités
| N° | Capacité | Ce que la personne vit | Fenêtre |
|---|---|---|---|
| T1 | Parler à la ville | « Zeig mir, was morgen gefährlich ist » : la ville va au lieu, montre la chaîne, Josan explique et propose le geste ; « Was wäre, wenn Ali fehlt? » se joue vraiment ; « Mach das » exécute après « Ja ». Écrit et à la voix. | ZWILLING-SMART-1 |
| T2 | Les suites AVANT chaque geste, dans toute l'app | Urlaub genehmigen, Krankmeldung, Schicht ändern, Fahrzeug tauschen, Material, Unterkunft, Plan senden : une ligne calme dit ce que le geste provoque (heures, lit, trajet, LN, coût) et la meilleure solution ; un clic ouvre le cas dans la ville | ZWILLING-SMART-2 (avec FONCTIONS-1 pour « Plan senden ») |
| T3 | La nuit, le Zwilling répète demain | Le serveur joue les pannes probables de demain et de la semaine (personne, véhicule, lit) et prépare un plan B prêt à prendre ; le matin : « Für morgen liegen 3 Ersatzpläne bereit » ; au moment de la panne, le plan B est revérifié, puis proposé en une seconde | ZWILLING-SMART-3 |
| T4 | Donner un but, recevoir le plan | « Baustelle X, 12 Leute, KW 2 » : trois plans complets (personnes, Nachweise, véhicules, trajets, lits, matériel, coût), comparés A/B/C, un choix, Josan exécute tout avec un seul « Ja » et un seul Rückgängig | ZWILLING-SMART-4 (avec JUMEAU-3) |
| T5 | Avancer seul, au niveau réglé par le Chef | L'autopilote fait ce que son niveau permet et rend compte dans la même liste ; les niveaux ne changent que par le Chef ; Lexoffice jamais automatique | ZWILLING-SMART-3 |
| T6 | Apprendre | prévu → réel → proposition suivante meilleure : une seule mémoire pour Josan, Smart et le Zwilling ; « Das habe ich gelernt » se lit et se corrige | ZWILLING-SMART-4 |

## Règles du Chef, valables ici
- **Écrans premium seulement** : direction `ZWILLING-RUHE-1224.md`, peu de choses à la fois. Images 1440 et 390, clair et sombre (la ville reste sombre), jugées par CSS-BUERO et MA-TELEFON avant la clé.
- **Un seul calcul** : le même nombre dans l'écran, chez Josan et dans la ville, prouvé par un essai.
- Une donnée absente n'est jamais « nicht gelesen » par paresse : `NICHT-GELESEN-1224.md`.
- Entête, menu, navigation, droits : pas touchés. Rien en haut de l'écran (ordre 556). Aucune règle ni limite inventée.
- Jamais une donnée à qui n'en a pas le droit ; paie et santé restent fermées. Aucun vrai nom, montant, clé ou mot de passe dans un commit ou sur le bus. Essais avec un monde inventé, jamais dans la vraie base ; aucun message à une vraie personne.
- Pas de « (?<! » dans le code de l'app (vieux iPhone).
- Chaque capacité : une clé éteinte `zwilling:<nom>_1224`, je l'allume à la pose. Petits lots, un tous les 60 à 90 minutes : sha + essais + images dans FILE-LOTS, puis message à COORD.
- « Validé » : seul le Chef l'écrit. Pas en ligne = le dire.

## Parts (chaque fenêtre remplit la sienne)
### T1 · ZWILLING-SMART-1
### T2 · ZWILLING-SMART-2
### T3 et T5 · ZWILLING-SMART-3
### T4 et T6 · ZWILLING-SMART-4
