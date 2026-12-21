# Lot L15 P-V2-STADT : la couche V2 sous la ville, sur la semaine réelle (K-PS-STADT, compte 3, 21.12.2026)

Ordres n°138 (Chef : « tout le concept en production avec le Planspiel fonctionnel ») et n°142 (COORD2 : « rien d'éteint »).
Carte : `docs/plan-1217/compte3/PLANSPIEL-CARTE-CONCEPT-1221.md` (branche c3/planspiel-carte-1221 @4db629b9e0), remarques 3 et 4, captures 06, 07, 08.
Branche : `c3/planspiel-v2-stadt-1221`, partie de la prod 5dbcd8167e ; prod 2aab7d64a8 fusionnée EN AVANT (ordre COORD3 ; seul conflit : l'index des fiches, régénéré par son script).

## Ce qui est fait

- **Clé neuve** `planspiel:v2_stadt_echt_1221`, livrée **AUS** ; fiche `docs/schalter/planspiel-v2-stadt-echt-1221.md` ; index des fiches régénéré par son script (`node scripts/zwilling-fichen-index.mjs`, `--pruefen` 0 ; seule différence : la clé neuve).
- **Pas de ligne plan.js (choix déclaré, règle REPLI)** : `src/modules/v2/pilot/plan.js` est le plan des clés `concept:` ; son banc `pilot-173-174.test.js` exige une liste EXACTE (chaque clé du plan = une fiche `concept-v2-*`). Ma clé est une clé `planspiel:` (nom imposé par l'ordre n°142), comme `planspiel:ohne_maquette_1218`, `planspiel:quartiere_echt_1218`… qui n'ont pas de ligne au plan. La ligne ajoutée rendait ce banc rouge ; le code revient au banc : ligne retirée, banc intouché.
- **Écran** `src/modules/v2/ansicht/stadtEcht/V2StadtEcht.jsx` : monte les écrans RÉELS qui existent déjà (verdicts réels, `EchtDossier`, `EchtKrise`, `V2Nachweis`, `KriseEcht1640`). Aucune Baustelle inventée : ni la copie A · B · C, ni `kriseWelt`, ni `V2Krise`/`V2Dossier` (qui montrent la copie).
- **Point d'accroche** : `src/modules/v2/ansicht/stadt/stadtHost.jsx` (non épinglé) — le relais `V2StadtTor` que l'hôte du Planspiel (`host/PlanspielTor.jsx`, épinglé, **0 ligne touchée**) pose déjà sous la ville. Clé AN → la couche réelle ; clé AUS → la ligne d'hier, à l'octet. Trois lignes existantes complétées, aucune ajoutée (garde A61 `app-tor-a61-1219.test.jsx` ④ : même nombre de lignes).
- **Interrupteur unique** : aucune clé « restent OFF » n'est lue ni allumée (`concept:v2_ecran_stadt_1217`, `concept:v2_ecran_krise_1217`, `concept:v2_krise_voll_1218`, `concept:v2_krise_echt_1219`, `concept:v2_krise_finition_1218`, `concept:v2_zwilling_suite_1218` restent ce qu'elles sont). La couche réelle ne dépend ni de `concept:v2_ecran_stadt_1217` ni de `planspiel:ohne_maquette_1218`.
- **Données** : clé de lecture `concept:v2_echte_daten_1217` (AN en prod, CLES-AN-PROD). AUS → chaque partie « nicht gelesen ». AN mais semaine pas encore déposée (le relais du Wochenplan la dépose) → « Diese Woche: nicht gelesen (… einmal den Wochenplan öffnen) ». Droits non lus ou refusés → le texte du refus (« Rechte nicht gelesen … »), aucun verdict.

## Défaut de la carte (remarque 4) : cause et correction

La couche ne se rendait pas dans l'hôte de la scène pour **deux** raisons :
1. sous `concept:v2_echte_daten_1217` AN (prod) et `planspiel:ohne_maquette_1218`, la couche d'hier se retire (elle n'existe que sur copie) → corrigé par la couche réelle neuve, qui ne se retire pas ;
2. la scène de capture de la carte ne chargeait pas `components/FaulerBildschirm.jsx`, que l'app charge dès l'entrée et qui dépose `faul` dans la porte V2 (`kern/appTor.js`) : sans lui, tout écran V2 « à la demande » (stadtHost, nachweisHost…) rend `null`. Ce n'est pas un défaut de l'app ; la scène de ce lot (`scripts/planspiel-v2-stadt-1221/szene/carte.jsx`) le charge comme l'app. Avec la clé AN, la couche se rend dans l'**hôte réel** (`mitPlanspiel`, onglet Planspiel, sous le Steuerpult) : captures « apres-* » ci-dessous, aucune n'est un montage du composant.

## Résultat par partie

Chemin commun : Mein Zwilling › onglet « Planspiel » › sous la ville (après le Steuerpult) › carte « Planspiel · echte Woche — Verdikte dieser Woche ».

| § | Partie | Résultat | Chemin dans le Planspiel | Avant / après (390 px) |
|---|---|---|---|---|
| 7.5 | Degré de certitude | **FAISABLE** | « Verdikte dieser Woche » › toucher un verdict › Grund und Quellen | [avant](captures-planspiel-v2-stadt-1221/avant-unter-der-stadt.jpg) / [après](captures-planspiel-v2-stadt-1221/apres-7.5-verdikte.jpg) |
| 7.7 | Nouveau chantier, A/B | **FAISABLE** | « Was wäre, wenn? » › « Zwei Baustellen, ein Mitarbeiter » › Durchspielen | [avant](captures-planspiel-v2-stadt-1221/avant-unter-der-stadt.jpg) / [après](captures-planspiel-v2-stadt-1221/apres-7.7-17.2-zwei-baustellen.jpg) |
| 7.9 | Justificatif de faisabilité | **FAISABLE (écran présent, données « nicht gelesen »)** | « Krise auf der echten Woche » › Durchspielen › en dessous : Machbarkeitsnachweis | [avant](captures-planspiel-v2-stadt-1221/avant-unter-der-stadt.jpg) / [après](captures-planspiel-v2-stadt-1221/apres-7.9-nachweis.jpg) |
| 9.1 | État de départ | **FAISABLE** | « Krise auf der echten Woche » › Durchspielen › « Was fehlt » | [avant](captures-planspiel-v2-stadt-1221/avant-unter-der-stadt.jpg) / [après](captures-planspiel-v2-stadt-1221/apres-9.1-9.3-krise.jpg) |
| 9.2 | Ce que comprend le moteur | **FAISABLE** | idem › « Was das bedeutet » | [avant](captures-planspiel-v2-stadt-1221/avant-unter-der-stadt.jpg) / [après](captures-planspiel-v2-stadt-1221/apres-9.1-9.3-krise.jpg) |
| 9.3 | Trois plans | **FAISABLE** | idem › « Zwei Pläne » (P0, P1) + « Rückfall » | [avant](captures-planspiel-v2-stadt-1221/avant-unter-der-stadt.jpg) / [après](captures-planspiel-v2-stadt-1221/apres-9.1-9.3-krise.jpg) |
| 9.4 | Épreuve de résistance | **FAISABLE (dossier réel stocké ; sinon « nicht gelesen »)** | « 16:40 auf einem echten Entscheidungsdossier » › Durchspielen › « Belastungsprobe » | [avant](captures-planspiel-v2-stadt-1221/avant-unter-der-stadt.jpg) / [après](captures-planspiel-v2-stadt-1221/apres-9.4-9.6-1640.jpg) |
| 9.6 | Écran de 16 h 40 | **FAISABLE (dossier réel stocké ; sinon « nicht gelesen »)** | idem › « Schon erreicht / Offen / Rückzug jetzt » | [avant](captures-planspiel-v2-stadt-1221/avant-unter-der-stadt.jpg) / [après](captures-planspiel-v2-stadt-1221/apres-9.4-9.6-1640.jpg) |
| 17.2 | Première tranche | **FAISABLE** | « Zwei Baustellen, ein Mitarbeiter » (même écran que §7.7, sur la semaine lue) | [avant](captures-planspiel-v2-stadt-1221/avant-unter-der-stadt.jpg) / [après](captures-planspiel-v2-stadt-1221/apres-7.7-17.2-zwei-baustellen.jpg) |

Lecture des données réelles AUS : [apres-nicht-gelesen](captures-planspiel-v2-stadt-1221/apres-nicht-gelesen.jpg) (chaque partie « nicht gelesen », jamais A · B · C).
Captures en UTC : mêmes noms suffixés `-utc`. Textes visibles : `texte-Europe-Berlin.json`, `texte-UTC.json`.

**Captures** : banc `scripts/planspiel-v2-stadt-1221/carte-390.mjs` (repris du banc de la carte : serveur vite local, toute requête hors 127.0.0.1 coupée, paie servie par son nom seulement). Semaine du banc **INVENTÉE** (`anschluss/__tests__/_echtWelt.js` : Baustellen Nord, Süd, Ost, West ; « Person MA-0n »), déposée comme le ferait le relais du Wochenplan ; droits du banc posés pour le profil Geschäftsführung. Ce sont des **formes d'écran**, pas des données de prod. Le serveur n'est pas joignable dans le banc : le 16:40 y dit « nicht gelesen ».

## Écarts (déclarés)

1. **§7.9** : le Machbarkeitsnachweis n'a pas de lecteur réel (`ressourcen/V2Nachweis.jsx` : « Données réelles : non branchées ici → nicht gelesen ») ; l'écran est dans le Planspiel, il dit « Nachweis aus echten Daten: nicht gelesen ». Un lecteur réel est un autre lot (rien d'inventé ici).
2. **§9.4, §9.6** : l'écran lit les dossiers RÉELS stockés (`zwilling_entscheidungen_lesen`, lecture seule). Le stockage des dossiers `concept:v2_dossier_1218` est **AN en prod** (`docs/plan-1217/CLES-AN-PROD.txt`, relevé 19.12 09:10Z ; `src/__tests__/c2-prod-r0-1219/karte-prod-r0-1219.json`, rallumée « an_0632_R1 » après l'incident). Sans dossier enregistré : « Kein Entscheidungsdossier gespeichert. ». Je n'allume rien.
3. **Semaine lue** : les parties §7.5, §7.7, §9.1–9.3, §17.2 lisent la semaine que le relais du Wochenplan dépose (`anschluss/appStand.js`). Si le Chef n'a pas encore ouvert le Wochenplan dans la session, elles disent « nicht gelesen » avec la marche à suivre.
4. **§9.3 « trois plans »** : l'écran réel existant montre deux plans (P0, P1) et le repli (« Rückfall ») ; je ne recode pas un troisième plan.
5. **Titre** : « Krise A · B · C » devient « Krise auf der echten Woche » (A · B · C n'existe que sur la copie inventée).
6. **Pas de ligne plan.js** : voir « Ce qui est fait » (clé `planspiel:`, banc `pilot-173-174` à liste exacte des clés `concept:` ; règle REPLI).
7. **Dates (point 4 de COORD3)** : dans MA couche, les dates ISO des écrans réels repris (bandeau des sources d'`EchtKrise`…) s'affichent en TT.MM.JJJJ : `stadtEcht/DatumDe.jsx` réécrit, après chaque rendu, les nœuds de texte du sous-arbre par `v2/zeit/anzeigeDatum.js` (comme L2) ; `EchtKrise` n'est pas modifié ; hors de ma couche, rien ne change. Banc navigateur : chaque vue « apres-* » LÈVE si une date ISO est visible (14/14 ok, UTC et Berlin).
8. **Repères du moteur** : la raison d'un verdict « zweimal eingeteilt » cite les repères de semaine du moteur (« KW51-2026|0|0 ») ; écran existant, non touché ici.

## Banc

- **R33** (`src/modules/v2/recette/__tests__/recette.test.js`, n°145) : vert en UTC et en Europe/Berlin. **V2_HOSTS** (`src/modules/v2/zeit/__tests__/zeit.test.js`) : tous les fichiers de ce lot sont DANS `src/modules/v2` (stadtHost.jsx, stadtEcht/*) ; aucun fichier hors de v2 n'importe la V2 de plus (l'hôte `PlanspielTor.jsx` → `ansicht/stadt/stadtHost.jsx` est déjà inscrit, cible inchangée). Les 10 lignes de « treffer » après la fusion viennent toutes de la prod 2aab7d64a8 (`planspiel1215/host/ficheVertrag1221.js`, `gedaechtnisOrtAnsicht1221.jsx`, `pupitre/PilotPult.jsx`) : **0 ligne de ce lot**, mêmes 10 lignes sur la prod.

- `src/modules/v2/ansicht/stadtEcht/__tests__/stadt-echt-1221.test.jsx` : clé (nom, plan.js, valeurs AUS), AUS = même élément qu'hier dans l'hôte, AN sans lecture → « nicht gelesen » et 0 copie, AN + semaine → chaque partie présente, droits refusés → refus. Aucun module de paie chargé.
- Navigateur (hôte réel) : vues `scripts/planspiel-v2-stadt-1221/vues.mjs` ; chaque vue LÈVE si sa partie manque.
- AUS = octet : `carte-390.mjs --empreinte` (sha256 du HTML de l'onglet Planspiel, clé AUS, horloge figée ; deux bruits de la ville sans lien avec la clé neutralisés : zoom des puces, état « Live ») sur la prod 5dbcd8167e et sur la branche, UTC et Europe/Berlin, trois scènes (`alle=1`, `+stand=banc`, `+aus=concept:v2_echte_daten_1217`) : **empreintes identiques** (3ac5b35d29408107 / 3ac5b35d29408107 / a5ffff4fbd49aadc dans les deux fuseaux, prod = branche).

## Résultats

- Après fusion de la prod 2aab7d64a8 : banc du lot + recette.test.js (R33) : 47/47 vert en UTC et en Europe/Berlin.
- Navigateur, hôte réel : 7/7 vues ok en UTC et en Europe/Berlin, chacune sans date ISO visible (`texte-UTC.json`, `texte-Europe-Berlin.json`).
- Voisins après fusion (même liste + recette.test.js et zeit.test.js, 11 631 tests) : rouges de la branche rejoués sur la prod 2aab7d64a8 → **0 nouveau rouge**. Trois écarts de la passe complète, vérifiés un par un : `bildschirme-1219` et `ablesung-diff-1219` (UTC) et `verstehen-1219` (Berlin) sont VERTS lancés seuls sur la branche (charge de la passe) ; `wochenplan-v2-unten-1220-browser` échoue de la même façon sur la prod lancé seul. `zeit.test.js` « V2_HOSTS » : même rouge sur la prod (les 10 lignes de la prod, 0 de ce lot).
- AUS = octet après fusion : empreintes prod 2aab7d64a8 = branche, UTC et Berlin (3ac5b35d29408107 / 3ac5b35d29408107 / a5ffff4fbd49aadc).
- (Avant fusion, base 5dbcd8167e) Voisins (src/modules/v2, src/modules/planspiel1215, zwillingRegler/leitstand, c2-prod-r0, c2-aus-octet-global, c2-sans-kopie, c2-seul-allumage-21, c2-seul-moteurs-1216-tete ; 11 559 tests) : rouges de la branche rejoués sur la prod 5dbcd8167e → **0 nouveau rouge** en UTC et en Europe/Berlin. Seule différence vue en UTC : `wochenplan-v2-unten-1220-browser.test.js` (« mesure et capture ») ; il échoue aussi sur la prod, seul, en UTC et en Europe/Berlin (banc qui dépend de l'heure) — pas de ce lot.
- Générés : `node scripts/zwilling-fichen-index.mjs --pruefen` 0 (index régénéré par son script : + la clé neuve). `node scripts/v2-registre/registre.mjs --check` vaut 1 sur la prod 5dbcd8167e comme sur la branche (registre déjà en retard en prod, différence sans lien avec ce lot) : non régénéré ici, je le signale.
- Fichiers épinglés : 0 ligne (PlanspielTor*, MeinZwilling.jsx, V2MeinZwilling.jsx, App.jsx, styles.js… non touchés). Aucune garde ni banc de garde modifié. Ni paie, ni Projekte, ni supabase/.
