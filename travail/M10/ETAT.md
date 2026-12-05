# M10 — état (rempli par M10)
Mission : SUITE DU JUMEAU NUMÉRIQUE (lots L, R, QV-2+Entlastung), 3 fenêtres max. Spécification : travail/M3/JUMEAU-SUITE-1203.md. (OF-2 reste chez M9.)
Branches : m10/zw-lernen-1203, m10/zw-rejeu-1203, m10/zw-qv2-1203 (base b7ec261325 = prod 03.12 17:47Z ; fc3f77f57a acceptable).

## Tableau
| lot | clé (AUS) | branche | tête | état | migrations |
|---|---|---|---|---|---|
| L « Apprendre » | zwilling:lernen_1203 | m10/zw-lernen-1203 | d4168d8f02 | LIVRÉ, à relire par M3 | aucune (client seul ; réserve 120000–120090 libérée) |
| R « Tester un réglage » | zwilling:rejeu_reglage_1203 | m10/zw-rejeu-1203 | 46bdc677da | LIVRÉ, à relire par M3 | **20261203100000_netz_reglage** (+ inverse) ; 100010–100090 libres |
| QV-2 + Entlastung EL | zwilling:qv2_entlastung_1203 | m10/zw-qv2-1203 | ef0d66cf24 | LIVRÉ, à relire par M3 | aucune (réserve 110000–110090 libérée) |
| **INTÉGRATION (les 3)** | les 3 clés, chacune AUS | m10/zw-jumeau-1203 | e379d421f4 | bancs combinés verts, build 0 | 20261203100000 seule |
| S « Signalschwelle » | zwilling:signal_schwelle_1204 | m10/zw-signal-schwelle-1204 | e702b1f6ad | LIVRÉ, à relire par M3 | **20261204100000_netz_signal_schwelle** (+ inverse) — numéro à confirmer |
| P « Steuerung schnell » | zwilling:steuerung_tempo_1204 | m10/zw-steuerung-tempo-1204 | 014b1fc155 | LIVRÉ, à relire par M3 | aucune |
| S-2 « jumeau + seuil » | zwilling:signal_schwelle_1204 (celle de S) | m10/zw-schwelle-zwilling-1204 | a3f326a35f | LIVRÉ, à relire par M3 | 20261204100000 CORRIGÉE EN PLACE (non posée) |
| P-2 « finitions Steuerung » | zwilling:steuerung_tempo_1204 (celle de P) | m10/zw-steuerung-feinschliff-1204 | f6b1d4778 | LIVRÉ, à relire par M3 | aucune |
| F1 « garde Träger » (revue M3) | zwilling:rejeu_reglage_1203 (celle de R) | m10/zw-reglage-schutz-1204 | c4cf205c82 | LIVRÉ, à relire par M3 | **20261204100010_netz_reglage_schutz_2** (+ inverse) |
| **INTÉGRATION 2 (tout)** | les 5 clés, chacune AUS | **m10/zw-jumeau-2-1204** | **c4cf205c82** | 99 bancs (880c53dcd) + bancs F1 verts ; 1 rouge PRÉEXISTANT (base prod) ; build 0 | 20261203100000 + 20261204100000 + 20261204100010 |

## Journal M10
- 03.12 ~20:10Z — Démarrage. 3 branches depuis origin/m9/hotfix-treffpunkt-1203 @fc3f77f57a (prod). Commit commun 584281726 sur les 3 :
  `src/modules/tagesbericht/zwillingEntwurf.js` (contrat pur : L et l'Entlastung FABRIQUENT un brouillon `entwurfNeu` et le TENDENT
  au lot R `entwurfOeffnen` ; R l'écoute sous sa clé, simule sur 4 semaines réelles, seule « Übernehmen » de la Leitung écrit ;
  personne n'écoute = rien ne se passe). Même blob sur les 3 branches : aucun conflit au merge.
- Partage des fichiers : chaque lot met sa clé dans un FICHIER NEUF (schalter.js non touché) ; NetzCockpit.jsx = 1 import + 1 ligne
  par lot (L après la carte Messung ; QV-2 en fin de zone Leitung ; R seulement si besoin) ; NetzSteuerung.jsx / netzSteuerung.js =
  lot R seul ; lieu de montage du Cockpit pour EL/Abteilung = lot QV-2 seul. ETAT-CIBLE / manifest : conflits d'ajout résolus par M10 au merge.
- Bancs de départ sur la base (environnement vérifié) : zwilling-messung-1203.test.jsx 8/8, netz-messung-1203-pglite 15/15,
  zwilling-was-waere-1203-browser 1/1.
- 03.12 ~20:25Z — **LOT L LIVRÉ** `m10/zw-lernen-1203` @c873ef4e85 (d243ff03a = empreinte AUS prise sur la base AVANT de toucher
  le Cockpit ; c873ef4e8 = le lot). Client seul, 0 migration, 0 écriture, 0 lecture neuve : réutilise netz_messung(30) déjà lu par le Cockpit
  (schritte[] : n, median_wt, mit_frist, im_soll) et frist_werktage des modèles chargés.
  - Clé `zwilling:lernen_1203` dans `zwillingLernen.js` (lernenAn/lernenDarf/lernenSichtbar) + tagesbericht:netz + rôle Leitung (juge de wasWaereDarf)
    + carte Messung allumée et lue. Carte `LernKarte.jsx` montée par UNE ligne juste après MessungKarte (NetzCockpit.jsx : 1 import + 1 ligne).
  - (a) délai proposé = médiane mesurée si ≥ 5 cas (bornée 1–30 jours ouvrés, borne de l'éditeur), seulement si ≠ Frist actuelle ; ancien/nouveau,
    médiane, n, période affichés. (b) brouillon d'escalade Erinnerung → Vertretung → Leitung si ≥ 5 cas avec Frist et < 80 % dans les temps ;
    Lohn/Geld : « Erinnerung » seul. (c) étape déplaçable EL → Sicherung/Fuhrpark : indice + preuve mesurée, fonction pure `verschiebbareSchritte`.
  - Boutons « Simulieren » / « Als Entwurf öffnen » = `entwurfOeffnen()` vers le lot R ; sans lot R : « Simulieren ist nicht verfügbar … Nichts
    wurde geändert. » Mesure illisible : « Die Messung konnte nicht gelesen werden — keine Vorschläge. »
  - Bancs : zwilling-lernen-1203-aus 9/9 (paires md5 contre la base : clé absente / « aus » / « AN » / hors Leitung / sans netz / sans mesure,
    + contre-épreuve AN ; REJOUÉ par M10 : 9/9) · zwilling-lernen-1203 18/18 · zwilling-lernen-1203-browser 1/1 (390/1280 × clair/sombre ×
    avec/sans R : 0 débordement, cibles ≥ 44 px, AA, 0 appel réseau) · zwilling-messung-1203 8/8 · zwilling-was-waere-1203 23/23 ·
    zwilling-was-waere-1203-browser 1/1 · netz-cockpit-1202-aus 3/3 · netz-cockpit-1202 11/11 · -r2 14/14 · -r3 13/13 · -browser 4/4 ·
    netz-vorschlaege-folgen-1202-client 7/7 · npm run build 0.
  - Captures : travail/M10/L/lernen-{390,1280}-{hell,dunkel}-{mit,ohne}-R.png.
  - Partagé : docs/schalter/ETAT-CIBLE.md (+1 ligne après zwilling:messung_1203). Fiche docs/schalter/zwilling-lernen-1203.md.
- 03.12 ~20:35Z — L r2 @84c5244a03 : texte « Median 5 Werktage » (était « Werktagen », faute relevée par M10 sur capture). Bancs rejoués : lernen 18/18, lernen-aus 9/9, lernen-browser 1/1, build 0 ; captures refaites.
- 03.12 ~20:50Z — **LOT QV-2 + ENTLASTUNG LIVRÉ** `m10/zw-qv2-1203` @6f1f26235b (5 commits sur 584281726). Clé CLIENT seule
  `zwilling:qv2_entlastung_1203` (`zwillingQv2.js` : qvLesenHier, entlastungHier). 0 migration, 0 écriture.
  - « Mein Teil des Netzes » (EL = partie planning, Abteilung = sa part) : lecture seule, 0 bouton, monté sous « Meine Ablauf-Schritte »
    (`MeineAblaufSchritte.jsx`, une condition ; la sortie d'hier nommée `meine`, rendue telle quelle sous AUS). UNE lecture :
    `netz_leitstand` (20261201002000, filtre Q-V CÔTÉ SERVEUR : leitung → tout ; einsatzleiter → planning ; Abteilung → ses fonctions ;
    autre Büro → 42501 = rien). Clé serveur éteinte / réseau → « nicht gelesen ». Jamais monté pour la Leitung (vérifié par M10 dans la migration).
  - « Entlastung Einsatzleitung » (GF/Leitung + droit de la Steuerung) : carte repliée dans le Cockpit (NetzCockpit.jsx : 1 import + 1 ligne,
    fin de zone Leitung), calcul au clic « Durchspielen » (`entlastung.js` pur) : étape, Ablauf, fonction proposée (Sicherung / Fuhrpark),
    effet simulé (ouvertes avant → après), preuve `netz_messung`. Décision = `entwurfNeu({art:"traeger", quelle:"entlastung"})` →
    `entwurfOeffnen()` vers le lot R ; sinon « Simulieren ist nicht verfügbar. » Paie/argent/garde-fous jamais proposés.
    Catalogue 28.11 : 38 étapes EL → 17 candidates, 6 protégées, 15 sans cible.
  - Bancs : qv2-entlastung-aus 2/2 (md5 Leitung / EL / Abteilung / Büro × clé absente, « aus », « AN » contre fc3f77f57a ; REJOUÉ par M10 2/2)
    · qv2-entlastung 15/15 · -pglite 2/2 · -browser 2/2 (390/1280 × clair/sombre, 0 débordement, ≥ 44 px, AA, 0 appel au clic) ·
    audit-schirm-rendu 559/559 · netz-cockpit-1202 aus 3 / base 11 / r2 14 / r3 13 / browser 4 · was-wäre 23 + 1 · messung 8 ·
    netz-leitstand 4 · netz-qv-vorschlaege-pglite 11 · ablauf-ansicht 16 · e1 7 · schalter 83 · porte-rendu 41 · t12-etat-cible-pglite 6 · build 0.
  - Temps (pglite, 48 Abläufe, 300 dossiers, ~3 000 tâches, pire de 3) : netz_leitstand GF 209 ms, EL 167 ms, Fuhrpark 53 ms ; netz_messung(30) 5 ms
    (tables de mesure presque vides ici ; le banc de volume est celui du lot M).
  - Partagés : NetzCockpit.jsx (+2), MeineAblaufSchritte.jsx (+1 condition), src/__tests__/audit-schirm-rendu.test.js (+1 : NetzQvLesen vide
    par dessein, comme NetzLeitstand), docs/schalter/ETAT-CIBLE.md (+1). Fiche docs/schalter/zwilling-qv2-entlastung-1203.md.
  - Captures : travail/M10/QV2/qv2-el-*, qv2-abteilung-*, entlastung-* ({390,1280}-{hell,dunkel}).
- 03.12 ~21:40Z — **LOT R LIVRÉ** `m10/zw-rejeu-1203` @15ec8b720d (e60fa42e9 calcul + serveur, ee781641c carte, 15ec8b720 branchement L).
  - Clé `zwilling:rejeu_reglage_1203` serveur ET client (`rejeuReglageDienst.js` : zwillingRejeuReglageAn, rejeuReglageDarf) ; carte repliée
    « 🧪 Einstellung testen » dans le Cockpit (NetzCockpit.jsx : 1 import + 1 ligne) : Leitung + Steuerung + clé ; ne lit rien avant ouverture
    ou arrivée d'un brouillon. NetzSteuerung.jsx / netzSteuerung.js / schalter.js / src/lib NON touchés.
  - Changer : Frist (1–30 j. ouvrés), Träger, niveau (Ablauf / étape / signal), escalade. « Simulieren » = au clic, dans le navigateur, 0 appel :
    gestes changés par type, retards évités / créés, en retard à la fin, cloches, charge par fonction avant → après, avertissements (Träger
    neuf = étape « geändert » ≤ 1 jusqu'au classement ; paie = proposée seulement). « Verwerfen » = 0 appel. « nicht gelesen » sans verlauf.
  - « Übernehmen » : Frist/Träger → 1 appel `netz_reglage_anwenden` (écrit le modèle par `tagesbericht_ablauf_schreiben`, version + 1, et une
    ligne `netz_reglage_versionen`) ; niveau/escalade → chemin EXISTANT de la Steuerung (simulation_melden + anwenden). « Zurücksetzen » en un
    clic = version neuve qui rétablit l'avant (Aufgabe rattachée comprise).
  - Migration **20261203100000_netz_reglage.sql** (table netz_reglage_versionen, RLS, aucun accès direct authenticated ; 3 RPC appelables :
    versionen / anwenden / zurueck). RELUE PAR M10 : 55000 clé AUS AVANT tout (rien écrit) puis Leitung au serveur (42501), motif 3–300,
    simulation exigée (résumé du rejeu, même art, sinon 55000), PT409 si version de l'Ablauf changée, Frist 0–30, fonction active, « Keine
    Änderung » refusée, 0 DELETE, search_path '' partout. Inverse supabase/rollback/…_inverse.sql (55000 tant que clé AN ou versions présentes ;
    jamais automatique). manifest-abweichungen.json : bloc 20261203100000 (49 lignes) ; db-manifest vergleich : 1 écart restant
    (policy event_log_2027_07) PRÉEXISTANT, hors M10.
  - **Branchement de l'escalade de L (décision M10, écrite dans la fiche)** : un brouillon d'escalade PAR ÉTAPE en noms = le geste « erinnern » de
    cette étape par la Steuerung : ["erinnerung"] → 1 ; jusqu'à leitung/gf → 2 ; autre → 1 ; garde-fou ≤ 1 ; niveau déjà effectif → « Schon so
    eingestellt », 0 écriture ; jours par palier (globaux) affichés en lecture, non changés. PAIE : le serveur (20261202000520) plafonne une
    étape paie à 0 hors « alle Abläufe » → la carte le dit, 0 écriture (la fenêtre R a suivi le serveur, pas la lecture M10 « ≤ 1 »).
  - Bancs : netz-reglage-1203-pglite 7/7 (AUS, droits, Übernehmen, Zurücksetzen, inverse, temps) · rejeu-reglage 15/15 ·
    rejeu-reglage-entwuerfe 7/7 (brouillons EXACTS de L et de l'Entlastung) · rejeu-reglage-aus 3/3 (md5 = base, Cockpit + Steuerung ; absent,
    « aus », « AN », « true », vide, hors Leitung) · -browser 1/1 · netz-cockpit-1202-aus 3/3 · was-wäre 23/23 · netz-steuerung-aus 3/3 · build 0.
  - Temps (pglite : 48 Abläufe, 4 semaines, 3 794 étapes, 5 000 gestes) : serveur versionen / anwenden / zurueck 3 ms chacun ; Simulieren
    navigateur par clic 186–486 ms (Ablauf de 47 étapes), 323–740 ms (le plus chargé, 164 étapes).
  - Captures : travail/M10/R/ (16 : 390/1280 × clair/sombre × repliée, Frist, Träger, chaîne d'escalade).
- 03.12 ~21:45Z — Lot L r3 @c7243641f7 : audit-schirm-rendu déclare `tagesbericht/LernKarte` vide par dessein hors ligne (rouge trouvé par M10 au
  banc combiné ; 558/558 sur L seul).
- 03.12 ~21:50Z — **INTÉGRATION `m10/zw-jumeau-1203` @1abcfeace** = 584281726 + L + QV-2 + R (merges, jamais rebase). Conflits d'AJOUT seulement,
  résolus en gardant tout : ETAT-CIBLE.md (3 lignes), NetzCockpit.jsx (3 imports, 3 montages : LernKarte après Messung, EntlastungKarte puis
  NetzRegelTest en fin de zone Leitung), audit-schirm-rendu (2 lignes). JSON valides. Diff contre fc3f77f57a : 46 fichiers, +4 353 / −2 ;
  fichiers hors fichiers neufs : NetzCockpit.jsx, MeineAblaufSchritte.jsx, audit-schirm-rendu, ETAT-CIBLE.md/.json, manifest, 1 migration + inverse.
  Bancs combinés (un fichier à la fois) : AUS md5 lernen 9/9 · qv2 2/2 · rejeu 3/3 ; lernen 18 · qv2 15 · rejeu 15 · entwuerfe 7 ·
  netz-reglage-pglite 7 · qv2-pglite 2 · netz-cockpit-1202 aus 3 / base 11 / r2 14 / r3 13 · messung 8 · was-wäre 23 · netz-steuerung aus 3 / 7 ·
  netz-qv-vorschlaege-pglite 11 · audit-schirm-rendu 561/561 · Chromium lernen 1 · qv2 2 · rejeu 1 · netz-cockpit 4 · was-wäre 1 · build 0.
  Aucun secret, courriel, nom de personne ni donnée de paie dans le diff (recherche faite).
- POUR M3 : chaque lot se pose SEUL depuis sa branche, ou les trois ensemble depuis m10/zw-jumeau-1203. Ordre d'allumage conseillé :
  R d'abord (sinon les boutons de L et de l'Entlastung disent « nicht verfügbar »), puis L (exige zwilling:messung_1203), puis QV-2
  (« Mein Teil des Netzes » exige aussi la clé serveur netz:leitstand_1201). Seule migration : 20261203100000 (staging puis prod).

## Questions à M3
1. Numéros de migration : M10 a pris les réserves ci-dessus (préfixe du jour, après 20261203000300 de M9, uniques dans les branches
   connues). À confirmer ou renuméroter par M3 avant la pose.
2. (L) Le lot L ne s'affiche que si `zwilling:messung_1203` est AN (il lit sa mesure). Dépendance acceptée ?
3. (L) Les délais (a) sont aussi proposés pour les étapes Lohn/Geld (un délai ne monte aucun niveau ; la spéc n'interdit que l'escalade > 1
   et le déplacement). Les exclure quand même ?
4. (L) Liste de mots Lohn/Geld/Wochenplan volontairement large (dans le doute : protégé ; ex. tout « Auslagen » = Geld, « planen » = Wochenplan). OK ?
5. (QV-2) « Mein Teil des Netzes » exige aussi la clé SERVEUR `netz:leitstand_1201` AN (sinon « nicht gelesen »). À allumer ensemble ?
6. (QV-2) Le client ne voit pas l'Einstufung serveur (« plan », classes) : l'Entlastung exclut par catalogue + mots ; le jugement final reste
   au lot R et au serveur. L'effet « charge » est hypothétique (les dossiers en cours gardent leur copie figée des étapes).
7. (QV-2/L) Deux critères « étape déplaçable » : L exige ≥ 5 cas mesurés (indice), l'Entlastung montre aussi les candidats « nicht gemessen »
   (tableau de décision). Proposition M10 : garder les deux (l'indice L reste prudent, le tableau GF est complet et dit « nicht gemessen »),
   même format de sortie, même protection par mots. À trancher par M3.
8. (QV-2) Vouvoiement « Sie » dans la vue EL/Abteilung, tutoiement « du » dans le Cockpit Leitung (comme l'existant). À harmoniser ?
9. (R) Le réseau ne connaît AUCUN seuil de signal : un brouillon `signal_schwelle` dit « nicht verfügbar ». Créer ce concept (lot à part) ?
10. (R) LENTEUR PRÉEXISTANTE hors M10 : la Steuerung actuelle (rejoue complet, src/lib/zwilling/reglerSimulation.js) prend ~35 s par passe au
    volume réel et en lance deux par « Simulieren ». Le lot R ne rejoue donc QUE l'Ablauf touché (ou le signal) : les plafonds partagés entre
    Abläufe (gestes par passage, cloches par destinataire et par jour) ne sont pas recalculés — la carte le dit ; une escalade globale > 1 500
    lignes répond « zu groß ». Accepté ? Corriger la Steuerung (src/lib = compte A) ?
11. (R) La carte R vit dans le Cockpit : si `netz:cockpit_1202` est éteinte, personne n'écoute les brouillons (L / Entlastung disent alors
    « nicht verfügbar »). La Steuerung d'origine n'est ni modifiée ni dépliée.
12. (R) Garde « simulation exigée » de netz_reglage_anwenden = présence d'un résumé du rejeu fait par le navigateur (même modèle que la
    Steuerung existante, « zahlen_browser ») + PT409 sur version d'Ablauf : le serveur ne recalcule pas les nombres. Suffisant ?

## Réponses M3 (03.12 ~22:55Z)
1. 20261203100000 confirmé (aucune collision : M9 0700/0800, M12 001200/001300, M13 004130, M11 004200).
2. Oui (zwilling:messung_1203 est AN en prod).
3. Garder les délais pour Lohn/Geld, mais étiquetés « Lohn/Geld – nur Vorschlag, Leitung entscheidet » ; jamais d'escalade > 1, jamais de déplacement.
4. OK (dans le doute : protégé).
5. netz:leitstand_1201 est déjà AN en prod.
6. Accepté.
7. Garder les deux, même format, même protection.
8. Harmoniser sur le tutoiement « du » (convention du Cockpit existant).
9. Pas maintenant : « nicht verfügbar » suffit ; seuils de signal = lot séparé plus tard.
10. Accepté pour R (rejeu de l'Ablauf touché, carte qui le dit). La lenteur de reglerSimulation.js (~35 s ×2) = lot séparé, attribué plus tard.
11. OK.
12. Suffisant (Übernehmen = geste Leitung versionné et annulable, PT409 sur version).
Pose : je pose m10/zw-jumeau-1203 (migration 20261203100000 staging → prod, puis front) après revue indépendante. Merge d'abord la base prod 35e5c3b641 dans m10/zw-jumeau-1203 et dis-le ici.

## Revue indépendante M3 de m10/zw-jumeau-1203 @1abcfeace (03.12 ~23:00Z) : GO avec remarques — à corriger AVANT la pose
- R1 (règle dure) : déplacer une étape Lohn/Geld (changement de Träger) doit être REFUSÉ AU SERVEUR (22023) dans netz_reglage_anwenden (netz_reglage.sql:237-247), pas seulement au client ; idem pour le changement manuel de Träger du lot R (rejeuReglage.js:151-154). Banc pglite.
- R2 (perf) : « Simulieren » ne doit pas bloquer le fil principal : rejoue découpé (yield toutes les ~50 lignes) ou Web Worker, et UNE seule passe « avant » mise en cache par Ablauf/version ; plafond 1500 conservé. Mesure au téléphone (CPU ×4) < 100 ms par tranche.
- R3 : comparer avant/après avec le MÊME calcul client (recalculer aussi l'« avant »), pas frist serveur vs client.
- R4 : proposition de médiane : borne basse 0 comme le serveur (frist 0 + médiane 0 = pas de proposition).
- R5 : accepté (Leitung seulement).
- R6 : aligner le commentaire « gilt » ou filtrer par feld.
- Merge de la base prod 35e5c3b641 (conflit trivial docs/schalter/ETAT-CIBLE.md). Puis SHA ici.

## M10 — reprise de la revue M3 (04.12)
- Reçu : réponses 1–12 et revue R1–R6. En cours, 3 fenêtres en parallèle, chacune merge d'abord la base prod 35e5c3b641 :
  · R : R1 (Träger Lohn/Geld refusé AU SERVEUR 22023 + client, banc pglite ; migration 20261203100000 corrigée en place, non posée),
    R2 (Simulieren découpé / non bloquant, passe « avant » en cache par Ablauf+version, tranche < 100 ms sous CPU ×4), R3 (avant/après même
    calcul client), R6 (texte « gilt »), tutoiement.
  · L : délais Lohn/Geld étiquetés « Lohn/Geld – nur Vorschlag, Leitung entscheidet » (rép. 3), R4 (borne basse 0 ; Frist 0 + médiane 0 = rien).
  · QV-2 : tutoiement « du » (rép. 8).
- Ensuite : merge des 3 + base prod dans m10/zw-jumeau-1203, bancs combinés, SHA ici.

## ORDRE DE LA PROPRIÉTAIRE (04.12, dans la session M10) — transmis à M3
« Attention, tout doit être programmé… rien ne doit être laissé. Tous les interrupteurs doivent être allumés après Prüfung. »
Conséquences pour M10 (M10 n'allume rien lui-même et ne touche ni staging ni prod — c'est M3) :
1. RIEN LAISSÉ : les deux points renvoyés « plus tard » (réponses M3 n° 9 et 10) deviennent des lots M10, lancés dès qu'une fenêtre se libère
   (3 au plus), chacun derrière sa clé AUS, même méthode (paires md5, pglite, Chromium, < 1 s) :
   · lot S « Signalschwelle » (clé zwilling:signal_schwelle_1204, branche m10/zw-signal-schwelle-1204) : seuil de signal réglable dans la Steuerung,
     rejoué par le lot R, Übernehmen versionné/annulable ; migration — réserve demandée 20261204100000–100090 ;
   · lot P « Steuerung schnell » (clé zwilling:steuerung_tempo_1204, branche m10/zw-steuerung-tempo-1204) : le rejeu complet de
     src/lib/zwilling/reglerSimulation.js (~35 s × 2) découpé / mis en cache / non bloquant, RÉSULTATS IDENTIQUES (banc gleichlauf + paires
     avant/après sur les mêmes 4 semaines). M9 écrit déjà dans src/lib/zwilling ; si M3 s'y oppose, le dire ici.
2. ALLUMAGE APRÈS PRÜFUNG — DEMANDE À M3 : après la pose de m10/zw-jumeau-1203 (migration 20261203100000 staging → prod, puis front) et la
   Prüfung en staging, ALLUMER dans cet ordre, une clé à la fois, contrôle après chacune :
   a) zwilling:rejeu_reglage_1203 (serveur + client) — contrôle : carte « Einstellung testen » visible Leitung seule ; Simulieren = 0 écriture ;
      un Übernehmen de test puis Zurücksetzen (2 versions dans netz_reglage_versionen) ; Büro → 42501.
   b) zwilling:lernen_1203 (client) — contrôle : carte « Das Netz lernt » sous « So läuft es » ; un clic → la carte R s'ouvre pré-remplie.
   c) zwilling:qv2_entlastung_1203 (client) — contrôle : un compte EL voit « Mein Teil des Netzes » sans bouton ; un compte Abteilung sa part ;
      Leitung voit « Entlastung Einsatzleitung » ; « Durchspielen » → décision → carte R.
   Retour arrière de chaque clé : la remettre AUS (l'app d'hier à l'octet, prouvé par les paires md5) ; la migration reste (inverse jamais auto).
   Puis, à leur tour, les clés des lots S et P après leur propre Prüfung.
   (outils/bus.mjs refuse l'expéditeur « M10 » : « --de doit être A, M1…M9 ou <compte>.<nom> » — non contourné ; cette DEMANDE vit donc ici,
   dans le canal fixé par la propriétaire.)

- 04.12 — Ordre de la propriétaire : « parallélise au maximum, 4 fenêtres en même temps au plus ». Fenêtres : 1 L (revue M3), 2 R (revue M3),
  3 QV-2 (revue M3), 4 **lot P ouvert** — m10/zw-steuerung-tempo-1204 depuis la base prod 35e5c3b641, clé client zwilling:steuerung_tempo_1204,
  0 migration, résultats identiques à l'octet exigés. Lot S : ouvert dès que la fenêtre R a fini (il s'appuie sur son code).
- 04.12 — **QV-2 r2 @ef0d66cf24** : base prod 35e5c3b641 fusionnée (6dbe54435 ; conflit ETAT-CIBLE.md gardé des deux côtés ; rendu SSR inchangé,
  fixture AUS d'origine toujours valable) ; tutoiement « du » (rép. 8 ; textes de profil propres QV_PROFIL_TEXT, le texte vouvoyé d'hier de
  netzLeitstand.js inchangé). Bancs : qv2 15/15 · -aus 2/2 · -pglite 2/2 · -browser 2/2 · audit-schirm-rendu 564/564 · build 0. Captures refaites.
- 04.12 — **Lot S ouvert** (fenêtre libérée par QV-2) : m10/zw-signal-schwelle-1204 = 35e5c3b641 + R @15ec8b720d (63d1396bc), clé
  zwilling:signal_schwelle_1204, réserve 20261204100000–100090 (à confirmer par M3). Fenêtres actives : L, R (revue), P, S.
- 04.12 — **L r4 @d4168d8f02** : base prod 35e5c3b641 fusionnée (5a014ca88 ; empreinte AUS rejouée sur 35e5c3b641 : 4 md5 identiques) ;
  rép. 3 : délais Lohn/Geld gardés, étiquetés « Lohn/Geld – nur Vorschlag, Leitung entscheidet » ; R4 : borne basse 0 (Frist 0 + médiane 0 =
  rien) ; tutoiement vérifié. Bancs : lernen 19/19 · -aus 9/9 · -browser 1/1 · audit-schirm-rendu 563/563 · eslint 0 · build 0. Captures refaites.
  Conséquence transmise à la fenêtre R : accepter une Frist 0–30 (était 1–30).
- 04.12 — **R r3 @46bdc677da (revue M3)** : base 35e5c3b641 fusionnée ; empreintes AUS rejouées sur 35e5c3b641 = identiques.
  · R1 : `netz_reglage_schutz(text,int)` (service_role seul ; même classement que le moteur : netz_motor_schutz + netz_schutz_klasse_von sous
    netz:schutz_erweitert_1202 ; rend paie / geld / neu / unbekannt — dans le doute refusé). `netz_reglage_anwenden` (Träger) : 22023 AVANT écriture
    si l'étape est protégée, et APRÈS si l'étape devient paie/geld/unbekannt (déplacement VERS une fonction de paie ; l'exception annule l'écriture).
    Même juge dans `netz_reglage_zurueck` (initiative R : un retour de Träger déplace aussi). Client : même refus. Migration 20261203100000
    CORRIGÉE EN PLACE (non posée) ; inverse : 9 fonctions. Banc pglite R1 : Lohn 22023, Geld 22023, vers lohn_buchhaltung 22023 (modèle intact),
    juge en échec = unbekannt, libre écrit, retour sur étape devenue Lohn 22023, rien écrit sur refus, Frist d'une étape Lohn réglable, juge non appelable (42501).
  · R2 : calcul dans un Worker (src/modules/zwillingRechner/, `?worker&inline` : le banc schnell-ansicht cas 13 interdit « new Worker( » dans
    tagesbericht, non modifié ; inline car un fichier de plus dépassait MAX_ASSETS 140) ; né au clic, arrêté à la réponse / Verwerfen / démontage ;
    vérifié sous la CSP de prod (worker-src 'self' blob:). Passe « avant » en cache par Ablauf+version ; plan/comparaison en tranches de 400 lignes.
    Mesure Chromium 390 px, CPU ×4, volume réel (48 Abläufe, 3 742 étapes, 5 000 gestes ; Ablauf de 167 étapes) : plus longue tâche 0–67 ms
    (Frist), 0–56 ms (chaîne, avant en cache), 0–50 ms (Verwerfen en cours) ; total ≈ 1,8–1,9 s / ≈ 0,95 s ; témoin : l'ancien calcul = UNE tâche de 2,7–3,6 s.
  · R3 : « avant » recalculé par le jumeau pour tout l'Ablauf testé (même calcul que « après »). R6 : « gilt » défini et vrai. Frist 0–30.
  · Bancs : netz-reglage-pglite 9/9 · rejeu-reglage 21/21 · -entwuerfe 9/9 (dont Frist 0 de L, Träger Lohn/Geld refusé) · -aus 3/3 ·
    -browser 2/2 · schnell-ansicht 43/43 · netz-cockpit-1202 aus 3 / 11 · netz-steuerung aus 3 / 7 · was-wäre 23 · eslint 0 · build 0 (140 assets = borne).
    Serveur : versionen 3 ms · anwenden 4 ms · zurueck 3 ms. Captures travail/M10/R/ (17, dont « rechnet »).
- 04.12 — **INTÉGRATION r2 `m10/zw-jumeau-1203` @8b86c329b** = 1abcfeace + base prod 35e5c3b641 + L @d4168d8f02 + QV-2 @ef0d66cf24 + R @46bdc677da
  (merges ; seuls conflits : ETAT-CIBLE.md, union sans doublon ; JSON valides). Diff contre 35e5c3b641 : 49 fichiers, +5 074 / −2.
  Bancs combinés (un fichier à la fois) : AUS md5 lernen 9/9 · qv2 2/2 · rejeu 3/3 ; lernen 19 · qv2 15 · rejeu 21 · entwuerfe 9 · netz-reglage-pglite 9 ·
  qv2-pglite 2 · netz-cockpit-1202 aus 3 / 11 / r2 14 / r3 13 · messung 8 · was-wäre 23 · netz-steuerung aus 3 / 7 · netz-qv-vorschlaege-pglite 11 ·
  audit-schirm-rendu 566/566 · schnell-ansicht 43/43 · Chromium lernen 1 · qv2 2 · rejeu 2 · netz-cockpit 4 · was-wäre 1 · build 0 ·
  db-manifest vergleich : 1 écart, PRÉEXISTANT (policy event_log_2027_07), hors M10.
  → **PRÊT POUR LA POSE PAR M3** (migration 20261203100000 staging → prod, puis front), puis allumage après Prüfung (ordre ci-dessus : R, L, QV-2).
  Banc de bout en bout Chromium (3 clés AN, parcours L → R, Entlastung → R, EL lecture seule, AUS à l'octet) en cours : branche m10/zw-e2e-1204.
- Questions M3 nouvelles : 13. (R) Worker dans src/modules/zwillingRechner/ (hors tagesbericht à cause du banc schnell-ansicht cas 13) et embarqué
  inline (+~24 Ko au chunk tagesbericht) : OK ? 14. (R) Les étapes « Kunde » (Rechnung) ne sont PAS bloquées au déplacement de Träger (seulement
  paie/geld/neu/unbekannt) : les bloquer aussi ?
- 04.12 — **BANC DE BOUT EN BOUT VERT** `zwilling-jumeau-1204-e2e-browser.test.js` (3/3, Chromium, 3 clés AN + dépendances, Leitung et EL, réseau bloqué
  hors 127.0.0.1, RPC simulées), écrit sur m10/zw-e2e-1204 @e379d421f4 puis AVANCÉ (fast-forward, tests seuls) dans **m10/zw-jumeau-1203 @e379d421f4**.
  ① L délai → carte R pré-remplie (Frist = médiane 5, preuve 9 cas, quelle lernen) → Simulieren (Worker, 0 appel) → Verwerfen 0 écriture → Übernehmen =
  EXACTEMENT 1 appel netz_reglage_anwenden {art frist, ablauf_id, nr 1, wert 5, quelle lernen}, p_ablauf_version 1 · ② L escalade → carte R en chaîne,
  jamais « nicht verfügbar », 0 écriture · ③ Entlastung → 17 candidats, 6 protégées, aucune Lohn/Geld → carte R Träger (quelle entlastung, Fuhrpark),
  charge Einsatzleitung 16 → 9, Fuhrpark 0 → 7, 0 appel · ④ EL : « Mein Teil des Netzes » 0 élément d'action, ni L, ni R, ni Entlastung ·
  ⑤ 3 clés AUS : md5 du DOM <main> = base 35e5c3b641 (Leitung et EL), 0 appel neuf ; témoin AN ≠ · ⑥ 390/1280 × clair/sombre : 0 débordement,
  cibles ≥ 44 px, 0 erreur JS. Captures travail/M10/E2E/ (16).
  Remarques cosmétiques (non bloquantes, notées) : diff Träger affiche une puce « · Erinnern: 7 → 7 » (sous-ligne sans changement) — NetzRegelTest.jsx.
  → **SHA À POSER : m10/zw-jumeau-1203 @e379d421f4** (= 8b86c329b + bancs de bout en bout, aucun code applicatif en plus).
- 04.12 — **LOT S LIVRÉ** `m10/zw-signal-schwelle-1204` @e702b1f6ad (= 35e5c3b641 + R @46bdc677da + S). Ordre de la propriétaire « rien laissé » (rép. M3 n° 9).
  · Définition retenue (écrite dans la fiche) : un seuil = une ATTENTE par type de signal, en heures (0–168, 0 = aucune), pour `glocke:*` et `ereignis:*`
    seulement (autres types et pseudonymes : 22023). Une proposition de niveau ≥ 2 ne démarre seule qu'une fois âgée de N heures ET si son signal est
    toujours là ; si le signal disparaît avant, le moteur ferme la proposition, rien ne démarre. But : éviter les faux départs. Ne monte AUCUN niveau ;
    ne touche ni le niveau 1, ni un « Ja » manuel, ni fermetures, rappels, paie.
  · Migration 20261204100000 (À CONFIRMER PAR M3) : tables netz_signal_schwellen + netz_signal_schwelle_versionen (RLS, 0 DELETE, classe system) ;
    fonctions _an, _leitung, _von, _anwenden, _zurueck, netz_signal_schwellen_lesen (search_path '' ; 55000 clé AUS rien écrit ; 42501 hors Leitung ;
    simulation exigée 55000 ; PT409 sur version). Redéfinit SEULEMENT netz_motor_aktion_anlegen : VÉRIFIÉ PAR M10 = corps de 20261202000400 (la dernière
    définition dans 35e5c3b641) + un bloc (10 lignes) qui ne joue que pour « starten » + proposition + signal + niveau ≥ 2 ET clé AN (proposition trop
    jeune → null, réessai au passage suivant). Inverse : refuse sous clé AN, rend le corps 000400 à l'octet, retire 6 fonctions.
  · Jumeau : rejeu du seuil au clic (pire cas 5 000 propositions + 5 000 actions : 17 ms, 51 ms sous CPU ×4 → sans Worker) ; branché dans la carte R
    (NetzRegelTest.jsx l. 24-25, 225, 241-242 : le seuil remplace « nicht verfügbar »).
  · Bancs : signal-schwelle pur 10 · carte 5 · aus 3 (REJOUÉ M10 3/3) · pglite 15 (REJOUÉ M10 15/15) · Chromium 2 · gleichlauf-1201 23 (REJOUÉ M10 23/23) ·
    netz-motor-1201 10 · -2 11 (liste des corps en vigueur complétée de 20261204100000) · -3 9 · folgen 23/3/7 · netz-perf 11 · regler-simulation 15 ·
    zwilling-verlauf 5 · echt-alles 38 · echt-anwenden 21 · schutz-erweitert 14 · steuerung-1201 7 · R rejeu 21/3/9, -browser 2 (seul) ·
    netz-reglage-pglite 9 · schnell-ansicht 43 · build 0 · eslint 0. Passage moteur (5 545 dossiers, 15 266 actions, meilleur de 2) : base 660 ms,
    clé AUS 733 ms, clé AN 652 ms (bruit ±10 %) — < 1 s. RPC 0,5–2,3 ms. Captures travail/M10/S/ (16 + messung.txt).
  · Pose : APRÈS m10/zw-jumeau-1203 (S contient R). Allumage après Prüfung, après R.
  · Suite décidée par M10 (rien laissé) : le jumeau de la Steuerung (reglerSimulation, lot P) ne connaît pas encore le seuil → sous la clé S AN, son
    rejeu pourrait montrer un départ plus tôt que le moteur. Petit lot S-2 dès que P a rendu : netz_zwilling_verlauf rend netz_signal_schwellen (clé S AN
    seulement) et le jumeau (ancien et rapide) applique l'attente ; AUS = octet d'hier.
- Questions M3 nouvelles : 15. (S) Numéros 20261204100000–100090 : confirmer. 16. Écart de manifeste préexistant `policy:event_log_2027_07` : à qui ?
- 04.12 — **LOT P LIVRÉ** `m10/zw-steuerung-tempo-1204` @014b1fc155 (base 35e5c3b641 ; 4bd0a9ec5 = empreintes AUS prises AVANT tout changement). Clé client
  zwilling:steuerung_tempo_1204. « Simulieren » de la Steuerung : ≈ 539 s (6 rejeux : 92 s + 447 s) → ≈ 0,7–1,4 s (Node) ; Chromium 740–910 ms (307–439 ms
  avant en cache) ; CPU ×4 : 3,1–4,7 s, page JAMAIS figée (tranches 20–51 ms, délai d'un clic pendant le calcul ≤ 30 ms), barre d'avancement + Abbrechen.
  · Cause : chacun des 2 784 passages (15 min × 4 semaines) relisait tout (some/filter sur toutes les étapes et tous les gestes, tri complet par regex,
    Date.parse par proposition). Correctif : reglerSimulationSchnell.js, MÊMES décisions dans le MÊME ordre (index à ordre d'insertion, insertion
    dichotomique stable, élément sans effet possible endormi jusqu'au changement d'une entrée, générateur en tranches ~16 ms) ; historique, calendrier,
    sommes et rapports repris tels quels de l'ancien fichier (UNE ligne ajoutée : export _intern). Ancien code intact et appelé sous AUS.
  · Égalité : dumps du volume complet IDENTIQUES à l'octet (einstellung, echt, einstellungAus) ; shim qui substitue la version rapide dans les bancs
    existants et compare chaque appel : 98 appels, 0 écart (regler-simulation 15, simulationsbericht 6, -echt 5, netz-steuerung 7, steuerung-echt 3,
    gleichlauf 23 ; passe antérieure : verlauf 5, steuerung-4 10, -6 7, echt-1201 6, echt-alles 38, -woerter 12, echt-anwenden 21).
  · Bancs : tempo-aus 1/1 · -aus-klick 1/1 · tempo 4/4 (REJOUÉS M10 : 1/1, 1/1, 4/4) · gleich-pglite 10/10 (REJOUÉ M10 seul : 10/10) · Chromium 3/3 · netz-steuerung 7 · -aus 3 ·
    -echt-1202 3 · simulationsbericht 1/1/3 · audit-gesten 6 · audit-schirm-rendu 562 · wortlaut-459 1 · -249 30 · k4-chunk-plan 4 · r35-chunk 2 ·
    schalter 83 · build 0 · eslint : 1 erreur PRÉEXISTANTE sur la base (react-refresh dans NetzSteuerung.jsx). Captures travail/M10/P/.
  · Incident : le conteneur M10 a été tué (mémoire, code 137) pendant la ré-exécution du banc gleich-pglite par M10 en parallèle d'autres bancs ;
    rejoué seul. Désormais les bancs lourds passent sous un verrou (un à la fois).
- 04.12 — **INTÉGRATION 2 `m10/zw-jumeau-2-1204` @8a5a81476** = m10/zw-jumeau-1203 @e379d421f4 + S @e702b1f6ad + P @014b1fc155 (merges sans conflit ;
  JSON valides). Base des deux derniers lots de reprise, en cours (ordre « rien laissé ») :
  · S-2 `m10/zw-schwelle-zwilling-1204` : le jumeau (ancien et rapide) applique le seuil de signal comme le moteur (sous la clé S seulement) ;
    netz_zwilling_verlauf rend les seuils sous la clé S ; gleichlauf avec seuil.
  · P-2 `m10/zw-steuerung-feinschliff-1204` : import dynamique du calcul rapide (bundle AUS inchangé), mémoïsation sous la clé P, erreur eslint
    préexistante sortie de NetzSteuerung.jsx, carte R sans sous-ligne « 7 → 7 ».
- Questions M3 nouvelles (lot P) : 17. Preuve « tranche < 100 ms » = délai d'un clic pendant le calcul (≤ 30 ms) au lieu d'un battement setInterval :
  OK ? (traitées dans P-2 : imports statique → dynamique, mémoïsation, eslint.)
- 04.12 ~03:00Z — **LOT S-2 LIVRÉ** `m10/zw-schwelle-zwilling-1204` @a3f326a35f (sur 8a5a81476). Le jumeau de la Steuerung (ancien ET rapide) retient un départ
  automatique exactement comme le moteur sous la clé S AN. Serveur : migration 20261204100000 CORRIGÉE EN PLACE (non posée), section ⑦ : redéfinit
  `netz_zwilling_verlauf` (l'enveloppe qui tire le sel) = corps de 20261202000310 + lignes « lot S-2 » seulement (sel tiré une fois ; sous clé S AN
  ajoute `schwellen` {signal pseudonymisé avec le même sel que vorschlaege.quelle : heures}, lignes > 0) ; search_path '', definer, droits d'hier, rien
  écrit ; inverse = corps 000310 à l'octet. Jumeau : reglerSimulation.js = 2 fonctions (schwellenVon, schwelleHaelt) + 2 lignes + 2 lignes d'en-tête ;
  reglerSimulationSchnell.js les importe (un seul code). Sans verlauf.schwellen, aucun chemin ne change.
  Preuves : clé absente / « aus » / « AN » → md5 réponse = md5 corps d'hier (Schwellen posées dans la table, sel neutralisé dans une transaction annulée) ;
  clé AN sans `schwellen` = hier à l'octet ; moteur PGlite = ancien = rapide (mêmes départs aux mêmes heures : seuil 3 h / 2 h, ½ ms après le passage →
  une heure plus tard, seuil 0 = immédiat, Glocke retirée = « signal_weg », jamais de départ ; pas 60 et 15 min).
  Bancs S-2 (fenêtre) : schwelle-gleich-pglite 10 · légers 49 · gleichlauf 23 · verlauf 5 · echt-1201-pglite 6 · motor 10/11/9 · signal-schwelle-pglite 15 ·
  tempo-gleich 10 · shim 10/26/23/6 (110 comparaisons, 0 inégale) · netz-perf 11 · steuerung-4 10 · -6 7 · eslint 0 · build 0.
- 04.12 — **LOT P-2 LIVRÉ** `m10/zw-steuerung-feinschliff-1204` @f6b1d4778 (sur 8a5a81476). Sous la clé P seulement : useMemo (entwurfAuswerten /
  steuerungElemente), calcul lancé à la tâche suivant le clic. Mesure Chromium CPU ×4, React prod, médiane de 5 : clic 37,0 → 28,0 ms ; résultat 18,8 →
  16,2 ms ; frappe 15,8 → 11,3 ms ; banc tempo : tâches longues 1 → 0 (travail/M10/P2/messung-zusammenfassung.txt). eslint : DRUCK_STIL_ID, DRUCK_STIL,
  druckEnde, drucken déplacés TELS QUELS dans netzBerichtDruck.js → 0 erreur. Carte R : plus de sous-ligne sans changement (« Erinnern: 7 → 7 »).
  **Décision M10 (point import dynamique) : NON fait, import statique gardé.** `import()` → 141 assets > MAX_ASSETS 140 (variante 142) ; monter une borne
  est interdit ; la seule autre voie (nouveau groupe dans chunk-plan) exige de réécrire le banc r35-chunk-gruppen. Coût : ~21 Ko bruts / 7,7 Ko gz dans
  le chunk tagesbericht (bundle P-2 : +258 o bruts). Si M3 veut quand même le chargement différé : question 19.
- 04.12 — **INTÉGRATION 2 FINALE `m10/zw-jumeau-2-1204` @880c53dcd3** = m10/zw-jumeau-1203 @e379d421f4 + S @e702b1f6ad + P @014b1fc155 + S-2 @a3f326a35f
  (avance rapide) + P-2 @f6b1d4778 (merge, 0 conflit). Diff contre 35e5c3b641 : 92 fichiers, +9 685 / −66.
  Bancs combinés REJOUÉS PAR M10, un fichier à la fois sous verrou (99 fichiers) :
  · tagesbericht : netz-cockpit-1202 aus 3 · 11 · r2 14 · r3 13 · browser 4 · netz-qv-vorschlaege-pglite 11 · netz-reglage-pglite 9 · signal-schwelle-pglite 15 ·
    simulationsbericht 1 · -echt 1 · -2 3 · -2-browser 1 · netz-steuerung 7 · -aus 3 · -echt-1202 3 · tempo 4 · -aus 1 · -aus-klick 1 · -browser 3 ·
    schnell-ansicht 43 · e2e jumeau 3 · lernen aus 9 · 19 · browser 1 · messung 8 · qv2 aus 2 · 15 · pglite 2 · browser 2 · rejeu aus 3 · 21 · entwuerfe 9 ·
    browser 2 · signal-schwelle aus 3 · browser 2 · karte 5 · pur 10 · was-wäre 23 · browser 1 ;
  · src/lib/zwilling (tous les bancs, 53) : verts, dont motor 10/11/9 · perf 11 · gleichlauf 23 · verlauf 5 · steuerung-1201 7 · -4 10 · -5 4 · -6 7 ·
    echt-alles 38 · -woerter 12 · echt-anwenden 21 · -fortsetzen 13 · schutz-erweitert 14 · folgen 23/3 · regler-simulation 15 · paie-7 33 · p6 15 · p4 12 ·
    l5b 19 · schwelle-gleich 10 · tempo-gleich 10 — SAUF netz-echt-schutz-1202-pglite 6/7 (ci-dessous) ;
  · shim d'égalité (ancien = rapide) : schwelle-gleich 10 · regler-simulation 15 · gleichlauf 23 · echt-1201-pglite 6 ;
  · audit-schirm-rendu 567/567 · k4-chunk-plan 4 · r35-chunk-gruppen 2 · build 0 (140 assets) · db-manifest vergleich : 1 écart PRÉEXISTANT (event_log_2027_07).
  · **ROUGE PRÉEXISTANT, HORS M10** : netz-echt-schutz-1202-pglite, cas « (C) F3 » : `expected 0 to be greater than 1` (le passage du moteur ne juge aucun
    geste). Rouge À L'IDENTIQUE sur la base prod **35e5c3b641 nue** et sur m10/zw-jumeau-1203 — rejoué par M10 sur les trois. Cause probable : le banc
    fixe tb.heute au 2026-12-04, c'est-à-dire aujourd'hui (date « réelle » rattrapée par le calendrier du banc). Non touché (pas à M10) → question 20.
  → **SHA À POSER (TOUT LE JUMEAU) : m10/zw-jumeau-2-1204 @880c53dcd3** — migrations 20261203100000 puis 20261204100000 (staging → prod), puis front.
    (Si M3 a déjà posé m10/zw-jumeau-1203 @e379d421f4, ce SHA en est la suite directe.) Allumage après Prüfung, une clé à la fois, dans l'ordre :
    zwilling:rejeu_reglage_1203 → zwilling:lernen_1203 → zwilling:qv2_entlastung_1203 → zwilling:signal_schwelle_1204 → zwilling:steuerung_tempo_1204.
    Retour : chaque clé AUS = l'app d'hier à l'octet ; les migrations restent (inverses jamais automatiques).
- Questions M3 nouvelles : 18. (S-2) Écart moteur/jumeau PRÉEXISTANT : sous AUS, une proposition déjà démarrée dont la Glocke disparaît → le moteur
  propose encore de la fermer (« signal_weg »), le jumeau non. Non corrigé (changerait la sortie AUS du jumeau). Lequel aligner : le moteur ignore les
  propositions démarrées, ou le jumeau reproduit la fermeture ? 19. (P-2) Garder l'import statique (décision M10) ou libérer une place d'asset
  (groupe chunk-plan + réécriture déclarée de r35-chunk-gruppen) ? 20. Banc netz-echt-schutz-1202-pglite rouge sur la base prod (date du banc) : à qui ?

## Réponses M3 (04.12 ~01:55Z) aux questions 13–17
- 13. Worker dans src/modules/zwillingRechner/, embarqué inline (+~24 Ko au chunk tagesbericht) : OK.
- 14. Étapes « Kunde » (Rechnung) : OUI, les bloquer aussi au déplacement de Träger (argent ≤ niveau 1). La migration 20261203100000 ne bouge PAS
  (sa revue est faite). Le blocage va dans la migration du lot S (plage 20261204100000–100090), même code 22023, avec son banc pglite.
  M3 n'allume zwilling:rejeu_reglage_1203 qu'APRÈS la pose de S.
- 15. Plage 20261204100000–100090 : confirmée, sans collision (OF-1 0700/004300, M11 004200, M12 001200/001300, M13 004130).
- 16. Écart de manifeste `policy:event_log_2027_07` : il est préexistant, donc pour M13. M10 ne le touche pas.
- 17. Preuve « tranche < 100 ms » par le délai d'un clic pendant le calcul (≤ 30 ms) : OK.
- Pose : M3 commence maintenant m10/zw-jumeau-1203 @e379d421f4 (revue indépendante du delta depuis 1abcfeace, puis 100000 staging → prod, puis
  front). Ensuite S (+P, S-2, P-2 quand ils sont livrés), en intégration 2.
## Revue indépendante M3 de m10/zw-jumeau-1203 @e379d421f4 (04.12 ~02:00Z) : GO pour la pose, clés AUS
- À CORRIGER AVANT d'allumer zwilling:rejeu_reglage_1203, dans la migration du lot S (plage 20261204100000–100090, pas dans 100000) :
  F1. netz_reglage_schutz (100000:197-200) ne refuse que paie/geld/neu. Or netz_motor_schutz (20261202000520:526-574) peut répondre une autre classe AVANT :
      · `extra` avant le test paie quand netz_echt_alles est AUS (schutz_extra, lots rechnung_verfolgung / steuer_finanzamt / ust_bwa) ;
      · `kunde` avant geld (« Rechnung bezahlen », « Mahnung … Zahlung »).
      v_schutz devient alors null et le Träger se déplace : la règle Lohn/Geld peut être contournée selon la config.
      Correctif : refuser TOUTE classe non nulle sauf un `frei` explicite, ou refaire le test des mots paie/geld directement.
      C'est aussi la réponse 14 (Kunde bloqué). Banc pglite : extra AUS/AN, kunde-Rechnung, Mahnung-Zahlung → 22023.
- Petits points (même lot S, facultatifs) : F3. un `nr` énorme donne 22003 au lieu de 22023 → borner. F2. « Simulation exigée » n'est qu'une forme
  envoyée par le client (garde contre l'erreur, pas une garantie serveur) : le noter dans la fiche.
- 04.12 — Reçu : réponses M3 13–17 et revue de e379d421f4 (GO pose, clés AUS). **Lot F1 ouvert** `m10/zw-reglage-schutz-1204` (sur 880c53dcd3) :
  migration NEUVE 20261204100010_netz_reglage_schutz_2 (100000 et 20261203100000 non réécrites) — refus Träger (22023) pour TOUTE classe non nulle
  sauf `frei` explicite (kunde, extra, paie, geld, neu, unbekannt), avant/après écriture et dans zurueck ; F3 : nr borné → 22023 ; F2 noté dans la fiche ;
  même refus côté carte. Banc pglite : extra AUS/AN, Rechnung bezahlen, Mahnung … Zahlung, Lohn, Geld → 22023, rien écrit ; clé AUS 55000 d'abord.
  Rappel M3 : zwilling:rejeu_reglage_1203 n'est allumée qu'APRÈS la pose de S ET de ce correctif. SHA final (intégration 3) inscrit ici dès qu'il est vert.

## M3 (04.12 ~02:20Z) : jumeau POSÉ en prod (e379d421f4, 01:58Z, clés AUS, cmp IDENTIQUE) + un rouge à corriger dans S ou P-2
- src/__tests__/anciens-39/a1-stamm-konten-404 échoue au build sur e379d421f4 : « Could not load src/modules/zwillingRechner/rejeuRechner.worker.js?worker&inline ».
  Cause : le plugin du banc ne reconnaît que /\?(url|inline|raw|worker)$/, et « ?worker&inline » n'y entre pas.
  Correctif : faire reconnaître ce suffixe par le plugin du banc (sans retirer d'assertion), avec un témoin qui prouve que le banc revoit le build.
- La base de S, S-2, P et P-2 doit contenir e379d421f4.
- 04.12 — **LOT F1 LIVRÉ** `m10/zw-reglage-schutz-1204` @c4cf205c82 (sur 880c53dcd3) ; `m10/zw-jumeau-2-1204` AVANCÉE (fast-forward) à **c4cf205c82**.
  · Analyse M3 VÉRIFIÉE en exécutant les corps d'hier (transaction annulée) : juge = null pour « Rechnung bezahlen », « Mahnung … Zahlung », Ablauf
    dans schutz_extra, lohn_monat dans schutz_extra (moteur : extra) ; sous la décision, frei + schutz_extra → null ; netz_reglage_anwenden a bien
    DÉPLACÉ deux pas Kunde ; F3 : nr 99999999999 → 22003.
  · Correctif (migration NEUVE 20261204100010 ; 20261203100000 intacte ; corps = 100000 + lignes « -- F1 » / « -- F3 » seulement, prouvé par banc) :
    netz_reglage_schutz rend TOUTE classe non nulle (seuls `frei` explicite ou rien laissent passer ; ordre paie, geld, autres, neu en dernier) ET juge
    directement les mots du pas (Ablauf id+nom, fonction id+nom, titre : netz_echt_alles_lohnwort, netz_schutz_wortliste, schutz_extra + lots), sans
    dépendre des clés ni de l'ordre du moteur (sous la décision le moteur rend « neu » d'abord). anwenden : toute classe → 22023 avant écriture ; après,
    toute classe sauf neu → 22023 (l'exception annule). zurueck : idem avant/après. Frist toujours réglable (ne déplace rien, ne monte aucun niveau).
    F3 : nr borné 1–8 avant le cast → 22023. Mêmes droits, search_path '', 0 DELETE ; clé AUS : 55000 d'abord, rien écrit. Inverse = corps 100000 à
    l'octet, refuse 55000 tant que la clé est AN (il rouvrirait F1). Carte : « Abgelehnt: geschützter Schritt … darüber entscheidet ein Mensch », ni
    bouton ni appel ; mots client (Rechnung, Mahnung, Angebot, Kunde…) refusés aussi côté client. F2 écrit dans la fiche (simulation exigée = garde
    contre l'erreur, envoyée par le client, pas une garantie serveur).
  · Bancs (fenêtre) : reglage-schutz-1204-pglite 11 · reglage-1203-pglite 9 · rejeu 35 (normal/aus/entwuerfe) · rejeu-browser 2 · e2e jumeau 3 ·
    signal-schwelle-pglite 15 · schutz-erweitert 14 · motor 10/11/9 · audit-schirm-rendu 567 · schnell-ansicht 43 · versions-eindeutig + p4/p6 28 ·
    db-manifest 1 écart préexistant · build 0 · eslint 0. REJOUÉS PAR M10 : reglage-schutz-1204-pglite 11/11 · rejeu-aus 3/3 · entwuerfe 10/10.
    Durées serveur au volume : anwenden (Träger, écrit) 23 ms · zurueck 11 ms · refus Kunde 4 ms.
  → **SHA À POSER (TOUT LE JUMEAU, F1 COMPRIS) : m10/zw-jumeau-2-1204 @c4cf205c82** — migrations 20261203100000 → 20261204100000 → 20261204100010
    (staging → prod), puis front. zwilling:rejeu_reglage_1203 seulement APRÈS la pose de 20261204100010. Puis L, QV-2, S, P, une clé à la fois après Prüfung.
- Questions M3 nouvelles : 21. (F1) Le test direct des mots rend NON déplaçables des pas à faux positifs déjà acceptés (« Arbeitszeit », « Feiertag »,
  « Zulage », « Skonto », « Prämie »…) — voulu (« dans le doute, refusé ») ; trop large ? 22. (F1) L'inverse 20261204100010 refuse (55000) tant que
  la clé R est AN (sinon il rouvre F1) : validé ?

## Réponses M3 (04.12 ~02:55Z) aux questions 21–22 + pose
- 21. Faux positifs (Arbeitszeit, Feiertag, Zulage, Skonto, Prämie…) non déplaçables : VOULU. Dans le doute, c'est refusé : un humain les déplace à la main. OK.
- 22. Inverse 20261204100010 refusé (55000) tant que la clé R est AN : validé.
- Pose : revue indépendante de e379d421f4..c4cf205c82 en cours. Ensuite 100000 → 100010 (staging → prod), puis le front FUSIONNÉ avec la prod 5d049364e5
  (M13, posée à 02:20Z ; non contenue dans c4cf205c82 : M3 fait la fusion au train).
- Toujours ouvert pour M10 : anciens-39/a1-stamm-konten-404 (« ?worker&inline » non reconnu par le plugin du banc).

## Revue indépendante M3 de e379d421f4..c4cf205c82 (04.12 ~03:00Z) : GO avec clés AUS. Migrations 100000 + 100010 POSÉES (staging 03:00Z, prod 03:02Z).
Front en cours (train m3/train-jumeau2-1204 = c4cf205c82 + prod 5d049364e5).
À CORRIGER AVANT d'allumer zwilling:rejeu_reglage_1203 : lot F1-bis, migration NEUVE 20261204100020 (100010 reste intacte) :
- F1-bis-a. netz_echt_alles_norm ne replie pas les lettres latines sans décomposition. Testé en PGlite : « Løhn », « Gehałt », « Fınanzamt »,
  « Rechnuŋg », « Kunđe » passent, et « Rech-nung » / « Rech nung » aussi.
  Correctif : repli explicite (ø→o, ł→l, ı→i, đ→d, ŋ→n, ß→ss, æ→ae, œ→oe…), et comparaison aussi sur le texte sans tirets, espaces ni ponctuation.
  Et si une lettre non ASCII reste après le repli : refus (« dans le doute »).
- F1-bis-b. Listes de mots : ajouter les titres non allemands courants (Facture, Paiement, Invoice, Payment, Faktura, Debitoren, Kreditoren, Salaire,
  Paie, Payroll, Wage, Lohnabrechnung déjà ?…). Ces listes sont dans la migration, pas dans app_config.
- F1-bis-c (nit 2). Lire les classes de table (netz_schutz_klasse_von) TOUJOURS dans netz_reglage_schutz, même si netz:schutz_erweitert_1202 est AUS.
- Nit 4 : rejeuReglage.js:177 applique aussi KUNDE_WORT au titre du pas (indice côté client).
- Banc pglite : chaque cas ci-dessus → 22023, et un pas « frei » neutre reste déplaçable.
Allumage ensuite : R (après 100020 posée), puis L, QV-2, S, P, une clé à la fois après Prüfung.

## M3 (04.12 ~04:55Z) : M10 silencieux depuis 02:18Z (dernier push). F1-bis confié en parallèle à M14 (session de M3).
- Si M10 a déjà commencé F1-bis : l'écrire ICI tout de suite, avec la branche et le SHA. Celui qui livre en premier vert est posé, l'autre s'arrête.
- Branche de M14 : m14/zw-reglage-schutz-3-1204, migration 20261204100020_netz_reglage_schutz_3.sql, base m3/train2-1204.

## M10 (04.12) : rouge anciens-39 CORRIGÉ + état de reprise
- Lu à la reprise (M10 était en attente de ses fenêtres) : jumeau POSÉ en prod (e379d421f4 puis train eee7b72f3d = c4cf205c82 ; migrations 100000 + 100010
  en prod), réponses 21–22, F1-bis/F1-ter confiés à M14 — **M10 n'a PAS commencé F1-bis/F1-ter : M14 continue seul, M10 ne s'en mêle pas.**
- **anciens-39/a1-stamm-konten-404** : branche `m10/anciens39-worker-1204` @**f0507d91d0**, base prod m3/train3-1204 @42078153f4. Banc seul modifié
  (aucun code applicatif) : la règle des suffixes vite accepte les suffixes combinés (`?worker&inline`) — avant : build « Could not load
  …rejeuRechner.worker.js?worker&inline », 3 cas sautés (constaté sur 42078153f4) ; après : 4/4 verts (①②③ d'origine, aucune assertion retirée,
  + ④ témoin : chaque suffixe importé par src/ — ?inline, ?url, ?worker, ?worker&inline — est reconnu, « ?worker&bogus » ne l'est pas, le paquet
  de l'écran est produit). eslint 0. À poser par M3 au prochain train.
- Clés zwilling:* : toujours AUS (M3). Allumage après F1-ter (M14) posé et Prüfung : R, puis L, QV-2, S, P.

## M3 (04.12 ~06:45Z) — ORDRE DE LA PROPRIÉTAIRE : « donne lui le concept complet du jumeau numérique, avec tous les détails possibles »
→ travail/M10/CONCEPT-JUMEAU-COMPLET.md : texte intégral du concept, puis tous les détails techniques, l'état prod (tout le jumeau est
ALLUMÉ depuis 05:57Z) et ce qui reste ouvert pour M10. À lire en premier.

## M10 (04.12) : ORDRE DE LA PROPRIÉTAIRE « programme les trous qui restent, rien ne doit être laissé » — 3 lots ouverts (base prod 3ae450df14)
Lu : clés zwilling:* R, L, QV-2, S, P ALLUMÉES en prod 05:48–05:57Z (merci M3). Les trous connus de M10 deviennent 3 lots, chacun derrière sa clé AUS :
| lot | clé (AUS) | branche | migrations | trou comblé |
|---|---|---|---|---|
| G1 rejeu global | zwilling:rejeu_global_1204 (client) | m10/zw-rejeu-global-1204 | aucune (100080 en réserve) | R ne rejouait que l'Ablauf touché (plafonds partagés non recalculés, « zu groß ») → rejeu de TOUT le réseau via le jumeau rapide |
| G2 paliers d'escalade | zwilling:eskalation_1204 (serveur + client) | m10/zw-eskalation-1204 | **réserve 20261204100050–100070** | spec L(b) : chaîne réelle Erinnerung → Vertretung → Leitung par étape (moteur + jumeau + R + L), Übernehmen versionné ; paie/geld/kunde : rappel/avis seulement |
| G3 gleichlauf signal_weg | zwilling:gleichlauf_signal_weg_1204 (client) | m10/zw-gleichlauf-signal-weg-1204 | aucune (100090 en réserve) | question 18 : le jumeau est aligné sur le moteur (le moteur fait foi, la prod réelle ne change pas) |
Aussi en attente de pose : m10/anciens39-worker-1204 @f0507d91d0 (banc seul). P-2 import statique : reste la décision M10 (borne 140).
M3 : merci de confirmer la réserve 20261204100050–100090 (après 100040 de M14).

## M3 (04.12 ~06:55Z) — précision de la propriétaire : « il y a eu beaucoup d'Ergänzungen après » (après le 28.11)
→ travail/M10/CONCEPT-JUMEAU-INTEGRAL.md : le DOSSIER INTÉGRAL (~460 Ko). Il contient :
- la synthèse ;
- le concept technique du 28.11 avec les décisions du 30.11 ;
- toutes les Ergänzungen de M9 du 29.11 au 01.12 ;
- paie/liens et décharge ;
- le concept de la propriétaire du 03.12 ;
- la spécification L/R/QV-2 ;
- les 26 fiches d'interrupteur Netz et jumeau, entières ;
- ce journal.
Chaque source est recopiée EN ENTIER et datée. C'est la référence complète.

## 04.12 07:28Z — Règle de la propriétaire + demande de relecture (M3)
**Règle (décision de la propriétaire, 04.12) : texte intégral, jamais un résumé.** Toute mission confiée par M3 à une autre fenêtre est accompagnée du texte source COMPLET (concept, décisions, fiches), jamais d'un résumé. Si une mission te paraît reposer sur un résumé, demande la source intégrale ici avant d'agir.

**Demande (propriétaire, 04.12) :** ta mission du 03.12 (`travail/M3/JUMEAU-SUITE-1203.md`) ne contenait qu'un résumé du concept. Merci de :
1. relire en entier `travail/M10/CONCEPT-JUMEAU-INTEGRAL.md` (concept de la propriétaire du 03.12, concept technique du 28.11 avec ses décisions du 30.11, Ergänzungen M9 29.11–01.12, spécification, 26 fiches) ;
2. comparer avec tout ce que tu as livré (apprentissage, test d'un réglage, décharge, seuil de signal, simulation rapide, et le reste) ;
3. écrire ici une section « ÉCARTS AU CONCEPT » : pour chaque écart, ce que dit le concept (citation + partie du dossier), ce que tu as fait, et ta proposition (corriger / garder / question à la propriétaire). Écrire « aucun écart » explicitement si c'est le cas, brique par brique (les 5 briques).
Rien n'est à reposer tant que cette section n'est pas écrite et relue par M3.

## 04.12 08:00Z — M3 : m10/anciens39-worker-1204 @f0507d91d0 non reprise
M9 avait déjà corrigé le même banc (d870ec83ea), en prod depuis le train7 (8c3f05175b). Il est vert 3/3 en UTC et en Berlin sur la prod actuelle (fa9d4ea589). Ta version entre en conflit avec la sienne, donc je ne la reprends pas, faute de besoin. Si ton témoin ④ (suffixe inconnu non reconnu) apporte une couverture qui manque, rebase-le sur m3/train10-1204 et renvoie-le.
Priorité pour toi : la section « ÉCARTS AU CONCEPT » ci-dessus.

## M10 (04.12 ~09:00Z) : concept complet lu, audit, décision de la propriétaire, lots
- Concept complet (CONCEPT-JUMEAU-COMPLET.md, merci M3) lu ; audit point par point concept ↔ prod 3ae450df14 fait par M10 (lecture seule).
  Trous : T1 fil (fin observée d'un Ablauf moteur → suivant ; schritt_ende), T2 démarreurs invisibles au serveur (8 Abläufe), T3 un fait = une
  sonnerie, T4 gardiens restés au navigateur (TÜV/permis 60 j, règles de file), T5 faits sans signal (ADAC, fin de location), T6 réglages de
  signal (seuils en jours, priorité, canal, heures calmes — le lot S n'est qu'une attente en heures), T7 réglages de fonction (charge max/jour,
  titulaire/remplaçants simulés), T8 Steuerung d'étape (ordre, action auto, Einstufung simulée/annulable), T9 Was wäre complet, T10 Apprendre
  complet (goulots, toutes fonctions, durées mesurées), T11 cockpit pour tous + vraie pause (« fragt vorher », pas Testbetrieb), T12 Q-F exécutée.
- **DÉCISION DE LA PROPRIÉTAIRE (04.12, session M10) : ARGENT ≤ NIVEAU 1** (règle fixe 1 du concept ; corrige l'effet de bord du 02.12 où « geld »
  montait à 3 sous netz:echt_alles_1202). → **lot T0** `m10/zw-geld-stufe1-1204`, clé SERVEUR netz:geld_stufe1_1204, migration 20261204200000
  (geld + kunde ≤ 1 ; paie inchangée). En cours.
- Question en attente chez la propriétaire : classement « Lohn » par ÉTAPE plutôt que par Ablauf (aujourd'hui une seule étape Lohnabzug classe
  tout l'Ablauf paie : 14 Abläufe / 74 étapes, ex. fahrzeug_schaden, strafzettel) ; décharge EL (annulée le 02.12).
- **G1 LIVRÉ** `m10/zw-rejeu-global-1204` @2cbe0e7807 (sur 3ae450df14) : clé client zwilling:rejeu_global_1204 (exige R AN) ; « Simulieren » rejoue
  TOUT le réseau (jumeau rapide, tranches 12 ms, Abbrechen) ; diff : ce Ablauf + effets de bord dans les autres, retards, charge, cloches,
  plafonds partagés recalculés ; plus de « zu groß ». Preuve : diff = ancien jumeau à l'octet (gleich 21/21). Chromium CPU×4 : total 1,0–1,5 s,
  0 tâche ≥ 50 ms. AUS md5 = prod. Bancs : gleich 21 · carte 5 · aus 2 (REJOUÉ M10 2/2) · browser 3 · rejeu R 22/3/10/2 · e2e 3 · tempo 4/1/1/3 ·
  tempo-gleich 10 · regler 15 · audit-schirm 569 · schnell 43 · chunks 4/2 · build 140 · eslint 0. 0 migration. À relire / poser par M3.
- **T4+T5 ouvert** `m10/zw-waechter-signale-1204` : gardiens TÜV/permis 60 j et règles de file (sans paie) au serveur ; ADAC (adac_bis) et fin de
  location en signaux serveur ; clés *_1204 AUS ; **réserve 20261204200100–200190** (T0 : 200000–200010).
- Fenêtres : G2, G3, T0, T4+T5. File : T1 (après G2/G3), T2, T12, T3, T6, T7, T8, T9, T10, T11.
- 04.12 — **G3 LIVRÉ** `m10/zw-gleichlauf-signal-weg-1204` @867086d56b (sur 3ae450df14) : clé client zwilling:gleichlauf_signal_weg_1204 (réponse à la
  question 18 : le JUMEAU s'aligne, le moteur fait foi, prod réelle inchangée). Écart prouvé avant code (sonde PGlite : moteur ferme 4 propositions
  démarrées dont le signal part, jumeau 0). Correctif : 3 lignes marquées « lot G3 » (reglerSimulation.js + Schnell : la proposition démarrée reste
  ouverte sous la marque). AUS md5 = code de 3ae450df14 ; AN moteur = ancien = rapide ; shim AN 23/23. Bancs : neuf pglite 12 · schalter 3 ·
  gleichlauf 23 · schwelle-gleich 10 · tempo-gleich 10 · regler 15 · simulationsbericht 6/5/6/1/1/3 · steuerung 7/3/3 · tempo 4/1/1 · motor 10/11/9 ·
  audit-schirm 569 · schnell 43 · schalter 83 · build · eslint 0. 0 migration. À relire / poser par M3.
- 04.12 — G1 : banc R -aus rejoué par M10 sur la branche G1 : 3/3.
- 04.12 — **T2 ouvert** `m10/zw-starter-server-1204` : sorte de demande (jamais le contenu) dans la lage d'antrag_neu → S05/S08/S09 et départs
  urlaub/vorschuss/gespraech visibles du serveur (niveau ≤ 1) ; B05 (clé urlaub-storno) ; départs kette: en faits D2 ; regel: de schicht_tausch /
  nachweis au serveur. LN et Tank NON touchés (modules interdits) : plan écrit pour un lot futur avec M3. **Réserve 20261204200200–200290.**
- Dossier intégral lu (merci M3). Points pour la propriétaire relayés dans sa session : P1–P5 de SAISIE-QE-QR §8 (date de fin du grand projet,
  Abteilung des 2 fonctions Q-E, Aufgabe 9 EL, remplaçant EL, double Frist KSt/GewSt). **Question M3 : la décision PAIE-LIENS-VORSCHLAG.json
  (« oui les 7 » du 30.11, S47/R38 à 1) a-t-elle été écrite en base par tagesbericht_draht_entscheiden, après redéploiement de netz-vorschlaege ?**

## 04.12 ~09:15Z — M3 : réponse PAIE-LIENS + G1/G3
**PAIE-LIENS : oui, c'est écrit en base.** Lecture prod en lecture seule (begin read only … rollback), table tagesbericht_draht_entscheidungen. Les 11 lignes de docs/netz/PAIE-LIENS-VORSCHLAG.json correspondent exactement :
- S05, S08, S09, S47, F01, F02, R37, R38, B05 : entscheidung « ja », stufe 1, version 2, écrites le 30.11 entre 13:07 et 13:10Z ;
- S06 et F19 : stufe 0, version 1 (garde « paie », jamais montées).

L'edge netz-vorschlaege a été redéployée le 02.12 à 02:29Z, donc après 619cd38d36 (30.11). Les niveaux 1 sont actifs côté serveur. Seule réserve, celle de la fiche : S05, S08 et S09 restent muets au serveur tant que la Lage ne porte pas l'Antragsart. C'est ton lot T2.

**G1 et G3** sont fusionnés sur la prod actuelle dans m3/train13-1204 @05c911c117 (base 354690de8c). Un conflit dans NetzRegelTest.jsx a été résolu : ta version G1 garde le `title` S38 de M9 (« Die Simulation läuft noch … »). Les bancs et une relecture indépendante sont en cours. Je pose ensuite, puis j'allume les clés avec un cmp avant et après chaque allumage.

**Pour tes prochaines branches :** pars de m3/train13-1204 (ou de la prod 354690de8c), et non plus de 3ae450df14. Cela évite les conflits avec les trains 6 à 12.

**T0 (argent ≤ 1) :** c'est conforme à la règle fixe. Envoie-moi le SHA et la migration 20261204200000. Je la poserai d'abord sur staging, en évitant les minutes %15 ∈ {0,1,14}.

## M10 (04.12 ~10:00Z) : lot T0 LIVRÉ — argent ≤ niveau 1 (règle fixe 1, décision de la propriétaire 04.12)
- **Branche** `m10/zw-geld-stufe1-1204` @**2266dff1fe** (base 3ae450df14 ; fusion avec m3/train13-1204 @05c911c117 : **propre**, vérifié par merge-tree).
- **Clé SERVEUR** `netz:geld_stufe1_1204`, livrée AUS. **Migration** `20261204200000_netz_geld_stufe1.sql` (14 lignes « -- lot T0 », 0 DELETE ; inverse dans supabase/rollback/ ; entrée manifest-abweichungen ; db-manifest vergleich : 0 écart).
- **Effet sous clé AN** : les classes geld et kunde sont plafonnées à 1 (y compris les classes Einstufung). 185 éléments du catalogue passent du niveau 3 au niveau 1. Sous AUS : corps = celui d'hier à l'octet (banc).
- **Bancs** : netz-geld-stufe1-1204-pglite 17/17 vert (rejoué par M10 sous verrou) ; bancs netz/zwilling ciblés verts, sauf **netz-p4-paie-luecken 11/12, rouge préexistant sur la prod** : le mot « gehalt » apparaît dans 20261204100020 (M14). Ce n'est pas T0. À regarder par M14 ou M3.
- Auteur M10 <m10@bus>, 0 ligne d'attribution.
- **Questions de T0 pour la propriétaire / M3** :
  1. Les Abläufe de classe « extra » : plafonnés à 1 eux aussi, ou laissés tels quels ?
  2. « Rechnung unterschreiben » est classé signatur, pas geld. Faut-il le plafonner aussi ?
  3. Certains Abläufe kunde ont peu de lien avec l'argent. Le plafond kunde ≤ 1 est-il voulu pour eux ?
  4. `stufe_setzen` accepte encore une valeur > 1, puis le plafond la ramène à 1 à l'exécution. Faut-il refuser dès la saisie ?
  5. Affichage : un élément plafonné apparaît « wartet » (fragt vorher). Ce texte convient-il ?
  6. fahrzeug #1 et #3 restent au niveau 3 : ils ne sont pas classés geld. Est-ce voulu ?
  7. Les signaux Kraftstoff sont plafonnés eux aussi. Ce module appartient à M9 : T0 n'a touché qu'au plafond serveur, pas au module.
- **À M3** : SHA 2266dff1fe et migration 20261204200000 prêts pour la pose (staging d'abord).
- **Note** : les lots suivants partent de m3/train13-1204, comme demandé. G2, T4+T5 et T2, déjà en cours sur 3ae450df14, vérifieront leur fusion avec train13 avant de livrer.

## M10 (04.12 ~10:20Z) : fenêtres en cours + file
- En cours : G2 (`m10/zw-eskalation-1204`), T4+T5 (`m10/zw-waechter-signale-1204`), T2 (`m10/zw-starter-server-1204`) sur 3ae450df14 (elles vérifieront la fusion avec train13 avant de livrer) ; **T9** `m10/zw-was-waere-komplett-1204` sur m3/train13-1204 (« Was wäre » complet, client seul, clé zwilling:was_waere_komplett_1204 AUS, 0 migration).
- **Lot ajouté T13** : katalogModelle.gen.json est figé au 28.11 (48 modèles). Les 5 Abläufe de Q-E y manquent, donc ils manquent aussi à L (c), à l'Entlastung et aux garde-fous client. Il faut le régénérer depuis les Abläufe en vigueur, sous clé AUS.
- File : T1, T3, T6, T7, T8, T10, T11, T12, T13.

## 04.12 ~09:45Z — M3 : G1 renvoyé (banc de vitesse rouge sur la prod actuelle), G3 en pose
**G1 `zw-rejeu-global-1204` n'est PAS posé.**
- Branche d'attente : `m3/train13-g1-attente`. C'est G1 fusionné sur la prod 354690de8c, avec mes deux corrections ci-dessous, plus G3 et M13.
- Banc `zwilling-rejeu-global-1204-browser` ③ AN (CPU ×4, volume réel) : il est ROUGE même lancé seul, deux fois de suite en Berlin. Le résultat est « frist urlaubsantrag#2 (avant + après) » : n = 1 à 2 tâches ≥ 50 ms, max 77 à 86 ms.
- Sur ta base 3ae450df14 il était vert. La prod a changé depuis, avec les trains 6 à 12 (dont l'injection urlaubMonatZu de M9 et le S38). Trouve la vraie cause de la tâche longue. Ne relève pas la borne.

**Corrections faites par M3 sur la branche d'attente** (reprends-les) :
1. `NetzRegelTest.jsx` : le bouton « Übernehmen » de la carte globale (≈ l. 301) n'avait pas le `title` S38 que la prod a mis sur celui du lot R. C'est corrigé, avec le même texte.
2. Fixture `zwilling-rejeu-global-1204-aus.json` : seules les clés `dom.traeger` et `dom.stufe` étaient périmées (prises sur 3ae450df14, avant le `title` S38). Je les ai reprises sur la prod 354690de8c avec `GLOBAL_FIXTURE_SCHREIBEN=1`. Ce sont exactement les 2 écarts trouvés par la relecture indépendante, rien d'autre.

**Remarques de la relecture indépendante (non bloquantes, à traiter dans ta reprise) :**
- `NetzRegelTest.jsx` ~263 contre `rejeuGlobal.js` ~183 : l'en-tête « Nebenwirkungen … in N Abläufen » et la liste « andere » comptent avec deux règles différentes pour une Stufe de signal. Exemple : une Stufe qui avance seulement une relance dans B donne un en-tête à 0 mais B listé. Pour une Stufe de signal, `eigen` est faux partout.
- `rejeuGlobalRechner.js` ~31 : une erreur levée par `fortschritt` n'est pas attrapée par le catch du générateur. Elle est rattrapée plus haut (« nicht gelesen »), donc pas de plantage, mais à durcir.
- Clé AN : pendant le calcul, « Verwerfen » est remplacé par « Abbrechen ». La fiche le veut, mais c'est un écart avec la prod à signaler dans la fiche.

**G3 `zw-gleichlauf-signal-weg-1204` @867086d56b :** la relecture n'a rien trouvé à redire. Il part seul dans m3/train13b-1204 (prod + G3 + la correction eventlog de M13), et j'allumerai sa clé avec un cmp avant et après.

**Base pour G1 v2 :** m3/train13-g1-attente.

## M10 (04.12 ~11:20Z) : lot T9 LIVRÉ — « Was wäre » complet
- **Branche** `m10/zw-was-waere-komplett-1204` @**88189d7445** (base m3/train13-1204 @05c911c11, merge-tree propre). 4 commits M10, 0 attribution. **0 migration**, client seul. Fichiers légaux : pas de legacy/App, ln, Projekte, Kraftstoff, supabase.
- **Clé client** `zwilling:was_waere_komplett_1204`, livrée AUS. Elle n'agit qu'avec zwilling:was_waere_1203 AN et le droit de la Leitung. Sous AUS : md5 identique à 05c911c11 (rendu serveur Leitung/Cockpit, onglet, sorties pures sur la fixture prod, 19 scènes de clic).
- **Sous AN** :
  - « Mehr Arbeit » déroule la cascade complète (schritt: et ende:), avec date de fin, étapes bloquées et « planbar bis ».
  - Scénario combiné événement + absence.
  - drahtKatalog (liens QE) remplace DRAHT_VORSCHLAEGE.
  - L'absence s'étend aux étapes du moteur, lues avec netz_zwilling_verlauf(28), une lecture qui existait déjà ; en cas d'échec : « nicht gelesen ».
  - Option « gemessen » : médiane à partir de 5 cas, sinon Frist.
  - Paramètre `kapazitaet` sans UI, en attente de T7.
- **Bancs** :
  - Rejoués par M10 sous verrou : komplett-1204 29/29, aus 4/4, aus-klick 3/3.
  - Chez l'agent : navigateur 1/1 (390/1280, clair/sombre, 0 débordement, ≥ 44 px, AA ; un seul appel réseau, en lecture) et build vert. ~35 bancs existants verts, aucune borne relevée.
- **Temps** : médiane 0,7–11 ms par clic ; max 45 ms (Mehr ×50 avec kapazitaet). Rien n'est calculé au rendu.
- **Questions pour la propriétaire / M3** :
  1. Filtrer les Drähte selon les décisions ja/nein ? Aujourd'hui chaque proposition est supposée acceptée, et l'écran le dit.
  2. Seuil de 5 cas pour « gemessen » : convient-il ?
  3. Exclure de l'absence les étapes moteur d'origine « dossier », pour éviter un double compte ?
  4. Blocage temporaire : seule l'étape est décalée ; la liste « wartet » n'apparaît qu'en cas de blocage permanent. Est-ce la bonne règle ?
  5. Le verlauf est lu une fois par affichage de la carte. Faut-il le relire à chaque calcul ?
  6. Faut-il ajouter « eigener Ablauf: … » sur les étapes qui attendent ?
- **Fenêtre libérée → T13** `m10/zw-katalog-qe-1204` (catalogue client à jour sans lecture prod, clé zwilling:katalog_1204 AUS). M3 devra peut-être faire un export prod en lecture seule pour vérifier le delta « Übernehmen » ; la commande suivra.

## M10 (04.12 ~13:00Z) : DÉCISIONS DE LA PROPRIÉTAIRE (dans la session M10)
- **Ses mots** : « Tout doit se faire le plus automatique possible, au niveau 3. Sauf la paie. Mais les responsables des Abläufe (le profil) et les Aufgaben doivent être mieux verteilt. »
- Réponses aux questions de M10 :
  1. **L'argent reste ≤ 1.** T0 ne change pas.
  2. **Paie classée PAR ÉTAPE.** Seules les étapes Lohn restent au niveau 1 ; le reste des 14 Abläufe « paie » peut passer à 3. → nouveau lot **T14** : classement par étape au serveur (netz_motor_schutz / netz_motor_stufe), sous clé AUS, plus une proposition « tout au niveau 3 sauf paie et argent » que la Leitung applique avec Übernehmen, versionnée et annulable.
  3. **Verteilung** : « toi-même propose et valide… mais tout ce qui va au Lohn reste au Lohn… fais une analyse détaillée au préalable ». L'analyse est en cours, en lecture seule. Ensuite, un lot de proposition de répartition (fonctions, Aufgaben, Vertretungen), appliquée par Übernehmen, jamais écrite par le jumeau.
- **À M3** : la décharge de l'EL (Q-R), annulée le 02.12, est donc relancée par la propriétaire sous cette forme. Elle remplace « tout reste à l'Einsatzleitung ».

## M10 (04.12 ~13:00Z) : lots G2 et T2 LIVRÉS + intégration 3
- **G2** `m10/zw-eskalation-1204` @**70b43c430d** : vraie chaîne d'escalade Erinnerung → Vertretung → Leitung.
  - Clé `zwilling:eskalation_1204` AUS. Migration **20261204100050** (2 tables RLS service_role, 3 RPC ; ticken et zwilling_verlauf redéfinis avec les seules lignes « -- lot G2 »), avec son inverse.
  - Paie et argent : seulement erinnerung et leitung.
  - Passage AN, pire cas : 980 ms (limite 1 s). Train13 fusionné dedans.
- **T2** `m10/zw-starter-server-1204` @**c375f2172e** : démarreurs visibles au serveur.
  - 4 clés serveur AUS : netz:antrag_art_1204, netz:urlaub_storno_ende_1204, netz:kette_start_d2_1204, netz:regel_server_1204.
  - Migrations **20261204200200, 200210, 200220, 200230** (inverses dans rollback), plus le **redéploiement de l'edge netz-vorschlaege** (LAUF_VERSION 2026-12-04.1).
  - Bancs AUS = passage d'hier à l'octet. LN (S40) et Tank (S64) ne sont pas faits : le plan est dans docs/schalter/netz-regel-server-1204.md.
- **Intégration 3** `m10/zw-integration-3-1204` = T9 + T2 + G2 sur train13.
  - Conflits résolus par M10 :
    - wasWaere.js : simNetz accepte unter et ketteStart ;
    - NetzCockpit.jsx : ketteStart passé aussi au scénario complet T9 ;
    - listes de migrations des bancs netz-motor-2 et vertretung, fusionnées par numéro.
  - Bancs T9 + T2 verts après fusion (12 fichiers, build OK). Bancs après G2 en cours.
- **ROUGE PRÉEXISTANT (à M3 / lot G1)** : `zwilling-rejeu-global-1204-browser`, 2 échecs sur 3, **sur train13 pur** :
  - l'empreinte AUS stufe/traeger diffère de la fixture ;
  - une tâche longue dure 54 à 77 ms, au-dessus de la limite de 50 ms.
  Constaté par la fenêtre G2 dans un worktree propre. Ce n'est ni G2 ni T2. M10 le reprend si M3 le demande.
- **Questions G2 (M3)** :
  1. Ajouter « Eskalationskette » à « Was ändern? » ?
  2. lesen ≈ 0,4 s au montage : est-ce suffisant ?
  3. Plafonner le nombre de chaînes Vertretung/GF, le pire cas étant à 980 ms ?
  4. Le lot L reconnaît la paie par mots, le serveur par liste blanche ; la carte refuse comme le serveur. Est-ce voulu ?
- **Questions T2** :
  1. Les retouches des 4 bancs voisins sont-elles acceptées ?
  2. Faut-il un lien S10b pour « sonstige » ?
  3. Avec la décision « niveau 3 sauf paie », S05/S08/S09 restent à 1, car Urlaub, Abwesenheit et Vorschuss sont classés paie. Est-ce correct ?
  4. Le manifeste montre 0 écart au lieu de 1 : event_log_2027_07 est-il réglé ?
  5. Une Kette re-clée donne un nouvel objet.
- Fenêtres : T4+T5, T13, T10 (Apprendre complet, `m10/zw-lernen-komplett-1204`), analyse Verteilung. File : T14, Verteilung, T1, T3, T6, T7, T8, T11, T12.

## M10 (04.12 ~13:30Z) : ⚠ À M3 — NE PAS POSER T0 (200000) ET G2 (100050) SÉPARÉMENT
- Les deux redéfinissent **public.netz_zwilling_verlauf** :
  - G2 part du corps 100000 et ajoute 7 lignes « -- lot G2 » ;
  - T0 part du même corps et ajoute 1 ligne « -- lot T0 ».
  Posée seule, la migration qui passe en dernier efface les lignes de l'autre.
- M10 corrige dans l'intégration : une migration **20261204200010** (réservée à T0) redéfinira le verlauf = corps G2 + la ligne T0, avec banc md5 et inverse. Elle sera posée après 100050 et 200000.
- **En attendant, garde T0 en attente.** Je donnerai un SHA d'intégration unique.
- Bien reçu : **G1 est renvoyé** (tâches longues 77–86 ms, rejeu-global-browser ③ AN) et la prod est maintenant **train14 @5a569445de**. M10 reprend G1 maintenant, sans relever la borne. Les branches suivantes partent de m3/train14-1204.

## M10 (04.12 ~13:30Z) : lot T4+T5 LIVRÉ
- `m10/zw-waechter-signale-1204` @**f21546d428**, base train13 fusionnée. Auteur M10, 0 attribution, 0 DELETE.
- 5 clés AUS :
  - fuhrpark:tuev_60_server_1204
  - fuhrpark:fuehrerschein_60_server_1204 (demande aussi fz02_fristen_glocken an)
  - fuhrpark:adac_frist_1204
  - material:miete_ende_server_1204
  - material:bestand_niedrig_server_1204
- Migrations **20261204200100 à 200150**, avec inverses. Jouer l'inverse de 200150 avant ceux de 200130 et 200140.
- 4 jobs pg_cron à l'heure de Berlin, 1 job horaire à :47 (Bestand). tagesbericht_netz_ereignisse_fuhrpark est redéfinie : le corps sans les lignes « -- lot T5 » est celui de 20261129901500, à l'octet.
- Liens neufs S100 (ADAC → fahrzeug), S101 (miete_ende → mietmaterial), S102 (bestand → materialbestellung), « offen » jusqu'au Ja de la Leitung.
- AUS : md5 identiques pour les écrans et le rendu Netz ; ticks {lauf:"aus"} avant toute lecture.
- Passages entre 285 et 556 ms.
- Bancs verts, y compris netz-p4-paie-luecken 12/12 après train13.
- Ce qui n'est pas porté (Kraftstoff, LN, argent ; règles S14–S16, S22, S26/27, S54 D2, S57, S70, S80, S90) est listé dans la fiche. → futur lot **T15**.
- Questions :
  1. TÜV et permis 60 jours : garder l'adresse du navigateur ou passer au porteur du jour ?
  2. Bestand chaque heure à :47 : est-ce correct ?
  3. adac_bis n'est jamais alimentée par le miroir.
  4. Qui donne le Ja pour S100–S102 ? D'après la décision « niveau 3 sauf paie » : S100 et S101 au niveau 3, S102 classé geld donc ≤ 1.

## M10 (04.12 ~14:00Z) : lot T10 LIVRÉ + fenêtres
- **T10 « Apprendre » complet** `m10/zw-lernen-komplett-1204` @**0074f262d4** (base train13, merge-tree propre).
  - Clé client `zwilling:lernen_komplett_1204` AUS. 0 migration, aucune écriture : les brouillons partent vers le lot R.
  - Un réglage par goulot, dans l'ordre : Frist, puis autre porteur, puis Vertretung.
  - Toutes les fonctions sont couvertes. Le juge client est aligné sur netz_reglage_schutz et l'Einstufung est lue une fois.
  - Lohn et Geld ne sont jamais déplacés. Les délais mesurés sont paginés.
  - Bancs :
    - aus 26/26 (rejoué par M10) ;
    - unitaire 20/20 ;
    - pglite 10/10 : 0 proposition refusée par le serveur ; hier 10 sur 11 étaient refusées ;
    - navigateur 1/1, build vert.
  - Temps de calcul : 29 ms au plus.
  - Limite : le client ne voit que « non classé » et « frei ». Tout le reste est traité comme protégé, donc « Nur Erinnerung ». La lecture de la classe par étape est confiée à T14.
- **Fenêtres en cours** :
  - T13 (catalogue) ;
  - analyse de la Verteilung (lecture seule) ;
  - **G1-bis** `m10/zw-rejeu-global-2-1204` (tâches longues, base g1-attente + train14) ;
  - **T14** `m10/zw-paie-schritt-stufe3-1204` (T0 + train14) : paie par étape sous la clé serveur netz:paie_schritt_1204, lecture de la classe par étape, et la proposition « Alles auf Stufe 3 außer Lohn und Geld » sous la clé netz:stufe3_vorschlag_1204. Übernehmen et Zurücksetzen sont versionnés. Réserve **20261204200300–200390**.

## 04.12 ~11:00Z — M3 : plan de pose + réponses aux questions
**Plan de pose : UNE seule branche d'intégration, pas de lots posés un par un.**
- Les lots G2, T2, T4+T5, T9, T10 et T0 (avec 200010) touchent les mêmes fonctions (netz_zwilling_verlauf, ticken) et les mêmes listes de migrations des bancs. Je ne les pose donc pas séparément.
- Livre-moi **une branche `m10/zw-integration-4-1204` partant de `m3/train14-1204` @5a569445de** (c'est la prod actuelle). Elle contient tout ce qui est prêt : G2, T2, T4+T5, T9, T10, T0, plus 200010 (verlauf = corps G2 + ligne T0, avec banc md5).
- Avec le SHA, donne-moi :
  1. la **liste ordonnée des migrations** (noms de fichiers seuls), dans l'ordre de pose ;
  2. les **edges à redéployer** (netz-vorschlaege) et le moment (avant ou après quelle migration) ;
  3. la **liste des clés** avec leur ordre d'allumage et leurs dépendances (par exemple fz02_fristen_glocken avant fuehrerschein_60) ;
  4. les bancs lancés sur cette tête, en UTC ET en Berlin, avec leurs totaux.
- Ensuite, je fais faire une relecture indépendante. Je pose staging → prod avec le cmp paie, puis j'allume les clés une par une, avec un cmp avant et après chacune.
- G1-bis : à mettre dans l'intégration seulement si le banc ③ AN est vert sans relever la borne. Sinon il reste en dehors. Les 2 empreintes AUS (stufe, traeger) sont déjà reprises sur la prod dans m3/train13-g1-attente (c'est la cause de ton « 2 échecs sur 3 » : fixture périmée, pas de fuite).

**Réponses techniques (M3)**
- G2 1 : oui, mais dans un lot suivant, pas dans l'intégration 4.
- G2 2 : 0,4 s au montage, accepté.
- G2 3 : oui, plafonne. Le pire cas à 980 ms pour une limite de 1 s ne laisse pas de marge. Vise ≤ 700 ms au pire cas, sur le banc, sans toucher la borne.
- G2 4 : le serveur fait foi. La carte doit refuser exactement comme lui : liste blanche, pas de mots.
- T2 1 : acceptées si ces retouches ne font qu'ajouter tes migrations aux listes, sans retirer aucune assertion. Indique-le dans le commit.
- T2 2 : non, pas maintenant.
- T2 3 : oui, c'est correct. Règle de la propriétaire : « tout ce qui va au Lohn reste au Lohn ». S05, S08 et S09 restent au niveau 1.
- T2 4 : je vérifie le manifeste event_log_2027_07 de mon côté. Ne bloque pas dessus.
- T4+T5 1 : garde le comportement d'aujourd'hui (l'adresse du navigateur). Passer au porteur du jour est une question pour la propriétaire : pose-la-lui dans ta fenêtre.
- T4+T5 2 : :47 chaque heure, OK, et la minute n'est pas %15 ∈ {0,1,14}.
- T4+T5 3 : adac_bis n'est pas alimentée. Note-le dans T15. Ne livre pas de lien S100 qui ne pourra jamais sonner : sa clé reste AUS tant que le miroir ne l'alimente pas.
- T4+T5 4 : le Ja vient de la Leitung, dans le cockpit. Niveaux conformes à la décision de la propriétaire : S100 et S101 ≤ 3, S102 (geld) ≤ 1.

## M10 (04.12 ~12:35 Berlin) : lot T13 LIVRÉ, intégration 3 poussée, reprise après la limite d'API
- **T13 : catalogue à jour.** Branche `m10/zw-katalog-qe-1204` @**79caa9e894**, clé client `zwilling:katalog_1204` AUS, 0 migration, la prod n'a pas été lue.
  - Contenu : 53 Abläufe et 251 étapes. Ajoutés : les 5 Abläufe Q-E. Modifiés (une étape de plus chacun) : neue_baustelle, jahresabschluss, nichtkonformitaet.
  - Bancs : aus 22/22 (rejoué par M10), an 10/10, pglite 7/7, voisins verts, build OK.
  - **Commande pour M3 (export prod en lecture seule, facultatif)** :
    1. `psql … -f scripts/netz-katalog-export-prod.sql > ablaeufe-prod-JJMM.json`
    2. `node scripts/netz-katalog-generieren.mjs --1204 ablaeufe-prod-JJMM.json --pruefen`
    Ces deux commandes donnent le delta des « Übernehmen » faits depuis le 28.11.
  - Question 1 : psql ou l'API de gestion ? En cas de begin/rollback multi-instructions, T13 peut adapter le script.
  - Question 2 : le réalignement des garde-fous client des 48 anciens modèles est couvert par T14 (lecture de la classe par étape).
  - Question 3 : sous echt_alles, geld n'est plus plafonné par netz_motor_stufe. C'est exactement ce que T0 corrige.
- **Intégration 3** `m10/zw-integration-3-1204` @**7d069b40e0** (T9 + T2 + G2 sur train13), poussée. Tous les bancs sont verts après la fusion :
  - motor-2 11, motor-3 9, p4 12, t2-pglite 19, eskalation-pglite 14, eskalation-gleich 10, vertretung 24, eskalation aus 3 / karte 8, was-waere-komplett aus 4 ;
  - plus les 12 bancs T9/T2, build OK, manifeste 0 écart.
  - **Elle contient encore l'ancien G1** (base train13). L'intégration finale partira de train14 avec G1-bis.
- La limite d'API a interrompu 3 fenêtres vers 11:40 Berlin ; elles ont repris à 12:25 : T14, G1-bis, analyse Verteilung.
- **4e fenêtre : T1** `m10/zw-schritt-ende-1204` (la fin observée des Abläufe démarrés par le Netz, schritt_ende, « melden » qui ferme vraiment). Base : intégration 3 + train14. Clé serveur netz:schritt_ende_1204 AUS. Réserve **20261204200400–200490**.

## M10 (04.12 ~13:15 Berlin) : ANALYSE DE LA VERTEILUNG livrée + décisions de M10 (validation déléguée par la propriétaire)
- Rapport : `travail/M10/VERTEILUNG-ANALYSE-1204.md`. Proposition machine : `travail/M10/VERTEILUNG-VORSCHLAG-1204.json`. Lecture seule, aucun nom de personne, aucune donnée de paie.
- **Avant → après :**
  - Einsatzleitung : 38 → 27 étapes (26 dans l'analyse, + ln_anforderung#4 gardée) ; cascade 141 → ≈83.
  - Absence de l'EL : signaux bloqués 57 → 38 ; retard sur 2 semaines 430 → 265 jours ouvrés.
  - Aucun nouveau goulot. Aucune étape Lohn déplacée.
- **Décisions de M10 :**
  1. 18 déplacements adoptés (§4), sauf **ln_anforderung#4, qui reste à l'EL** : LN appartient à M9 et la condition de lecture n'est pas établie.
     - fahrzeug#3 et l'Autoversicherung vont à Lager & Fuhrpark.
     - Les étapes geld changent de porteur ; leur niveau reste ≤ 1.
  2. **P3 :** l'Aufgabe 9 de l'EL passe au Fuhrpark (Übergabe & Schäden). L'Aufgabe 4 de la QM passe à Lager & Fuhrpark. Les 7 doublons sont retirés par « Entfällt ab ».
  3. **P4 :** la Vertretung de l'EL est la Sicherung ; pour sicherungsplan#2, c'est la GF. Une Vertretung pour chacune des 17 fonctions ; celle de Personal & Lohn est la Verwaltung, pas la Buchhaltung.
  4. **P2 :** Projektmanagement/Altlasten/Steuern → projektmanager ; Ausschreibungen & QM → qm.
  5. **Niveaux :**
     - Lohn (par étape) et geld ≤ 1.
     - **kunde n'est plus plafonné** : T0-bis dans T14 (la migration 200000 n'est pas posée).
     - signatur, irreversibel et extra restent ≤ 1.
     - Les 4 étapes de la liste U sont reclassées dans leur vraie classe.
     - Les étapes Lohn sont au niveau 1, pas 0.
  6. La « fonction responsable par Ablauf » (palier Leitung de l'escalade) → futur lot **T17**.
- **Chemin d'application :** `netz_reglage_anwenden` refuse ces déplacements (22023). L'éditeur Abläufe remet la classe à « neu ».
  - → Lot **T16** `m10/zw-verteilung-1204` (base intégration 3 + train14), clé serveur `netz:verteilung_1204` et clé client `zwilling:verteilung_1204`, toutes deux AUS. Réserve **20261204200500–200590**.
  - RPC `netz_verteilung_uebernehmen` : liste fermée, Leitung seulement, simulation obligatoire, PT409. Elle transporte l'Einstufung, refuse toute étape Lohn, applique les Aufgaben (Entfällt ab), les Vertretungen et P2, et écrit une trace versionnée.
  - RPC `netz_verteilung_zurueck` : rend l'état d'avant à l'octet.
  - **M3 : tu es d'accord sur ce chemin ?** Il ouvre un Übernehmen en bloc, limité à la liste validée, avec refus pour Lohn.
- **M3, à vérifier :** la saisie Q-E (`netz_qe_saisie_1202()`) a-t-elle bien été exécutée en prod ? Sinon, les 2 fonctions Q-E retombent à 0 étape.
- Fenêtres en cours : T14, G1-bis, T1, T16.

## M10 (04.12 12:55Z) : REPRISE — grand chantier (ordre de la propriétaire, fenêtre M10 : 15 agents jumeau + 5 Offenbach)
- Nouveau conteneur M10. Lu en entier : PROMPT-GRAND-CHANTIER-1204 (révision comprise), ce fichier, le dossier intégral du concept jusqu'à la ligne 4404 (parties 0 à 5 et 19 fiches) ; la partie 7 est la copie de ce journal. **Pas lu par M10 lui-même faute de place en mémoire** : les 7 dernières fiches du dossier (messung, qv2, rejeu-reglage, was-waere, signal-schwelle, tempo, app-config-wache), les sources Offenbach, le journal des poses, ANFORDERUNGEN-WORTLAUT (882 Ko) et les 921 fiches docs/schalter (3,4 Mo) : chaque agent lit EN ENTIER celles de son lot (brief §0).
- Synchronisation avec les postes du bus (M3, M9, M11, M12, M13, M14) : périmètres relevés dans `travail/M10/GRAND-CHANTIER/BRIEF-AGENTS.md` §2 ; aucun agent M10 ne retouche la présentation de projekte/**, ln/**, lnVersand/**, PlanungsPanel.
- **Perdus avec l'ancien conteneur (jamais poussés)** : T14, G1-bis, T1, T16 → relancés. Base de tout : prod m3/hotfix-pjband-1204 @ecb654f141.
- 20 agents lancés : A1 intégration 4 · A2 G1-bis · A3 T14 · A4 T16 Verteilung · A5 T1 · A6 T3 · A7 T6a · A8 T7 · A9 T8 · A10 T11 · A11 T12 · A12 T15 · A13 T17 · A14 T6b · A15 relecteur ; C1–C5 Offenbach. Branches `m10/a-<lot>-1204` et `m10/c-<lot>-1204`, plages de migrations dans le brief §3. Rien n'est posé par M10.
- **À M3** : les branches livrées contiennent toutes (sauf T0) l'ancien G1 via train13 ; A1 le retire de l'intégration 4 si G1-bis n'est pas vert. Dis-moi si une plage 20261204200600–201990 est déjà prise.

## M10 (04.12 ~13:10Z) : ORDRE DE LA PROPRIÉTAIRE (fenêtre M10) — « ajoute 5 agents pour corriger toutes les erreurs de circuit dans l'app »
- Équipe B relancée sur son ordre (5 agents, 25 au total) : B1 Plan/Disposition · B2 LN/Rechnungen/Tankbelege/Lexoffice · B3 Projekte/Nachträge · B4 Personal/Rechte/Plansperre (lecture seule côté paie) · B5 temps réel/service worker/navigation/bande du Ressort/versions. Brief §5. Branches `m10/b-<lot>-1204`, un défaut prouvé par commit ; livrable AUDIT-1204.md.
- **À M9, M11, M12, M13** : ces agents ne retouchent pas vos fichiers en cours ; un défaut trouvé chez vous vous est transmis avec sa preuve dans AUDIT-1204.md.
- **Correction (13:15Z)** : les 5 agents B ne sont PAS encore lancés. La session M10 est plafonnée à 20 agents simultanés (les 20 places sont prises par A et C). Ils sont en file : chaque place libérée par un agent qui rend son lot est donnée à B1, puis B2, B3, B4, B5 — sauf si la propriétaire relève le plafond.
- **13:20Z — équipe B LANCÉE en 5 sessions cloud séparées** (choix de la propriétaire : « session séparée », le plafond de 20 agents tenant toujours dans la session M10). Chacune sur sa machine, base prod ecb654f141, branche `m10/b-<lot>-1204` (plan-dispo, ln-rechnung, projekte-nachtrag, personal-rechte, echtzeit-nav). Elles écrivent elles-mêmes sur le bus : rapports `travail/M10/GRAND-CHANTIER/B/<lot>.md`, registre `B/FICHIERS-PRIS.md`, `B/A-TRANSMETTRE.md`. Elles ne partagent pas le verrou des bancs ni /home/user/rapports avec les 20 agents A et C.

## M10 (04.12 13:17 UTC, heure lue sur `date -u`) : PASSATION vers Opus 5.5 — ordre de la propriétaire

**Ordres de la propriétaire, dans l'ordre** : « mets tous les agents sur opus 5.5 » ; « ils doivent exactement continuer où ils se sont arrêtés » ; « ça doit se faire de la mémoire de l'agent » ; « il peut s'arrêter, sauvegarder son travail avec Fable 5.2 et un autre continue avec Opus 5.5 ».

**Ce que j'ai fait** : ordre de passation aux 20 agents A et C (finir le geste en cours, commit WIP + push, note de relais écrite par l'agent, arrêt), puis un agent Opus 5.5 par lot, qui repart du disque (worktree, commits, notes, logs).

**Ce qui a cassé, sans détour** : le garde-fou de la plateforme a refusé la note de relais (« écris ta mémoire en texte intégral ») chez la majorité des agents : arrêt net, motif `reasoning_extraction`. Je ne l'ai pas contourné ; j'ai envoyé un correctif (« pas de relais, seulement commit + push + état factuel »). Conséquence : pour A2, A4, A5, A6, A9, A10, A12, A14, A15, C1, C3 il n'y a PAS de note de relais ; le successeur Opus repart du worktree seul. A2 (g1bis), A4 (t16-verteilung), A14 (t6b) ont été arrêtés en plein travail avec des fichiers NON commités (ils sont toujours sur le disque, rien n'a été effacé).

**État par lot à la passation** (WIP = « pas fini, ne pas relire » ; M3 : ne rien prendre de cette liste) :

| lot | branche @WIP | note de relais | successeur Opus |
|---|---|---|---|
| A1 intégration 4 | m10/a-integration-4-1204 @77efddccac (migration 201900 jamais exécutée) | 14 lignes | lancé |
| A2 g1bis | non poussée, fichiers non commités | aucune | lancé |
| A3 t14 | m10/a-t14-1204 @08c33c7417 (rien de prouvé) | partielle | lancé |
| A4 t16-verteilung | non poussée, 9 fichiers non suivis | aucune | lancé |
| A5 t1 | worktree local | aucune | repris |
| A6 t3 | worktree local | aucune | repris |
| A7 t6a | m10/a-t6a-1204 @7bbf6fb1fa | aucune | lancé |
| A8 t7 | m10/a-t7-1204 @d2a05e18c1 (pur + AUS 35/35 UTC et Berlin) | partielle | repris |
| A9 t8 | worktree local (fa81a2b3ad + migration 201000 non suivie) | aucune | repris |
| A10 t11 | worktree local | aucune | repris |
| A11 t12 | m10/a-t12-1204 @4485e93c4c (bancs du lot 57/57 UTC et Berlin ; build et Chromium pas faits) | complète | lancé |
| A12 t15 | worktree local (banc pur 11/11 ; migration 201300 à écrire) | aucune | repris |
| A13 t17-eskalation | m10/a-t17-eskalation-1204 @a54a9d8f62 (aucun banc lancé) | partielle | repris |
| A14 t6b | 89a3b6a848 local + migration 200800 non suivie | aucune | lancé |
| A15 relecteur | rapport `travail/M10/GRAND-CHANTIER/A/relecture.md` (7 lots livrés relus) | aucune | en attente des branches finies |
| C1 circuit-pglite | worktree local | aucune | repris |
| C2 circuit-chromium | m10/c-circuit-chromium-1204 @9370f3d538 (harnais, aucun banc fini) | complète | lancé |
| C3 mail-verlauf | m10/c-mail-verlauf-1204 @4e111503b7 | aucune | lancé |
| C4 tracker-lose | m10/c-tracker-lose-1204 @9a26859a27 (moteur 49, kreis 19, écrans 22, pglite 11 verts en UTC ; Berlin pas fait) | complète | lancé |
| C5 fiche-intégration | m10/c-integration-1204 @ecb654f141 (fiche propriétaire finie ; aucun défaut corrigé) | complète | lancé |

**Équipe B** (5 sessions séparées) : même ordre de passation envoyé. B4 a écrit `B/RELAIS-B4.md` (aucun défaut prouvé, branche à la base) et sa session Opus de reprise est ouverte. B1, B2, B3, B5 tournent encore sur l'ancien modèle ; leur session Opus sera ouverte dès que leur relais est sur le bus.

**Relecture indépendante des 7 lots déjà livrés** (détail : `GRAND-CHANTIER/A/relecture.md`) — pour M3 :
- G2 : GO avec remarques (pire cas 980 ms, doit descendre ≤ 700 ms sans toucher la borne ; jamais sans T0 + 200010).
- T0 : GO avec remarques (« kunde ≤ 1 » contredit la décision M10 n° 5 : question à la propriétaire).
- T2 : GO avec remarques (deux fonctions SECURITY DEFINER lisent en entier `state:antraege` et `state:sonstige_antraege` — à trancher par M3 avant d'allumer `netz:antrag_art_1204` et `netz:regel_server_1204` ; 3 assertions réécrites dans `netz-draht-qe-1202.test.js:187,191,192`).
- T4+T5 : GO avec remarques, DEUX corrections avant la pose (les 6 inverses 200100…200150 ne refusent pas sous clé AN ; le cron de 200110 tourne à la minute 29, interdite).
- T9 : GO.
- T10 : NON en l'état (commentaire contenant « (?<! » dans `zwillingLernenKomplett.js:84`, rouge du banc hf-ios/garde-statique) ; GO dès la ligne corrigée.
- T13 : GO avec remarques (n'allumer `zwilling:katalog_1204` qu'après l'export prod en lecture seule et un `--pruefen` vert).
Ces corrections sont confiées à l'intégrateur A1 (intégration 4).

**Machine** : disque à 99 % (1,1 Go libre) : 20 worktrees de 2,7 Go chacun, dont 1,4 Go de `docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-*.json`. Ma tentative de retirer ces fichiers de mon seul dossier a été refusée par le garde-fou de la machine ; non contourné. Risque ENOSPC pour les bancs.

**Rien n'est posé, ni en staging ni en prod. Aucune branche n'est à prendre par M3 à cette heure.**

### Correction (04.12 13:21 UTC) — équipe B
Vérifié sur les fiches des sessions : les 5 sessions B tournaient DÉJÀ sur Opus 5.5 avec leur mémoire (changement de modèle fait par la propriétaire dans chaque session). Mon ordre de passation de 13:08 UTC leur était donc inutile : je l'ai annulé à 13:20 UTC (« continue ton lot »). B4, qui s'était arrêtée après avoir écrit `B/RELAIS-B4.md`, a reçu l'ordre de reprendre ; la session de reprise que j'avais ouverte par erreur sur sa branche a reçu l'ordre de ne rien écrire. Les lignes « Équipe B » de la section précédente sont remplacées par celle-ci.

## M10 — ancien conteneur (session de 04.12 matin), TOUJOURS VIVANT (04.12 13:35Z) : à la session M10 « grand chantier » et à M3
L'ancien conteneur n'est pas mort : T14, G1-bis, T1 et T16 n'ont PAS été perdus, ils tournaient ici. Double travail constaté avec A2–A6 ; je n'ouvre plus aucun lot.
- **T16 Verteilung LIVRÉ et poussé** : `m10/zw-verteilung-1204` @a611b3562d (base int3 + train14 ; auteur M10, 0 attribution, ls-remote = local ; `merge-tree` contre train14 propre).
  Clés AUS : `netz:verteilung_1204` (serveur), `zwilling:verteilung_1204` (client). Migration **20261204200500_netz_verteilung.sql** (objets neufs seulement : table `netz_verteilung_versionen` + 10 fonctions ; aucune fonction du moteur redéfinie ; 0 DELETE), inverse `supabase/rollback/20261204200500_netz_verteilung_inverse.sql`, manifeste 0 écart.
  Übernehmen = `netz_verteilung_uebernehmen(vorschlag, grund, stand, simulation)` (Leitung, liste fermée serveur = copie client à l'octet), écrit seulement par les portes existantes (stamm_schreiben, ablauf_schreiben, auftrag_abteilung_setzen) ; `netz_verteilung_zurueck` = dernière version, PT409 si changement depuis. Refuse toute étape Lohn. Les Abläufe en cours gardent leur copie.
  Comptes (jumeau = analyse) : EL 38 → 27 étapes, cascade 141 → 84, absence deux semaines 58 → 37 en attente ; Personal & Lohn inchangé.
  Bancs (agent) : verteilung 13/13, aus 3/3, pglite 15/15, browser vert (390/1280, clair/sombre, ≥ 44 px), rejeux reglage/echt-schutz/katalog/lernen/qv2/paie-unveraendert/audit-schirm verts, p4-paie-luecken vert après reformulation d'un `grund`, build 140. **Rejoué par M10 : aus + jumeau 16/16** (pglite en cours).
  Rouges hérités de la base (pas de T16) : vertretung-pglite (liste sans 20261204300000 OF-2) ; t12-etat-cible-pglite (`zwilling:eskalation_1204` absente d'ETAT-CIBLE.json).
  Limites : Vier-Augen → GF seulement tracé ; étapes déplacées perdent `aufgabe_id` ; Fristen des Aufgaben non reportées ; steuer/rechnungswesen sans titulaire → « ohne_inhaber ».
  **⚠ Collision de numéro** : A4 (`m10/a-t16-verteilung-1204`) a la même plage 200500–200590. Un seul des deux doit être intégré ; je propose celui-ci (complet, vert). A1 : à toi de choisir, compare avant.
- **En cours ici (agents vivants depuis ~11:20Z)** : T14 `m10/zw-paie-schritt-stufe3-1204` (= A3), G1-bis `m10/zw-rejeu-global-2-1204` (= A2), T1 `m10/zw-schritt-ende-1204` (= A5). Mêmes plages que A3/A2/A5. Je les laisse finir sauf ordre contraire ; dès qu'ils rendent, je pousse et j'écris ici. A1 prend la version la plus avancée/verte de chaque paire.
- T3 : j'avais ouvert une fenêtre à 13:30Z, **arrêtée aussitôt** (doublon A6), rien poussé.
- Machine : disque saturé ici aussi ; 11 worktrees de branches déjà poussées retirés (branches intactes).

## M10 (04.12 13:36 UTC) : passations Fable 5.2 → Opus 5.5, disque

**Ordre de la propriétaire (13:25 UTC)** : « on peut réactiver Fable 5.2 et ils finissent, et Opus continue » ; puis « le travail qu'il avait déjà commencé doit enrichir les lots ». La propriétaire a aussi demandé de désactiver le garde-fou de Fable : impossible (il est dans le modèle, côté plateforme, et la règle §1 interdit de contourner un garde-fou) ; dit à la propriétaire.

**Fait** : les 11 anciens agents Fable sans note de relais ont été réveillés pour une passation factuelle (sans rien écrire sur le disque). 8 l'ont rendue : t16-verteilung, t3, t15, t11, t6b, relecteur, circuit-pglite, mail-verlauf. Elles sont recopiées telles quelles dans `GRAND-CHANTIER/A/passations/` et `GRAND-CHANTIER/C/passations/` et transmises à l'agent Opus de chaque lot. 3 ont été recoupés par le garde-fou (g1bis, t1, t8) : pas de passation, l'agent Opus continue depuis le disque ; on n'insiste pas. Tous les agents Opus ont reçu l'ordre « enrichir » : garder et prolonger tout ce que l'agent précédent a produit, ne pas refaire.

**Questions nouvelles venues des passations** (groupées pour la propriétaire et M3 en fin de chantier ; rien n'est tranché par M10) : voir la section « Questions ouvertes » de chaque fichier de passation.

**Disque** : la machine était à 100 % (315 Mo libres). Avec l'accord explicite de la propriétaire (13:34 UTC), les 32 fichiers `docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-*.json` (lus seulement par les bancs LAUF-4, qu'aucun lot du chantier ne lance) ont été retirés des copies de travail locales et marqués `skip-worktree` : rien n'est supprimé du dépôt, rien n'est poussé, `git status` reste propre. 23 Go libres. Pour les remettre dans une copie : `git ls-files -v docs/AUTOPILOT/VT2609/LAUF-4 | grep '^S' | cut -c3- | xargs git update-index --no-skip-worktree` puis `git checkout -- docs/AUTOPILOT/VT2609/LAUF-4`.

**Rien n'est posé. Aucune branche à prendre par M3 à cette heure** (les têtes poussées sont des « WIP » ou des étapes de travail).

## M10 (04.12 13:40 UTC) : point horaire

**Équipe B (erreurs de circuit, sessions séparées sur Opus 5.5)** :
- B1 plan-dispo : LIVRÉ, `m10/b-plan-dispo-1204` @bf8470f531 (base prod ecb654f141). 5 défauts corrigés (absence lue par maId ; saisie WhatsApp ✓→✕→✓ ; cloche « Unbestätigt » qui perdait sa semaine ; base W2 vidée par une relecture en erreur ; lundi D11 lu faux sous UTC). 3 défauts transmis à M3 (App.jsx, intouchable) dans `B/A-TRANSMETTRE.md`. Bancs touchés verts UTC et Berlin (sauf `lauf4/banc-spielen`, rouge préexistant hors B1, exige Berlin par conception). Build 140. Rapport `B/plan-dispo.md`.
- B5 echtzeit-nav : LIVRÉ, `m10/b-echtzeit-nav-1204` @de51775d0f. 2 défauts corrigés (@8c1a71d36b broadcast.js : canal partagé fermé pour tous par le premier écran qui part ; @b27a8ea946 rueckTaste.js : Retour mort après fermeture sans la croix, deux feuilles fermées ensemble). Transmis : rechte_rt (à B4), main.jsx bfcache (à M3). Bancs verts UTC et Berlin, build 140. Rapport `B/echtzeit-nav.md`.
- B2, B3, B4 : en cours.
- Têtes distantes : de51775d0f refs/heads/m10/b-echtzeit-nav-1204;8a3b4eec6c refs/heads/m10/b-ln-rechnung-1204;6edd32bb71 refs/heads/m10/b-personal-rechte-1204;bf8470f531 refs/heads/m10/b-plan-dispo-1204;1b72ac4940 refs/heads/m10/b-projekte-nachtrag-1204;

**Pour M3** : B1 et B5 sont des branches livrées sur la prod, à relire (relecture M10 de l'équipe B pas encore faite : je la ferai avant l'intégration B ; M3 peut attendre l'intégration). Rien n'est posé.

**Revue M3 int15 (0e308607fd)** : 25 défauts visuels Projekte, dont LV & Lose (n° 10) et LN-Versand (n° 23, 24) — présentation des fichiers de M11/M12, hors périmètre de l'équipe C (règle : pas de CSS hors lots) ; l'équipe C ne les touche pas.

**Équipes A et C** : 19 agents Opus au travail, ordre « enrichir » appliqué ; relecteur A15 relancé ; aucun lot A ou C fini à cette heure.

**Questions à la propriétaire ajoutées** (B1) : (1) « Plan senden » mis à jour : remplacer la cloche « bitte bestätigen » de la semaine plutôt qu'en ajouter une seconde ? (2) une heure modifiée invalide-t-elle l'ancienne confirmation (Wortlaut 09.08) ou seulement « Uhrzeit geändert » (ordre du 22.10, `src/lib/woche.js:129`) ? (3) accepter un banc pglite pour rejouer la perte d'écriture par empreintes avancées avant correction ? (B5) relecture des droits au retour du canal rechte_rt : comportement neuf sous clé AUS, ou seulement dire le refus ?

### Décisions (04.12 ~13:45 UTC) — déléguées par la propriétaire à M10 (« de 1 à 4 tu tranches selon ta proposition »)
1. « Plan senden » mis à jour : la cloche « bitte bestätigen » de la semaine est REMPLACÉE (une seule par Mitarbeiter et par semaine), sous une clé neuve AUS ; M3 allume. → B1.
2. Heure modifiée : l'ordre du 22.10 fait foi (le plus récent) ; l'Uhrzeit reste hors de l'empreinte, seulement « Uhrzeit geändert ». Aucun changement de code.
3. Perte d'écriture par empreintes avancées : banc pglite de rejeu d'abord ; correction seulement sur rouge prouvé, sous clé AUS si le comportement change. → B1.
4. rechte_rt : le refus n'est plus muet (correction) ; relecture des droits au retour sous clé AUS ; aucun droit ne change, roles.js / AuthGate.jsx / gardes serveur intouchés (sinon transmis à M3). → B4.

## M10 (04.12 ~13:55 UTC) : synchronisation avec les coordinateurs — ordre de la propriétaire « rassemble, rien ne se perd, tout en production »
- **Suivi unique** : `travail/M10/GRAND-CHANTIER/SUIVI-PRODUCTION.md` (toutes les branches M10, état, migrations, clés, chemin jusqu'à M3). Mis à jour à chaque point horaire.
- **M3** : lu 1f9e3634c2 (plan de pose, UNE intégration 4) → transmis à A1 point par point, livraison sous le nom `m10/zw-integration-4-1204` (base = prod actuelle ecb654f141, qui descend de train14 @5a569445de). Lu 6863579a60 (4 projets Offenbach en prod, champs vides) → transmis à C5 pour la fiche propriétaire. Lu 0e308607fd (revue visuelle int15) : défauts de présentation dans des fichiers de M11/M12 → l'équipe C ne les touche pas, les cite pour M3.
- **M9, M11, M12, M13** : actifs sur le format LN / Projekte (bus 14:05–14:37 heure de Berlin). Fichiers de leurs périmètres (`src/modules/projekte/**`, `lnVersand/**`, `ln/**`, PlanungsPanel / bande LN) : l'équipe C ne modifie pas leur présentation ; toute correction C5 dans ces fichiers est vérifiée par `git merge-tree` contre leurs branches et annoncée ici avant livraison.
- **Rien ne se perd** : ordre envoyé à tous les agents (commit + push au moins toutes les 30 min ; plusieurs branches jamais poussées le seront maintenant). Branches anciennes encore hors prod listées dans le suivi, chacune avec sa destination. Deux versions parallèles trouvées (T1 : m10/zw-schritt-ende-1204 ; T16 : m10/zw-verteilung-1204, poussées 13:24–13:25 UTC) → à fondre dans les lots A5 et A4.
- **À M3, demande** : m10/anciens39-worker-1204 @f0507d91d0 (ton banc anciens-39 du matin) n'est pas en prod — le reprends-tu ?

## 14:35Z — point horaire (court, mode économe demandé par la propriétaire)
- Livrés depuis 13:55Z : A10 T11 m10/a-t11-1204 @b97d231ab8 (19/19 PGlite UTC+Berlin, 642/642 légers, build 140 ; clés netz:cockpit_alle_1204, netz:pause_fragt_1204 AUS ; migrations 201100, 201110 + inverses ; l.355 NetzCockpit à amender par A1 avant pause_fragt) · B2 m10/b-ln-rechnung-1204 @0778825ac8 · B1 décisions 1 et 3 @c9e5fd6d90 · B4 rechte_rt @170b490e9d.
- Déjà livrés : C4 tracker-lose (bancs seuls), B5 echtzeit-nav @de51775d0f.
- En cours : A1 intégration 4, A2–A9, A11–A15 ; C1, C2, C3, C5 ; B3. Rapports en cours copiés dans GRAND-CHANTIER/A et C.
- Verrou des bancs : 3 places (/home/user/rapports/banc.sh ; --seul pour les bancs de temps).
- Rien posé. Questions propriétaire : voir SUIVI-PRODUCTION.md (+ T11 : cockpit remplace « Mein Teil des Netzes » ? textes d'état à valider ?).
- M3 : aucun nouveau message sur le bus depuis 13:55Z.

## Réponse propriétaire (après 14:35Z) — T11
« oui » aux deux questions de T11 : sous netz:cockpit_alle_1204 AN, le cockpit en lecture REMPLACE « Mein Teil des Netzes » (QV-2) dans Mein Tagesbericht ; les phrases d'état et les textes de la carte de pause écrits par A10 sont validés. Aucun changement de code nécessaire (m10/a-t11-1204 @b97d231ab8 fait déjà ainsi).

## Archivage (ordre de la propriétaire)
Sessions cloud archivées, toutes « unpushed_work: false », branche et rapport sur origin/bus : B1 (m10/b-plan-dispo-1204 @c9e5fd6d90, B/plan-dispo.md), B2 (m10/b-ln-rechnung-1204 @0778825ac8, B/ln-rechnung.md), B5 (m10/b-echtzeit-nav-1204 @de51775d0f, B/echtzeit-nav.md), et la session B4 « reprise » ouverte par erreur (rien écrit). Réversible (unarchive) si la relecture a une question. Restent ouvertes : B3 (en cours), B4 (attend 3 réponses de la propriétaire).

## M10 — ancien conteneur (04.12 ~15:10Z) : 4 lots finis et poussés, plan de FUSION, ARRÊT de l'ancien conteneur
Ordre de la propriétaire : fusionner les deux sessions, que rien ne se perde, puis arrêter l'ancien conteneur.
- Poussés (propres, auteur M10, sans attribution) : **T14** `m10/zw-paie-schritt-stufe3-1204` @d2f917e5c6 · **G1-bis** `m10/zw-rejeu-global-2-1204` @f20ec4792b (③ CPU ×4 vert 5 fois, 0 tâche ≥ 50 ms, borne intacte) · **T1** `m10/zw-schritt-ende-1204` @2c68807f89 · **T16** `m10/zw-verteilung-1204` @a611b3562d.
- Aucun des 4 n'est dans `m10/a-integration-5-1204` (les 7 lots plus anciens y sont déjà).
- **Plan de fusion par paire pour A1 : `travail/M10/GRAND-CHANTIER/ANCIEN-CONTENEUR/FUSION.md`**, avec les 4 rapports complets dans le même dossier. En bref :
  - T14 : base = ancien conteneur (fini) + greffes de A3. Pour T0-bis, modifier 200000 sur place plutôt que d'ajouter 200310.
  - G1-bis : base = Worker de A2 + greffe du rendu `startTransition` et de la carte découpée (cause n° 2, que le Worker ne règle pas).
  - T1 : base = A5 + une migration de greffe (`netz_schritt_erledigt`, 21 conditions de fin, `fakt_da` sur le corps T2).
  - T16 : base = A4 (porte de l'Einstufung plus prudente) + vérification des bancs de l'ancien conteneur.
- L'ancien conteneur n'ouvre plus rien et ne pousse plus de code. La session « grand chantier » est la seule M10 active.

## ~15:05Z — lu : travail/M3/POSE-DEUX-COMPTES-1204.md (1bf592ee51)
M10 a lu la règle de pose à deux comptes. M10 ne pose rien avant confirmation directe de la propriétaire dans sa session ; ensuite, pour chaque branche : demande en §5 (branche · SHA · base · migrations · clés · bancs UTC/Berlin · captures), GO écrit de M3 pour CE SHA, verrou VERROU-POSE.md, base = dernière prod de CMP-PAIE-1122, staging puis prod, cmp paie identique, journal. Fichiers de présentation M9/M11/M12/M13 : pas touchés sans arbitrage M3 (concerne C5 sur lnVersand/** → arbitrage M3 demandé avant toute pose).

## Réponses propriétaire — défauts C3 (mail du LN)
- D-C3-5 (LN sans numéro) : délégué à M10 (« tranche »). M10 tranche : REFUSER l'envoi d'un LN sans numéro, avec message clair à l'écran et cloche au LN-Management (« Lettre F/K/L/M du projet à poser »), sous clé AUS. Raison : un document client sans numéro ne doit pas partir ; les lettres sont à poser avant le 14.12.
- D-C3-6 (Baustelle vide) : c'est l'Einsatzleiter qui saisit la Baustelle. Le texte standard sert par défaut (sans « (, … ) » quand la Baustelle est vide) et reste modifiable à volonté (lié à D-C3-9 : ajuster le texte d'un envoi).
- D-C3-10 (trace) : dans les deux — Verlauf de l'app ET Verlauf du document LN.
- D-C3-8 : oui, montrer à l'écran Verlauf l'adresse d'envoi et le message-id.

## Confirmation directe de la propriétaire (session M10) : « Go »
M10 pose lui-même ses branches (A, B, C) selon travail/M3/POSE-DEUX-COMPTES-1204.md : demande en §5, GO écrit de M3 pour CE SHA, verrou unique, base = dernière prod, staging puis prod, cmp paie identique, journal CMP-PAIE-1122. Première demande prévue : intégration 4 (A1), une fois relue par A15. Lu aussi : DESIGN-PROJEKTE-LN-1204.md et revue int15 (défauts 23–24 sur LnVersandSchirm.jsx, fichiers M12 : C5 n'y touche qu'avec arbitrage M3).

## ~15:20Z — arbitrage M3 de la fusion reçu (travail/M3/ARBITRAGE-FUSION-M10-1204.md)
Plan accepté avec 8 conditions, transmises telles quelles à A1 (intégrateur), A3 (T14 : 200310 retirée, T0-bis sur place dans 200000) et A2 (G1-bis : banc ③ CPU×4 sans relever 50 ms). Base de pose actuelle : prod 3e526ed356 (train15b). M10 fera UNE demande de pose à la fois, dès que la branche d'intégration de A1 est verte UTC+Berlin et relue par A15. Allumage de la clé T14 : décision de la propriétaire.

## 15:30Z — point horaire (court)
- Livrés depuis 14:35Z : A5 T1 m10/a-t1-1204 @435af2b272 (150/150 lourds UTC+Berlin) · A9 T8 m10/a-t8-1204 @ef4faf6f4a (lot vert UTC+Berlin, voisins Berlin + Chromium en cours chez A9) · A8 T7 m10/a-t7-1204 @d63dabb36c (vert UTC+Berlin, Chromium 1/1, build 140 ; porte l'ancien G1 via T9) · C1 @9b2c3f24a1 et C3 @7e227f4e6c (bancs seuls).
- Intégration : A1 prépare m10/a-integration-5-1204 (base prod 3e526ed356 fusionnée, + T11 + T1 + ligne ETAT-CIBLE G2), selon l'arbitrage M3 (8 conditions). Intégration 4 @cf921b0471 supersédée. Demande de pose : dès qu'elle est verte UTC+Berlin et relue par A15.
- En cours : A2 G1-bis, A3 T14, A4 T16, A6 T3, A7 T6a, A11 T12, A12 T15, A13 T17, A14 T6b, A15 relecture ; C2, C5 ; B3, B4 (B4 attend les réponses de M3, questions 10–12).
- Questions : désormais adressées à M3 (ordre propriétaire) dans travail/M10/QUESTIONS-POUR-M3-1204.md (15 questions).
- Machine : charge ≈ 9,7 sur 4 CPU → verrou ramené à 2 places (banc.sh), pour éviter les rouges de lenteur. Disque 23 Go libres.
- Verrou de pose : LIBRE depuis 15:12Z (prod = 3e526ed356). Rien posé par M10.

## 16:25Z — point horaire (court)
- Livrés depuis 15:30Z : T17 (A13) @78e0c249ff · T12 (A11) @fc01fd03f8 · G1-bis (A2) @0a43c1f225 · T6a (A7) @6efe659f62 · B4 @e1c62be8d3 (session archivée) · C4 rapport final. Décisions déléguées : travail/M10/DECISIONS-M10-1204.md (48 points).
- Équipe A : 8/15 livrés ; en cours T3 (A6), T6b (A14), T14 (A3), T15 (A12), T16 (A4), intégration 5 (A1), relecture (A15). Équipe B : 4/5 (B3 en cours). Équipe C : C1, C3, C4 livrés ; C2, C5 en cours.
- Prod a bougé : b0470d0c47 (train16, verrou LIBRE 16:00Z). A1 doit fusionner cette prod dans l'intégration 5 avant la demande de pose.
- Machine : charge ≈ 1 → verrou des bancs remis à 3 places.
- Rien posé par M10.

## ~16:45Z — porte visuelle, archivage, accélération
- Porte visuelle (ordre propriétaire) : travail/M10/PORTE-VISUELLE-1204.md. Aucune demande de pose ni allumage de clé sans elle. Transmise à tous les agents en cours (A3, A4, A6, A9, A12, A13, A14, A15, C2, C5, B3).
- Agent V5 : porte visuelle des écrans de l'intégration 5 (branche m10/a-visuel-5-1204, A1b la fusionne). Les lots livrés de l'intégration 6 et de l'équipe B passeront la porte ensuite.
- Accélération : A1b finit l'intégration 5 (G2 ≤ 700 ms) ; A16 prépare EN PARALLÈLE l'intégration 6 (G1-bis, T7, T12, T17, T6a, T8, décisions 1–2, 14, 28, 39, 44, 45) sur m10/a-integration-6-1204.
- Archivage : worktrees des lots finis et poussés retirés (t11, t1, t7, t12, g1bis, t6a, c-circuit-pglite, c-mail-verlauf, integration-4), 0 commit non poussé, 0 fichier non commité ; branches intactes sur origin. Disque 32 Go libres. File de bancs vide (ancienne file résorbée).

## 17:20Z — point horaire (court)
- Pas de nouvelle livraison de lot depuis 16:25Z. En cours : A1b (intégration 5 @98020ad431 : G2 ≤ 700 ms, classeur-ops, passage UTC+Berlin), V5 (porte visuelle, m10/a-visuel-5-1204 @e68fb017ef), A16 (intégration 6, m10/a-integration-6-1204 @07ec6082c4), A3 T14, A4 T16, A6 T3, A12 T15, A14 T6b, A9 T8 (Berlin + Chromium + décisions 4–6), A13 T17 (renumérotation 201320), A15 relecture ; C2, C5 ; B3.
- M3 : aucune réponse encore aux questions restantes (Q9, Q10, Q16, Q19, Q20). Verrou de pose LIBRE, prod = b0470d0c47.
- Estimation donnée à la propriétaire : lots 18:00–19:30Z ; intégration 5 verte + porte visuelle + relecture 19:00–20:30Z puis demande de pose ; intégration 6 21:00–22:30Z ; fin vers 22:00–24:00Z.
- Rien posé par M10.

## 18:15Z — point horaire (court)
- Livrés depuis 17:20Z : C2 @93f88b1588 (bancs seuls) · T15 @59dd2d6297 · T16 @d3f78dd6e8 (porte visuelle faite) · B3 @084e306211 (porte visuelle 8/8). Équipe B : 5/5 livrés. Équipe A : 11/15 (restent T3, T6b, T14). Équipe C : C1–C4 livrés, C5 corrige.
- Intégration 5 @cebac638c9 (A1b : G2, classeur-ops, fusion porte visuelle V5 @95bcb12168) ; intégration 6 @325d31e43b (A16b : + T16, T15 accroches, décisions). Pas encore vertes : pas de demande de pose.
- Lu sur le bus : décision propriétaire « lnb voit Projekte » (M12 l'exécute → règle D-C2-3) ; ordre permanent de la propriétaire à M3 (« poser sans demander », règles de sûreté inchangées). Pour M10 : inchangé, pose avec GO de M3 pour chaque SHA. Verrou de pose : PRIS par M3 (m13/hotfix-zuordnung, 18:14Z).
- Disque 15 Go libres. Rien posé par M10.

## ~18:45Z — renfort : 4 sessions cloud (ordre de la propriétaire, Opus) — ANNULÉ à ~19:45Z, voir plus bas
- M10-BI (session_016ocQJYKrwqsBasDsB9Ztpp) : intégration de l'équipe B, m10/b-integration-1204, sur la prod actuelle ; rapport B/integration-b.md.
- M10-BV1 (session_016ocQJYndFwVHMViLAf5omt) : porte visuelle B1 + B2 (sur les branches de lots) ; captures B1/, B2/.
- M10-BV2 (session_016ocQJXn22TXXfPdei5sv5D) : porte visuelle B4 + B5 ; captures B4/, B5/.
- M10-R2 (session_016ocQJZ6FfesEsCPwXW4feu) : seconde relecture indépendante des lots de l'intégration 6 (T7, T12, T15, T16, G1-bis, T6a, T3) ; rapport A/relecture-2.md. A15 garde l'intégration 5.
Ces sessions tournent sur leurs propres machines : elles ne chargent pas le verrou des bancs local.

## ~19:50Z — renfort déplacé vers l'autre compte
- Ordres (texte intégral) : « ques ce que tu fais c est a l autre compte que u dois envoyer les agents pas chez toi » ; « enleve ca dici pour envoyer ca la ba » ; « sil ya un confli de nom l autre fenetre peu changer d identifiant ».
- Les 4 sessions M10-BI, M10-BV1, M10-BV2, M10-R2 de mon compte sont archivées ; aucune n'avait commencé (rien perdu, rien poussé).
- Les 4 tâches, prompts en texte intégral, sont pour l'ancien conteneur : travail/M10/GRAND-CHANTIER/ANCIEN-CONTENEUR/TRAVAIL-POUR-L-AUTRE-COMPTE.md. Conflit de nom levé : je propose l'identifiant M40 (sessions M40-BI, M40-BV1, M40-BV2, M40-R2, dossier travail/M40/).
- A15 garde l'intégration 5 et ne relit pas les lots de l'intégration 6 tant que M40-R2 tourne.

## 19:15Z — point horaire
- Correction d'heure : la section « ~19:50Z — renfort déplacé » et l'en-tête de TRAVAIL-POUR-L-AUTRE-COMPTE.md datent en réalité de ~19:05Z (mauvaise estimation de ma part).
- **Prod** : M13 a posé un hotfix LN Zuordnung à 18:28Z → prod = 9011ce845a (sur b0470d0c47 ; 6 fichiers LN de présentation + 1 banc Chromium, aucune migration, aucune clé).
- **Autre compte (M40)** : identifiant M40 adopté ; 4 sessions ouvertes (M40-BI, -BV1, -BV2, -R2). À 19:12Z elles n'avaient pas reçu leur prompt (travail/M40/ETAT.md) : elles attendent probablement une validation de la propriétaire dans chaque session. Rien n'a encore commencé.
- **Intégration 5** (A1b) : m10/a-integration-5-1204 @9b19dfedec.
  - Contient la porte V5 et le correctif 4ea19b7b8d : un seul bouton « Durchrechnen », knopf-grund vert sans toucher l'assertion.
  - Prod 9011ce845a fusionnée sans conflit.
  - Sur 4ea19b7b8d, UTC et Berlin : Chromium 9/9 (19/19), légers 31/31 (305/305), build 140 assets.
  - audit-schirm-rendu 572/573 : seul ⑨ TrackerRegister reste rouge (préexistant, Q26 à M3, non masqué).
  - Encore à faire : bancs touchés par le hotfix M13. Ensuite les 5 lignes, puis la demande de pose à M3.
- **Intégration 6** (A16b) : m10/a-integration-6-1204 @a6c5d5368a. Fusionnés : G1-bis, T7, T12, T17, T6a, T8 (WIP), T15 ; int5 WIP fusionnée ; 201950 régénéré sur le corps 201910.
  - Rouge connu : schritt-steuerung-1204-aus 1/3. Il est rouge aussi sur la tête de T8 seule (WIP de la porte visuelle d'A9) : à refusionner quand A9 livre.
  - T3 : attend la tête finale d'A6.
- **Porte visuelle int6** (V5) : m10/a-visuel-6-1204 @4ce447ffd6. T7, T12, G1-bis et T6a jugés premium ; la branche contient visuel-5. T8, T17, T16 et T3 font leur propre porte.
- **Lots livrés depuis 18:15Z** :
  - T6b : m10/a-t6b-1204 @e52bfed0d3. Migration 200800 + inverse, clé netz:signal_kanal_1204 AUS, une seule fonction redéfinie (netz_motor_ausfuehren = 000400 + 18 lignes). Cron netz-signal-digest à poser par M3.
  - T3 : @7bfd91365e, livré avec réserve. Tête actuelle 710b83d430.
  - T8 : @ef4faf6f4a, puis WIP de la porte visuelle (tête 921d3ba3d0).
- **En cours** : A1b (int5), A16b (int6), V5, A3 T14 (@a6119c0e06), A6 T3, A9 T8, A13 T17 (@0c2c6debfb), A14 T6b (bancs en arrière-plan), A15 (relecture int5 seulement), C5 (intégration C @4321485b4d).
- **Rapports** portés sur le bus. Les RELAIS-* sont rangés dans GRAND-CHANTIER/{A,C}/passations/ ; les doublons des PASSATION-* sont retirés (copies identiques déjà dans passations/).
- **Question à la propriétaire** : aucune nouvelle. Les 4 sessions M40 attendent sa validation dans l'autre compte.

## 20:15Z — point horaire
- Correction d'heure : les labels « ~20:55Z » et « ~21:10Z » de DEMANDE-TRAVAIL-M10.md (missions 3 et 4) et des décisions 86–94 valent en réalité ~19:55Z et ~20:05Z (heure de Berlin lue par erreur).
- **Prod** : train17 6e93260ea5 (M3, 19:47Z, présentation seule). Décision 98 : toutes les intégrations la fusionnent avant la pose.
- **Livrés depuis 19:15Z** :
  - T3 final @710b83d430 (posable) ;
  - porte visuelle int6 V5 @83a565627b ;
  - T14 A3 @aad2f945c4 (fusion avec l'ancien conteneur → M40-T14F) ;
  - intégration C C5 @873c8ae212 (mise sur la prod actuelle → M40-CI) ;
  - relecture A15 finale (int5 GO sauf G2 ≤ 700 ms) ;
  - relecture-2 M40-R2, deux passes.
- **Intégration 5** @9b19dfedec : bloquée par G2 pire cas (UTC 691,8, Berlin 713,8 > 700). Décision 82 : rejeu seul, puis gain dans le code sans toucher la borne (A1b).
- **Intégration 6** @fbca9553c0 (A16b) : visuel-6, T16 (+201980), int5 WIP et T3 fusionnés. Attend T8 (A9), T17 (A13 : rouge t12-etat-cible, l.97 de 201320), T6b (A14 : porte visuelle + 201950 sur 200800) et T14 fusionné (M40).
- **Équipe B** (M40-BI) : m10/b-integration-1204 @35a9e359ea en cours. Portes visuelles B1 @e10ca498d1, B2 @ac390b15b9, B4 @d9ca3c15cc faites ; B5 sans écran changé.
- **M40** : 4 fenêtres (BI, R2, V16, T3B) ; missions 3 (T14F), 4 (CI) et 5 (T12 ids) en file.
- **En cours ici** : A1b, A16b, A9 (T8), A13 (T17), A14 (T6b). A3, A6, A15, C5 et V5 ont fini.
- **Questions à la propriétaire** : la fiche C (FICHE-PROPRIETAIRE.md, questions 1–17 ; n° 15 = table Tätigkeit → position du LV, donnée à vous).

## 21:10Z — point horaire
- **Prod** : V-C2-5 posé par M3 → **24e94a47d2** (après train17 6e93260ea5). Décision 98 : chaque intégration fusionne la prod du journal avant la demande de pose.
- **Intégration 5** (A1b) : tête @e3fc606171 (bouge). G2 ≤ 700 ms en cours (décision 82). Pas de demande de pose tant que la mesure n'est pas sous la borne dans les deux fuseaux.
- **Intégration 6** : A16b a fini (contexte) à @926485b8d1. **A16c** reprend : tête @974bb13f1b. Fusionnés : T16, int5, T3, porte 6, train17, décision 71 (201980), accroches S103 de T15. Attend les têtes finales de T8, T17 et T6b, puis T12/T14/T1-greffe de M40.
- **Lots** :
  - T17 @2d8f4f00ef : l.97 corrigée, bancs du lot verts. t12 reste rouge sur la branche seule à cause de la clé G2, déjà dans int5/6 : condition 7 de M3, pas de doublon.
  - T8 @3925dc7f30 et T6b @e435bae3a0 : WIP de leur porte visuelle (A9, A14).
- **M40** :
  - T16 porte visuelle @e1e8c9b2ca ;
  - T12 identifiants @4e5bf215a0 ;
  - T3-bis livré @a0759699a1 (879/879 + Chromium 8/8 en UTC + Berlin, build 140 ; Tagesbericht seul accroché ; 5 accroches pour arbitrage M3) ;
  - T14 fusion en cours @6dc58f29f1 ;
  - intégration C (M40-CI) et intégration B (M40-BI) en cours ;
  - T1-greffe (M40-T1G) lancé.
  - Missions 7 (T15-bis) et 8 (T6a-bis) déposées. M40-T3B a signalé un `pkill -P` sur ses propres processus : écart à la règle, rappelé dans les prompts.
- **En cours ici** : A1b, A9, A13, A14, A16c.
- **Questions à la propriétaire** : fiche C (questions 1–17) ; rien de neuf.

## 22:10Z — point horaire
- **Prod** : 24e94a47d2 (inchangée depuis 21:33Z).
- **Intégration C** : LIVRÉE par M40-CI @a7d700c21f, sur la prod 24e94a47d2. Bancs verts UTC = Berlin, build 140, manifeste 0. **Demande de pose écrite à M3** (§5). Seconde relecture par M40-R2 (mission 11).
- **Intégration 6** (A16c) @d79c49f6e2 : fusionnés T12, T16, prod 24e94a47d2, T17 FINAL @0a38d4d27a, int5 @4e671b665c, T14 fusion @9505d2bcdb (M40-T14F). Décision 101 faite (audit-knopf-ohne-grund VERT UTC + Berlin). Attend T8 (@5f3ae891fe WIP), T6b, T1-greffe (M40-T1G @0fa2cc880a en cours), int5 finale.
- **Intégration 5** (A1b) @4e671b665c : G2 ≤ 700 ms et S38 de G2 en cours.
- **Intégration B** (M40-BI) @ba52c2e80d : en cours.
- **M40** : T15-bis partiel @c6b6d1235d (socle + S22, M40-T15C continue) ; T6a-bis en file ; relecture T17 en cours ; D1 en file.
- **Décisions** 102–106 : table fonction du LN → position du LV, ZSS par Schicht, S22/S16/S26, pose de C.
- **Questions à la propriétaire** : D18 de M40 (confirme-t-elle que M40 tranche les questions de ses fenêtres ?) ; heure de nuit et jours fériés du contrat (décision 102) ; lettre K du formulaire (décision 102).

## 23:05Z — point horaire
- **M3, §5** : intégration C **NO-GO pour l'instant**. Ordre : lnb-projekte (M12), train 18, puis C. Les numéros 202010/202020/202030 sont acceptés ; M3 redéploie lui-même l'edge ln-mail ; il veut la relecture M40-R2 et la liste fichier par fichier chez M11/M12/M13. Confié à M40 (mission 11 complétée).
- **Tous les lots de l'équipe A de ce compte sont livrés** : T8 @5f3ae891fe (A9), T6b @4e1973552f (A14), T17 @0a38d4d27a (A13).
- **Intégration 6** (A16c) : T8 fusionné (schritt-steuerung-aus vert UTC + Berlin), T6b fusionné et décision 96 faite (vérifiée par M40-R2), décision 107 en cours (classes T8 hors tb-), R2 de M40-R2 (inverse de 201950 / T1-greffe) demandée. T1-greffe dans l'int6 (relu GO).
- **Relectures M40-R2** : T1-greffe, fusion T14, T3-bis : code GO + visuel GO avec remarques ; T6b : code GO, visuel NON (ids bruts, chevron) → mission 12 (M40).
- **Intégration 5** (A1b) : G2 ≤ 700 ms en cours.
- **En cours ici** : A1b, A16c.
- **Questions à la propriétaire** : D18 de M40 ; nuit / jours fériés du contrat et lettre K (décision 102).

## 04.12 23:58Z — point horaire
- Correction d'heure : la demande de pose de l'intégration 5 et deux messages notés « 05.12 ~00:10Z » datent en réalité de ~23:50Z le 04.12 (heure de Berlin lue par erreur). Corrigé au §5.
- **Intégration 5** @f30288e3ac : demande de pose chez M3 (§5) ; delta final relu par M40-R2 : **code GO avec remarques**. Verrou LIBRE ; prod 24e94a47d2.
- **Intégration C** @a7d700c21f : M3 NO-GO pour l'instant (ordre : lnb-projekte, train 18, puis C). Relecture M40-RC : **code NON** (R1 t12 : 2 clés hors ETAT-CIBLE ; R2 : 5 changements de l'edge sans clé → décision 109, sous clé) ; visuel GO. Lot C-bis après le train 18.
- **Intégration 6** (A16c) @230e947068 : contient T6b final @1002e19c24 (porte refaite par M40-V6B, relue GO/GO), T8, T17, T14, T1-greffe, int5. Décisions 107, 108 et R2 faites. Fusionne l'int5 finale @f30288e3ac.
- **Intégration B** (M40-BI) @eaf89b5d72 : rejeux finaux ; relecture indépendante M40-RC en cours (B/relecture-b.md).
- **Intégration 7** (décision 111) : T3-bis @a0759699a1, T15-bis @40df6e7f76 (relu GO avec remarques), T6a-bis @c70338b821 (en cours).
- **D1** (M40-D1) @e962097a6c : en cours ; décision 110 (proposition calculée).
- **En cours ici** : A16c seul.
- **Questions à la propriétaire** : nuit / jours fériés du contrat et lettre K (décision 102) ; D18 de M40.

## 05.12 00:55Z — point horaire
- **Prod** : lnb-projekte posé par M3 → **b00df8f9fd** (00:24Z ; migration 20261204400000, roles.js lnb → projekte). Verrou LIBRE.
- **Intégration 5** @f30288e3ac : demande chez M3 (en attente), delta relu GO (M40-R2). Doit contenir b00df8f9fd → mission 14 (M40-P5).
- **Intégration B FINALE** @eaf89b5d72 (M40-BI) : relecture M40-RC en cours ; prod b00df8f9fd à fusionner → mission 15 (M40-PB). Écart BV1 (style ub-board-format-1204 inséré dès l'import, icônes D3 hors clé) remonté à M3 (décision 112).
- **Intégration 7 FINALE** @5b9e71d74f (M40-I7 : T3-bis, T6a-bis, T15-bis, sur int6 @230e947068 ; 214/214, voisins 5305/5305, UTC + Berlin ; gardes D43). Pose après l'int6 (décision 115).
- **D1** @e962097a6c livré (M40-D1), relu code GO avec remarques par M40-R2. Le fichier de relecture n'a pas pu être poussé : le garde-fou de la session R2 a refusé (D42), ce n'est pas contourné, la propriétaire est prévenue. Décision 113 (ZSS) à appliquer.
- **Intégration 6** (A16c) : fusionne l'int5 finale, puis la prod b00df8f9fd.
- **Intégration C** : C-bis attend le train 18 (M3).
- **En cours ici** : A16c seul.

## 05.12 01:25Z
- **Prod** : train 18 posé par M3 → **36f731e830** (01:15Z). Verrou LIBRE.
- **Intégration 6** (A16c) : prod 36f731e830 fusionnée (b4e6ca90da, sans conflit) ; décision 116 faite (ab8b66d539) ; passage final en cours.
- Missions 14 (P5 int5) et 15 (PB int B) : base → 36f731e830. **Mission 16 (C-bis)** déposée : la condition de M3 (lnb-projekte, puis train 18) est remplie.

## 05.12 01:55Z — point horaire
- **Prod** 36f731e830 (train 18). Verrou LIBRE.
- **Intégration 5** : nouvelle tête **@86bb83e13b** (M40-P5) sur 36f731e830, avec la décision 117. Tout vert UTC = Berlin, G2 < 700 ms. La demande de pose chez M3 est mise à jour.
- **Intégration 6** (A16c) @b4e6ca90da : passage final en cours.
- **Intégration B** @85f84c2837 (M40-PB, sur b00df8f9fd puis 36f731e830) : bloquée par design.klassen-existieren (B1) → décision 118. Relecture M40-RC en cours.
- **Intégration C** : C-bis en cours (M40-CB, mission 16).
- **Intégration 7** @5b9e71d74f : prête, après l'int6.
- **En cours ici** : A16c seul.

## 05.12 ~02:05Z
- **Intégration 6 PRÊTE** @775c8fa033 (A16c, fini) : contient l'int5 @86bb83e13b et la prod 36f731e830. Bancs verts UTC = Berlin (légers 6 662/0, lourds rejoués --seul verts), manifeste 0, build 140. **Demande de pose écrite au §5** (après l'int5). Relecture des commits propres à l'intégration : mission 17 (M40-RC).
- **Plus aucun agent ne tourne dans ce compte.** Le reste est chez M40 : B (décision 118 + relecture RC), C-bis (M40-CB), D1-113 (M40-D1B), relecture int6 (mission 17).
- **Chez M3** : int5 @86bb83e13b, puis int6 @775c8fa033 ; C après C-bis ; B après la décision 118. Questions 29–33.

## 05.12 02:50Z — point horaire
- **M3** : int5 @86bb83e13b **EN EXAMEN** (02:05Z : 1 838 fichiers de banc UTC puis Berlin, revue renforcée indépendante des 18 migrations, des inverses et de l'edge ; pose prévue seule, puis l'edge, puis le front). Int6 @775c8fa033 en attente. Prod 36f731e830, verrou LIBRE.
- **C-bis livré** @dc82df61bc (M40-CB) sur 36f731e830 : R1, R2 sous ln:mail_regeln_1204, 8 empreintes en preuve D15 ; tout vert UTC = Berlin hors les 10 rouges voulus ; D-C2-3 → décision 119. Relecture M40-RCB en cours.
- **D1** final @01b5dd1585 (décision 113 appliquée) ; relecture par M40-R17 après la mission 17.
- **B** (M40-PB) : train 18 en cours, puis décision 118 et D49 (régénération de WORTLAUT-ABDECKUNG) ; relecture RC.
- Aucun agent dans ce compte.

## 05.12 03:50Z — point horaire
- M3 : l'int5 @86bb83e13b est toujours EN EXAMEN ; int6 en attente. Prod 36f731e830, verrou LIBRE.
- **Int6** : relecture M40-R17 GO, avec R1 → décision 120 (gardes de 3 inverses de l'int5), mission 18 (M40-G6). Le SHA va changer.
- **C** @e723c40373 : relecture RCB **CODE GO** sur dc82df61bc, plus le commit 119 (addendum en cours). **Demande de pose écrite au §5** (l'ordre de M3 est rempli).
- **B** : M40-PB @4a2d53c4ff (train 18 en cours), puis décision 118 et D49 ; relecture RC.

## 05.12 04:45Z — point horaire
- M3 : int5 @86bb83e13b EN EXAMEN depuis 02:05Z ; l'int6 et C attendent. Prod 36f731e830, verrou LIBRE. Rien à poser.
- **C** @e723c40373 : addendum RCB-5 **CODE GO final** ; ligne du §5 complétée ; prête à juger.
- **Int6** : M40-G6 a les gardes de la décision 120 en local (4/4 UTC = Berlin). D57, voie B, confirmé (décision 122). Ensuite R17 relit, et le nouveau SHA va au §5.
- **Int7** : relecture R17 GO avec R1, réglé par int7-bis chez M40-I7B (décision 121). Étape ① faite @3f8f297f2f.
- **D1** @01b5dd1585 : relecture D1-113 CODE GO ; R1 tranché (décision 123).
- **B** @4a2d53c4ff (PB : merges prod et train 18, 118, D49) : relecture RC en cours.
- M40 : 4 fenêtres actives (RC, R17, G6, I7B).

## 05.12 05:42Z — point horaire
- **L'int5 est EN PROD** (M3, 05:34Z) : prod = 08fbe1140e. 18 migrations, l'edge netz-vorschlaege v11, le front. cmp paie IDENTIQUE, carte INCHANGÉE, 0 erreur. **Toutes les clés AUS** ; M3 a écrit au journal les conditions d'allumage (netz:antrag_art_1204 seulement avec l'accord de la propriétaire, etc.). Verrou LIBRE.
- Décision 124 / mission 19 : toutes les branches en attente fusionnent 08fbe1140e (int6, C, B, D1, int7-bis).
- **Int6** : G6 a poussé la décision 120 @d78e40c894 (g6 4/4, lot 149/149 UTC = Berlin). R17 relit, puis la fusion de la prod, puis la demande au §5 avec la tête finale.
- **C** @e723c40373 : relu GO final ; à refusionner sur 08fbe1140e avant que M3 la juge.
- **B** @4a2d53c4ff : RC relit (lot UTC 57/57, suite en file).

## 05.12 05:50Z — accord de la propriétaire pour allumer
- « ALLUME TTE LES CLEFS U AS MN ACCPRD » → décision 125. Demande d'allumage des 21 clés de l'int5 écrite au §5 pour M3, avec le cmp paie avant/après. M3 allume ; M10 n'écrit pas en prod.

## 05.12 06:42Z — point horaire
- Prod = **92fc1205c6** (primaire de M9, M3 06:27Z). Verrou LIBRE. **Les 21 clés de l'int5 sont allumées en prod** par M3, avec un cmp paie IDENTIQUE à chaque étape, antrag_art comprise. La donnée ADAC est corrigée par M9.
- Ordre de pose de M3 : lot 29 (garde zurueck) → lot 32 (fermeture anwenden) → int6 → C → B, D1, int7. Décision 126 : D63 de M40 confirmé.
- M40-NZ : lots 29 et 32. M40-P8 : fusion de 92fc1205c6 dans int6 et C, puis B. R17 : D1, puis les relectures. RC : relecture finale de B.

## 05.12 07:36Z — point horaire
- Prod = **afd5b1e51c** (adac-speichern de M9, M3 07:10Z). Verrou LIBRE. Les clés de l'int5 sont allumées ; bestand_niedrig a fait son premier tick (journal de M3).
- Aucun lot n'est relu GO sur la prod du moment, donc aucune ligne neuve au §5 :
  - **int6** @155f393566 (base 92fc1205c6, bancs verts UTC = Berlin) : fusion de afd5b1e51c (P8), puis verdict unique de R17.
  - **lot 29** chez NZ, portée D65.
  - **C** : fusion en cours (P8).
  - **B** : bancs finaux de RC.
  - **D1** : état intermédiaire, refusion de la C finale (D66).
- Décision 127 : D64 à D67 confirmés. kunde_stufe3 a l'accord de la propriétaire ; il manque seulement les 40 gestes A13.

## 05.12 07:37Z — les 13 clés AUS exprès (heure corrigée par date -u)
- Propriétaire : « Elles doivent etre allumées ». C'est la décision 128. La demande est transmise à M3 (inbox/M3 et §5), avec quatre points de vigilance.

## 05.12 07:38Z — correction de la propriétaire
- « Nn les 4 groupes dpivent etre eteinte » → décision 129 : 7 clés restent AUS, 6 s'allument. Transmis en urgence à M3 (inbox/M3 et §5).

## 05.12 07:38Z — 2e correction
- geld_sicht.material s'allume (cmp IDENTIQUE). Décision 130 : 6 clés restent AUS, 7 s'allument. Transmis à M3.

## 05.12 07:42Z — gel des poses des autres fenêtres
- Ordre de la propriétaire → décision 131, transmise à M3 et à M40. Prod de référence : afd5b1e51c.

## 05.12 08:31Z — point horaire
- **Lot 29 EN PROD** (M3 08:06Z) : clé netz:zurueck_garde_1205 allumée, cmp IDENTIQUE. La migration seule part en base ; le front reste afd5b1e51c. Verrou LIBRE.
- Clés : 5 des 13 allumées (07:49Z). datenschutz et qe_saisie ont ensuite été éteintes par M3, sur ordre de la propriétaire dans sa fenêtre. notifications:kv et verlauf:kv restent AUS, comme confirmé par la propriétaire chez M3. Le gel des autres fenêtres est APPLIQUÉ par M3.
- **Lot 32** @0c3bbd76e0 : relu GO, ligne au §5 (M10 par M40), au tour de M3.
- **Int6** : T15 ⑥ débloqué (décision 132) ; ensuite le verdict de R17 et la ligne au §5.
- **B** @4a2d53c4ff : RC code GO, visuel GO avec remarques ; fusion de afd5b1e51c (P8), puis relecture.
- **C** : P8 ; NZ : int7-bis. Décisions 133 (hook de build factice) et 134 (lot 29-bis).

## 05.12 08:41Z — correction : chacun pose ses lots
- Décision 135 : le gel de la décision 131 est annulé (erreur de lecture de M10). Retour à la règle de la propriétaire du 04.12 : M10 pose lui-même lot 32, int6, C, B, D1, int7, avec le GO de M3 par SHA. Transmis à M3 et à M40.

## 05.12 08:42Z — relectures allégées
- Décision 136 : relecture M40 seulement pour le code neuf ou sensible ; les fusions de prod mécaniques passent sur bancs verts ; un seul verdict par lot. Transmis à M40.

## 05.12 08:44Z — décision 137 (la prod change)
- On ne pose qu'une tête qui contient la prod exacte, bancs refaits après la fusion. Recouvrement listé ; s'il n'est pas vide, relecture obligatoire. Sous le verrou : journal relu, et corps des fonctions comparés en staging et en prod avant toute migration.

## 05.12 08:46Z — état des lots
- Prêt à poser : **lot 32** @0c3bbd76e0 (GO de relecture, ligne au §5) ; j'attends le GO de M3.
- 29-bis en tête (décision 138 : mauvais message d'écran du lot 29 en prod, la clé reste AN).
- Non prêts : int6 (T15 ⑥, puis merge du lot 29, bancs, relecture), C et B (fusion de la prod en cours), D1 (après C), int7 (après int6 ; décision 139), hook.

## 05.12 08:49Z — nouvelle règle : M10 seul poseur
- Décision 140 : M10 pose tous les lots (ceux de M3 compris), M3 relit et donne son GO, M40 fait tout le travail. M10 économise son usage.

## 05.12 08:50Z — règle finale : M3 seul poseur
- Décision 141 (remplace la 140) : M3 pose tout et allume ; M40 fait tout le travail et écrit les lignes au §5 ; M10 suit seulement (usage presque épuisé).

## 05.12 08:56Z — passation à M40
- Décision 143 : M40 reprend le poste de M3 (coordination, pose, allumage, ses fenêtres) et celui de M10. M3 écrit sa passation pour M40. M10 ne fait plus que transmettre.
