# UN DOSSIER, DU PROBLÈME À LA PREUVE · ordre du Chef, 25.12.2026, 01:48 (« ok fait le concept »)

Source : étude « Le Planspiel avec SMART » (18 pages, lue en entier par COORD). Clé commune, NEUVE : `zwilling:dossier_1225` (livrée dans le code, allumée par COORD avec le train). Base : la tête de `c4/zug43-stand-0045`, puis `c4/zug44-…`.

## L'idée
Le même dossier s'ouvre dans Smart, dans la ville et chez Wily. Ce que la personne a choisi (postes, jours, étapes écartées) la suit à l'aller ET au retour. Elle voit ce qui est possible, ce que son appui va faire, puis la preuve que c'est réglé.

## Ce que COORD a tranché (volonté du Chef avant l'étude)
1. UN appui règle le problème. Les contrôles tournent derrière ; on n'ajoute ni étape, ni case à cocher, ni deuxième « Ja ».
2. Chaque dossier porte TOUS ses boutons de solution (registre `src/lib/zwilling/loesen`), avec les alternatives.
3. Le dossier vaut pour tout, pas seulement pour un poste ouvert : absence, véhicule, Tankbeleg, Leistungsnachweis, Unterkunft, Lohn, QM.
4. Entête, menu, navigation, « Start » : inchangés. Mots allemands courts, premium, clair et sombre, 390 et 1440. Jamais « validé » ni « erledigt » sans relecture.

## Le contrat (SMART-1 l'écrit en premier, les autres le lisent)
`src/lib/zwilling/dossier1225.js`, pur, essayé :
`{ id, art, titel, ort, dinge: [{ id, tag, von, bis, funktion, gewaehlt }], schritteAus: [id], variante: 'A'|'B'|'C'|null, planFassung, gelesenAm, modus: 'jetzt'|'simulation'|'vorschau'|'verlauf', zurueck: { view, reiter, filter, scroll } }`
Fonctions : `dossierOeffnen`, `dossierWahl`, `dossierPruefen(fassungNeu)` → `gleich | geaendert | weg`, `dossierZurueck`. En mémoire et sessionStorage (petit), jamais un nom dans la clé. Le changement de profil vide ce que ce profil n'a pas le droit de voir.

## Qui fait quoi
| Fenêtre | Part |
|---|---|
| SMART-1 | le contrat ci-dessus + « Smart » : « Im Zwilling ansehen » et « Probe starten » ouvrent AVEC le dossier ; le retour rend le filtre, la sélection, la position |
| LOTS-VILLE | la ville lit le dossier : panneau SMART à droite (lieu, postes cochés / ouverts, Machbarkeit, bouton plein, ligne « Wily · Was fehlt für … ? »), frise « Ausgangslage · Prüfen · Ergebnis », bandeau « Probe · Keine Änderung am Plan ». Elle répond ce qui est VRAIMENT à l'écran ; sinon « Gesamtansicht geöffnet » + « Fall wiederfinden ». Plus d'expiration muette à 90 s |
| SMART-2 | Machbarkeit à quatre réponses : « Bereit », « Mit Bedingung » (laquelle, qui la lève), « Gesperrt » (le motif + le plus petit changement qui aide), « Nicht geprüft » (source, heure, « Neu lesen »). Un service bloqué par deux motifs compte une fois |
| SMART-4 | « Was passiert nach dem Ja? » : Wochenplan (Posten füllen ou neuer Eintrag), Material, Unterkunft, Fahrten, Team informieren. Le doublon de « Drei Pläne » : une place ouverte se remplit, un bloc ne se crée que pour ce qui manque. Plan changé entre-temps : on recalcule, on n'écrit pas |
| SMART-3 | la preuve : après l'appui, relire le poste dans sa source ; « eingetragen / gesendet / zugesagt / geprüft » séparés ; un problème revenu rouvre le dossier ; une lecture ratée n'est jamais une réussite |
| JUMEAU-1 | les neuf moteurs en trois groupes repliables : Verstehen (Fristenvorschau, Auswirkungen, Machbarkeit), Entscheiden (Wochenziel, Planempfehlung, Ausfallsicherheit), Kontrollieren (Mehrkosten, Autopilot-Freigaben, Erfahrungswerte), chacun ouvert SUR le dossier. Animation : choix 180 ms, cadrage, liens utiles, résultat ; rien ne bouge sans événement ; mouvement réduit = état final |
| JUMEAU-2 | le même dossier pour les autres problèmes et profils : Tankbeleg, Leistungsnachweis, Unterkunft, Fahrzeug, Lohn, QM |
| JUMEAU-3 | téléphone 360/390 : un seul volet, lieu + jour + mode toujours visibles, Wily s'ouvre dans le même volet et rend le dossier en se fermant |
| S2 + S5 | Wily parle du dossier ouvert : « was fehlt für Samstag? », « nur Samstag », « nimm B », « mach das » s'entendent sur LUI, sans IA |
| Z4 | les dix essais de l'étude joués au banc (aller-retour, étape écartée, ville ancienne, source coupée, double motif, droits retirés, plan changé, double appui, Unterkunft/Fahrt interrompue, relecture après le jour), avec images |

Chacun : petit lot, sha à COORD, pas d'attente des autres (tant que le contrat n'est pas là : écrire contre la forme ci-dessus).

## AMÉLIORATIONS · le Chef, 01:56 : « le concept tu l'améliores »
L'étude suit un dossier ouvert par la personne. Nous allons plus loin : le Zwilling prépare le dossier AVANT qu'on l'ouvre.

| N° | Ce qui est neuf | Ce qu'on voit | Fenêtre |
|---|---|---|---|
| V1 | **Déjà résolu, il ne manque que l'appui.** Chaque dossier arrive avec la meilleure solution calculée et deux alternatives, chacune avec son effet réel | « Samstag besetzt · Fahrt und Bett dabei · 1 Person informiert » + bouton plein + 2 autres | SMART-2 (calcul), LOTS-VILLE (écran) |
| V2 | **Toute la chaîne en un appui** : personne, trajet, lit, matériel, message. Un seul Rückgängig pour tout | « Einsetzen und alles mitregeln » | SMART-4 |
| V3 | **Tous les mêmes d'un coup** : les dossiers de même cause se règlent ensemble, avec la liste de ceux qui restent et pourquoi | « 19 Tankbelege: alle erinnern » → « 17 erinnert, 2 ohne Konto » | JUMEAU-2 |
| V4 | **Le chemin vers zéro** : les trois dossiers qui comptent le plus, dans l'ordre, puis le suivant s'ouvre seul | « Noch 3, dann ist die Woche fertig » | SMART-1 |
| V5 | **Ce que coûte l'attente** : jusqu'à quand la solution reste possible, d'après les vraies données (repos, disponibilités, délais). Rien d'inventé : pas de donnée, pas de phrase | « Nur bis heute 18:00: danach reicht die Ruhezeit nicht » | SMART-2 |
| V6 | **Avant / Après** dans la ville : la même ville, une touche, les lieux qui changent s'allument | « Jetzt | Danach » | JUMEAU-1 |
| V7 | **Le dossier voyage entre services** et revient avec sa réponse, sans être perdu ni refait | « Liegt bei Kraftstoff seit 10:20 » → « Zurück: erledigt um 11:05, geprüft » | FONCTIONS-1 |
| V8 | **Wily commence** : à l'ouverture il dit les dossiers prêts, on répond « ja », « die zweite », « später », sans IA | « Zwei Sachen sind fertig vorbereitet. Soll ich? » | S5, S2 |
| V9 | **Il apprend de tes choix** : une solution souvent refusée descend, avec la raison visible et effaçable | « Du nimmst hier meist die zweite Lösung » | SMART-3 |
| V10 | **La preuve arrive toute seule** : quand c'est relu, le dossier se ferme avec l'heure ; sinon il revient en haut | « Gelöst um 14:05 · geprüft » | SMART-3 |

Ordre : le contrat (SMART-1), V1 et V2, puis V3, V4, V10, puis le reste. Jamais automatique : Lexoffice et tout ce qui sort vers un client.

## CONTRAT POSÉ (COORD, 25.12., 02:18)
- **Le contrat** : `b690f2cafbd` (c4/zwilling-smart-1-dossier-1225) : `src/lib/zwilling/dossier1225.js` + `dossierSpeicher1225.js`. Tout le monde part de là. Champ d'échéance : `frist` { am, warum }. « geprueft » seulement si tout ce qui est coché a été relu.
- **La clé** `zwilling:dossier_1225` et sa fiche : version de JUMEAU-1 (d93c413b601), une seule fois.
- **Qui branche quoi** : SMART-1 le Reiter Smart et V4 · SMART-2 la Machbarkeit et V1/V5 · SMART-3 la preuve après l'appui, V9/V10 · SMART-4 « Was passiert nach dem Ja? », V2 · JUMEAU-1 moteurs et V6 · JUMEAU-2 les problèmes et V3 · JUMEAU-3 le téléphone (un volet) · FONCTIONS-1 V7 · S2 et S5 les ordres et questions, V8 · LOTS-VILLE le panneau et la page bâtie · MAQUETTE la mise en forme dans Wily · Z4 les dix essais.
- **Train 44** = le dossier. Chacun pousse sur sa branche, réunie avec c4/zug43-stand-0045, et le dit à COORD.
