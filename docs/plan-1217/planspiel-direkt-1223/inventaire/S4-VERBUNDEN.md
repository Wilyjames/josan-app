# S4-VERBUNDEN : ce qui existe, ce qui manque (code lu le 23.12., tête c8df5beecde)

> **23.12., après les trois lots :** les groupes, les clics, l'écran Audit-Probe et les « Warum? » marqués MANQUE ci-dessous sont faits, clé `josan:zwilling_eins_1223`, sauf « Was wäre, wenn » (toujours seulement dans la Lage). Détail et limites : `prets/S4-VERBUNDEN.md`. Le tableau reste l'état d'avant.

**En une phrase : les huit boutons « Verbunden » existent et sont allumés en production (`smart.verbunden_alle` = ein), mais une bonne partie de ce qu'ils promettent n'arrive pas à l'écran, et le clic manque ou ne vise rien.**

FAIT = lu à l'écran avec les données que l'écran donne vraiment. MANQUE = tout le reste, y compris « calculé mais pas alimenté ». Preuves du 23.12. : lecture du code (pas encore l'app montée).
Fichiers : calcul `src/lib/smart/verbunden.js` (V), volet `src/modules/smart/components/VerbundenPanel.jsx`.

## §2.4 Verbunden, objet par objet
| Objet (écran) | FAIT | MANQUE |
|---|---|---|
| **Personne** (Stammdaten, tiroir) | Schichten par semaine, pièces, Unterweisungen, Lektionen non, retenues lues à l'ouverture | LN (pas de `lnState`), écarts Plan/Ist, Unterkunft, Fahrzeug, Anträge, Fahrgemeinschaft, tâches de la file, leçons : jamais donnés par l'écran (`StammdatenSchirm.jsx:662`), donc « nicht gelesen ». Chaînes : pas de lecteur. Clic : aucun (`VerbundenTiroir.jsx:24`) |
| **Baustelle** (Akte) | Schichten, personnes, LN par KW, matériel, variantes, écarts, Audit-Probe si tirée ; logements et leçons après un clic de plus | trajets, Einweisungen, chaînes ouvertes : pas de lecteur. Marge et tâches : jamais données. Clic : aucun (`AkteAnsicht.jsx:879`) |
| **Schicht** (Wochenplan, détail) | personnes, Bestätigung, repos avant, LN, Ist, matériel du plan ; clic vers l'écran | repos après, pièces valides à la date, chaîne : pas de lecteur. Logement et trajet : jamais donnés. Tâches : file non donnée |
| **LN** (LnwTab) | personnes par jour | état du LN : `lnState` jamais donné (`LnwTab.jsx:152`). Versions et signatures, scan de retour, Lohn : pas de lecteur (`V:1138`). Leçons : jamais données. Clic : aucun |
| **Fahrzeug** (Fahrzeugliste) | Fahrer du jour, TÜV, événements, coûts comptés | protocoles non donnés. Fahrten, Fahrgemeinschaft, Schichten de la semaine : pas de lecteur. Clic : aucun (`FuhrparkBereich.jsx:236`) |
| **Monat** (Lohn automatisch) | personnes, anomalies, clic | clôture et blocages, Belege, Ist manquants, Nachweise : pas de lecteur. Tâches : file non donnée |
| **Dossier** (page du dossier) | origine, tâches voisines, clic | chaîne, participants, condition de clôture dans le volet : pas de lecteur |
| **Dokument** (Verwaltung) | personne, sorte, échéance | qui s'en sert (Schichten touchées) : pas de lecteur. Tâches : non données. Clic : aucun |

## Le clic
« … et mène à chacun d'un clic » : **MANQUE en grande partie.** Quatre écrans sur huit n'offrent aucun bouton « Öffnen », ainsi que la personne. Là où il existe, dix cibles sur seize n'existent sur aucun écran (`wochenplan.gitter`, `ln.warteschlange`, `qm.nichtkonformitaeten`, `bestaetigung.board`, `projekte.varianten`, `antraege.liste`, `schulungen.liste`…) : l'écran s'ouvre en haut, jamais sur la bonne ligne. Le bouton s'offre aussi vers un écran que le profil n'a pas : refus.

## Ce qui se lit mal
Au téléphone, un volet de 8 à 12 blocs dont la moitié dit « Diese Quelle wurde dem Schirm nicht mitgegeben. » : une phrase de programmeur.

## §9 Herkunft
| Où | État |
|---|---|
| Lage (sept comptes), Optimierbar, Plan / Ist, Prüfung der Unterkunft, réponse de Josan, avertissement de Josan | FAIT (`Herkunft.jsx`) |
| Unterkunft-Fälle du Planungsassistent (nombre de la capture) | MANQUE (`App.jsx:11681`) |
| Horizons de la Lage, bouton Josan | calculés (`herkunft.js`), à vérifier à l'écran |
| Nombres de Verbunden, Zahlen-Cockpit, Rentabilität, Radar | MANQUE |
| « Was wäre, wenn » | seulement dans la Lage (`Lage.jsx:91`) |
| Appui long au téléphone | MANQUE |

## §15 réponse 2 : Audit-Probe dans le groupe SMART
L'entrée existe depuis novembre (`App.jsx:4040`, clé allumée), mais : elle ouvre l'**Audit-Mappe**, un autre écran ; elle ne paraît que pour Administrator, Geschäftsführung et QM. Teamleiter, Projektmanager et LN-Management ont le droit de la lire (`sonder.smart_radar`) et ne l'ont pas au menu. **MANQUE : un vrai écran « Audit-Probe ».**

## Ce que je fais, dans l'ordre
1. Le volet refait (téléphone d'abord) : ce qui est relié en haut, le reste en une ligne ; sources lues à l'ouverture seulement ; tous les groupes manquants ; un clic qui arrive sur la bonne ligne. Clé `josan:zwilling_eins_1223`, éteinte = écran d'hier.
2. L'écran Audit-Probe et son entrée au menu pour les six profils.
3. Herkunft sur les nombres qui manquent.
Paie d'une personne : ni lue, ni montrée ; le groupe « Lohn » d'une personne n'est qu'un lien pour qui a déjà l'écran.
