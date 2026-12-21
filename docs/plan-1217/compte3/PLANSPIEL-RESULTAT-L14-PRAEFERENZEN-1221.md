# L14 P-V2-PRAEFERENZEN — résultat par partie (K-PS-QUARTIERE, compte 3, 21.12.2026, ordre n°138)

Carte : `docs/plan-1217/compte3/PLANSPIEL-CARTE-CONCEPT-1221.md` (branche c3/planspiel-carte-1221 @4db629b9e0). Branche du lot : `c3/planspiel-praeferenzen-1221`, partie de la prod 173df27d63, prod 5dbcd8167e fusionnée en avant, puis le lot L7 (`c3/planspiel-quartiere-team-1221`) fusionné en avant : la partie vit dans son bloc.
Clé : `planspiel:v2_praeferenzen_1221`, livrée AUS (fiche `docs/schalter/planspiel-v2-praeferenzen-1221.md`, 1 ligne `src/modules/v2/pilot/plan.js`). Profils : ceux qui voient le Wochenplan ; l'écriture est contrôlée par le serveur (droit d'écrire le plan).
Captures 390 : `docs/plan-1217/compte3/captures-planspiel-praeferenzen-1221/` (banc `scripts/planspiel-lots-1221/lot-390.mjs --lot=praeferenzen` ; scène de la carte + état INVENTÉ des bancs V2 + Fuhrpark/Material inventés + les trois fonctions du lot 22 EN MÉMOIRE, `?praef=attrappe` ; 0 « € »).

| § | Partie | Résultat | Chemin dans le Planspiel (clé AN) | Clés dont la partie dépend (les siennes, inchangées) | Captures |
|---|---|---|---|---|---|
| 7.3 | Voir les préférences du bureau | **FAISABLE** | Planspiel › en-tête « Quartiere » › « Team · Posten · Ressourcen ↓ » › ④ « Vorlieben (nur bei Gleichstand) » › « Gespeicherte Vorlieben » (avec la règle : « Nur bei sonst gleichwertigen Varianten … Eine Vorliebe ist nie eine Pflicht. ») | planspiel:v2_quartiere_team_1221 (L7) ; concept:v2_praeferenzen_1220 (lot 22, AN en prod, avec sa migration) | vorher-quartiere-block, nachher-7.3-leer |
| 7.3 | Ajouter une préférence (Fahrzeug, Material, Büro), partout ou pour une Baustelle | **FAISABLE** | même chemin › « Neue Vorliebe » › Art › Wer oder was › Wo › « Als Vorliebe merken » → « Gespeichert. Der Zwilling nimmt sie nur bei Gleichstand. », la liste est relue | idem ; fonction serveur v2_praeferenz_setzen (lot 22) | nachher-7.3-fahrzeug-wahl, nachher-7.3-gemerkt, nachher-7.3-material |
| 7.3 | Retirer une préférence | **FAISABLE** | même chemin › une ligne › « Entfernen » → « Entfernt. », la liste est relue | idem ; v2_praeferenz_loeschen (lot 22) | nachher-7.3-entfernt |
| 7.3 | Préférence « Projekt » | **BLOQUÉ** (refus de règle) | non proposée : domaine Projekte refusé (manuel, décision du Chef) ; une préférence Projekt déjà saisie est affichée « Projekt: ohne Wirkung … » | — | — |

Écarts déclarés :
1. Dépendance : la partie est le ④ du bloc du lot L7 ; elle demande `planspiel:v2_quartiere_team_1221` AN. La branche contient donc le lot L7 (fusionné en avant, pas de rebase).
2. Les écritures passent par les fonctions EXISTANTES du lot 22 (aucune nouvelle). Leur SQL est dans ce dépôt comme BESOIN (`docs/plan-1217/compte3/besoins/concept_v2_praeferenzen_1220.sql`) ; COORD3 dit la migration posée en prod. Je ne l'ai pas vérifié (jamais prod) : sans elle, l'écran dit « Nicht gespeichert: die Server-Funktion fehlt (Migration nicht gelesen). » ; clé serveur aus : « … ist auf dem Server aus » ; sans droit : « … darf den Wochenplan nicht ändern » — jamais le message brut du serveur (banc).
3. Captures : le serveur est remplacé, DANS LA PAGE SEULEMENT, par un client en mémoire qui répond aux trois fonctions avec les mêmes paramètres (`?praef=attrappe` dans `scripts/planspiel-lots-1221/szene/lot.jsx`) ; le geste réel (clic → fonction → relecture) est joué, rien n'est écrit ailleurs.
4. Les ressources proposées sont celles de la semaine calculée, avec l'identifiant QUE LE SOLVEUR PORTE (véhicules et articles du monde V2, personnes de la saisie du Personal) : une préférence enregistrée ici est tenue par le départage (banc : `saisieRang` du lot 22 la fait passer devant, sans jamais changer quels engagements sont couverts). Noms des personnes : la Stammdaten déjà chargée ; sinon l'identifiant, jamais un nom inventé.
5. La lecture de la saisie réutilise la porte du lot 22 `v2/ansicht/inverse/praeferenzenTor1220.js` (son commentaire dit « importée seulement par reelWelt.js » : aucun banc ne l'exige ; second lecteur déclaré).
6. Banc `v2/pilot/__tests__/pilot-173-174.test.js` : la liste exacte `HORS_V2` reçoit la fiche de la clé (même voie que L6, L7, L10 ; à la fusion : l'union des fiches). Aucune entrée V2_HOSTS nouvelle (la partie vit dans `v2/ansicht/planspiel1221`, déjà chargée par l'hôte de L7).
7. AUS = octet : banc `praeferenzen-1221.test.jsx` (team1221 garde exactement ses deux parties, clé absente / « aus » / illisible ; le bloc sans ④) ; banc du lot L7 inchangé et vert.

Banc : `src/modules/planspiel1215/host/__tests__/praeferenzen-1221.test.jsx` 11/11 en UTC et en Europe/Berlin ; avec le banc du lot L7, zeit.test, lot6-konvergenz, pilot-173-174 et le banc du lot 22 (praeferenzen-1220) : 0 rouge.
Voisins larges (toute la V2 `src/modules/v2`, le Planspiel `src/modules/planspiel1215`, `src/lib/assistent`, les deux manifestes) : la liste de rouges de la prod 5dbcd8167e, plus, selon le passage, des courses de la machine chargée, toutes vertes rejouées seules sur cette branche : trois bancs qui lisent le dossier pendant qu'un autre banc y pose un fichier temporaire (`audit06-1219`, `entwurf-1219`, `ablesung-diff-1219`), et `wochenplan-v2-unten-1220-browser` (mesure au navigateur : rouge aussi sur la PROD, une fois sur deux, même message). 0 nouveau rouge dû au lot.
Générés : `--pruefen` 0.

## Correctif K-PS-QUART2 (21.12.2026) — garde zeit V2_HOSTS, L7 corrigé fusionné en avant (contient la prod ebbec784f9)

La liste V2_HOSTS ne change pas (COORD2 n°146) : `git diff ebbec784f9 -- src/modules/v2/zeit/__tests__/zeit.test.js` est vide. Les fichiers V2 du lot (`v2/ansicht/planspiel1221/praeferenzen.js`, `PraeferenzenTeil.jsx`) sont retirés ; la partie vit dans `planspiel1215/host/` (`praeferenzen1221.js`, `PraeferenzenTeil1221.jsx`), sans aucun import de la V2, sous le bloc L7 corrigé.

| § | Partie | Résultat après correctif | Cause |
|---|---|---|---|
| 7.3 | Voir les préférences | **BLOQUÉ** — « Hier nicht verfügbar. » | V2 : la porte des appels (kern/appTor, ansicht/inverse) n'a pas d'hôte inscrit ; Planspiel : garde H4 ③ `garde-serveur` (aucune fonction serveur absente du relevé 6346443653 ; `v2_praeferenzen_lesen` n'y est pas) |
| 7.3 | Ajouter | **BLOQUÉ** | idem, et H4 ③ : aucune écriture depuis le Planspiel (`v2_praeferenz_setzen`) |
| 7.3 | Retirer | **BLOQUÉ** | idem (`v2_praeferenz_loeschen`) |
| 7.3 | Projekt | **BLOQUÉ** | domaine Projekte refusé (manuel) |

Écarts du correctif :
1. Premier essai (déclaré) : la partie appelait les fonctions par le client de `src/supabase.js` ; les voisins larges ont rougi la garde `planspiel-1215-garde/garde-serveur.test.js` (H4 ③). Le code est revenu à la garde : plus aucun `.rpc` dans la partie (le banc le vérifie). Déplacer l'appel hors du Planspiel pour échapper à la garde serait un contournement : non fait.
2. Banc `praeferenzen-1221` : les tests « liste / Entfernen / sortes » et « appel exact des fonctions du serveur » sont remplacés par le contrat BLOQUÉ (aucune liste, aucun geste, aucun appel ; assertions strictes) ; les tests des fonctions pures (candidats, Baustellen, lignes lues, paramètres, textes d'erreur, départage du lot 22) restent ; + copies du lot 22 (égalité) et « aucun import de src/modules/v2 ».
3. Le bloc L7 n'a plus que ③ (§7.8) en plus de ④ ; ① et ② y disent « Hier nicht verfügbar. » (voir le résultat L7).
