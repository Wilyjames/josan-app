# ÉTAT — fenêtre ROUGES (plan 1217) · session_016ocQJaZeiNVPxK57X79wLu · branche reprise/rouges-1218 (depuis reprise/pose-1217-k 71cde215fe)

## PASSÉ (18.12)
| # | Rouge | Cause (une phrase) | Correction | Preuve UTC / Berlin |
|---|---|---|---|---|
| 1 | motor-id-1217 (③) | K8 (5300499f36) a ajouté une ligne d'import dans netzVorschlaege.js : les lignes citées par D2 (rassembler : appariement par fichier:ligne) ont glissé d'une ligne, le catalogue du code a gagné 2 doublons (tagesbericht_einstufungrepository#1 = d2_tagesbericht_netz_steuern#6 ; steuerungrepository#1 « Simulation Melden » = d2…#1) et diffère de 400000/prod | import replié sur la ligne 26 (déjà deux imports repliés) ; gen.json + CATALOGUE-RASSEMBLE.md régénérés par rassembler.mjs : 534 Abläufe / 1376 Schritte, à l'octet de 3e2ba4e058 (= la table prod). AUCUN delta, aucune migration touchée | 3/3 · 3/3 |
| 2 | jumeau-motor-ids-1217-pglite | même cause (steuerungrepository#1) | même correction | 5/5 · 5/5 |
| 3 | jumeau-katalog-waisen-1217-pglite | même cause (1376 vs 1377) | même correction | 5/5 · 5/5 |
| 4 | tagesbericht-erinnerung-buero-1217-pglite | même cause | même correction | 5/5 · 5/5 |
| 5 | hotfix-profil-1213-transversal-pglite | 3 fichiers des LOTS 47/48 (adminTuer.js, vernetzung/ich.js, wirkung/zugangTuer.js) lisent droles sans revue | revus : droit (setDroles, administration des Zugänge), identité de session, retour — aucune distribution ; ajoutés à l'instantané avec la raison | 21/21 · 21/21 |
| 7 | a16c-ausfuehren-marken-1204-pglite (HÉRITÉ, hors liste des 6 ; rouge aussi sur pose-1217-j, vérifié) | 20261216400100 (ADAPT-JUMEAU-2, en prod) réécrit exprès « v.nr < 8 » en « v.nr < jumeau_nr_max(…) » dans netz_motor_ausfuehren ; le banc 1204 attend le corps de 201950 | 400100 sort du monde de ce banc (précédent : netz-signal-kanal-1204, netz-ende-fakten-1208 ; 400100 couvert par jumeau-server-1216-pglite) ; aucune assertion changée | 4/4 · 4/4 |
| 8 | zwilling-katalog-1204-pglite (HÉRITÉ, rouge aussi sur pose-1217-j) | 20261216110200 (FIX-CHIFFRES, trigger de l'app sous hotfix:frist_eine_1216, écrit tagesbericht_ablaeufe) jamais inventoriée dans scripts/lib/netz-katalog-rejeu.mjs | ajoutée à INVENTAR, art « app » (la migration n'écrit aucune donnée ; l'instantané ④ était déjà vert, rien à régénérer) | 7/7 · 7/7 |
| 9 | v2/zeit/__tests__/zeit.test.js « AUS = l'app identique » (demandé par la coordination le 18.12, sur la tête de pose-k) | la garde cherchait le TEXTE « modules/v2/ » (design.klassen-existieren lit stil.js par chemin) et ne voyait pas les imports relatifs des hôtes | vraies instructions import/from/import() résolues, hors __tests__, liste EXPLICITE hôte → cibles (8 hôtes, dont tagesbericht/index.js pour V2-MZ) ; sonde non listée → rouge | 33/33 · 33/33 (tête et tête + v2-mz-1218) |
| 10 | audit2-f2 à nouveau, sur la tête de pose-k | src/modules/v2/ansicht/stadt/stadtHost.jsx (V2 Stadt) : React.lazy nu | faul(…, { still: true }) ; clé AUS : null, rien chargé | audit2 6/6, stadt-1217 10/10, zeit 33/33 · idem |
| 11 | garde-lecteurs (Planspiel H4 ④), tête pose-k | LOT 56 : leser.js (lecteur pur, C21) importait pontHoerer.js → pont.js → supabase, tiré par lesen/wasWaere.js | appel pontKarteGekommen déplacé dans backendFlag.konfigSetzen (couche d'I/O), même nombre de lignes | 6/6 ; pont 8/8, pont-pglite 14/14, schutz-v3 13/13 |
| 12 | g6-inverse-gardes-1204 (échec de suite masqué en « skipped ») | 202000/202100/202200 exigent zwilling_ablauf_kette (120300) ; 202300/202400 redéfinissent vernetzung_stufe / zwilling_ablauf_stufe_setzen (nées en 120200/120300) | ajoutées à SANS_AUCH (inverses présents), aucune assertion changée | 10/10 · 10/10 |
| 13 | v2 keine-paie | V2-TERRAIN maEcht.js → bestaetigung/logic.js → woche.js, lohn*.js | alleSchichtenVon / selbstAntwortErlaubt donnés par V2TerrainMa.jsx | 153/153 ; terrain 23/23 |
| 14 | 5 bancs Chromium V2 (terrain, r34, ecrans-echt, lot7, selbst-faelle ; échec de suite masqué) | depuis LOT 56, pont.js chargé à la demande tire tous les dépôts (jusqu'à seedPalette.js, attente de haut de module) : le bundle iife unique du banc échoue | _chromium.js buendeln : ./pont.js importé par pontHoerer.js = module vide (clé pont AN seulement), comme un actif ?worker | 6 bancs Chromium verts |
| 6 | audit2-f2-kein-nacktes-lazy | PlanspielVues.jsx (O6, 15.12) appelait React.lazy nu (pas de filet de chunk) | faul(…, { still: true }) (même fallback null) ; vues-1215 admet FaulerBildschirm.jsx (déjà dans l'entrée) | 6/6 · 6/6 ; vues-1215 16/16 · 16/16 |

Commits : d7db601e73 (1-4), (5), 6e53cc698e (6), 4a91a82c3b (7), 94a848ee8d (8). Build factice : rc 0, 139 assets, 0 hôte.

## Banc K7 (sur-ensemble, 154 fichiers : tests de signale1216 + planspiel1215 hors sicherheit + lib/zwilling + vertretung-pglite + hotfix-profil + audit2-f2 ; la liste 77 de V2 n'était pas conservée)
- UTC : 152/154 verts ; les 2 rouges (a16c-ausfuehren-marken, zwilling-katalog-1204) ont tourné AVANT leur correction → refaits seuls après correction : 4/4 et 7/7.
- Berlin (toutes corrections en place) : 154/154 verts (149 dans la série, 5 derniers relancés après la limite de 2 h de la tâche de fond).
- Contrôle : grep -E 'failed|:: *$' ; build factice rc 0, 139 assets, 0 hôte.
- Aucune migration delta : rien à poser en base.

## PRÉSENT (18.12 ~21:05 UTC)
- reprise/rouges-1218 : fusion de pose l 4f79ce9e5d (88c4099552) ; ne diffère de l que par ce fichier.
- reprise/katalog-l-1218 (PRIORITÉ, bloquant pose l) : (1) v2_signalmarken#1 hors du scan (KEIN_ABLAUF, SignalMarken.jsx non touché) ; (2) delta 20261218460000 + inverse (tagesbericht_vertretungrpc#1 retirée, renvoi du plan gardé par citations), générateurs = code + deltas (400000/300000 intacts), banc jumeau-vertretungrpc-1218-pglite ; fusion de la tête l c1199a796e (g6 corrigé). Série 14 fichiers UTC puis Berlin en cours.
- reprise/abwesenheit-maid-1218 @ bcd8e6c30c : client (aenderungMaId.js) + serveur 20261218470000 (greffe refus seul) + inverse, clé AUS fix:abwesenheit_fremd_maid_1218 ; bancs client 6/6, pglite 5/5 UTC ; série 16 fichiers UTC puis Berlin en cours.
- reprise/rouge-prod-1218 @ e462d18e52 : dans pose l.

## FUTUR
PRÊT katalog-l-1218, puis PRÊT abwesenheit ; puis banc large sur pose l SANS V2 (un fichier à la fois, UTC puis Berlin, chaque rouge signalé aussitôt).
