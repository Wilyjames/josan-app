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

## Fait
- n° 1 MeineZiele.jsx:162 → `LeerOderFehlerSchalter quelle={KOORD_KEY}`.

## Bancs
- src/modules/gemeinsam/__tests__/t28-fehlerzustand.test.jsx : 4/4 vert avec ; sans le correctif (MeineZiele de la prod) : 1 rouge (② panne simulée → message), 3 verts.
- Lecteurs de MeineZiele.jsx : 9 fichiers, 167/167 verts.

## POINT D'ARRÊT
Composant + 1 écran + banc posés. Suite : brancher les écrans 2 à 39 (un commit par lot), FAUTE T28-2 (App.jsx), RENDU.
