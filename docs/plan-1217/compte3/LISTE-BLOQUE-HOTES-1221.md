# Parties BLOQUÉ « nicht verfügbar » faute d'hôte V2 inscrit — réponse C3 à n°151 (21.12 08:30Z)

Pour chaque partie : le fichier hors v2 qui devrait être inscrit dans V2_HOSTS (l'hôte) et les cibles V2 qu'il importerait. Les cibles sont relevées dans les versions des lots qui les importaient avant le refus du 02:19Z (sha cité). C3 n'a rien inscrit et ne demande rien : la décision revient au Chef (n°146).

## En prod

| Lot | Parties BLOQUÉ | Hôte à inscrire | Cibles V2 (chemins sous src/modules/v2/) | Source |
|---|---|---|---|---|
| L2 Tafel Bahnhof | §6.2, §6.3, §6.4, §6.7, §4.2 | planspiel1215/host/TafelBahnhof1221.jsx | ansicht/tafel/V2Tafel.jsx ; ansicht/ressourcen/V2BelegStand.jsx ; ansicht/ressourcen/V2Nachweis.jsx ; anschluss/leserHook.js ; anschluss/schalter.js ; zeit/anzeigeDatum.js | b5ebcb8ee0 |
| L3 Zeit-Ort | §13.2, §13.4, §13.5, §13.6 | planspiel1215/host/ZeitOrtAnsicht1221.jsx et zeitOrtModell1221.js | ansicht/zeit/V2ZeitBand.jsx ; ansicht/prognose134/dazu.js ; ansicht/zeitluecken1220/dazu.js ; ansicht/libellen/LibellZeile.jsx ; ansicht/libellen/modell.js ; ansicht/zeit/kopie.js ; anschluss/neuberechnen.js ; anschluss/schalter.js | 5dd5db6e70 |
| L4 Dossier | §5.4, §9.5, §11.1, §12.2, §14.1, §14.2, §14.4, §14.7, §19.3 | planspiel1215/host/DossierInnen1221.jsx | ansicht/V2Dossier.jsx ; ansicht/entscheidung/EntscheidungAnlegen.jsx ; ansicht/ausfuehrung/V2Ausfuehrung.jsx ; ansicht/V2Krise.jsx ; ansicht/V2Selbst.jsx ; anschluss/EchtAnsicht.jsx | 0a0ab727cb |
| L5 Wenn R3 | §10.3, §10.7 (§8.4 : clé de la liste « restent OFF », pas un hôte) | planspiel1215/host/WennR3Ansicht1221.jsx | ansicht/zwilling/V2Zwilling.jsx (V2Modi) | d6c7454de5, PLANSPIEL-RESULTAT-L5 |
| L6 Gedächtnis | §1.3, §15.1, §15.2, §18.6 | planspiel1215/host/gedaechtnisOrtAnsicht1221.jsx | ansicht/nutzen/V2Nutzen.jsx ; ansicht/nutzen/schalter.js ; ansicht/zwilling/V2Zwilling.jsx ; ansicht/zwilling/schalter.js ; ansicht/zwilling/steuerungEcht.jsx | 7ccafc453d, f9954dbb6b |
| L8 Kanal | §4.1 historique des échanges | planspiel1215/host/KanalOrt1221.jsx | ansicht/tausch/TauschVerlauf.jsx ; ansicht/tausch/tauschVerlaufEcht.js | 986ea7489e |
| L9 Terrain | §10.5 jour sur les Baustellen, §10.5 téléphone | planspiel1215/host/TerrainOrt1221.jsx | ansicht/terrain/V2TerrainLeitung.jsx ; ansicht/terrain/V2TerrainMa.jsx ; ansicht/terrain/maModell.js ; ansicht/terrain/fiktiv.js | 0deffd53fb |

Sans hôte possible : §4.1 liste des rappels annulés (L8) et §10.5 vue réelle par salarié (L9). Aucune lecture n'existe ; il faudrait d'abord en écrire une.

## En cours (pas encore en prod)

| Lot | Parties BLOQUÉ | Hôte à inscrire | Cibles V2 | Source |
|---|---|---|---|---|
| L11 Pilot-Pult (correctif) | parties du pupitre, détail au rendu de K-PS-FIX-PROD | planspiel1215/host/pupitre/PilotPult.jsx | ansicht/pilot/V2Pilot.jsx | 9c8c829983 |
| L13 Fiche Vertrag (correctif) | parties de la fiche, détail au rendu de K-PS-FIX-PROD | planspiel1215/host/ficheVertrag1221.js | anschluss/appStand.js ; anschluss/echt.js ; anschluss/teilRechnen1220.js ; anschluss/vertragEcht.js | 0cc3592fad |
| L7 Quartiere Team | §3.2, §7.2, §7.6 | planspiel1215/host/quartiereTeam1221.js | ansicht/teamEcran1219/NeueBaustelleKarte.jsx ; modell/auftrag.js (postenNachPrioritaet) | 959323356e, rendu 2122d065b3 |
| L10 Assistent-Stimme | « So wurde gerechnet » sans lignes de cadre (§15.3 reste FAISABLE) | planspiel1215/host/assistentStimmeBlock1221.jsx | gedaechtnis/rahmenZeilen.js | rendu c4dca6a7ed |
| L14 Präferenzen | §7.3 voir, ajouter, retirer | planspiel1215/host/PraeferenzenTeil1221.jsx | porte appTor du lot 22 (praeferenzen 1220). En plus de l'hôte, la garde garde-serveur H4 ③ interdit au Planspiel les fonctions serveur v2_praeferenzen_lesen, v2_praeferenz_setzen et v2_praeferenz_loeschen (absentes du relevé 6346443653). Projekt : domaine refusé. | rendu 8f8f51fcae |

Remarque : inscrire un hôte ne suffit pas. Il faut aussi refaire le lot pour qu'il importe ces cibles (avec la clé AUS, rien n'est chargé), puis repasser R33 et les bancs du lot.
