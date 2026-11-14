# TRI paiea39 — 94 branches (fix/, feat/, hotfix*, claude/, ext/, audit/, k3/ et autres) · LECTURE SEULE

Références : PROD = coord/train-ecrans-5 @86cba9abef ; 39 = a/train39b-1113. Auteur : M3.paiea39, 14.11.2026.

Méthode (git seul, aucune fusion, aucun commit de code) : pour chaque branche, les commits hors prod (`git rev-list --no-merges 86cba9abef..tête`), un commit = une fonction. Pour chaque commit, les lignes AJOUTÉES (> 20 caractères) dans les fichiers d'app (src/ et supabase/ hors tests, hors json) sont cherchées dans le même fichier en PROD.
- Seules les lignes de CODE comptent (commentaires retirés : //, /*, *, --), et seulement celles encore présentes à la TÊTE de la branche (une 1re version remplacée plus loin dans la même branche n'est pas une fonction à reprendre).
- **DÉJÀ** : ≥ 90 % des lignes de code ajoutées sont, à l'identique, dans le même fichier en PROD ; preuve = `fichier:ligne` en PROD.
- **DÉJÀ (réécrit)** : moins de 90 % à l'identique, mais ≥ 90 % en comptant les lignes réécrites (ressemblance ≥ 0,8 avec une ligne du même fichier en PROD) ; preuve = `fichier:ligne (réécrite)`. À confirmer d'un coup d'œil si l'on veut être strict.
- **REPRIS** : tout le reste. La colonne dit combien de lignes manquent par fichier, la taille (+lignes), et ce qu'exige la reprise sur la tête du jour (clé AUS si écran/droit/paie, jeton, migration, écran à vérifier). Une ligne absente peut aussi être une ligne RÉÉCRITE plus tard en prod : un REPRIS à fort taux est d'abord à relire contre la prod, pas à reposer tel quel.
- **pas de fonction** : commit sans fichier d'app (bancs, scripts, docs, artefacts).
- Exceptions refusées par le propriétaire (vidéo, Urlaub au prorata AD-4, 030100, T45, R1 / kvs:lohnsaetze / Q1 / Q4) : rien trouvé sous ces noms dans ces 94 branches, sauf `feat/qcm-los-q1` (« LOS-Q1 QM je Besuch »), signalé en tête de sa section : il ne faut pas le reprendre si c'est le Q1 refusé.
- Branches du 09 au 14.11 : AUCUNE dans cette liste (la plus récente date du 08.11).
- Aucun nom de personne ni montant : les messages de commit sont recopiés après retrait des noms et des montants.

## Synthèse par branche (récent d'abord)

| date | branche | tête | ce que ça fait (en clair) | fonctions | DÉJÀ | REPRIS | pas de fonction | bilan |
|---|---|---|---|---|---|---|---|---|
| 2026-11-08 | claude/ma-design-3 | 4e9b810410 | Écran Material du salarié refait à l'identique de la maquette ; barre du bas et Profil préparés mais pas branchés. | 3 | 0 | 2 | 1 | à reprendre |
| 2026-11-07 | k3/deploy-t24-sansdroits | 6130a5d243 | Rien pour l'utilisateur (artefacts du train 24 sans droits). | 1 | 0 | 0 | 1 | rien d'app |
| 2026-11-06 | k3/deploy-t24 | 0d22f5f105 | Train 24 : Ist après minuit daté du jour vécu (paie), juge des fichiers (montants, pièces d'autrui), juge du contenu conf2/conf, kit de pose des droits. | 15 | 7 | 0 | 8 | tout en prod |
| 2026-11-06 | claude/serene-cray-0ys45e | 49cd96feaf | Accélérations (changement de mois Lohn, Diagnose, menu Dispo), thème appliqué au démarrage, contrôles de statut en base préparés, refonte visuelle « canvas v32 » des écrans Lohn, LN et Personal. | 50 | 30 | 5 | 15 | partiel |
| 2026-11-05 | claude/refonte-frontend-2026 | 57fdde804b | Rendu visuel : en-têtes de module, Wochenplan, Bereiche et barre du téléphone (forme seulement). | 1 | 0 | 1 | 0 | à reprendre |
| 2026-11-05 | audit/train17 | 217d54cc3e | Ancres d'écran pour les contrôles ; le thème, la taille et la police de l'appareil appliqués dès le démarrage et après reconnexion ; double clic en Dokumentation sans pièce orpheline ; nouvel avis quand une Freigabe de paie est rétablie ; propositions d'organisation dédoublonnées ; motif du refus Kraftstoff au journal. | 8 | 5 | 3 | 0 | partiel |
| 2026-11-04 | audit/vorschlag-g4a-tote-tabellen | 8d2a403534 | PROPOSITION : retirer l'accès anon/authenticated à 11 tables-copies inutilisées. | 1 | 0 | 1 | 0 | à reprendre |
| 2026-11-04 | audit/vorschlag-g4a-leerstand | 1a359e9279 | PROPOSITION : la Statistik compte une maison sans occupant comme Leerstand. | 1 | 0 | 1 | 0 | à reprendre |
| 2026-11-04 | audit/vorschlag-d16-zuschlag-basis | 8811bcbee9 | PROPOSITION non décidée : calculer les Zuschläge en % sur le Grundlohn et non sur le taux avec supplément de fonction (paie). | 1 | 0 | 1 | 0 | à reprendre |
| 2026-11-03 | hotfix/safari-update | 0b2de44b0f | Après un déploiement, l'app ouvre la nouvelle version dans tous les navigateurs (Safari). | 2 | 1 | 0 | 1 | tout en prod |
| 2026-11-02 | fix/rouges-base-fb11ad9 | aba4af3260 | La vue empruntée ne montre plus le motif d'absence d'autrui. | 3 | 0 | 1 | 2 | à reprendre |
| 2026-11-01 | feat/r3638-zeile-d | ae0d95d5e5 | Chantier technique : liste d'autorisation du gardien pour la coupure du blob, miroir des réglages AZK. | 7 | 0 | 5 | 2 | à reprendre |
| 2026-11-01 | feat/r3638-zeile-c | e66c82e88d | Chantier technique : coupure du stockage « blob » par domaine (passage aux lignes). | 4 | 0 | 2 | 2 | à reprendre |
| 2026-10-31 | fix/r3636-lohnkosten | 77bbe3f0c2 | Le dépôt Lohnkosten ne réinterroge plus le serveur à l'ouverture. | 1 | 1 | 0 | 0 | tout en prod |
| 2026-10-31 | fix/r3636-g | f1ee7827b6 | Le dépôt Lohnkosten ne réinterroge plus le serveur à l'ouverture. | 2 | 1 | 0 | 1 | tout en prod |
| 2026-10-31 | fix/d15-testkonten-bezug-null | 07c3c9c2ff | Liste chiffrée sans lien de compte = non vérifiée (pas de candidat). | 1 | 1 | 0 | 0 | tout en prod |
| 2026-10-31 | feat/umzug-u9-rest-r3636 | 791e7301ec | Rien hors prod (déjà fusionnée). | 0 | 0 | 0 | 0 | aucun commit hors prod (déjà fusionnée) |
| 2026-10-31 | ext/train-r363.6 | e4ed05b716 | Le dépôt Lohnkosten ne réinterroge plus le serveur à l'ouverture. | 3 | 1 | 0 | 2 | tout en prod |
| 2026-10-30 | fix/w1b-ma-projektion | 80fbf9a7f5 | Le salarié ne voit que ses propres conf, ist, unterkunft ; le miroir suit le compte. | 4 | 1 | 3 | 0 | partiel |
| 2026-10-30 | fix/ma-schutz-mitarbeiter | fbbecbd607 | Protection des données du salarié (vues limitées) et modification du LN par le Sakra en nouvelle version. | 13 | 0 | 6 | 7 | à reprendre |
| 2026-10-30 | fix/ma-au | c051df0b05 | Le salarié envoie son AU après coup ; Krankmeldung hors ligne sans fichier. | 2 | 0 | 2 | 0 | à reprendre |
| 2026-10-30 | fix/luecken-statistik | 1f5e507515 | Statistik : salaire inconnu dit, trimestre, marge ; choix de période dans le cockpit GF. | 5 | 0 | 2 | 3 | à reprendre |
| 2026-10-30 | fix/luecken-fehlertexte-k1b | 12e5634f06 | Erreurs de lecture signalées partout ; messages d'erreur en allemand (suite : Unterkunft, LN). | 10 | 1 | 8 | 1 | partiel |
| 2026-10-30 | fix/luecken-fehlertexte-k1 | e033ecc896 | Erreurs de lecture signalées partout ; messages d'erreur en allemand ; listes « non chargé ». | 5 | 1 | 3 | 1 | partiel |
| 2026-10-30 | fix/luecken-dokumente | 92ba0aa9e5 | Documents : refusé → nouvelle version ; dossier lit le LN numérique ; garde serveur. | 5 | 0 | 4 | 1 | à reprendre |
| 2026-10-30 | fix/luecken-datencenter | 49eef180a9 | Datencenter ne lit que les sources des catégories visibles ; journal de suppression. | 3 | 0 | 2 | 1 | à reprendre |
| 2026-10-30 | fix/luecken-aufgaben | 5154555a8a | Nachträge modifiables/annulables ; rappel de Frist après le premier geste ; planbar. | 7 | 0 | 3 | 4 | à reprendre |
| 2026-10-30 | fix/koll-rest | ccf32e92bd | Écriture par entrée (et non le magasin entier) pour material, fuelreq, unterkunft, conf2, ln. | 4 | 0 | 1 | 3 | à reprendre |
| 2026-10-30 | fix/k3-waechter-server | a1bd382c70 | Cloches de surveillance liées au droit côté serveur ; montants manquants affichés « non visibles » au lieu de zéro. | 10 | 1 | 7 | 2 | partiel |
| 2026-10-30 | fix/k3-sperre-failclosed | de6bf0a54f | Verrous fermés en cas de doute (une seule règle) ; un seul endroit pour le taux horaire Büro ; question à l'export Büro ouvert. | 8 | 0 | 6 | 2 | à reprendre |
| 2026-10-30 | fix/k3-reparatur-freigabe | adbc7bd386 | Fuhrpark : Freigabe de réparation par la GF avec un droit propre, et autres constats Fuhrpark. | 7 | 0 | 6 | 1 | à reprendre |
| 2026-10-30 | fix/k3-ma-dokumente | c0c59ef82c | Mes documents : suppression avec confirmation, erreurs en allemand, compte sans dossier, erreurs photo. | 4 | 1 | 3 | 0 | partiel |
| 2026-10-30 | fix/k3-ma-antraege | f46eb0af62 | Le salarié envoie son AU après coup, Krankmeldung hors ligne sans fichier ; retrait de demandes, motif, question en retour. | 5 | 0 | 5 | 0 | à reprendre |
| 2026-10-30 | fix/k3-fg-ma | 7677639ae4 | Fahrgemeinschaft : le chemin « Fahrten » atteint le salarié ; pas plus de places que de sièges ; une cloche par geste. | 3 | 0 | 3 | 0 | à reprendre |
| 2026-10-30 | fix/k3-abwesenheit-rest | e1479be45e | Cloches d'entretien, année du compte nommée, « pris selon le registre » à l'édition, expiration du report sans écran ouvert. | 5 | 0 | 3 | 2 | à reprendre |
| 2026-10-30 | fix/k1-urlaub-jahreswechsel | b621430c68 | Passage d'année de l'Urlaub : le formulaire calcule le report avec les mêmes faits. | 4 | 0 | 4 | 0 | à reprendre |
| 2026-10-30 | fix/cockpit-k4-k26-notation-projektion | eea145405b | Dispo voit Notation sans le rapport de prise de position. | 2 | 0 | 1 | 1 | à reprendre |
| 2026-10-30 | fix/cockpit-k4-k05-plan-schreiben | 332ce27609 | Seul qui a le droit d'écrire le plan peut écrire le Wochenplan (WIP, migration + banc). | 3 | 0 | 1 | 2 | à reprendre |
| 2026-10-30 | fix/cockpit-k23-kachel-luecke | 2892a16e9c | Statistik/projets : salaire inconnu dit, trimestre, marge ; tuiles GF « non mesuré » au lieu d'un 0 vert. | 4 | 0 | 2 | 2 | à reprendre |
| 2026-10-30 | fix/cockpit-k11-schichtglocke | 1db3e476be | Cloche de Schicht sans cible : plus de Bestätigen/Ablehnen, seulement « ouvrir dans le plan ». | 1 | 0 | 1 | 0 | à reprendre |
| 2026-10-30 | fix/cockpit-k10-korrektur-grund-lnf | 69895d6570 | Dialogue de correction LN : liste des motifs de refus. | 1 | 0 | 1 | 0 | à reprendre |
| 2026-10-30 | fix/cockpit-k10-kompass-name-lnf | 5598a160c1 | Kompass : les LN d'autres semaines ne sont plus signalés « sans affectation ». | 2 | 0 | 2 | 0 | à reprendre |
| 2026-10-30 | fix/cockpit-k10-kompass-name | 1ff24099c1 | Kompass : les LN d'autres semaines ne sont plus signalés « sans affectation ». | 2 | 0 | 2 | 0 | à reprendre |
| 2026-10-30 | fix/cockpit-k09-anfordern-name | 7564d176b3 | Radar « qui n'est pas planifiable » : chaque bouton « Dokument anfordern » nomme son document. | 2 | 0 | 1 | 1 | à reprendre |
| 2026-10-30 | feat/sakra-ln-aendern | f69c47201d | Le chef de chantier (Sakra) modifie le LN de son chantier en créant une nouvelle version. | 7 | 0 | 3 | 4 | à reprendre |
| 2026-10-30 | feat/qcm-pa1 | 9642d99804 | Quatre corrections de droits et de refus (K09/K26). | 4 | 0 | 3 | 1 | à reprendre |
| 2026-10-30 | feat/qcm-p1 | 0f9e1de2c1 | « offen » en orange (rouge réservé au refus) ; lecture de présence séparée de l'écriture ; démarrer sur le Wochenplan (choix du profil) ; courrier interne. | 7 | 0 | 6 | 1 | à reprendre |
| 2026-10-30 | feat/qcm-nb1 | 429fff8032 | Trois migrations de garde, description et motif obligatoires. | 3 | 0 | 3 | 0 | à reprendre |
| 2026-10-30 | feat/qcm-m2 | f7c48f8e4c | Les saisies hors ligne périmées ne partent plus à l'aveugle ; carte « Heute » pour une entrée simple. | 2 | 0 | 2 | 0 | à reprendre |
| 2026-10-30 | feat/qcm-m1 | 42657836eb | Le point de départ modifié par le salarié est annoncé à Kraftstoff et Dispo ; jours de bureau propres ; une absence refuse les Einsätze futurs. | 3 | 0 | 3 | 0 | à reprendre |
| 2026-10-30 | feat/qcm-los-u1 | b426bc02b4 | Absences : colonne Resturlaub (avec le droit de voir l'Urlaub) et autres colonnes. | 1 | 0 | 1 | 0 | à reprendre |
| 2026-10-30 | feat/qcm-los-q1 | e7660513e3 | QM : une visite = une liste de travail et une cloche propre pour les nouveaux écarts. | 1 | 0 | 1 | 0 | à reprendre |
| 2026-10-30 | feat/qcm-los-l2 | 0d1ef73e28 | Boîte LN selon les décisions du propriétaire. | 1 | 0 | 1 | 0 | à reprendre |
| 2026-10-30 | feat/qcm-los-l1 | d8fd3d7fa5 | LN : versions et signature, LN suivant, archivage de toute la chaîne. | 2 | 0 | 2 | 0 | à reprendre |
| 2026-10-30 | feat/qcm-los-d2 | acb7f21446 | Chaînes LN périmées listées (pas recopiées) ; notes des cases qui changent de semaine ; recopie des seules lignes vides ; identité des personnes par étapes. | 5 | 0 | 4 | 1 | à reprendre |
| 2026-10-30 | feat/qcm-los-b2 | ae41f1e894 | Büro : chevauchement refusé (écran et serveur) ; question au chantier. | 2 | 0 | 1 | 1 | à reprendre |
| 2026-10-30 | feat/qcm-los-a2 | ef62e49564 | Nachträge : verrou, annulation, garde serveur, corbeille ; loyers. | 2 | 0 | 2 | 0 | à reprendre |
| 2026-10-30 | feat/qcm-los-a1 | 3074351c06 | Geld/Statistik : budget restant, Lohnkosten à la clôture du mois, avertissements. | 1 | 0 | 1 | 0 | à reprendre |
| 2026-10-30 | feat/qcm-g1 | 48a53638f6 | Champs obligatoires (Frist à la décision, Termin à l'attribution, numéro de facture), tuiles de chiffres par service, détection des répétitions. | 8 | 0 | 5 | 3 | à reprendre |
| 2026-10-30 | feat/lohn-einstellungen-panel | ebf2bd5bd9 | Panneau des réglages de paie : Zuschläge en % ou par heure, date de validité, aperçu, confirmation. | 3 | 0 | 3 | 0 | à reprendre |
| 2026-10-29 | fix/r355-k3-s03 | 9f1ec3470c | Classe de données de la table des quittances (contrôle interne). | 1 | 0 | 1 | 0 | à reprendre |
| 2026-10-29 | fix/r355-k3-ext32 | 003ee6bb48 | Rien pour l'utilisateur (outils). | 0 | 0 | 0 | 0 | aucun commit hors prod (déjà fusionnée) |
| 2026-10-29 | fix/k4-alt-s03 | 96b3e2be73 | Rien pour l'utilisateur (outil). | 1 | 0 | 0 | 1 | rien d'app |
| 2026-10-28 | fix/r34-lohn-g1 | 057e346d68 | Nachweis : les lignes s'additionnent au total. | 1 | 0 | 1 | 0 | à reprendre |
| 2026-10-28 | ext/train-r355-gehilfe | f683bb766d | Rien pour l'utilisateur (outils du train). | 1 | 0 | 0 | 1 | rien d'app |
| 2026-10-28 | ext/kasten-hinweise-2 | d8b097b181 | Champ de saisie : Échap annule visiblement la saisie. | 1 | 0 | 1 | 0 | à reprendre |
| 2026-10-28 | ext/kasten-hinweise | add19ca856 | Wochenplan : un avertissement dans la case quand l'adresse est incomplète (rue manquante). | 2 | 0 | 2 | 0 | à reprendre |
| 2026-10-27 | fix/w4-rls-gesundheit | 07e57a6c8d | Santé : AU et documents médicaux visibles par le salarié lui-même et le droit santé ; Verlauf sans écarts en centimes sans droit montants. | 4 | 3 | 0 | 1 | tout en prod |
| 2026-10-27 | fix/w4-lesen | 3964ebb2dd | Lecture des domaines Lohn débloquée selon les droits, motifs de verrou précisés. | 2 | 0 | 1 | 1 | à reprendre |
| 2026-10-27 | fix/w3-menues-taux | d95230accf | Conditions sur téléphone : pas de ligne pour une fonction sans taux propre. | 1 | 0 | 1 | 0 | à reprendre |
| 2026-10-27 | fix/w2-rls-tbz-2 | c0962fa5f6 | Un salarié n'affecte que ses propres justificatifs de carburant. | 1 | 0 | 1 | 0 | à reprendre |
| 2026-10-27 | fix/w2-kv3 | f64073164f | Miroirs en tables (unterkunft, material, ist, warueck, fuelwk) derrière interrupteur AUS. | 5 | 1 | 4 | 0 | partiel |
| 2026-10-27 | fix/stundenkonto-vertrag | c44003a2de | Stundenkonto selon le contrat : Soll = heures hebdo contractuelles datées, tenues par le Lohn ; droit de saisie. | 3 | 1 | 2 | 0 | partiel |
| 2026-10-27 | fix/r34-material-knopf | f196b19c59 | Material : « Transférer » grisé avec explication sans droit d'écriture Material. | 1 | 0 | 1 | 0 | à reprendre |
| 2026-10-27 | fix/r33-modul-unterkunft-fuhrpark | f196b19c59 | Material : « Transférer » grisé avec explication sans droit d'écriture Material. | 1 | 0 | 1 | 0 | à reprendre |
| 2026-10-27 | fix/r32-rls-felder | bdfd1ef556 | Côté serveur, chaque profil ne lit que les champs autorisés (qualis, antraege, rechnungzuordnung, ln). | 9 | 7 | 0 | 2 | tout en prod |
| 2026-10-27 | fix/r32-basis-gruen | aa3e7651e6 | Intégration Release 3.2 (verrou de lecture × projection par champ × droits). | 1 | 0 | 1 | 0 | à reprendre |
| 2026-10-27 | fix/r31-kosten-inventar-backticks | 6b0a972978 | Correctif de build (commentaire CSS) — rien de visible. | 1 | 1 | 0 | 0 | tout en prod |
| 2026-10-27 | fix/r31-css-responsive-gesamt | 8e376e27a5 | Grands écrans : texte et menu grandissent au-delà de 1600 px ; cockpit et tuiles mieux alignés. | 12 | 3 | 8 | 1 | partiel |
| 2026-10-27 | fix/abwesenheit-wirkung | 58030daed5 | Les effets d'une absence approuvée regroupés en une seule fonction (téléphone, plan, etc.). | 1 | 0 | 1 | 0 | à reprendre |
| 2026-10-24 | hotfix-plan-senden-ux | f3ed775a8f | Planification silencieuse ; l'envoi est un geste unique de l'Einsatzleiter. | 4 | 0 | 3 | 1 | à reprendre |
| 2026-10-24 | d2-uk-typ | 98ab136f18 | Unterkunft : le menu « Typ » disparaît du formulaire et de la carte. | 1 | 0 | 1 | 0 | à reprendre |
| 2026-10-24 | correctif-rejouabilite-migrations | 4eecde5f7d | La série de migrations se rejoue de zéro sans erreur (outil de base, pas d'écran). | 1 | 0 | 1 | 0 | à reprendre |
| 2026-10-23 | hotfix/anmeldung-speicher-voll | c61cf83a8c | Connexion refusée à tort (« service gesperrt ») quand le stockage du navigateur est plein. | 1 | 0 | 1 | 0 | à reprendre |
| 2026-10-23 | hotfix-lohn-pruefen | 61bf52041b | Paie : qui voit sans écrire ne peut plus modifier les taux ; écriture bloquée résolue depuis le bandeau ; refus au rejeu dit. | 7 | 1 | 4 | 2 | partiel |
| 2026-10-22 | cpu/plan-woche-schreiben-schneller | 15945679ab | Le plan de la semaine n'est plus réécrit quand rien n'a changé (moins de charge serveur). | 3 | 1 | 0 | 2 | tout en prod |
| 2026-10-22 | bugs947/integration | 15945679ab | Le plan de la semaine n'est plus réécrit quand rien n'a changé (moins de charge serveur). | 3 | 1 | 0 | 2 | tout en prod |
| 2026-10-15 | app-coord | ee35522493 | Le premier affichage d'un Aushang (avis) est inscrit au journal, comme les autres gestes du module. | 1 | 0 | 1 | 0 | à reprendre |
| 2026-10-12 | hotfix-prod-bestaetigung-5 | 1ba3621fac | Comme -4 (dernière de la série hotfix Bestätigung). | 6 | 4 | 2 | 0 | partiel |
| 2026-10-12 | hotfix-prod-bestaetigung-4 | ba968e680c | Comme -3 (suite de la série hotfix Bestätigung). | 5 | 4 | 1 | 0 | partiel |
| 2026-10-12 | hotfix-prod-bestaetigung-3 | 7a26c77e20 | Comme -2, plus le panneau de saisie à la place. | 4 | 3 | 1 | 0 | partiel |
| 2026-10-12 | hotfix-prod-bestaetigung-2 | 8bfc7b6d70 | Comme -1, plus : les décisions quittent la liste et se lisent dans « Entschieden ». | 3 | 2 | 1 | 0 | partiel |
| 2026-10-12 | hotfix-prod-bestaetigung | ee6b41ebe3 | Bestätigung : l'Einsatzleiter qui confirme à la place n'attend plus sa propre validation ; nom confirmé vert dans la mosaïque. | 2 | 2 | 0 | 0 | tout en prod |
| 2026-10-07 | josan-band-chic | b28a616c8c | Référence non posée : la bande Josan redessinée (Wochenplan). | 1 | 0 | 1 | 0 | à reprendre |

## Détail : une ligne par fonction

### claude/ma-design-3 @4e9b810410 (2026-11-08) · base prod d74040e7a0 · 3 commit(s) hors prod
En clair : Écran Material du salarié refait à l'identique de la maquette ; barre du bas et Profil préparés mais pas branchés.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| claude/ma-design-3 | MA-DESIGN-3 · Material (Mitarbeiter) à l'identique de la maquette | MqIc.jsx, MaterialMaBereich.jsx, MaterialScan.jsx +1 | REPRIS | 26e7af29ae : +513 lignes de code, 25 identiques et 55 réécrites en prod ; absentes p. ex. MqIc.jsx: "heute": "<path d=\"M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1  ‖ MqIc.jsx: "plan": "<rect x=\"3\" y=\"4\" width=\"18\" height=\"18\" rx=\"2.5\"/> ‖ MqIc.jsx: "stunden": "<circle cx=\"12\" cy=\"12\" r=\"9.5\"/><path d=\"M12 6.5V1 ; écran à vérifier (nav) |
| claude/ma-design-3 | MA-DESIGN-3 · barre du bas + Profil (voie b) préparés, pas encore branchés | stile.js, maquette-profil.css, MaTabIcon.jsx +2 | REPRIS | 6551ac14f9 : +117 lignes de code, 8 identiques et 1 réécrites en prod ; absentes p. ex. stile.js: import "../maTabbar/maquette-tabbar.css"; ‖ stile.js: import "../maProfil/maquette-profil.css"; ‖ maquette-profil.css: LAUF 4 · MA-DESIGN-3 — PROFIL (Mitarbeiter), voie (b) : CSS SEULE. ; écran à vérifier (nav) |
| claude/ma-design-3 | pas de fonction — MA-DESIGN-3 · passation (RECYCLE) : fait, reste, pièges | docs seulement | pas de fonction | 4e9b810410 (bancs/outils/docs) |

### k3/deploy-t24-sansdroits @6130a5d243 (2026-11-07) · base prod aca3131f00 · 1 commit(s) hors prod
En clair : Rien pour l'utilisateur (artefacts du train 24 sans droits).

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| k3/deploy-t24-sansdroits | pas de fonction — Train 24 sans droits sur t23 dcccbfb32 : artefacts de la chaîne LAUF 4 refabriqués (point fixe en 2 passages) | liens.mjs, gate-sweep.json, echtzeitKarte.js | pas de fonction | 6130a5d243 (bancs/outils/docs) |

### k3/deploy-t24 @0d22f5f105 (2026-11-06) · base prod 4c2e0cfcab · 15 commit(s) hors prod
En clair : Train 24 : Ist après minuit daté du jour vécu (paie), juge des fichiers (montants, pièces d'autrui), juge du contenu conf2/conf, kit de pose des droits.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| k3/deploy-t24 | pas de fonction — droits-fuites : kit de pose — ordre (140300 juste après 120500), staging → contrôles lecture seule → rejeu → prod, Notschalter, rollback par migration, ordre de la chaîne | docs seulement | pas de fonction | a362736a42 (bancs/outils/docs) |
| k3/deploy-t24 | pas de fonction — droits-fuites : kit de pose — script (plan / poser par migration-anwenden / kontrollen / md5-attendu), md5 des 36 fonctions, banc PGlite du kit, garde 140300 | droits-fuites-kit.mjs, kit-pose-pglite.test.js | pas de fonction | 784798b3c3 (bancs/outils/docs) |
| k3/deploy-t24 | pas de fonction — droits-fuites-pose : kit mis à jour — 120510 juste après 120500 (ordre, garde du plan), contrôles 9 (Ma-2, garde waechter, policy erinnerungen), md5 39 fonctions, rollbac | droits-fuites-kit.mjs, kit-pose-pglite.test.js | pas de fonction | 74355e997c (bancs/outils/docs) |
| k3/deploy-t24 | pas de fonction — droits-fuites-pose : K-1 (banc du kit avec 140300 présente : sautée du monde avant, posée après le lot et re-posée après chaque rejeu de 120500), mi-K1 (contrôles en « se | droits-fuites-kit.mjs, kit-pose-pglite.test.js | pas de fonction | 14141a87b2 (bancs/outils/docs) |
| k3/deploy-t24 | pas de fonction — droits-fuites-pose : reprend le lot T4 — md5 attendu (audit_med_verdeckt, dokumente_ablauf_pruefen), contrôle 9 (texte EL unique Ma-6, audit par le KV Ma-4) | docs seulement | pas de fonction | d5ef38fbc3 (bancs/outils/docs) |
| k3/deploy-t24 | ZF01 (PRIO 0 paie) : l'Ist après minuit est daté du jour vécu (SZ/FZ) | lohn.js | DÉJÀ (réécrit) | 7546f8b882 : 10/12 lignes de code identiques en prod, 12/12 avec les réécrites ; preuve `src/lib/lohn.js:696` |
| k3/deploy-t24 | doku-d123 : D-2 datei_urteil juge betraege (migration 20261107115000, non posée), D-1 garde lnFreigabeDateien, bancs de l'audit repris | speicherFreigabe.js, 20261107115000_doku_d2_datei_urteil_betraege.sql | DÉJÀ | 52a1571752 : 45/46 lignes de code identiques en prod, 45/46 avec les réécrites ; preuve `src/modules/ln/speicherFreigabe.js:14` |
| k3/deploy-t24 | doku-d123 : D-4 un file:* d'autrui ne se réécrit plus (migration 20261107115100, non posée), banc a1 repris | 20261107115100_doku_d4_datei_fremd_unveraenderlich.sql | DÉJÀ | efcf193c36 : 50/50 lignes de code identiques en prod, 50/50 avec les réécrites ; preuve `supabase/migrations/20261107115100_doku_d4_datei_fremd_unveraenderlich.sql:40` |
| k3/deploy-t24 | ZF01 contre-épreuve : le jour vécu se choisit par RECOUVREMENT de la fenêtre du plan | lohn.js | DÉJÀ (réécrit) | f44f7429c5 : 7/8 lignes de code identiques en prod, 8/8 avec les réécrites ; preuve `src/lib/lohn.js:833` |
| k3/deploy-t24 | doku-d123 : D-1 SpeicherView.freigebenWoche/freigebenAlle par lnFreigabeDateien (JETON App.jsx 420, 14891-14892, 14914 accordé par A) | App.jsx | DÉJÀ | e61ff108a4 : 4/4 lignes de code identiques en prod, 4/4 avec les réécrites ; preuve `src/legacy/App.jsx:420` |
| k3/deploy-t24 | pas de fonction — ZF01 : ligne d'état (règle de recouvrement) | docs seulement | pas de fonction | a53fed10e2 (bancs/outils/docs) |
| k3/deploy-t24 | doku-d123 : D-4 vider et remplir une pièce d'autrui jugés aussi (VERDICT C.aud-doku), bloc A6 repris | 20261107115100_doku_d4_datei_fremd_unveraenderlich.sql | DÉJÀ | 290fb2b832 : 16/16 lignes de code identiques en prod, 16/16 avec les réécrites ; preuve `supabase/migrations/20261107115100_doku_d4_datei_fremd_unveraenderlich.sql:67` |
| k3/deploy-t24 | PS-01 : juge du contenu de state:conf2 / state:conf (fin au plan, ts borné, procuration et motif, v1 = projection de conf2) | 20261107180000_ps01_conf2_inhalt_richter.sql | DÉJÀ | 6efc6c9830 : 120/120 lignes de code identiques en prod, 120/120 avec les réécrites ; preuve `supabase/migrations/20261107180000_ps01_conf2_inhalt_richter.sql:61` |
| k3/deploy-t24 | pas de fonction — Train 24 : artefacts de la chaîne LAUF 4 refabriqués (point fixe en 2 passages) | liens.mjs, gate-sweep.json | pas de fonction | ffdd70aa07 (bancs/outils/docs) |
| k3/deploy-t24 | pas de fonction — Train 24 : nouvelles têtes (hotfix-rpc cb6f608ac, srv 2794d0737, glocke-droits ee09029c3) ; chaîne refabriquée au point fixe (2 passages) | docs seulement | pas de fonction | 0d22f5f105 (bancs/outils/docs) |

### claude/serene-cray-0ys45e @49cd96feaf (2026-11-06) · base prod 40211a70b6 · 50 commit(s) hors prod
En clair : Accélérations (changement de mois Lohn, Diagnose, menu Dispo), thème appliqué au démarrage, contrôles de statut en base préparés, refonte visuelle « canvas v32 » des écrans Lohn, LN et Personal.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| claude/serene-cray-0ys45e | pas de fonction — docs : prompt de reprise de la fenêtre serene-cray (fait / reste) | docs seulement | pas de fonction | 732977e671 (bancs/outils/docs) |
| claude/serene-cray-0ys45e | perf(lohn) D19-G1 : changement de mois Lohn — la chaîne AZK ne refait plus le même travail | lohn.js, azkAuszahlungMonat.js | DÉJÀ (réécrit) | 47326f7dd9 : 17/20 lignes de code identiques en prod, 20/20 avec les réécrites ; preuve `src/lib/lohn.js:209` |
| claude/serene-cray-0ys45e | audit(G6-013) E9 : inventaire fini des 6 colonnes « probables » + FG-Probleme borné | repository.js | DÉJÀ | d19ba57232 : 2/2 lignes de code identiques en prod, 2/2 avec les réécrites ; preuve `src/modules/fahrgemeinschaft/repository.js:592` |
| claude/serene-cray-0ys45e | audit E9 : 4 CHECK de statut NOT VALID préparés (non appliqués), mesure lecture seule, banc PGlite | 20261105090000_audit_e9_status_check_4.sql | DÉJÀ | 12b521fe07 : 22/22 lignes de code identiques en prod, 22/22 avec les réécrites ; preuve `supabase/migrations/20261105090000_audit_e9_status_check_4.sql:50` |
| claude/serene-cray-0ys45e | pas de fonction — PROPOSITION (non fusionnable avant le mot de le propriétaire) : warueck — la colonne status lit `st` | e9-warueck-proposition-pglite.test.js | pas de fonction | 227b945246 (bancs/outils/docs) |
| claude/serene-cray-0ys45e | audit E9 warueck : migration 20261105090100 préparée (non appliquée), la colonne status lit `st` | 20261105090100_audit_e9_warueck_status_st.sql | DÉJÀ | f5ac67562d : 9/9 lignes de code identiques en prod, 9/9 avec les réécrites ; preuve `supabase/migrations/20261105090100_audit_e9_warueck_status_st.sql:35` |
| claude/serene-cray-0ys45e | audit E9 warueck : 090100 passe à « set expression » (PG 17.6 mesuré), position de colonne gardée | 20261105090100_audit_e9_warueck_status_st.sql | DÉJÀ | 2f5e28d248 : 1/1 lignes de code identiques en prod, 1/1 avec les réécrites ; preuve `supabase/migrations/20261105090100_audit_e9_warueck_status_st.sql:40` |
| claude/serene-cray-0ys45e | perf(diagnose) : les Schichten du plan se déplient une fois par plan, plus à chaque source | sammler.js | DÉJÀ | a0b701e82d : 5/5 lignes de code identiques en prod, 5/5 avec les réécrites ; preuve `src/modules/diagnose/sammler.js:12` |
| claude/serene-cray-0ys45e | perf(diagnose) : les tableaux Gate Sweep / Seiten-Abdeckung ne se redessinent plus à chaque source | GateSweepTafel.jsx | DÉJÀ | cbddc854a3 : 2/2 lignes de code identiques en prod, 2/2 avec les réécrites ; preuve `src/modules/diagnose/components/GateSweepTafel.jsx:49` |
| claude/serene-cray-0ys45e | perf(dispo) : le menu ne recalcule plus sa Zentrale des dizaines de fois par rendu | zentralen.js | DÉJÀ | 6b9aabaa43 : 18/18 lignes de code identiques en prod, 18/18 avec les réécrites ; preuve `src/modules/gemeinsam/zentralen.js:195` |
| claude/serene-cray-0ys45e | perf(dispo) : les phrases du Beifahrer du plan ne se calculent plus hors du plan | App.jsx | DÉJÀ (réécrit) | eb03a6ff6f : 1/2 lignes de code identiques en prod, 2/2 avec les réécrites ; preuve `src/legacy/App.jsx:4516 (réécrite)` |
| claude/serene-cray-0ys45e | pas de fonction — docs(perf) : PROPOSITION Dispo à froid — chemin JS chiffré par module, coupures lazy C1–C5, feuille de style S0–S6 (aucun code dans src) | docs seulement | pas de fonction | ac5ce72616 (bancs/outils/docs) |
| claude/serene-cray-0ys45e | pas de fonction — docs(perf) : S0/S1/S3 mesurés — S1 rendu identique mais 0 gain d'analyse (patch gardé, non pris), S3 inutile (Chromium ignore les écritures identiques) | docs seulement | pas de fonction | 7674cfdd3c (bancs/outils/docs) |
| claude/serene-cray-0ys45e | pas de fonction — test(perf-diagnose) : le banc des Schichten exerce enfin la garde par semaine, la lecture zéro et la copie au rangement | diagnose-schichten-einmal.test.js | pas de fonction | ae3666779f (bancs/outils/docs) |
| claude/serene-cray-0ys45e | pas de fonction — test(perf-dispo) : le mémo de menueZentrale épinglé sans chronomètre ; le gain chronométré passe dans zeitbaenke | dispo-menue-zentrale-gemerkt.test.js, dispo-menue-zentrale-zeit.test.js | pas de fonction | 573f3dae64 (bancs/outils/docs) |
| claude/serene-cray-0ys45e | pas de fonction — docs(perf) : S2 mesuré — le thème sombre ne paie aucun recalcul au démarrage (bascule de 3–5 ms sur l'écran .boot) ; défauts visuels et DEMO notés pour décision | docs seulement | pas de fonction | 72a016ec6b (bancs/outils/docs) |
| claude/serene-cray-0ys45e | fix(ui) : en mode démo, le thème, la taille et la police de l'appareil se posent dès le démarrage | App.jsx | DÉJÀ | 8fb1e16b30 : 1/1 lignes de code identiques en prod, 1/1 avec les réécrites ; preuve `src/legacy/App.jsx:1498` |
| claude/serene-cray-0ys45e | fix(ui) : à la reconnexion dans le même onglet, le compte qui arrive voit SON thème et SA taille dès sa connexion | AuthGate.jsx, App.jsx, ui-schrift.js | DÉJÀ | 4548ce6c4d : 21/21 lignes de code identiques en prod, 21/21 avec les réécrites ; preuve `src/AuthGate.jsx:48` |
| claude/serene-cray-0ys45e | train 17 : ancres d'écran data-anker d'App.jsx (gate-sweep a0b4b1e77), attributs seuls | App.jsx | REPRIS | a8813351a6 : +26 lignes de code, 16 identiques et 6 réécrites en prod ; absentes p. ex. App.jsx: <td data-anker="verwaltung-stamm-mitarbeiter-entfernen"><button classN ‖ App.jsx: <div data-anker="ma-plan" className="ma-week"><WeekPicker data={data}  ‖ App.jsx: return(<div data-anker="mitarbeiter-sakra-team" className="mc-team-mel ; jeton (App.jsx/styles.js/roles.js), lignes remplacées, écran à vérifier (nav) |
| claude/serene-cray-0ys45e | fix(ui) : en mode démo, le thème, la taille et la police de l'appareil se posent dès le démarrage | App.jsx | DÉJÀ | 7c499c155e : 1/1 lignes de code identiques en prod, 1/1 avec les réécrites ; preuve `src/legacy/App.jsx:1498` |
| claude/serene-cray-0ys45e | fix(ui) : à la reconnexion dans le même onglet, le compte qui arrive voit SON thème et SA taille dès sa connexion | AuthGate.jsx, App.jsx, ui-schrift.js | DÉJÀ | d0750d5d27 : 21/21 lignes de code identiques en prod, 21/21 avec les réécrites ; preuve `src/AuthGate.jsx:48` |
| claude/serene-cray-0ys45e | Dokumentation : le second clic rend la pièce du premier, aucun dépôt ne reste orphelin | repository.js | REPRIS | f7214c2476 : +21 lignes de code, 12 identiques et 4 réécrites en prod ; absentes p. ex. repository.js: if (!nochmal.neu) { schon = nochmal.eintrag; return null; } ‖ repository.js: if ((konflikt // schon) && dateiId) { ‖ repository.js: try { const { dateiEntfernen } = await import("../../lib/files.js"); a ; réécrire sur la tête du jour |
| claude/serene-cray-0ys45e | Lohn : la Freigabe rétablie après une reprise sonne un avis neuf | repository.js | DÉJÀ | b7ea94da83 : 2/2 lignes de code identiques en prod, 2/2 avec les réécrites ; preuve `src/modules/lohn/repository.js:639` |
| claude/serene-cray-0ys45e | koordination : la même proposition d'organisation, deux fois, n'est plus deux propositions | repository.js | DÉJÀ | b5470080eb : 2/2 lignes de code identiques en prod, 2/2 avec les réécrites ; preuve `src/modules/koordination/repository.js:639` |
| claude/serene-cray-0ys45e | Kraftstoff : le refus d'une Anfrage porte son motif au journal, à sa place | repository.js | DÉJÀ | 3d65229185 : 1/1 lignes de code identiques en prod, 1/1 avec les réécrites ; preuve `src/modules/kraftstoff/repository.js:1615` |
| claude/serene-cray-0ys45e | Dokumentation : la garde de relecture d'archivieren garde la forme que le Gate Sweep reconnaît | repository.js | REPRIS | 217d54cc3e : +2 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. repository.js: if (!r.konflikt) await sSet(DOKUMENTATIONEN_KEY, r.archiv); ‖ repository.js: if (!r.konflikt) return null; ; réécrire sur la tête du jour |
| claude/serene-cray-0ys45e | pas de fonction — perf(diagnose) : les deux registres servis sans les champs que l'app ne lit jamais | register-projektion.mjs, diagnose-register-projektion.test.jsx | pas de fonction | e09a1ad6ef (bancs/outils/docs) |
| claude/serene-cray-0ys45e | pas de fonction — test(w3f) : l'annonce de la session au démarrage est épinglée par son intention, plus mot pour mot | w3f-fichen-nach-dem-profil.test.js | pas de fonction | cd0e637129 (bancs/outils/docs) |
| claude/serene-cray-0ys45e | refonte(lohn) : Lohn-Monat — aspect canvas v32 | App.jsx, LohnBereich.jsx, lohn.js | DÉJÀ | 6ecc373bad : 45/50 lignes de code identiques en prod, 46/50 avec les réécrites ; preuve `src/legacy/App.jsx:16663` |
| claude/serene-cray-0ys45e | refonte(lohn) : Lohn-Automatik — aspect canvas v32 | lohn.js | DÉJÀ | ae0ade0338 : 8/8 lignes de code identiques en prod, 8/8 avec les réécrites ; preuve `src/styles/refonte/lohn.js:115` |
| claude/serene-cray-0ys45e | refonte(lohn) : Lohnabrechnungen — aspect canvas v32 | App.jsx, lohn.js | DÉJÀ | f84c7a37a2 : 10/11 lignes de code identiques en prod, 11/11 avec les réécrites ; preuve `src/legacy/App.jsx:13884` |
| claude/serene-cray-0ys45e | refonte(lohn) : Stundenlöhne — aspect canvas v32 | lohn.js | DÉJÀ | 2488c6204b : 9/9 lignes de code identiques en prod, 9/9 avec les réécrites ; preuve `src/styles/refonte/lohn.js:189` |
| claude/serene-cray-0ys45e | refonte(lohn) : sélecteurs d'ancre entre apostrophes — aspect canvas v32 | lohn.js | REPRIS | 8ebda0dc0e : +3 lignes de code, 0 identiques et 1 réécrites en prod ; absentes p. ex. lohn.js: const R61 = "div:has(> [data-anker='lohn-zustaendig-loehne'])"; ‖ lohn.js: const PORTEES = [".rf-lohn-monat", "[data-anker='lohnauto']", ".rf-loh ; paie : clé AUS lohn:…, écran à vérifier (nav) |
| claude/serene-cray-0ys45e | refonte(lohn) : tailles sur l'échelle de la maison — aspect canvas v32 | lohn.js | REPRIS | 7842acfcfa : +26 lignes de code, 0 identiques et 23 réécrites en prod ; absentes p. ex. lohn.js: ${k(".sec-h>.sec-t")}{color:var(--tinte);font-size:var(--fs-lg);font-w ‖ lohn.js: ${k(".sec>.sec-sub")}{font-size:var(--fs-xs);color:var(--tx-muted)} ‖ lohn.js: ${k(">.hint:not([data-anker])")}{border:1px dashed var(--linie-stark); ; paie : clé AUS lohn:…, écran à vérifier (nav) |
| claude/serene-cray-0ys45e | refonte(ln) : Eingang & Prüfung — aspect canvas v32 | LnZentrale.jsx, ln.js | DÉJÀ (réécrit) | 45884efe37 : 68/94 lignes de code identiques en prod, 88/94 avec les réécrites ; preuve `src/modules/ln/components/LnZentrale.jsx:59` |
| claude/serene-cray-0ys45e | refonte(ln) : LNW-Vorbereitung — aspect canvas v32 | ln.js | DÉJÀ (réécrit) | 6e9d37a53c : 54/77 lignes de code identiques en prod, 76/77 avec les réécrites ; preuve `src/styles/refonte/ln.js:15` |
| claude/serene-cray-0ys45e | pas de fonction — test(w3f) : la regex de l'annonce de session ne peut plus enjamber une autre garde à retour anticipé | w3f-fichen-nach-dem-profil.test.js | pas de fonction | c65f873e7c (bancs/outils/docs) |
| claude/serene-cray-0ys45e | refonte(personal) : dokumente — aspect canvas v32 | VerwaltungBereich.jsx, personal.js | DÉJÀ (réécrit) | 53ffc0fd17 : 31/46 lignes de code identiques en prod, 44/46 avec les réécrites ; preuve `src/modules/verwaltung/components/VerwaltungBereich.jsx:3110 (réécrite)` |
| claude/serene-cray-0ys45e | refonte(personal) : schulungen — aspect canvas v32 | VerwaltungBereich.jsx, personal.js | DÉJÀ (réécrit) | 34be57acb6 : 4/7 lignes de code identiques en prod, 7/7 avec les réécrites ; preuve `src/modules/verwaltung/components/VerwaltungBereich.jsx:1561 (réécrite)` |
| claude/serene-cray-0ys45e | refonte(personal) : urlaubverw — aspect canvas v32 | VerwaltungBereich.jsx, personal.js | DÉJÀ (réécrit) | 31ec270299 : 6/9 lignes de code identiques en prod, 9/9 avec les réécrites ; preuve `src/modules/verwaltung/components/VerwaltungBereich.jsx:3101 (réécrite)` |
| claude/serene-cray-0ys45e | refonte(personal) : bestaetigungen — aspect canvas v32 | VerwaltungBereich.jsx, personal.js | DÉJÀ (réécrit) | 0f35e2feeb : 3/5 lignes de code identiques en prod, 5/5 avec les réécrites ; preuve `src/modules/verwaltung/components/VerwaltungBereich.jsx:3108` |
| claude/serene-cray-0ys45e | refonte(personal) : kosten — aspect canvas v32 | VerwaltungBereich.jsx, personal.js | DÉJÀ (réécrit) | 9537eb16de : 5/7 lignes de code identiques en prod, 7/7 avec les réécrites ; preuve `src/modules/verwaltung/components/VerwaltungBereich.jsx:3102 (réécrite)` |
| claude/serene-cray-0ys45e | refonte(personal) : psakleidung — aspect canvas v32 | VerwaltungBereich.jsx, personal.js | DÉJÀ (réécrit) | 4f31beb8a0 : 4/5 lignes de code identiques en prod, 5/5 avec les réécrites ; preuve `src/modules/verwaltung/components/VerwaltungBereich.jsx:3103` |
| claude/serene-cray-0ys45e | refonte(personal) : medizinisch — aspect canvas v32 | VerwaltungBereich.jsx, personal.js | DÉJÀ (réécrit) | cd41c0e26e : 3/7 lignes de code identiques en prod, 7/7 avec les réécrites ; preuve `src/modules/verwaltung/components/VerwaltungBereich.jsx:3104 (réécrite)` |
| claude/serene-cray-0ys45e | refonte(verwaltung) : travail EN COURS, arrêté — aspect canvas v32 (non vérifié) | App.jsx, TutorialStart.jsx, verwaltung.js | DÉJÀ (réécrit) | 0da0cce40c : 115/187 lignes de code identiques en prod, 179/187 avec les réécrites ; preuve `src/legacy/App.jsx:14930` |
| claude/serene-cray-0ys45e | pas de fonction — test : les gabarits épinglés au caractère près portent les ancres du train 17 (s37 ③④, S07 ⑧, JOSAN-V2-F01) | JOSAN-V2-F01.test.js, agenten-konf2-s37-die-tuer-des-mitarbeiter-portals.test.js, agenten-konf2-S07-die-info-stand-am-ende-des-panels.test.js | pas de fonction | 59884c9120 (bancs/outils/docs) |
| claude/serene-cray-0ys45e | pas de fonction — test : la garde négative de JOSAN-V2-F01 voit l'ancienne ligne sous toutes ses formes ; S07 cite s37 sans numéro de ligne | JOSAN-V2-F01.test.js, agenten-konf2-S07-die-info-stand-am-ende-des-panels.test.js | pas de fonction | 38e64804d6 (bancs/outils/docs) |
| claude/serene-cray-0ys45e | pas de fonction — test : S53 ③ épingle le bouton « + Baustelle » avec l'ancre du train 17 (einsatzleiter-plan-kasten-poser) | agenten-phase2-wochenplan-s53-die-baustelle-die-nicht-erschien.test.js | pas de fonction | ca26d741df (bancs/outils/docs) |
| claude/serene-cray-0ys45e | pas de fonction — test(diagnose) : ce que l'app lit des deux registres survit à la projection du build | diagnose-register-projektion-lecteurs.test.jsx | pas de fonction | 8026b47804 (bancs/outils/docs) |
| claude/serene-cray-0ys45e | pas de fonction — test(diagnose) : ② de la projection, chaque ligne dans chaque mode, chaque test court même où la machine est lente | diagnose-register-projektion.test.jsx | pas de fonction | 49cd96feaf (bancs/outils/docs) |

### claude/refonte-frontend-2026 @57fdde804b (2026-11-05) · base prod 16c6310b70 · 1 commit(s) hors prod
En clair : Rendu visuel : en-têtes de module, Wochenplan, Bereiche et barre du téléphone (forme seulement).

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| claude/refonte-frontend-2026 | Rendu, lot 1 : en-têtes de module, Wochenplan, Bereiche, barre du téléphone — sans changer le fond | breiteFein.js | REPRIS | 57fdde804b : +61 lignes de code, 0 identiques et 1 réécrites en prod ; absentes p. ex. breiteFein.js: 05.11.2026 · LOT RENDU 1 — le propriétaire : « corriger et améliorer le rendu  ‖ breiteFein.js: l'existant, sans changer le fond … optimise les positionnements ». Rie ‖ breiteFein.js: n'est retiré, aucun écran ne change de concept : alignements, troncatu ; écran à vérifier (nav) |

### audit/train17 @217d54cc3e (2026-11-05) · base prod 1b043f71b5 · 8 commit(s) hors prod
En clair : Ancres d'écran pour les contrôles ; le thème, la taille et la police de l'appareil appliqués dès le démarrage et après reconnexion ; double clic en Dokumentation sans pièce orpheline ; nouvel avis quand une Freigabe de paie est rétablie ; propositions d'organisation dédoublonnées ; motif du refus Kraftstoff au journal.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| audit/train17 | train 17 : ancres d'écran data-anker d'App.jsx (gate-sweep a0b4b1e77), attributs seuls | App.jsx | REPRIS | a8813351a6 : +28 lignes de code, 16 identiques et 8 réécrites en prod ; absentes p. ex. App.jsx: <td data-anker="verwaltung-stamm-mitarbeiter-entfernen"><button classN ‖ App.jsx: <div data-anker="ma-plan" className="ma-week"><WeekPicker data={data}  ‖ App.jsx: return(<div data-anker="mitarbeiter-sakra-team" className="mc-team-mel ; jeton (App.jsx/styles.js/roles.js), lignes remplacées, écran à vérifier (nav) |
| audit/train17 | fix(ui) : en mode démo, le thème, la taille et la police de l'appareil se posent dès le démarrage | App.jsx | DÉJÀ | 7c499c155e : 1/1 lignes de code identiques en prod, 1/1 avec les réécrites ; preuve `src/legacy/App.jsx:1498` |
| audit/train17 | fix(ui) : à la reconnexion dans le même onglet, le compte qui arrive voit SON thème et SA taille dès sa connexion | AuthGate.jsx, App.jsx, ui-schrift.js | DÉJÀ | d0750d5d27 : 21/21 lignes de code identiques en prod, 21/21 avec les réécrites ; preuve `src/AuthGate.jsx:48` |
| audit/train17 | Dokumentation : le second clic rend la pièce du premier, aucun dépôt ne reste orphelin | repository.js | REPRIS | f7214c2476 : +21 lignes de code, 12 identiques et 4 réécrites en prod ; absentes p. ex. repository.js: if (!nochmal.neu) { schon = nochmal.eintrag; return null; } ‖ repository.js: if ((konflikt // schon) && dateiId) { ‖ repository.js: try { const { dateiEntfernen } = await import("../../lib/files.js"); a ; réécrire sur la tête du jour |
| audit/train17 | Lohn : la Freigabe rétablie après une reprise sonne un avis neuf | repository.js | DÉJÀ | b7ea94da83 : 2/2 lignes de code identiques en prod, 2/2 avec les réécrites ; preuve `src/modules/lohn/repository.js:639` |
| audit/train17 | koordination : la même proposition d'organisation, deux fois, n'est plus deux propositions | repository.js | DÉJÀ | b5470080eb : 2/2 lignes de code identiques en prod, 2/2 avec les réécrites ; preuve `src/modules/koordination/repository.js:639` |
| audit/train17 | Kraftstoff : le refus d'une Anfrage porte son motif au journal, à sa place | repository.js | DÉJÀ | 3d65229185 : 1/1 lignes de code identiques en prod, 1/1 avec les réécrites ; preuve `src/modules/kraftstoff/repository.js:1615` |
| audit/train17 | Dokumentation : la garde de relecture d'archivieren garde la forme que le Gate Sweep reconnaît | repository.js | REPRIS | 217d54cc3e : +2 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. repository.js: if (!r.konflikt) await sSet(DOKUMENTATIONEN_KEY, r.archiv); ‖ repository.js: if (!r.konflikt) return null; ; réécrire sur la tête du jour |

### audit/vorschlag-g4a-tote-tabellen @8d2a403534 (2026-11-04) · base prod a2fe3c5377 · 1 commit(s) hors prod
En clair : PROPOSITION : retirer l'accès anon/authenticated à 11 tables-copies inutilisées.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| audit/vorschlag-g4a-tote-tabellen | proposal(db): AUD-D12-008 — VORSCHLAG : REVOKE anon/authenticated sur les 11 copies relationnelles mortes | 20261104060000_audit_g4a_relationale_kopien_obsolet.sql | REPRIS | 8d2a403534 : +4 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. 20261104060000_audit_g4a_relationale_kopien_obsolet.sql: if exists (select 1 from pg_roles where rolname = 'anon') then ‖ 20261104060000_audit_g4a_relationale_kopien_obsolet.sql: execute format('revoke select, insert, update, delete on public.%I fro ‖ 20261104060000_audit_g4a_relationale_kopien_obsolet.sql: if exists (select 1 from pg_roles where rolname = 'authenticated') the ; migration : numéro A.mig neuf, git mv, corps inchangé ou v2 relue |

### audit/vorschlag-g4a-leerstand @1a359e9279 (2026-11-04) · base prod a2fe3c5377 · 1 commit(s) hors prod
En clair : PROPOSITION : la Statistik compte une maison sans occupant comme Leerstand.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| audit/vorschlag-g4a-leerstand | proposal(statistik): AUD-D17-009 — VORSCHLAG « Wortlaut 45 vs simulation » : la maison sans occupant est Leerstand aussi dans la Statistik | sammler.js, UnterkunftUebersicht.jsx, logic.js | REPRIS | 1a359e9279 : +7 lignes de code, 2 identiques et 4 réécrites en prod ; absentes p. ex. sammler.js: heimatBaustelle: clean(u.baustelle) // null,   // le chantier de ratta ; écran à vérifier (nav) |

### audit/vorschlag-d16-zuschlag-basis @8811bcbee9 (2026-11-04) · base prod b6cfc73d96 · 1 commit(s) hors prod
En clair : PROPOSITION non décidée : calculer les Zuschläge en % sur le Grundlohn et non sur le taux avec supplément de fonction (paie).

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| audit/vorschlag-d16-zuschlag-basis | vorschlag(lohn): AUD-D16-G5-011 — %-Zuschläge auf den Grundlohn statt auf den Satz mit Funktionszusatz (NICHT MERGEN ohne Entscheidung des Inhabers) | App.jsx, lohn.js, ZuschlagRegelZusatz.jsx +2 | REPRIS | 8811bcbee9 : +9 lignes de code, 3 identiques et 3 réécrites en prod ; absentes p. ex. lohn.js: export const ZUSCHLAG_EINHEIT={proz:"% vom Grundlohn",eur:"€ pro Stund ‖ lohn.js: const zuBasis=id?(grundlohnAm(st.sd,id,date)//rate):0; ‖ logic.js: zuschlaege = zuschlaegeFuer(sd, istEinsatz(e, istRec).e, e.date, base. ; jeton (App.jsx/styles.js/roles.js), lignes remplacées, jeton src/lib + relecture s-lib37, paie : clé AUS lohn:…, écran à vérifier (nav) |

### hotfix/safari-update @0b2de44b0f (2026-11-03) · base prod df007306fe · 2 commit(s) hors prod
En clair : Après un déploiement, l'app ouvre la nouvelle version dans tous les navigateurs (Safari).

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| hotfix/safari-update | fix(update): nach einem Deploy oeffnet die App in jedem Browser (Safari) die neue Version | FaulerBildschirm.jsx, hartNeuLaden.js, neuladung.js | DÉJÀ (réécrit) | cd1094d657 : 16/19 lignes de code identiques en prod, 18/19 avec les réécrites ; preuve `src/components/FaulerBildschirm.jsx:25` |
| hotfix/safari-update | pas de fonction — chore: LAUF-4-Liens neu (Zeilen nach dem Safari-Hotfix) | docs seulement | pas de fonction | 0b2de44b0f (bancs/outils/docs) |

### fix/rouges-base-fb11ad9 @aba4af3260 (2026-11-02) · base prod fb11ad9648 · 3 commit(s) hors prod
En clair : La vue empruntée ne montre plus le motif d'absence d'autrui.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| fix/rouges-base-fb11ad9 | r35 E9 : die geliehene Ansicht zeigt den fremden Abwesenheitsgrund nicht mehr | App.jsx, adapter.js | REPRIS | 24b2b9ef8c : +11 lignes de code, 9 identiques et 0 réécrites en prod ; absentes p. ex. App.jsx: import { zeitbefundAus, antraegeMaTeil } from "../modules/zeitbefund/a ‖ App.jsx: antraege={antraege!=null?antraegeMaTeil(antraege,{maId:me&&me.id,name} ; jeton (App.jsx/styles.js/roles.js), lignes remplacées, paie : clé AUS lohn:…, écran à vérifier (nav) |
| fix/rouges-base-fb11ad9 | pas de fonction — Bancs datés : l horloge figée là où l attente dépendait du jour (02.11.2026) | L07-FICHES-monat.test.js, ukn2-sammel-zuweisen.test.jsx, agenten-szenario-s72-aushang-aendert-sich.test.jsx | pas de fonction | 2638735019 (bancs/outils/docs) |
| fix/rouges-base-fb11ad9 | pas de fonction — n303 ⑲ : le montage se lit hors des accolades (prop JSX imbriquée) | n303-die-geliehene-ansicht-handelte-im-namen-des-mitarbeiters.test.js | pas de fonction | aba4af3260 (bancs/outils/docs) |

### feat/r3638-zeile-d @ae0d95d5e5 (2026-11-01) · base prod fbc6dfa36b · 7 commit(s) hors prod
En clair : Chantier technique : liste d'autorisation du gardien pour la coupure du blob, miroir des réglages AZK.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| feat/r3638-zeile-d | wip: ZEILE-C — Blob aus je Domäne (Wache, Tür v2i aus den Zeilen, eingefrorener Blob), Bank 6/6 | backendFlag.js, liesZeile.js, 20261101570100_zeile_c_blob_aus.sql | REPRIS | 54921c2171 : +305 lignes de code, 1 identiques et 5 réécrites en prod ; absentes p. ex. liesZeile.js: try { return !!d && blobAus(d); } catch { return false; } ‖ liesZeile.js: export function zeileFehlt(key, grund) { ‖ liesZeile.js: return Object.assign(new Error("Zeilen von " + key + " unvollständig ( ; migration : numéro A.mig neuf, git mv, corps inchangé ou v2 relue, jeton src/lib + relecture s-lib37 |
| feat/r3638-zeile-d | pas de fonction — wip: ZEILE-C — Manifest ausstehend.20261101570100 (22, vergleich 0) | manifest-abweichungen.json | pas de fonction | 67ec6f04d8 (bancs/outils/docs) |
| feat/r3638-zeile-d | pas de fonction — feat(r3638): ZEILE-C — Blob aus je Domäne (<d>:blob=aus mit Wache), Tür v2i baut den Stand aus den Zeilen | docs seulement | pas de fonction | 5d328eafd4 (bancs/outils/docs) |
| feat/r3638-zeile-d | wip: ZEILE-D — Freigabe-Liste der Wache (geprüft/gesperrt), state:azkeinstellungen Spiegel + KERN | kvLeseQuellen.js, kvSpiegelKv4.js, zeileA.js +1 | REPRIS | a0d4e9c2df : +66 lignes de code, 1 identiques et 1 réécrites en prod ; absentes p. ex. kvLeseQuellen.js: azkeinstellungen: { schluessel: "state:azkeinstellungen", zeilen: "kv4 ‖ kvSpiegelKv4.js: azkeinstellungen: { quelle: "kv:state:azkeinstellungen", tabelle: "loh ‖ zeileA.js: { "": (e) => bereich("ma", e.ziel // e.maId // e.name) }, ; migration : numéro A.mig neuf, git mv, corps inchangé ou v2 relue, jeton src/lib + relecture s-lib37 |
| feat/r3638-zeile-d | wip: ZEILE-D — Bank Freigabe 27/27 (25 Domänen Blob aus, 15 gesperrt, azkeinstellungen), Rückweg ohne Sitzung | 20261101570200_zeile_d_freigabe_azk.sql | REPRIS | 020450406f : +5 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. 20261101570200_zeile_d_freigabe_azk.sql: set search_path = public, pg_temp ‖ 20261101570200_zeile_d_freigabe_azk.sql: v_dom public.kv_zeilen_domaenen; ‖ 20261101570200_zeile_d_freigabe_azk.sql: set search_path = public, pg_temp ; migration : numéro A.mig neuf, git mv, corps inchangé ou v2 relue |
| feat/r3638-zeile-d | fix(r3638): ZEILE-C DELTA R72 — Blob aus ohne stillen Verlust (Delta gegen den eingefrorenen Wert) und ohne Blockade (Form immer, Reparatur) | 20261101570150_zeile_c_blob_aus_delta.sql | REPRIS | e66c82e88d : +119 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. 20261101570150_zeile_c_blob_aus_delta.sql: create or replace function public.kv_zeilen_wert_intern(p_key text) ‖ 20261101570150_zeile_c_blob_aus_delta.sql: set search_path = public, pg_temp ‖ 20261101570150_zeile_c_blob_aus_delta.sql: v_dom public.kv_zeilen_domaenen; ; migration : numéro A.mig neuf, git mv, corps inchangé ou v2 relue |
| feat/r3638-zeile-d | wip: ZEILE-D — 570200 auf ZEILE-C DELTA abgestimmt (N2 + Reparatur bleiben), Wachen-Tabellen live, Bank auf Delta-Semantik, Runbook Tabelle + Plan | 20261101570200_zeile_d_freigabe_azk.sql | REPRIS | ae0d95d5e5 : +20 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. 20261101570200_zeile_d_freigabe_azk.sql: if coalesce((select c.value ->> ('kvs:' // p_domaene) from public.app_ ‖ 20261101570200_zeile_d_freigabe_azk.sql: return 'W4-Lesung read_from[kvs:' // p_domaene // '] = dual/tables lie ‖ 20261101570200_zeile_d_freigabe_azk.sql: select a.key into v_k from public.app_state a ; migration : numéro A.mig neuf, git mv, corps inchangé ou v2 relue |

### feat/r3638-zeile-c @e66c82e88d (2026-11-01) · base prod fbc6dfa36b · 4 commit(s) hors prod
En clair : Chantier technique : coupure du stockage « blob » par domaine (passage aux lignes).

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| feat/r3638-zeile-c | wip: ZEILE-C — Blob aus je Domäne (Wache, Tür v2i aus den Zeilen, eingefrorener Blob), Bank 6/6 | backendFlag.js, liesZeile.js, 20261101570100_zeile_c_blob_aus.sql | REPRIS | 54921c2171 : +305 lignes de code, 1 identiques et 5 réécrites en prod ; absentes p. ex. liesZeile.js: try { return !!d && blobAus(d); } catch { return false; } ‖ liesZeile.js: export function zeileFehlt(key, grund) { ‖ liesZeile.js: return Object.assign(new Error("Zeilen von " + key + " unvollständig ( ; migration : numéro A.mig neuf, git mv, corps inchangé ou v2 relue, jeton src/lib + relecture s-lib37 |
| feat/r3638-zeile-c | pas de fonction — wip: ZEILE-C — Manifest ausstehend.20261101570100 (22, vergleich 0) | manifest-abweichungen.json | pas de fonction | 67ec6f04d8 (bancs/outils/docs) |
| feat/r3638-zeile-c | pas de fonction — feat(r3638): ZEILE-C — Blob aus je Domäne (<d>:blob=aus mit Wache), Tür v2i baut den Stand aus den Zeilen | docs seulement | pas de fonction | 5d328eafd4 (bancs/outils/docs) |
| feat/r3638-zeile-c | fix(r3638): ZEILE-C DELTA R72 — Blob aus ohne stillen Verlust (Delta gegen den eingefrorenen Wert) und ohne Blockade (Form immer, Reparatur) | 20261101570150_zeile_c_blob_aus_delta.sql | REPRIS | e66c82e88d : +119 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. 20261101570150_zeile_c_blob_aus_delta.sql: create or replace function public.kv_zeilen_wert_intern(p_key text) ‖ 20261101570150_zeile_c_blob_aus_delta.sql: set search_path = public, pg_temp ‖ 20261101570150_zeile_c_blob_aus_delta.sql: v_dom public.kv_zeilen_domaenen; ; migration : numéro A.mig neuf, git mv, corps inchangé ou v2 relue |

### fix/r3636-lohnkosten @77bbe3f0c2 (2026-10-31) · base prod 9c0bf61d7b · 1 commit(s) hors prod
En clair : Le dépôt Lohnkosten ne réinterroge plus le serveur à l'ouverture.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| fix/r3636-lohnkosten | fix(kern): Lohnkosten-Dépôt fragt beim Öffnen den Host nicht mehr ab (r363.6 FEHLER-1 Nr. 1) | storage.js | DÉJÀ (réécrit) | 77bbe3f0c2 : 1/3 lignes de code identiques en prod, 3/3 avec les réécrites ; preuve `src/lib/storage.js:2843` |

### fix/r3636-g @f1ee7827b6 (2026-10-31) · base prod 9c0bf61d7b · 2 commit(s) hors prod
En clair : Le dépôt Lohnkosten ne réinterroge plus le serveur à l'ouverture.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| fix/r3636-g | fix(kern): Lohnkosten-Dépôt fragt beim Öffnen den Host nicht mehr ab (r363.6 FEHLER-1 Nr. 1) | storage.js | DÉJÀ (réécrit) | 77bbe3f0c2 : 1/3 lignes de code identiques en prod, 3/3 avec les réécrites ; preuve `src/lib/storage.js:2843` |
| fix/r3636-g | pas de fonction — test(r363.6): f3-die-zeile-schreibt-zuerst — zeilenTuerSetzen im storage.js-Mock ergänzt | f3-die-zeile-schreibt-zuerst.test.js | pas de fonction | f1ee7827b6 (bancs/outils/docs) |

### fix/d15-testkonten-bezug-null @07c3c9c2ff (2026-10-31) · base prod 89b3068999 · 1 commit(s) hors prod
En clair : Liste chiffrée sans lien de compte = non vérifiée (pas de candidat).

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| fix/d15-testkonten-bezug-null | fix(d15): bezifferteListe ohne kontoBezug = ungeprueft, kein Kandidat (Auflage R8) | d1Bereinigung.js | DÉJÀ (réécrit) | 07c3c9c2ff : 0/1 lignes de code identiques en prod, 1/1 avec les réécrites ; preuve `src/lib/d1Bereinigung.js:243 (réécrite)` |

### feat/umzug-u9-rest-r3636 @791e7301ec (2026-10-31) · base prod 48cba8f30b · 0 commit(s) hors prod
En clair : Rien hors prod (déjà fusionnée).

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| feat/umzug-u9-rest-r3636 | (aucun commit hors prod) | — | DÉJÀ | la tête 791e7301ec est contenue dans la prod |

### ext/train-r363.6 @e4ed05b716 (2026-10-31) · base prod 382329a621 · 3 commit(s) hors prod
En clair : Le dépôt Lohnkosten ne réinterroge plus le serveur à l'ouverture.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| ext/train-r363.6 | fix(kern): Lohnkosten-Dépôt fragt beim Öffnen den Host nicht mehr ab (r363.6 FEHLER-1 Nr. 1) | storage.js | DÉJÀ (réécrit) | 77bbe3f0c2 : 1/3 lignes de code identiques en prod, 3/3 avec les réécrites ; preuve `src/lib/storage.js:2843` |
| ext/train-r363.6 | pas de fonction — test(r363.6): f3-die-zeile-schreibt-zuerst — zeilenTuerSetzen im storage.js-Mock ergänzt | f3-die-zeile-schreibt-zuerst.test.js | pas de fonction | f1ee7827b6 (bancs/outils/docs) |
| ext/train-r363.6 | pas de fonction — r363.6 Hotfix: Kette nach 8 Fix-Merges (Register/Anker neu erzeugt) | docs seulement | pas de fonction | e4ed05b716 (bancs/outils/docs) |

### fix/w1b-ma-projektion @80fbf9a7f5 (2026-10-30) · base prod ad11ace5f4 · 4 commit(s) hors prod
En clair : Le salarié ne voit que ses propres conf, ist, unterkunft ; le miroir suit le compte.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| fix/w1b-ma-projektion | W1-b MA-Projektionen: conf2, conf, ist, unterkunft nur für sich; Spiegel geht mit dem Konto (01-B3, 03-H3, 08-B3, G32) | AuthGate.jsx, kvEigen.js, spiegelKonto.js +2 | REPRIS | b4baa13c49 : +124 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. AuthGate.jsx: import { mappeVerwerfen } from "./lib/unterwegs-mappe.js"; import { sp ‖ AuthGate.jsx: profilVergessen(); spiegelVergessen(); kontoWerteVergessen();   // W1- ‖ AuthGate.jsx: profilVergessen(); spiegelVergessen(); kontoWerteVergessen();   // W1- ; migration : numéro A.mig neuf, git mv, corps inchangé ou v2 relue, jeton src/lib + relecture s-lib37, écran à vérifier (nav) |
| fix/w1b-ma-projektion | W1-b Delta: kvEigen.js zeilenneutral (liens ⑦), Unterkunft-Schreibfall in der Bank | kvEigen.js | REPRIS | 8938ab1269 : +1 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. kvEigen.js: "state:fahrgemeinschaft", "state:fahrgemeinschaft_vorschlaege", "state ; jeton src/lib + relecture s-lib37 |
| fix/w1b-ma-projektion | W1-b Delta 2: AuthGate-Aufruf hinter sitzungWarDa (n338 ⑨), ext13-lesepfad nachgezogen | AuthGate.jsx | DÉJÀ | 4d81dd38df : 1/1 lignes de code identiques en prod, 1/1 avec les réécrites ; preuve `src/AuthGate.jsx:402` |
| fix/w1b-ma-projektion | W1-b Delta 3: AuthGate-Aufrufe hinter cacheIdentitaet (w2 A04), Spec-Bank kennt 099800, Echtzeit-Karte über den Generator | AuthGate.jsx | REPRIS | 80fbf9a7f5 : +2 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. AuthGate.jsx: if (data.session) sitzungWarDa.current = true; cacheIdentitaet(data.se ‖ AuthGate.jsx: kontoMelden(kontoVonSitzung(s)); cacheIdentitaet(s && s.user && s.user ; écran à vérifier (nav) |

### fix/ma-schutz-mitarbeiter @fbbecbd607 (2026-10-30) · base prod ad11ace5f4 · 13 commit(s) hors prod
En clair : Protection des données du salarié (vues limitées) et modification du LN par le Sakra en nouvelle version.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| fix/ma-schutz-mitarbeiter | K3-SAKRA-LN-AENDERN (Punkt 22): der Sakra ändert den LN seiner Baustelle als neue Fassung | MaDokument.jsx, sakraAendern.js, rechteKatalog.js +2 | REPRIS | d662836050 : +119 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. MaDokument.jsx: import { inhaltSchluessel } from "../lib/dokument/unterwegs-sync.js";  ‖ MaDokument.jsx: darfSchreiben={false} darfSenden={false} empfaenger={null} {...sakraFa ‖ sakraAendern.js: import { sGet, sSet, sSeriell } from "../storage.js"; ; migration : numéro A.mig neuf, git mv, corps inchangé ou v2 relue, jeton src/lib + relecture s-lib37, écran à vérifier (nav), droit : interrupteur AUS |
| fix/ma-schutz-mitarbeiter | pas de fonction — K3-SAKRA-LN-AENDERN: Manifest-Abweichungen (ausstehend 20261031120000), eslint der Bank | sakra-ln-aendern-pglite.test.js, manifest-abweichungen.json | pas de fonction | 4cb2cbef9c (bancs/outils/docs) |
| fix/ma-schutz-mitarbeiter | K3-SAKRA-LN-AENDERN: Migration auf 20261031120300 umnummeriert (K3-Block des Leitstands) | sakraAendern.js, rechteKatalog.js, 20261031120000_k3_sakra_ln_aendern.sql +1 | REPRIS | 7190758529 : +94 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. 20261031120300_k3_sakra_ln_aendern.sql: create or replace function public.app_state_ma_sitzung() ‖ 20261031120300_k3_sakra_ln_aendern.sql: set search_path to 'public', 'pg_temp' ‖ 20261031120300_k3_sakra_ln_aendern.sql: v_claims text := coalesce(current_setting('request.jwt.claims', true), ; migration : numéro A.mig neuf, git mv, corps inchangé ou v2 relue, jeton src/lib + relecture s-lib37, droit : interrupteur AUS |
| fix/ma-schutz-mitarbeiter | pas de fonction — K3-SAKRA-LN-AENDERN: ln.sakra_aendern in SERVER_VORHANDEN (eigene Saat in 20261031120300) | rechte-saat.mjs | pas de fonction | 3ef3af4b56 (bancs/outils/docs) |
| fix/ma-schutz-mitarbeiter | K3-SAKRA-LN-AENDERN: MA-Sitzung nach Kontoart (aktuelle_rollen = {mitarbeiter}), « keine Zeile » als Rückfall | 20261031120300_k3_sakra_ln_aendern.sql | REPRIS | d714f7975d : +3 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. 20261031120300_k3_sakra_ln_aendern.sql: return v_rollen = array['mitarbeiter']::text[] ‖ 20261031120300_k3_sakra_ln_aendern.sql: or not exists (select 1 from public.role_permissions rp ‖ 20261031120300_k3_sakra_ln_aendern.sql: where rp.rolle::text = any (v_rollen)); ; migration : numéro A.mig neuf, git mv, corps inchangé ou v2 relue |
| fix/ma-schutz-mitarbeiter | pas de fonction — K3-SAKRA-LN-AENDERN: Bank ⑧ — ein Dispo-Recht für mitarbeiter schaltet die MA-Wache nicht ab | sakra-ln-aendern-pglite.test.js | pas de fonction | 0578e9304b (bancs/outils/docs) |
| fix/ma-schutz-mitarbeiter | pas de fonction — K3-SAKRA-LN-AENDERN: fünf Fremd-Bänke an die neue Annahme (MA-Sitzung nach Kontoart, Sakra ändert seinen LN) | ext13-ma-sitzung-pglite.test.js, ext13-ma-teil-pglite.test.js, rollen-16-pglite.test.js +1 | pas de fonction | f69c47201d (bancs/outils/docs) |
| fix/ma-schutz-mitarbeiter | K1-MA-SCHUTZ: MA-Schutz am Kontotyp, Spalte „Mitarbeiter“ gesperrt (QCM S1/S1.b, Migration 20261031110600) | rechteMaSpalte.js, ModuleJeProfil.jsx, RechteMatrix.jsx +1 | REPRIS | 7fcebe8f65 : +83 lignes de code, 0 identiques et 1 réécrites en prod ; absentes p. ex. rechteMaSpalte.js: import { standardRollen } from "./rechteKatalog.js"; ‖ rechteMaSpalte.js: export const MA_PROFIL = "mitarbeiter"; ‖ rechteMaSpalte.js: export function fuerMitarbeiterVorgesehen(recht, eintrag = null) { ; migration : numéro A.mig neuf, git mv, corps inchangé ou v2 relue, jeton src/lib + relecture s-lib37, écran à vérifier (nav), droit : interrupteur AUS |
| fix/ma-schutz-mitarbeiter | pas de fonction — K1-MA-SCHUTZ: Bank ④/⑥ ohne umschließende Transaktion (42501 bräche sie ab), Aufräumen im finally | k1-ma-schutz-mitarbeiter-pglite.test.js | pas de fonction | 82e82c2fad (bancs/outils/docs) |
| fix/ma-schutz-mitarbeiter | K1-MA-SCHUTZ: Import neben react, damit fix/rechte-schirm ohne Konflikt dazukommt | ModuleJeProfil.jsx, RechteMatrix.jsx | REPRIS | 693a2ad23c : +2 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. ModuleJeProfil.jsx: import { maSpalteGesperrt } from "../../lib/rechteMaSpalte.js";   // K ‖ RechteMatrix.jsx: import { maSpalteGesperrt } from "../../lib/rechteMaSpalte.js";   // K ; écran à vérifier (nav), droit : interrupteur AUS |
| fix/ma-schutz-mitarbeiter | pas de fonction — K1-MA-SCHUTZ: w4-rechte-alle-rollen und w4-module-je-profil unverändert lassen | w4-module-je-profil-pglite.test.js, w4-rechte-alle-rollen-pglite.test.js | pas de fonction | ea775a9efd (bancs/outils/docs) |
| fix/ma-schutz-mitarbeiter | pas de fonction — K1-MA-SCHUTZ: ext13-ma-teil an QCM S1 angepasst — eine Mitarbeiter-Zeile lässt das Konto MA (Teil bleibt) | ext13-ma-teil-pglite.test.js | pas de fonction | 9e13ac9100 (bancs/outils/docs) |
| fix/ma-schutz-mitarbeiter | K1-MA-SCHUTZ: Folge-Migration 20261031136600 nach Sakra (beide Kontoart-Regeln, Rückweg-Kette), Bank ①–④ mit Saat ln.sakra_aendern | 20261031136600_k1_ma_schutz_nach_sakra.sql | REPRIS | fbbecbd607 : +11 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. 20261031136600_k1_ma_schutz_nach_sakra.sql: create or replace function public.app_state_ma_sitzung() ‖ 20261031136600_k1_ma_schutz_nach_sakra.sql: set search_path to 'public', 'pg_temp' ‖ 20261031136600_k1_ma_schutz_nach_sakra.sql: v_claims text := coalesce(current_setting('request.jwt.claims', true), ; migration : numéro A.mig neuf, git mv, corps inchangé ou v2 relue |

### fix/ma-au @c051df0b05 (2026-10-30) · base prod ad11ace5f4 · 2 commit(s) hors prod
En clair : Le salarié envoie son AU après coup ; Krankmeldung hors ligne sans fichier.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| fix/ma-au | K3-FIX-MA-AU: MA reicht AU nach (02-H1), Krankmeldung offline ohne Datei (02-H3) | App.jsx, MaAuNachreichen.jsx, maAu.js +1 | REPRIS | 6300f6af62 : +70 lignes de code, 2 identiques et 2 réécrites en prod ; absentes p. ex. App.jsx: import { abwesenheitTor } from "../modules/abwesenheit/repository.js"; ‖ App.jsx: let auOhneDatei=null;if(payload.fileAtt&&typ==="krank"){const au=await ‖ App.jsx: else if(payload.fileAtt){const fid=uid();await saveFile(fid,payload.fi ; jeton (App.jsx/styles.js/roles.js), lignes remplacées, écran à vérifier (nav) |
| fix/ma-au | K3-FIX-MA-AU: Toast-Übersetzung am Renderpunkt, Schirm-Bank, Liste „leer mit Absicht“ | App.jsx, MaAuNachreichen.jsx | REPRIS | c051df0b05 : +5 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. App.jsx: if(auOhneDatei)toast(krankOhneDateiWort(auOhneDatei.offline),"warn");e ‖ MaAuNachreichen.jsx: if (tor.fehler) { toast && toast(tor.fehler, "warn"); return; } ‖ MaAuNachreichen.jsx: toast && toast("📎 AU-Bescheinigung nachgereicht");   // le toast se tr ; jeton (App.jsx/styles.js/roles.js), lignes remplacées, écran à vérifier (nav) |

### fix/luecken-statistik @1f5e507515 (2026-10-30) · base prod ad11ace5f4 · 5 commit(s) hors prod
En clair : Statistik : salaire inconnu dit, trimestre, marge ; choix de période dans le cockpit GF.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| fix/luecken-statistik | fix(statistik, projekte): K4-Lücken G15/G16/G22/G23/G26 (Lohn unbekannt, Quartal, Marge gesichert, Ist bis heute, Projektliste-Memo) | projekte.js, GfCockpit.jsx, logic.js +8 | REPRIS | d59681812b : +112 lignes de code, 4 identiques et 33 réécrites en prod ; absentes p. ex. projekte.js: import { projektIst, budgetStand } from "../../projekte/logic.js"; imp ‖ projekte.js: try { ist = projektIst({ weeks, projekt: p, katalogKunde: kataloge[p.k ‖ GfCockpit.jsx: kennzahlen, kacheln, stundenJeName, fuelModus, welt, geldFehler, lohnF ; paie : clé AUS lohn:…, écran à vérifier (nav) |
| fix/luecken-statistik | pas de fonction — test(statistik): Nachbarbänke kennen die Periode »quartal« (K4-Lücke G16) | agenten-szenario-s76-periode-ueberlebt-f5.test.js, logic.test.js | pas de fonction | bf9fe1e40d (bancs/outils/docs) |
| fix/luecken-statistik | pas de fonction — test(statistik): drei Nachbarbänke ziehen G15/G16 inhaltlich nach (K3-PRÜFER-H Befund 1) | MEDIUM-schirme-und-urteil.test.js, C-SUR-routes.test.js, r33-pdf-excel-seaue-als-zeilen.test.js | pas de fonction | 7b82368dfe (bancs/outils/docs) |
| fix/luecken-statistik | feat(statistik, cockpit): Rest K1-QUARTAL — Periodenwahl im GF-Cockpit, 27-5/27-6/27-9/27-10 | App.jsx, bilanzWoche.js, GfCockpit.jsx +2 | REPRIS | e897795485 : +25 lignes de code, 0 identiques et 2 réécrites en prod ; absentes p. ex. App.jsx: import { DAYS, DAYS_S, isoWeek, dateLabel, isoDay, weekTagFor, montagV ‖ App.jsx: import { seedeDemoStatistik } from "../modules/statistik/repository.js ‖ App.jsx: {view==="quartal"&&<QuartalView data={data} zurQuartalsbilanz={allow.i ; jeton (App.jsx/styles.js/roles.js), lignes remplacées, jeton src/lib + relecture s-lib37, écran à vérifier (nav) |
| fix/luecken-statistik | pas de fonction — FEHLER 28 : Register LAUF-4 neu erzeugt, nur ueber die Generatoren | docs seulement | pas de fonction | 1f5e507515 (bancs/outils/docs) |

### fix/luecken-fehlertexte-k1b @12e5634f06 (2026-10-30) · base prod 5c04500b7d · 10 commit(s) hors prod
En clair : Erreurs de lecture signalées partout ; messages d'erreur en allemand (suite : Unterkunft, LN).

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| fix/luecken-fehlertexte-k1b | fix(G6): sGetPraefix und sGetViele melden Lesefehler wie sGet | leseFehler.js, storage.js | REPRIS | 016674fba9 : +7 lignes de code, 0 identiques et 2 réécrites en prod ; absentes p. ex. leseFehler.js: if (online() && !k.endsWith("*") && !VON_UNS_IM_BAND.has(k)) { VON_UNS ‖ leseFehler.js: export const PLAN_QUELLE = Object.freeze(["plan:index", "plan:week:*"] ‖ storage.js: leseFehlerFrei(key);   // K1-FEHLERTEXTE (G6) : la lecture groupée réu ; jeton src/lib + relecture s-lib37 |
| fix/luecken-fehlertexte-k1b | fix(G6/G7, 37-5, 37-6): Fehlerzustaende auf Deutsch, Listen sagen « nicht geladen » | FaulerBildschirm.jsx, KundenModus.jsx, LeseFehler.jsx +39 | REPRIS | 3648f916fb : +139 lignes de code, 0 identiques et 70 réécrites en prod ; absentes p. ex. FaulerBildschirm.jsx: : tt("Ein Fehler ist aufgetreten. Bitte neu laden — bleibt der Fehler, ‖ KundenModus.jsx: import { fehlerKlartext } from "../lib/fehlerKlartext.js"; import { us ‖ LeseFehler.jsx: if (f // fehler) return <LeseFehlerHinweis quelle={quelle} fehler={!!f ; jeton (App.jsx/styles.js/roles.js), lignes remplacées, paie : clé AUS lohn:…, écran à vérifier (nav) |
| fix/luecken-fehlertexte-k1b | fix(G6): Vorschuss-Fehlerzustand in LohnabzuegeTab zeilenneutral | LohnabzuegeTab.jsx | REPRIS | 41eaefbe3a : +1 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. LohnabzuegeTab.jsx: {!vorschuesse.length && (vq.isError ? <LeseFehlerHinweis fehler onErne ; paie : clé AUS lohn:…, écran à vérifier (nav) |
| fix/luecken-fehlertexte-k1b | wip(G6): Abfragen-Kanal (meta.lesefehler) und Fehlerzustaende Unterkunft, LN | queryClient.js, kollisionsText.js, leseFehler.js +11 | REPRIS | 00f1abfbb6 : +75 lignes de code, 0 identiques et 22 réécrites en prod ; absentes p. ex. queryClient.js: import { leseFehlerMelden, leseFehlerFrei, leseFehlerAbfrageSetzen, le ‖ queryClient.js: const kanalName = (query) => { ‖ queryClient.js: const n = query && query.meta && query.meta.lesefehler; ; jeton src/lib + relecture s-lib37, écran à vérifier (nav) |
| fix/luecken-fehlertexte-k1b | wip(G6): Fehlerzustaende Lohn, Postfach, Akte, Fahrgemeinschaft, Statistik, App-Hilfsdaten | LeseFehler.jsx, App.jsx, leseFehler.js +17 | REPRIS | a2dc88edeb : +78 lignes de code, 2 identiques et 29 réécrites en prod ; absentes p. ex. LeseFehler.jsx: export function QuellenFehler({ quellen = [], className = "hint", text ‖ LeseFehler.jsx: const fehlt = quellen.filter((x) => x && x[1]); ‖ LeseFehler.jsx: if (!fehlt.length) return null; ; jeton (App.jsx/styles.js/roles.js), lignes remplacées, jeton src/lib + relecture s-lib37, paie : clé AUS lohn:…, écran à vérifier (nav) |
| fix/luecken-fehlertexte-k1b | wip(G6): restliche Abfragen — Hooks mit fehler/erneut, Kanal fuer Hilfsdaten, Bank gruen | GlobalSearch.jsx, App.jsx, nkLage.js +44 | REPRIS | c2ecddc596 : +100 lignes de code, 0 identiques et 27 réécrites en prod ; absentes p. ex. GlobalSearch.jsx: const dokQ = useQuery({ ...dokumenteListeAbfrage(), meta: { lesefehler ‖ MonatsAbschluss.jsx: import { tt } from "../../../i18n.js"; import { LeseFehlerHinweis } fr ‖ MonatsAbschluss.jsx: const alleQ = useQuery({ meta: { lesefehler: "Monatsabschlüsse" }, ; jeton (App.jsx/styles.js/roles.js), lignes remplacées, jeton src/lib + relecture s-lib37, paie : clé AUS lohn:…, écran à vérifier (nav) |
| fix/luecken-fehlertexte-k1b | wip(G6): Anker zeilenneutral (kontrollen Delta 0) | MonatsAbschluss.jsx, AbwesenheitenView.jsx, MaAnschlaege.jsx +7 | REPRIS | 1c4091222d : +12 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. MonatsAbschluss.jsx: if (laedt) return null; if (q.isError) return <LeseFehlerHinweis fehle ‖ MaSonstigeAntraege.jsx: <div className="kf-lt">{sa.fehler && <LeseFehlerHinweis fehler onErneu ‖ BaustellenPostfach.jsx: const finQ = useQuery({ queryKey: ["fin", "raw"], queryFn: () => sGet( ; paie : clé AUS lohn:…, écran à vérifier (nav) |
| fix/luecken-fehlertexte-k1b | wip(G6): Kanal ueber Cache-Ereignisse (Baenke mit react-query-Mock), useAbfrageImKanal, Nachbarbaenke | queryClient.js, App.jsx, leseFehlerHook.js +3 | REPRIS | dde4a3a8ad : +27 lignes de code, 0 identiques et 5 réécrites en prod ; absentes p. ex. queryClient.js: import { QueryClient } from "@tanstack/react-query"; ‖ queryClient.js: function kanalAnschliessen(client) { ‖ queryClient.js: const cache = client && typeof client.getQueryCache === "function" ? c ; jeton (App.jsx/styles.js/roles.js), lignes remplacées, jeton src/lib + relecture s-lib37, écran à vérifier (nav) |
| fix/luecken-fehlertexte-k1b | fix(G6): Datencenter-Hinweis « Nicht gelesene Quellen » nutzt die vorhandene Klasse .hint statt der undefinierten .vw-hinweis | DatencenterView.jsx | DÉJÀ | ef0eed99f9 : 1/1 lignes de code identiques en prod, 1/1 avec les réécrites ; preuve `src/modules/datencenter/components/DatencenterView.jsx:640` |
| fix/luecken-fehlertexte-k1b | pas de fonction — fix(FEHLER 8): liens- und kontroll-Register über die Generatoren neu erzeugt | docs seulement | pas de fonction | 12e5634f06 (bancs/outils/docs) |

### fix/luecken-fehlertexte-k1 @e033ecc896 (2026-10-30) · base prod 5c04500b7d · 5 commit(s) hors prod
En clair : Erreurs de lecture signalées partout ; messages d'erreur en allemand ; listes « non chargé ».

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| fix/luecken-fehlertexte-k1 | fix(G6): sGetPraefix und sGetViele melden Lesefehler wie sGet | leseFehler.js, storage.js | REPRIS | 016674fba9 : +7 lignes de code, 0 identiques et 2 réécrites en prod ; absentes p. ex. leseFehler.js: if (online() && !k.endsWith("*") && !VON_UNS_IM_BAND.has(k)) { VON_UNS ‖ leseFehler.js: export const PLAN_QUELLE = Object.freeze(["plan:index", "plan:week:*"] ‖ storage.js: leseFehlerFrei(key);   // K1-FEHLERTEXTE (G6) : la lecture groupée réu ; jeton src/lib + relecture s-lib37 |
| fix/luecken-fehlertexte-k1 | fix(G6/G7, 37-5, 37-6): Fehlerzustaende auf Deutsch, Listen sagen « nicht geladen » | FaulerBildschirm.jsx, KundenModus.jsx, LeseFehler.jsx +39 | REPRIS | 3648f916fb : +141 lignes de code, 0 identiques et 71 réécrites en prod ; absentes p. ex. FaulerBildschirm.jsx: : tt("Ein Fehler ist aufgetreten. Bitte neu laden — bleibt der Fehler, ‖ KundenModus.jsx: import { fehlerKlartext } from "../lib/fehlerKlartext.js"; import { us ‖ LeseFehler.jsx: if (f // fehler) return <LeseFehlerHinweis quelle={quelle} fehler={!!f ; jeton (App.jsx/styles.js/roles.js), lignes remplacées, paie : clé AUS lohn:…, écran à vérifier (nav) |
| fix/luecken-fehlertexte-k1 | fix(G6): Vorschuss-Fehlerzustand in LohnabzuegeTab zeilenneutral | LohnabzuegeTab.jsx | REPRIS | 41eaefbe3a : +1 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. LohnabzuegeTab.jsx: {!vorschuesse.length && (vq.isError ? <LeseFehlerHinweis fehler onErne ; paie : clé AUS lohn:…, écran à vérifier (nav) |
| fix/luecken-fehlertexte-k1 | fix(G6): Datencenter-Hinweis « Nicht gelesene Quellen » nutzt die vorhandene Klasse .hint statt der undefinierten .vw-hinweis | DatencenterView.jsx | DÉJÀ | 8209628161 : 1/1 lignes de code identiques en prod, 1/1 avec les réécrites ; preuve `src/modules/datencenter/components/DatencenterView.jsx:640` |
| fix/luecken-fehlertexte-k1 | pas de fonction — fix(FEHLER 8): liens- und kontroll-Register über die Generatoren neu erzeugt | docs seulement | pas de fonction | e033ecc896 (bancs/outils/docs) |

### fix/luecken-dokumente @92ba0aa9e5 (2026-10-30) · base prod ad11ace5f4 · 5 commit(s) hors prod
En clair : Documents : refusé → nouvelle version ; dossier lit le LN numérique ; garde serveur.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| fix/luecken-dokumente | fix(luecken-dokumente): G18–G21 — abgelehnt → neue Version, Mappe liest digitale LN, zweite NK-Meldung am Server, Nachweis-Paket aus der Mappe | AuditMappe.jsx, NkRegister.jsx, mappePaket.js +5 | REPRIS | 947fa07492 : +74 lignes de code, 4 identiques et 2 réécrites en prod ; absentes p. ex. NkRegister.jsx: console.warn("[nk] " + nom, e); setRefus({ ...nkSchreibFehler(e), gest ‖ mappePaket.js: import { clean } from "../../lib/format.js"; ‖ mappePaket.js: import { isoDay, dayDate } from "../../lib/dates.js"; ; migration : numéro A.mig neuf, git mv, corps inchangé ou v2 relue, écran à vérifier (nav) |
| fix/luecken-dokumente | fix(luecken-dokumente): Migration G20 auf K4-Block umnummeriert (20261031110100) | 20261031099610_luecke_g20_nk_ergaenzung_anhaengen.sql, 20261031110100_luecke_g20_nk_ergaenzung_anhaengen.sql | REPRIS | 917a8dd75e : +10 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. 20261031110100_luecke_g20_nk_ergaenzung_anhaengen.sql: update public.app_state_teilrecht ‖ 20261031110100_luecke_g20_nk_ergaenzung_anhaengen.sql: set regel = jsonb_set(regel, '{fremd,teile,ergaenzungen}', ‖ 20261031110100_luecke_g20_nk_ergaenzung_anhaengen.sql: '{"form":"liste","kein_weg":true,"neu":["hat:von","hat:am"]}'::jsonb,  ; migration : numéro A.mig neuf, git mv, corps inchangé ou v2 relue |
| fix/luecken-dokumente | pas de fonction — test(luecken-dokumente): Nachbar-Pin deckung-rot-pforten auf G18 nachgezogen; G19-Lader-Bank mit Lastreserve | deckung-rot-pforten.test.js, luecke-g19-digitale-ln-in-der-mappe.test.js | pas de fonction | c83e8275a6 (bancs/outils/docs) |
| fix/luecken-dokumente | fix(luecken-dokumente): 110100 mit Tabellen-Wache (to_regclass), MA-Regel verlangt `von` (hat:von vor name:von) | 20261031110100_luecke_g20_nk_ergaenzung_anhaengen.sql | REPRIS | a7fee54edb : +3 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. 20261031110100_luecke_g20_nk_ergaenzung_anhaengen.sql: if to_regclass('public.app_state_teilrecht') is null then return; end  ‖ 20261031110100_luecke_g20_nk_ergaenzung_anhaengen.sql: if to_regclass('public.app_state_ma_schreibregel') is null then return ‖ 20261031110100_luecke_g20_nk_ergaenzung_anhaengen.sql: '{"form":"liste","kein_weg":true,"neu":["hat:von","name:von","hat:am"] ; migration : numéro A.mig neuf, git mv, corps inchangé ou v2 relue |
| fix/luecken-dokumente | fix(luecken-dokumente): Register-Anker neutral — AuditMappe, DatencenterNachweisPaket, mappeQuellen zeilengleich zur Basis | AuditMappe.jsx, mappePaket.js, mappeQuellen.js +1 | REPRIS | 92ba0aa9e5 : +28 lignes de code, 2 identiques et 4 réécrites en prod ; absentes p. ex. AuditMappe.jsx: const [rueckzugGrund, setRueckzugGrund] = useState(""); const [paketLa ‖ AuditMappe.jsx: const pakete = useMemo(() => (mappe ? mappeFuerPaket({ umfang: mappe.u ‖ AuditMappe.jsx: <p className="amp-satz">{tt("Das Nachweis-Paket aus dieser Mappe trägt ; écran à vérifier (nav) |

### fix/luecken-datencenter @49eef180a9 (2026-10-30) · base prod ad11ace5f4 · 3 commit(s) hors prod
En clair : Datencenter ne lit que les sources des catégories visibles ; journal de suppression.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| fix/luecken-datencenter | fix(G5/22-1/22-3/22-4/22-14): Datencenter liest nur die Quellen der sichtbaren Kategorien | DatencenterView.jsx, hooks.js, quellenTeil.js | REPRIS | 3e7fd61cf1 : +18 lignes de code, 1 identiques et 8 réécrites en prod ; absentes p. ex. DatencenterView.jsx: </JosanWahl>{dz.statusUngelesen && <div className="fns" data-testid={" ‖ hooks.js: const nurQuellen = useMemo(   // G5 (30.10.2026) : sans catégorie, les ‖ hooks.js: () => (nurKategorie && einstQ.data ? quellenFuerKategorie(nurKategorie ; écran à vérifier (nav) |
| fix/luecken-datencenter | fix(G5/22-14): Lösch-Protokoll über Modul-Zwischenspeicher, Teil-Lesung mit vollem Cache als Platzhalter | DatencenterView.jsx, hooks.js, loeschProtokoll.js | REPRIS | 63f145daff : +21 lignes de code, 1 identiques et 3 réécrites en prod ; absentes p. ex. DatencenterView.jsx: import { useEffect, useMemo, useRef, useState } from "react"; import { ‖ DatencenterView.jsx: const [protokoll, setProtokoll] = useState(() => loeschProtokollGemerk ‖ DatencenterView.jsx: useEffect(() => { let ok = true; const lesen = (frisch) => loeschProto ; écran à vérifier (nav) |
| fix/luecken-datencenter | pas de fonction — docs(lauf4): Register über die Generatoren nachgezogen, liens.mjs und --plan (FEHLER 15, K3-PRÜFER-H ROT) | docs seulement | pas de fonction | 49eef180a9 (bancs/outils/docs) |

### fix/luecken-aufgaben @5154555a8a (2026-10-30) · base prod ad11ace5f4 · 7 commit(s) hors prod
En clair : Nachträge modifiables/annulables ; rappel de Frist après le premier geste ; planbar.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| fix/luecken-aufgaben | fix(k4): Lücken G24/G27/G28 — Nachtrag ändern/stornieren, Fristerinnerung mit Aufrufer, planbar ohne tote todos | befehle.metier.js, KoordinationWaechter.jsx, ProjekteBereich.jsx +7 | REPRIS | 7983ec7d6c : +182 lignes de code, 41 identiques et 23 réécrites en prod ; absentes p. ex. befehle.metier.js: if (status === "storniert" && !String(notiz // "").trim()) ‖ befehle.metier.js: return "Ein Storno braucht seinen Grund — er steht im Verlauf des Nach ‖ befehle.metier.js: titel: "Nachtrag ändern", ; migration : numéro A.mig neuf, git mv, corps inchangé ou v2 relue, jeton src/lib + relecture s-lib37, écran à vérifier (nav) |
| fix/luecken-aufgaben | pas de fonction — test(k4): Nachbarbänke auf storniert nachgezogen (familie15), G28-PGlite ohne Glocken-Annahme | lauf500.familie15.test.js, kv-spiegel-verwaltung-dokumente-pglite.test.js | pas de fonction | 1cc187e9b8 (bancs/outils/docs) |
| fix/luecken-aufgaben | fix(k4): G24 — Import von NACHTRAG_AENDERBAR auf eigener Zeile (merge-tree mit fix/luecken-statistik) | ProjekteBereich.jsx | REPRIS | a45bd0b3c9 : +2 lignes de code, 0 identiques et 1 réécrites en prod ; absentes p. ex. ProjekteBereich.jsx: import { nachtragEinreichen, nachtragAendern } from "../../../lib/befe ; écran à vérifier (nav) |
| fix/luecken-aufgaben | fix(koordination): Fristerinnerung erst nach der ersten Geste, Register über die Generatoren (FEHLER 14, K3-PRÜFER-G ROT, Teil-Delta) | KoordinationWaechter.jsx, nachtrag.js, repository.js +1 | REPRIS | 7c70cdeed3 : +29 lignes de code, 1 identiques et 1 réécrites en prod ; absentes p. ex. KoordinationWaechter.jsx: import { fristErinnerungTour, msBisMorgen, aufErsteGeste } from "../.. ‖ KoordinationWaechter.jsx: const [geste, setGeste] = useState(false);   // FEHLER 14 : erst nach  ‖ KoordinationWaechter.jsx: useEffect(() => aufErsteGeste(() => setGeste(true)), []); ; écran à vérifier (nav) |
| fix/luecken-aufgaben | pas de fonction — docs(lauf4): Faktenzeile projekteRepository.nachtragAendern, Kontroll-Tage und liens nachgezogen (FEHLER 14) | kontrollen.mjs | pas de fonction | caa905b103 (bancs/outils/docs) |
| fix/luecken-aufgaben | pas de fonction — docs(lauf4): kontrollen ⑦, Zitate von todo/repository.js auf die heutigen Zeilen (FEHLER 14) | kontrollen.mjs | pas de fonction | 6c36da53ef (bancs/outils/docs) |
| fix/luecken-aufgaben | pas de fonction — docs(lauf4): nachtragErfassen — der Rückweg « storniert » ist seit G24 gebaut, Zitate auf die heutigen Zeilen (FEHLER 14) | kontrollen.mjs | pas de fonction | 5154555a8a (bancs/outils/docs) |

### fix/koll-rest @ccf32e92bd (2026-10-30) · base prod ad11ace5f4 · 4 commit(s) hors prod
En clair : Écriture par entrée (et non le magasin entier) pour material, fuelreq, unterkunft, conf2, ln.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| fix/koll-rest | fix(koll-rest): Schreiben je Eintrag für material, fuelreq, unterkunft*, conf2, ln | kvEintraege.js, 20261031099650_koll_rest_eintraege.sql | REPRIS | 0eb3f4f1aa : +126 lignes de code, 0 identiques et 3 réécrites en prod ; absentes p. ex. kvEintraege.js: { re: /^state:material$/, domaene: "material", teile: [ ‖ kvEintraege.js: ...["inventar", "bewegungen", "rueckgaben", "verbrauch", "nichtErhalte ‖ kvEintraege.js: ...["vorschlagEntscheidungen", "qrEinzelKategorien", "geloeschteStammd ; migration : numéro A.mig neuf, git mv, corps inchangé ou v2 relue, jeton src/lib + relecture s-lib37 |
| fix/koll-rest | pas de fonction — test(koll-rest): Tür und MA-Wache, Spec-Gleichwertigkeit (Prüfpunkte #36 6522748447) | koll-rest-ma-wache-pglite.test.js | pas de fonction | 302d533307 (bancs/outils/docs) |
| fix/koll-rest | pas de fonction — test(koll-rest): Tür und MA-Wache je Schlüssel, robust gegen fix/w1b-ma-projektion | koll-rest-ma-wache-pglite.test.js | pas de fonction | 061dc18457 (bancs/outils/docs) |
| fix/koll-rest | pas de fonction — fix(koll-rest): Manifest ausstehend 099650, Bank auch vertraege/zahlungen | koll-rest-eintraege-pglite.test.js, manifest-abweichungen.json | pas de fonction | ccf32e92bd (bancs/outils/docs) |

### fix/k3-waechter-server @a1bd382c70 (2026-10-30) · base prod 467e93fb28 · 10 commit(s) hors prod
En clair : Cloches de surveillance liées au droit côté serveur ; montants manquants affichés « non visibles » au lieu de zéro.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| fix/k3-waechter-server | fix(k3-waechter-server): Wächter-Glocken serverseitig ans Recht gebunden; 08-B7 Knopf nur mit Schreibrecht; 08-B8 schreibRechte an alle Unterkunft-Reiter | App.jsx, UnterkunftBereich.jsx, UnterkunftEntscheidung.jsx +3 | REPRIS | e112ecb07d : +42 lignes de code, 2 identiques et 5 réécrites en prod ; absentes p. ex. UnterkunftBereich.jsx: toast={toast} akteur={akteur} drole={drole} schreibRechte={schreibRech ‖ UnterkunftBereich.jsx: toast={toast} akteur={akteur} drole={drole} schreibRechte={schreibRech ‖ UnterkunftBereich.jsx: drole={drole} schreibRechte={schreibRechte} />} ; migration : numéro A.mig neuf, git mv, corps inchangé ou v2 relue, jeton (App.jsx/styles.js/roles.js), lignes remplacées, écran à vérifier (nav) |
| fix/k3-waechter-server | fix(k3-waechter-server): 08-B4 state:unterkunft_entscheidungen einmal gelesen (gemeinsamer Abfrage-Schlüssel) | UnterkunftBereich.jsx, UnterkunftEntscheidung.jsx, UnterkunftWaechter.jsx +1 | REPRIS | 79b016509b : +5 lignes de code, 1 identiques et 1 réécrites en prod ; absentes p. ex. UnterkunftBereich.jsx: kraftstoffStamm = null, schreibRechte = null }) {   // 08-B8 : la surc ‖ UnterkunftBereich.jsx: const qR = useQuery({ queryKey: ["unterkunft", "regeln"], queryFn: ()  ‖ UnterkunftBereich.jsx: schreibRechte={schreibRechte} kraftstoffWerte={kraftstoffWerte} drole= ; écran à vérifier (nav) |
| fix/k3-waechter-server | fix(k3-waechter-server): 10-M1 fehlende Beträge als „nicht sichtbar“ statt (montant) | LeitstandBelege.jsx, logic.js | DÉJÀ (réécrit) | bc9ce27e53 : 0/3 lignes de code identiques en prod, 3/3 avec les réécrites ; preuve `src/modules/kraftstoff/components/LeitstandBelege.jsx:576 (réécrite)` |
| fix/k3-waechter-server | pas de fonction — fix(k3-waechter-server): 10-M2 Messbank-Double reicht Array-Parameter typgerecht durch (400 der versionierten Lesetür war ein Bank-Artefakt) | pgrest.mjs, m2-lesetuer-double-pglite.test.js | pas de fonction | d4647f7703 (bancs/outils/docs) |
| fix/k3-waechter-server | fix(k3-waechter-server): 10-M4 Warnung „Tankbeleg fehlt“ öffnet die Kraftstoff-Anfrage wie die Glocke | App.jsx | REPRIS | efdbdd07f1 : +3 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. App.jsx: function MaGrosseWarnung({data,name,me,onBelegOeffnen=null}){   // K3- ‖ App.jsx: {tab==="heute"&&!maDokId&&<MaGrosseWarnung data={data} name={name} me= ‖ App.jsx: {tab==="plan"&&<MaGrosseWarnung data={data} name={name} me={me} onBele ; jeton (App.jsx/styles.js/roles.js), lignes remplacées, écran à vérifier (nav) |
| fix/k3-waechter-server | pas de fonction — fix(k3-waechter-server): 10-K3 der MA sieht, ob die Aufrechnung für ihn freigeschaltet ist | waechter-server-client.test.jsx, MeineAnfragen.jsx, hooks.js +1 | pas de fonction | 5f494b9dd9 (commentaires seuls, ou lignes remplacées plus loin dans la même branche) |
| fix/k3-waechter-server | fix(k3-waechter-server): 10-K4 ganz verrechnete Freigabe — Glocke und Mahnung erklären den nötigen Beleg | logic.js, repository.js | REPRIS | 7c9829bdab : +1 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. repository.js: + (vollVerrechnet({ auszahlung, aufrechnung }) ? " " + VOLL_VERRECHNET ; réécrire sur la tête du jour |
| fix/k3-waechter-server | fix(k3-waechter-server): zitierte Dateien zeilenneutral (neue Logik in entscheidungRoh.js und k3Hinweise.js); Manifest ausstehend 20261031121000; Bank ohne Konto | LeitstandBelege.jsx, MeineAnfragen.jsx, hooks.js +9 | REPRIS | cbfcbf2b9a : +30 lignes de code, 2 identiques et 2 réécrites en prod ; absentes p. ex. LeitstandBelege.jsx: import { betragSichtbar } from "../k3Hinweise.js"; import { nachPhasen ‖ LeitstandBelege.jsx: {s.betragSichtbar === false ? <b className="kf-bew-b" title={tt("Beträ ‖ LeitstandBelege.jsx: {betragSichtbar(b) ? <b className={"kf-bew-b" + (b.betrag < 0 ? " neg" ; écran à vérifier (nav) |
| fix/k3-waechter-server | fix(k3-waechter-server): 10-K3 Aufrechnungs-Stand über eigenen Hook (gleiche Abfrage), ohne die Zeile von K1 zu berühren | MeineAnfragen.jsx, hooks.js | REPRIS | 9eef6b79b6 : +7 lignes de code, 4 identiques et 0 réécrites en prod ; absentes p. ex. MeineAnfragen.jsx: import { useKraftstoff, useAufrechnungFreigeschaltet } from "../hooks. ‖ MeineAnfragen.jsx: const ansicht = useDateiAnsicht({ toast }); const aufrechnungFreigesch ‖ hooks.js: export function useAufrechnungFreigeschaltet(me) { ; écran à vérifier (nav) |
| fix/k3-waechter-server | fix(k3-waechter-server): Generator-Bänke grün — liens (Lesezeilen mit queryKey, fuhrpark/hooks zeilenneutral, select benannt), leser-anker-poser (kein neuer data-anker),  | App.jsx, hooks.js, hooks.js +6 | REPRIS | a1bd382c70 : +21 lignes de code, 4 identiques et 1 réécrites en prod ; absentes p. ex. App.jsx: <span className="warn-gross-sub">{tt("Beleg fotografieren und in der T ‖ hooks.js: const aufrechnungAus = (d) => !!(d && d.aufrechnungFreigeschaltet); ‖ hooks.js: enabled: !!maId, select: aufrechnungAus, ; jeton (App.jsx/styles.js/roles.js), lignes remplacées, écran à vérifier (nav) |

### fix/k3-sperre-failclosed @de6bf0a54f (2026-10-30) · base prod ad11ace5f4 · 8 commit(s) hors prod
En clair : Verrous fermés en cas de doute (une seule règle) ; un seul endroit pour le taux horaire Büro ; question à l'export Büro ouvert.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| fix/k3-sperre-failclosed | fix(k3): Sperre fail-closed als eine Regel (17-M4, 16-K5) + Bereich 16 mittel (M1, M2, M6) | sperrLesung.js, repository.js, buero.js +7 | REPRIS | f497b31eec : +86 lignes de code, 3 identiques et 17 réécrites en prod ; absentes p. ex. sperrLesung.js: import { sGet, frischGelesen } from "./storage.js"; ‖ sperrLesung.js: export const SPERRE_UNBEKANNT_TEXT = "Sperrstand nicht lesbar — die Än ‖ sperrLesung.js: const offline = () => { try { return typeof navigator !== "undefined"  ; jeton src/lib + relecture s-lib37, paie : clé AUS lohn:…, écran à vérifier (nav) |
| fix/k3-sperre-failclosed | fix(k3): Bereich 16 klein – K2 (ein Ort für den Büro-Stundenlohn), K3 (data-lbl), K4 (Segment merken) | BueroTab.jsx, LohnBereich.jsx, lohnSegmentMerken.js | REPRIS | c69bffb399 : +16 lignes de code, 2 identiques et 1 réécrites en prod ; absentes p. ex. BueroTab.jsx: import { abschlussRepository } from "../../abschluss/repository.js"; i ‖ BueroTab.jsx: {kForm.modus !== "fix" ? <label data-testid="buero-kondition-stundenlo ‖ LohnBereich.jsx: import { mitarbeiterVerlaufDokument } from "../export.js"; import { ba ; paie : clé AUS lohn:…, écran à vérifier (nav) |
| fix/k3-sperre-failclosed | fix(k3): eintragenViele als Methode von _roh; Wächter lesen wieder per sGet (gate-sweep, interaktion) | sperrLesung.js, buero.js, repository.js | REPRIS | 94583ad99d : +8 lignes de code, 0 identiques et 2 réécrites en prod ; absentes p. ex. sperrLesung.js: export function sperrSicher(key, { streng = false } = {}) { ‖ sperrLesung.js: try { frisch = !!frischGelesen(key); } catch { frisch = true; }   // d ‖ sperrLesung.js: return frisch // (!streng && offline()); ; jeton src/lib + relecture s-lib37, paie : clé AUS lohn:… |
| fix/k3-sperre-failclosed | fix(k3): eintragenViele mit der Inhalts-Garde von eintragen und @rueckweg (Gate-Sweep: IDEMPOTENCE, RÜCKWEG grün) | buero.js | REPRIS | 3bbcae7ccc : +11 lignes de code, 3 identiques et 0 réécrites en prod ; absentes p. ex. buero.js: const schonGeschrieben = (ein, alt) => { ‖ buero.js: if (ein.clientRequestId) return alt.find((x) => x && x.clientRequestId ‖ buero.js: const gleicherInhalt = Number.isFinite(jetztMs) && alt.find((x) => x & ; paie : clé AUS lohn:… |
| fix/k3-sperre-failclosed | pas de fonction — fix(k3): FAKTEN für bueroRepository.eintragenViele (Drehbuch 02.12, Büro-Kalender, Anker bk-uebernehmen) | kontrollen.mjs | pas de fonction | 08e4b328fd (bancs/outils/docs) |
| fix/k3-sperre-failclosed | fix(k3): 16-M6 ohne neue Schreib-Tür – „Monat übernehmen“ = eintragen({ sammel }) | buero.js, BueroKalender.jsx | REPRIS | 42ab6cff8b : +4 lignes de code, 0 identiques et 2 réécrites en prod ; absentes p. ex. buero.js: if (Array.isArray(sammel)) return eintragenVieleRoh(sammel, { akteur } ‖ BueroKalender.jsx: const r = await bueroRepository.eintragen({ akteur: wer, sammel: neue. ; paie : clé AUS lohn:…, écran à vérifier (nav) |
| fix/k3-sperre-failclosed | pas de fonction — docs(k3): RENDU-Dokument – 16-M6 als eintragen({ sammel }), keine neue Schreib-Tür | docs seulement | pas de fonction | b861d08302 (bancs/outils/docs) |
| fix/k3-sperre-failclosed | fix(k3): 16-M2 – Export-Hunk lässt die catch-Zeile stehen, kein Nachbar-Konflikt mit W1D | BueroTab.jsx | REPRIS | de6bf0a54f : +3 lignes de code, 1 identiques et 0 réécrites en prod ; absentes p. ex. BueroTab.jsx: if (!(await bueroExportOffenBestaetigt({ geschlossen, monat, frage })) ‖ BueroTab.jsx: try { vermerk = bueroExportVermerk(bAbschluss); } ; paie : clé AUS lohn:…, écran à vérifier (nav) |

### fix/k3-reparatur-freigabe @adbc7bd386 (2026-10-30) · base prod ad11ace5f4 · 7 commit(s) hors prod
En clair : Fuhrpark : Freigabe de réparation par la GF avec un droit propre, et autres constats Fuhrpark.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| fix/k3-reparatur-freigabe | 09-H2: Reparatur-Freigabe der GF mit eigenem Recht | rechteKatalog.js, FuhrparkBereich.jsx, ReparaturFreigabe.jsx +4 | REPRIS | 7e22ea487d : +76 lignes de code, 0 identiques et 2 réécrites en prod ; absentes p. ex. rechteKatalog.js: { recht: "sonder.reparatur_freigeben", gruppe: "Fuhrpark", label: "Rep ‖ FuhrparkBereich.jsx: {(e.panneStatus === "geschaetzt" // e.panneStatus === "abgelehnt") &&  ‖ FuhrparkBereich.jsx: {(e.panneStatus === "an_leitung" // e.panneStatus === "freigegeben") & ; migration : numéro A.mig neuf, git mv, corps inchangé ou v2 relue, jeton src/lib + relecture s-lib37, écran à vérifier (nav), droit : interrupteur AUS |
| fix/k3-reparatur-freigabe | 09-M4, 09-K1 bis K6: übrige Fuhrpark-Befunde (Zusatz Leitstand-3) | AnfrageZuordnen.jsx, FuehrerscheinWaechter.jsx, FuhrparkBereich.jsx +6 | REPRIS | e65e39be14 : +94 lignes de code, 1 identiques et 4 réécrites en prod ; absentes p. ex. AnfrageZuordnen.jsx: import { useState } from "react"; ‖ AnfrageZuordnen.jsx: import { tt } from "../../../i18n.js"; ‖ AnfrageZuordnen.jsx: import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; ; écran à vérifier (nav) |
| fix/k3-reparatur-freigabe | 09-H2/K4/K5/M4/K6: Importe auf bestehende Zeilen | FuhrparkBereich.jsx, FuhrparkWaechter.jsx | REPRIS | 771530fd06 : +1 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. FuhrparkWaechter.jsx: import { waechterTor, sollSignatur } from "../../notifications/waechte ; écran à vérifier (nav) |
| fix/k3-reparatur-freigabe | pas de fonction — 09-Bank: zitierte Zeilen statt Gesamtzahl prüfen | audit-09-m4-k1-k6-fuhrpark-rest.test.jsx | pas de fonction | 9bd5ad0285 (bancs/outils/docs) |
| fix/k3-reparatur-freigabe | 09: Bänke der Nachbarn grün (Render ohne Props, K4-Rückfrage am Knopf, K3 Periode am Beginn) | anfrageZuordnen.js, AnfrageZuordnen.jsx, FuehrerscheinWaechter.jsx +4 | REPRIS | cd795f7051 : +25 lignes de code, 1 identiques et 0 réécrites en prod ; absentes p. ex. anfrageZuordnen.js: export function anfrageZuordnenAntwort(fahrzeug) { ‖ anfrageZuordnen.js: const kz = fahrzeug ? `${fahrzeug.kennzeichen}${fahrzeug.name ? " · "  ‖ anfrageZuordnen.js: return `Dir wurde das Fahrzeug ${kz} zugeordnet.`; ; écran à vérifier (nav) |
| fix/k3-reparatur-freigabe | 09 Delta: neue Anker als data-testid (leser-anker-poser ⑬) | AnfrageZuordnen.jsx, FuhrparkBereich.jsx, ReparaturFreigabe.jsx | REPRIS | da50c438dd : +8 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. AnfrageZuordnen.jsx: return (<span className="kf-lt-akt no-print" data-testid="fuhrpark-anf ‖ FuhrparkBereich.jsx: <div className="hint">{tt("Der Führerschein JEDES Mitarbeiters wird hi ‖ ReparaturFreigabe.jsx: if (!darf) return <span className="fns" data-testid="fuhrpark-panne-wa ; écran à vérifier (nav) |
| fix/k3-reparatur-freigabe | fix(rechte): 20261031120100 schreibt den Katalog vor role_permissions (09-H2, FEHLER 7, K4-PRÜFER-REP ROT) | 20261031120100_k3_reparatur_freigabe_recht.sql | REPRIS | adbc7bd386 : +7 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. 20261031120100_k3_reparatur_freigabe_recht.sql: insert into public.rechte_katalog (recht, art, gruppe, label, erklaeru ‖ 20261031120100_k3_reparatur_freigabe_recht.sql: ('sonder.reparatur_freigeben', 'sonder', 'Fuhrpark', 'Reparatur freige ‖ 20261031120100_k3_reparatur_freigabe_recht.sql: 'Gibt eine Reparatur-Rechnung des Fuhrparks frei oder lehnt sie mit Gr ; migration : numéro A.mig neuf, git mv, corps inchangé ou v2 relue |

### fix/k3-ma-dokumente @c0c59ef82c (2026-10-30) · base prod ad11ace5f4 · 4 commit(s) hors prod
En clair : Mes documents : suppression avec confirmation, erreurs en allemand, compte sans dossier, erreurs photo.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| fix/k3-ma-dokumente | K3 Bereich 04: Meine Dokumente, Löschen mit Rückfrage, Passwortfehler deutsch, Konto ohne Akte, Änderung melden, Dateifehler (04-1, 04-4, 04-6, 04-7, 04-9, 04-11, 04-14) | App.jsx, MaProfilDokumente.jsx, profilHilfen.js +2 | REPRIS | 5172a12b31 : +141 lignes de code, 0 identiques et 1 réécrites en prod ; absentes p. ex. App.jsx: {tab==="profil"&&<MaProfil me={me} data={data} lohn={lohn} setStammdat ‖ App.jsx: const[qn,setQn]=useState("");const[qd,setQd]=useState("");const[qf,set ‖ App.jsx: const[busyPw,setBusyPw]=useState(false);const[showP,setShowP]=useState ; migration : numéro A.mig neuf, git mv, corps inchangé ou v2 relue, jeton (App.jsx/styles.js/roles.js), lignes remplacées, écran à vérifier (nav) |
| fix/k3-ma-dokumente | K3 Bereich 04: Manifest für meine_dokumente, Anker der Nachbar-Wächter, ttSatz für „noch N Tage“, eslint | App.jsx, MaProfilDokumente.jsx | DÉJÀ (réécrit) | 5dc014573d : 0/1 lignes de code identiques en prod, 1/1 avec les réécrites ; preuve `src/legacy/App.jsx:21759 (réécrite)` |
| fix/k3-ma-dokumente | K3 Bereich 04, zweiter Teil: Foto-Fehler getrennt, 5-min-Speicher für Lohnabrechnungen/Unterweisungen, MA-Boot ohne Personalakte, Verfügbarkeit entprellt + Sprungmarken,  | App.jsx, eigene-unterweisungen.js, entprellen.js +6 | REPRIS | 0e909c3260 : +71 lignes de code, 0 identiques et 3 réécrites en prod ; absentes p. ex. App.jsx: import { eigeneUnterweisungenGemerkt as eigeneUnterweisungen } from ". ‖ App.jsx: import { frage } from "../lib/frage.js"; import { MeineDokumente, Aend ‖ App.jsx: const setVerf=(v)=>{setVerfS(v);verfSchreiber.plane(()=>spiegelSchreib ; jeton (App.jsx/styles.js/roles.js), lignes remplacées, jeton src/lib + relecture s-lib37, paie : clé AUS lohn:…, écran à vérifier (nav), droit : interrupteur AUS |
| fix/k3-ma-dokumente | K3 Bereich 04 Delta: LIENS-PLAN über liens.mjs --plan, Datei-Merker ans Konto gebunden, eslint (Sprungmarken-Helfer nach profilHilfen) | MaProfilDokumente.jsx, profilHilfen.js, meineAbrechnungen.js | REPRIS | c0c59ef82c : +19 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. MaProfilDokumente.jsx: import { passwortFehlerText, AENDERUNG_VORLAGE, antragVorlageSetzen, P ‖ profilHilfen.js: import { kontoAktuell } from "../lib/storage.js"; ‖ profilHilfen.js: import { tt } from "../i18n.js"; ; paie : clé AUS lohn:…, écran à vérifier (nav) |

### fix/k3-ma-antraege @f46eb0af62 (2026-10-30) · base prod ad11ace5f4 · 5 commit(s) hors prod
En clair : Le salarié envoie son AU après coup, Krankmeldung hors ligne sans fichier ; retrait de demandes, motif, question en retour.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| fix/k3-ma-antraege | K3-FIX-MA-AU: MA reicht AU nach (02-H1), Krankmeldung offline ohne Datei (02-H3) | App.jsx, MaAuNachreichen.jsx, maAu.js +1 | REPRIS | 6300f6af62 : +66 lignes de code, 2 identiques et 0 réécrites en prod ; absentes p. ex. App.jsx: let auOhneDatei=null;if(payload.fileAtt&&typ==="krank"){const au=await ‖ App.jsx: else if(payload.fileAtt){const fid=uid();await saveFile(fid,payload.fi ‖ App.jsx: {tab==="antr"&&<MaAntraege antraege={antraege} name={name} setModal={s ; jeton (App.jsx/styles.js/roles.js), lignes remplacées, écran à vérifier (nav) |
| fix/k3-ma-antraege | K3-FIX-MA-AU: Toast-Übersetzung am Renderpunkt, Schirm-Bank, Liste „leer mit Absicht“ | App.jsx, MaAuNachreichen.jsx | REPRIS | c051df0b05 : +5 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. App.jsx: if(auOhneDatei)toast(krankOhneDateiWort(auOhneDatei.offline),"warn");e ‖ MaAuNachreichen.jsx: if (tor.fehler) { toast && toast(tor.fehler, "warn"); return; } ‖ MaAuNachreichen.jsx: toast && toast("📎 AU-Bescheinigung nachgereicht");   // le toast se tr ; jeton (App.jsx/styles.js/roles.js), lignes remplacées, écran à vérifier (nav) |
| fix/k3-ma-antraege | K3-MA-AU-2: MA-Anträge zurückziehen, Grund/Rückfrage, Status-Wort, Bis min, Formular-Rückfall (02-M1/M2/K1/K2/K4) | App.jsx, MaAntragAktionen.jsx, maAntragListe.js +2 | REPRIS | 9ca4891eba : +90 lignes de code, 2 identiques et 3 réécrites en prod ; absentes p. ex. App.jsx: import { abwesenheitTor } from "../modules/abwesenheit/repository.js"; ‖ App.jsx: setTab("plan");}} zumChat={()=>{setChatStart({seg:"dispo",t:Date.now() ‖ App.jsx: return <>{d.art?tt(d.art):""}{d.text}</>;})()}{a.betrag?` · ${euro(a.b ; jeton (App.jsx/styles.js/roles.js), lignes remplacées, écran à vérifier (nav) |
| fix/k3-ma-antraege | K3-MA-AU-2: Delta zu ROT 6527648837 — Nachbar-Anker halten, Antworten-Start einmalig | App.jsx | REPRIS | 3e34f607a4 : +5 lignes de code, 0 identiques et 1 réécrites en prod ; absentes p. ex. App.jsx: const[tab,setTab]=useState("heute");const[chatStart,setChatStart]=useS ‖ App.jsx: {tab==="chat"&&<MaChat data={data} name={name} me={me} msgs={msgsSicht ‖ App.jsx: const[seg,setSeg]=useState("team");useEffect(()=>{if(start&&start.seg= ; jeton (App.jsx/styles.js/roles.js), lignes remplacées, écran à vérifier (nav) |
| fix/k3-ma-antraege | FEHLER 27 : .ma-antrag-aktionen etait ecrite et jamais definie | styles.js | REPRIS | f46eb0af62 : +1 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. styles.js: .an-item-f,.ma-an-f{display:flex;align-items:center;gap:8px;flex-wrap: ; jeton (App.jsx/styles.js/roles.js), lignes remplacées, écran à vérifier (nav) |

### fix/k3-fg-ma @7677639ae4 (2026-10-30) · base prod 2531781c2d · 3 commit(s) hors prod
En clair : Fahrgemeinschaft : le chemin « Fahrten » atteint le salarié ; pas plus de places que de sièges ; une cloche par geste.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| fix/k3-fg-ma | fix(fahrgemeinschaft): der Handweg « Fahrten » erreicht den MA (Audit 07-B-01) | App.jsx, meineFahrten.js, repository.js | REPRIS | 3ab809ed89 : +17 lignes de code, 0 identiques et 1 réécrites en prod ; absentes p. ex. App.jsx: const fgQ=useQuery({queryKey:["fahrgemeinschaft","bestaetigt"],queryFn ‖ App.jsx: const heuteIso=isoDay(new Date());const hand=fgQ.isLoading?[]:meineHan ‖ App.jsx: :null}{hand.map(f=><div key={"h"+f.id} className="kf-item blau" data-t ; jeton (App.jsx/styles.js/roles.js), lignes remplacées, écran à vérifier (nav) |
| fix/k3-fg-ma | fix(fahrgemeinschaft): nicht mehr Plätze als Sitze im Fuhrpark-Fahrzeug (K14.9b) | logic.js, repository.js | REPRIS | 7f1ba4b0b6 : +11 lignes de code, 1 identiques et 3 réécrites en prod ; absentes p. ex. logic.js: if (!(n > 0) // !fahrzeugId // fahrzeugId === "privat") return null; ‖ logic.js: const sitze = sitzplaetze(fz); ‖ logic.js: return Math.floor(n) > sitze ; réécrire sur la tête du jour |
| fix/k3-fg-ma | fix(fahrgemeinschaft): eine Glocke je Geste im Handweg (K3-PRÜFER-H, Hinweis 3) | repository.js | REPRIS | 7677639ae4 : +1 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. repository.js: } /** 07-B-01 (Audit 30.10) : le Handweg « Fahrten » prévenait personn ; réécrire sur la tête du jour |

### fix/k3-abwesenheit-rest @e1479be45e (2026-10-30) · base prod ad11ace5f4 · 5 commit(s) hors prod
En clair : Cloches d'entretien, année du compte nommée, « pris selon le registre » à l'édition, expiration du report sans écran ouvert.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| fix/k3-abwesenheit-rest | fix(antraege,verwaltung): Gespräch-Glocke, Glocken im Lot, Kontojahr benannt (Audit 02-M5, 02-M6, 18-K1) | App.jsx, VerwaltungBereich.jsx | REPRIS | 63477bfb86 : +4 lignes de code, 0 identiques et 1 réécrites en prod ; absentes p. ex. App.jsx: tausch:["dispo:einsatzleiter"],gespraech:["dispo:teamleiter","dispo:ch ‖ App.jsx: const glocken=[];for(const[i,an]of(ANTRAG_ZIELE[typ]//["dispo:verwaltu ‖ VerwaltungBereich.jsx: <td data-lbl={tt("Kontojahr")}><input className="inp cell w-menge" typ ; jeton (App.jsx/styles.js/roles.js), lignes remplacées, écran à vérifier (nav) |
| fix/k3-abwesenheit-rest | fix(verwaltung): Urlaubskonto zeigt beim Bearbeiten „Genommen laut Register“ (Audit 18-M5, Teil ohne Formatänderung) | VerwaltungBereich.jsx | REPRIS | d5fd616875 : +2 lignes de code, 0 identiques et 1 réécrites en prod ; absentes p. ex. VerwaltungBereich.jsx: <td className="r" data-lbl={tt("Genommen")}><input className="inp cell ; écran à vérifier (nav) |
| fix/k3-abwesenheit-rest | fix(verwaltung): Übertragsverfall ohne offenen Schirm buchen, Kommentare zum 31.03 (Audit 18-K4, 18-K5) | App.jsx, UebertragVerfallWaechter.jsx, logic.js +2 | REPRIS | 5845ffc011 : +37 lignes de code, 0 identiques et 2 réécrites en prod ; absentes p. ex. App.jsx: import AbwesenheitWaechter from "../modules/abwesenheit/components/Abw ‖ App.jsx: <AbwesenheitWaechter antraege={props.antraege} mitarbeiter={data.stamm ‖ App.jsx: Le report vaut donc jusqu'au 31.03 inclus (Audit 18-K5) — et la ; jeton (App.jsx/styles.js/roles.js), lignes remplacées, écran à vérifier (nav) |
| fix/k3-abwesenheit-rest | pas de fonction — test(audit-schirm-rendu): UebertragVerfallWaechter als stiller Wächter eingetragen (Audit 18-K4) | audit-schirm-rendu.test.js | pas de fonction | cefd66017d (bancs/outils/docs) |
| fix/k3-abwesenheit-rest | pas de fonction — test(abwesenheit): Beleg, dass der Übertragsverfall-Wächter den Cache von Dispo liest (Antwort auf ROT W1A) | audit18-abwesenheit-rest.test.js | pas de fonction | e1479be45e (bancs/outils/docs) |

### fix/k1-urlaub-jahreswechsel @b621430c68 (2026-10-30) · base prod ad11ace5f4 · 4 commit(s) hors prod
En clair : Passage d'année de l'Urlaub : le formulaire calcule le report avec les mêmes faits.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| fix/k1-urlaub-jahreswechsel | WIP k1-urlaub: Zwischenstand vor Neustart (Agent unterbrochen, nicht geprüft) | App.jsx, UrlaubJahreswechselKnopf.jsx, VerwaltungBereich.jsx +4 | REPRIS | 61dda766d5 : +93 lignes de code, 2 identiques et 11 réécrites en prod ; absentes p. ex. App.jsx: schulungen:(vwMa.schulungen//[]),feiertage:feiertageFuerKonto(data&&da ‖ App.jsx: const anzJ=urlaubKontoAnzeige(kontoRoh,now,{standard:std,belegtDurch:b ‖ App.jsx: const yr=konto.jahr//now.getFullYear(); ; jeton (App.jsx/styles.js/roles.js), lignes remplacées, écran à vérifier (nav) |
| fix/k1-urlaub-jahreswechsel | fix(urlaub): Jahreswechsel 18-H1/H4 — Formular rechnet den Übertrag mit denselben Fakten, Bank Test für Test rot auf ad11ace5f, ehrliche Titel der angepassten Bänke | VerwaltungBereich.jsx, repository.js | REPRIS | e940c6cf07 : +1 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. VerwaltungBereich.jsx: basis: entwurf.basis // null, ...kontoOpts(maId),   // 18-H1 : un pass ; écran à vérifier (nav) |
| fix/k1-urlaub-jahreswechsel | fix(urlaub): Jahreswechsel-Knopf rendert ohne Props, im Rendu-Audit als „leer mit Absicht“ eingetragen | UrlaubJahreswechselKnopf.jsx | REPRIS | 366304b860 : +1 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. UrlaubJahreswechselKnopf.jsx: const jahr = (now instanceof Date && !isNaN(now) ? now : new Date()).g ; écran à vérifier (nav) |
| fix/k1-urlaub-jahreswechsel | fix(urlaub): Delta zu ROT 6525456155 und QCM U1–U3 — Spur-Literal an der Tür, keine neue Schreibtür, Fakten-Sperre nur bei Erfolg, Hinweis je Konto, Übertrag zuerst verbr | UrlaubJahreswechselKnopf.jsx, VerwaltungBereich.jsx, hooks.js +3 | REPRIS | b621430c68 : +64 lignes de code, 0 identiques et 1 réécrites en prod ; absentes p. ex. UrlaubJahreswechselKnopf.jsx: export default function UrlaubJahreswechselKnopf({ vw = {}, mitarbeite ‖ UrlaubJahreswechselKnopf.jsx: if (!liste.length // !vw.urlaubJahrUebernehmen) return null; ‖ UrlaubJahreswechselKnopf.jsx: + "\n\n" + tt("Der Rest des Vorjahres wird vollständig als Übertrag ge ; écran à vérifier (nav) |

### fix/cockpit-k4-k26-notation-projektion @eea145405b (2026-10-30) · base prod ad11ace5f4 · 2 commit(s) hors prod
En clair : Dispo voit Notation sans le rapport de prise de position.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| fix/cockpit-k4-k26-notation-projektion | fix(cockpit-k26): Dispo-Projektion von state:notation ohne Stellungnahme-Bericht und Schuld-Begründung (K26.7c) | 20261031110500_k4_k26_notation_projektion.sql | REPRIS | 03a7063570 : +22 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. 20261031110500_k4_k26_notation_projektion.sql: v_neu  constant jsonb := '[["stellungnahmen", "*", "text"], ‖ 20261031110500_k4_k26_notation_projektion.sql: ["stellungnahmen", "*", "schuldfrage", "*", "begruendung"]]'; ‖ 20261031110500_k4_k26_notation_projektion.sql: if to_regclass('public.app_state_eigen_spec') is null then ; migration : numéro A.mig neuf, git mv, corps inchangé ou v2 relue |
| fix/cockpit-k4-k26-notation-projektion | pas de fonction — test(cockpit-k26): K26.7c-Bank ohne ungenutzte Variablen (eslint 0) | k4-k26-7c-notation-projektion-pglite.test.js | pas de fonction | eea145405b (bancs/outils/docs) |

### fix/cockpit-k4-k05-plan-schreiben @332ce27609 (2026-10-30) · base prod ad11ace5f4 · 3 commit(s) hors prod
En clair : Seul qui a le droit d'écrire le plan peut écrire le Wochenplan (WIP, migration + banc).

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| fix/cockpit-k4-k05-plan-schreiben | K4 K05.22: Wochenplan schreibt nur, wer schreiben.plan hat (WIP: Migration + Bank) | 20261031110400_k4_k05_plan_schreiben.sql | REPRIS | 4520d07489 : +255 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. 20261031110400_k4_k05_plan_schreiben.sql: create or replace function public.plan_leer_normal(p jsonb) ‖ 20261031110400_k4_k05_plan_schreiben.sql: set search_path = public, pg_temp ‖ 20261031110400_k4_k05_plan_schreiben.sql: v_teile jsonb[] := '{}'; ; migration : numéro A.mig neuf, git mv, corps inchangé ou v2 relue |
| fix/cockpit-k4-k05-plan-schreiben | pas de fonction — K4 K05.22: Nachbarbaenke schreiben als Einsatzleitung (einsatzplaner hat kein schreiben.plan) | urgence-1410-mitarbeiter-liest-und-server-adressiert-pglite.test.js, wortlaut-532-k14-plan-montag-in-berlin-pglite.test.js, wortlaut-532-plan-woche-tabellen-pglite.test.js | pas de fonction | 00038284a7 (bancs/outils/docs) |
| fix/cockpit-k4-k05-plan-schreiben | pas de fonction — K4 K05.22: Manifest ausstehend 20261031110400; K14-Bank kennt die neue Huelle | wortlaut-532-k14-kein-instant-ohne-zeitzone.test.js, manifest-abweichungen.json | pas de fonction | 332ce27609 (bancs/outils/docs) |

### fix/cockpit-k23-kachel-luecke @2892a16e9c (2026-10-30) · base prod ad11ace5f4 · 4 commit(s) hors prod
En clair : Statistik/projets : salaire inconnu dit, trimestre, marge ; tuiles GF « non mesuré » au lieu d'un 0 vert.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| fix/cockpit-k23-kachel-luecke | fix(statistik, projekte): K4-Lücken G15/G16/G22/G23/G26 (Lohn unbekannt, Quartal, Marge gesichert, Ist bis heute, Projektliste-Memo) | projekte.js, GfCockpit.jsx, logic.js +8 | REPRIS | d59681812b : +113 lignes de code, 4 identiques et 33 réécrites en prod ; absentes p. ex. projekte.js: import { projektIst, budgetStand } from "../../projekte/logic.js"; imp ‖ projekte.js: try { ist = projektIst({ weeks, projekt: p, katalogKunde: kataloge[p.k ‖ GfCockpit.jsx: import { tt, activeLocale } from "../../../i18n.js"; import { berlinZe ; paie : clé AUS lohn:…, écran à vérifier (nav) |
| fix/cockpit-k23-kachel-luecke | pas de fonction — test(statistik): Nachbarbänke kennen die Periode »quartal« (K4-Lücke G16) | agenten-szenario-s76-periode-ueberlebt-f5.test.js, logic.test.js | pas de fonction | bf9fe1e40d (bancs/outils/docs) |
| fix/cockpit-k23-kachel-luecke | pas de fonction — test(statistik): drei Nachbarbänke ziehen G15/G16 inhaltlich nach (K3-PRÜFER-H Befund 1) | MEDIUM-schirme-und-urteil.test.js, C-SUR-routes.test.js, r33-pdf-excel-seaue-als-zeilen.test.js | pas de fonction | 7b82368dfe (bancs/outils/docs) |
| fix/cockpit-k23-kachel-luecke | fix(koordination): GF-Kacheln sagen « nicht gemessen » statt grüner 0, Einsatzleitung zählt geplante Schichten (Cockpit-Test K23.16, K23.17) | GfCockpit.jsx, logic.js | REPRIS | 2892a16e9c : +16 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. GfCockpit.jsx: einsatz: { schichten: week ? einsatzKachelSchichten(week) : undefined, ‖ GfCockpit.jsx: <div className="gf-kachel-haupt">{kachelLuecke(c, geldStumm) // <>{c.h ‖ GfCockpit.jsx: {m.alarm ? "⚠ " : "• "}{tt(m.label)}: <b>{typeof m.wert === "string" ? ; écran à vérifier (nav) |

### fix/cockpit-k11-schichtglocke @1db3e476be (2026-10-30) · base prod d387eac482 · 1 commit(s) hors prod
En clair : Cloche de Schicht sans cible : plus de Bestätigen/Ablehnen, seulement « ouvrir dans le plan ».

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| fix/cockpit-k11-schichtglocke | fix(glocke): Schicht-Glocke ohne Schicht-Ziel bietet kein Bestätigen/Ablehnen, nur « Im Plan öffnen » (K11.7) | logic.js | REPRIS | 1db3e476be : +8 lignes de code, 0 identiques et 2 réécrites en prod ; absentes p. ex. logic.js: let out = registerAktionen(n);   // K11.8/K11.7 · 30.10.2026 : le regi ‖ logic.js: const SCHICHT_OHNE_ZIEL = Object.freeze([ ‖ logic.js: { key: "plan", label: "Im Plan öffnen", kind: "nav", prim: true, ziel: ; réécrire sur la tête du jour |

### fix/cockpit-k10-korrektur-grund-lnf @69895d6570 (2026-10-30) · base prod 24aef085e0 · 1 commit(s) hors prod
En clair : Dialogue de correction LN : liste des motifs de refus.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| fix/cockpit-k10-korrektur-grund-lnf | Cockpit-Test K10.14s: Gründe-Liste (ABLEHNUNG_GRUENDE) im Korrektur-Dialog von LN-FILTER | LnPruefDialog.jsx, korrekturGrund.js | REPRIS | 69895d6570 : +19 lignes de code, 7 identiques et 4 réécrites en prod ; absentes p. ex. LnPruefDialog.jsx: import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; ‖ LnPruefDialog.jsx: import { ABLEHNUNG_GRUENDE } from "../management.js"; ‖ LnPruefDialog.jsx: const grundId = String(wert.grundId // ""); ; écran à vérifier (nav) |

### fix/cockpit-k10-kompass-name-lnf @5598a160c1 (2026-10-30) · base prod 24aef085e0 · 2 commit(s) hors prod
En clair : Kompass : les LN d'autres semaines ne sont plus signalés « sans affectation ».

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| fix/cockpit-k10-kompass-name-lnf | Cockpit-Test K10.3s: Kompass meldet LN anderer Wochen nicht mehr als „ohne Zuordnung“, nie mit internem Schlüssel | dossierName.js, postfach.js | REPRIS | 54ff3cbfb6 : +19 lignes de code, 1 identiques et 0 réécrites en prod ; absentes p. ex. dossierName.js: const txt = (v) => String(v == null ? "" : v).trim(); ‖ dossierName.js: const woche = txt(e && e.weekTag) // null; ‖ dossierName.js: return { ...dossier, weekTag: woche, planWocheGelesen: gelesen }; ; réécrire sur la tête du jour |
| fix/cockpit-k10-kompass-name-lnf | Cockpit-Test K10.3s Delta: gelesene Woche aus weeks, nicht aus Kästen (K3-PRÜFER-L) | dossierName.js, postfach.js | REPRIS | 5598a160c1 : +5 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. dossierName.js: export function klassischPlanWoche(dossier, e, kaesten, weeks = null)  ‖ dossierName.js: const gelesen = !woche ? null ‖ dossierName.js: : Array.isArray(weeks) ? weeks.some((w) => w && txt(w.tag) === woche) ; réécrire sur la tête du jour |

### fix/cockpit-k10-kompass-name @1ff24099c1 (2026-10-30) · base prod ad11ace5f4 · 2 commit(s) hors prod
En clair : Kompass : les LN d'autres semaines ne sont plus signalés « sans affectation ».

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| fix/cockpit-k10-kompass-name | Cockpit-Test K10.3s: Kompass meldet LN anderer Wochen nicht mehr als „ohne Zuordnung“, nie mit internem Schlüssel | dossierName.js, postfach.js | REPRIS | e0a2da6685 : +19 lignes de code, 1 identiques et 0 réécrites en prod ; absentes p. ex. dossierName.js: const txt = (v) => String(v == null ? "" : v).trim(); ‖ dossierName.js: const woche = txt(e && e.weekTag) // null; ‖ dossierName.js: return { ...dossier, weekTag: woche, planWocheGelesen: gelesen }; ; réécrire sur la tête du jour |
| fix/cockpit-k10-kompass-name | Cockpit-Test K10.3s Delta: gelesene Woche aus weeks, nicht aus Kästen (K3-PRÜFER-L) | dossierName.js, postfach.js | REPRIS | 1ff24099c1 : +5 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. dossierName.js: export function klassischPlanWoche(dossier, e, kaesten, weeks = null)  ‖ dossierName.js: const gelesen = !woche ? null ‖ dossierName.js: : Array.isArray(weeks) ? weeks.some((w) => w && txt(w.tag) === woche) ; réécrire sur la tête du jour |

### fix/cockpit-k09-anfordern-name @7564d176b3 (2026-10-30) · base prod ad11ace5f4 · 2 commit(s) hors prod
En clair : Radar « qui n'est pas planifiable » : chaque bouton « Dokument anfordern » nomme son document.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| fix/cockpit-k09-anfordern-name | K09.13: Radar « Wer ist nicht planbar » — jeder Knopf « Dokument anfordern » nennt sein Dokument | VerwaltungBereich.jsx | REPRIS | dd4537712a : +3 lignes de code, 0 identiques et 1 réécrites en prod ; absentes p. ex. VerwaltungBereich.jsx: klein = false, gesperrt = null, mitName = false }) {   // K09.13 (Cock ‖ VerwaltungBereich.jsx: }}>📨 {tt("Dokument anfordern")}{mitName && clean(typName) ? `: ${clean ; écran à vérifier (nav) |
| fix/cockpit-k09-anfordern-name | pas de fonction — n483 ⑥: Anker des AnfordernKnopf-Blocks ohne </button> (nach K09.13 reichte der Block bis zum Dateiende) | n483-das-fehlende-papier-liess-sich-nicht-verlangen.test.js | pas de fonction | 7564d176b3 (bancs/outils/docs) |

### feat/sakra-ln-aendern @f69c47201d (2026-10-30) · base prod ad11ace5f4 · 7 commit(s) hors prod
En clair : Le chef de chantier (Sakra) modifie le LN de son chantier en créant une nouvelle version.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| feat/sakra-ln-aendern | K3-SAKRA-LN-AENDERN (Punkt 22): der Sakra ändert den LN seiner Baustelle als neue Fassung | MaDokument.jsx, sakraAendern.js, rechteKatalog.js +2 | REPRIS | d662836050 : +119 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. MaDokument.jsx: import { inhaltSchluessel } from "../lib/dokument/unterwegs-sync.js";  ‖ MaDokument.jsx: darfSchreiben={false} darfSenden={false} empfaenger={null} {...sakraFa ‖ sakraAendern.js: import { sGet, sSet, sSeriell } from "../storage.js"; ; migration : numéro A.mig neuf, git mv, corps inchangé ou v2 relue, jeton src/lib + relecture s-lib37, écran à vérifier (nav), droit : interrupteur AUS |
| feat/sakra-ln-aendern | pas de fonction — K3-SAKRA-LN-AENDERN: Manifest-Abweichungen (ausstehend 20261031120000), eslint der Bank | sakra-ln-aendern-pglite.test.js, manifest-abweichungen.json | pas de fonction | 4cb2cbef9c (bancs/outils/docs) |
| feat/sakra-ln-aendern | K3-SAKRA-LN-AENDERN: Migration auf 20261031120300 umnummeriert (K3-Block des Leitstands) | sakraAendern.js, rechteKatalog.js, 20261031120000_k3_sakra_ln_aendern.sql +1 | REPRIS | 7190758529 : +94 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. 20261031120300_k3_sakra_ln_aendern.sql: create or replace function public.app_state_ma_sitzung() ‖ 20261031120300_k3_sakra_ln_aendern.sql: set search_path to 'public', 'pg_temp' ‖ 20261031120300_k3_sakra_ln_aendern.sql: v_claims text := coalesce(current_setting('request.jwt.claims', true), ; migration : numéro A.mig neuf, git mv, corps inchangé ou v2 relue, jeton src/lib + relecture s-lib37, droit : interrupteur AUS |
| feat/sakra-ln-aendern | pas de fonction — K3-SAKRA-LN-AENDERN: ln.sakra_aendern in SERVER_VORHANDEN (eigene Saat in 20261031120300) | rechte-saat.mjs | pas de fonction | 3ef3af4b56 (bancs/outils/docs) |
| feat/sakra-ln-aendern | K3-SAKRA-LN-AENDERN: MA-Sitzung nach Kontoart (aktuelle_rollen = {mitarbeiter}), « keine Zeile » als Rückfall | 20261031120300_k3_sakra_ln_aendern.sql | REPRIS | d714f7975d : +3 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. 20261031120300_k3_sakra_ln_aendern.sql: return v_rollen = array['mitarbeiter']::text[] ‖ 20261031120300_k3_sakra_ln_aendern.sql: or not exists (select 1 from public.role_permissions rp ‖ 20261031120300_k3_sakra_ln_aendern.sql: where rp.rolle::text = any (v_rollen)); ; migration : numéro A.mig neuf, git mv, corps inchangé ou v2 relue |
| feat/sakra-ln-aendern | pas de fonction — K3-SAKRA-LN-AENDERN: Bank ⑧ — ein Dispo-Recht für mitarbeiter schaltet die MA-Wache nicht ab | sakra-ln-aendern-pglite.test.js | pas de fonction | 0578e9304b (bancs/outils/docs) |
| feat/sakra-ln-aendern | pas de fonction — K3-SAKRA-LN-AENDERN: fünf Fremd-Bänke an die neue Annahme (MA-Sitzung nach Kontoart, Sakra ändert seinen LN) | ext13-ma-sitzung-pglite.test.js, ext13-ma-teil-pglite.test.js, rollen-16-pglite.test.js +1 | pas de fonction | f69c47201d (bancs/outils/docs) |

### feat/qcm-pa1 @9642d99804 (2026-10-30) · base prod ad11ace5f4 · 4 commit(s) hors prod
En clair : Quatre corrections de droits et de refus (K09/K26).

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| feat/qcm-pa1 | WIP feat(qcm-pa1): LOS-PA1 — K09.15b, K09.19, K09.8b, K26.7e gebaut (ungeprüft) | App.jsx, excel.js, aktionen.js +5 | REPRIS | c49d415120 : +61 lignes de code, 0 identiques et 5 réécrites en prod ; absentes p. ex. App.jsx: import { stammGruppeDarf, DROLE_LABEL, DROLE_IC, DROLE_DESC, dpAvatarI ‖ App.jsx: <div className="hint">{tt(NOTFALL_SICHT_TEXT)}</div></Sec> ‖ App.jsx: <div className="hint">{tt(NOTFALL_SICHT_TEXT_KURZ)}</div> ; jeton (App.jsx/styles.js/roles.js), lignes remplacées, jeton src/lib + relecture s-lib37, écran à vérifier (nav) |
| feat/qcm-pa1 | feat(qcm-pa1): Bank für alle vier IDs, Rückfall in der Form der Rechte-Regel | notfallkontakt.js, repository.js | REPRIS | 4c7f14f837 : +10 lignes de code, 4 identiques et 1 réécrites en prod ; absentes p. ex. notfallkontakt.js: return rechtOderStandard("personal.select", d, ["master", "chefin", "v ‖ notfallkontakt.js: // rechtOderStandard("mitarbeiter.write", d, MITARBEITER_WRITE_SERVER) ‖ repository.js: const siglen = scheinSiglenNachziehen(S.dokumentTypen); const haus = h ; réécrire sur la tête du jour |
| feat/qcm-pa1 | pas de fonction — feat(qcm-pa1): unbenutzte Hilfsfunktion aus der Bank entfernt (eslint) | qcm-los-pa1-personalakte.test.js | pas de fonction | fda9147e3b (bancs/outils/docs) |
| feat/qcm-pa1 | QCM LOS-PA1: die zwei ROT-Befunde von K3-PRUEFER-W behoben | medizinSicht.js, notfallkontakt.js | REPRIS | 9642d99804 : +3 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. medizinSicht.js: const gemerkt = DOK_CACHE.get(dokumente); ‖ medizinSicht.js: let aus = gemerkt && gemerkt.typen === typen ? gemerkt.aus : null; ‖ medizinSicht.js: DOK_CACHE.set(dokumente, { typen, aus }); ; réécrire sur la tête du jour |

### feat/qcm-p1 @0f9e1de2c1 (2026-10-30) · base prod ad11ace5f4 · 7 commit(s) hors prod
En clair : « offen » en orange (rouge réservé au refus) ; lecture de présence séparée de l'écriture ; démarrer sur le Wochenplan (choix du profil) ; courrier interne.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| feat/qcm-p1 | QCM K07.12: « offen » ist orange, das Rot bleibt dem Refus | UnbestaetigtBoard.jsx, logic.js | REPRIS | 2b4a161cfa : +3 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. UnbestaetigtBoard.jsx: {chip(z.offen.length, "orange", "offen")}   {/* QCM K07.12 */} ‖ logic.js: export const FARBE = { bestaetigt: "gruen", pendeln: "orange", geaende ‖ logic.js: export const farbeFuer = (st) => FARBE[st] // FARBE.offen;   // un éta ; écran à vérifier (nav) |
| feat/qcm-p1 | QCM W1K.3: die Praesenz-Lesung haengt nicht mehr am Schreiben | App.jsx, praesenzSchlag.js | REPRIS | 601bd1be43 : +14 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. App.jsx: import PlanPraesenz from "../modules/einsatzsteuerung/components/PlanP ‖ praesenzSchlag.js: const satz = (e) => String((e && e.message) // e // "").trim() // "unb ‖ praesenzSchlag.js: export async function praesenzSchlag(repo, tag, kasten) { ; jeton (App.jsx/styles.js/roles.js), lignes remplacées, écran à vérifier (nav) |
| feat/qcm-p1 | QCM F15: direkt auf den Wochenplan starten, als Wahl im Profil | App.jsx, roles.js, startWahl.js | REPRIS | b009b1b6ae : +31 lignes de code, 0 identiques et 3 réécrites en prod ; absentes p. ex. App.jsx: const[gewaehlteAnsicht,setView]=useState(()=>startAnsicht(drole));cons ‖ App.jsx: const[pGeb,setPGeb]=useState(myProfile.geburtstag//"");const[pStartPla ‖ App.jsx: setDispoProfiles&&setDispoProfiles(startWahlSetzen({...(dispoProfiles/ ; jeton (App.jsx/styles.js/roles.js), lignes remplacées, jeton src/lib + relecture s-lib37, écran à vérifier (nav), droit : interrupteur AUS |
| feat/qcm-p1 | QCM PK.2: interne Post - zuerst die Tabelle, gelöscht wird nichts | App.jsx, postAufbewahrung.js | REPRIS | 5726be6111 : +29 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. App.jsx: import { seedeDemoChat, chatRepository } from "../modules/chat/reposit ‖ App.jsx: <Sec n="📥" t="PRIVATE NACHRICHTEN" sub="Nachrichten, bei denen du Empf ‖ postAufbewahrung.js: export const DISPO_POST_KEY = "state:dispomsgs"; ; jeton (App.jsx/styles.js/roles.js), lignes remplacées, écran à vérifier (nav) |
| feat/qcm-p1 | QCM PK.1: die Liste der Ersatzleute im Plan | App.jsx, ErsatzListe.jsx, ersatzListe.js | REPRIS | beff3bcf0d : +49 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. App.jsx: import PlanKonflikte from "../modules/einsatzsteuerung/components/Plan ‖ App.jsx: onSchliessen={()=>setPlanKonflikte&&setPlanKonflikte(null)}/></div>}{/ ‖ ErsatzListe.jsx: import { tt } from "../../../i18n.js"; ; jeton (App.jsx/styles.js/roles.js), lignes remplacées, écran à vérifier (nav) |
| feat/qcm-p1 | QCM W1K.3 Delta: die zwei Tueren behalten ihre Zeile im Schirm | App.jsx | REPRIS | 24446a1ba9 : +3 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. App.jsx: const pr=await praesenzSchlag({praesenzSetzen:(t,k)=>planungRepository ‖ App.jsx: praesenzLesen:(t)=>planungRepository.praesenzLesen(t)},weekTag,offener ‖ App.jsx: if(pr.setzFehler//pr.leseFehler)console.warn("[plan] Präsenz",pr.setzF ; jeton (App.jsx/styles.js/roles.js), lignes remplacées, écran à vérifier (nav) |
| feat/qcm-p1 | pas de fonction — QCM PK.1 Delta: ErsatzListe im Inventar der stillen Schirme | audit-schirm-rendu.test.js | pas de fonction | 0f9e1de2c1 (bancs/outils/docs) |

### feat/qcm-nb1 @429fff8032 (2026-10-30) · base prod ad11ace5f4 · 3 commit(s) hors prod
En clair : Trois migrations de garde, description et motif obligatoires.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| feat/qcm-nb1 | WIP QCM LOS-NB1: drei Migrationen (K26.7d, K27.15b, K27.6b) + K27.3b Beschreibung + K27.4b Grund (ungeprüft) | logic.js, repository.js, StellungnahmeBereich.jsx +3 | REPRIS | 107115e3e8 : +115 lignes de code, 0 identiques et 3 réécrites en prod ; absentes p. ex. logic.js: export const AUSFALL_OHNE_NOTE = Object.freeze(["krank", "storniert"]) ‖ logic.js: export function ausfallNoteDelta(grund) { ‖ logic.js: return AUSFALL_OHNE_NOTE.includes(clean(grund)) ? 0 : AUSFALL_DELTA; ; migration : numéro A.mig neuf, git mv, corps inchangé ou v2 relue, écran à vérifier (nav) |
| feat/qcm-nb1 | QCM LOS-NB1: Bank je ID, Manifest, Nachbarn (K26.7d, K27.15b, K27.3b, K27.4b, K27.6b) | 20261031110800_qcm_k27_15b_barem_am_server.sql | REPRIS | 9a41a88960 : +2 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. 20261031110800_qcm_k27_15b_barem_am_server.sql: revoke all on function public.notation_puenktlichkeit_delta(jsonb, tex ‖ 20261031110800_qcm_k27_15b_barem_am_server.sql: grant execute on function public.notation_puenktlichkeit_delta(jsonb,  ; migration : numéro A.mig neuf, git mv, corps inchangé ou v2 relue |
| feat/qcm-nb1 | QCM LOS-NB1: zwei echte Fehler, die Nachbarn und die eigene Bank gefunden haben | 20261031110800_qcm_k27_15b_barem_am_server.sql, 20261031110900_qcm_k27_6b_note_korrigieren_am_server.sql | REPRIS | 429fff8032 : +3 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. 20261031110800_qcm_k27_15b_barem_am_server.sql: if jsonb_typeof(v) is distinct from 'object' then return new; end if; ‖ 20261031110800_qcm_k27_15b_barem_am_server.sql: if jsonb_typeof(v -> 'notenVorschlaege') is distinct from 'array' then ‖ 20261031110900_qcm_k27_6b_note_korrigieren_am_server.sql: when (old.key = 'state:notation') ; migration : numéro A.mig neuf, git mv, corps inchangé ou v2 relue |

### feat/qcm-m2 @f7c48f8e4c (2026-10-30) · base prod 3dad955a15 · 2 commit(s) hors prod
En clair : Les saisies hors ligne périmées ne partent plus à l'aveugle ; carte « Heute » pour une entrée simple.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| feat/qcm-m2 | feat(qcm-o3): veraltete Offline-Eingaben gehen nicht mehr blind raus | kollisionsText.js, storage.js | REPRIS | 326723a806 : +10 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. kollisionsText.js: veraltet: "Diese Eingabe lag zu lange ohne Netz — sie geht erst raus,  ‖ storage.js: export const AUSSTAND_VERFALL_MS=7*24*60*60*1000; ‖ storage.js: export const AUSSTAND_TS_FRUEHESTES=Date.parse("2026-01-01T00:00:00.00 ; jeton src/lib + relecture s-lib37 |
| feat/qcm-m2 | feat(qcm-m2): MSK.A Heute-Karte fuer den schlanken Einstieg, O3 ans Dateiende | App.jsx, storage.js, MaSchlank.jsx +3 | REPRIS | f7c48f8e4c : +82 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. App.jsx: import { frischGelesen, kontoAktuell } from "../lib/storage.js"; impor ‖ App.jsx: const upcoming=useMemo(()=>nextShifts(data,name),[data,name]); /* QCM  ‖ storage.js: const HALTEGRUENDE=new Set(["kollision","verweigert","veraltet"]);cons ; jeton (App.jsx/styles.js/roles.js), lignes remplacées, jeton src/lib + relecture s-lib37, écran à vérifier (nav) |

### feat/qcm-m1 @42657836eb (2026-10-30) · base prod ad11ace5f4 · 3 commit(s) hors prod
En clair : Le point de départ modifié par le salarié est annoncé à Kraftstoff et Dispo ; jours de bureau propres ; une absence refuse les Einsätze futurs.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| feat/qcm-m1 | feat(qcm-b9): der selbst geaenderte Startpunkt sagt sich an Kraftstoff und Dispo | App.jsx, ereignisse.js | REPRIS | ccca860ffb : +2 lignes de code, 1 identiques et 0 réécrites en prod ; absentes p. ex. App.jsx: onBlur={e=>{if(nurLesen)return;const v=clean(e.target.value);if(v!==(m ; jeton (App.jsx/styles.js/roles.js), lignes remplacées, écran à vérifier (nav) |
| feat/qcm-m1 | feat(qcm-m1): W1I.3 eigene Buerotage und N3 Abwesenheit lehnt kuenftige Einsaetze ab | App.jsx, absenz.js, repository.js +1 | REPRIS | 03ddcdbe7e : +41 lignes de code, 4 identiques et 3 réécrites en prod ; absentes p. ex. App.jsx: import { verwaltungRepository, darfDokumentRegel, dokumentRegelSetzen  ‖ App.jsx: <Sec n="☑" t="BESTÄTIGTE BÜROTAGE" sub="Deine bestätigten Bürotage — n ‖ absenz.js: export const n3HeuteIso = (jetzt = new Date()) => isoDay(jetzt instanc ; jeton (App.jsx/styles.js/roles.js), lignes remplacées, écran à vérifier (nav) |
| feat/qcm-m1 | fix(qcm-m1): B9 in eigene Datei (ereignisse.js ist zeilenfixiert), N3-Nachbarn nachgezogen | App.jsx, repository.js, ereignisse.js +1 | REPRIS | 42657836eb : +22 lignes de code, 0 identiques et 1 réécrites en prod ; absentes p. ex. repository.js: import { abwesenheitsKonflikte, n3Wirkung, n3Grund, n3FallText, n3Noti ‖ repository.js: const ts = jetzt.toISOString();const heuteIso = n3HeuteIso(jetzt);   / ‖ repository.js: const n3 = n3Wirkung(k, heuteIso);   /* QCM N3 : Tag > heute → abgeleh ; jeton (App.jsx/styles.js/roles.js), lignes remplacées, écran à vérifier (nav) |

### feat/qcm-los-u1 @b426bc02b4 (2026-10-30) · base prod 7bd5a602e6 · 1 commit(s) hors prod
En clair : Absences : colonne Resturlaub (avec le droit de voir l'Urlaub) et autres colonnes.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| feat/qcm-los-u1 | feat(qcm): LOS-U1 Abwesenheiten — ABW.1 Spalte Resturlaub (nur mit Ansicht urlaubverw), ABW.3 Krank in Kalendertagen | AbwesenheitenView.jsx, logic.js, resturlaub.js | REPRIS | b426bc02b4 : +33 lignes de code, 1 identiques et 1 réécrites en prod ; absentes p. ex. AbwesenheitenView.jsx: import { useEffect, useMemo, useRef, useState } from "react"; import { ‖ AbwesenheitenView.jsx: function Familie({ icon, titel, zeilen, mitQuelle, nurAktuelle, rest = ‖ AbwesenheitenView.jsx: {rest && <th className="r" data-anker="abw-resturlaub-kopf">{tt("Restu ; écran à vérifier (nav) |

### feat/qcm-los-q1 @e7660513e3 (2026-10-30) · base prod ad11ace5f4 · 1 commit(s) hors prod
En clair : QM : une visite = une liste de travail et une cloche propre pour les nouveaux écarts.

> ATTENTION : « LOS-Q1 ». Si c'est le Q1 refusé par le propriétaire, NE PAS reprendre.
| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| feat/qcm-los-q1 | feat(qcm): LOS-Q1 — QM je Besuch, Arbeitsliste und eigene Glocke für neue Abweichungen (D8, E4, E4.b) | nichtkonformitaeten.js, entscheidungen.js, kompass.js +7 | REPRIS | e7660513e3 : +26 lignes de code, 0 identiques et 6 réécrites en prod ; absentes p. ex. nichtkonformitaeten.js: const fristUeberschritten = []; const bewertungOffen = [];   // QCM E4 ‖ nichtkonformitaeten.js: if (!n // n.abschluss) continue; if (!n.bewertung) bewertungOffen.push ‖ nichtkonformitaeten.js: export const NK_ZIEL_VIEW = "abweichungen"; /* QCM E4.b (Inhaber, 30.1 ; jeton src/lib + relecture s-lib37, écran à vérifier (nav) |

### feat/qcm-los-l2 @0d1ef73e28 (2026-10-30) · base prod ad11ace5f4 · 1 commit(s) hors prod
En clair : Boîte LN selon les décisions du propriétaire.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| feat/qcm-los-l2 | feat(qcm): LOS-L2 — LN-Postfach nach den Inhaber-Entscheiden (C2, K10.12b, K10.16b, K10.3b, K10.4b, K10.6b) | ablage.js, objekt.js, unterschrift.js +4 | REPRIS | 0d1ef73e28 : +24 lignes de code, 0 identiques et 2 réécrites en prod ; absentes p. ex. ablage.js: } if (!String(dok.baustelle // "").trim() // !(dok.zeitraum && String( ‖ objekt.js: pflicht_vor_unterschrift: "Solange Pflichtangaben fehlen, wird nicht u ‖ unterschrift.js: if (offen.length && !letzteFreigabe(d)) return refus("pflicht_vor_unte ; migration : numéro A.mig neuf, git mv, corps inchangé ou v2 relue, jeton src/lib + relecture s-lib37, écran à vérifier (nav) |

### feat/qcm-los-l1 @d8fd3d7fa5 (2026-10-30) · base prod ad11ace5f4 · 2 commit(s) hors prod
En clair : LN : versions et signature, LN suivant, archivage de toute la chaîne.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| feat/qcm-los-l1 | feat(qcm): LOS-L1 LN Versionen und Unterschrift — D4 Folge-LN und ganze Kette archivieren, D5 Zählskript, D6 „Digital“ mit Hinweis, D9 Foto zu PDF | App.jsx, ablage.js, folgeLn.js +7 | REPRIS | 1b31f251ea : +147 lignes de code, 0 identiques et 7 réécrites en prod ; absentes p. ex. App.jsx: import { downloadText, compressImage, prepFile, saveFile, getFile, dow ‖ App.jsx: try{const fPdf=await fotosAlsPdf(f);await nurPdfPruefen(fPdf); /* nur  ‖ App.jsx: <input ref={lnFileRef} type="file" accept={LN_ACCEPT} style={{display: ; jeton (App.jsx/styles.js/roles.js), lignes remplacées, jeton src/lib + relecture s-lib37, écran à vérifier (nav) |
| feat/qcm-los-l1 | fix(qcm): LOS-L1 D4 — Kettenarchiv schreibt in der Form aller Dokument-Türen (setze(liste, neu), nurDok(neu)); r33-Bank zählt 24 Schreibstellen | ablage.js | REPRIS | d8fd3d7fa5 : +1 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. ablage.js: };  /* R3.3 P3 : le document seul pour dokument_setzen (storage → setT ; jeton src/lib + relecture s-lib37 |

### feat/qcm-los-d2 @acb7f21446 (2026-10-30) · base prod ad11ace5f4 · 5 commit(s) hors prod
En clair : Chaînes LN périmées listées (pas recopiées) ; notes des cases qui changent de semaine ; recopie des seules lignes vides ; identité des personnes par étapes.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| feat/qcm-los-d2 | feat(qcm-d2): veraltete LN-Ketten werden aufgelistet, nicht nachgezogen | veraltet.js | REPRIS | 263d0f0325 : +37 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. veraltet.js: import { ketteStand, ketteZaehler } from "./kette.js"; ‖ veraltet.js: export const KETTE_OFFEN_STAENDE = Object.freeze(["vorbereitet", "teil ‖ veraltet.js: export const KETTE_VERFALL_TAGE = 30; ; jeton src/lib + relecture s-lib37 |
| feat/qcm-los-d2 | feat(qcm-d11): die Notizen der Plan-Zellen, die die Woche wechseln | notizenWochenwechsel.js | REPRIS | 2569ce6746 : +96 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. notizenWochenwechsel.js: import { zusatzNormalisieren, zusatzZusammenfassen } from "../woche.js ‖ notizenWochenwechsel.js: import { montagVonWeekTag, weekTagFor, isoDay, revDate } from "../date ‖ notizenWochenwechsel.js: export const PLAN_SCHLUESSEL = /^plan:(.+):b(\d+):t([0-6])$/; ; jeton src/lib + relecture s-lib37 |
| feat/qcm-los-d2 | feat(qcm-d12): die Recopie füllt nur leere Zeilen, und es gibt eine Probe | 20261031123400_qcm_d12_backfill_nur_leere.sql | REPRIS | 6d08f137b9 : +118 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. 20261031123400_qcm_d12_backfill_nur_leere.sql: create or replace function public.backfill_schicht_leer(p_id uuid) ‖ 20261031123400_qcm_d12_backfill_nur_leere.sql: set search_path = public, pg_temp ‖ 20261031123400_qcm_d12_backfill_nur_leere.sql: if p_id is null then return true; end if; ; migration : numéro A.mig neuf, git mv, corps inchangé ou v2 relue |
| feat/qcm-los-d2 | feat(qcm-d13): die Identität der Personen, in Etappen | personenIdentitaet.js | REPRIS | 42721f703e : +92 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. personenIdentitaet.js: import { clean, namensSchluessel } from "../format.js"; ‖ personenIdentitaet.js: import { maByName } from "../lohn.js"; ‖ personenIdentitaet.js: import { ausgeschiedenerStamm } from "../stammdaten.js"; ; jeton src/lib + relecture s-lib37 |
| feat/qcm-los-d2 | pas de fonction — fix(qcm-d13): no-regex-spaces in der Bank (eslint) | d13-personen-identitaet.test.js | pas de fonction | acb7f21446 (bancs/outils/docs) |

### feat/qcm-los-b2 @ae41f1e894 (2026-10-30) · base prod 34929a45ed · 2 commit(s) hors prod
En clair : Büro : chevauchement refusé (écran et serveur) ; question au chantier.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| feat/qcm-los-b2 | feat(qcm): LOS-B2 — W1D.1 Büro-Überschneidung an Porte und Server abgelehnt, W1D.3 Rückfrage Baustelle am selben Tag, K18.25 Brutto-Hinweis | bruttoHinweis.js, buero.js, bueroPlausi.js +4 | REPRIS | 93dce2926d : +97 lignes de code, 6 identiques et 6 réécrites en prod ; absentes p. ex. bruttoHinweis.js: export const LOHN_BRUTTO_HINWEIS = ‖ bruttoHinweis.js: "Berechnetes Brutto: interne Grundlage, keine Lohnabrechnung (ohne Ste ‖ buero.js: import { isoDay } from "../../lib/dates.js"; import { bueroStundenGren ; migration : numéro A.mig neuf, git mv, corps inchangé ou v2 relue, paie : clé AUS lohn:…, écran à vérifier (nav) |
| feat/qcm-los-b2 | pas de fonction — test(qcm): LOS-B2 — didem-13 ⑥ und L12 ② auf nicht überlappende Fenster (QCM W1D.1) | buero-eintragen-rejeu-sans-clef.test.js, didem-13-buerotag-4h-devient-8h.test.js | pas de fonction | ae41f1e894 (bancs/outils/docs) |

### feat/qcm-los-a2 @ef62e49564 (2026-10-30) · base prod ad11ace5f4 · 2 commit(s) hors prod
En clair : Nachträge : verrou, annulation, garde serveur, corbeille ; loyers.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| feat/qcm-los-a2 | feat(qcm): LOS-A2 — A5/A5.b Nachträge (Sperre, Storno, Server-Wache, Papierkorb), A6/K17.8 Miete taggenau und nach Zyklus | schrumpfRefus.js, unterkunft.js, ProjekteBereich.jsx +6 | REPRIS | 7daa65c4b6 : +111 lignes de code, 8 identiques et 10 réécrites en prod ; absentes p. ex. unterkunft.js: for (const m of monateDer(spanne)) { try { kostenU += Number(sollKoste ‖ ProjekteBereich.jsx: + tt("Das Projekt und seine Nachträge kommen in den Papierkorb (wieder ‖ logic.js: .filter((n) => n.projektId === projekt.id && n.status !== "abgelehnt"  ; migration : numéro A.mig neuf, git mv, corps inchangé ou v2 relue, jeton src/lib + relecture s-lib37, écran à vérifier (nav) |
| feat/qcm-los-a2 | fix(qcm): LOS-A2 zeilenneutral (Register zitieren Zeilen) + Bänke auf sieben Nachtrag-Status | ProjekteBereich.jsx, nachtrag.js, repository.js +2 | REPRIS | ef62e49564 : +18 lignes de code, 2 identiques et 3 réécrites en prod ; absentes p. ex. ProjekteBereich.jsx: const nomme = projekt.titel // projekt.pnr // projekt.id; const halten ‖ ProjekteBereich.jsx: let notiz = (entscheidGrund[n.id] // "").trim(); if (status === "storn ‖ nachtrag.js: export const NACHTRAG_HAELT_PROJEKT = Object.freeze(["genehmigt", "abg ; écran à vérifier (nav) |

### feat/qcm-los-a1 @3074351c06 (2026-10-30) · base prod ad11ace5f4 · 1 commit(s) hors prod
En clair : Geld/Statistik : budget restant, Lohnkosten à la clôture du mois, avertissements.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| feat/qcm-los-a1 | feat(qcm): LOS-A1 Geld/Statistik — A2 Restbudget, A4 Lohnkosten beim Monatsabschluss, A7 Warnung laufender Monat, K0304.11b Befund/Aufgabe im geschlossenen Monat, L2 bele | MonatsAbschluss.jsx, logic.js, LohnBereich.jsx +4 | REPRIS | 3074351c06 : +52 lignes de code, 0 identiques et 3 réécrites en prod ; absentes p. ex. MonatsAbschluss.jsx: geschlosseneMonate, laufenderMonatWarnung } from "../logic.js"; ‖ MonatsAbschluss.jsx: import { monthLabel } from "../../../lib/dates.js"; import { lohnkoste ‖ MonatsAbschluss.jsx: export default function MonatsAbschluss({ monat, monatLabel, pruefung, ; paie : clé AUS lohn:…, écran à vérifier (nav) |

### feat/qcm-g1 @48a53638f6 (2026-10-30) · base prod ad11ace5f4 · 8 commit(s) hors prod
En clair : Champs obligatoires (Frist à la décision, Termin à l'attribution, numéro de facture), tuiles de chiffres par service, détection des répétitions.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| feat/qcm-g1 | WIP QCM LOS-G1: K20.15 Frist Pflicht an der Entscheidung, K23.9 Termin Pflicht beim Zuweisen (ungeprüft) | BerichtLeser.jsx, GfCockpit.jsx, TeamleiterBereich.jsx +5 | REPRIS | d2702ad865 : +53 lignes de code, 2 identiques et 8 réécrites en prod ; absentes p. ex. BerichtLeser.jsx: import DatumFeld from "../../../components/DatumFeld.jsx"; ‖ BerichtLeser.jsx: const [aufgabeFrist, setAufgabeFrist] = useState(""); ‖ BerichtLeser.jsx: try { await onAufgabeNeu(auftrag); setAufgabeFrist(""); melde(""); } ; écran à vérifier (nav) |
| feat/qcm-g1 | WIP QCM LOS-G1: K21.17 Rechnungsnummer Pflicht bei abgerechnet + Zahlungseingang, K21.13 Nachweis am Nachtrag (ungeprüft) | befehle.metier.js, ProjekteBereich.jsx, export.js +2 | REPRIS | 8297f28d0c : +194 lignes de code, 24 identiques et 19 réécrites en prod ; absentes p. ex. befehle.metier.js: pruefen: ({ nachtrag, status, drole, notiz, rechnungNr }, ) => { ‖ befehle.metier.js: if (status === "abgerechnet") { ‖ befehle.metier.js: const fr = nachtragAbrechnungFehler({ rechnungNr }); ; jeton src/lib + relecture s-lib37, écran à vérifier (nav) |
| feat/qcm-g1 | WIP QCM LOS-G1: K23.13b Kennzahlen der Abteilungs-Kachel, K23.7 Wiederholungserkennung (ungeprüft) | App.jsx, GfCockpit.jsx, hooks.js +4 | REPRIS | 25a02790c4 : +159 lignes de code, 7 identiques et 12 réécrites en prod ; absentes p. ex. App.jsx: week={week} lnState={props.lnState} mitarbeiter={data.stammdaten.mitar ‖ GfCockpit.jsx: import { useEffect, useLayoutEffect, useMemo, useRef, useState } from  ‖ GfCockpit.jsx: const faktenSchluessel = digest.gelesen ; jeton (App.jsx/styles.js/roles.js), lignes remplacées, écran à vérifier (nav) |
| feat/qcm-g1 | pas de fonction — QCM LOS-G1: Bank je ID (K20.15, K21.17, K21.13, K23.13b, K23.7, K23.9) | k4-qcm-g1.test.jsx | pas de fonction | 1bfeea383c (bancs/outils/docs) |
| feat/qcm-g1 | pas de fonction — QCM LOS-G1: Drehbuch-Register über den Generator nachgezogen | docs seulement | pas de fonction | f7ac245527 (bancs/outils/docs) |
| feat/qcm-g1 | QCM LOS-G1: die zwei neuen Verlauf-Codes heißen auf Deutsch (K-1676) | repository.js, aktionen.js | REPRIS | d45e136206 : +4 lignes de code, 0 identiques et 2 réécrites en prod ; absentes p. ex. aktionen.js: nachtrag_nachweis_ergaenzt: "Nachweis am Nachtrag ergänzt", ‖ aktionen.js: nachtrag_zahlung_erfasst: "Zahlungseingang am Nachtrag erfasst", ; réécrire sur la tête du jour |
| feat/qcm-g1 | pas de fonction — Revert "QCM LOS-G1: Drehbuch-Register über den Generator nachgezogen" | docs seulement | pas de fonction | af793b4797 (bancs/outils/docs) |
| feat/qcm-g1 | QCM LOS-G1: die Nachbarn der vollen Suite (40 Tests in 12 Dateien) | repository.js, aktionen.js | REPRIS | 48a53638f6 : +7 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. repository.js: WIEDERKEHR_MAL, WIEDERKEHR_TAGE, ‖ repository.js: for (const e of faellig) { ‖ repository.js: await spure({ aktion: "befund_wiederkehrend", ref: e.faktId, ; réécrire sur la tête du jour |

### feat/lohn-einstellungen-panel @ebf2bd5bd9 (2026-10-30) · base prod fb00191eab · 3 commit(s) hors prod
En clair : Panneau des réglages de paie : Zuschläge en % ou par heure, date de validité, aperçu, confirmation.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| feat/lohn-einstellungen-panel | feat(lohn): Panel Lohn-Einstellungen — Zuschläge in % oder €/h, gültig ab, Vorschau, Bestätigung (Inhaber #20 6526782800) | lohn.js, LohnBereich.jsx, LohnEinstellungen.jsx +4 | REPRIS | 322ac560ba : +214 lignes de code, 0 identiques et 5 réécrites en prod ; absentes p. ex. lohn.js: if(ueber>0){const h=ueber/60;res.push({name:r.name,lohnart:lohnartFuer ‖ lohn.js: if(m>0){const h=m*ratio/60;res.push({name:r.name,lohnart:lohnartFuerRe ‖ lohn.js: export const ZUSCHLAG_EINHEIT_PROZENT="prozent",ZUSCHLAG_EINHEIT_EUR_H ; jeton src/lib + relecture s-lib37, paie : clé AUS lohn:…, écran à vérifier (nav) |
| feat/lohn-einstellungen-panel | fix(lohn): Panel — Euro über euro() (n°91), eslint 0 auf den geänderten Dateien | lohn.js, lohnEinstellungen.js | REPRIS | b3a4bc63e8 : +3 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. lohn.js: import { clean, gleicherName, parseHM, rund2, euro } from "./format.js ‖ lohnEinstellungen.js: import { euro } from "../../lib/format.js"; ‖ lohnEinstellungen.js: const rest = { ...x }; delete rest.betragEurH;   // eine Prozent-Versi ; jeton src/lib + relecture s-lib37, paie : clé AUS lohn:… |
| feat/lohn-einstellungen-panel | fix(lohn): Panel — data-testid der Wege als Literal (leser-anker-poser ⑬), .zs-lesend definiert (design.klassen-existieren) | LohnEinstellungen.jsx, styles.js | REPRIS | ebf2bd5bd9 : +5 lignes de code, 1 identiques et 0 réécrites en prod ; absentes p. ex. LohnEinstellungen.jsx: { id: "konditionen", testid: "le-weg-konditionen", reiter: "konditione ‖ LohnEinstellungen.jsx: { id: "pausen", testid: "le-weg-pausen", reiter: "konditionen", titel: ‖ LohnEinstellungen.jsx: { id: "azk", testid: "le-weg-azk", reiter: "azk", titel: "AZK", text:  ; jeton (App.jsx/styles.js/roles.js), lignes remplacées, paie : clé AUS lohn:…, écran à vérifier (nav) |

### fix/r355-k3-s03 @9f1ec3470c (2026-10-29) · base prod e170be4cc8 · 1 commit(s) hors prod
En clair : Classe de données de la table des quittances (contrôle interne).

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| fix/r355-k3-s03 | fix(r355): schreib_quittungen sagt ihre Klasse (betrieb) — Wache ① grün | 20261030400100_ext33_s03_schreib_quittung.sql | REPRIS | 9f1ec3470c : +7 lignes de code, 1 identiques et 3 réécrites en prod ; absentes p. ex. 20261030400100_ext33_s03_schreib_quittung.sql: 'EXT-33 S03 (28.10.2026) : quittance d une ecriture app_state arrivee  ‖ 20261030400100_ext33_s03_schreib_quittung.sql: 'trg_97_schreib_quittung dans la transaction de l ecriture, purgee apr ‖ 20261030400100_ext33_s03_schreib_quittung.sql: 'profil, rien ne s y parametre : elle part avec la saisie a la sortie  ; migration : numéro A.mig neuf, git mv, corps inchangé ou v2 relue |

### fix/r355-k3-ext32 @003ee6bb48 (2026-10-29) · base prod 4210bd2f17 · 0 commit(s) hors prod
En clair : Rien pour l'utilisateur (outils).

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| fix/r355-k3-ext32 | (aucun commit hors prod) | — | DÉJÀ | la tête 003ee6bb48 est contenue dans la prod |

### fix/k4-alt-s03 @96b3e2be73 (2026-10-29) · base prod c845f8548f · 1 commit(s) hors prod
En clair : Rien pour l'utilisateur (outil).

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| fix/k4-alt-s03 | pas de fonction — K4-ALTZWEIGE: s03 auf c845f8548 — ROLLBACK von 20261030400100 nimmt die Klasse von schreib_quittungen mit | 20261030400100_ext33_s03_schreib_quittung.sql | pas de fonction | 96b3e2be73 (commentaires seuls, ou lignes remplacées plus loin dans la même branche) |

### fix/r34-lohn-g1 @057e346d68 (2026-10-28) · base prod e26ae240c6 · 1 commit(s) hors prod
En clair : Nachweis : les lignes s'additionnent au total.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| fix/r34-lohn-g1 | R3.4 G1 · Nachweis : les lignes s'additionnent au total | nachweis.js | REPRIS | 057e346d68 : +5 lignes de code, 0 identiques et 1 réécrites en prod ; absentes p. ex. nachweis.js: const katLinien = Object.values(katLohn.je).reduce((s, k) => s + (k.be ‖ nachweis.js: grundlohn: { stunden: einsatzStd, satz: grundsatz,   // G1 : les heure ‖ nachweis.js: summe: geldLinie(einsatzLohn - zusatzLinien + katLohn.betrag - katLini ; paie : clé AUS lohn:… |

### ext/train-r355-gehilfe @f683bb766d (2026-10-28) · base prod 358778290a · 1 commit(s) hors prod
En clair : Rien pour l'utilisateur (outils du train).

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| ext/train-r355-gehilfe | pas de fonction — train-r355: Register nachgezogen (Kette) | echtzeitKarte.js | pas de fonction | f683bb766d (bancs/outils/docs) |

### ext/kasten-hinweise-2 @d8b097b181 (2026-10-28) · base prod 1676c610d2 · 1 commit(s) hors prod
En clair : Champ de saisie : Échap annule visiblement la saisie.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| ext/kasten-hinweise-2 | EXT-12 · B3: Escape setzt im GeduldigesFeld sichtbar zurück | GeduldigesFeld.jsx, geduldigesFeld.js | REPRIS | d8b097b181 : +10 lignes de code, 0 identiques et 1 réécrites en prod ; absentes p. ex. GeduldigesFeld.jsx: bis zur nächsten Geste. Nichts wird geschrieben. */} ‖ GeduldigesFeld.jsx: {zustand.verworfen != null && <span className="gf-verworfen" role="sta ‖ GeduldigesFeld.jsx: style={{ display: "block", marginTop: 4, padding: "3px 8px", borderLef ; jeton src/lib + relecture s-lib37, écran à vérifier (nav) |

### ext/kasten-hinweise @add19ca856 (2026-10-28) · base prod 0440fc7d93 · 2 commit(s) hors prod
En clair : Wochenplan : un avertissement dans la case quand l'adresse est incomplète (rue manquante).

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| ext/kasten-hinweise | EXT-12 Wochenplan: Hinweis „Adresse unvollständig (Straße fehlt)“ im Kasten | App.jsx, kastenHinweise.js | REPRIS | 894dcc366e : +8 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. App.jsx: import { schichtLuecken, lueckeKurz } from "../lib/schichtVollstaendig ‖ kastenHinweise.js: import { clean } from "./format.js"; ‖ kastenHinweise.js: import { adresseGenau } from "../modules/kraftstoff/logic.js"; ; jeton (App.jsx/styles.js/roles.js), lignes remplacées, jeton src/lib + relecture s-lib37, écran à vérifier (nav) |
| ext/kasten-hinweise | EXT-12: Hinweis-Chip ohne neuen data-anker | App.jsx | REPRIS | add19ca856 : +1 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. App.jsx: ankerName="kasten-adresse" value={b.addr//""} pruefen={()=>""} onCommi ; jeton (App.jsx/styles.js/roles.js), lignes remplacées, écran à vérifier (nav) |

### fix/w4-rls-gesundheit @07e57a6c8d (2026-10-27) · base prod 11a0c53ff4 · 4 commit(s) hors prod
En clair : Santé : AU et documents médicaux visibles par le salarié lui-même et le droit santé ; Verlauf sans écarts en centimes sans droit montants.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| fix/w4-rls-gesundheit | pas de fonction — W4 Integration: Bänke RLS-Lesen/RLS-Schreiben im Zusammenspiel (Beleg nicht entfernen, MA nur eigene Einträge; RLS-Schreiben-Bank ohne Lese-Armierung) | _ma-schreiben.js, lohn-betraege-pglite.test.js, rls-lesen-pglite.test.js +1 | pas de fonction | ed1be3fbaa (bancs/outils/docs) |
| fix/w4-rls-gesundheit | W4: Verlauf ohne abweichungCent ohne lohn.betraege_lesen; Stundensätze zusätzlich lohn.saetze_lesen (Saat = heutiger Stand) | 20261027040600_verlauf_betraege_lohn_saetze.sql | DÉJÀ | 12aac7ff05 : 59/59 lignes de code identiques en prod, 59/59 avec les réécrites ; preuve `supabase/migrations/20261027040600_verlauf_betraege_lohn_saetze.sql:25` |
| fix/w4-rls-gesundheit | W4 Gesundheit: AU (Antrag krank) und medizinische Dokumente nur eigener MA + personal.gesundheit_lesen (040700 unscharf, 040800 scharf) | 20261027040700_app_state_gesundheit_dateien.sql, 20261027040800_app_state_gesundheit_dateien_scharf.sql | DÉJÀ | 4ee14f36e5 : 70/73 lignes de code identiques en prod, 73/73 avec les réécrites ; preuve `supabase/migrations/20261027040700_app_state_gesundheit_dateien.sql:38` |
| fix/w4-rls-gesundheit | W4 040600: Verengung über app_state_lohn_enger (T2-Reihenfolge der Branches bleibt); Register neu erzeugt | 20261027040600_verlauf_betraege_lohn_saetze.sql | DÉJÀ | 07e57a6c8d : 7/7 lignes de code identiques en prod, 7/7 avec les réécrites ; preuve `supabase/migrations/20261027040600_verlauf_betraege_lohn_saetze.sql:84` |

### fix/w4-lesen @3964ebb2dd (2026-10-27) · base prod 16e94acbc9 · 2 commit(s) hors prod
En clair : Lecture des domaines Lohn débloquée selon les droits, motifs de verrou précisés.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| fix/w4-lesen | W4 Lese-Umstellung: Lohn-Domänen entsperrt (Freigabe RLS-Lesen), Sperrgründe präzisiert | kvLeseQuellen.js | REPRIS | cfc04720fc : +8 lignes de code, 4 identiques et 0 réécrites en prod ; absentes p. ex. kvLeseQuellen.js: zeitbefunde: { schluessel: "state:zeitbefunde", spec: [O([])], zeilen: ‖ kvLeseQuellen.js: sperre: "Rechte gleichwertig (Tür prüft app_state_lesbar, MA → Eigen-W ‖ kvLeseQuellen.js: sperre: "Rechte gleichwertig (Tür prüft app_state_lesbar, MA → Eigen-W ; réécrire sur la tête du jour |
| fix/w4-lesen | pas de fonction — W4 Lese-Umstellung: Zeilentest robust gegen verschobene supabase.js-Zitate (r31) | w4-lese-tabellen-client.test.js | pas de fonction | 3964ebb2dd (bancs/outils/docs) |

### fix/w3-menues-taux @d95230accf (2026-10-27) · base prod 6fc95ce9fb · 1 commit(s) hors prod
En clair : Conditions sur téléphone : pas de ligne pour une fonction sans taux propre.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| fix/w3-menues-taux | W3f: Konditionen auf dem Handy — Funktionen ohne eigenen Satz ohne Zeile | LohnBereich.jsx, styles.js | REPRIS | d95230accf : +2 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. LohnBereich.jsx: {FUNKTIONEN.map((f) => <td key={f} className={L[f] === "" // L[f] == n ‖ styles.js: @media(max-width:620px){.tbl.tbl-karten td.abw-md{display:none}.tbl.tb ; jeton (App.jsx/styles.js/roles.js), lignes remplacées, paie : clé AUS lohn:…, écran à vérifier (nav) |

### fix/w2-rls-tbz-2 @c0962fa5f6 (2026-10-27) · base prod 4b7904a640 · 1 commit(s) hors prod
En clair : Un salarié n'affecte que ses propres justificatifs de carburant.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| fix/w2-rls-tbz-2 | W2: state:tankbelegzuordnung – ein Mitarbeiter ordnet nur seine eigenen Belege zu | 20261027040000_tankbeleg_zuordnung_nur_eigene.sql | REPRIS | c0962fa5f6 : +57 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. 20261027040000_tankbeleg_zuordnung_nur_eigene.sql: create or replace function public.tankbeleg_besitzer(p_beleg text) ‖ 20261027040000_tankbeleg_zuordnung_nur_eigene.sql: set search_path = public, pg_temp ‖ 20261027040000_tankbeleg_zuordnung_nur_eigene.sql: with f as (select a.value::jsonb v from public.app_state a ; migration : numéro A.mig neuf, git mv, corps inchangé ou v2 relue |

### fix/w2-kv3 @f64073164f (2026-10-27) · base prod 5951984b6e · 5 commit(s) hors prod
En clair : Miroirs en tables (unterkunft, material, ist, warueck, fuelwk) derrière interrupteur AUS.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| fix/w2-kv3 | Plan KV Stufe C: Spiegel unterkunft_entscheidungen (+kandidaten), material_inventar, ist → ist_zeiten, verf → ma_verfuegbarkeit, antraege → abwesenheit_antraege – Schalte | quellenRegister.js, 20261027000200_kvs_unterkunft_entscheidungen.sql, 20261027000300_kvs_material_inventar.sql +3 | REPRIS | bd8a9370a9 : +435 lignes de code, 214 identiques et 4 réécrites en prod ; absentes p. ex. quellenRegister.js: unterkunft_entscheidungen: { quelle: "kv:state:unterkunft_entscheidung ‖ quellenRegister.js: migration: "20261027000200_kvs_unterkunft_entscheidungen.sql" }, ‖ quellenRegister.js: material: { quelle: "kv:state:material (inventar)", tabelle: "material ; migration : numéro A.mig neuf, git mv, corps inchangé ou v2 relue |
| fix/w2-kv3 | Plan KV Stufe C: Spiegel warueck → whatsapp_rueckmeldungen (daten-Spalte, josan.intern zurückgegeben) und elkontrolle → einsatz_kontrollen – Schalter AUS, Parität, PGlite | quellenRegister.js, 20261027000700_kvs_warueck.sql, 20261027000800_kvs_elkontrolle.sql | REPRIS | 77c7d51d5c : +163 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. quellenRegister.js: warueck: { quelle: "kv:state:warueck", tabelle: "whatsapp_rueckmeldung ‖ quellenRegister.js: elkontrolle: { quelle: "kv:state:elkontrolle", tabelle: "einsatz_kontr ‖ 20261027000700_kvs_warueck.sql: alter table public.whatsapp_rueckmeldungen ; migration : numéro A.mig neuf, git mv, corps inchangé ou v2 relue |
| fix/w2-kv3 | Plan KV Stufe C: Spiegel fuelwk → kraftstoff_wochen + kraftstoff_tageskosten – Schalter AUS, Parität, PGlite-Test | quellenRegister.js, 20261027000900_kvs_fuelwk.sql | REPRIS | b6cc403f3d : +85 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. quellenRegister.js: fuelwk: { quelle: "kv:state:fuelwk", tabelle: "kraftstoff_wochen + kra ‖ 20261027000900_kvs_fuelwk.sql: alter table public.kraftstoff_wochen add column if not exists kv_versi ‖ 20261027000900_kvs_fuelwk.sql: create or replace function public.kvs_zahl(p jsonb) ; migration : numéro A.mig neuf, git mv, corps inchangé ou v2 relue |
| fix/w2-kv3 | Plan KV Stufe C: Spiegel tankbelegzuordnung → tankbeleg_zuordnungen (echte Spalten; die Reprise schreibt fünf nicht vorhandene) – Schalter AUS, Parität, PGlite-Test | quellenRegister.js, 20261027001000_kvs_tankbelegzuordnung.sql | REPRIS | f4101318d3 : +100 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. quellenRegister.js: tankbelegzuordnung: { quelle: "kv:state:tankbelegzuordnung", tabelle:  ‖ quellenRegister.js: migration: "20261027001000_kvs_tankbelegzuordnung.sql" }, ‖ 20261027001000_kvs_tankbelegzuordnung.sql: create or replace function public.kvs_tbz_zeilen(p_beleg text, p_rec j ; migration : numéro A.mig neuf, git mv, corps inchangé ou v2 relue |
| fix/w2-kv3 | P1: Konto↔Mitarbeiter – Regel profil_mitarbeiter_ziel (id KV → Fiche, eindeutig), Auslöser für neue Konten und nachträglich angelegte Fichen, nur-Produktion-Skript für di | 20261027001100_profil_mitarbeiter_verknuepfung.sql, 20261027_profile_mitarbeiter_verknuepfen.mjs | DÉJÀ (réécrit) | f64073164f : 129/145 lignes de code identiques en prod, 139/145 avec les réécrites ; preuve `supabase/migrations/20261027001100_profil_mitarbeiter_verknuepfung.sql:43` |

### fix/stundenkonto-vertrag @c44003a2de (2026-10-27) · base prod 5052861833 · 3 commit(s) hors prod
En clair : Stundenkonto selon le contrat : Soll = heures hebdo contractuelles datées, tenues par le Lohn ; droit de saisie.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| fix/stundenkonto-vertrag | Stundenkonto nach Vertrag: Soll = vertragliche Wochenstunden je MA (gültig ab, Lohn pflegt), sonst Vertragsart ×12/52, sonst Standard + „Vertragsstunden fehlen“ | App.jsx, VertragsWochenstunden.jsx, vertragsWochen.js | DÉJÀ | 3cf4ee78e9 : 89/98 lignes de code identiques en prod, 92/98 avec les réécrites ; preuve `src/legacy/App.jsx:531 (réécrite)` |
| fix/stundenkonto-vertrag | Stundenkonto: Übernehmen sagt, warum es gesperrt ist; MaStunden-Einschub kompakt (n132-Abstand) | App.jsx, VertragsWochenstunden.jsx | REPRIS | 75071a9eda : +4 lignes de code, 0 identiques et 2 réécrites en prod ; absentes p. ex. App.jsx: const ziel=+sd.zielStunden//40;const sk=stundenkontoSoll(sd,ma,all,zie ‖ App.jsx: <span className="grow b" data-testid="stundenkonto-label">{tt("Stunden ; jeton (App.jsx/styles.js/roles.js), lignes remplacées, paie : clé AUS lohn:…, écran à vérifier (nav) |
| fix/stundenkonto-vertrag | Stundenkonto: Saat role_permissions lohn.vertragsstunden_pflegen (administrator, geschaeftsfuehrung, lohn — 1:1 wie schreiben.lohn) | 20261027110000_stundenkonto_vertragsstunden_recht.sql | REPRIS | c44003a2de : +5 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. 20261027110000_stundenkonto_vertragsstunden_recht.sql: insert into public.role_permissions (rolle, permission) values ‖ 20261027110000_stundenkonto_vertragsstunden_recht.sql: ('administrator', 'lohn.vertragsstunden_pflegen'), ‖ 20261027110000_stundenkonto_vertragsstunden_recht.sql: ('geschaeftsfuehrung', 'lohn.vertragsstunden_pflegen'), ; migration : numéro A.mig neuf, git mv, corps inchangé ou v2 relue |

### fix/r34-material-knopf @f196b19c59 (2026-10-27) · base prod b2271c3a43 · 1 commit(s) hors prod
En clair : Material : « Transférer » grisé avec explication sans droit d'écriture Material.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| fix/r34-material-knopf | R33 Material (Koordinator): ⇄ Transferieren ohne schreiben.material ausgegraut, mit Hinweis | MaterialVerfolgung.jsx | REPRIS | f196b19c59 : +7 lignes de code, 0 identiques et 1 réécrites en prod ; absentes p. ex. MaterialVerfolgung.jsx: const darfIchSchreiben = darfSchreiben("material", drole), transferAus ‖ MaterialVerfolgung.jsx: <button className="btn-ghost sm" data-anker="material-transferieren" d ‖ MaterialVerfolgung.jsx: title={ttTransfer(transferAus)} ; écran à vérifier (nav) |

### fix/r33-modul-unterkunft-fuhrpark @f196b19c59 (2026-10-27) · base prod b2271c3a43 · 1 commit(s) hors prod
En clair : Material : « Transférer » grisé avec explication sans droit d'écriture Material.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| fix/r33-modul-unterkunft-fuhrpark | R33 Material (Koordinator): ⇄ Transferieren ohne schreiben.material ausgegraut, mit Hinweis | MaterialVerfolgung.jsx | REPRIS | f196b19c59 : +7 lignes de code, 0 identiques et 1 réécrites en prod ; absentes p. ex. MaterialVerfolgung.jsx: const darfIchSchreiben = darfSchreiben("material", drole), transferAus ‖ MaterialVerfolgung.jsx: <button className="btn-ghost sm" data-anker="material-transferieren" d ‖ MaterialVerfolgung.jsx: title={ttTransfer(transferAus)} ; écran à vérifier (nav) |

### fix/r32-rls-felder @bdfd1ef556 (2026-10-27) · base prod 17e3996d78 · 9 commit(s) hors prod
En clair : Côté serveur, chaque profil ne lit que les champs autorisés (qualis, antraege, rechnungzuordnung, ln).

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| fix/r32-rls-felder | R3.2 RLS-Felder: Projektion je Feld (Engine) + state:qualis | 20261028020000_r32_feldprojektion_qualis.sql | DÉJÀ | e308441911 : 231/231 lignes de code identiques en prod, 231/231 avec les réécrites ; preuve `supabase/migrations/20261028020000_r32_feldprojektion_qualis.sql:75` |
| fix/r32-rls-felder | R3.2 RLS-Felder: state:antraege je Feld projiziert | 20261028020000_r32_feldprojektion_qualis.sql, 20261028020100_r32_feldprojektion_antraege.sql | DÉJÀ | 72c4282231 : 30/30 lignes de code identiques en prod, 30/30 avec les réécrites ; preuve `supabase/migrations/20261028020000_r32_feldprojektion_qualis.sql:234` |
| fix/r32-rls-felder | R3.2 RLS-Felder: state:rechnungzuordnung je Eintrag projiziert | 20261028020200_r32_feldprojektion_rechnungzuordnung.sql | DÉJÀ | 31675ed418 : 16/16 lignes de code identiques en prod, 16/16 avec les réécrites ; preuve `supabase/migrations/20261028020200_r32_feldprojektion_rechnungzuordnung.sql:29` |
| fix/r32-rls-felder | R3.2 RLS-Felder: state:ln je Eintrag und Feld projiziert | 20261028020000_r32_feldprojektion_qualis.sql, 20261028020300_r32_feldprojektion_ln.sql | DÉJÀ | b2beb207e3 : 25/25 lignes de code identiques en prod, 25/25 avec les réécrites ; preuve `supabase/migrations/20261028020000_r32_feldprojektion_qualis.sql:236` |
| fix/r32-rls-felder | R3.2 RLS-Felder: app:stammdaten je Feld projiziert | 20261028020400_r32_feldprojektion_stammdaten.sql | DÉJÀ | 92ab2c83e8 : 63/63 lignes de code identiques en prod, 63/63 avec les réécrites ; preuve `supabase/migrations/20261028020400_r32_feldprojektion_stammdaten.sql:48` |
| fix/r32-rls-felder | pas de fonction — R3.2 RLS-Felder: Doku der Projektion je Feld | docs seulement | pas de fonction | 08259ad123 (bancs/outils/docs) |
| fix/r32-rls-felder | R3.2 RLS-Felder: plan verschiebt LN/Rechnungszuordnung nur beim Duplizieren | 20261028020000_r32_feldprojektion_qualis.sql, 20261028020200_r32_feldprojektion_rechnungzuordnung.sql, 20261028020300_r32_feldprojektion_ln.sql | DÉJÀ | cf905e16e6 : 13/13 lignes de code identiques en prod, 13/13 avec les réécrites ; preuve `supabase/migrations/20261028020000_r32_feldprojektion_qualis.sql:187` |
| fix/r32-rls-felder | R3.2 RLS-Felder: Baustellen-Kaskade prüft vorab per app_state_probe (kein halber Zustand) | baustelleCascade.js, 20261028020500_r32_schreibprobe.sql | DÉJÀ (réécrit) | 0f87843dfa : 50/57 lignes de code identiques en prod, 53/57 avec les réécrites ; preuve `src/lib/baustelleCascade.js:878` |
| fix/r32-rls-felder | pas de fonction — R3.2 RLS-Felder: LAUF-4-Register nachgezogen (Zeilenverschiebung baustelleCascade.js) | docs seulement | pas de fonction | bdfd1ef556 (bancs/outils/docs) |

### fix/r32-basis-gruen @aa3e7651e6 (2026-10-27) · base prod 3080d97515 · 1 commit(s) hors prod
En clair : Intégration Release 3.2 (verrou de lecture × projection par champ × droits).

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| fix/r32-basis-gruen | Release 3.2: integration/r32 grün — 3.1-Lesesperre × R3.2-Feldprojektion × W4-Rechte | 20261028050000_r32_feldprojektion_eigen_tuer.sql | REPRIS | aa3e7651e6 : +31 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. 20261028050000_r32_feldprojektion_eigen_tuer.sql: create or replace function public.app_state_eigen_schreiben(p_key text ‖ 20261028050000_r32_feldprojektion_eigen_tuer.sql: set search_path to 'public', 'pg_temp' ‖ 20261028050000_r32_feldprojektion_eigen_tuer.sql: v_ids   text[] := public.app_state_eigene_ids(); ; migration : numéro A.mig neuf, git mv, corps inchangé ou v2 relue |

### fix/r31-kosten-inventar-backticks @6b0a972978 (2026-10-27) · base prod a000bf6b14 · 1 commit(s) hors prod
En clair : Correctif de build (commentaire CSS) — rien de visible.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| fix/r31-kosten-inventar-backticks | Kosten-Inventar: Backticks aus CSS-Kommentar entfernt (brach vite build) | styles.js | DÉJÀ (réécrit) | 6b0a972978 : 0/1 lignes de code identiques en prod, 1/1 avec les réécrites ; preuve `src/styles.js:3086 (réécrite)` |

### fix/r31-css-responsive-gesamt @8e376e27a5 (2026-10-27) · base prod a000bf6b14 · 12 commit(s) hors prod
En clair : Grands écrans : texte et menu grandissent au-delà de 1600 px ; cockpit et tuiles mieux alignés.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| fix/r31-css-responsive-gesamt | styles.js:3086 — Backticks im Kommentar beendeten das css-Template (Build brach ab), zeilenneutral | styles.js | DÉJÀ | 6487917707 : 1/1 lignes de code identiques en prod, 1/1 avec les réécrites ; preuve `src/styles.js:3086` |
| fix/r31-css-responsive-gesamt | R3.1.1 (a) globale Skala: Schrift und Menübreite wachsen ab 1600 px mit (×1,1/1,2/1,3) | styles.js, responsive-gesamt.js | REPRIS | 6cf22935c1 : +26 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. styles.js: import { C, FONT_STACK, FONT_MONO, FS_SKALA, SEITE_SKALA } from "./sty ‖ styles.js: ${CSS_RESPONSIVE_GESAMT}`; ‖ responsive-gesamt.js: export const CSS_RESPONSIVE_GESAMT = ` ; jeton (App.jsx/styles.js/roles.js), lignes remplacées, écran à vérifier (nav) |
| fix/r31-css-responsive-gesamt | R3.1.1 (b) Cockpit: Heute im Einsatz in fester Flucht, Kachel-Etiketten eine Stufe größer | responsive-gesamt.js | REPRIS | 42a2182793 : +16 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. responsive-gesamt.js: (b) COCKPIT — « HEUTE IM EINSATZ » IN DER FLUCHT, NICHT GESTRECKT. ‖ responsive-gesamt.js: Screenshot des Inhabers bei 2 000 px : Name, Funktions-Chip und Ort ‖ responsive-gesamt.js: links, die Badges (Sakra, vor Ort, kritisch) ganz rechts, dazwischen e ; écran à vérifier (nav) |
| fix/r31-css-responsive-gesamt | R3.1.1 (c) Tabellen und Listen: Kosten-Inventar stapelt nach Tabellenbreite, Chips mit Höhe, Lohn-Tabelle passt | responsive-gesamt.js | REPRIS | b8c8d436bb : +55 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. responsive-gesamt.js: (c) TABELLEN UND LISTEN. ‖ responsive-gesamt.js: 1 · KOSTEN-INVENTAR (Kosten-Zuordnung) : die fünf Spuren brauchen 818  ‖ responsive-gesamt.js: (160 + 176 + 150 + 128 + 128 + 4 × 12 Lücke + 28 Rand). Gestapelt wurd ; écran à vérifier (nav) |
| fix/r31-css-responsive-gesamt | R3.1.1 (d) Dialoge wachsen ab 1600 px mit; 44-px-Ziele auch am Touch-Tablet | responsive-gesamt.js | REPRIS | 0ce8550b58 : +28 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. responsive-gesamt.js: (d) DIALOGE WACHSEN MIT DER SCHRIFT. ‖ responsive-gesamt.js: Ab 1 600 px wächst die Schrift (Block a), die Dialoge aber hatten fest ‖ responsive-gesamt.js: Pixel-Breiten (500, 420, 760, 880, 900 px) : derselbe Text in 20 % ; écran à vérifier (nav) |
| fix/r31-css-responsive-gesamt | R3.1.1 (e) MA-Welt mobil: die drei Horizonte von Deine Lage in voller Breite | responsive-gesamt.js | REPRIS | 38da824d09 : +11 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. responsive-gesamt.js: (e) MA-WELT AM TELEFON. ‖ responsive-gesamt.js: « Deine Lage » : die drei Horizonte (Heute, Nächste 7 Tage, Nächste 30 ‖ responsive-gesamt.js: Tage) sollten EINE Liste mit Filets über die volle Breite sein, Titel ; écran à vérifier (nav) |
| fix/r31-css-responsive-gesamt | pas de fonction — R3.1.1 Banc: responsive-gesamt (Skala, Cockpit, Kosten-Inventar, Chips, Touch, MA-Lage) | r311-responsive-gesamt.test.js | pas de fonction | f8ecd25406 (bancs/outils/docs) |
| fix/r31-css-responsive-gesamt | Texte: « Registre importieren » (französisch) → « Register importieren » im Baustellen-Postfach | BaustellenPostfach.jsx | DÉJÀ | 81b455e5e6 : 1/1 lignes de code identiques en prod, 1/1 avec les réécrites ; preuve `src/modules/dateien/components/BaustellenPostfach.jsx:618` |
| fix/r31-css-responsive-gesamt | R3.1.1 (a/b) Nachmessung: Tabellen halber Faktor, Heute im Einsatz als Subgrid, Kacheln 4+4 | responsive-gesamt.js | REPRIS | 48affd60ae : +28 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. responsive-gesamt.js: System-Health) passten bei 1 920 px mit vollem Faktor nicht mehr in ih ‖ responsive-gesamt.js: Rahmen : gemessen 1 571 und 1 595 px in 1 470. Sie wachsen deshalb mit ‖ responsive-gesamt.js: HALBEN Faktor (1,05 / 1,1 / 1,15) : lesbarer als vorher, und die Spalt ; écran à vérifier (nav) |
| fix/r31-css-responsive-gesamt | Cockpit-Kachel ohne eigene Farbe setzt keine Inline-Farbe mehr (Dark Mode: « 0 Schichten Woche » war dunkel auf dunkel) | App.jsx | DÉJÀ (réécrit) | 38c0130db5 : 0/1 lignes de code identiques en prod, 1/1 avec les réécrites ; preuve `src/legacy/App.jsx:920 (réécrite)` |
| fix/r31-css-responsive-gesamt | R3.1.1 (e) MA-Welt: Stunden-Umschalter in einer Reihe, Material-Zähler 2×2 statt 3+1 | responsive-gesamt.js | REPRIS | 45f3ed0421 : +12 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. responsive-gesamt.js: Zwei Reihen mit einer Waise, gemessen bei 390 px : ‖ responsive-gesamt.js: « Stunden » : der Umschalter Tag / Woche / Monat stand als 2 + 1 (die ‖ responsive-gesamt.js: Hausregel der Menüs, minmax(117px,1fr), braucht 363 px für drei Felder ; écran à vérifier (nav) |
| fix/r31-css-responsive-gesamt | R3.1.1 (c) Wochenplan am Telefon: Schicht-Tür (＋ Früh/Spät/Nacht/24 h) nicht mehr auf 39 px gequetscht | responsive-gesamt.js | REPRIS | 8e376e27a5 : +7 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. responsive-gesamt.js: jeder Baustellen-Zeile (Wortlaut 400) hatte flex:1 mit Basis 0 in eine ‖ responsive-gesamt.js: umbrechenden Reihe mit sechs weiteren Knöpfen (↑ ↓ Soll Zwilling Zeile ‖ responsive-gesamt.js: Baustelle). Gemessen bei 360 und 390 px : 39 px breit, sichtbar nur ; écran à vérifier (nav) |

### fix/abwesenheit-wirkung @58030daed5 (2026-10-27) · base prod 6bbb43576e · 1 commit(s) hors prod
En clair : Les effets d'une absence approuvée regroupés en une seule fonction (téléphone, plan, etc.).

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| fix/abwesenheit-wirkung | Abwesenheit: die Wirkungen einer genehmigten Abwesenheit in einer gemeinsamen Funktion — Telefon-Antrag und Zeiterfassung rufen sie, idempotent | App.jsx, wirkung.js, LnManagementView.jsx +1 | REPRIS | 58030daed5 : +73 lignes de code, 12 identiques et 20 réécrites en prod ; absentes p. ex. App.jsx: import { antragStatusMeldung, abwesenheitDatumFehler, DATUM_UNGUELTIG_ ‖ App.jsx: antraege={props.antraege} conf={props.conf2} toast={props.toast} nachA ‖ App.jsx: antraege={props.antraege} conf={props.conf2} toast={props.toast} nachA ; jeton (App.jsx/styles.js/roles.js), lignes remplacées, paie : clé AUS lohn:…, écran à vérifier (nav) |

### hotfix-plan-senden-ux @f3ed775a8f (2026-10-24) · base prod cfe6d1d63c · 4 commit(s) hors prod
En clair : Planification silencieuse ; l'envoi est un geste unique de l'Einsatzleiter.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| hotfix-plan-senden-ux | HOTFIX · MESURE + BANC ROUGE — l'ecran sonne PAR GESTE de planification | planStille.js | REPRIS | 5824c5e697 : +15 lignes de code, 11 identiques et 2 réécrites en prod ; absentes p. ex. planStille.js: for (const e of liste) if (!erste.has(e.maId)) erste.set(e.maId, e); ‖ planStille.js: return [...erste.values()].map((e) => schichtZuweisungNotif(e.maId, e. ; réécrire sur la tête du jour |
| hotfix-plan-senden-ux | HOTFIX · la planification est SILENCIEUSE, l'envoi est UN geste du Einsatzleiter | i18n.auto.js, App.jsx, PlanSendenKnopf.jsx +2 | REPRIS | 9b00d38b45 : +47 lignes de code, 12 identiques et 5 réécrites en prod ; absentes p. ex. i18n.auto.js: "noch nicht gesendet": "pas encore envoyé", ‖ i18n.auto.js: "Planen ist still — senden ist dein Klick": "Planifier est silencieux  ‖ i18n.auto.js: "noch nicht gesendet": "not sent yet", ; jeton (App.jsx/styles.js/roles.js), lignes remplacées, écran à vérifier (nav) |
| hotfix-plan-senden-ux | pas de fonction — HOTFIX · RENDU section 7 — confirmation de poussee, et le hotfix n'est pas a moitie | docs seulement | pas de fonction | 56ffdcf38c (bancs/outils/docs) |
| hotfix-plan-senden-ux | HOTFIX · les corrections post-fusion, restees hors de l'index | PlanSendenKnopf.jsx, styles.js | REPRIS | f3ed775a8f : +7 lignes de code, 0 identiques et 2 réécrites en prod ; absentes p. ex. PlanSendenKnopf.jsx: import { planEmpfaenger } from "../../../lib/planNachricht.js"; ‖ PlanSendenKnopf.jsx: const names = useMemo(() => planEmpfaenger(eins), [eins]); ‖ PlanSendenKnopf.jsx: const folge = `${names.length} ${tt("eingeplante Mitarbeiter erhalten  ; jeton (App.jsx/styles.js/roles.js), lignes remplacées, écran à vérifier (nav) |

### d2-uk-typ @98ab136f18 (2026-10-24) · base prod 4045546631 · 1 commit(s) hors prod
En clair : Unterkunft : le menu « Typ » disparaît du formulaire et de la carte.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| d2-uk-typ | Unterkunft : le menu « Typ » quitte le formulaire et la carte — ordre de le propriétaire, 24.10 (capture) | UnterkunftHaeuser.jsx | REPRIS | 98ab136f18 : +2 lignes de code, 0 identiques et 1 réécrites en prod ; absentes p. ex. UnterkunftHaeuser.jsx: <b className="uk-name">🏠 {u.name}</b> ; écran à vérifier (nav) |

### correctif-rejouabilite-migrations @4eecde5f7d (2026-10-24) · base prod 4b412bff1f · 1 commit(s) hors prod
En clair : La série de migrations se rejoue de zéro sans erreur (outil de base, pas d'écran).

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| correctif-rejouabilite-migrations | ABW-MIGRATIONS-REJEU-01 : la série redevient rejouable depuis zéro — tankbeleg_zuordnungen est rendue disponible là où on la retouche | 20260912160000_ln_und_rechnungen_prozesstabellen.sql | REPRIS | 4eecde5f7d : +29 lignes de code, 2 identiques et 12 réécrites en prod ; absentes p. ex. 20260912160000_ln_und_rechnungen_prozesstabellen.sql: create type public.tankbeleg_zuordnung_modus as enum ('manuell', 'zeit ‖ 20260912160000_ln_und_rechnungen_prozesstabellen.sql: create type public.tankbeleg_zuordnung_status as enum ('vorschlag', 'f ‖ 20260912160000_ln_und_rechnungen_prozesstabellen.sql: baustelle_key    text not null, ; migration : numéro A.mig neuf, git mv, corps inchangé ou v2 relue |

### hotfix/anmeldung-speicher-voll @c61cf83a8c (2026-10-23) · base prod 46f89d2008 · 1 commit(s) hors prod
En clair : Connexion refusée à tort (« service gesperrt ») quand le stockage du navigateur est plein.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| hotfix/anmeldung-speicher-voll | URGENCE : connexion refusée par « Der Dienst ist vorübergehend gesperrt » alors que le service répond | i18n.auto.js, sessionMeldungen.js, sitzungsmagazin.js +1 | REPRIS | c61cf83a8c : +35 lignes de code, 1 identiques et 0 réécrites en prod ; absentes p. ex. i18n.auto.js: "Der Speicher dieses Browsers ist voll — das liegt NICHT an deinem Pas ‖ i18n.auto.js: "Der Speicher dieses Browsers ist voll — das liegt NICHT an deinem Pas ‖ i18n.auto.js: "Der Speicher dieses Browsers ist voll — das liegt NICHT an deinem Pas ; jeton src/lib + relecture s-lib37 |

### hotfix-lohn-pruefen @61bf52041b (2026-10-23) · base prod bd56ec5eab · 7 commit(s) hors prod
En clair : Paie : qui voit sans écrire ne peut plus modifier les taux ; écriture bloquée résolue depuis le bandeau ; refus au rejeu dit.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| hotfix-lohn-pruefen | SIM5 train 5 · §9.3 refus muets : le refus essuyé AU REJEU de la file se dit (storage.js, ABW-REFUS-MUET-NACHSENDEN-01) | storage.js | REPRIS | 35b75828fe : +1 lignes de code, 0 identiques et 0 réécrites en prod ; absentes p. ex. storage.js: if(istVerweigert(e)){ausstandGrundSetzen(key,"verweigert");zurueckgeha ; jeton src/lib + relecture s-lib37 |
| hotfix-lohn-pruefen | SIM5 hotfix J-LOHN-BLOCK ① : l'écran des Stundenlöhne n'offre plus la saisie à qui n'écrit pas la paie | i18n.auto.js, App.jsx | REPRIS | 9b8d57db5f : +23 lignes de code, 9 identiques et 6 réécrites en prod ; absentes p. ex. i18n.auto.js: "Nur lesen — dein Profil darf die Stundensätze sehen, aber nicht änder ‖ i18n.auto.js: "Nur lesen — dein Profil darf die Stundensätze sehen, aber nicht änder ‖ i18n.auto.js: "Nur lesen — dein Profil darf die Stundensätze sehen, aber nicht änder ; jeton (App.jsx/styles.js/roles.js), lignes remplacées, écran à vérifier (nav) |
| hotfix-lohn-pruefen | SIM5 hotfix J-LOHN-BLOCK ② : une écriture parquée condamnée se résout depuis le bandeau (« Verwerfen » à côté de « Prüfen & senden ») | OfflineLeiste.jsx | REPRIS | f797166495 : +30 lignes de code, 19 identiques et 6 réécrites en prod ; absentes p. ex. OfflineLeiste.jsx: import { ausstehendeSchreibungen, ausstandSenden, ausstandBeimStart, a ‖ OfflineLeiste.jsx: import { MA_ANSICHT_SPERRWORT } from "../lib/roles.js"; import { haltG ‖ OfflineLeiste.jsx: import { frage } from "../lib/frage.js"; ; écran à vérifier (nav) |
| hotfix-lohn-pruefen | SIM5 hotfix J-LOHN-BLOCK ③ : qui voit la paie sans l'écrire ne dépose plus la clef de paie — un taux changé est refusé, nommé ; le reste du geste part | i18n.auto.js, lohnsaetze.js | REPRIS | 6836a0a0cd : +23 lignes de code, 11 identiques et 3 réécrites en prod ; absentes p. ex. i18n.auto.js: "Keine Berechtigung — dein Profil darf die Stundensätze nur lesen. Die ‖ i18n.auto.js: "Keine Berechtigung — dein Profil darf die Stundensätze nur lesen. Die ‖ i18n.auto.js: "Keine Berechtigung — dein Profil darf die Stundensätze nur lesen. Die ; jeton src/lib + relecture s-lib37, paie : clé AUS lohn:… |
| hotfix-lohn-pruefen | pas de fonction — Hotfix Lohn : sorties de chaîne du rejeu (gate-sweep, kontrollen, ancres) — régénérées par l'outil, commises telles quelles | docs seulement | pas de fonction | 373208e555 (bancs/outils/docs) |
| hotfix-lohn-pruefen | SIM5 hotfix J-LOHN-BLOCK ②bis : la classe .off-halt du bandeau existe dans la feuille de style — le banc design.klassen-existieren l'exigeait (rouge au shard 2 du rejeu h | styles.js | DÉJÀ | 3eaf3c4c94 : 1/1 lignes de code identiques en prod, 1/1 avec les réécrites ; preuve `src/styles.js:4906` |
| hotfix-lohn-pruefen | pas de fonction — Hotfix Lohn : preuve de la suite complète sur 3eaf3c4c9 — chaîne verte, shards 37 597 verts / 0 rouge subsistant / 10 sautés ; 3 faux rouges de famine CPU rejoués seuls e | flex-zeilen.json | pas de fonction | 61bf52041b (bancs/outils/docs) |

### cpu/plan-woche-schreiben-schneller @15945679ab (2026-10-22) · base prod cb164e08d5 · 3 commit(s) hors prod
En clair : Le plan de la semaine n'est plus réécrit quand rien n'a changé (moins de charge serveur).

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| cpu/plan-woche-schreiben-schneller | CPU 22.10 : plan_woche_schreiben ne reecrit plus l'inchange — la migration de la fenetre CPU, mise a l'abri, ECRITE NON APPLIQUEE | 20261022130000_cpu_2210_plan_woche_schreiben_schneller.sql | DÉJÀ | 65738bc88f : 279/279 lignes de code identiques en prod, 279/279 avec les réécrites ; preuve `supabase/migrations/20261022130000_cpu_2210_plan_woche_schreiben_schneller.sql:64` |
| cpu/plan-woche-schreiben-schneller | pas de fonction — CPU 2210 : deux bancs rattrapes par la nouvelle migration — le temoin d'avant se joue dans l'ordre de l'histoire, le dernier ecrivain se nomme au lieu de se supposer | urgence-1410-mitarbeiter-liest-und-server-adressiert-pglite.test.js, wortlaut-532-k14-kein-instant-ohne-zeitzone.test.js | pas de fonction | df66b2d086 (bancs/outils/docs) |
| cpu/plan-woche-schreiben-schneller | pas de fonction — CPU 2210 : les releves que la suite verte a reecrits par ses propres outils (diagnose, dumps de banc) | flex-zeilen.json, seiten-abdeckung.json | pas de fonction | 15945679ab (bancs/outils/docs) |

### bugs947/integration @15945679ab (2026-10-22) · base prod cb164e08d5 · 3 commit(s) hors prod
En clair : Le plan de la semaine n'est plus réécrit quand rien n'a changé (moins de charge serveur).

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| bugs947/integration | CPU 22.10 : plan_woche_schreiben ne reecrit plus l'inchange — la migration de la fenetre CPU, mise a l'abri, ECRITE NON APPLIQUEE | 20261022130000_cpu_2210_plan_woche_schreiben_schneller.sql | DÉJÀ | 65738bc88f : 279/279 lignes de code identiques en prod, 279/279 avec les réécrites ; preuve `supabase/migrations/20261022130000_cpu_2210_plan_woche_schreiben_schneller.sql:64` |
| bugs947/integration | pas de fonction — CPU 2210 : deux bancs rattrapes par la nouvelle migration — le temoin d'avant se joue dans l'ordre de l'histoire, le dernier ecrivain se nomme au lieu de se supposer | urgence-1410-mitarbeiter-liest-und-server-adressiert-pglite.test.js, wortlaut-532-k14-kein-instant-ohne-zeitzone.test.js | pas de fonction | df66b2d086 (bancs/outils/docs) |
| bugs947/integration | pas de fonction — CPU 2210 : les releves que la suite verte a reecrits par ses propres outils (diagnose, dumps de banc) | flex-zeilen.json, seiten-abdeckung.json | pas de fonction | 15945679ab (bancs/outils/docs) |

### app-coord @ee35522493 (2026-10-15) · base prod 4da6ac23e6 · 1 commit(s) hors prod
En clair : Le premier affichage d'un Aushang (avis) est inscrit au journal, comme les autres gestes du module.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| app-coord | La naissance d un Aushang parle au journal - le seul chemin muet du module | repository.js, aktionen.js | REPRIS | ee35522493 : +6 lignes de code, 2 identiques et 2 réécrites en prod ; absentes p. ex. repository.js: nachher: a.titel // null, ‖ repository.js: mitDatei: !!dateiId }, ; réécrire sur la tête du jour |

### hotfix-prod-bestaetigung-5 @1ba3621fac (2026-10-12) · base prod 9810d15cac · 6 commit(s) hors prod
En clair : Comme -4 (dernière de la série hotfix Bestätigung).

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| hotfix-prod-bestaetigung-5 | Bestaetigung : l Einsatzleiter qui confirme a la place n attend plus sa propre validation | UnbestaetigtBoard.jsx | DÉJÀ (réécrit) | fac722ee81 : 5/10 lignes de code identiques en prod, 9/10 avec les réécrites ; preuve `src/modules/bestaetigung/components/UnbestaetigtBoard.jsx:386 (réécrite)` |
| hotfix-prod-bestaetigung-5 | Wochenplan : le nom confirme redevient vert dans la carte de la mosaique | styles.js | DÉJÀ | ee6b41ebe3 : 3/3 lignes de code identiques en prod, 3/3 avec les réécrites ; preuve `src/styles.js:19037` |
| hotfix-prod-bestaetigung-5 | Bestaetigungen : ce que l Einsatzleitung decide quitte la liste, se lit dans Entschieden et se reprend | i18n.auto.js, befehle.js, UnbestaetigtBoard.jsx +4 | REPRIS | 8bfc7b6d70 : +139 lignes de code, 105 identiques et 11 réécrites en prod ; absentes p. ex. i18n.auto.js: "WhatsApp-Rückmeldung zurückgenommen": "Réponse WhatsApp annulée", ‖ i18n.auto.js: "WhatsApp-Rückmeldung zurückgenommen": "WhatsApp reply withdrawn", ‖ i18n.auto.js: "WhatsApp-Rückmeldung zurückgenommen": "WhatsApp geri bildirimi geri a ; jeton (App.jsx/styles.js/roles.js), lignes remplacées, écran à vérifier (nav) |
| hotfix-prod-bestaetigung-5 | Bestaetigungen : le panneau de saisie dit l etat de chaque Schicht, et ne propose plus de confirmer ce qui est deja vert | UnbestaetigtBoard.jsx | DÉJÀ (réécrit) | 7a26c77e20 : 11/13 lignes de code identiques en prod, 12/13 avec les réécrites ; preuve `src/modules/bestaetigung/components/UnbestaetigtBoard.jsx:36 (réécrite)` |
| hotfix-prod-bestaetigung-5 | Bestaetigungen : la reponse inscrite par l Einsatzleitung solde la cloche Bitte bestaetigen du Mitarbeiter | befehle.js, UnbestaetigtBoard.jsx, repository.js | DÉJÀ | ba968e680c : 9/10 lignes de code identiques en prod, 10/10 avec les réécrites ; preuve `src/modules/bestaetigung/befehle.js:292` |
| hotfix-prod-bestaetigung-5 | Bestaetigungen : les trois listes du board defilent quand elles deviennent longues | UnbestaetigtBoard.jsx, styles.js | REPRIS | 1ba3621fac : +9 lignes de code, 8 identiques et 0 réécrites en prod ; absentes p. ex. UnbestaetigtBoard.jsx: })}</div> : <div className="hint">✓ {tt("Alle eingeplanten Mitarbeiter ; jeton (App.jsx/styles.js/roles.js), lignes remplacées, écran à vérifier (nav) |

### hotfix-prod-bestaetigung-4 @ba968e680c (2026-10-12) · base prod 9810d15cac · 5 commit(s) hors prod
En clair : Comme -3 (suite de la série hotfix Bestätigung).

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| hotfix-prod-bestaetigung-4 | Bestaetigung : l Einsatzleiter qui confirme a la place n attend plus sa propre validation | UnbestaetigtBoard.jsx | DÉJÀ (réécrit) | fac722ee81 : 5/10 lignes de code identiques en prod, 9/10 avec les réécrites ; preuve `src/modules/bestaetigung/components/UnbestaetigtBoard.jsx:386 (réécrite)` |
| hotfix-prod-bestaetigung-4 | Wochenplan : le nom confirme redevient vert dans la carte de la mosaique | styles.js | DÉJÀ | ee6b41ebe3 : 3/3 lignes de code identiques en prod, 3/3 avec les réécrites ; preuve `src/styles.js:19037` |
| hotfix-prod-bestaetigung-4 | Bestaetigungen : ce que l Einsatzleitung decide quitte la liste, se lit dans Entschieden et se reprend | i18n.auto.js, befehle.js, UnbestaetigtBoard.jsx +4 | REPRIS | 8bfc7b6d70 : +140 lignes de code, 105 identiques et 12 réécrites en prod ; absentes p. ex. i18n.auto.js: "WhatsApp-Rückmeldung zurückgenommen": "Réponse WhatsApp annulée", ‖ i18n.auto.js: "WhatsApp-Rückmeldung zurückgenommen": "WhatsApp reply withdrawn", ‖ i18n.auto.js: "WhatsApp-Rückmeldung zurückgenommen": "WhatsApp geri bildirimi geri a ; jeton (App.jsx/styles.js/roles.js), lignes remplacées, écran à vérifier (nav) |
| hotfix-prod-bestaetigung-4 | Bestaetigungen : le panneau de saisie dit l etat de chaque Schicht, et ne propose plus de confirmer ce qui est deja vert | UnbestaetigtBoard.jsx | DÉJÀ (réécrit) | 7a26c77e20 : 11/13 lignes de code identiques en prod, 12/13 avec les réécrites ; preuve `src/modules/bestaetigung/components/UnbestaetigtBoard.jsx:36 (réécrite)` |
| hotfix-prod-bestaetigung-4 | Bestaetigungen : la reponse inscrite par l Einsatzleitung solde la cloche Bitte bestaetigen du Mitarbeiter | befehle.js, UnbestaetigtBoard.jsx, repository.js | DÉJÀ | ba968e680c : 9/10 lignes de code identiques en prod, 10/10 avec les réécrites ; preuve `src/modules/bestaetigung/befehle.js:292` |

### hotfix-prod-bestaetigung-3 @7a26c77e20 (2026-10-12) · base prod 9810d15cac · 4 commit(s) hors prod
En clair : Comme -2, plus le panneau de saisie à la place.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| hotfix-prod-bestaetigung-3 | Bestaetigung : l Einsatzleiter qui confirme a la place n attend plus sa propre validation | UnbestaetigtBoard.jsx | DÉJÀ (réécrit) | fac722ee81 : 5/11 lignes de code identiques en prod, 10/11 avec les réécrites ; preuve `src/modules/bestaetigung/components/UnbestaetigtBoard.jsx:386 (réécrite)` |
| hotfix-prod-bestaetigung-3 | Wochenplan : le nom confirme redevient vert dans la carte de la mosaique | styles.js | DÉJÀ | ee6b41ebe3 : 3/3 lignes de code identiques en prod, 3/3 avec les réécrites ; preuve `src/styles.js:19037` |
| hotfix-prod-bestaetigung-3 | Bestaetigungen : ce que l Einsatzleitung decide quitte la liste, se lit dans Entschieden et se reprend | i18n.auto.js, befehle.js, UnbestaetigtBoard.jsx +4 | REPRIS | 8bfc7b6d70 : +140 lignes de code, 105 identiques et 12 réécrites en prod ; absentes p. ex. i18n.auto.js: "WhatsApp-Rückmeldung zurückgenommen": "Réponse WhatsApp annulée", ‖ i18n.auto.js: "WhatsApp-Rückmeldung zurückgenommen": "WhatsApp reply withdrawn", ‖ i18n.auto.js: "WhatsApp-Rückmeldung zurückgenommen": "WhatsApp geri bildirimi geri a ; jeton (App.jsx/styles.js/roles.js), lignes remplacées, écran à vérifier (nav) |
| hotfix-prod-bestaetigung-3 | Bestaetigungen : le panneau de saisie dit l etat de chaque Schicht, et ne propose plus de confirmer ce qui est deja vert | UnbestaetigtBoard.jsx | DÉJÀ (réécrit) | 7a26c77e20 : 11/13 lignes de code identiques en prod, 12/13 avec les réécrites ; preuve `src/modules/bestaetigung/components/UnbestaetigtBoard.jsx:36 (réécrite)` |

### hotfix-prod-bestaetigung-2 @8bfc7b6d70 (2026-10-12) · base prod 9810d15cac · 3 commit(s) hors prod
En clair : Comme -1, plus : les décisions quittent la liste et se lisent dans « Entschieden ».

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| hotfix-prod-bestaetigung-2 | Bestaetigung : l Einsatzleiter qui confirme a la place n attend plus sa propre validation | UnbestaetigtBoard.jsx | DÉJÀ (réécrit) | fac722ee81 : 5/11 lignes de code identiques en prod, 10/11 avec les réécrites ; preuve `src/modules/bestaetigung/components/UnbestaetigtBoard.jsx:386 (réécrite)` |
| hotfix-prod-bestaetigung-2 | Wochenplan : le nom confirme redevient vert dans la carte de la mosaique | styles.js | DÉJÀ | ee6b41ebe3 : 3/3 lignes de code identiques en prod, 3/3 avec les réécrites ; preuve `src/styles.js:19037` |
| hotfix-prod-bestaetigung-2 | Bestaetigungen : ce que l Einsatzleitung decide quitte la liste, se lit dans Entschieden et se reprend | i18n.auto.js, befehle.js, UnbestaetigtBoard.jsx +4 | REPRIS | 8bfc7b6d70 : +140 lignes de code, 105 identiques et 12 réécrites en prod ; absentes p. ex. i18n.auto.js: "WhatsApp-Rückmeldung zurückgenommen": "Réponse WhatsApp annulée", ‖ i18n.auto.js: "WhatsApp-Rückmeldung zurückgenommen": "WhatsApp reply withdrawn", ‖ i18n.auto.js: "WhatsApp-Rückmeldung zurückgenommen": "WhatsApp geri bildirimi geri a ; jeton (App.jsx/styles.js/roles.js), lignes remplacées, écran à vérifier (nav) |

### hotfix-prod-bestaetigung @ee6b41ebe3 (2026-10-12) · base prod 9810d15cac · 2 commit(s) hors prod
En clair : Bestätigung : l'Einsatzleiter qui confirme à la place n'attend plus sa propre validation ; nom confirmé vert dans la mosaïque.

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| hotfix-prod-bestaetigung | Bestaetigung : l Einsatzleiter qui confirme a la place n attend plus sa propre validation | UnbestaetigtBoard.jsx | DÉJÀ (réécrit) | fac722ee81 : 5/11 lignes de code identiques en prod, 10/11 avec les réécrites ; preuve `src/modules/bestaetigung/components/UnbestaetigtBoard.jsx:386 (réécrite)` |
| hotfix-prod-bestaetigung | Wochenplan : le nom confirme redevient vert dans la carte de la mosaique | styles.js | DÉJÀ | ee6b41ebe3 : 3/3 lignes de code identiques en prod, 3/3 avec les réécrites ; preuve `src/styles.js:19037` |

### josan-band-chic @b28a616c8c (2026-10-07) · base prod 591556c171 · 1 commit(s) hors prod
En clair : Référence non posée : la bande Josan redessinée (Wochenplan).

| branche | fonction | fichiers | VERDICT | preuve ou reprise |
|---|---|---|---|---|
| josan-band-chic | NON POSE, reference pour la fenetre Wochenplan (clause 420) : la bande Josan denkt mit redessinee en CSS seul, filet d or en tete, une ligne par phrase au bureau (texte a | styles.js | REPRIS | b28a616c8c : +60 lignes de code, 2 identiques et 38 réécrites en prod ; absentes p. ex. styles.js: DENKT MIT A CHaque mdul et profil doivent etre redesigner et rendu chi ‖ styles.js: Une seule bande sert tous les ecrans et tous les profils (la coque Dis ‖ styles.js: le Mitarbeiter, la Lage par JosanSatz) : la redessiner ICI les redessi ; jeton (App.jsx/styles.js/roles.js), lignes remplacées, écran à vérifier (nav) |

