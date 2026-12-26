# Inventaire de la ville, 22.12.2026

Fichier généré par `scripts/planspiel-inventar-1222/inventar.mjs` (ne pas éditer à la main). Toutes les lignes, avec identifiant, source, profils, objet, étape, lien de retour, écran et capacités : `INVENTAR-1222.json`.

## Pourquoi 73 et 72

**73 = des dossiers de code. 72 = des écrans.** Ce ne sont pas les mêmes choses : aucun module n'a été oublié ni fusionné.

- **73 dossiers** de `src/modules/` ont été lus pour le concept le 13.12 (58 avec des lignes du catalogue, 15 techniques).
- **72 écrans** de l'app sont reliés au Zwilling dans `modulKarte.js`. Un dossier peut avoir plusieurs écrans (Fuhrpark), un seul, ou aucun (technique, app du Mitarbeiter).
- Le 13.12 il y avait 75 dossiers : les 2 non comptés sont `zwillingMa` et `zwillingRegler`.
- Aujourd'hui il y en a **97** : 22 nouveaux (`autopilotPlanung`, `autopilotRessourcen`, `gedaechtnisEins1224`, `planenSmart`, `planspiel1215`, `planspielFassung`, `signale1216`, `standardwerte`, `telPremium`, `v2`, `verfuegbarkeit1226`, `vertretung`, `wilyChat1225`, `wilyPlattform1224`, `wilyTeam1224`, `wochenplan`, `zielPlan1224`, `zwillingBericht`, `zwillingFolgen`, `zwillingNacht`, `zwillingNeu`, `zwillingZustand`), aucun retiré, aucun renommé.

## Les nombres de la version livrée

| Chose | Aujourd'hui | Concept |
|---|---:|---:|
| Dossiers de modules | 97 | 73 |
| Écrans reliés | 72 | 72 |
| Profils | 15 | 15 |
| Fonctions | 17 | 17 |
| Chaînes | 10 | 10 |
| Lignes du catalogue | 1.535 | 1.535 |
| Règles de distribution | 11 | 11 |
| Anciens mécanismes, comptés à part | 4 | 4 |
| Signaux | 117, dont 13 qui attendent leur propre clé | 46 (15.12) |
| Abläufe | 705, dont 72 montrés par leur seul titre (paie, remplacés) | 53 (15.12) |
| Bâtiments dessinés | 22 domaines | |

Lignes du catalogue : 1.255 dans les 73 modules, 280 hors module (Regelwerk, ancien écran central, serveur, Mein Zwilling du Mitarbeiter) ; total 1.535.

Chaînes : `abwesenheit`, `baustellenende`, `neuer_auftrag`, `aufnahme`, `audit_probe`, `erneuerung_nachweis`, `erneuerung_tuev`, `erneuerung_fuehrerschein`, `erneuerung_material`, `ersatz_schichten`.

## Les modules, un par un

« Lu par » : la fenêtre du compte 4 (K1 à K3) dont le module lit ses vraies données dans la ville. Vide : aucune lecture propre dans cette version.

| Dossier | Nom | État | Écran | Lignes | Lu par |
|---|---|---|---|---:|---|
| `abschluss` | Abschluss | im Konzept | `lohnmonat` | 6 | K2 (abschluss) |
| `abwesenheit` | Abwesenheit | im Konzept | `abwesenheiten` | 26 | K1 (abwesenheit) |
| `anforderungen` | Anforderungen | im Konzept | `msgs` | 6 | K1 (anforderungen) |
| `anschlaege` | Anschläge | im Konzept | `projekte` | 6 | K2 (anschlaege) |
| `antraege` | Anträge | im Konzept | `antr` | 26 | K1 (antraege) |
| `arbeitsunfall` | Arbeitsunfall | im Konzept | `fzereignis` | 8 | K1 (arbeitsunfall) |
| `assistent` | Wily | im Konzept | `assistent` | 14 | K3 (assistent) |
| `audit` | Audit | im Konzept | `abweichungen` | 28 | K3 (audit) |
| `autopilotPlanung` | Autopilot der Planung | neu seit dem 13.12. | `plan` | 0 | K1 (einsatzsteuerung) |
| `autopilotRessourcen` | Autopilot der Ressourcen | neu seit dem 13.12. |  | 0 |  |
| `bautagebuch` | Bautagebuch | im Konzept | `berichte` | 4 | K1 (bautagebuch) |
| `bestaetigung` | Bestätigung | im Konzept | `unbest` | 16 | K1 (bestaetigung) |
| `chat` | Chat | im Konzept | `msgs` | 34 | K3 (chat) |
| `cockpitMetier` | Cockpit der Fachprofile | im Konzept, technique |  | 0 |  |
| `dateien` | Dateien | im Konzept | `datencenter` | 19 |  |
| `datencenter` | Datencenter | im Konzept | `datencenter` | 11 | K3 (datencenter) |
| `demo` | Übungsdaten | im Konzept, technique |  | 0 |  |
| `diagnose` | Diagnose | im Konzept | `diagnose` | 7 | K3 (diagnose) |
| `dispoteam` | Dispo-Team | im Konzept | `msgs` | 18 | K1 (dispoteam) |
| `dokumentation` | Dokumentation | im Konzept | `dokumentation` | 5 | K3 (dokumentation) |
| `durchfuehrung` | Durchführung | im Konzept | `durchfuehrung` | 15 | K1 (durchfuehrung) |
| `einsatzsteuerung` | Einsatzsteuerung | im Konzept | `plan` | 35 | K1 (einsatzsteuerung) |
| `erfahrung` | Erfahrung | im Konzept | `qmcockpit` | 3 | K3 (erfahrung) |
| `fahrgemeinschaft` | Fahrgemeinschaft | im Konzept | `fahrgemeinschaft` | 25 | K3 (fahrgemeinschaft) |
| `fuhrpark` | Fuhrpark | im Konzept | `fzliste` | 47 | K3 (fuhrpark) |
| `gedaechtnisEins1224` |  | neu seit dem 13.12. |  | 0 |  |
| `gemeinsam` | Gemeinsame Bausteine | im Konzept, technique |  | 0 |  |
| `geraet` | Gerät und Berechtigungen | im Konzept, technique |  | 0 |  |
| `kennzahlenSchirm` | Kennzahlen | im Konzept, technique |  | 0 |  |
| `ketten` | Ketten | im Konzept | `koord` | 9 | K2 (ketten) |
| `konto` | Konto | im Konzept | `konto` | 4 |  |
| `koordination` | Koordination | im Konzept | `koord` | 28 | K2 (koordination) |
| `kraftstoff` | Kraftstoff | im Konzept | `fuel` | 65 | K2 (kraftstoff) |
| `ln` | Leistungsnachweise | im Konzept | `ln` | 64 | K2 (ln) |
| `lohn` | Lohn | im Konzept | `lohnmonat` | 48 | K2 (lohn) |
| `ma` | Mitarbeiter-App | im Konzept | `unbest` | 20 | K1 (ma_heute) |
| `ma-design` | Mitarbeiter-App · Rahmen | im Konzept | `unbest` | 5 | K1 (ma_heute) |
| `ma-einreichen` | Einreichen | im Konzept | `antr` | 12 | K1 (ma_einreichen) |
| `ma-profil` | Mein Profil | im Konzept | `dokumente` | 15 | K1 (ma_profil) |
| `ma-suche` | Suche der Mitarbeiter-App | im Konzept, technique | `unbest` | 0 | K1 (ma_heute) |
| `maB3` | Mitarbeiter-App · Tank und Material | im Konzept | `fuel` | 18 | K1 (ma_kraftstoff) |
| `maDesign2` | Mitarbeiter-App · Heute und Plan | im Konzept | `unbest` | 9 | K1 (ma_heute) |
| `maHeute` | Heute | im Konzept | `unbest` | 13 | K1 (ma_heute) |
| `maTabbar` | Leiste der Mitarbeiter-App | im Konzept, technique | `unbest` | 0 | K1 (ma_heute) |
| `maTabbarB2` | Leiste der Mitarbeiter-App · Beispieldaten | im Konzept, technique |  | 0 |  |
| `maTeamB1` | Mein Team | im Konzept | `unbest` | 9 | K1 (ma_lesen) |
| `maTeamB2` | Mein Team · Kanäle | im Konzept | `unbest` | 4 | K1 (ma_lesen) |
| `material` | Material | im Konzept | `material` | 49 | K3 (material) |
| `mitteilungen` | Mitteilungen | im Konzept | `msgs` | 11 | K1 (ma_lesen) |
| `navigation` | Navigation | im Konzept, technique |  | 0 |  |
| `notation` | Notation | im Konzept | `notation` | 13 | K3 (notation) |
| `notifications` | Benachrichtigungen | im Konzept | `lage` | 146 | K3 (notifications) |
| `papierkorb` | Papierkorb | im Konzept | `speicher` | 2 |  |
| `pflichten` | Pflichten | im Konzept | `dokumente` | 1 |  |
| `phasec` | Akten und Checklisten | im Konzept | `dokumente` | 6 |  |
| `planenSmart` |  | neu seit dem 13.12. |  | 0 |  |
| `planspiel1215` | Digitaler Zwilling | neu seit dem 13.12. |  | 0 |  |
| `planspielFassung` |  | neu seit dem 13.12. |  | 0 |  |
| `postfachDomaenen` | Postfächer | im Konzept | `postfach` | 4 |  |
| `projekte` | Projekte | im Konzept | `projekte` | 49 | K2 (projekte) |
| `projektierung` | Projektierung | im Konzept | `projekte` | 21 | K2 (projektierung) |
| `pwa` | App-Aktualisierung | im Konzept, technique |  | 0 |  |
| `rechte` | Rechte | im Konzept | `konto` | 3 |  |
| `rueckgaengig` | Rückgängig | im Konzept | `verlauf` | 1 |  |
| `schale` | Rahmen der App | im Konzept, technique |  | 0 |  |
| `signale1216` | Signale | neu seit dem 13.12. |  | 0 |  |
| `smart` | Smart | im Konzept | `lage` | 14 |  |
| `stammdaten` | Stammdaten | im Konzept | `stamm` | 22 | K3 (stammdaten) |
| `standardwerte` |  | neu seit dem 13.12. |  | 0 |  |
| `statistik` | Statistik | im Konzept | `finanzen` | 19 |  |
| `suche` | Suche | im Konzept, technique |  | 0 |  |
| `tagesbericht` | Tagesberichte und Netz | im Konzept | `tagesberichte_team` | 74 | K2 (tagesbericht) |
| `telPremium` | Ansicht für das Telefon | neu seit dem 13.12. |  | 0 |  |
| `todo` | Aufgaben | im Konzept | `todosall` | 12 |  |
| `tutorial` | Einführung | im Konzept, technique |  | 0 |  |
| `tutorial-integriert` | Einführung im Bild | im Konzept, technique |  | 0 |  |
| `unterkunft` | Unterkunft | im Konzept | `unterkunft` | 41 | K3 (unterkunft) |
| `v2` | Fähigkeiten des Zwillings | neu seit dem 13.12. |  | 0 |  |
| `verfuegbarkeit1226` |  | neu seit dem 13.12. |  | 0 |  |
| `verlauf` | Verlauf | im Konzept | `verlauf` | 2 | K3 (verlauf) |
| `vertretung` |  | neu seit dem 13.12. |  | 0 |  |
| `verwaltung` | Verwaltung | im Konzept | `stamm` | 51 |  |
| `wilyChat1225` |  | neu seit dem 13.12. |  | 0 |  |
| `wilyPlattform1224` |  | neu seit dem 13.12. |  | 0 |  |
| `wilyTeam1224` |  | neu seit dem 13.12. |  | 0 |  |
| `wochenplan` | Wochenplan | neu seit dem 13.12. | `plan` | 0 | K1 (einsatzsteuerung) |
| `zeitbefund` | Zeitbefund | im Konzept | `durchfuehrung` | 25 | K1 (zeitbefund) |
| `zeitMeldung` | Zeitmeldung | im Konzept | `durchfuehrung` | 7 | K1 (zeitMeldung) |
| `zielPlan1224` |  | neu seit dem 13.12. |  | 0 |  |
| `zwillingBericht` |  | neu seit dem 13.12. |  | 0 |  |
| `zwillingFolgen` |  | neu seit dem 13.12. |  | 0 |  |
| `zwillingMa` | Mein Zwilling der Mitarbeiter | am 13.12. da, nicht gezählt | `unbest` | 9 | K1 (ma_heute) |
| `zwillingNacht` |  | neu seit dem 13.12. |  | 0 |  |
| `zwillingNeu` |  | neu seit dem 13.12. |  | 0 |  |
| `zwillingRechner` | Rechner des Zwillings | im Konzept, technique |  | 0 |  |
| `zwillingRegler` | Regler des Zwillings | am 13.12. da, nicht gezählt |  | 0 |  |
| `zwillingZustand` | Zustand des Zwillings | neu seit dem 13.12. |  | 0 |  |

