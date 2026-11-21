# Nuit 20→21.11 — F3 (M8) — module → agent → état
Mise à jour : 2026-11-20T23:56Z. Base : 5e218490a6. Missions : travail/M8/NUIT-1121/prompts/PROMPT-<nom>.md.

| agent | modules (src/modules/) | état |
|---|---|---|
| M8.planung | bestaetigung, einsatzsteuerung, dispoteam, ketten, durchfuehrung, phasec, maHeute, ma, maB3, maTeamB1, maTeamB2, maTabbar, maTabbarB2 (+ Wochenplan dans legacy/App.jsx) | en place, au travail |
| M8.lnw | ln, dokumentation, bautagebuch, abschluss, dateien, ma-einreichen, anforderungen, verlauf, papierkorb, rueckgaengig | en place, au travail |
| M8.fuhrpark | fuhrpark, kraftstoff, fahrgemeinschaft, geraet, pwa, datencenter, diagnose | en place, au travail |
| M8.projektierung | projektierung, projekte, unterkunft, cockpitMetier, kennzahlenSchirm, statistik, demo (+ vues GF) | en place, au travail |
| M8.material | material (PSA, Miete), anschlaege, arbeitsunfall, pflichten, audit (QM), erfahrung, notation, navigation, schale, gemeinsam, tutorial, tutorial-integriert | en place, au travail |
| M8.personal | abwesenheit, antraege, lohn (lecture), zeitbefund, zeitMeldung, konto, rechte, stammdaten, verwaltung, ma-profil, ma-suche, koordination, chat, notifications, mitteilungen, postfachDomaenen, todo, suche, smart, assistent | en place, au travail |
| M8.css-desktop | tous les écrans, 1280 px, clair + sombre | en place, au travail |
| M8.css-mobile | tous les écrans, 390 px, cibles 48 px, clair + sombre (+ ma-design, maDesign2) | en place, au travail |
| M8 (F3) | lot p084-05 (banc à date fixe) | rendu |

71 répertoires de src/modules/ à la base, 71 attribués.

## Lots
| lot | branche | agent | état |
|---|---|---|---|
| p084-05 | m8/nuit-p084-05-1121 @eec4a46546 | M8 | RENDU à M6 00:02Z (banc seul) |
| chat-ruecknahme-glocke | m8/nuit-chat-ruecknahme-glocke-1121 @4bd82a5c31 | M8.personal | RENDU à M6 00:16Z (lot d'app ; complément hors ligne demandé) |

## Fichiers uniques pris
| fichier | lignes | agent | lot |
|---|---|---|---|
| src/legacy/App.jsx | 19638 (1+/1−) | M8.material | m8/nuit-material-nichterhalten-1121 |

## Demandes de M6 en cours (00:11Z)
| demande | agent | état |
|---|---|---|
| R9 local kraftstoff:konto_verwaist_1119 | M8.fuhrpark | demandé |
| R9 local material:miete_ende_projekt_abschluss | M8.material | demandé |
| R9 local verwaltung:lesefehler_nicht_planbar | M8.personal | demandé |
| enquête abwesenheit:zurueck_frisch | M8.personal | demandé |
| enquête netz:app_config_wache | M8.fuhrpark | demandé |

## Défauts trouvés non corrigés
| défaut | agent | preuve | attente |
|---|---|---|---|
| CONF2-1 : Bestätigung écrite après une renumérotation → perdue ou sur la Schicht voisine | M8.planung | m8/nuit-conf2-rouges-1121 @af08cb77d2 (banc rouge, rejoué par F3) | décision de keying de M6 (00:13Z) |

## Questions au propriétaire
- Cible tactile mobile : 44 px (loi 185, banc css-cibles-app-1111) ou 48 px (ordre de la nuit) ? En attendant : sous 44 = cassé.
- Écriture de test en staging pour les agents M8 : non tant qu'il ne l'a pas dit à F3.
