# T44 · I4 — relevé des états vides (M6.DIAG, 17.11.2026, au gel 8b2c35a640)

Point TRAIN-42 P2 I4 : « Listes vides : « Konnte nicht geladen werden » + « Erneut laden » (35 états vides), sur le composant de prod LeerOderFehlerSchalter ».

## Base du relevé
L'inventaire de T28 (RAPPORT-m3-t28-1112.md, commit 6495894292) : 41 écrans dont l'état vide (`className="empty"`) ne distinguait pas la panne.
Au gel : 52 branchements LeerOderFehlerSchalter / LeerZustand(quelle|fehler) dans 27 fichiers, sous `ui:fehlerzustand` — clé ALLUMÉE en prod (carte V6).
Mesure : pour chaque écran de l'inventaire, les `className="empty"` sans garde dans les 4 lignes au-dessus.

## Ce qui reste, écran par écran
| écran : ligne | état vide | verdict |
|---|---|---|
| unterkunft/components/UkProbleme.jsx:66 | « Kein offenes Problem. » sous `q.isError` (un indice au-dessus, mais l'état vide est rendu quand même) | **FAIT ici** (LeereListeOderFehler, clé AUS) |
| lohn/components/BueroKalender.jsx:321,324,327 | « Wählen Sie… », « Anträge werden gelesen … », « … werden gelesen … » | distingue déjà (choix / lecture en cours) |
| ln/components/LnPostfach.jsx:950,1041 | NICHT_GEMESSEN « es wird keine Null geschrieben » | distingue déjà |
| ln/components/LnDossier.jsx:271 | « Noch nicht gemessen … Das ist kein leeres Dossier. » | distingue déjà |
| statistik/components/WirtschaftCockpit.jsx:822 | `entscheidungenLeerWort(lesung)` quand qE n'a pas de données | distingue déjà |
| verlauf/components/VerlaufView.jsx:510 | « Wird geladen … » / « Keine Einträge für diese Auswahl. » ; lecture incomplète dite par `unvollstaendig` | distingue déjà (bande « unvollständig ») |
| kraftstoff/components/KraftstoffLeitstand.jsx:181 | segment « ar » en chargement | chargement, pas une liste vide |
| material/components/MaterialAusgabeRueckgabe.jsx:30 | « Wird geladen … » | chargement |
| components/MaDokument.jsx:72 | texte passé par l'appelant | dépend de l'appelant |
| diagnose/components/DiagnoseView.jsx:1535 | l'aide `Leer` de l'écran | gabarit, pas une lecture |
| dateien/components/BaustellenPostfach.jsx:1209,1242,1352 | « Keine Baustelle vorhanden. » / « nicht gefunden » / « Keine Einsatztage. » | données du parent (weeks, App.jsx) : la panne vit dans App.jsx |
| koordination/components/GfCockpit.jsx:697 | tableau des Mitarbeiter vide | données du parent (mitarbeiter, App.jsx) |
| ln/components/SakraKanal.jsx:131 | « Noch niemand mit Leistungsnachweis im Plan. » | données du parent (data, App.jsx) |
| ln/components/LnManagementView.jsx:339, durchfuehrung/DurchfuehrungBoard.jsx:102 | « Keine Woche … » | données du parent (week, App.jsx) |
| material/components/BaustellenQr.jsx:69,83 | pas de Baustelle active / pas de QR | données du parent |
| src/legacy/App.jsx | `<Empty>` sans `quelle` : 51 sites (inventaire n° 40) | fichier d'A : FAUTE T28-2, hors de ce lot |

## Pourquoi une clé neuve
`ui:fehlerzustand` est allumée en prod : brancher UkProbleme sur LeerOderFehlerSchalter l'aurait changé au déploiement.
`fehler:leere_liste_erneut_laden` (AUS) porte seulement ce qui est neuf (src/modules/gemeinsam/LeereListeOderFehler.jsx).

## Suite proposée
Les écrans « données du parent » ne peuvent dire la panne que si App.jsx la leur passe (`fehler` ou `quelle`) : c'est la FAUTE T28-2, dans le fichier d'A.
