# RAPPORT m3/t28-1112 — T28 États d'erreur (M3.t28)

Base : la prod @bcf6e6d236 (coord/train-ecrans-5). Garde @6dfaaf9adb : GARDE-OK (aucun banc navigateur joué : jsdom/SSR seulement).
Interrupteur : `read_from["ui:fehlerzustand"] = "an"`, STANDARD AUS (AUS = l'app d'aujourd'hui à l'identique).

## Étape 1 — sGet signale déjà une erreur (PREUVE, pas de FAUTE)
Sur la prod, rien à changer dans src/lib :
- src/lib/leseFehler.js:69 `leseFehlerMelden` / :80 `leseFehlerFrei` / :90 `leseFehlerFuer` — registre des lectures tombées, rempli par `sGet` (src/lib/storage.js:469, catch : `leseFehlerMelden(key,e)`), effacé par une lecture passée.
- src/lib/storage.js:508 `sGetStand(key, fb)` → `{ wert, gefallen }` (F27) ; `sGet` garde son contrat (ne lève jamais).
- src/lib/leseFehlerHook.js `useLeseFehler(quelle)` ; src/components/LeseFehler.jsx `LeseFehlerHinweis`, `LeerOderFehler` (App.jsx:35 ne fait que l'importer).
- Banc vert sur la prod : src/__tests__/l-storage-1111/f27-sget-stand-sagt-gefallen.test.js.
→ PREUVE T28-1 envoyée à A.chef-lib (copie M3.chef-perf) au lieu d'une FAUTE.

## Étape 2 — le composant
src/modules/gemeinsam/FehlerZustand.jsx : `LeerOderFehlerSchalter({ quelle, fehler, onErneut, children })`.
AUS : rend `children` tels quels. EIN : lecture tombée (registre pour `quelle`, ou `fehler` = q.isError) → `LeseFehlerHinweis`.

## Inventaire des 41 écrans (fichier:lignes des états vides)
Critère : état vide (`className="empty"`) dans un écran qui lit lui-même ses données, sans aucune gestion d'erreur (ni isError, ni LeseFehler).
38 écrans de modules + MaHeute (src/modules/ma-design/MaHeute.jsx:183, la carte Aushänge lit `s.isSuccess ? s.data : null`) + 2 groupes App.jsx (FAUTE, fichier d'A) = 41.
 1. src/modules/koordination/components/MeineZiele.jsx:162,163
 2. src/modules/ln/components/SakraKanal.jsx:131,187
 3. src/modules/fahrgemeinschaft/components/FgVorschlaege.jsx:379,380
 4. src/modules/kraftstoff/components/KraftstoffLeitstand.jsx:177
 5. src/modules/ln/components/LnDossier.jsx:270,281,325
 6. src/modules/durchfuehrung/components/DurchfuehrungBoard.jsx:102,518
 7. src/modules/maDesign2/plan/Plan.jsx:
 8. src/modules/anschlaege/components/SchwarzesBrett.jsx:335
 9. src/components/MaDokument.jsx:72,74
10. src/modules/kraftstoff/components/LeitstandAnfragen.jsx:822,823
11. src/modules/lohn/components/BueroKalender.jsx:321,322,324,325,327,328
12. src/modules/dispoteam/komm/KommTeam.jsx:350,1139,1146,1172
13. src/modules/fahrgemeinschaft/components/FgNichtOptimiert.jsx:120,121
14. src/modules/ln/components/LnwTab.jsx:429,433,442,451,467
15. src/modules/unterkunft/components/UnterkunftUebersicht.jsx:826,827
16. src/modules/verlauf/components/VerlaufView.jsx:510,511
17. src/modules/dispoteam/komm/KommRubriken.jsx:64,101,126,160,161,180,181,182,304,340
18. src/modules/kraftstoff/components/MeineAnfragen.jsx:475,476
19. src/modules/notation/components/StellungnahmeBereich.jsx:801,802,903,904
20. src/modules/koordination/components/GfCockpit.jsx:697,698,968,969,1024,1025
21. src/modules/material/components/MaterialAusgabeRueckgabe.jsx:30
22. src/modules/datencenter/components/DatencenterAuffaelligkeiten.jsx:87,89
23. src/modules/unterkunft/components/UnterkunftEntscheidung.jsx:1520
24. src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx:530,531
25. src/modules/datencenter/components/DatencenterSituationen.jsx:137,139,176,178,207
26. src/modules/statistik/components/StatistikBereich.jsx:626,627,646,647,1348,1349,1740,1741,1857,1858,1902,1942,1943,2031,2032
27. src/modules/diagnose/components/DiagnoseView.jsx:1535
28. src/modules/unterkunft/components/UnterkunftVertraege.jsx:391,392
29. src/modules/unterkunft/components/UnterkunftZuordnungen.jsx:153,154
30. src/modules/material/components/MaterialVerfolgung.jsx:1234,1281,1636
31. src/modules/ln/components/LnPostfach.jsx:950,951,955,956,995,997,1041,1042
32. src/modules/koordination/components/TeamleiterBereich.jsx:311,312,352,353,1091,1092,1109,1110,1233,1234,1600,1601,1699,1700
33. src/modules/datencenter/components/DokumentWaehler.jsx:103
34. src/modules/ln/components/LnManagementView.jsx:338,1444,1461,1478,1515,1559
35. src/modules/unterkunft/components/UnterkunftHaeuser.jsx:843,844
36. src/modules/dateien/components/BaustellenPostfach.jsx:1197,1230,1335
37. src/modules/ln/components/SakraLnBereich.jsx:173
38. src/modules/material/components/BaustellenQr.jsx:69,83,142
39. src/modules/ma-design/MaHeute.jsx:183 (carte Aushänge)
40. src/legacy/App.jsx — `<Empty>` sans `quelle` : 51 sites (925,6376,7761,12197,…,21778) → FAUTE T28-2 à A (à écrire)
41. src/modules/koordination/components/GfCockpit.jsx:181 (useGfZahlen : les sources tombées comptent 0) — à part des états vides du n° 20

Recouvrements (branches non fondues) : StatistikBereich.jsx est touché par a/chef-uniques-hasinval-1111 et a/l-audit-lohn-3-1111 (vivantes) → je n'y touche pas. Les autres recouvrements sont des branches a/* du 11.11 non fondues (u-app1, train-32-chaine-31d, rev-*) : signalés au RENDU.

## Fait (écrans branchés, `LeerOderFehlerSchalter`, AUS par défaut)
| n° | fichier : lignes | quelle |
|---|---|---|
| 1 | koordination/components/MeineZiele.jsx:162 | KOORD_KEY |
| 2 | kraftstoff/components/MeineAnfragen.jsx:475 | FUELREQ_KEY |
| 3 | kraftstoff/components/LeitstandAnfragen.jsx:822 | FUELREQ_KEY |
| 4 | unterkunft/components/UnterkunftUebersicht.jsx:826 | UNTERKUNFT_KEY |
| 5 | unterkunft/components/UnterkunftHaeuser.jsx:843 | UNTERKUNFT_KEY |
| 6 | unterkunft/components/UnterkunftEntscheidung.jsx:1520 | UNTERKUNFT_ENTSCHEIDUNG_KEY |
| 7 | unterkunft/components/UnterkunftVertraege.jsx:391 | UNTERKUNFT_VERTRAG_KEY |
| 8 | unterkunft/components/UnterkunftZuordnungen.jsx:153 | UNTERKUNFT_ZUORDNUNG_KEY |
| 9 | fahrgemeinschaft/components/FgVorschlaege.jsx:379 | FAHRG_VORSCHLAG_KEY |
| 10 | fahrgemeinschaft/components/FgNichtOptimiert.jsx:120 | FAHRG_KEY |
| 11 | fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx:530 | FAHRG_KEY |
| 12 | ln/components/SakraKanal.jsx:187 | SAKRA_KANAL_KEY |
| 13 | ln/components/LnDossier.jsx:281,325 | LN_DOSSIER_KEY |
| 14 | ln/components/LnwTab.jsx:429,442 | LN_KEY |
| 15 | ln/components/SakraLnBereich.jsx:173 | LN_KEY |
| 16 | ln/components/LnPostfach.jsx:955,995 | LN_POSTFACH_KEY |
| 17 | ln/components/LnManagementView.jsx:1444,1461,1478,1515,1559 | LN_KEY |
| 18 | koordination/components/GfCockpit.jsx:968,1024 | KOORD_KEY |
| 19 | koordination/components/TeamleiterBereich.jsx:311,352,1091,1109,1233,1600,1699 | KOORD_KEY |
| 20 | notation/components/StellungnahmeBereich.jsx:801,903 | NOTATION_KEY |
| 21 | datencenter/components/DokumentWaehler.jsx:103 | REGISTER_KEY |
| 22 | material/components/MaterialVerfolgung.jsx:1234,1281,1636 | MATERIAL_KEY |
| 23 | material/components/BaustellenQr.jsx:142 | MATERIAL_KEY |
| 24 | durchfuehrung/components/DurchfuehrungBoard.jsx:518 | DURCH_KEY |
| 25 | anschlaege/components/SchwarzesBrett.jsx:335 | ANSCHLAEGE_KEY |
| 26 | ma-design/MaHeute.jsx:218 (« Nichts offen », AufgabenKarte) | ln, fahrgemeinschaften, fuelreq, anschlaege, lesungen |
| 27–30 | legacy/App.jsx:12197,12365,13143,21134 | FAUTE T28-2 à A (plan:week:*) |

Écartés, avec la raison :
- déjà dit sur la prod (« Nicht gemessen » / « nicht lesbar ») : DatencenterSituationen, DatencenterAuffaelligkeiten, BueroKalender, LnDossier:270, LnPostfach:950,1041, KommRubriken:64,180,340.
- pas un état vide de lecture (chargement, choix, plan absent) : KraftstoffLeitstand:177, MaterialAusgabeRueckgabe:30, BaustellenQr:69,83, BaustellenPostfach:1197,1230,1335, SakraKanal:131, LnManagementView:338, DurchfuehrungBoard:102, GfCockpit:697, MaDokument (générique), DiagnoseView (journal local), Plan.jsx (aucun état vide).
- n'y touche pas : StatistikBereich (branches vivantes a/chef-uniques-hasinval-1111, a/l-audit-lohn-3-1111) ; dispoteam/komm (KommTeam : a/hotfix-team-glocke-1111, a/lot-c-sid-1111) ; VerlaufView (lit lib/verlauf.js, tables, hors sGet).
- App.jsx : 47 autres `<Empty>` sans source : à A (propriétaire), même mécanisme `schalterQuelle` une fois T28-2 fondue.

## Bancs
- src/modules/gemeinsam/__tests__/t28-fehlerzustand.test.jsx : sans le correctif 1 rouge (② panne → message) / 3 verts ; avec 4/4 verts.
- FAUTE T28-2 (docs/m3-t28-1112/faute-t28-2.test.js.txt) : sans le patch 2 rouges / 1 vert ; avec 3/3.
- Lecteurs des 28 fichiers touchés : 548 fichiers, 6077/6078 tests verts. Seul rouge : P067-5 (src/__tests__/rev-dispoteam-1111/parcours/p067-gf-team-browser.test.js), DÉJÀ ROUGE SUR LA PROD @bcf6e6d236. Rejoué sous lanceur-piège (0 tentative sortante) sur la prod et sur la branche : le bandeau `team.push` reste caché dans la vue Büro.
- fuer-dich-ln-verzoegert.test.jsx était rouge (bouchon de ln/repository sans LN_KEY). Corrigé : clés en toutes lettres dans MaHeute ; lecteurs de MaHeute 35/35.
- INCIDENT : dans la passe des lecteurs, p067 (navigateur lancé par vitest, chromium.launch() par défaut, fausses clés, dist temporaire, 127.0.0.1, sorties coupées par route.abort) a tourné une fois SANS lanceur-piège. Mon filtre ne l'a pas repéré (le lancement est dans _welt.mjs). Aucun chrome restant ; dist/ du dépôt non touché.

## POINT D'ARRÊT
Fait : composant, 26 écrans de modules, FAUTE T28-2 (4 sites App.jsx), bancs verts, RENDU 20261112T075815Z-M3_t28-M3_chef-perf-qppc posé. Reste : réponse d'A.chef-lib (PREUVE T28-1) et d'A (FAUTE T28-2) ; merge de la prod @ed6b4c7ad0 à l'INFO TRAIN ; 47 <Empty> d'App.jsx à A.
