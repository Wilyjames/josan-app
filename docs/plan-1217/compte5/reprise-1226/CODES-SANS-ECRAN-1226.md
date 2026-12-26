# CODES SANS ÉCRAN · relecture du 26.12.2026 (MA-3, demande de COORD ; messages 128, 133, 145 du Chef)

**Comparé à :** `CODES-SANS-ECRAN-1225.md` (25.12., train 47).
**Code relu :** 6140e3ac1dd, c'est-à-dire be458bc4b7d (en ligne) plus ses deux réparations.
**Clés :** `PROD-CLES-1226-1105.tsv`, liste du 26.12., 11:05.
**Méthode :** j'ai suivi tous les fichiers que l'app ouvre depuis `src/main.jsx`. « Ouvert » veut dire : le code y mène. Je n'ai pas refait d'images.

## Mise à jour du 26.12., 18:15 : comparé au train 68 (af7aa2909ed, en ligne)
Même calcul, refait sur le 66 et sur le 68.

- **66 → 68 :** 40 fichiers de plus, 38 ouverts par l'app, **2 fermés** : `planspielFassung/leitstand/leitstand1226.js` et `instrumente1226.js`. Ce ne sont pas des oublis : la page de la ville les reçoit par son noyau (`direkt/kern/eingang.js`), que ce calcul ne suit pas. Clé `zwilling:leitstand_1226`, absente de la liste des clés de production. Aucun fichier ouvert avant ne s'est fermé, aucun écran neuf sans porte.
- **La seule fonction sans écran, `datencenter/antworten.js`, en a un** avec le lot 0396d884752 (à poser) : « Woher weißt du das? » sous la réponse des LN qui manquent. Vérifié par le calcul : le fichier est ouvert dans la branche.
- Avec les quatre applications (c4/ma3-ablauf-1226) : `instrumente1226.js` s'ouvre aussi par la Lage ; `zeitleiste1226.js` arrive, par le même noyau de la ville.
- Reste sans confirmation : `wilyPlattform1224/SmartKarte` (S1). Les verdicts des 204 fichiers du 25.12. ne sont pas rejugés un par un.

## Résultat
- Sur les 220 fichiers du 25.12., **16 sont maintenant ouverts par l'app** et 204 ne le sont toujours pas.
- Sur les 204 : ce sont des portes de module, des outils, des essais, ou des fonctions remplacées, sauf **une seule fonction sans écran à elle** : `datencenter/antworten.js` (voir plus bas).
- Sur les 16 écrans : 2 sont ouverts, 13 sont remplacés, 1 a été retiré par le Chef.
- Toutes les clés des fonctions rebranchées sont allumées, sauf `concept:v2_events_factures_1219`, qui reste éteinte (INTERDITS.md, partie 3).
- Dans mes modules (« Meine Sachen », Wily) : rien à construire.

## Les 16 fichiers ouverts depuis le 25.12.
| Fichier | Où on le voit | Clé |
|---|---|---|
| `lib/aufbewahrung` | Stammdaten, tout en bas | `stammdaten:aufbewahrung_1225` : an |
| `lib/planMitteilung` | Plan senden : le nouveau message garde l'ancien texte | `planung:plan_ersetzt_ungelesen_1225` : an |
| `lib/stimme/lauteLager` | Wily parle sans réseau | `josan:wily_ohne_netz_1225` : an |
| `tagesbericht/kommAutopilot` | Leitwerk › Entscheidungen & Abläufe, carte « Kommunikation » | aucune trouvée dans la carte |
| `v2/ansicht/rechnungen/rechnungenEcht` | ville, maison Finanzen : « Zahlung prüfen » | `concept:v2_rechnungen_echt_1219` : an ; `concept:v2_rechnungen_bezahlt_echt_1219` : an |
| `v2/propagation/geldAuftrag` | annonce « Auftrag geändert » (Projekte) | `concept:v2_auftrag_ein_fakt_1219` : an ; `concept:v2_events_factures_1219` : éteinte, voulu |
| `v2/gedaechtnis/lektionSchalter` | Lage, « Das habe ich gelernt » | `concept:v2_lektion_revision_1219` : an ; `concept:v2_lektion_schwelle_1220` : an |
| `v2/gedaechtnis/voreinstellung` | réglages lus par le précédent | — |
| `v2/zeit/ablesung1219/ablesungDiff` | Mein Tagesbericht, « Bestätigte Stunden dieser Woche » | `concept:v2_ablesung_diff_1219` : an |
| `planspiel1215/…/stunde/organisation` | ville : où les heures se perdent, par Abteilung | `fix:planspiel_innen_organisation_1220` : an (clé voisine ; le lien exact n'est pas vérifié) |
| `zwillingRegler/leitstand/vorab1224` | Lage : la chaîne se lit pendant l'ouverture | `josan:zwilling_eins_1223` : an |
| `maHeute/planPastilleN1` | app du Mitarbeiter, le chiffre sur « Plan » compte aussi la semaine suivante. Déjà ouvert avant : le calcul du 25.12. ne le voyait pas | `ma:plan_pastille_n1_1121` : an |
| `legacy/nachApp, lib/depotTuer1225` | ouverture de l'app, rien à montrer | — |
| `lib/assistent/ohrSaetze1224, …/katalogListe1224` | listes lues par Wily, rien à montrer | — |

## Les 16 écrans
| Écran | État dans le train 66 |
|---|---|
| tagesbericht/KommAutopilotKarte | **ouvert** (NetzCockpit) |
| maHeute/TabBadges | **ouvert** (maHeute/cablage.js) |
| dispoteam/TeamPushHinweis, todo/TeamAufgaben | remplacés par Team (FONCTIONS-1, image 88) |
| ma-design/MaKopf | remplacé par MaKopfTor, ouvert |
| ma-design/MaLage | remplacé par DeineLage, ouvert |
| ma-design/MaWeitereSchichten | remplacé par WeitereSchichten, ouvert dans Heute |
| v2 RechnungenEcht, Repli22Echt, TauschEcht | remplacés par la ville et la Lage (JUMEAU-3, images l58 à l60) |
| wilyPlattform1224/SmartKarte | **n'avait pas de verdict.** Remplacé par `teile/Vorschlag.jsx` et `teile/Abschnitt.jsx`, ouverts par l'onglet Smart (lu dans le code, sans image). À confirmer par S1 |
| schale/Mobbar, SchirmKopf, SeitenGruppe ; legacy/bueroTor | anciennes têtes et ancien menu, remplacés |
| components/RichtigstellungMarke | retirée par le Chef le 15.11. |

## Les fichiers qui n'avaient pas encore de verdict le 25.12.
| Fichier | Verdict |
|---|---|
| `datencenter/antworten.js` | **SANS ÉCRAN.** Répond « quels LN manquent pour ce chantier ? » avec la règle, les jours, les documents examinés, et les sources lues ou non. Rien ne l'appelle. Wily a déjà une réponse à cette question (`ln-f1`), mais je n'ai pas vérifié si elle montre les sources. **Module : Datencenter ; COORD dit quelle fenêtre le tient.** Proposition : le brancher sous la réponse `ln-f1`, « Woher weiß Wily das? » |
| `pwa/ziehenZumAktualisieren.js` | Tirer la page vers le bas pour recharger. **Débranché exprès le 08.11.** (aaeb875cea1, « plus d'actualisation au glissé du doigt »), un essai garde ce choix. Ne pas rebrancher sans le Chef |
| `kraftstoff/schaetzNahe.js` | calcul du serveur : lu par la fonction `ks-schaetz-waechter` |
| `kraftstoff/schaetzQuellen.js` | référence des essais pour la même fonction ; le serveur a sa version (`serverQuellen.js`) |
| `verlauf/domaenen.js` | redonne les noms de `verlauf/bereiche.js`, que l'écran lit directement |
| `ma-design/patchs/ba01-app-heute-tueren.js`, `ma-design/vorschau/heuteSeed.js` | un ancien patch et des données d'aperçu, pas une fonction |
| `schale/gruppen`, `mobbar`, `zaehler` | l'ancien menu ; marqués « code non monté » dans le fichier |
| `index.js` de anschlaege, assistent, chat, dateien, datencenter, diagnose, dokumentation, fahrgemeinschaft, fuhrpark, ketten, kraftstoff, maDesign2, material, smart, unterkunft, verwaltung | portes de module : les écrans ouvrent les fichiers derrière |

## Les 204 fichiers toujours fermés
Leur verdict du 25.12. est repris tel quel de `CODES-SANS-ECRAN-1225.md` ; je ne les ai pas rejugés un par un. Les sept fichiers que la construction met à la place d'un autre (xlsxZellen, useAppStil…) restent invisibles à ce calcul, mais servent.
