# REPRISE DE LA COORDINATION PAR LE COMPTE 2 — 19.12.2026, 09:35Z

Ordre du Chef (09:34Z) : la coordination du plan 1217 passe du compte 1 au compte 2.
Toutes les fenêtres du compte 1 ont reçu l'ordre d'arrêter, de committer et pousser leur état,
puis d'écrire UNE ligne dans `docs/plan-1217/ARRET-1219.md` (branche @sha, état, reste, bancs verts).
COORD compte 1 ne lance plus rien. Ses rappels de synchro sont supprimés.

Le propriétaire est « le Chef », un homme. Réponds-lui en français simple. L'app est en allemand.
Ordre permanent : « Ne pose plus de question… j'autorise tout ». On décide et on rend compte.
La couche de sécurité peut refuser une action : ne jamais la contourner, le dire au Chef en une ligne.

## 0. LIRE AUSSI
`coord-compte1/HISTORIQUE-COMPTE1.md` (passé de COORD et des 14 fenêtres), `coord-compte1/INVENTAIRE-LOTS.md` (1155 branches avec statut PROD/ESSAI/AUCUN, zéro lot oublié), `coord-compte1/controle/` (fichiers de contrôle).

## 1. PROD ACTUELLE

- **e975655dc8** (`reprise/hotfix-prod-basis-1219`), bundle `index-Dh1eJneK.js`, smoke 8/8 staging + prod.
- Elle contient les déploiements de ce matin :
  - 43a3f1851e : I165, DOSSIER lots B/C/D, UUID ;
  - **21309d3a82** : hotfix Planspiel ;
  - **9d0a695fed** : SELBST Eskalation + Überwachung ;
  - e975655dc8 : DOSSIER Basis 0 + KILOMETER sous kein_falsches_gruen.
- Clés passées à AN ce matin, staging puis prod :
  - `fix:planspiel_null_1218`, `fix:planspiel_laufend_null_1219`, `fix:planspiel_probe_fest_1219`, `fix:planspiel_keine_fakezahlen_1219` ;
  - `fix:v2_ueberwachung_namen_1219`.
- `CLES-AN-PROD.txt` (lu à 09:10Z, 1231 clés), auquel s'ajoute fix:v2_ueberwachung_namen_1219.
- `PROD-SHA` est à jour (bus cb7edf9974).
- `fix:projekte_kein_falsches_gruen_1219` reste AUS : le Chef l'allume lui-même.

### Procédure de déploiement (COORD seul, jamais une fenêtre)

1. Worktree détaché sur le sha PRÊT. Il doit contenir la prod (`git merge-base --is-ancestor <prod> HEAD`), sinon `merge --no-edit`.
2. Build factice :
   `F=https://faux.supabase.co; env $(env | grep -oE '^VITE_SUPABASE_[A-Z_]+' | sed "s#\$#=$F#") VITE_SUPABASE_URL=$F VITE_SUPABASE_KEY=$F npx vite build`
   Puis `grep -rhoE 'https://[a-z]{20}\.supabase\.co' dist | sort -u | wc -l` doit donner 0.
3. Staging : `rm -rf dist; bash scripts/pose/pose-cloud.sh staging`, attendre 50 s, smoke 8 `"ok":true`.
4. Prod : `rm -rf dist; bash scripts/pose/pose-cloud.sh produktion`, attendre 40 s, vérifier le bundle (`curl https://josan-cockpit.de/`), smoke.
5. Clés : `update public.app_config set value = value || jsonb_build_object('<clé>','an') where key='read_from'`, sur staging, smoke, puis prod, smoke. Toujours la CHAÎNE "an".
6. PROD-SHA du bus : 1re ligne = sha complet, puis une ligne d'historique.
- Projets Supabase : prod uvtruhrykxkvjutbzkup, staging sbiwnyrmfroabvnbjslj.
- Ne jamais afficher env ni clés. Ne jamais toucher `.env.staging.users`.

## 2. FILE DE DÉPLOIEMENT EN COURS (à reprendre dans cet ordre)

1. **ROUGES lesbar** 742efa43ac → fusionner sur la prod, régénérer l'index (scripts de C), branche `reprise/hotfix-prod-lesbar-1219`, PRÊT, déployer. Clé `fix:planspiel_einstellen_lesbar_1219` → an. Revu OK par SELBST.
2. **PLANSPIEL-2 TEXTE**
   - PRÊT 6fa429174c (`reprise/planspiel2-innen-texte-prod-1219`, base 21309d3a82) → refusionner sur la prod, régénérer, déployer.
   - Clé `fix:planspiel_texte_1219` → an.
   - L'ancienne branche `planspiel2-innen-texte-1219` est REMPLACÉE.
3. **PLANSPIEL tor2** (fenêtre spaet.js à la 1re ouverture)
   - WIP `reprise/hotfix-planspiel-tor2-1219` caf3622a3f.
   - Node 51/51, navigateur partiel vert. Fusionner la prod, finir les bancs, puis PRÊT.
4. **PLANSPIEL-3 hotfix**
   - Branche `reprise/hotfix-planspiel-quartiere-null-1219` (demandée) :
     - « 0 Objekte » → « nicht gelesen », sous planspiel_null_1218 (AN) ;
     - doublon Fahrgemeinschaft ;
     - bouton × 44×44 ;
     - BEDINGUNG en var(--fs-*) ;
     - chevauchement « arbeitet hier/meldet » à 360.
5. **V2 R2** (branche `reprise/v2-r2-fix-1219`)
   - Dernier sha b46ec5a416 = f9364ba670 + prod 21309d3a82.
   - BLOQUÉ par la revue SELBST. À corriger avant la prod :
     - (1) `anschluss/echt.js:203/211` : repli `|| x.id` et `|| z.ressourceId` → « eine Person » ;
     - (2) `EchtAnsicht.jsx:68` : la Kennung est rendue en texte → seulement `data-v2-kennung` ;
     - (3) `funktionsLabel` : code inconnu → « eine Funktion » ;
     - (4) `mz/modell.js` : `PROFIL_NAME[p]||p` → « ein Profil » ;
     - (6) « Stand » → « angezeigt » si l'heure ne vient pas de kopf.
     - Banc : motifs UUID et code brut, avec contre-épreuve.
   - Verts déjà obtenus :
     - QUELLEN cross 10/10 UTC+Berlin sur f9364ba670 ;
     - MZ noms : 16 profils sur 7ce2b346bf, passage court sur b46ec5a416.
   - À refaire sur le nouveau sha :
     - MZ passage court ;
     - TERRAIN klick-r2 (jamais rendu sur le sha final) ;
     - QUELLEN cross rapide ;
     - SELBST delta.
   - Puis prod + 20 clés, staging puis prod :
     - R2 : concept:v2_lage_kopf_details_1218, lage_gesten_1218, libellen_1218, bedingungen_libell_1218, signale_1218, signal_zustaende_1218, assistent_1218, quellen_zeit_1218, warum_1218 ;
     - hôtes : concept:v2_ecran_lage_1217, ecran_lage_voll_1218, ecran_wochenplan_1217, ecran_dossier_1217, ecran_mz_1217, ecran_terrain_1217, concept:v2_zwilling_echt_1218, fix:v2_leitung_kennung_1219 ;
     - plus : fix:v2_bestaetigt_ungelesen_1219, concept:v2_audit_terrain_1218, concept:v2_terrain_l1_1218.
     - 6 lignes absentes de la carte, à insérer.
     - R2b serveur : concept:v2_befund_l2_1218, concept:v2_ereignisse_r10_1218.
   - Après la prod : vérification `reprise/v2-nachprod-r2-1219` @a5c07f5e75 :
     `node scripts/nachprod-r2/nachprod-r2.mjs --prod <PROD-SHA>`
6. **P vitesse Planspiel**
   - `reprise/p-planspiel-ouverture-2-1219` 0a9b80f319 (clé perf:planspiel_ouverture_1219 AUS) ne gagne que ~1 s (7 → 6 s).
   - Mesure combinée demandée : vorladen + ouverture + blatt-layout. Si < 3 s → hotfix `reprise/hotfix-planspiel-schnell-1219`.
7. **PLANSPIEL DRAUSSEN** : option A pour les 4 textes du sol (rue libre, < 25 % de traversée), clé AUS `fix:planspiel_boden_1219`.
8. **ROUGES netz.signal** : 13 lignes « kein Verlauf gelesen ». REFUS de tout Verlauf inventé, même marqué demo.

## 3. POSE N (B, essai `reprise/pose-1218-n-essai`)

- Tête connue f6a860c6f8 (B donnera la nouvelle dans ARRET-1219).
- Plan sur le bus : `POSE-N-PLAN.md`.
  - 25 migrations 540200…670000, toutes avec leur inverse, 0 lohn.
  - Dernière migration appliquée en prod : 20261218540100.
- Arbitrage COORD de 09:21Z, sur la revue SELBST :
  - **RETIRÉES de l'allumage** (hôte interdit R3/Steuerung) :
    - concept:v2_ecran_choix_1219, v2_inverse_1219, v2_inverse_reel_1219, v2_audit_reste_1219, v2_ressourcen_1219, v2_fristen_echt_1219, v2_ziel_haus_1219, v2_abwaegung_rang_1219, v2_vergleich_1219 ;
    - v2_bestaetigung_verantwortlich_1219 ;
    - v2_pilot_1218, pilot_1219, pilot_p3_1219, pilot_profil_1219.
  - fix:v2_wochen_montag_1218 : selon son hôte, à vérifier par B.
  - planspiel:baustellen_1218 → an, après la forme PLANSPIEL-3 (642a3deca1).
  - **Jamais à "an"** : dokumente:blob (reste « nachzug »), kv.spiegel_fehler_alarm (reste « ein »), fix:ma_suche_ersatz_1218 (AUS).
- À poser par B :
  - les **58 PRÊT du compte 2 manquants** (`compte2/SUIVI-1219.md`, bus 29b37e3499) ;
  - prod e975655dc8 ;
  - RECETTE d90b6e3b87 ;
  - RACCORD barrel 3eac8bc50c (+ juges/richter) ;
  - C 1219c 293e8a4d7b ;
  - DOSSIER fiches 4d76c70d22 ;
  - SELBST 9c87a97b49 et 2fd0c8db7e ;
  - MZ i157d de9830d913 et 93fc57a3b6 ;
  - PLANSPIEL-3 cles-essai-2 642a3deca1 ;
  - QUELLEN outils b7a99579a4.
- 5 PRÊT compte 2 en conflit (rebase demandé) : constats-repli-d, wochen-ordnung-c, r25-r44-echt-b, repli-22-b, vsk-a.
- Rouges-garde NON bloquants (bouchon vite de C), à garder pour l'audit final : liste dans SCRIPTS-SANS-PAIE.md §5 (14 bancs) + zugang-c1-planspiel-chromium.
- Bancs de paie à ne jamais lancer : lauf4/gs0-d2-l-homme-nomme…, lauf4/anc-decision-c-ankerquelle-testid.

## 4. RÈGLES (inchangées, toutes en vigueur)

### Paie
- Ne jamais ouvrir, lire, afficher ni asserter un fichier de paie : lohn*, lohnsaetze*, src/lib/lohn*, src/modules/lohn/**, AbwesenheitenView.jsx, woche.js, vertretungQuelle.js, lohnPruefung.js, maLohnSicht.js.
- PAIE_NAME est désormais insensible à la casse.
- La paie exécutée en passant (un banc charge l'app) est tolérée.
- Bouchon vite actif par défaut. L'opt-in, autorisé par le propriétaire dans la session de C, est NON committé : C le met sur `reprise/c-paie-optin-1219`, non testé.
- Les migrations lohn sont exclues par leur nom.

### Ce que l'écran ne montre jamais
- Aucun montant de paie.
- Aucun motif d'absence : seulement « Abwesend ».
- Aucune ville pour un Mitarbeiter, sauf le lieu de SA Schicht.
- Aucun id technique visible.

### Données réelles
- **Rien d'inventé en prod**. Incident démo « Baustelle A/B, Kopie · alle Daten erfunden ».
- Aucun écran concept:v2_* AN sans concept:v2_echte_daten_1217 AN et sans vérification sur données réelles.

### Clés
- Restent OFF : écrans R3, Projekte (le Chef les allume lui-même), modi, szenarien, steuerung (Pilot compris), krise, vergleich, stadt, events_factures, fristen_fragil.
- Chaque nouvelle clé est livrée AUS : sa valeur AUS est identique à l'octet, avec sa fiche docs/schalter, son index et son manifeste régénérés par les scripts gardés de C.
- Le CSS partagé passe sous clé.

### Git
- Jamais `git add -A` ni stash, jamais --no-verify, force-push ni PR.
- Commit avec `git -c user.name=REPRISE -c user.email=reprise@bus commit`.
- Fichiers épinglés : aucune ligne ajoutée dans App.jsx, AssistentFrage, ZwillingModulBand, MeinZwilling, LeitstandPremium, planZwilling, NetzCockpit, KraftstoffLeitstand, PlanspielTor. src/styles.js est figé à l'octet.

### Interface
- Pas de `<select>`.
- Pas de px, sauf 1px.
- « Std. » et non « h ».
- « nicht gelesen » au lieu de 0.
- Tailles de police en var(--fs-*).

### Noms
- Les 15 profils BUERO voient les vrais noms.
- Le MA se voit « Du », a sa Liste, et n'a pas de Planspiel.

### Interdits fixes
- Ne pas toucher aux comptes Ali Busmaa et Mohamed Zakhnini.
- Outils Offenbach : jamais sans l'ordre du Chef.

## 5. POINTS POUR L'AUDIT FINAL
- Cause de la « Basis 0 Std. » (kettePremium/wahrheit.js, vertrag.js : leur lecture est refusée par le mode auto, ils importent woche.js).
- TERRAIN O1 : écritures à l'affichage (planung.js abgleichBeimLesen, watchers).
- Rouges-garde du bouchon.
- leser-anker-poser ⑬ : artefact périmé, RACCORD le régénère.
- DOSSIER : Fahrzeugakte, Neu in Team, Plan-Wirkung pas encore vérifiés.
- RECETTE : non-régression de la prod 9d0a695fed en cours (verdict prévu vers 10:15Z).

## 6. FENÊTRES DU COMPTE 1 (arrêtées)

Voir `ARRET-1219.md` pour la branche et le sha de chaque fenêtre.

| Fenêtre | Session |
|---|---|
| B | session_016ocQJZoDkm3LW5tC9Qteu2 |
| TERRAIN | session_016ocQJYgVBEMd5JFNBmfmKA |
| MZ | session_016ocQJbMfBHSM8ds3y5gbYd |
| V2 | session_016ocQJcMCAdqwkvxNXAmM1S |
| C | session_016ocQJXmhffccMSMvcKJwi6 |
| P | session_016ocQJbcY8Busuxhj93vzqZ |
| SELBST | session_016ocQJZ6TZzFfqxxtqqzf8L |
| RACCORD | session_016ocQJZAfZzfrqrDHY3B5dx |
| RECETTE | session_016ocQJarDNJwT9T71E5Qs6N |
| ROUGES | session_016ocQJaZeiNVPxK57X79wLu |
| PLANSPIEL | session_016ocQJZkqe4dYh21s4VM5P4 |
| PLANSPIEL-2 | session_016ocQJa73pPp462nNNygtgC |
| PLANSPIEL-3 | session_016ocQJbaP8yxEkY9PAUcrkR |
| QUELLEN | session_016ocQJZpLUtAhTz6tTAx4My |
| DOSSIER | session_016ocQJXjq4H2ibdd8ZmGBiw |

## 7. COMPLÉMENTS REÇUS PENDANT L'ARRÊT (09:33–09:36Z)

- **V2 : NE PAS poser b46ec5a416.** Deux bancs étaient rouges : lage-null-1219 et ecrans-echt-1218. V2 les a ré-épinglés dans les tests, sans changer le code, en fusionnant 9d0a695fed. Le nouveau sha n'est pas encore annoncé. Les corrections de la revue SELBST (§2.5) ne sont PAS encore faites.
- **PLANSPIEL tor2 :**
  - reprise/hotfix-planspiel-tor2-1219 = **4f30bcb1cd** (prod 9d0a695fed fusionnée).
  - Verts sur caf3622a3f : node 51/51 UTC+Berlin, navigateur UTC 3/3, sécurité UTC 9/9, build factice.
  - Restent : navigateur Berlin, sécurité Berlin, app réelle.
  - Clé DRAUSSEN retenue : `fix:planspiel_boden_1219`.
- **PLANSPIEL-3 hotfix :**
  - reprise/hotfix-planspiel-quartiere-null-1219 @ **415b8120f9**, WIP, base 9d0a695fed. Contenu :
    - Quartiere « nicht gelesen » ;
    - doublon Fahrgemeinschaft ;
    - bouton × 44×44 à 1280 ;
    - écriteaux qui évitent les textes ;
    - BEDINGUNG non reproduit.
  - Série de preuves inachevée.
- **Anträge (PLANSPIEL-2) :** l'intérieur Anträge n'a aucun lieu peint dans la ville (zuordnung). Le clic n'y mène pas. À donner à PLANSPIEL-3 (zuordnung.py), avec un banc « chaque domaine a une porte au clic ».
- **B :**
  - PLANSPIEL-3 cles-essai-2 9a442e6c0d est posé. L'essai est sur f6a860c6f8.
  - Deux bancs lisent la paie sans filtre et ne sont PAS lancés : pupitre-1217.test.jsx l.44 (readFileSync de toutes les migrations) → PLANSPIEL-3 ; perf-0511/diagnose-register-projektion-lecteurs srcQuellen() → C.
- **RACCORD :**
  - SUIVI mis à jour sur le bus (f7209c1bb6).
  - 6 conflits réels du compte 2 à rebaser : wochen-ordnung-c, besoins-i164c, zwilling-echt-zugang, a61-bancs, corrige-delta-n (67 fichiers), langsam-geteilt.
  - juges→richter : WIP 33fa27ea16.
  - Liste des 27 bancs sans filtre envoyée à C.
- **TERRAIN :** aus-octet PRÊT, reprise/terrain-aus-octet-ref-1219 @5c34fb8c90. Décision à prendre sur ② (liste plus stricte : 19 → 6 écarts). Ma recommandation : l'accepter, car une liste plus stricte est un durcissement.
- **C :** 1219c 293e8a4d7b PRÊT ; opt-in du propriétaire sur reprise/c-paie-optin-1219 @e71a3b2b14, WIP non testé.
- **RECETTE, PRIORITÉ pour le compte 2** : la non-régression de la prod 9d0a695fed a été interrompue à 15/321, sans verdict. 4 bancs sur les fichiers déployés ce matin sont ROUGES et pas encore classés : fix-planspiel-laufend-null-1219, fix-planspiel-null-1218, kein-falsches-gruen-erloes-1219, baustellen-1218. À rejouer sur 5ad3b1a410 et sans la carte prod forcée : ce peut être un effet du montage ou une vraie régression. Les résultats partiels sont dans RECETTE-POSE-N (bus 637d7138a7). La boot-bank n'a pas été lancée.
- **TERRAIN** : klick-r2 est poussé sur reprise/terrain-klick-r2-1219 @1821246d4b, mais n'a pas été lancé sur le sha final de V2. Le barrel maEcht.js n'est pas fait. modi-echt-1219 est rouge sur l'essai.
- **B, essai pose n — tête 8fcecb0ac3** : y sont posés le barrel RACCORD 3eac8bc50c, les fiches DOSSIER 4d76c70d22, SELBST 9c87a97b49 et 2fd0c8db7e, MZ i157d de9830d913. TROIS CONFLITS DE FOND, merges abandonnés :
  ① RECETTE d90b6e3b87 contre le filtre de RACCORD 3a017686e3, dans sicht-1218.test.js : RECETTE doit rebaser en ne gardant qu'une seule version. MZ 93fc57a3b6 attend derrière.
  ② **prod e975655dc8 dans l'essai** : 22 fichiers en conflit, dont tout le Planspiel. Le hotfix de la prod se heurte à VISUEL/A62 de PLANSPIEL-3 cles-essai-2. Il faut une branche de fusion prod→essai, faite par PLANSPIEL-3 pour le Planspiel et par SELBST pour V2Ueberwachung.jsx. C'est le premier préalable de la pose n.
  ③ C 1219c contre PAIE_NAME de RECETTE, dans lot6-konvergenz-1218.test.js : C doit rebaser sur 8fcecb0ac3.
  planspiel-1215-sicherheit dépasse 28 min sur l'essai : PLANSPIEL-3 doit le mesurer.
- **B, essai pose n, NOUVELLE TÊTE 3bacf4b2ad** :
  - **44 PRÊT du compte 2 posés** (37 sans conflit, 7 avec conflit c2-cles-2bis/fichenIndex résolu par union, 85 clés).
  - Les 20 garde-fous qui perdent des lignes deviennent tous plus stricts (/lohn/i). Aucun filtre affaibli.
  - 5 NON posés (conflit de fond, rebase sur 3bacf4b2ad à demander) :
    - vsk-r45-r58-1219 6659768ea0 (v2/pilot/plan.js) ;
    - heute-zuerst-reste-1219 b3873747aa ;
    - prevision-glossaire-1219b bbafdb85fb ;
    - rouges-droits-1219 92b939dfd7 (prognoseEcht.js) ;
    - wache-transitif-1219 5be759e566.
  - À trancher : 4d09c673c0 (constats-repli-1219-c) est entré comme ancêtre de -d 875a9075fe. Ma recommandation : l'accepter, car -d le contient et le remplace.
  - Les 57 bancs touchés n'ont PAS de résultat, B étant arrêté.
- **ROUGES reprise/rouges-demo-netzverlauf-1219 @baaa381171 : REFUSÉ par COORD (09:02Z), ne PAS poser ni allumer.** Ce lot donne un Verlauf INVENTÉ, marqué « Demo-Daten — erfunden », quand demoAktiv est vrai. Cela viole l'ordre du Chef « rien d'inventé ». Ce qui était demandé à la place : « kein Verlauf gelesen · Probe nicht möglich », sans aucune donnée inventée, sous fix:planspiel_netzverlauf_ehrlich_1219.
- **P, démarrage à froid** (prod caa573cb95, CPU ×4, Fast 3G, chefin) :
  - Mesures :
    - formulaire de connexion à 3,76 s ;
    - menu à 4,5–4,7 s ;
    - calme à environ 24 s (345 requêtes) ;
    - **Mein Zwilling ouvert dès le menu : 9,4–9,6 s** (211 ms une fois l'app au calme).
  - Cause n°1 : la vague de démarrage. Les lectures du jumeau font la queue derrière elle (160 requêtes en vol). C'est le levier pour l'ordre « Zwilling ultra rapide ».
  - Propositions, toutes sous clé AUS :
    - a. `perf:zwilling_vorrang_1219` : les lectures de l'écran du jumeau ouvert passent devant la vague de fond (file à 2 niveaux dans src/data). Cible : < 2 s. **Lot prioritaire à attribuer.**
    - b. `perf:planspiel_saeubern_spaet_1219` : ficheSaeubern et geschichten ne tournent plus au démarrage (environ 0,45 s de CPU en moins).
    - c. Profiler dates.js et useAppStil (environ 0,7 s).
  - À confirmer en prod : la prod sert en HTTP/2, alors que le banc tourne en HTTP/1.1.

## 8. ÉTAT FINAL DE COORD COMPTE 1 (09:45Z)

- COORD est arrêté. Ses worktrees sont propres, rien n'est en attente de commit. Ses rappels de synchro sont supprimés. Il n'a plus de déploiement en cours.
- Les outils de COORD sont copiés dans `docs/plan-1217/outils/coord/` :
  - `qfull.mjs <ref> "<sql>"` : le jeton est lu depuis l'env SUPABASE_ACCESS_TOKEN, jamais affiché ;
  - `smoke.sql` et `smoke3.sql` : 4 `"ok":true` chacun, 8 en tout attendus.
- Fenêtres arrêtées, avec leur ligne dans ARRET-1219.md : C, SELBST, RECETTE, MZ, PLANSPIEL-2, RACCORD, TERRAIN, COORD.
- Fenêtres qui ont reçu l'ordre d'arrêt exigé (09:40Z) mais n'avaient pas encore écrit leur ligne : B (essai 3bacf4b2ad), V2, P, ROUGES, PLANSPIEL (tor2 4f30bcb1cd), PLANSPIEL-3 (415b8120f9), QUELLEN, DOSSIER. Leur dernier état connu est décrit au §7.
- **DOSSIER (reprise/dossier-fv-banc-1219 @b87c752ed4)** :
  - **Neu in Team est un faux vert en PROD.** useNeuInTeamDaten (ma-design/neuInTeamDaten.js) ne teste jamais isError. Quand la lecture échoue, l'écran affiche « Noch keine Nachrichten. », que la clé soit AUS ou AN. À corriger sous kein_falsches_gruen (AN) : faire remonter nichtGelesen jusqu'à NeuInTeamKarte.
  - Fahrzeugakte : vert, avec réserve.
  - Plan-Wirkung : non conclu.
- **Pas encore confirmés arrêtés** : B, V2, PLANSPIEL. QUELLEN est arrêté : sa chasse Planspiel en prod est à relancer, voir ETAT-QUELLEN-1219.md. Les relais détaillés sont dans etat/P.md et etat/PLANSPIEL-3.md.
- **V2 : nouvelle tête reprise/v2-r2-fix-1219 @699a76064b**, qui remplace b46ec5a416. Elle contient la prod 9d0a695fed et 3 tests ré-épinglés : 113 fichiers verts en UTC+Berlin, build factice OK. **ATTENTION : elle ne contient PAS encore les corrections de la revue SELBST (§2.5, points 1, 2, 3, 4 et 6). Elle reste BLOQUÉE pour la prod** tant que ces corrections ne sont pas faites et repassées par MZ, TERRAIN klick-r2, QUELLEN et le delta SELBST. Pour le déploiement, il faudra aussi fusionner la prod e975655dc8.

## COORD2 a repris la COORDINATION · 19.12 09:46Z UTC (ordre du Chef)
Les 14 fenêtres du compte 1 sont relancées dans le compte 2, chacune reprend sa ligne d'ARRET-1219.md (sessions ci-dessous). Commits REPRISE. COORD2 seul déploie (feu vert du Chef). Prod = e975655dc8.

- B session_013TyqLH7kuaG1z7V58MARws
- TERRAIN session_013TyqLGa5QTa9dKTFHP1VeA
- MZ session_013TyqLEvf784AoBEN3UQr5Y
- V2 session_013TyqLJTEwrXvmbADVJekEa
- C session_013TyqLJLaMcNsLJxyUwpa3m
- P session_013TyqLGEqX8CgKS2mKsXvtp
- SELBST session_013TyqLGRHpKNtA4P1hYetUk
- RACCORD session_013TyqLEVRZGBwYEUH47nWNE
- RECETTE session_013TyqLEAjfD92SWE1HfrseY
- ROUGES session_013TyqLHjeuB7UtvGKKt6WEB
- PLANSPIEL session_013TyqLGT8SZdrv3Hu5mvgBU
- PLANSPIEL-2 session_013TyqLHMYrzqho8j32fNNwH
- PLANSPIEL-3 session_013TyqLFNHib6mSLqR46D89H
- QUELLEN session_013TyqLHdESp7eWA63L1LkZr
- DOSSIER session_013TyqLFSxzsRBn9FTYmmWd3
