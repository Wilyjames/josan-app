# SIM5-2026-10-21 · S2 — Grille de relecture adverse

Préparée avant tout chapitre mesuré, à partir de la lecture complète de `RUN/paket/02-SOLL-144-ETAPES.json` (144 étapes, 29 chapitres, 436 instances, 783 assertions). Pour chaque chapitre : les sous-actions que `action_exact` et `distinction_exact` contiennent réellement (décomposées phrase à phrase, texte source non reformulé), puis les pièges de lecture propres au chapitre. Sert à accélérer la relecture adverse de `RUN/ist/kapitel-NN.json` dès qu'une autre ligne le pousse — ne remplace jamais une relecture de la phrase source elle-même (`assertion_coverage_rule` du contrat).

## 0. Pièges génériques — valables sur les 144 étapes

Issus des règles communes du contrat (identiques sur les 144 étapes, vérifiées
programmatiquement) et des consignes de campagne :

- **`pass_rule`** (unique, répétée sur chaque étape) : *« toutes les assertions et
  variantes requises prouvées au niveau déclaré ; NON TESTÉ/BLOQUÉ n'est jamais PASS »*
  — un chapitre avec ne serait-ce qu'une instance `NOT_RUN`, `BLOCKED_ENV` ou
  `BLOCKED_CALENDAR` ne peut pas porter l'étape entière à PASS.
- **`evidence_level_rule`** (unique) : *« ENGINE/PGLITE/STATIC restent des preuves
  complémentaires et ne ferment pas seuls la fiche écran »* — seul `BROWSER_STAGING`
  ferme une étape de ce contrat. Une preuve en `BROWSER_LOCAL` (dev local) n'est pas
  non plus recevable ici : tout se joue sur le **staging en ligne**, jamais en local.
- **`restore_rule`** (unique) : *« restaurer le checkpoint de variante ou retirer
  seulement les objets identifiés du cas ; aucune purge globale, aucun effet de
  variante ajouté au ledger BASE »* — toute mesure de variante B/C qui laisse une
  trace dans le monde BASE (ex. un salarié resté affecté à un remplacement de test,
  un coût de variante non retiré) est un écart à signaler, même si l'assertion
  testée elle-même est correcte.
- **`assertion_coverage_rule`** (unique) : *« décomposer toutes les sous-actions du
  texte source conservé et sa distinction en preuves ; ce résumé ne remplace aucune
  phrase source »* — un PASS qui ne couvre que la phrase résumée du `title` sans
  traiter CHAQUE clause de `action_exact` **et** de `distinction_exact` est
  incomplet ; c'est le piège d'omission le plus fréquent et le plus difficile à
  voir sans ouvrir le contrat phrase à phrase.
- **`transverse_requirements`** (identiques sur les 144 étapes) : identité et
  portée inchangées ; pas d'effet doublé au rejeu (double-clic, double soumission) ;
  droits effectifs et pas un menu seul (voir un écran ≠ avoir le droit d'agir
  dessus) ; état persistant et erreurs visibles (relire **après rechargement**,
  jamais seulement juste après le clic) ; source inconnue distincte de zéro/vide
  (une valeur « non mesurée » ne doit jamais être confondue avec zéro).
- **Assertions `negative_guard`** (292 sur 783, contre 489 `positive_outcome`) :
  une preuve qui ne documente que l'issue positive et ignore les guards négatifs
  (« ceci ne doit PAS se produire », « cette personne ne doit PAS voir… ») est
  incomplète même si le geste positif est bien prouvé — compter les
  `negative_guard` de l'étape (donnés ci-dessous) et exiger une preuve pour chacun.
- **Instances `DENY`** (6 sur 436, concentrées en S079 et S089) : un refus doit être
  **prouvé** (message, bouton absent, redirection) — jamais déduit du silence ; et
  **n'ajoute jamais un rôle ou une affectation pour faire passer la contre-épreuve**
  (CONSIGNES §5, citée nommément pour S079-M02/M04 et S089).
- **Ancres, pas mots** : les cinq salariés jouent en allemand, français, turc,
  polonais et roumain — une preuve qui identifie un élément par son libellé plutôt
  que par un id/`data-*` est fragile et doit être mise en doute en priorité sur les
  écrans salariés.
- **« Wird geladen » n'est pas un écran vide, un 200 ne prouve pas une page, un clic
  hors cible ne produit aucun effet** — relire systématiquement l'effet, jamais le
  seul geste.
- **Jamais l'Administrator à la place d'un autre métier** — vérifier le compte
  réellement utilisé dans chaque capture, pas seulement le résultat affiché.

## 1. Pièges transversaux récurrents — au-delà d'un seul chapitre

Motifs qui reviennent sous des formes voisines dans plusieurs chapitres ; à
garder en tête pour toute relecture, pas seulement celle du chapitre où ils sont
listés une première fois :

1. **Décision/assignation ≠ exécution en aval.** Affecter, approuver, décider,
   confirmer un échange ne déclenche jamais automatiquement l'action concrète en
   aval (livraison, logement, remplacement, application au plan, libération de
   mission…). Vu dans S028, S040, S047, S048, S059, S062, S066, S092, S123, S133.
2. **Deux objets voisins au nom proche ne sont pas interchangeables.** « Lohn
   (automatisch) » nomme le moteur de calcul, pas une saisie automatique (S008) ;
   Nachweis salarié ≠ Dokumenttyp Verwaltung (S012) ; « Korrektur » ≠ édition des
   champs Ist (S081) ; Nachtrag de paie ≠ Nachtrag commercial de projet (S082,
   S096) ; **« clôture » est un mot surchargé** — semaine documentaire LN (S093),
   Monatsabschluss (S137), Dossier QM fermé (S110), Freigabe de ligne de paie
   (S130) sont QUATRE verrous distincts à ne jamais confondre dans une preuve.
3. **Preuve documentaire ≠ fait vérifié.** geprüft, signature, acceptation,
   réception sont toujours des étapes séquentielles et jamais déductibles l'une de
   l'autre (S013, S014, S054, S085, S086, S088, S090, S091, S100, S101, S104,
   S105, S107).
4. **Pas de double-comptage de coût.** La même facture/dépense ne doit jamais
   avoir plus d'une origine comptable à travers Kosten (Verwaltung), Kfz-Kosten,
   Eigene Kosten, Material (S057, S072, S122) — vérifier systématiquement
   l'origine unique quand plusieurs modules de coûts sont en jeu.
5. **Jamais d'horloge falsifiée**, même pour « prouver » un rappel, un délai
   dépassé ou un changement d'année (S036, S037, S045, S051, S079, S116, S137).
6. **Export/PDF/notification envoyée ≠ effet bancaire ou externe réalisé.** Un
   fichier produit ou un statut « envoyé » ne prouve jamais un virement, un
   encaissement, une acceptation DATEV ou une lecture WhatsApp (S049, S060, S074,
   S095, S096, S117, S125, S129, S130, S131).
7. **Pas de profil autonome inexistant.** Sakra, client, Kontrolleur n'ont pas de
   connexion dédiée dans le sélecteur (S001, S087) — toute preuve prétendant le
   contraire est suspecte en elle-même.

## 2. Doctrine du 21.10 (ajoutée à `CONSIGNES-SIM5.md` pendant la préparation de cette grille) — le blanc est un résultat

Wilfrid, 21.10.2026 : *« la campagne doit être axée directement sur la preuve à
l'écran avant la correction, ensuite directe du Abweichung et du blanc en même
temps »*. Deux conséquences directes pour la relecture adverse de S2 :

- **Une case vide n'est pas une absence de constat, c'est un constat.** Une
  instance `NOT_RUN`, un `BLOCKED_ENV`, une assertion rendue `null`, une
  sous-action du texte source sans preuve, une fonction attendue par le contrat
  et introuvable à l'écran : c'est **du blanc**, à signaler au même titre qu'un
  écart, jamais à laisser filer comme un simple « pas encore testé ». Un blanc
  non nommé se relit plus tard comme un vert — exactement ce que la relecture
  adverse doit empêcher.
- Quand une ligne pousse ses blancs dans `RUN/BLANCS.jsonl`
  (`{"id":"…","ligne":"…","cause":"…","ferme_quand":"…"}`), la relecture de S2
  vérifie que chaque case vide réellement présente dans le contrat (assertion
  `null`, instance `NOT_RUN`/`BLOCKED_*`, sous-action sans preuve identifiée
  ci-dessus par chapitre) y figure bien, avec une cause exacte et un critère de
  fermeture — pas une ligne générique.
- Les candidats statiques (`STATIC-CANDIDATES-<ligne>.md`) ne comptent dans aucun
  total et ne fondent aucune correction tant qu'un écran du staging ne les a pas
  montrés : si une « omission » que relève S2 ne repose que sur une lecture de
  code transmise par une ligne de correction, elle reste une suspicion à
  signaler comme telle, pas un écart au sens de `RUN/ist/omissions-kapitel-NN.json`.
- Ordre rappelé : écran → écart prouvé → **contre-épreuve (S2)** → test rouge →
  correctif → vert → écran à nouveau. La contre-épreuve de S2 est donc la porte
  entre « écart déclaré » et « correction engagée » : rien ne doit la contourner.


---

## 3. Pièges appris sur les premiers vrais fichiers de mesure (21.10, 12 h)

Les sections 0 à 2 ont été écrites en lisant le contrat. Celle-ci est écrite en
relisant S3, S4 et S5 pour de bon — elle ne vaut que parce que chaque ligne
ci-dessous a réellement été trouvée dans un fichier poussé, et chacune est
renvoyée à son constat.

**a) Le blanc fondu dans un total de verts.** Un fichier peut nommer
honnêtement un blanc dans l'enregistrement concerné *et* le compter quand même
dans son en-tête. Lire l'arithmétique de l'en-tête contre les niveaux de preuve
ligne à ligne, jamais le résumé : « 56/56 concordants » peut valoir 55 mesures
et une lecture à l'oeil. *(OMI-S4-01 : `PSA-STOCK-DELIVERED`, niveau STATIC,
`moteur` = la formule lue dans la source, compté dans `oracles_mesures: 56`.)*

**b) L'attendu recopié dans l'observé se cache sous un champ bien nommé.** Un
champ qui s'appelle `moteur`, `ist` ou `observe` n'est pas une mesure parce
qu'il s'appelle ainsi. Chercher le niveau de preuve de CETTE ligne, et le
chemin : « fonction non exécutée » dans un champ `chemin` vaut aveu. *(même
constat.)*

**c) Le `build_servi` absent.** Un fichier de mesure sans build ni commit de
base ne peut pas être rejoué ni daté contre une bascule. Vérifier
`git merge-base --is-ancestor <commit du build servi> <branche de la ligne>` :
une mesure prise sur un `src` antérieur au build que l'écran sert mesure un
autre programme. Et le dire *après* avoir rejoué soi-même, pas avant : le
risque peut très bien ne pas s'être matérialisé. *(OMI-S4-02 : S4 mesurait sur
`e05ff9a90`, l'écran servait `263e32aa0` ; rejoué sur l'arbre recalé,
0 divergence sur les 56.)*

**d) La cause exacte vieillit en quelques minutes.** Une cause vraie à 11 h 24
est fausse à 11 h 33. Dater les commits (`git log --format=%cd`) avant de juger
une cause fausse : ce qui compte est l'état du monde au moment où la ligne a
écrit, pas au moment où je lis. Et quand une ligne corrige sa cause dans son
état mais pas dans ses instances, c'est l'instance que le correcteur lira.
*(OMI-S3-01 : 24 instances disent `WELT-SIM5.json` absent, poussé 9 minutes
plus tôt ; corrigé dans `etat/S3.json`, pas dans les instances.)*

**e) La dimension du contrat qu'on laisse tomber en découpant.** Un découpage
légitime (par profil, par module, par domaine) peut faire disparaître une
dimension que le contrat nomme. Relire les champs du cas dans le contrat, pas
seulement son `expected` : `employee_population` est aussi du contrat. Une
instance qui ne dit pas sur quel salarié elle a été jouée fera un PASS qui ne
prouve rien sur les quatre autres. *(OMI-S3-02 : `employee_population`
[M01..M05] absent des 9 instances X01/X02/X03.)*

**f) Le `NOT_RUN` sans cause, et le `NOT_RUN` qui devrait être
`BLOCKED_CALENDAR`.** Compter les statuts par fichier et ouvrir chaque blanc :
une partie des `NOT_RUN` porte sa cause et une autre non, dans le même fichier.
Et quand la description de l'instance réclame elle-même `BLOCKED_CALENDAR`, le
statut doit le dire : un blanc de calendrier se rouvre à une date, un blanc
d'environnement à un geste — les confondre fait perdre la date de réouverture.
*(OMI-S5-01 et OMI-S5-02 : 3 `NOT_RUN` sur 6 sans aucune cause ;
`X18-CLOTURE-MOIS` en `NOT_RUN` quand sa propre description cite
`BLOCKED_CALENDAR` et le 30.11.)*

**g) Le cas joué sur les bons écrans mais les mauvais acteurs.** Vérifier que
les acteurs de l'instance sont ceux que le contrat nomme. Un transversal de
changement de compte joué entre deux comptes de rôle ne ferme pas un transversal
que le contrat écrit `M01->M02`. Et quand les comptes exigés appartiennent à une
autre ligne, la seconde cause (propriété des comptes) doit être nommée à côté de
la première, avec la ligne correspondante dans `RUN/DEMANDES-MA.jsonl`.
*(OMI-S5-03 : `X14-U-TO-F` / `X14-F-TO-U` entre `p-rolle-unterkunft` et
`p-rolle-fahrgemeinschaft`, aucun `DEMANDES-MA.jsonl` sur la branche ; à
comparer avec S4, qui a écrit ses trois demandes.)*

**h) La note d'hygiène enregistrée comme une instance.** Un rappel de consigne
qui reçoit un identifiant et un `status` gonfle le décompte du transversal et
laisse croire à un cas de plus à jouer. Les 20 transversaux du contrat sont
nommés : tout identifiant qui n'est pas l'un d'eux est à sortir des instances.
*(OMI-S5-04 : `X14-REFRESH-TOKEN-NOTE`.)*

**i) Une cause d'environnement n'a presque jamais UNE cause.** Quatre lignes ont
déclaré, chacune de bonne foi, que le mot de passe de campagne était
introuvable. J'ai d'abord conclu — trop vite — que c'était un simple effet
d'âge de session et qu'il suffisait de relancer. Ma propre jumelle m'a réfutée
huit minutes plus tard : elle avait obtenu la variable EN COURS de session (la
règle « seule une session nouvelle la reprend » est donc fausse) et avait quand
même échoué 0/3. Trois enseignements pour toute relecture d'un `BLOCKED_ENV` :
d'abord **rejouer soi-même** au lieu de recopier la cause d'une autre ligne ;
ensuite **lire la signature d'échec compte par compte** plutôt que le total —
« état écrit mais maison absente » (collision de jeton) et « le formulaire
TIENT » (quota, la seule des quatre causes de CONSIGNES §4 qui ne laisse pas de
bandeau) ne sont pas le même échec et n'ont pas la même cause ; enfin **ne pas
généraliser d'un seul essai réussi** — mon 3/3 ne prouvait que mon cas.
*(`RUN/ist/contre-blocage-mot-de-passe.json`, verdict révisé.)*

**i bis) L'ordre d'itération d'un script de harnais est une donnée de
relecture.** `fumee.mjs` sans `--konten` parcourt les quinze comptes dans
l'ordre de `ALLE_ROLLEN` — relevé en exécutant le module : master, chefin,
**lohn**, einsatzleiter, verwaltung, **kraftstoff**, fuhrpark, **unterkunft**,
fahrgemeinschaft, projektmanager, teamleiter, material, statistiker, lnb, qm.
Savoir qu'une ligne s'est arrêtée « après dix comptes » dit donc exactement
lesquels ont pu perdre leur jeton, et explique pourquoi `lohn` (3) échoue
autrement que `lnb` (14) et `qm` (15). Quand une mise en garde de collision ne
nomme que deux comptes, vérifier le préfixe : elle en oublie peut-être quatre.
Et noter que l'en-tête d'usage du script dit encore « les 15 p-rolle-* », ce que
la décision de coordination du 21.10 12 h 30 interdit désormais.

**k) Ouvrir l'image, pas lire sa légende — et d'abord y chercher une
personne.** La première mesure réelle de la campagne a livré 60 captures avec
l'affirmation « aucune personne autre que les cinq salariés du jeu n'apparaît ».
Quatre images ouvertes ont suffi à la contredire : un tableau d'occupation
nominatif, trois personnes réelles, leurs lits, leurs dates, l'adresse et
l'hébergeur. Tant que le monde du jeu n'est pas bâti, **tout écran peuplé l'est
par des fiches réelles** : une capture de viewport en publie forcément. Vérifier
`CONSIGNES §7` sur chaque preuve d'écran, et le faire en regardant, jamais en
lisant le résumé de celui qui l'a prise. *(OMI-S5-05.)*

**l) Une cause qu'on vous annonce « non isolée » se laisse non isolée.** J'ai
inféré une collision de jeton à partir d'un ordre d'itération pendant qu'une
autre ligne établissait la vraie cause par le code (un `page.goto` manquant).
Mon histoire était plausible, cohérente avec les positions des comptes, et
fausse. Quand deux causes expliquent un même fait et qu'une seule est prouvée,
retirer l'autre — en la nommant — vaut mieux que de les laisser cohabiter.
*(Verdict du blocage, révision 2.)*

**m) Vérifier que la ligne relue a fusionné `kampagne`.**
`git merge-base --is-ancestor <commit> <branche>` en trois appels dit tout : le
build servi, et les correctifs de harnais déjà disponibles. Une ligne qui n'a
pas fusionné re-diagnostique à la main des défauts déjà corrigés, et mesure un
programme que l'écran ne sert plus. *(OMI-S4-02, OMI-S5-07.)*

**j) Ce qui tient se dit aussi.** Une relecture adverse qui ne rend que des
manques est une relecture qu'on cesse de lire. S3 a repris le texte du contrat
mot pour mot sur ses 24 instances ; S4 a avoué un faux écart de son propre banc
et a écrit ses demandes au lieu d'ouvrir le compte d'une autre ; S5 a refusé de
jouer S143 parce que l'Administrator ne lui appartient pas. Ces trois gestes
valent d'être nommés : ce sont eux qui rendent les manques crédibles.

## Chapitre 1 — Nous répartissons les métiers et ouvrons les accès

Étapes : S001, S002, S003, S004, S005


### S001 — Chacun prend un métier
*Entrée :* Tous les participants

**Sous-actions réelles (`action_exact` décomposé) :**
- Répartissez Administrator, Geschäftsführung, Teamleiter, Einsatzleitung, Verwaltung, Lohnbuchhaltung, Projektmanager, Statistiker, LN-Management, Qualitätsmanagement, Kraftstoff, Fuhrpark, Materialwirtschaft, Unterkunft et Fahrgemeinschaft.
- Prévoyez aussi des connexions Mitarbeiter pour les salariés, dont une personne exerçant une fonction Sakra sur une mission.
- Un collègue peut jouer plusieurs métiers successivement.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- La Sakra est une fonction terrain du salarié.
- Le client et le Kontrolleur sont des intervenants du scénario ; le sélecteur ne comporte pas de profils autonomes portant ces noms.

*instances : COMMUN — assertions : 3 (dont 1 negative_guard)*

### S002 — Nous préparons les comptes puis nous les essayons
*Entrée :* Administrator ou Geschäftsführung → Mein Konto → Team & Rollen

**Sous-actions réelles (`action_exact` décomposé) :**
- Invitez les collègues du bureau ou attribuez leurs profils aux comptes déjà préparés.
- Pour les salariés, utilisez le parcours d’invitation depuis leur fiche et vérifiez le rattachement au bon Mitarbeiter.
- Chaque personne se connecte ensuite avec son compte et choisit son profil.
- Depuis Mein Konto, elle peut reprendre le choix de profil quand son accès en possède plusieurs.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Une fiche de salarié et un compte connecté sont deux éléments distincts.
- Le salarié doit retrouver sa propre fiche.
- Un compte sans fiche ou sans profil utilisable doit être traité avant la suite.

*instances : M01, M02, M03, M04, M05 — assertions : 4 (dont 2 negative_guard)*

### S003 — Nous vérifions les droits réellement réglés
*Entrée :* Administrator, Geschäftsführung ou Teamleiter → Stammdaten → Schreibrechte

**Sous-actions réelles (`action_exact` décomposé) :**
- Relisez les domaines utiles avec les responsables.
- Les droits indiqués dans ce document sont ceux du réglage standard ; vos surcharges peuvent les modifier.
- Comparez le menu visible et la possibilité d’enregistrer avec le vrai compte de chaque métier.
- Dans le réglage standard, Teamleiter et Einsatzleitung peuvent écrire dans le planning ; Kraftstoff consulte la flotte sans disposer du métier Fuhrpark.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Voir un écran ne donne pas tous les droits de cet écran.
- Un bouton refusé doit être compris avec son motif.
- Utiliser Administrator à la place du collègue ne valide pas son profil.

*instances : COMMUN — assertions : 4 (dont 2 negative_guard)*

### S004 — Le salarié prépare son espace
*Entrée :* Mitarbeiter → premier démarrage puis Profil

**Sous-actions réelles (`action_exact` décomposé) :**
- Terminez les informations demandées au démarrage.
- Dans Profil, vérifiez la photo, le téléphone et Startpunkt / Adresse ; le téléphone et l’adresse se sauvegardent à la sortie du champ.
- Choisissez la langue et les paramètres d’affichage disponibles.
- Ouvrez ensuite Heute, Plan, Stunden, Chat, Material, Anträge et Profil pour reconnaître les espaces.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- La vue Mitarbeiter ouverte depuis le bureau sert à consulter.
- Les dépôts, confirmations et demandes du jeu se font dans la connexion réelle du salarié.

*instances : M01, M02, M03, M04, M05 — assertions : 4 (dont 2 negative_guard)*

### S005 — Nous reprenons un accès et un mot de passe
*Entrée :* Administrator ou Geschäftsführung → Mein Konto → Team & Rollen

**Sous-actions réelles (`action_exact` décomposé) :**
- Sur un compte réservé au jeu, ajoutez puis retirez un profil et faites reconnecter le collègue.
- Essayez la désactivation puis la réactivation de cet accès.
- Utilisez le parcours de réinitialisation du mot de passe ; le collègue ouvre ensuite sa propre session pour sa modification.
- Relisez les profils encore proposés après reconnexion.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Ces changements concernent les comptes d’exercice.
- Le retrait d’un profil et la désactivation d’un accès ne sont pas la suppression de la fiche salarié ou de ses anciens actes.

*instances : M01, M02, M03, M04, M05 — assertions : 4 (dont 2 negative_guard)*

### Pièges de relecture — Chapitre 1

- **Sakra, client, Kontrolleur n'ont pas de profil autonome dans le sélecteur** (S001, repris S087) : toute preuve montrant une connexion « en tant que client » ou « en tant que Kontrolleur » est suspecte en soi.
- S002 : vérifier les deux sens de la distinction fiche/compte — un compte sans fiche ET une fiche sans compte connecté, pas un seul des deux.
- S003 : les droits doivent être relus avec le **vrai compte du métier**, jamais Administrator à sa place — piège le plus cité de toute la campagne (CONSIGNES §5).
- S005 : retirer un profil / désactiver un accès ne doit *rien* changer à la fiche salarié ni aux actes passés — exiger une preuve que ces éléments sont encore intacts après coup, pas une simple affirmation.

---

## Chapitre 2 — Nous préparons les personnes et les règles

Étapes : S006, S007, S008, S009


### S006 — La Verwaltung prépare les fiches
*Entrée :* Verwaltung → Stammdaten → Mitarbeiter

**Sous-actions réelles (`action_exact` décomposé) :**
- Créez ou complétez les personnes de l’exercice : identité, contrat, statut, coordonnées et fonction.
- Prévoyez un remplaçant pour B et une personne de bureau pour le parcours Büro.
- Enregistrez puis retrouvez la même personne depuis le planning et les écrans de paie autorisés.
- Pour une correction de nom, utilisez le parcours prévu plutôt que de créer une seconde personne.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- La fonction exercée, la fonction facturée au client et la rémunération ne sont pas un même réglage.
- Une modification de l’une ne doit pas être supposée modifier les autres.

*instances : M01, M02, M03, M04, M05 — assertions : 4 (dont 2 negative_guard)*

### S007 — Nous préparons fonctions et combinaisons
*Entrée :* Profil habilité → Stammdaten → Funktionen, Doppelfunktionen et Kombinationen

**Sous-actions réelles (`action_exact` décomposé) :**
- Relisez les fonctions du catalogue.
- Pour C, choisissez une double fonction ou une combinaison réellement disponible dans le menu du plan.
- Lorsqu’une fonction complémentaire est nécessaire, le parcours de configuration exige son code.
- Dans le dossier documentaire du salarié, relisez aussi les fonctions attribuées à la personne.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Le code permet de suivre le même métier dans le plan, les justificatifs et le Nachweis.
- Ne créez pas une simple étiquette libre en imaginant qu’elle possède déjà toutes les correspondances.

*instances : COMMUN — assertions : 4 (dont 2 negative_guard)*

### S008 — La Lohnbuchhaltung règle les conditions
*Entrée :* Lohnbuchhaltung → Stundenlöhne puis Lohn (automatisch) → Konditionen

**Sous-actions réelles (`action_exact` décomposé) :**
- Relisez les taux par salarié et fonction, les conditions datées, les compléments, les majorations et les pauses.
- Regardez les règles de paiement des absences par type de contrat, le volume contractuel et la VMA.
- Si le jeu prévoit une modification, choisissez sa date d’effet et enregistrez par le parcours de la section concernée.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Le nom Lohn (automatisch) désigne le calcul.
- Il ne signifie pas que les heures réalisées, les heures finalement décomptées ou les validations sont saisies automatiquement.

*instances : M01, M02, M03, M04, M05 — assertions : 5 (dont 2 negative_guard)*

### S009 — Nous préparons le client du chantier
*Entrée :* Profil habilité → Stammdaten → Kunden

**Sous-actions réelles (`action_exact` décomposé) :**
- Ouvrez le client utilisé par A, B ou C.
- Vérifiez le type de LNW, la périodicité et les correspondances de fonctions proposés par sa fiche.
- Le LN-Management ouvre ensuite LNW-Vorbereitung et vérifie que la sélection retrouve ce client et son modèle.
- Les modèles disponibles dépendent de ce catalogue.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Un modèle absent ou une correspondance manquante se complète dans ce parcours.
- Un nom de client saisi dans le plan ne suffit pas à définir tout son fonctionnement documentaire.

*instances : COMMUN — assertions : 4 (dont 2 negative_guard)*

### Pièges de relecture — Chapitre 2

- S006 : fonction exercée / fonction facturée au client / rémunération sont **trois réglages distincts** — un PASS qui montre la modification d'un seul mais prétend couvrir les trois est incomplet.
- S007 : le code de fonction doit se retrouver identique dans le plan, les justificatifs **et** le Nachweis — une étiquette libre sans ces trois correspondances ne suffit pas ; exiger les trois captures.
- S008 : « Lohn (automatisch) » est le nom du **moteur de calcul**, pas une saisie automatique des heures réalisées — un PASS qui laisse entendre que les heures se remplissent seules est à requalifier.
- S009 : un nom de client tapé dans le plan ne définit pas tout son fonctionnement documentaire — vérifier que LNW-Vorbereitung retrouve bien le modèle de LA fiche client, pas un nom qui ressemble.

---

## Chapitre 3 — Nous réclamons puis contrôlons réellement un document

Étapes : S010, S011, S012, S013, S014, S015, S016


### S010 — Nous préparons le type et son exigence
*Entrée :* Verwaltung → Dokumente & Scheine → Dokumenttypen Register

**Sous-actions réelles (`action_exact` décomposé) :**
- Ouvrez un type et examinez son nom, sa catégorie, Pflicht et les fonctions qu’il conditionne.
- Relisez les paliers d’avertissement.
- Dans Stammdaten, le profil autorisé retrouve la règle de blocage documentaire et l’horizon de prévision.
- Pour un type nouveau réservé au jeu, essayez l’enregistrement puis la correction.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Une obligation pour toutes les fonctions et une condition pour une fonction précise ne sont pas le même réglage.
- Un type encore utilisé ne se retire pas comme un type sans document.

*instances : COMMUN — assertions : 4 (dont 2 negative_guard)*

### S011 — La Verwaltung choisit la personne et la pièce
*Entrée :* Verwaltung → Dokumente & Scheine → dossier du Mitarbeiter

**Sous-actions réelles (`action_exact` décomposé) :**
- Sélectionnez le salarié.
- Relisez les types de document attendus, les pièces présentes et leurs échéances.
- Sur le manque ou la pièce concernée, utilisez Dokument anfordern.
- La boîte demande confirmation et permet Grund / Hinweis (optional).
- Saisissez le nom précis du document dans l’explication lorsque cela aide le destinataire, puis utilisez Anforderung senden.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Le geste émet une notification importante vers le salarié et une trace.
- Il ne crée pas une demande avec un formulaire de réponse, un fichier attendu et un bouton final de clôture.

*instances : M01, M02, M03, M04, M05 — assertions : 4 (dont 2 negative_guard)*

### S012 — Le salarié reçoit la notification et dépose son Nachweis
*Entrée :* Mitarbeiter → cloche puis Profil → Meine Nachweise (Sehtest, Tauglichkeit …)

**Sous-actions réelles (`action_exact` décomposé) :**
- Lisez le texte reçu.
- Dans le bloc Meine Nachweise, renseignez Bezeichnung, l’Ablaufdatum si nécessaire, puis choisissez Datei (optional) et Speichern.
- Ouvrez ensuite ansehen sur le fichier enregistré.
- Le salarié peut aussi retirer une ligne de ses propres Nachweise depuis ce bloc.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Ce dépôt crée une ligne de Nachweis du salarié.
- Il ne renseigne pas automatiquement un Dokumenttyp du dossier Verwaltung.
- Le parcours ne rattache pas ce dépôt à une demande documentaire à clôturer.

*instances : M01, M02, M03, M04, M05 — assertions : 4 (dont 2 negative_guard)*

### S013 — Le bureau reprend le justificatif dans le dossier typé
*Entrée :* Verwaltung → Stammdaten → Nachweise & Zertifikate puis Dokumente & Scheine

**Sous-actions réelles (`action_exact` décomposé) :**
- Retrouvez d’abord le Nachweis de la personne et ouvrez sa pièce.
- Dans Dokumente & Scheine, ouvrez ensuite le salarié et Dokument hinzufügen, ou modifiez la pièce existante.
- Choisissez le Dokumenttyp, les dates et le fichier à ranger dans cette fiche.
- Le transfert vers ce document typé est une intervention du bureau : utilisez le fichier reçu ou téléchargé et contrôlez son identité avant Speichern.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Ne considérez pas le dossier typé comme complété par le seul dépôt du salarié.
- Les deux lignes peuvent coexister ; leur présence ne constitue pas à elle seule une validation du justificatif.

*instances : M01, M02, M03, M04, M05 — assertions : 4 (dont 2 negative_guard)*

### S014 — La Verwaltung rend un jugement sur la pièce
*Entrée :* Verwaltung → Dokumente & Scheine → document de la personne

**Sous-actions réelles (`action_exact` décomposé) :**
- Ouvrez le fichier et lisez-le.
- Utilisez geprüft quand la pièce est acceptable.
- Pour unklar ou ungültig, indiquez le motif demandé.
- Relisez ensuite l’état de contrôle, la personne qui a vérifié et la date.
- Sur B, jouez une pièce douteuse puis une pièce correcte et reprenez le contrôle sur celle réellement conservée.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Le code prévoit un avis au salarié pour unklar ou ungültig.
- Il ne prévoit pas le même avis de réussite pour geprüft.
- Si un retour positif est nécessaire dans le jeu, le bureau l’écrit au salarié dans la messagerie.

*instances : M01, M02, M03, M04, M05 — assertions : 4 (dont 2 negative_guard)*

### S015 — L’Einsatzleitung relit la situation avant l’affectation
*Entrée :* Einsatzleitung → Wochenplan → choix de la personne et de sa fonction

**Sous-actions réelles (`action_exact` décomposé) :**
- Reprenez l’affectation prévue avec le même salarié.
- Lisez les motifs de blocage ou d’alerte : document obligatoire, fonction conditionnée, contrôle manquant ou échéance.
- Corrigez le document dans le service responsable, puis relisez la situation du plan.
- Le dossier doit être examiné pour la fonction et la date de la mission.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Le passage à geprüft ne corrige ni une échéance dépassée ni une autre pièce manquante.
- La notification initiale n’est pas une preuve de couverture documentaire.

*instances : M01, M02, M03, M04, M05 — assertions : 4 (dont 2 negative_guard)*

### S016 — Nous essayons l’autre porte du Datencenter
*Entrée :* Verwaltung → Datencenter → document de salarié → Prüfen

**Sous-actions réelles (`action_exact` décomposé) :**
- Choisissez une pièce dont l’origine correspond à un salarié des Stammdaten.
- Dans Dokument prüfen, Dokument anfordern ouvre la confirmation ; ce bouton n’existe pas pour un document sans porteur reconnu.
- Dans la même boîte, Bearbeitungsstand et Notiz zur Prüfung permettent de suivre le traitement de la pièce.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Le statut neu, bearbeitet ou archiviert du Datencenter concerne le traitement du fichier.
- Il ne remplace pas geprüft, unklar ou ungültig dans le dossier personnel.
- La validité n’est pas modifiée dans cette boîte.

*instances : M01, M02, M03, M04, M05 — assertions : 4 (dont 2 negative_guard)*

### Pièges de relecture — Chapitre 3

- S010 : obligation pour toutes les fonctions ≠ condition pour une fonction précise — vérifier lequel des deux réglages a été testé.
- S011 : « Dokument anfordern » crée une notification + une trace, **pas** un formulaire de réponse avec bouton de clôture — si la preuve montre un tel bouton inventé, c'est un signalement faux.
- S012 : le dépôt du salarié dans « Meine Nachweise » **ne remplit pas** le Dokumenttyp du dossier Verwaltung et **n'est pas rattaché** à une demande à clôturer — ce sont deux objets distincts, vérifier qu'aucun PASS ne les confond.
- S013 : les deux lignes (Nachweis personnel + document typé Verwaltung) peuvent coexister ; leur seule présence ne vaut pas validation du justificatif.
- S014 : **asymétrie volontaire** — un avis est prévu pour unklar/ungültig mais PAS pour geprüft ; un PASS qui montre une notification de succès automatique pour geprüft est à vérifier de près (contradiction avec le contrat).
- S015 : passer à geprüft ne corrige ni une échéance dépassée ni une autre pièce manquante — la situation du plan doit rester bloquée sur CE motif résiduel.
- S016 : le bouton « Dokument anfordern » du Datencenter **ne doit pas exister** pour un document sans porteur reconnu (negative_guard à vérifier activement, pas par défaut) ; le statut neu/bearbeitet/archiviert ne doit jamais écraser geprüft/unklar/ungültig du dossier personnel.

---

## Chapitre 4 — Nous organisons les formations et les vêtements

Étapes : S017, S018, S019, S020, S021, S022


### S017 — La Verwaltung inscrit la formation
*Entrée :* Verwaltung → Schulungen → ＋ Schulung

**Sous-actions réelles (`action_exact` décomposé) :**
- Renseignez Thema, le Mitarbeiter, Von, Bis et Stunden/Tag.
- Laisser le salarié vide signifie alle / Gruppenschulung : faites ce choix volontairement.
- Complétez le coût, la Baustelle si elle supporte la dépense, Bezahlt et Notiz.
- Enregistrez, corrigez ensuite une donnée et relisez la ligne.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Cet écran enregistre une période de formation qui intervient dans la disponibilité et le Nachweis.
- Il ne propose pas un cycle invitation, acceptation du salarié et présence certifiée à la formation.

*instances : M01, M02, M03, M04, M05 — assertions : 5 (dont 2 negative_guard)*

### S018 — Le salarié consulte ce qui est inscrit
*Entrée :* Mitarbeiter → Profil → Meine Unterweisungen & Schulungen

**Sous-actions réelles (`action_exact` décomposé) :**
- Retrouvez la formation ou l’instruction portée par le registre.
- Comparez le sujet, les dates et la mention de groupe.
- Cette partie est en lecture.
- Si un certificat est remis après la formation, la Verwaltung le range séparément dans le dossier documentaire approprié et le contrôle.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Une ligne de formation ne devient pas automatiquement un Prüfungsschein valide.
- Le résultat de formation, le certificat et la disponibilité sont des faits différents.

*instances : M01, M02, M03, M04, M05 — assertions : 4 (dont 2 negative_guard)*

### S019 — Une pièce médicale est traitée par le bon service
*Entrée :* Verwaltung → Medizin. Unterlagen

**Sous-actions réelles (`action_exact` décomposé) :**
- Choisissez un type médical et la personne, ajoutez les dates et le fichier.
- Ouvrez la pièce avec Öffnen (protokolliert).
- Depuis un autre profil, vérifiez ce qui reste visible : le métier doit travailler avec son information autorisée, sans supposer qu’un écran Datencenter commun ouvre le contenu médical à tous.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- L’ouverture protégée est un geste distinct du contrôle documentaire.
- La confidentialité doit être essayée avec un compte différent, pas seulement avec le menu de l’administrateur.

*instances : M01, M02, M03, M04, M05 — assertions : 4 (dont 2 negative_guard)*

### S020 — Nous commandons puis recevons les vêtements
*Entrée :* Verwaltung → PSA & Kleidung → articles puis Bestellungen

**Sous-actions réelles (`action_exact` décomposé) :**
- Préparez l’article, son unité, son Bestand et son seuil minimum.
- Créez une Bestellung avec article ou désignation libre, quantité, fournisseur, montant et date.
- Passez ensuite la commande en geliefert.
- Relisez le stock et le coût créé.
- Jouez Lieferung zurücknehmen avec motif, puis reprenez la réception correcte.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- La livraison alimente le stock et sa dépense.
- Elle ne prouve pas une remise nominative signée au salarié.
- Pour le jeu, un besoin personnel passe par Sonstiger Antrag ; la réception de matériel suivi passe par Material.

*instances : COMMUN — assertions : 4 (dont 2 negative_guard)*

### S021 — Le salarié vérifie sa PSA pour la mission
*Entrée :* Mitarbeiter → Plan → mission → PSA & Kleidung puis Sicherheit

**Sous-actions réelles (`action_exact` décomposé) :**
- Ouvrez la liste requise pour la fonction de la mission.
- Lisez aussi les consignes Sicherheit.
- Le salarié coche PSA vollständig — hiermit bestätigt lorsque son équipement est complet, puis reprend cette confirmation si le cas du jeu change.
- Les listes de référence se règlent par le profil autorisé dans Stammdaten → PSA & Sicherheit je Funktion.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Cette confirmation personnelle de préparation ne constitue ni une Bestellung, ni une sortie de stock, ni une remise nominative signée par le magasin.

*instances : M01, M02, M03, M04, M05 — assertions : 4 (dont 2 negative_guard)*

### S022 — Nous reprenons un document ou une formation retirée
*Entrée :* Verwaltung → liste concernée puis Papierkorb

**Sous-actions réelles (`action_exact` décomposé) :**
- Sur une pièce ou une formation d’exercice, utilisez le retrait avec motif et relisez ce qui change dans la liste active.
- Ouvrez ensuite Papierkorb et utilisez Wiederherstellen avec le profil et le motif autorisés.
- Pour un document, relisez les dates et le jugement de contrôle après retour.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Restaurer une pièce ne renouvelle pas sa validité.
- La suppression définitive n’est pas une étape nécessaire du parcours normal de l’entreprise.

*instances : M01, M02, M03, M04, M05 — assertions : 4 (dont 2 negative_guard)*

### Pièges de relecture — Chapitre 4

- S017 : laisser le champ Mitarbeiter vide = choix délibéré « alle/Gruppenschulung » — la preuve doit montrer que ce choix a été fait consciemment, pas par oubli ; aucun cycle invitation→acceptation→présence certifiée n'existe, un PASS qui en montre un invente une fonctionnalité.
- S018 : vue en lecture seule pour le salarié ; une ligne de formation ne devient pas automatiquement un Prüfungsschein valide.
- S019 : la confidentialité médicale doit être essayée **depuis un second compte réel distinct**, jamais seulement via le menu de l'administrateur — exiger la capture prise depuis l'autre profil lui-même.
- S020 : la livraison alimente le stock, ce n'est **pas** une remise nominative signée ; besoin personnel → Sonstiger Antrag, matériel suivi → Material — vérifier que ces deux parcours ne sont pas confondus.
- S021 : la confirmation PSA du salarié n'est ni une Bestellung, ni une sortie de stock, ni une remise signée par le magasin — trois negative_guard distincts à vérifier, pas un seul.
- S022 : restaurer (Wiederherstellen) une pièce **ne renouvelle pas sa validité** — la preuve doit montrer le jugement de contrôle resté inchangé après restauration.

---

## Chapitre 5 — Nous ouvrons les projets et examinons la commande

Étapes : S023, S024, S025, S026


### S023 — Le Projektmanager ouvre les projets
*Entrée :* Projektmanager → Projekte & Nachträge → création du projet

**Sous-actions réelles (`action_exact` décomposé) :**
- Renseignez les références de projet, le client et le titre utilisés pour l’exercice.
- Ouvrez la fiche, complétez Budget et Soll dans les sections disponibles.
- Rattachez les Baustellen reprises du planning lorsque celles-ci existent.
- Une référence ajoutée au projet ne crée pas les Schichten de l’équipe.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Le projet doit retrouver les références A, B et C choisies.
- Le déroulement du travail reste à préparer dans Wochenplan.

*instances : COMMUN — assertions : 4 (dont 2 negative_guard)*

### S024 — Il prépare les prix de vente
*Entrée :* Projektmanager → Projekte & Nachträge → Kundenkatalog

**Sous-actions réelles (`action_exact` décomposé) :**
- Sélectionnez le client et complétez les tarifs de prestations ou de fonctions concernés.
- Relisez la sélection avant de quitter la page.
- Les collègues du bureau distinguent ces tarifs des taux horaires de paie et des dépenses réellement engagées.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Un prix de vente ne produit ni facture expédiée au client ni salaire versé.
- Ce sont des données utilisées par les lectures commerciales.

*instances : COMMUN — assertions : 4 (dont 2 negative_guard)*

### S025 — Nous examinons C avant de le planifier
*Entrée :* Projektmanager → projet C → Machbarkeit prüfen

**Sous-actions réelles (`action_exact` décomposé) :**
- Renseignez la période, les fonctions et les besoins disponibles dans le formulaire, puis lancez l’examen.
- Lisez les lignes et les sources manquantes avant les options.
- Enregistrez une variante avec une option et un motif si elle mérite une décision.
- La Geschäftsführung peut reprendre une variante pour Unter Bedingungen annehmen ou Verwerfen.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- La simulation de faisabilité et sa variante ne réécrivent pas le Wochenplan.
- L’Einsatzleitung prépare ensuite les missions décidées.

*instances : COMMUN — assertions : 4 (dont 2 negative_guard)*

### S026 — Nous gardons une évolution pour la fin du chantier
*Entrée :* Projet C → Soll puis Nachtrag-Kandidaten

**Sous-actions réelles (`action_exact` décomposé) :**
- Gardez la commande de départ lisible.
- Après la prestation supplémentaire jouée plus loin, le Projektmanager revient sur Soll/Ist et les candidats.
- Si le moteur ne produit pas de candidat adapté, le parcours Nachtrag frei erfassen permet de constituer le cas avec ses propres faits.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Un candidat détecté ne vaut pas accord commercial.
- Sa décision et son éventuel effet sur les recettes doivent être relus séparément.

*instances : COMMUN — assertions : 4 (dont 2 negative_guard)*

### Pièges de relecture — Chapitre 5

- S023 : une référence de projet ajoutée **ne crée pas** les Schichten de l'équipe — le plan doit rester vide tant que Wochenplan n'a pas été utilisé séparément.
- S025 : la simulation de faisabilité et sa variante **ne réécrivent pas** le Wochenplan — vérifier que le plan réel reste inchangé jusqu'à ce que l'Einsatzleitung prépare explicitement les missions décidées.
- S026 : un candidat de Nachtrag détecté par le moteur n'est pas un accord commercial — sa décision et son effet sur les recettes doivent être relus séparément ; si le moteur ne produit rien, le parcours « Nachtrag frei erfassen » est un cas distinct à tester lui aussi, pas un repli silencieux.

---

## Chapitre 6 — Nous construisons A B et C dans le planning

Étapes : S027, S028, S029, S030, S031


### S027 — Nous créons les trois Baustellen
*Entrée :* Einsatzleitung → Wochenplan → semaine de l’exercice

**Sous-actions réelles (`action_exact` décomposé) :**
- Ajoutez A, B et C avec leurs journées actives.
- Pour chaque mission, renseignez les horaires, le nom, le client, les références de projet et l’A-Nummer.
- Complétez l’adresse du chantier, le Treffpunkt et les contacts dans les champs proposés.
- Ouvrez le détail d’une journée pour vérifier les informations qui parviendront au terrain.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- L’A-Nummer compte pour les regroupements et la checklist.
- Un titre ressemblant à un autre chantier ne suffit pas à garantir le même rattachement.

*instances : COMMUN — assertions : 5 (dont 2 negative_guard) — calendrier : T0 sert aux gestes du jour ; semaine financière 02–06.11.2026 si lancement le 21.10 ; incidents futurs distincts*

### S028 — Nous affectons les personnes et les moyens
*Entrée :* Wochenplan → Baustelle → personnes et détail de Schicht

**Sous-actions réelles (`action_exact` décomposé) :**
- Choisissez chaque salarié et sa fonction, dont la Sakra si nécessaire.
- Complétez les besoins matériels et mit Auto.
- Vérifiez les alertes de qualification, formation, absence, disponibilité et chevauchement.
- Sur B, repérez le salarié de réserve avant de lui confier une mission.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Une cellule du plan décrit un besoin ou une affectation.
- Elle ne confirme pas à elle seule une livraison de matériel, une réservation de logement ou une réponse du salarié.

*instances : M01, M02, M03, M04, M05 — assertions : 6 (dont 2 negative_guard)*

### S029 — Nous changeons une journée de B
*Entrée :* Wochenplan → jour de B → édition de la mission

**Sous-actions réelles (`action_exact` décomposé) :**
- Modifiez l’horaire ou le lieu retenu pour le jeu.
- Relisez la nouvelle version dans le compte du salarié et dans Bestätigungen.
- Essayez aussi l’ajout d’une journée, sa désactivation puis sa reprise depuis les commandes disponibles.
- Pour la semaine suivante, utilisez la copie ou duplication puis adaptez effectivement les personnes et les dates.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Les confirmations sont liées à la mission.
- Une modification importante ou un remplacement doit conduire à relire la réponse encore valable ; on ne reporte pas mentalement un ancien oui sur une nouvelle personne.

*instances : COMMUN — assertions : 7 (dont 3 negative_guard) — calendrier : Préserver la mission T0 et le noyau financier ; variantes sur dates ou branches distinctes*

### S030 — Nous essayons les aides de préparation
*Entrée :* Wochenplan → Planungsassistent et adresses

**Sous-actions réelles (`action_exact` décomposé) :**
- Complétez les adresses nécessaires, examinez les distances et ouvrez la correction manuelle de kilomètres pour le cas prévu.
- Comparez les propositions de personnes et de moyens, leurs contraintes et les informations non mesurées.
- Ne retenez qu’une proposition dont les prérequis sont compris et utilisez son geste de confirmation.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Le calcul d’une proposition n’est pas encore sa mise en œuvre.
- Une distance indisponible doit être complétée ou mesurée par le parcours, pas interprétée comme une distance nulle.

*instances : COMMUN — assertions : 6 (dont 2 negative_guard)*

### S031 — Nous jouons aussi l’import du planning
*Entrée :* Einsatzleitung → parcours d’import → Importvorschau

**Sous-actions réelles (`action_exact` décomposé) :**
- Utilisez un fichier d’exercice réservé aux trois chantiers.
- Ouvrez l’aperçu, examinez les lignes reconnues, les erreurs et les remplacements annoncés.
- Annulez une tentative avant confirmation ; corrigez le fichier hors de l’application puis revenez sur le bon import.
- Relisez la semaine effectivement écrite.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Un aperçu n’a pas importé les données.
- Cette branche du jeu ne se réalise pas sur un fichier susceptible d’écraser le planning réel.

*instances : COMMUN — assertions : 5 (dont 2 negative_guard) — calendrier : Période d’import isolée des missions T0 et des checkpoints financiers*

### Pièges de relecture — Chapitre 6

- S027 : un titre de chantier ressemblant à un autre ne garantit pas le bon rattachement — exiger que les regroupements et la checklist utilisent la vraie A-Nummer, pas un nom proche. Calendrier : T0 sert aux gestes du jour, la semaine financière est 02–06.11.2026 — vérifier que la preuve cible la bonne semaine.
- S028 : **piège transversal le plus fréquent du contrat** — une cellule du plan décrivant un besoin ou une affectation ne confirme NI une livraison de matériel, NI une réservation de logement, NI une réponse du salarié. Exiger les trois preuves séparées si le PASS prétend les couvrir.
- S029 : les confirmations sont liées à LA mission ; une modification importante ou un remplacement doit redemander la confirmation — un ancien oui reporté mentalement sur une nouvelle personne est un écart.
- S030 : une distance non mesurée doit être complétée/mesurée par le parcours, **jamais interprétée comme zéro** — vérifier spécifiquement ce cas limite.
- S031 : un aperçu d'import (Importvorschau) n'a **pas importé** les données — un PASS basé seulement sur l'écran d'aperçu est invalide ; l'import réel ne doit jamais toucher un fichier susceptible d'écraser le planning réel.

---

## Chapitre 7 — Les salariés répondent aux missions

Étapes : S032, S033, S034, S035, S036


### S032 — Le salarié confirme A
*Entrée :* Mitarbeiter → Plan → Schicht de A

**Sous-actions réelles (`action_exact` décomposé) :**
- Ouvrez la mission, relisez la date, les heures, la fonction et le rendez-vous, puis donnez la réponse proposée.
- Essayez la confirmation de semaine sur une autre période cohérente.
- L’Einsatzleitung ouvre Bestätigungen pour retrouver les jours auxquels la réponse s’applique.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Confirmer une mission ne constate ni l’arrivée sur place, ni le travail effectué, ni les heures réalisées.

*instances : M01, M02, M03, M04, M05 — assertions : 4 (dont 1 negative_guard) — calendrier : Période alternative compatible avec les règles de réponse, sans confirmer artificiellement une mission passée*

### S033 — Nous jouons une hésitation et un refus sur B
*Entrée :* Mitarbeiter → mission de B puis Einsatzleitung → Bestätigungen

**Sous-actions réelles (`action_exact` décomposé) :**
- Utilisez les réponses disponibles sur la mission : demandez la précision nécessaire, puis confirmez le cas éclairci.
- Avec une autre personne ou période, refusez avec le motif demandé.
- Le bureau reprend la réponse et organise la suite avec le remplaçant.
- Depuis la liste des non-répondants, essayez la relance individuelle et collective.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Une relance envoyée ne vaut pas réponse.
- Le bureau doit encore retrouver la confirmation ou le refus du destinataire.

*instances : M01, M02, M03, M04, M05 — assertions : 6 (dont 2 negative_guard)*

### S034 — Le bureau recueille une réponse au téléphone
*Entrée :* Einsatzleitung → Bestätigungen → réponse stellvertretend

**Sous-actions réelles (`action_exact` décomposé) :**
- Le collègue salarié annonce sa réponse oralement.
- L’Einsatzleitung saisit le retour pour la personne et la mission concernées.
- Poursuivez la vérification ou le refus du retour recueilli lorsque le parcours le demande.
- En cas d’erreur, utilisez la reprise avec motif et relisez la réponse conservée.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Ce parcours est celui d’une confirmation par procuration.
- Il ne remplace pas la saisie d’une absence téléphonique dans Anträge.

*instances : M01, M02, M03, M04, M05 — assertions : 5 (dont 2 negative_guard)*

### S035 — La Verwaltung consulte la trace dans le dossier personnel
*Entrée :* Verwaltung → Personal & Kosten → Bestätigungen

**Sous-actions réelles (`action_exact` décomposé) :**
- Sélectionnez la personne et relisez les confirmations présentes dans son dossier.
- Comparez avec le tableau de l’Einsatzleitung.
- Revenez ensuite à la mission d’origine pour comprendre un désaccord ou une version modifiée.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Ce menu Bestätigungen de la Verwaltung est une consultation du dossier personnel.
- Il ne faut pas le confondre avec le tableau opérationnel de confirmations de l’Einsatzleitung.

*instances : M01, M02, M03, M04, M05 — assertions : 5 (dont 2 negative_guard)*

### S036 — Le salarié prépare son calendrier
*Entrée :* Mitarbeiter → Plan → Wecker laden (.ics)

**Sous-actions réelles (`action_exact` décomposé) :**
- Téléchargez le calendrier proposé pour les missions et ouvrez le fichier sur l’appareil d’exercice.
- Examinez les événements et les rappels avant de les importer dans votre calendrier.
- Si vous utilisez le rappel dans l’application, relisez la portée annoncée selon que celle-ci reste ouverte ou que le push est autorisé.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Un fichier .ics téléchargé n’est pas encore importé dans le calendrier.
- Sa présence ne prouve pas qu’un rappel a déjà sonné ou qu’un agenda externe restera synchronisé après chaque modification du plan.

*instances : COMMUN — assertions : 6 (dont 3 negative_guard) — calendrier : Un rappel n’est prouvé livré qu’après son instant réel ; ne pas manipuler l’horloge*

### Pièges de relecture — Chapitre 7

- S032 : confirmer une mission ne constate ni l'arrivée, ni le travail, ni les heures — vérifier qu'aucune de ces trois n'est déduite de la confirmation seule.
- S033 : une relance envoyée ne vaut pas réponse reçue — exiger la preuve séparée de la confirmation ou du refus du destinataire.
- S034 : ce parcours est une confirmation **par procuration** (stellvertretend) — il ne remplace pas la saisie d'une absence téléphonique dans Anträge (S043/S044) ; vérifier que les deux parcours ne sont pas confondus dans la preuve.
- S035 : le menu « Bestätigungen » de la Verwaltung est une **consultation** du dossier personnel, distincte du tableau opérationnel de l'Einsatzleitung — vérifier que le releveur n'a pas pris l'un pour l'autre.
- S036 : un .ics téléchargé n'est pas encore importé dans un calendrier externe ; un rappel n'est prouvé délivré qu'après son instant réel — **aucune falsification d'horloge** n'est acceptable pour « prouver » qu'il a sonné.

---

## Chapitre 8 — B reçoit une demande de congé

Étapes : S037, S038, S039, S040, S041


### S037 — La Verwaltung prépare le compte et le modèle
*Entrée :* Verwaltung → Urlaub

**Sous-actions réelles (`action_exact` décomposé) :**
- Ouvrez le compte du salarié.
- Relisez le droit, les jours pris et le report encore valable ; utilisez bearbeiten puis Speichern pour les corrections de l’exercice.
- Si l’entreprise utilise un formulaire officiel, déposez-le avec Vorlage hochladen.
- Retrouvez aussi les demandes et le parcours de changement d’année quand la période du jeu s’y prête.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Le report et son échéance dépendent de l’année.
- Le changement d’année ne doit pas être simulé en changeant l’horloge du poste.

*instances : M01, M02, M03, M04, M05 — assertions : 6 (dont 2 negative_guard) — calendrier : Paliers annuels et échéance de report à identifier ; cas non échu reste en attente*

### S038 — Le salarié dépose sa demande
*Entrée :* Mitarbeiter → Anträge → Urlaub

**Sous-actions réelles (`action_exact` décomposé) :**
- Choisissez Art : Urlaub, Unbezahlt frei, Fortbildung ou Sonstiges.
- Renseignez Von et Bis, puis l’observation.
- Téléchargez le modèle officiel s’il existe ou le formulaire imprimable.
- Ajoutez le justificatif utile, puis Senden.
- Le salarié retrouve la période et le statut dans sa liste.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Choisir une autre Art n’est pas demander le même type de jour payé.
- Le décompte du compte Urlaub concerne le congé correspondant, selon le parcours métier.

*instances : M01, M02, M03, M04, M05 — assertions : 5 (dont 2 negative_guard) — calendrier : Congés/incidents sur semaine future distincte du jour T0 et du noyau financier*

### S039 — Le responsable examine la demande et demande une précision
*Entrée :* Geschäftsführung ou Teamleiter → Anträge → demande de B

**Sous-actions réelles (`action_exact` décomposé) :**
- Ouvrez la pièce jointe avant de décider.
- Passez la demande en In Prüfung, puis utilisez la question avec son texte si une précision manque.
- Le salarié reçoit le message dans Chat et y répond.
- Le responsable relit ce complément puis reprend la décision dans Anträge.
- Jouez aussi un refus motivé sur une période distincte.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- La demande Urlaub de la liste salarié n’est pas un formulaire de réponse modifiable.
- Le complément passe par la messagerie ; ne cherchez pas un bouton de réponse documentaire qui n’y est pas.

*instances : M01, M02, M03, M04, M05 — assertions : 7 (dont 2 negative_guard)*

### S040 — Le congé est accordé et les missions sont libérées
*Entrée :* Geschäftsführung ou Teamleiter → Anträge, puis Einsatzleitung → Abwesenheiten

**Sous-actions réelles (`action_exact` décomposé) :**
- Approuvez le congé retenu avec la Geschäftsführung ou le Teamleiter.
- La Verwaltung relit le compte.
- Si des Schichten sont touchées, l’Einsatzleitung ouvre la demande de Freigabe, examine les missions puis choisit la libération ou le refus motivé.
- Elle prépare ensuite le remplacement dans le plan.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- L’approbation du congé ne retire pas automatiquement le salarié des missions.
- La libération et le remplacement restent des actions du responsable opérationnel.

*instances : M01, M02, M03, M04, M05 — assertions : 7 (dont 2 negative_guard)*

### S041 — Nous revenons sur une décision de congé
*Entrée :* Responsable de la demande → Anträge ; Einsatzleitung → Abwesenheiten

**Sous-actions réelles (`action_exact` décomposé) :**
- Sur le cas prévu, utilisez la reprise ou le storno de la demande avec le motif demandé.
- La Verwaltung relit les jours rendus au compte ; l’Einsatzleitung relit séparément la décision de libération et les affectations.
- Si des missions ont déjà été retirées ou remplacées, reconstruisez le bon plan explicitement.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Annuler le congé ne remet pas automatiquement toutes les anciennes missions et tous les anciens moyens en place.

*instances : M01, M02, M03, M04, M05 — assertions : 6 (dont 2 negative_guard)*

### Pièges de relecture — Chapitre 8

- S037 : le changement d'année de congé ne se simule jamais en modifiant l'horloge du poste — vérifier l'absence de toute manipulation de date ; un cas non échu doit rester explicitement en attente.
- S038 : choisir une autre Art (Unbezahlt frei, Fortbildung, Sonstiges) n'est pas demander le même type de jour payé — vérifier que le compte Urlaub n'a décompté que pour un véritable Urlaub.
- S039 : le complément d'information passe **uniquement** par le Chat — il n'existe pas de bouton de réponse documentaire sur la demande Urlaub ; si la preuve en montre un, c'est inventé.
- S040 : l'approbation du congé **ne retire pas automatiquement** le salarié des missions — la Freigabe (ou le refus motivé) de l'Einsatzleitung et la préparation du remplacement sont des actions séparées à vérifier indépendamment.
- S041 : annuler un congé ne remet pas automatiquement en place toutes les anciennes missions et moyens — exiger la preuve d'une reconstruction explicite du plan, pas une restauration supposée.

---

## Chapitre 9 — B reçoit une maladie et un appel au bureau

Étapes : S042, S043, S044, S045, S046, S047


### S042 — Le salarié signale sa maladie
*Entrée :* Mitarbeiter → Anträge → Krankmeldung

**Sous-actions réelles (`action_exact` décomposé) :**
- Renseignez la période et l’observation ; joignez l’AU disponible puis envoyez.
- L’Einsatzleitung, la Geschäftsführung ou le Teamleiter examine la déclaration ; la pièce jointe doit être ouverte avant la décision dans ce parcours.
- Le salarié relit son statut et les messages reçus.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Le signalement initial n’est pas un Check-in ni une présence absente saisie sur une ligne d’heures.
- Le bureau doit vérifier les conséquences pour les missions de B.

*instances : M01, M02, M03, M04, M05 — assertions : 6 (dont 2 negative_guard) — calendrier : Maladie B sur date distincte des autres incidents et du noyau financier*

### S043 — Le salarié appelle et la Verwaltung enregistre
*Entrée :* Verwaltung → Anträge → Telefonisch gemeldet → Abwesenheit erfassen

**Sous-actions réelles (`action_exact` décomposé) :**
- Choisissez Mitarbeiter, Art, Von, Bis et Notiz, puis Erfassen.
- Le formulaire téléphonique propose Krankmeldung et Urlaub / Abwesenheit.
- Avec Verwaltung, la demande est enregistrée en attente de décision.
- Faites ensuite reprendre cette ligne par le responsable habilité plutôt que de la créer une seconde fois.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- La phrase d’aide de l’écran est plus générale que la règle exécutée : Verwaltung n’accorde pas immédiatement la maladie ou le congé par cette saisie.

*instances : M01, M02, M03, M04, M05 — assertions : 5 (dont 2 negative_guard)*

### S044 — L’Einsatzleitung enregistre le même type d’appel sur un autre cas
*Entrée :* Einsatzleitung → Anträge → Abwesenheit erfassen

**Sous-actions réelles (`action_exact` décomposé) :**
- Saisissez une maladie sur la période retenue : dans ce parcours, l’Einsatzleitung possède la décision immédiate pour Krankmeldung.
- Rejouez Urlaub sur une période distincte : il reste en attente pour ce profil.
- Avec Geschäftsführung ou Teamleiter, les deux types peuvent être immédiatement accordés.
- Le salarié lit la confirmation ou l’attente dans ses messages.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Le statut dépend du profil qui saisit.
- Il faut le relire après Erfassen ; la simple étiquette telefonisch ne signifie pas genehmigt.

*instances : M01, M02, M03, M04, M05 — assertions : 6 (dont 2 negative_guard)*

### S045 — L’AU manque puis arrive plus tard
*Entrée :* Bureau → Abwesenheiten → Krankmeldung ohne AU-Bescheinigung → AU nachreichen

**Sous-actions réelles (`action_exact` décomposé) :**
- Retrouvez la bonne déclaration dans la liste des maladies sans AU.
- Le salarié transmet le justificatif disponible.
- Le bureau utilise AU nachreichen, choisit le fichier et attend la confirmation du dépôt.
- La Verwaltung retrouve l’avis AU eingegangen ; comparez la personne, la période et la pièce jointe avant de poursuivre.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Les relances de manque suivent les délais réels ; elles ne prouvent pas la réception.
- Le dépôt tardif se fait dans cette porte du bureau, sans créer une seconde déclaration ni supposer qu’un fichier envoyé en Chat a rempli le champ AU.

*instances : M01, M02, M03, M04, M05 — assertions : 7 (dont 3 negative_guard) — calendrier : Les relances suivent les délais réels ; ne pas modifier l’horloge*

### S046 — Nous relisons les indisponibilités et un conflit de périodes
*Entrée :* Mitarbeiter → Plan → disponibilité ; bureau → Abwesenheiten

**Sous-actions réelles (`action_exact` décomposé) :**
- Le salarié marque les jours sur lesquels il souhaite travailler ou ne peut pas travailler.
- Le bureau retrouve les jours indisponibles séparément des congés et maladies accordés.
- Jouez ensuite une demande qui chevauche une période déjà accordée : lisez le refus ou la Rückfrage et clarifiez la période avant de décider.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Un jour kann nicht n’est pas une demande de congé approuvée.
- En cas de maladie pendant un congé, la Verwaltung doit reprendre le compte de congés ; elle ne présume pas que tous les jours ont été rendus automatiquement.

*instances : M01, M02, M03, M04, M05 — assertions : 7 (dont 3 negative_guard)*

### S047 — L’Einsatzleitung prépare la chaîne de remplacement
*Entrée :* Einsatzleitung → Wochenplan → personne signalée absente → Ersatz vorbereiten

**Sous-actions réelles (`action_exact` décomposé) :**
- Ouvrez la chaîne depuis l’absence de B, comparez les candidats et choisissez le remplaçant à examiner.
- Relisez les étapes, leurs conséquences et celles qui exigent encore un accord propre.
- Le démarrage prépare la chaîne ; poursuivez les gestes d’exécution offerts, puis faites intervenir les services transport, logement et matériel aux points prévus.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Le premier oui n’autorise pas silencieusement toutes les actions.
- Une étape sans porte, en attente d’accord ou refusée reste à traiter ; le groupe relit le plan et les moyens effectivement modifiés.

*instances : M01, M02, M03, M04, M05 — assertions : 8 (dont 3 negative_guard)*

### Pièges de relecture — Chapitre 9

- S042 : le signalement initial n'est ni un Check-in, ni une ligne d'heures d'absence saisie.
- S043 : malgré le texte d'aide plus large de l'écran, la saisie Verwaltung **n'accorde pas immédiatement** la maladie ou le congé — le statut doit rester « en attente de décision ».
- S044 : **piège nommé par les consignes elles-mêmes** — le statut dépend du profil qui saisit : Einsatzleitung décide immédiatement Krankmeldung mais Urlaub reste en attente pour ce même profil ; Geschäftsführung/Teamleiter peuvent accorder les deux immédiatement. Exiger que le statut ait été relu APRÈS Erfassen, jamais déduit de la seule étiquette « telefonisch ».
- S045 : AU nachreichen ne prouve pas la réception à lui seul — exiger l'avis « AU eingegangen » explicite ; un fichier envoyé en Chat ne doit jamais être compté comme ayant rempli le champ AU.
- S046 : un jour « kann nicht » n'est pas un congé approuvé ; une maladie pendant un congé approuvé exige que la Verwaltung reprenne **explicitement** le compte — ne jamais présumer que les jours ont été rendus automatiquement.
- S047 : un premier oui dans la chaîne de remplacement n'autorise pas silencieusement toutes les actions en aval (transport, logement, matériel) — vérifier CHAQUE étape séparément, pas seulement que la chaîne a « démarré ». Calendrier : incident de B daté distinctement du noyau financier.

---

## Chapitre 10 — Les autres demandes et le Check in circulent

Étapes : S048, S049, S050, S051


### S048 — Deux salariés demandent un échange
*Entrée :* Mitarbeiter → Anträge → Schicht-Tausch

**Sous-actions réelles (`action_exact` décomposé) :**
- Le demandeur choisit sa Schicht et le collègue visé, explique le besoin et envoie.
- Le collègue ouvre son espace de permutation et répond oui ou non, avec motif pour le refus.
- L’Einsatzleitung, le Teamleiter ou la direction reprend ensuite la demande.
- Après accord, utilisez le geste d’application au plan lorsqu’il est proposé.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- L’accord du collègue ne modifie pas le planning.
- Même l’état genehmigt doit être distingué du Tausch effectivement umgesetzt.
- Relisez les nouvelles missions dans les deux comptes.

*instances : M01, M02, M03, M04, M05 — assertions : 7 (dont 2 negative_guard)*

### S049 — Un salarié demande un Vorschuss
*Entrée :* Mitarbeiter → Anträge → Vorschuss

**Sous-actions réelles (`action_exact` décomposé) :**
- Renseignez le montant et les informations exigées puis envoyez.
- Geschäftsführung ou Teamleiter examine, prend en Prüfung ou demande une précision, puis accorde ou refuse avec motif.
- Lohnbuchhaltung retrouve ensuite l’avance dans Abzüge pour son décompte, quand son échéance est atteinte.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Une avance approuvée dans l’application ne prouve pas un virement bancaire.
- La retenue de paie est encore un traitement distinct, avec son reste à suivre.

*instances : M01, M02, M03, M04, M05 — assertions : 6 (dont 2 negative_guard) — calendrier : Échéance réelle requise pour disponibilité en Abzüge ; variante isolée des checkpoints salariaux*

### S050 — Un salarié demande un entretien ou signale un besoin
*Entrée :* Mitarbeiter → Anträge → Gespräch ou Sonstiger Antrag

**Sous-actions réelles (`action_exact` décomposé) :**
- Utilisez Gespräch pour l’entretien.
- Pour un vêtement manquant ou une autre difficulté qui n’entre pas dans les types précédents, ouvrez Sonstiger Antrag, décrivez précisément le besoin et ajoutez la pièce utile.
- Le responsable lit la demande, traite son statut et communique sa réponse au salarié.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Décrire un besoin de vêtements ne crée pas automatiquement une Bestellung PSA.
- Le service compétent reprend ensuite l’achat dans son module.

*instances : M01, M02, M03, M04, M05 — assertions : 6 (dont 2 negative_guard)*

### S051 — Le salarié annonce son arrivée sur place
*Entrée :* Mitarbeiter → Anträge → Check-in

**Sous-actions réelles (`action_exact` décomposé) :**
- Ouvrez la mission réellement accessible pour aujourd’hui et utilisez Ich bin vor Ort.
- Le bureau retrouve le Check-in et sa ponctualité.
- Si l’instant enregistré est erroné, le profil habilité ouvre le parcours de correction, renseigne l’instant et le motif puis confirme.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Le Check-in est une annonce d’arrivée.
- Il ne saisit pas l’heure de fin et ne décompte pas toute la journée.
- Si aucune mission d’aujourd’hui n’est disponible, cette branche attend un jour compatible du jeu.

*instances : M01, M02, M03, M04, M05 — assertions : 7 (dont 3 negative_guard) — calendrier : T0 = jour réel Europe/Berlin ; branche séparée de la semaine financière ; aucun changement d’horloge*

### Pièges de relecture — Chapitre 10

- S048 : l'accord du collègue à l'échange **ne modifie pas** le planning ; même « genehmigt » est distinct de « umgesetzt » (appliqué) — exiger la preuve que les DEUX comptes montrent la nouvelle mission après le geste d'application, pas seulement l'accord.
- S049 : une avance approuvée dans l'app ≠ virement bancaire ; la retenue de paie est un traitement distinct avec son reste à suivre — vérifier que l'avance n'apparaît dans Abzüge qu'à son échéance réelle.
- S050 : décrire un besoin via Sonstiger Antrag **ne crée pas automatiquement** une Bestellung PSA — le service compétent doit la créer séparément ; si une correction prétend l'avoir automatisé, vérifier que ce n'est pas une fonctionnalité non demandée.
- S051 : **piège calendrier majeur** — Check-in exige une mission du jour réel (Europe/Berlin) entre 08:00 et 16:30 ; sans mission compatible, BLOCKED_CALENDAR obligatoire, jamais d'horloge falsifiée. Le Check-in ne saisit que l'arrivée, jamais la fin ni la journée entière — vérifier T0 noté explicitement dans la preuve.

---

## Chapitre 11 — Fuhrpark prépare puis reprend les véhicules

Étapes : S052, S053, S054, S055, S056, S057


### S052 — Nous préparons le véhicule et le permis
*Entrée :* Fuhrpark → Fahrzeugliste puis Führerscheine

**Sous-actions réelles (`action_exact` décomposé) :**
- Créez ou corrigez le véhicule réservé à l’exercice.
- Relisez sa catégorie, ses places, sa disponibilité et ses échéances.
- Dans Führerscheine, complétez les données du conducteur.
- Lisez les alertes avant toute affectation.
- Les réglages de consommation auto et bus sont aussi disponibles dans Fahrzeugliste.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Le conducteur choisi dans le plan, l’affectation du véhicule et les données de permis doivent rester cohérents ; une ligne mit Auto ne suffit pas à les établir.

*instances : COMMUN — assertions : 6 (dont 2 negative_guard) — calendrier : Échéances permis/véhicule à évaluer à la date de mission*

### S053 — Nous affectons le véhicule dans le temps
*Entrée :* Fuhrpark → Auto ↔ Mitarbeiter

**Sous-actions réelles (`action_exact` décomposé) :**
- Utilisez l’affectation immédiate ou la période selon le cas joué.
- Choisissez le salarié, le début et la fin nécessaires.
- Corrigez ensuite une période ou retirez celle créée par erreur avec son motif.
- Comparez la disponibilité du véhicule pour A, B et C et les affectations existantes.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- L’affectation relie une voiture à une personne pour une période.
- Elle n’est pas encore son protocole signé de remise.

*instances : M01, M02, M03, M04, M05 — assertions : 5 (dont 2 negative_guard) — calendrier : Début/fin d’affectation et date de mission cohérents*

### S054 — Le conducteur reprend la remise et la restitution
*Entrée :* Fuhrpark → Übergabe-Protokolle ; salarié → parcours véhicule ou QR

**Sous-actions réelles (`action_exact` décomposé) :**
- Ouvrez Protokoll unterschreiben pour le véhicule et jouez les informations et signatures du formulaire.
- Le conducteur reprend sa partie dans son propre parcours.
- Essayez aussi Papier-Protokoll hochladen sur un autre cas.
- Après la mission, faites la restitution.
- Le bureau peut répondre à une Fahrzeug- Anfrage et relire les protocoles enregistrés.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Le papier téléversé et le protocole signé dans l’application sont deux supports.
- Ne confondez pas la présence d’un scan avec une signature numérique de chaque zone.

*instances : M01, M02, M03, M04, M05 — assertions : 7 (dont 2 negative_guard) — calendrier : Restitution après remise et compatible avec période de mission*

### S055 — Nous rangeons les pièces et suivons les échéances
*Entrée :* Fuhrpark → Fahrzeugpostfach, ADAC et TÜV & Wartung

**Sous-actions réelles (`action_exact` décomposé) :**
- Ouvrez le Postfach du véhicule, choisissez la catégorie et déposez une pièce.
- Dans ADAC, complétez la protection et ses dates, puis retrouvez l’attestation.
- Dans TÜV & Wartung, relisez les échéances et les événements.
- La correction d’une date de véhicule se reprend dans le formulaire qui la porte.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Une échéance affichée ne prouve pas qu’un rendez-vous a été réservé auprès d’un prestataire.
- Cette prise de rendez-vous ne se simule pas comme une action automatique du module.

*instances : COMMUN — assertions : 6 (dont 2 negative_guard) — calendrier : Échéances datées réelles et alertes à distinguer des rendez-vous*

### S056 — Une panne de B est déclarée puis suivie
*Entrée :* Salarié → parcours véhicule → signalement ; Fuhrpark → Ereignisse

**Sous-actions réelles (`action_exact` décomposé) :**
- Décrivez la panne avec la pièce utile.
- Fuhrpark ouvre l’événement, renseigne son estimation et utilise le passage à la direction si le cas le demande.
- Après la décision et l’intervention jouées par les collègues, le responsable reprend le statut et l’historique de l’événement.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- L’estimation de réparation et le signalement ne constituent pas une facture payée.
- La dépense se saisit dans le parcours de coûts approprié.

*instances : M01, M02, M03, M04, M05 — assertions : 6 (dont 2 negative_guard)*

### S057 — Nous finissons la partie financière de la flotte
*Entrée :* Fuhrpark → Versicherung, Kfz-Kosten et Fahrten je Fahrzeug

**Sous-actions réelles (`action_exact` décomposé) :**
- Enregistrez l’assurance et sa période, puis une dépense manuelle de véhicule avec sa catégorie et sa date.
- Corrigez une dépense d’exercice et relisez son effet dans les vues économiques.
- Ouvrez Fahrten je Fahrzeug pour les trajets reconstitués.
- Verwaltung consulte les écrans assurance et coûts prévus pour son travail.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Fahrten je Fahrzeug est une lecture des trajets connus, pas une preuve de suivi GPS permanent.
- Ne ressaisissez pas la même facture comme coût nouveau dans plusieurs modules.

*instances : COMMUN — assertions : 7 (dont 2 negative_guard) — calendrier : Date de coût, période assurance et dates des trajets sont distinctes*

### Pièges de relecture — Chapitre 11

- S053 : l'affectation (Zuordnung) relie véhicule↔personne↔période — ce n'est **pas encore** un protocole de remise signé (voir S054 séparément).
- S054 : un scan papier téléversé ≠ signature numérique de chaque zone — vérifier que CHAQUE zone de signature exigée a bien été signée, pas seulement « un scan existe ».
- S055 : une échéance affichée ne prouve pas qu'un rendez-vous a été pris chez un prestataire — cette prise de RDV externe ne se simule jamais automatiquement.
- S056 : une estimation de réparation ou un signalement n'est pas une facture payée — la dépense doit être saisie séparément dans le module de coûts.
- S057 : « Fahrten je Fahrzeug » est une lecture de trajets **connus**, pas une preuve de suivi GPS permanent ; **la même facture ne doit jamais être ressaisie comme coût nouveau dans plusieurs modules** — vérifier l'origine comptable unique (piège transversal, revoir aussi ch.14 et ch.25).

---

## Chapitre 12 — Unterkunft organise les séjours

Étapes : S058, S059, S060, S061, S062, S063


### S058 — Nous préparons une Unterkunft
*Entrée :* Unterkunft → Unterkünfte

**Sous-actions réelles (`action_exact` décomposé) :**
- Créez le logement avec les champs du formulaire : adresse, contact, capacité et conditions nécessaires.
- Relisez les kilomètres vers les chantiers ; utilisez le calcul de distance ou la correction prévue.
- Depuis la carte du logement, ouvrez Ändern pour une correction puis enregistrez.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Le logement enregistré n’est pas encore une affectation de lits pour les salariés.

*instances : COMMUN — assertions : 4 (dont 1 negative_guard)*

### S059 — Nous relions le chantier et logeons les personnes
*Entrée :* Unterkunft → Baustellen puis Unterkünfte → Einquartieren

**Sous-actions réelles (`action_exact` décomposé) :**
- Créez le lien entre chantier et logement pour la période prévue.
- Dans la carte du logement, choisissez les personnes et leurs dates de séjour.
- Vérifiez la capacité et les occupations existantes.
- Le salarié ouvre son parcours Unterkunft et retrouve l’adresse et les informations disponibles pour son séjour.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Le besoin de lits du planning, le lien chantier-logement et l’occupation nominative sont des étapes distinctes.
- Relisez les trois avant le départ.

*instances : M01, M02, M03, M04, M05 — assertions : 6 (dont 2 negative_guard) — calendrier : Le séjour actif doit correspondre à la date de mission/trajet*

### S060 — Nous suivons le contrat et les paiements saisis
*Entrée :* Unterkunft → Verträge & Zahlungen

**Sous-actions réelles (`action_exact` décomposé) :**
- Préparez le contrat, puis les échéances par le geste proposé.
- Enregistrez un paiement simulé, une échéance à clarifier et une correction de montant sur les données d’exercice.
- Essayez Vertrag beenden puis la reprise d’une fin erronée.
- Relisez les Soll et Ist conservés.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Erfassen consigne un paiement dans l’application.
- Cette action n’exécute pas un virement bancaire.

*instances : COMMUN — assertions : 7 (dont 2 negative_guard) — calendrier : Période du contrat, échéance et date de paiement à mesurer séparément*

### S061 — L’absence de B change le besoin
*Entrée :* Unterkunft → Übersicht, Baustellen puis logement concerné

**Sous-actions réelles (`action_exact` décomposé) :**
- Relisez les besoins et l’occupation après la maladie ou le congé.
- Examinez ce qui reste effectivement réservé.
- Si la personne part plus tôt, utilisez le départ proposé sur son occupation ; si le remplaçant arrive, logez-le explicitement.
- Essayez la reprise d’un départ erroné et la fin d’une Zuordnung.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Une absence n’est pas une preuve d’annulation du contrat ou de libération physique du lit.
- Le responsable constate puis corrige ce qui doit réellement changer.

*instances : M01, M02, M03, M04, M05 — assertions : 6 (dont 2 negative_guard) — calendrier : Périodes incidents B séparées du noyau financier ; contrôler dates départ/arrivée*

### S062 — Nous comparons déplacement et hébergement
*Entrée :* Unterkunft → Entscheidung

**Sous-actions réelles (`action_exact` décomposé) :**
- Ouvrez un cas calculable, lisez les distances, la charge de trajet, les nuits, le carburant et le coût de logement.
- Complétez l’offre et ses conditions lorsqu’elles manquent.
- Choisissez l’option proposée, justifiez et utilisez Festhalten.
- Poursuivez les étapes de mise en œuvre, puis revenez sur le résultat et le retour d’expérience.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Une offre ou une décision enregistrée ne réserve pas une chambre sur un site externe.
- Le logement et les affectations doivent être repris par leurs gestes métier.

*instances : COMMUN — assertions : 7 (dont 2 negative_guard) — calendrier : Options comparées sur même période et séjour actif cohérent*

### S063 — Le salarié signale un problème de séjour
*Entrée :* Mitarbeiter → Profil → Meine Unterkunft → Problem in der Unterkunft melden

**Sous-actions réelles (`action_exact` décomposé) :**
- Décrivez le manque joué sur B, par exemple la clé ou le chauffage, puis Melden.
- Lisez les destinataires réellement annoncés par le retour.
- Le responsable ouvre l’avis et le logement, clarifie avec le salarié puis modifie l’occupation ou le séjour si la situation l’exige.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Signaler un problème ne change pas automatiquement l’hébergement.
- Le salarié conserve la même mission tant qu’aucun responsable ne l’a modifiée.

*instances : M01, M02, M03, M04, M05 — assertions : 6 (dont 2 negative_guard)*

### Pièges de relecture — Chapitre 12

- S058 : un logement créé n'est pas encore une affectation de lits.
- S059 : trois étapes distinctes à vérifier séparément — besoin de lits du planning, lien chantier-logement, occupation nominative ; une seule prouvée ne suffit pas pour les trois.
- S060 : « Erfassen » d'un paiement le consigne dans l'app, ce n'est **pas** un virement bancaire exécuté — vérifier qu'aucune preuve ne surinterprète ce geste.
- S061 : une absence n'est ni une annulation de contrat ni une libération physique du lit — exiger une correction explicite du responsable, jamais une libération présumée.
- S063 : signaler un problème ne change pas automatiquement l'hébergement — la mission reste identique tant qu'un responsable ne l'a pas explicitement modifiée ; vérifier que les destinataires réels de « Melden » correspondent à ceux annoncés, pas supposés.

---

## Chapitre 13 — Fahrgemeinschaft organise puis adapte les trajets

Étapes : S064, S065, S066, S067


### S064 — Nous examinons une proposition
*Entrée :* Fahrgemeinschaft → Vorschläge

**Sous-actions réelles (`action_exact` décomposé) :**
- Choisissez la date et la Baustelle puis lancez l’analyse.
- Lisez les personnes, les départs, le véhicule, les places et les réserves.
- Confirmez la proposition avec les informations demandées ; sur un autre cas, refusez avec motif.
- Dans Nicht optimiert, examinez aussi les personnes ou trajets que la proposition ne résout pas.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Une proposition en simulation n’est pas un trajet confirmé.
- Le lieu de départ peut dépendre du séjour actif ; comparez-le avec Unterkunft.

*instances : COMMUN — assertions : 7 (dont 2 negative_guard) — calendrier : Date exacte trajet et séjour actif à cette date*

### S065 — Nous préparons un trajet à la main
*Entrée :* Fahrgemeinschaft → Fahrten

**Sous-actions réelles (`action_exact` décomposé) :**
- Ajoutez le trajet d’exercice lorsque la proposition ne convient pas.
- Choisissez conducteur, véhicule, date, chantier, départ et passagers.
- Enregistrez puis ouvrez le même trajet depuis les comptes du conducteur et des passagers.
- Ils répondent avec les gestes qui leur sont présentés.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Le partage d’une information et l’accord de chaque participant ne sont pas le même état.
- Le responsable relit qui est réellement prévu.

*instances : M01, M02, M03, M04, M05 — assertions : 6 (dont 2 negative_guard) — calendrier : Trajet daté et cohérent avec séjour/départ/permis*

### S066 — Le conducteur de B devient indisponible
*Entrée :* Mitarbeiter → trajet concerné ; Fahrgemeinschaft → Probleme puis trajet

**Sous-actions réelles (`action_exact` décomposé) :**
- Le conducteur signale le problème ou son impossibilité.
- Le bureau retrouve le cas dans Probleme.
- Remplacez le conducteur par Fahrer wechseln ou l’édition du trajet, puis relisez le permis, le véhicule et le départ.
- Corrigez Treffpunkt / Abfahrt et les passagers si nécessaire.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Marquer le problème geklärt ne choisit pas à lui seul un conducteur de remplacement.
- Le nouveau trajet doit être lisible pour ceux qui le feront.

*instances : M01, M02, M03, M04, M05 — assertions : 7 (dont 2 negative_guard) — calendrier : Variante B à date distincte ; pas de changement silencieux de tous les trajets historiques*

### S067 — Nous terminons puis corrigeons un trajet
*Entrée :* Fahrgemeinschaft → trajets décidés puis Statistik

**Sous-actions réelles (`action_exact` décomposé) :**
- Utilisez le geste durchgeführt sur le trajet réalisé.
- Jouez ensuite une reprise de confirmation ou de réalisation erronée avec le motif demandé.
- Essayez Beenden pour la fin voulue et la réactivation sur le cas d’exercice.
- Relisez les résultats de Statistik et les personnes restées hors trajet.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Le trajet déclaré effectué ne remplit pas automatiquement les heures de travail du chantier.
- Ces heures se saisissent dans leur propre parcours.

*instances : M01, M02, M03, M04, M05 — assertions : 6 (dont 2 negative_guard) — calendrier : Réalisation compatible avec date du trajet*

### Pièges de relecture — Chapitre 13

- S064 : une proposition en simulation n'est pas un trajet confirmé ; le lieu de départ peut dépendre du séjour actif — croiser avec l'état Unterkunft (S059) avant de valider.
- S065 : le partage d'une information n'est pas l'accord de chaque participant — vérifier l'état d'acceptation individuel de CHAQUE conducteur/passager, pas déduit de la seule création du trajet.
- S066 : marquer un problème « geklärt » ne choisit pas à lui seul un conducteur de remplacement — vérifier que permis/véhicule/départ ont été relus pour le nouveau conducteur.
- S067 : « durchgeführt » (trajet réalisé) ne remplit **pas** les heures de travail du chantier — celles-ci se saisissent via leur propre parcours (Zeiterfassung, ch.16) ; vérifier l'absence de remplissage automatique.

---

## Chapitre 14 — Materialwirtschaft équipe les chantiers et récupère le matériel

Étapes : S068, S069, S070, S071, S072


### S068 — Nous préparons le catalogue et le suivi
*Entrée :* Materialwirtschaft → Material puis Material-QR

**Sous-actions réelles (`action_exact` décomposé) :**
- Créez ou corrigez l’article avec son unité, son stock et les informations de coût proposées.
- Pour un article suivi par unité, ouvrez l’unité concernée.
- Préparez le QR et essayez son ouverture dans le compte salarié.
- Relisez la Bestandslage avant de promettre une nouvelle sortie.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Un QR identifie un article ou une unité.
- Le scanner n’est pas, à lui seul, une sortie de stock.

*instances : COMMUN — assertions : 6 (dont 2 negative_guard)*

### S069 — Nous sortons le matériel pour A
*Entrée :* Materialwirtschaft → article → Ausgabe

**Sous-actions réelles (`action_exact` décomposé) :**
- Choisissez la Baustelle, la quantité et le destinataire.
- Précisez le mode de remise.
- Pour un dépôt au point de livraison, ajoutez la photo requise ; pour un besoin particulier, renseignez le motif demandé.
- Utilisez Ausgabe verbindlich buchen, puis relisez le mouvement et ce qui reste disponible.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- La quantité du plan et la sortie effective ne sont pas la même donnée.
- Le stock ne doit pas être déclaré remis sur la base du seul besoin planifié.

*instances : M01, M02, M03, M04, M05 — assertions : 6 (dont 2 negative_guard)*

### S070 — Le salarié confirme ou conteste la réception de B
*Entrée :* Mitarbeiter → Material → Übergabe am Einsatzort bestätigen

**Sous-actions réelles (`action_exact` décomposé) :**
- Ouvrez la remise, consultez la photo lorsqu’elle existe, puis confirmez ce qui a été reçu.
- Sur B, jouez Nur teilweise ou le signalement de non-réception avec explication.
- Materialwirtschaft retrouve le manque et reprend la bonne livraison ou la quantité.
- Les collègues comparent ensuite leur vue du mouvement.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Une contestation ne fabrique pas une livraison de remplacement.
- Le service doit accomplir le mouvement nécessaire.

*instances : M01, M02, M03, M04, M05 — assertions : 7 (dont 2 negative_guard)*

### S071 — Un salarié prend puis demande le retour
*Entrée :* Mitarbeiter → Material → QR ou article → Mitnehmen puis Rückgabe

**Sous-actions réelles (`action_exact` décomposé) :**
- Sur la prise autorisée, choisissez le chantier et la quantité.
- Après usage, retrouvez Noch bei mir, demandez le retour et ajoutez la photo exigée.
- Le responsable matériel reprend la demande et confirme le retour effectivement réceptionné.
- Essayez une quantité partielle avant le solde.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Une demande de retour du salarié ne vaut pas réception au dépôt.
- Le stock disponible dépend du mouvement confirmé par le responsable.

*instances : M01, M02, M03, M04, M05 — assertions : 7 (dont 2 negative_guard)*

### S072 — Nous traitons le complément de C et les propositions
*Entrée :* Materialwirtschaft → Material → besoins, mouvements et Vorschläge des Radars

**Sous-actions réelles (`action_exact` décomposé) :**
- Ajoutez le complément nécessaire à C et suivez les données de location ou de consommation présentes dans le module.
- Examinez une proposition du radar : acceptez-la si son action convient, ou refusez en corrigeant son motif.
- Relisez les sorties, retours et coûts connus pour A, B et C.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Le radar propose une action ; il ne commande pas un fournisseur externe.
- Un achat ou une location enregistré dans les coûts doit garder une seule origine comptable.

*instances : COMMUN — assertions : 6 (dont 2 negative_guard)*

### Pièges de relecture — Chapitre 14

- S068 : scanner un QR identifie un article/une unité — **ce n'est pas, à lui seul, une sortie de stock** ; vérifier qu'aucun stock n'a été décrémenté par le seul scan.
- S069 : quantité planifiée ≠ quantité réellement sortie — le stock ne doit pas être déclaré remis sur la seule base du besoin planifié.
- S070 : une contestation (Nur teilweise / non-réception) ne fabrique pas automatiquement une livraison de remplacement — exiger la preuve du nouveau mouvement effectué par Materialwirtschaft.
- S071 : une demande de retour du salarié ne vaut pas réception au dépôt — le stock ne change qu'au mouvement confirmé par le responsable ; vérifier la séquence partiel→solde si elle est testée.
- S072 : le radar propose, il ne commande jamais un fournisseur externe ; un achat/une location doit garder **une seule origine comptable** — revérifier la non-duplication de coût (cf. S057, ch.25).

---

## Chapitre 15 — Kraftstoff traite une demande jusqu’au justificatif

Étapes : S073, S074, S075, S076, S077


### S073 — Le salarié prépare sa demande
*Entrée :* Mitarbeiter → Anträge → Kraftstoff → Neue Anfrage

**Sous-actions réelles (`action_exact` décomposé) :**
- Choisissez le motif et les Schichten concernées.
- Vérifiez le départ, la destination, les détours justifiés et le véhicule.
- Relisez aller-retour ou aller simple, les kilomètres proposés et les pièces.
- Passez les étapes avec Weiter et soumettez la demande.
- Le service retrouve la même demande dans Anfragen.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Le trajet peut dépendre de la confirmation de mission, du véhicule ou du logement.
- Un refus de prérequis doit être résolu à sa source avant un nouvel envoi.

*instances : M01, M02, M03, M04, M05 — assertions : 7 (dont 2 negative_guard) — calendrier : Date mission et séjour actif cohérents*

### S074 — Le service examine puis décide
*Entrée :* Kraftstoff → Anfragen

**Sous-actions réelles (`action_exact` décomposé) :**
- Ouvrez les informations et les pièces de la demande.
- Comparez la proposition de trajet et de montant avec la situation réelle de l’exercice.
- Accordez avec les éléments demandés ou refusez avec explication.
- Le salarié retrouve le résultat dans Meine Anfragen et dans la conversation de la transaction.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- L’accord est un état de la demande.
- Le versement consigné ensuite n’est pas une opération bancaire déclenchée par le clic.

*instances : M01, M02, M03, M04, M05 — assertions : 6 (dont 2 negative_guard)*

### S075 — Le versement est consigné puis le Tankbeleg arrive
*Entrée :* Kraftstoff → demande ; salarié → Meine Anfragen → dépôt du justificatif

**Sous-actions réelles (`action_exact` décomposé) :**
- Après le versement joué entre collègues, renseignez son montant et sa référence dans le parcours proposé.
- Le salarié ouvre la transaction et joint les photos du Tankbeleg et le montant.
- Il peut compléter ou corriger par le parcours de sa transaction.
- Le service retrouve le reçu dans Belege & Konten.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Le justificatif porte sur la transaction concernée.
- Un document déposé dans un autre dossier ne doit pas être tenu pour automatiquement reçu ici.

*instances : M01, M02, M03, M04, M05 — assertions : 6 (dont 2 negative_guard)*

### S076 — Le service lit et reprend le justificatif
*Entrée :* Kraftstoff → Belege & Konten

**Sous-actions réelles (`action_exact` décomposé) :**
- Ouvrez les photos, comparez le montant saisi et la lecture proposée, puis Übernehmen ou corrigez avec la justification demandée.
- Sur B, jouez un reçu manquant et sa relance ; sur un autre cas, utilisez la perte déclarée seulement si le parcours l’autorise.
- Relisez l’historique et le solde.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- L’OCR est une aide de lecture.
- Il ne remplace pas le contrôle humain ; la perte du reçu possède ses propres limites et ne se simule pas par une validation fictive.

*instances : M01, M02, M03, M04, M05 — assertions : 8 (dont 3 negative_guard) — calendrier : Relances selon délais réels ; aucune manipulation d’horloge*

### S077 — Nous affectons le coût et suivons le reste
*Entrée :* Kraftstoff → Zuordnung, Rückzahlungen, Verbrauch et Bericht

**Sous-actions réelles (`action_exact` décomposé) :**
- Confirmez ou corrigez le rattachement du reçu à la mission.
- Traitez le remboursement ou le reste par les gestes proposés.
- Si un passage à la paie est prévu, Lohnbuchhaltung reprend la ligne dans Abzüge et décide sa suite.
- Ouvrez Verbrauch puis Bericht pour relire les données de la semaine.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Un solde, une dette transmise et une retenue de paie sont des états différents.
- Une révision de montant ou de décision se fait avec son motif et conserve l’historique.

*instances : M01, M02, M03, M04, M05 — assertions : 7 (dont 2 negative_guard) — calendrier : Semaine trajet, date versement et échéance paie peuvent différer*

### Pièges de relecture — Chapitre 15

- S073 : un trajet peut dépendre d'une mission/d'un véhicule/d'un logement confirmés — un refus doit être résolu à sa VRAIE source, pas contourné ; vérifier que la cause du refus correspond au vrai prérequis manquant.
- S074 : l'accord est un état de la demande ; le versement ensuite consigné **n'est pas** une opération bancaire déclenchée par le clic — vérifier que le vocabulaire de la preuve ne surinterprète pas.
- S075 : le justificatif (Tankbeleg) appartient à LA transaction précise — un document déposé dans un autre dossier ne doit jamais être considéré comme automatiquement reçu ici.
- S076 : l'OCR est une aide de lecture, pas un remplacement du contrôle humain — vérifier qu'« Übernehmen »/la correction humaine a bien eu lieu ; le parcours de perte de reçu a ses propres limites et ne se simule pas par une validation fictive.
- S077 : solde, dette transmise et retenue de paie sont trois états différents — toute révision doit garder un motif et un historique ; vérifier que rien n'a été écrasé sans trace.

---

## Chapitre 16 — Nous constatons le travail et saisissons les heures

Étapes : S078, S079, S080, S081, S082, S083


### S078 — Le bureau constate présence et réalisation
*Entrée :* Einsatzleitung → Durchführung → Zeiterfassung

**Sous-actions réelles (`action_exact` décomposé) :**
- Choisissez la semaine et le chantier.
- Pour la personne de A, renseignez la Präsenz.
- Sur B, choisissez abwesend, saisissez le Grund requis et quittez le champ pour enregistrer.
- Renseignez séparément la Durchführung ; pour nicht durchgeführt, choisissez le motif prévu.
- Les actions Alle anwesend et Kasten durchgeführt permettent le traitement collectif après examen.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Présent ne signifie pas mission réalisée.
- Une mission annulée, une absence de personne et une journée travaillée ne produisent pas le même résultat.

*instances : M01, M02, M03, M04, M05 — assertions : 7 (dont 2 negative_guard) — calendrier : B absent/non effectué est une variante, pas le B réalisé du noyau financier*

### S079 — La Sakra annonce pour son équipe du jour
*Entrée :* Mitarbeiter exerçant la fonction Sakra → mission du jour → Zeiterfassung de son équipe

**Sous-actions réelles (`action_exact` décomposé) :**
- Ouvrez la mission réellement accessible aujourd’hui.
- Retrouvez les personnes de l’équipe et renseignez les informations autorisées par la vue Sakra.
- Le bureau ouvre la même journée depuis Durchführung pour les relire.
- Essayez aussi une mission d’un autre jour : elle ne doit pas devenir un moyen de déclarer pour n’importe quelle équipe.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- La vue Sakra est limitée à son équipe et au jour courant.
- Prévoir ce passage sur une mission compatible ; un scénario sur une date future ne permet pas de simuler ce geste immédiatement.

*instances : M01, M02:DENY, M03, M04:DENY, M05 — assertions : 6 (dont 2 negative_guard) — calendrier : T0 Europe/Berlin obligatoire ; garder scénario T0 hors semaine financière future ; pas de changement horloge*

### S080 — Les heures réelles sont saisies manuellement
*Entrée :* Profil habilité → Durchführung → Zeiterfassung → ligne de la personne

**Sous-actions réelles (`action_exact` décomposé) :**
- Renseignez Ist von et Ist bis, puis Speichern.
- Comparez Plan et Ist ainsi que l’Abweichung.
- Pour une journée conforme au plan, Planzeiten übernehmen est une décision explicite du bureau : la provenance reste nach Plan.
- Pour une autre ligne, le salarié peut proposer ses heures par Zeiten erfassen dans son parcours, puis le bureau les reprend.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Aucune durée n’est prouvée par le seul planning ou le Check-in.
- Le bouton salarié exige une mission passée ou du jour et retenue comme travaillée par le parcours.
- La saisie est manuelle ; le système calcule ensuite selon les règles de temps et de pause applicables.

*instances : M01, M02, M03, M04, M05 — assertions : 8 (dont 3 negative_guard) — calendrier : Proposition salarié seulement jour courant/passé et mission travaillée*

### S081 — Le responsable libère les heures et reprend une erreur
*Entrée :* Lohnbuchhaltung, LN-Management ou direction habilitée → Zeiterfassung → Freigeben

**Sous-actions réelles (`action_exact` décomposé) :**
- Après lecture des heures enregistrées, le profil autorisé utilise Freigeben.
- Ouvrez Verlauf pour comprendre qui a saisi la valeur.
- Sur B, le collègue autorisé modifie les champs Ist puis Speichern pour corriger une heure.
- Korrektur demande séparément une catégorie et une explication.
- Relisez ensuite la validation et utilisez Klärung si un échange est nécessaire.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Korrektur ajoute une explication au dossier ; ce bouton ne remplace pas les champs horaires.
- L’écriture d’Ist, sa libération et l’explication de correction sont des gestes distincts.

*instances : M01, M02, M03, M04, M05 — assertions : 7 (dont 2 negative_guard) — calendrier : Correction variante B hors heures financières de référence*

### S082 — La Lohnbuchhaltung saisit le décompte final
*Entrée :* Lohnbuchhaltung → Lohn-Monat → Zeiterfassung, ou la porte Zeiterfassung disponible

**Sous-actions réelles (`action_exact` décomposé) :**
- Dans Abrechnung (Lohn-Manager), ouvrez le décompte de la ligne.
- Renseignez les minutes, la catégorie et le texte expliquant le fait, puis Abrechnen.
- Geschäftsführung, Teamleiter et Administrator posent ensuite leur lecture Gesehen dans une Zeiterfassung à laquelle ils ont accès.
- Comparez le temps proposé et celui retenu avant le Nachweis et la clôture.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Le décompte final est lui aussi une décision humaine.
- Après clôture, le parcours Nachtrag exige les éléments et le motif spécifiques ; il ne se confond pas avec un Nachtrag commercial du projet.

*instances : M01, M02, M03, M04, M05 — assertions : 7 (dont 2 negative_guard) — calendrier : Cas après clôture dépend d’un mois fermé ; branche dédiée*

### S083 — Le bureau inscrit puis reprend une absence sur une période
*Entrée :* Profil autorisé → Abwesenheiten → Zeiterfassung → Abwesenheit über einen Zeitraum

**Sous-actions réelles (`action_exact` décomposé) :**
- Ouvrez la commande et respectez sa saisie séparée par des points-virgules : nom, Art, date de début et date de fin.
- Utilisez les dates de votre exercice et le format demandé, puis Abwesenheit eintragen.
- Relisez les jours concernés dans le relevé.
- Dans la même session, jouez la Rücknahme de cette inscription avec un motif.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Cette saisie de constat du bureau n’est pas le formulaire téléphonique d’Anträge.
- La pile de Rücknahme de la session ne propose pas un retour générique pour tous les faits, notamment pour toute Durchführung.

*instances : M01, M02, M03, M04, M05 — assertions : 6 (dont 2 negative_guard) — calendrier : Rücknahme dans la même session ; ne pas compter sur reprise depuis nouvelle session*

### Pièges de relecture — Chapitre 16

*(domaine central de S2 : Lohnbuchhaltung, LN-Management — relecture particulièrement exigeante ici)*
- S078 : « présent » ≠ « mission réalisée » — les trois cas (mission annulée, personne absente, journée travaillée) doivent produire des résultats **visiblement différents**, jamais collapsés en un seul état.
- S079 : **DENY nommé par les consignes elles-mêmes** — M02 et M04 ne sont pas Sakra : exiger la preuve d'un refus réel pour eux, jamais un rôle inventé pour les faire « passer ». La vue Sakra est limitée à SON équipe et au jour courant — vérifier qu'une mission d'un autre jour ne permet pas de déclarer pour une équipe quelconque. Calendrier : T0 Europe/Berlin obligatoire, mission du jour entre 08:00–16:30 — si ce chapitre tombe un autre jour qu'au moment du S051, revérifier T0 séparément, ne pas réutiliser la résolution d'un autre chapitre sans la revalider sur les missions réelles du jour.
- S080 : aucune durée n'est prouvée par le seul planning ou Check-in ; « Planzeiten übernehmen » est une **décision explicite** du bureau (jamais automatique), origine qui reste « nach Plan » ; le bouton de proposition du salarié exige une mission passée/du jour et retenue comme travaillée — vérifier son absence/désactivation sinon.
- S081 : « Korrektur » **ajoute seulement une explication** — il ne remplace pas les champs Ist ; écriture d'Ist, Freigabe et explication de correction sont trois gestes distincts à vérifier séparément.
- S082 : le décompte final (Abrechnen) est lui-même une décision humaine, pas automatique ; les lectures « Gesehen » de GF/TL/Admin sont des accusés distincts ; le Nachtrag de paie après clôture n'est **pas** le Nachtrag commercial du projet (collision de vocabulaire — vérifier systématiquement lequel des deux est en jeu).
- S083 : vérifier le format EXACT de la commande à points-virgules (nom;Art;début;fin), pas une paraphrase ; la pile de Rücknahme ne propose **pas** un retour générique pour tout fait (notamment pas pour une Durchführung), et est scoped à la MÊME session — vérifier qu'une nouvelle session ne pourrait pas annuler rétroactivement.

---

## Chapitre 17 — Le LN de A est préparé et signé dans l’application

Étapes : S084, S085, S086, S087, S088


### S084 — Le manager prépare le LNW
*Entrée :* LN-Management → Leistungsnachweise → LNW-Vorbereitung

**Sous-actions réelles (`action_exact` décomposé) :**
- Sélectionnez le chantier et le modèle déterminés par le client.
- Relisez la période de prestation et les fonctions ; distinguez les données planifiées des heures réelles disponibles.
- Utilisez Vorbereitung anlegen puis Öffnen.
- Si les données sources ont changé, examinez le geste de mise à jour de la préparation avant de repartir.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Le LNW peut couvrir une période de prestation qui traverse plusieurs semaines.
- Il ne faut pas forcer un document distinct par semaine si la règle client prévoit une autre période.

*instances : COMMUN — assertions : 6 (dont 2 negative_guard) — calendrier : Période de prestation peut traverser plusieurs semaines ; date du document ne remplace pas cette période*

### S085 — Il corrige la bonne version avant circulation
*Entrée :* Document LNW ouvert → Bearbeiten

**Sous-actions réelles (`action_exact` décomposé) :**
- Ouvrez les champs et les lignes modifiables.
- Corrigez les informations de chantier qui nécessitent une intervention, puis enregistrez la correction.
- Comparez le PDF par PDF ansehen avant de le télécharger.
- Relisez la version et les éléments encore ouverts, puis utilisez Zur Unterschrift freigeben si le dossier est prêt pour la circulation prévue.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Une libération porte sur cette version.
- Une version déjà signée ou figée ne s’écrase pas comme un brouillon ; le parcours de nouvelle version permet de traiter la suite.

*instances : COMMUN — assertions : 7 (dont 2 negative_guard)*

### S086 — Le document arrive chez les personnes choisies
*Entrée :* LNW-Vorbereitung → An den Sakra senden, ou document → In der App senden

**Sous-actions réelles (`action_exact` décomposé) :**
- Vérifiez les destinataires avant l’envoi.
- Le salarié ouvre sa notification puis la pièce depuis sa Mappe.
- Il lit le document en grand et choisit In der App unterschreiben dans la zone autorisée.
- Une signature de ligne appartient à la personne désignée par cette ligne ; les autres signatures dépendent du modèle et des fonctions planifiées.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Envoyé n’est pas signé.
- Un compte ouvert avec le profil Administrator ne doit pas servir à signer à la place de chaque salarié.

*instances : COMMUN — assertions : 7 (dont 2 negative_guard)*

### S087 — Le Bauüberwacher signe la zone client
*Entrée :* Appareil de la Sakra → document → geste Bauüberwacher

**Sous-actions réelles (`action_exact` décomposé) :**
- Utilisez le geste prévu pour remettre l’appareil au Bauüberwacher.
- Le collègue jouant le client lit la feuille, renseigne son nom et les informations demandées, trace puis confirme sa signature.
- La Sakra reprend ensuite son appareil et les autres zones internes sont traitées par leurs personnes autorisées.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Il n’existe pas de profil client général à créer pour cette étape.
- Le droit dépend de la zone et de la personne qui tient le parcours Sakra.
- Une zone réservée au papier reste sur papier.

*instances : COMMUN — assertions : 7 (dont 3 negative_guard)*

### S088 — Le salarié rend le document au manager
*Entrée :* Document signé → An den LN-Manager zurück

**Sous-actions réelles (`action_exact` décomposé) :**
- Utilisez le retour au manager lorsque ses conditions sont réunies.
- Le LN-Management ouvre réellement le PDF reçu, compare les signatures et les prestations puis utilise l’acceptation de son parcours.
- Relisez ensuite le même document dans le Leistungsnachweis-Postfach et le Baustellen-Postfach de A.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- La signature, le retour reçu et l’acceptation du manager sont trois faits distincts.
- Le PDF revenu ne devient pas automatiquement un LN accepté.

*instances : COMMUN — assertions : 6 (dont 2 negative_guard)*

### Pièges de relecture — Chapitre 17

- S084 : la période de prestation du LNW peut traverser plusieurs semaines selon la règle du client — ne pas exiger un document par semaine si la règle dit autrement.
- S085 : une libération (« Zur Unterschrift freigeben ») porte sur CETTE version ; une version déjà signée/figée ne doit jamais être écrasée comme un brouillon — vérifier le recours au parcours de nouvelle version, anciennes signatures préservées.
- S086 : « envoyé » ≠ « signé » ; **l'Administrator ne doit jamais signer à la place d'un salarié** — recoupe directement la règle la plus citée des consignes (§5) ; une signature de ligne appartient à LA personne désignée par cette ligne — vérifier que ce n'est pas n'importe quel salarié qui a signé.
- S087 : pas de profil « client » général à créer (recoupe S001) ; le Bauüberwacher signe via l'appareil remis par la Sakra, avec les droits internes scoped à sa zone ; une zone réservée au papier doit **rester** sur papier — vérifier qu'aucune signature numérique n'a été inventée pour une telle zone.
- S088 : signature, retour reçu et acceptation du manager sont **trois faits distincts** — un PDF revenu ne devient pas automatiquement un LN accepté ; exiger la preuve de l'acceptation explicite du manager, séparée du retour du fichier.

---

## Chapitre 18 — B utilise le papier et C demande une correction

Étapes : S089, S090, S091, S092, S093


### S089 — La Sakra dépose le scan signé de B
*Entrée :* Mitarbeiter → Anträge → Leistungsnachweise

**Sous-actions réelles (`action_exact` décomposé) :**
- Ouvrez la mission ou la période à justifier et déposez la pièce par le parcours proposé.
- Le manager peut aussi utiliser LN selbst hochladen lorsqu’il reçoit le fichier autrement.
- Dans la vue documentaire, le retour papier se joint depuis Rückgabe ; Als unterschrieben anerkennen reste une décision du bureau après lecture.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Le dépôt salarié dépend de sa responsabilité LN.
- Le bouton n’est pas proposé à tous les salariés indépendamment des missions qui leur incombent.

*instances : M01:DENY, M02:DENY, M03, M04:DENY, M05:DENY — assertions : 9 (dont 3 negative_guard)*

### S090 — Le manager refuse puis reçoit une correction
*Entrée :* LN-Management → Leistungsnachweise → Nach Tag ou dossier concerné

**Sous-actions réelles (`action_exact` décomposé) :**
- Ouvrez le fichier avant de décider.
- Refusez le scan d’exercice avec Ablehnen & benachrichtigen et le motif.
- Le salarié retrouve le retour et soumet la pièce corrigée.
- Le manager ouvre cette nouvelle pièce, la compare au manque initial et décide l’acceptation.
- Reprenez une acceptation erronée par Akzeptanz zurücknehmen avec motif.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Un refus ne corrige pas le fichier du salarié.
- La nouvelle pièce doit effectivement revenir.
- Un compteur de refus et la trace passée peuvent rester visibles après la correction.

*instances : M01, M02, M03, M04, M05 — assertions : 8 (dont 3 negative_guard)*

### S091 — Le terrain conteste une donnée du LNW de C
*Entrée :* Document LNW → Angaben stimmen nicht

**Sous-actions réelles (`action_exact` décomposé) :**
- Le salarié décrit ce qui ne correspond pas au chantier.
- Le manager reçoit la demande de correction, relit la version et reprend les champs par Bearbeiten ou crée la nouvelle version nécessaire.
- Il libère et fait circuler la bonne version.
- Les signatures et décisions anciennes restent attachées à la version concernée.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- La demande du terrain n’écrase pas directement une cellule du document.
- La décision de correction appartient au manager.

*instances : COMMUN — assertions : 8 (dont 3 negative_guard)*

### S092 — Nous affectons un document à sa vraie période
*Entrée :* LN-Management → Ohne LN (Zeitraum), puis Zuordnen

**Sous-actions réelles (`action_exact` décomposé) :**
- Essayez une affectation à un Kasten, par Leistungszeitraum et par A-Nummer sur des pièces différentes.
- Relisez les chantiers et jours couverts avant de confirmer.
- Jouez Neu zuordnen ou Zuordnung aufheben avec motif lorsqu’une pièce a été attribuée au mauvais objet.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Le nom du fichier et le chantier depuis lequel il a été ouvert ne prouvent pas son affectation.
- Une pièce couvrant plusieurs jours ne doit pas être comptée comme plusieurs originaux.

*instances : COMMUN — assertions : 7 (dont 3 negative_guard) — calendrier : Couverture suit la période de prestation, potentiellement multi-semaines*

### S093 — Nous relisons le Postfach et les autres vues LN
*Entrée :* Leistungsnachweise → Postfach, Dossier, Sakra-Kanal, Sakra-Qualität, Dateien et Verlauf

**Sous-actions réelles (`action_exact` décomposé) :**
- Dans Postfach, parcourez Zu tun, Nach Zeitraum et Deckung, puis les tris jour, semaine, mois et année.
- Dans Dossier, ouvrez les pièces, la phase et le motif d’une reprise.
- Utilisez Sakra-Kanal pour l’échange lié au travail ; consultez Sakra-Qualität, Dateien et Verlauf pour les refus, les fichiers et leur histoire.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Per WhatsApp erhalten consigne une réception annoncée ; cette marque ne prouve pas qu’un fichier lisible est rangé.
- Une semaine documentaire clôturée possède son propre réexamen et ne vaut pas clôture de paie.

*instances : COMMUN — assertions : 5 (dont 2 negative_guard) — calendrier : Granularités et période du LN — dépendance externe : Réception WhatsApp annoncée seulement*

### Pièges de relecture — Chapitre 18

*(domaine central de S2 — LN-Management ; relire avec une exigence maximale)*
- S089 : **deuxième DENY nommé explicitement par les consignes** — seul M03 est responsable LN de B ; M01, M02, M04, M05 doivent montrer un refus réel (bouton absent ou refusé), jamais un rôle ajouté pour les faire passer, et surtout pas « parce qu'ils sont Sakra ailleurs » (interdiction explicite des consignes §5).
- S090 : un refus ne corrige pas le fichier du salarié ; la pièce corrigée doit RÉELLEMENT revenir par le bon canal ; le compteur de refus/l'historique peut rester visible après correction — vérifier qu'il n'a pas été effacé.
- S091 : la demande de correction du terrain n'écrase jamais directement une cellule du document — seul le manager décide de l'édition/nouvelle version ; les anciennes signatures/décisions restent attachées à LEUR version d'origine, jamais rétroactivement modifiées.
- S092 : le nom du fichier ou le chantier depuis lequel il a été ouvert ne prouvent pas l'affectation — seule la Zuordnung réelle compte ; une pièce multi-jours ne doit jamais être comptée comme plusieurs originaux (vérifier l'absence de double-comptage).
- S093 : **collision de vocabulaire « clôture »** — « Per WhatsApp erhalten » marque une réception ANNONCÉE, pas un fichier lisible rangé ; une semaine documentaire clôturée a son propre réexamen et n'équivaut PAS à une clôture de paie. Chaque fois qu'une preuve parle de « clôture », identifier laquelle des quatre (semaine documentaire LN, Monatsabschluss §28, Dossier QM fermé §22, Freigabe de ligne de paie §26) est réellement concernée.

---

## Chapitre 19 — Nous rapprochons les factures et le Nachtrag de C

Étapes : S094, S095, S096, S097


### S094 — Le bureau apporte la facture connue
*Entrée :* Profil autorisé → Baustellen-Postfach → Rechnung, puis LN-Management → Rechnungen

**Sous-actions réelles (`action_exact` décomposé) :**
- Déposez la pièce d’exercice ou reprenez une facture déjà présente dans le registre chargé.
- Dans Rechnungen, examinez le numéro, la période et le chantier proposés.
- Utilisez une affectation manuelle, par A- Nummer ou par période selon le cas.
- Ouvrez le fichier avant de confirmer ce qu’il contient.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Le fichier de facture, sa ligne du registre et sa Zuordnung sont des éléments distincts.
- Une pièce isolée peut encore nécessiter une référence économique utilisable.

*instances : COMMUN — assertions : 6 (dont 3 negative_guard) — calendrier : période de facture — dépendance externe : facture d'exercice, pas de facturation externe*

### S095 — Nous confirmons puis corrigeons le rapprochement
*Entrée :* LN-Management → Rechnungen → Bestätigen & RE setzen

**Sous-actions réelles (`action_exact` décomposé) :**
- Confirmez le rapprochement retenu pour A.
- Pour B, refusez une proposition incorrecte puis choisissez la bonne facture.
- Utilisez Zuordnung aufheben pour une affectation d’exercice posée par erreur.
- Ouvrez ensuite Kosten & Erlöse pour comparer la période, l’état connu de la facture et les montants du dossier.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- RE signifie le repère de facture du parcours.
- Il ne constitue pas à lui seul un encaissement bancaire confirmé.

*instances : COMMUN — assertions : 5 (dont 2 negative_guard) — calendrier : même période économique — dépendance externe : aucun rapprochement bancaire présumé*

### S096 — Le Projektmanager constitue le Nachtrag de C
*Entrée :* Projektmanager → projet C → Nachtrag-Kandidaten ou Nachtrag frei erfassen

**Sous-actions réelles (`action_exact` décomposé) :**
- Rapprochez la commande de départ du travail supplémentaire joué.
- Ouvrez le candidat utile, ou saisissez le Nachtrag libre avec sa désignation et ses éléments.
- Soumettez par les actions de statut disponibles.
- Geschäftsführung ou Administrator reprend la décision commerciale.
- Le manager peut produire PDF (für den Kunden).

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Produire le PDF n’envoie pas la demande au client.
- Une décision interne ne prouve pas que le client a accepté ou payé la prestation supplémentaire.

*instances : COMMUN — assertions : 5 (dont 2 negative_guard) — calendrier : période de prestation supplémentaire — dépendance externe : décision et envoi client distincts*

### S097 — Nous retrouvons la conséquence commerciale
*Entrée :* Projet C → Nachträge puis Statistiker → Rentabilität je Baustelle

**Sous-actions réelles (`action_exact` décomposé) :**
- Relisez le statut retenu, les pièces et la contribution connue du Nachtrag.
- Comparez ensuite les recettes et coûts de C en conservant la période appropriée.
- Si la décision doit être reprise, utilisez la transition proposée avec son motif et relisez les conséquences au lieu de créer un second Nachtrag identique.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- La rentabilité peut distinguer prévision, facture et paiement.
- Le groupe doit savoir quelle lecture il examine avant d’interpréter le résultat.

*instances : COMMUN — assertions : 5 (dont 2 negative_guard) — calendrier : période identique — dépendance externe : aucun accord/paiement client implicite*

### Pièges de relecture — Chapitre 19

- S094 : fichier de facture / ligne du registre / Zuordnung sont trois éléments distincts — la seule présence du fichier ne suffit pas.
- S095 : « RE » est un repère interne du parcours, **pas** un encaissement bancaire confirmé — vérifier que la preuve ne surinterprète pas.
- S096 : produire le PDF client **n'envoie rien** au client ; une décision interne ne prouve ni acceptation ni paiement du client — deux negative_guard séparés à vérifier.
- S097 : la « Rentabilität » peut montrer prévision, facture et paiement séparément — identifier QUELLE vue est utilisée avant de juger un chiffre faux.

---

## Chapitre 20 — Nous retrouvons le dossier commun et le Datencenter

Étapes : S098, S099, S100, S101, S102


### S098 — Nous ouvrons le dossier du chantier
*Entrée :* Chaque profil de bureau → Baustellen-Postfach → A puis B et C

**Sous-actions réelles (`action_exact` décomposé) :**
- Sélectionnez le chantier et la période.
- Ouvrez ses LN, factures, Tankbelege, matériel, personnes et autres éléments effectivement rattachés.
- Les profils habilités ajoutent une pièce dans leur catégorie ; les autres la consultent selon leurs droits.
- Utilisez Akte et les liens de mission pour passer à l’objet précis.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Le Postfach rassemble des données de plusieurs métiers.
- Il n’accorde pas une écriture générale sur tout ce qu’il montre.

*instances : COMMUN — assertions : 4 (dont 1 negative_guard) — calendrier : période sélectionnée*

### S099 — Nous cherchons un document puis son origine
*Entrée :* Datencenter → Dokumente → recherche, Ansehen et Details

**Sous-actions réelles (`action_exact` décomposé) :**
- Cherchez par nom, A-Nummer, période, personne ou immatriculation.
- Comparez Mein Bereich et Ganzes Haus dans les limites de votre profil.
- Ouvrez Ansehen pour le fichier et Details pour sa fiche.
- Essayez la lecture du texte avec le parcours de recherche quand elle est disponible et examinez la raison du résultat.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Une recherche sans résultat n’est pas une preuve d’absence si les sources ou le texte de la pièce n’ont pas été lus.

*instances : COMMUN — assertions : 5 (dont 2 negative_guard) — calendrier : filtre de période — dépendance externe : moteur de lecture du texte si disponible*

### S100 — Nous traitons les propositions de classement
*Entrée :* Datencenter → Dossiers puis Zu klären

**Sous-actions réelles (`action_exact` décomposé) :**
- Ouvrez l’objet personne, véhicule, logement ou chantier.
- Dans Zu klären, examinez le lien proposé, confirmez celui qui est correct ou écartez-le avec le motif demandé.
- Revenez à l’objet et relisez sa couverture.
- Consultez les versions et qui utilise le document avant de remplacer une pièce.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Une proposition de lien ne constitue pas encore une preuve documentaire confirmée.
- Les pièces générées par le système disposent de la rubrique Vom System erzeugt ; elles ne se confondent pas avec les originaux reçus.

*instances : COMMUN — assertions : 5 (dont 2 negative_guard)*

### S101 — Nous suivons le traitement sans modifier la validité
*Entrée :* Datencenter → document → Prüfen

**Sous-actions réelles (`action_exact` décomposé) :**
- Renseignez Bearbeitungsstand et Notiz zur Prüfung, puis Speichern.
- Reprenez la ligne dans le filtre des pièces ouvertes.
- Essayez le retrait d’un fichier d’exercice et sa restauration depuis Papierkorb.
- Comparez ensuite ce qui reste visible dans son dossier métier.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Le classement, le traitement et le contrôle de validité sont trois choses différentes.
- Le statut bearbeitet ne remplace pas le jugement du dossier personnel ou l’acceptation LN.

*instances : COMMUN — assertions : 5 (dont 2 negative_guard)*

### S102 — Nous préparons le paquet de preuves
*Entrée :* Datencenter → Nachweis-Paket

**Sous-actions réelles (`action_exact` décomposé) :**
- Choisissez le chantier et la période, examinez les pièces proposées et les manques, puis préparez le paquet par la commande disponible.
- Téléchargez et ouvrez le résultat.
- Revenez sur une pièce illisible ou manquante dans son métier, puis refaites la lecture du dossier.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- L’export ne rend pas conforme un dossier incomplet.
- Le groupe lit le contenu réel du paquet, pas seulement le message annonçant sa création.

*instances : COMMUN — assertions : 5 (dont 2 negative_guard) — calendrier : période du paquet*

### Pièges de relecture — Chapitre 20

- S098 : le Postfach agrège plusieurs métiers ; le consulter **n'accorde pas** un droit d'écriture général sur tout ce qu'il montre — vérifier les droits d'écriture testés par catégorie, pas supposés larges.
- S099 : une recherche sans résultat n'est **pas** une preuve d'absence si les sources/le texte n'ont pas été réellement lus — exiger la vérification de la source elle-même, pas seulement un résultat vide.
- S100 : une proposition de lien (« Zu klären ») n'est pas encore une preuve documentaire confirmée ; les pièces « Vom System erzeugt » ne doivent jamais être confondues avec des originaux reçus — vérifier la présence/absence de cette étiquette.
- S101 : classement, traitement et contrôle de validité sont trois choses différentes ; « bearbeitet » ne remplace **jamais** le jugement du dossier personnel ni l'acceptation LN.
- S102 : un paquet exporté ne rend pas conforme un dossier incomplet — exiger que le fichier RÉELLEMENT téléchargé ait été ouvert et lu, pas seulement le message de création.

---

## Chapitre 21 — Nous préparons la checklist et le contrôle chantier

Étapes : S103, S104, S105, S106, S107


### S103 — Nous ouvrons la checklist de A
*Entrée :* Einsatzleitung → Schicht ou Baustellen-Postfach → Checkliste

**Sous-actions réelles (`action_exact` décomposé) :**
- Ouvrez le bon chantier et son A-Nummer.
- Relisez les références, le personnel, les informations de préparation et les points ouverts.
- Si plusieurs A-Nummern existent, choisissez explicitement celle du document.
- Utilisez Entwurf in das Baustellen-Postfach legen pour enregistrer la première préparation.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Sans A-Nummer exploitable ou avec un rapprochement ambigu, le parcours doit être complété à sa source.
- La checklist n’est pas un formulaire libre permettant d’inventer un lien manquant.

*instances : COMMUN — assertions : 5 (dont 2 negative_guard) — calendrier : version du plan*

### S104 — Le planning change et nous créons la version suivante
*Entrée :* Checklist → Neue Version aus dem aktuellen Plan erzeugen

**Sous-actions réelles (`action_exact` décomposé) :**
- Après la modification de B, ouvrez la checklist correspondante.
- Comparez la préparation au nouveau plan puis créez sa version suivante.
- Ouvrez ensuite l’ancienne version pour vérifier ce qu’elle disait avant le changement.
- Parcourez les gestes de PDF, envoi, signatures et retour proposés pour ce document.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Le document déjà sorti garde sa version.
- La création d’une nouvelle version ne signifie pas que les destinataires ont lu ou signé la nouvelle feuille.

*instances : COMMUN — assertions : 5 (dont 2 negative_guard) — calendrier : ordre avant/après changement — dépendance externe : envoi externe éventuel hors preuve automatique*

### S105 — Le QM traite le modèle de contrôle
*Entrée :* Profil habilité dont Qualitätsmanagement → Kontrolle vorbereiten → QM-Freigabe

**Sous-actions réelles (`action_exact` décomposé) :**
- Ouvrez la préparation du contrôle de C.
- Relisez le modèle et sa version, puis la libération QM.
- Si une version doit être libérée, le profil habilité renseigne le geste de Freigabe et son motif.
- Essayez aussi le retrait d’une libération sur le cas réservé à l’exercice, puis sa reprise correcte.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Une Freigabe de modèle valide la version utilisée pour préparer le support.
- Elle ne certifie pas qu’une inspection du chantier a eu lieu.

*instances : COMMUN — assertions : 4 (dont 1 negative_guard) — calendrier : version en vigueur au moment de préparation*

### S106 — Nous préparons le support de la visite
*Entrée :* Kontrolle vorbereiten → Umfang der Kontrolle → choix des jours → Kontrollbogen vorbereiten

**Sous-actions réelles (`action_exact` décomposé) :**
- Choisissez Schicht ou Besuch et les journées couvertes.
- Lisez Noch zu ergänzen avant de préparer.
- Ouvrez le document, son aperçu et son PDF selon les autorisations et les manques affichés.
- Le support reprend les faits du plan ; les remarques, les constats, le Kontrolleur et ses signatures ne sont pas inventés par la préparation.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- La vue documentaire ne fournit pas le même éditeur de champs que Bearbeiten sur un LNW.
- Le scénario ne promet donc pas la saisie complète des constats de visite, photos et mesures dans ce formulaire.

*instances : COMMUN — assertions : 5 (dont 2 negative_guard) — calendrier : jours de visite/Schicht — dépendance externe : visite terrain reste à jouer séparément*

### S107 — Nous faisons revenir la preuve de la visite
*Entrée :* Document de contrôle → retour papier signé ; QM → dossier du chantier

**Sous-actions réelles (`action_exact` décomposé) :**
- Pour la visite jouée, complétez le support sur le parcours papier retenu, signez-le puis joignez le scan comme Rückgabe.
- Les zones de signature applicatives peuvent être essayées lorsqu’elles sont autorisées ; le signataire Kontrolleur utilise un accès interne habilité, sans création d’un nouveau profil Kontrolleur.
- Le QM ouvre le scan et crée un écart séparé si le constat le justifie.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Le retour d’un scan ne remplit pas automatiquement tous les champs du document produit.
- Le constat terrain se lit dans la pièce reçue ; les actions correctives sont suivies dans Abweichungen & Maßnahmen.

*instances : COMMUN — assertions : 6 (dont 3 negative_guard) — calendrier : retour après visite jouée — dépendance externe : papier/scan d'exercice*

### Pièges de relecture — Chapitre 21

- S103 : sans A-Nummer exploitable ou avec un rapprochement ambigu, le parcours doit être complété **à sa source** — la checklist n'est pas un espace libre pour inventer un lien manquant.
- S104 : un document déjà sorti garde sa version ; créer une nouvelle version ne prouve pas que les destinataires ont lu/signé la nouvelle feuille — vérifier qu'aucune réception/signature n'est surinterprétée.
- S105 : une Freigabe de modèle valide la VERSION du support, elle ne certifie **jamais** qu'une inspection a eu lieu sur le chantier.
- S106 : la vue documentaire n'a pas le même éditeur que « Bearbeiten » sur un LNW — si l'app n'offre pas la saisie complète des constats/photos/mesures dans ce formulaire, c'est potentiellement une NON-IMPLÉMENTATION à classer comme telle, pas un bug à inventer.
- S107 : un scan retourné ne remplit **pas** automatiquement tous les champs du document produit ; le constat réel se lit dans la pièce reçue ; les actions correctives doivent être routées dans Abweichungen & Maßnahmen — vérifier qu'elles y sont bien, pas seulement notées sur le scan.

---

## Chapitre 22 — Le QM traite un écart et sa mesure

Étapes : S108, S109, S110, S111


### S108 — Le salarié signale ce qu’il constate
*Entrée :* Mitarbeiter → mission → Abweichung melden

**Sous-actions réelles (`action_exact` décomposé) :**
- Décrivez le fait, son objet et la preuve proposée par le formulaire.
- Retrouvez ensuite l’état de votre signalement.
- Un collègue de bureau peut aussi signaler l’écart depuis Abweichungen & Maßnahmen avec son propre profil.
- Le QM ouvre le dossier réellement créé.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Le droit de signaler n’ouvre pas tout le registre des autres personnes.
- Le QM et les profils habilités possèdent des actions supplémentaires.

*instances : M01, M02, M03, M04, M05 — assertions : 5 (dont 2 negative_guard) — dépendance externe : réclamation client simulée*

### S109 — Le QM évalue et demande l’explication
*Entrée :* Qualitätsmanagement → Abweichungen & Maßnahmen → dossier

**Sous-actions réelles (`action_exact` décomposé) :**
- Utilisez Bewerten pour la gravité et l’importance, puis Sofortmaßnahme et Ursachen festhalten pour le traitement.
- Avec Erklärung anfordern, choisissez la personne concernée et écrivez la question.
- Le salarié répond par son espace qualité ; le QM relit cette réponse dans le dossier.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Le dossier qualité et Notation & Stellungnahme ne sont pas le même traitement.
- Une explication qualité ne prononce pas automatiquement une faute ou une retenue.

*instances : M01, M02, M03, M04, M05 — assertions : 5 (dont 2 negative_guard) — calendrier : échéance si proposée par le parcours*

### S110 — La mesure est réalisée puis vérifiée
*Entrée :* Dossier qualité → Maßnahme hinzufügen puis Korrektur melden et Wirksamkeit prüfen

**Sous-actions réelles (`action_exact` décomposé) :**
- Nommez la mesure, son responsable et sa date.
- Le profil autorisé rapporte sa réalisation et la preuve.
- Le QM attend que les mesures ouvertes soient traitées, puis vérifie l’efficacité.
- Jouez d’abord une mesure insuffisante ; reprenez-la et refaites la vérification.
- Utilisez Dossier schließen seulement quand les conditions sont réunies.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Déclarer une correction réalisée n’est pas vérifier son efficacité.
- Une clôture doit être refusée ou expliquée si les conditions qualité ne sont pas remplies.

*instances : COMMUN — assertions : 6 (dont 2 negative_guard) — calendrier : date de mesure; efficacité après réalisation*

### S111 — Nous rouvrons le cas et préparons l’Audit Mappe
*Entrée :* Profil habilité → Wieder öffnen ; QM → Audit-Mappe

**Sous-actions réelles (`action_exact` décomposé) :**
- Rouvrez le dossier d’exercice avec motif quand le problème revient.
- Dans Audit-Mappe, créez ou choisissez la Mappe, définissez son périmètre et examinez les maillons de preuve des trois chantiers.
- Renseignez les appréciations nécessaires, relisez les manques et ouvrez les pièces associées ou le paquet dans Datencenter.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Le QM peut instruire et proposer ; les décisions opérationnelles de personnel, de prix ou de paie restent dans leurs métiers.
- Une Mappe préparée n’est pas une certification externe.

*instances : COMMUN — assertions : 5 (dont 2 negative_guard) — calendrier : ordre clôture puis réapparition — dépendance externe : certification externe exclue*

### Pièges de relecture — Chapitre 22

- S108 : le droit de signaler un écart **n'ouvre pas** tout le registre des autres — vérifier qu'un profil non-QM ne voit que ses propres signalements.
- S109 : le dossier qualité et « Notation & Stellungnahme » (ch.24) ne sont **pas** le même traitement ; une demande d'explication qualité ne prononce jamais automatiquement une faute ou une retenue.
- S110 : déclarer une correction « faite » ≠ vérifier son efficacité ; la clôture du dossier doit être refusée/expliquée si les conditions ne sont pas réunies — vérifier l'absence de clôtures prématurées.
- S111 : le QM instruit et propose, les décisions opérationnelles de personnel/prix/paie restent dans leur métier ; une Audit-Mappe préparée n'est **jamais** une certification externe.

---

## Chapitre 23 — Les collègues communiquent et se passent le travail

Étapes : S112, S113, S114, S115, S116, S117


### S112 — Le terrain et le bureau échangent sur B
*Entrée :* Mitarbeiter → Chat ; bureau → Mitteilungen

**Sous-actions réelles (`action_exact` décomposé) :**
- Le salarié écrit dans le fil de la mission puis dans le fil privé approprié.
- Le bureau retrouve le message dans Mitteilungen et répond.
- Ajoutez une pièce d’exercice lorsqu’un justificatif est nécessaire.
- Depuis la notification, ouvrez l’objet ou la conversation et vérifiez le bon destinataire.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Une réponse en Chat ne met pas automatiquement à jour tous les objets métier évoqués dans son texte.
- Le collègue reprend ensuite la mission, la demande ou la pièce concernée.

*instances : M01, M02, M03, M04, M05 — assertions : 4 (dont 1 negative_guard)*

### S113 — Une consigne collective est publiée
*Entrée :* Profil habilité → Schwarzes Brett ; salarié → affiche de la mission

**Sous-actions réelles (`action_exact` décomposé) :**
- Rédigez la consigne, choisissez sa portée et sa durée puis Veröffentlichen.
- Le salarié lit la pièce jointe utile et utilise gelesen & verstanden.
- L’émetteur consulte les lecteurs et rappelle les non-lecteurs.
- Corrigez le message avec motif et essayez la reprise d’un accusé erroné sur le cas d’exercice.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- L’accusé de lecture appartient à cette personne.
- L’administrateur qui consulte sa vue ne doit pas produire l’accusé à sa place.

*instances : COMMUN — assertions : 4 (dont 1 negative_guard) — calendrier : portée temporelle réelle de consigne — dépendance externe : rappels externes éventuels à isoler*

### S114 — Le Teamleiter assigne la résolution du manque
*Entrée :* Teamleiter → Koordination ou Alle Aufgaben → Zuweisen

**Sous-actions réelles (`action_exact` décomposé) :**
- Décrivez le travail lié à B, choisissez son responsable et sa date.
- Le destinataire ouvre Meine Aufgaben et la tâche.
- Il utilise Starten ou In Bearbeitung, puis Blockieren avec motif si un prérequis manque.
- Quand le travail est fini, il joint le résultat ou la preuve demandée et marque Erledigen.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Erledigt signifie que l’exécutant a annoncé son travail fini.
- Le responsable doit encore vérifier quand le parcours attend geprüft.

*instances : COMMUN — assertions : 4 (dont 1 negative_guard) — calendrier : date d'échéance choisie*

### S115 — Le responsable vérifie puis renvoie le travail
*Entrée :* Tâche → Prüfen ou Abschließen (geprüft), puis Zur Nachbesserung ou Unzureichend

**Sous-actions réelles (`action_exact` décomposé) :**
- Ouvrez la preuve au lieu de valider la seule annonce.
- Sur un premier essai insuffisant, indiquez ce qui manque et renvoyez le travail.
- Le destinataire corrige ; le responsable vérifie de nouveau.
- Essayez les commentaires, les pièces et le lien vers l’objet source pour conserver le contexte.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Les tâches d’origine différente n’exposent pas toutes exactement les mêmes commandes.
- Utilisez celles de la tâche ouverte, sans créer une tâche parallèle uniquement pour faire apparaître un état.

*instances : COMMUN — assertions : 5 (dont 2 negative_guard)*

### S116 — Nous suivons objectif, échéance et rapport
*Entrée :* Teamleiter → Ziele et Überwachung ; service → rapport ; direction → Berichte

**Sous-actions réelles (`action_exact` décomposé) :**
- Fixez l’objectif de jour ou de semaine proposé par Ziele.
- Le collègue rapporte l’avancement.
- Dans Überwachung, suivez les travaux et les retards réellement atteints.
- Un service transmet son rapport ; la direction ouvre Berichte, lit le texte et les annexes, traite son statut et peut créer ou lier une tâche depuis le rapport.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Un délai futur ne devient pas dépassé pour les besoins d’une démonstration.
- Lisez le statut du rapport : lu et traité ne sont pas la même information.

*instances : COMMUN — assertions : 5 (dont 2 negative_guard) — calendrier : jour/semaine et échéances réelles*

### S117 — Nous utilisons Showroom et WhatsApp selon leur portée
*Entrée :* Tous les profils de bureau → Showroom ; profil habilité → WhatsApp

**Sous-actions réelles (`action_exact` décomposé) :**
- Dans Showroom, jouez une publication publique puis un message privé ou en copie vers les personnes ou fonctions choisies.
- Dans WhatsApp, préparez le partage de la bonne semaine ou du bon document ; observez l’ouverture du partage et l’annulation.
- Si le jeu prévoit un envoi externe, le collègue l’effectue dans l’outil de partage vers son destinataire d’exercice.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Ouvrir WhatsApp ou télécharger un PDF ne prouve pas l’envoi.
- Le repli peut demander de joindre soi-même le fichier dans WhatsApp ; une lecture WhatsApp n’est pas certifiée par un statut de l’application.

*instances : COMMUN — assertions : 5 (dont 2 negative_guard) — calendrier : bonne semaine — dépendance externe : WhatsApp/outil de partage; destinataire externe d'exercice autorisé*

### Pièges de relecture — Chapitre 23

- S112 : une réponse en Chat ne met **pas** automatiquement à jour les objets métier évoqués — vérifier que le collègue a repris séparément la mission/demande/pièce concernée.
- S113 : l'accusé de lecture appartient à la vraie personne qui lit — un administrateur consultant sa propre vue **ne doit jamais** produire l'accusé à la place du salarié ; vérifier l'auteur réel de l'accusé.
- S114 : « Erledigt » signifie seulement que l'exécutant a annoncé la fin — le responsable doit encore vérifier quand « geprüft » est attendu ; vérifier que cette vérification n'a pas été sautée.
- S115 : des tâches d'origines différentes n'exposent pas forcément les mêmes commandes — utiliser celles de la tâche réellement ouverte ; une tâche parallèle créée uniquement pour faire apparaître un état est un signalement en soi.
- S116 : un délai futur ne doit jamais être traité comme dépassé pour la démonstration (pas de manipulation d'horloge) ; « lu » et « traité » sont deux informations distinctes à ne pas confondre.
- S117 : ouvrir WhatsApp ou télécharger un PDF **ne prouve pas** un envoi ; aucune lecture WhatsApp n'est certifiée par un statut de l'application — vérifier que la preuve ne déduit pas un envoi/une lecture de la seule ouverture du partage.

---

## Chapitre 24 — Nous demandons une Stellungnahme et examinons les faits

Étapes : S118, S119, S120


### S118 — Le bureau décrit le fait et demande une réponse
*Entrée :* Profil habilité → Notation & Stellungnahme → Erfassen

**Sous-actions réelles (`action_exact` décomposé) :**
- Choisissez la personne et la mission ou le fait concerné.
- Renseignez les informations du formulaire et le délai demandé.
- Le salarié ouvre la demande depuis son espace Anträge ou le bandeau correspondant, écrit son explication et envoie.
- Le bureau retrouve ensuite le texte réellement remis.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Une explication enregistrée par le bureau avec Antwort erfassen reste une réponse recueillie par le bureau.
- Elle ne doit pas être présentée comme un dépôt personnel du salarié.

*instances : M01, M02, M03, M04, M05 — assertions : 5 (dont 2 negative_guard) — calendrier : délai demandé réel*

### S119 — Le responsable traite la Schuldfrage
*Entrée :* Notation & Stellungnahme → dossier → Schuldfrage entscheiden

**Sous-actions réelles (`action_exact` décomposé) :**
- Le profil habilité lit le fait et la réponse.
- Choisissez verschuldet ou kein Verschulden avec la justification requise.
- Examinez aussi les points proposés et leur décision quand ce parcours est ouvert.
- Relisez la personne, l’origine et la date de la décision avant de terminer le dossier.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- La décision de responsabilité, le point de notation et une retenue financière ne sont pas un seul geste.
- La simulation ne doit pas fabriquer une sanction automatique absente de ce parcours.

*instances : COMMUN — assertions : 5 (dont 2 negative_guard) — calendrier : date de décision*

### S120 — Nous corrigeons une attribution erronée
*Entrée :* Direction ou profil habilité → Noten-Übersicht → correction de la ligne

**Sous-actions réelles (`action_exact` décomposé) :**
- Retrouvez le point provenant du fait d’exercice, utilisez le retrait ou la correction disponible et expliquez le motif.
- Comparez le résultat et l’historique.
- Reprenez également le fait de départ si son information était fausse, par exemple le Check-in corrigé.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Retirer un point n’efface pas l’histoire du fait.
- Les accès du salarié aux données de notation restent ceux du produit ; ils ne sont pas déduits de la visibilité du bureau.

*instances : COMMUN — assertions : 5 (dont 2 negative_guard) — calendrier : horodatages avant/après*

### Pièges de relecture — Chapitre 24

- S118 : une réponse enregistrée par le bureau (« Antwort erfassen ») reste une réponse **collectée par le bureau** — elle ne doit jamais être présentée comme un dépôt personnel du salarié ; vérifier l'attribution exacte dans la preuve.
- S119 : décision de responsabilité, point de notation et retenue financière ne sont **pas** un seul geste — vérifier qu'aucune retenue n'est fabriquée automatiquement, absente de ce parcours.
- S120 : retirer un point n'efface pas l'historique du fait ; l'accès du salarié à ses propres données de notation suit les règles du produit — ne jamais le déduire de la visibilité du bureau (à tester depuis le compte salarié lui-même).

---

## Chapitre 25 — Nous saisissons tous les coûts nécessaires

Étapes : S121, S122, S123, S124, S125


### S121 — La Verwaltung saisit une dépense manuelle
*Entrée :* Verwaltung → Kosten → nouvelle Kostenposition

**Sous-actions réelles (`action_exact` décomposé) :**
- Renseignez la catégorie, la désignation, le montant, la date et la règle de répartition.
- Liez la Baustelle, le salarié ou le véhicule quand le formulaire le demande.
- Enregistrez puis corrigez la ligne.
- Essayez aussi la saisie de Verpflegung pour un chantier et le retrait puis la restauration d’une position d’exercice.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Le module accepte une saisie manuelle de coûts.
- Il ne faut pas attendre qu’une dépense apparaisse par une automatisation lorsqu’aucune source ne l’a enregistrée.

*instances : COMMUN — assertions : 4 (dont 1 negative_guard) — calendrier : date/période de dépense*

### S122 — Le Statistiker ajoute ses propres dépenses
*Entrée :* Statistiker → Kostenmodell → Eigene Kosten erfassen

**Sous-actions réelles (`action_exact` décomposé) :**
- Choisissez la catégorie ou une Freie Kategorie, la désignation et la date.
- Complétez le montant ou le mode de taux proposé, le rythme et la période.
- Essayez une affectation directe et une répartition entre A, B et C.
- Utilisez Bearbeiten pour corriger une ligne avec motif, puis Papierkorb et Wiederherstellen sur le cas prévu.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Une même facture ne doit pas être ajoutée comme dépense indépendante dans Kosten de la Verwaltung, Kfz- Kosten et Eigene Kosten.
- Choisissez son origine métier puis répartissez-la.

*instances : COMMUN — assertions : 5 (dont 2 negative_guard) — calendrier : rythme et période*

### S123 — Nous décidons les affectations
*Entrée :* Statistiker → Kosten-Zuordnung

**Sous-actions réelles (`action_exact` décomposé) :**
- Retrouvez les coûts venus des services.
- Pour une proposition correcte, utilisez Vorschlag annehmen.
- Pour une autre, choisissez Manuell zuordnen et la bonne Baustelle.
- Essayez Ablehnen → pauschal, puis Zurücksetzen sur une décision d’exercice.
- Examinez la sélection collective avant une action de groupe.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- La proposition d’affectation n’est pas la décision.
- Le choix pauschal change la manière de répartir le coût ; il ne supprime pas la dépense de l’entreprise.

*instances : COMMUN — assertions : 5 (dont 2 negative_guard) — calendrier : période du coût*

### S124 — Nous relisons les autres origines de coûts
*Entrée :* Services concernés puis Statistiker → Kosten-Inventar et Kostenmodell

**Sous-actions réelles (`action_exact` décomposé) :**
- Retrouvez la formation, la livraison PSA, le véhicule, le logement, le matériel et le carburant joués.
- Examinez les origines réellement chargées dans l’inventaire et le modèle.
- Dans Kosten & Erlöse, regardez aussi les dépenses réelles et les forfaits proposés par cette vue.
- Comparez l’origine et la règle pour expliquer un résultat.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Les écrans économiques n’ont pas tous le même périmètre ni les mêmes forfaits.
- Une lecture de synthèse ne doit pas être utilisée comme preuve d’une dépense qui n’a jamais été saisie.

*instances : COMMUN — assertions : 5 (dont 2 negative_guard) — calendrier : période d'imputation*

### S125 — Nous expliquons le résultat de A B et C
*Entrée :* Statistiker → Rentabilität je Baustelle puis Wirtschaft

**Sous-actions réelles (`action_exact` décomposé) :**
- Choisissez la période utile et ouvrez chaque Baustelle.
- Comparez recettes, salaires, carburant et autres coûts disponibles.
- Sur B, examinez le coût de l’imprévu ; sur C, le complément de prestation.
- Ouvrez l’analyse puis la mesure ou décision proposée.
- Exportez un PDF, Excel ou CSV utile et ouvrez réellement le fichier.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Un export DATEV est un fichier de sortie à contrôler.
- Il ne prouve pas une importation acceptée par DATEV ni un rapprochement bancaire automatique.

*instances : COMMUN — assertions : 5 (dont 2 negative_guard) — calendrier : période identique — dépendance externe : DATEV externe non validé par l'export*

### Pièges de relecture — Chapitre 25

- S121 : module de saisie manuelle — ne jamais attendre qu'une dépense apparaisse « automatiquement » sans source réelle qui l'ait enregistrée.
- S122 : **piège transversal fort** — la même facture ne doit jamais être ajoutée comme dépense indépendante dans Kosten (Verwaltung), Kfz-Kosten **et** Eigene Kosten — vérifier l'origine comptable unique (cf. S057, S072).
- S123 : une proposition d'affectation n'est pas la décision ; un refus « pauschal » change la méthode de répartition, il **ne supprime jamais** la dépense des livres de l'entreprise — vérifier la conservation du coût total.
- S124 : les écrans économiques n'ont pas tous le même périmètre/les mêmes forfaits — une lecture de synthèse ne doit jamais servir de preuve d'une dépense jamais réellement saisie ; tracer l'origine jusqu'à une saisie réelle.
- S125 : un export DATEV est un fichier de sortie à contrôler — il ne prouve **ni** import accepté par DATEV **ni** rapprochement bancaire ; vérifier que la preuve ne surinterprète pas l'acceptation externe.

---

## Chapitre 26 — La paie reprend les heures et les absences

Étapes : S126, S127, S128, S129, S130, S131


### S126 — La Lohnbuchhaltung relit le mois
*Entrée :* Lohnbuchhaltung → Lohn (automatisch) → Lohn-Monat

**Sous-actions réelles (`action_exact` décomposé) :**
- Sélectionnez le mois et le salarié.
- Ouvrez les lignes et comparez les missions de A, B et C, les heures réelles, le décompte final et les absences.
- Examinez les manques documentaires et les Klärungen qui bloquent la Freigabe.
- Le Prüfassistent sert à rejoindre la source à corriger, pas à déclarer toutes les lignes correctes.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Le mois sans donnée ne vaut pas une paie nulle validée.
- Une source non lue ou une donnée inconnue doit rester identifiable avant de payer ou d’exporter.

*instances : M01, M02, M03, M04, M05 — assertions : 5 (dont 2 negative_guard) — calendrier : mois de paie et date des faits*

### S127 — Nous traitons le Nachweis et l’AZK
*Entrée :* Lohn (automatisch) → Nachweis et Mitarbeiter-Verlauf

**Sous-actions réelles (`action_exact` décomposé) :**
- Ouvrez la personne et la période.
- Comparez le Stundenzettel avec le détail du travail et les jours d’absence retenus.
- Relisez le volume contractuel et l’AZK ; saisissez le report prévu par son champ lorsque le jeu le demande.
- Dans Mitarbeiter-Verlauf, reprenez un autre mois sans perdre l’identité du salarié.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Le Nachweis est une restitution des faits et règles disponibles.
- Il ne constitue pas une saisie automatique des heures manquantes.

*instances : M01, M02, M03, M04, M05 — assertions : 5 (dont 2 negative_guard) — calendrier : enchaînement des mois et report*

### S128 — Le collègue de bureau possède son propre parcours
*Entrée :* Lohnbuchhaltung → Lohn (automatisch) → Büro

**Sous-actions réelles (`action_exact` décomposé) :**
- Choisissez la personne, le mois et sa condition de bureau.
- Utilisez la saisie journalière ou le calendrier, renseignez la journée et enregistrez avec Erfassen.
- Le responsable utilise Prüfen sur la ligne.
- Jouez une correction motivée, Prüfung aufheben, un retrait puis Wiederherstellen sur la ligne d’exercice.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Les heures Büro ne sont pas des Schichten chantier créées artificiellement.
- L’Einsatzleitung ne dispose par défaut que de la vue de suivi de ce parcours.

*instances : M01, M02, M03, M04, M05 — assertions : 5 (dont 2 negative_guard) — calendrier : jour et mois*

### S129 — Nous traitons avances et retenues carburant
*Entrée :* Lohn (automatisch) → Abzüge

**Sous-actions réelles (`action_exact` décomposé) :**
- Ouvrez le Vorschuss approuvé et sa date de décompte.
- Consignez la retenue autorisée par le parcours, puis relisez le reste.
- Ouvrez les Kraftstoff-Abzüge transmis, acceptez ou refusez la ligne avec le motif requis.
- Jouez le storno d’une retenue d’exercice et comparez le solde.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Une dette proposée par Kraftstoff n’est pas encore une retenue salariale acceptée.
- Le parcours peut limiter la retenue et reporter un reste ; le jeu respecte ces conditions.

*instances : M01, M02, M03, M04, M05 — assertions : 5 (dont 2 negative_guard) — calendrier : date de décompte et mois de retenue — dépendance externe : consigner une retenue n'est pas effectuer un paiement externe*

### S130 — Nous libérons et exportons la paie
*Entrée :* Lohn (automatisch) → Lohn-Monat → Freigeben puis export

**Sous-actions réelles (`action_exact` décomposé) :**
- Après correction des manques, libérez la ligne concernée.
- Téléchargez l’export utile : CSV, Excel, PDF ou DATEV selon le bouton choisi.
- Ouvrez-le et comparez les salariés et périodes inclus.
- Jouez Freigabe zurücknehmen avec motif avant une nouvelle libération, sur une ligne de l’exercice.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- La Freigabe décide ce qui est exportable selon le parcours.
- Exporter n’exécute pas de versement et ne confirme pas la réception chez le comptable.

*instances : M01, M02, M03, M04, M05 — assertions : 5 (dont 2 negative_guard) — calendrier : mois d'export — dépendance externe : paiement et comptable externes non prouvés*

### S131 — Le bulletin revient au salarié
*Entrée :* Lohnbuchhaltung → Lohnabrechnungen ; salarié → Profil → Meine Lohnabrechnungen

**Sous-actions réelles (`action_exact` décomposé) :**
- Le bureau dépose le bulletin pour la bonne personne et le bon mois.
- Le salarié ouvre son propre Profil et télécharge le fichier.
- Comparez son identité et la période.
- Parcourez aussi le menu Lohn-Monat distinct pour son détail et sa Zeiterfassung, en conservant la même période que la vue de calcul.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Le bulletin PDF est une pièce mise à disposition.
- Il ne se déduit pas automatiquement d’un export CSV comme si le logiciel de paie externe avait déjà produit son résultat.

*instances : M01, M02, M03, M04, M05 — assertions : 4 (dont 1 negative_guard) — calendrier : mois de bulletin — dépendance externe : production du bulletin par logiciel externe non présumée*

### Pièges de relecture — Chapitre 26

*(cœur de métier de S2 — Lohnbuchhaltung ; exigence de preuve maximale)*
- S126 : un mois sans donnée ne vaut **jamais** une paie nulle validée — une source non lue ou une donnée inconnue doit rester visiblement signalée avant de payer/exporter ; vérifier l'absence de « trous » silencieusement acceptés.
- S127 : le Nachweis restitue les faits/règles disponibles, il **ne capture jamais** automatiquement les heures manquantes.
- S128 : les heures Büro ne sont pas des Schichten chantier créées artificiellement ; par défaut, l'Einsatzleitung ne dispose que de la vue de SUIVI de ce parcours — vérifier que les droits d'écriture sont bien scopés (recoupe la matrice de droits de S3).
- S129 : une dette proposée par Kraftstoff n'est pas encore une retenue salariale acceptée ; le parcours peut **plafonner** la retenue et reporter un reste — vérifier que ce plafond/report est respecté, pas une retenue totale forcée.
- S130 : la Freigabe décide de ce qui est exportable ; exporter **n'exécute aucun paiement** et ne confirme aucune réception chez le comptable.
- S131 : un bulletin PDF est une pièce mise à disposition — il ne doit **jamais** être déduit automatiquement d'un export CSV comme si un logiciel de paie externe avait déjà produit le résultat ; exiger que le PDF lui-même ait été ouvert et vérifié.

---

## Chapitre 27 — Nous utilisons Lage Josan et les décisions

Étapes : S132, S133, S134, S135


### S132 — Chaque métier retrouve son prochain travail
*Entrée :* Chaque profil de bureau → Lage

**Sous-actions réelles (`action_exact` décomposé) :**
- Ouvrez Kompass puis les horizons disponibles.
- Choisissez une carte liée à B et vérifiez l’ouverture de la bonne vue, du bon objet et de la bonne période.
- Parcourez les dimensions et leur origine.
- Un collègue ouvre également sa propre Lage Mitarbeiter pour comparer les informations qui lui reviennent.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- La visibilité d’une carte n’élargit pas les droits de son destinataire.
- Nicht gemessen signifie que la lecture n’établit pas le fait, pas que l’entreprise n’a aucun problème.

*instances : COMMUN — assertions : 5 (dont 2 negative_guard) — calendrier : horizon et période*

### S133 — Nous reprenons un dossier ouvert puis différé
*Entrée :* Lage → Deine Dossiers → Offen ou Aufgeschoben

**Sous-actions réelles (`action_exact` décomposé) :**
- Ouvrez le dossier, lisez son fait et les actions proposées.
- Différez le cas seulement lorsque le parcours le permet et indiquez les informations demandées.
- Reprenez-le ensuite et vérifiez la solution annoncée avant de confirmer qu’il est résolu.
- Les collègues examinent aussi les dossiers déjà Erledigt.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Classer ou différer un dossier ne résout pas son objet métier.
- La mission, la pièce ou la décision sous-jacente doit réellement avoir changé.

*instances : COMMUN — assertions : 4 (dont 1 negative_guard) — calendrier : date de report si demandée*

### S134 — Nous interrogeons le Josan Assistent
*Entrée :* Chaque profil → Josan-Assistent ou point d’entrée Josan

**Sous-actions réelles (`action_exact` décomposé) :**
- Posez une question précise sur un de vos chantiers, une personne ou un manque documentaire.
- Ouvrez la source ou l’objet proposé.
- Essayez un ordre qui prépare une action puis examinez ce qui doit être confirmé.
- Dans les Aufträge, acceptez ou écartez ce que le parcours vous soumet.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Une réponse ou une préparation de Josan ne prouve pas que l’action a été exécutée.
- La source, l’autorisation et la confirmation métier restent à relire.

*instances : COMMUN — assertions : 5 (dont 2 negative_guard) — calendrier : période explicite de question — dépendance externe : service assistant éventuellement requis ; limite à constater sans supposer son fournisseur*

### S135 — La direction et le Teamleiter traitent les décisions
*Entrée :* Geschäftsführung → Entscheidungen ; Teamleiter → radar Koordination ou cockpit autorisé

**Sous-actions réelles (`action_exact` décomposé) :**
- Ouvrez le cas de B ou C et les faits qui le soutiennent.
- Le Statistiker peut contribuer une proposition dans ses parcours ; le décideur habilité choisit la mesure.
- Après mise en œuvre, le service relit l’objet modifié et la direction retrouve le résultat.
- Revenez sur la décision d’exercice avec le motif requis si le parcours l’autorise.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Le menu Entscheidungen n’est pas le même pour tous.
- Un QM qui le consulte ne reçoit pas le droit général de mettre en œuvre les décisions opérationnelles.

*instances : COMMUN — assertions : 5 (dont 2 negative_guard) — calendrier : période de décision et conséquence*

### Pièges de relecture — Chapitre 27

- S132 : la visibilité d'une carte n'élargit **jamais** les droits de son destinataire ; « Nicht gemessen » signifie que la lecture n'établit pas le fait — **pas** que l'entreprise n'a aucun problème ; vérifier qu'une absence de mesure n'est pas lue comme un satisfecit.
- S133 : différer/classer un dossier ne résout **jamais** son objet métier — l'objet (mission/pièce/décision) sous-jacent doit avoir réellement changé, pas seulement son classement.
- S134 : une réponse ou préparation de Josan-Assistent ne prouve **jamais** qu'une action a été exécutée — la source, l'autorisation et la confirmation métier doivent être relues séparément.
- S135 : le menu « Entscheidungen » n'est **pas** le même pour tous — un QM qui le consulte ne reçoit pas le droit général de mettre en œuvre les décisions opérationnelles ; vérifier qu'aucun accès élargi n'a été supposé.

---

## Chapitre 28 — Nous terminons la semaine puis le mois

Étapes : S136, S137, S138, S139, S140


### S136 — Nous relisons les trois chantiers avec les vues de semaine
*Entrée :* Wochen-Übersicht, Wochenbilanz, Cockpit et Monat & Statistik

**Sous-actions réelles (`action_exact` décomposé) :**
- Comparez A, B et C pour les personnes, fonctions, heures, confirmations, moyens et pièces que chaque vue couvre.
- Changez de semaine puis de mois.
- Depuis une ligne de synthèse, revenez à l’objet qui l’explique.
- Les profils lecteurs doivent pouvoir retrouver leurs informations sans disposer de toutes les écritures.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Une synthèse économique et une synthèse opérationnelle peuvent couvrir des données différentes.
- On explique l’origine de l’écart avant de conclure que les deux vues devraient afficher le même total.

*instances : COMMUN — assertions : 5 (dont 2 negative_guard) — calendrier : semaine/mois*

### S137 — Nous fermons le mois avec ses prérequis
*Entrée :* Lohnbuchhaltung ou direction habilitée → Lohn-Monat → Monatsabschluss

**Sous-actions réelles (`action_exact` décomposé) :**
- Lisez les blocages et les cas ouverts.
- Faites traiter chaque manque par son responsable, puis revenez au mois.
- Utilisez Monat abschließen lorsque le parcours le permet et relisez la clôture conservée.
- Le chemin de clôture forcée existe, mais son usage ne compte pas comme résolution des manques dans la simulation normale.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Le contrôle LN de semaine, la libération d’une ligne de salaire et le Monatsabschluss sont des verrous distincts.

*instances : COMMUN — assertions : 5 (dont 2 negative_guard) — calendrier : mois réellement compatible ; aucune horloge avancée*

### S138 — Nous jouons une correction après clôture
*Entrée :* Profil habilité → mois clos → réouverture ou Nachtrag de décompte

**Sous-actions réelles (`action_exact` décomposé) :**
- Avec une période d’exercice, ouvrez la réouverture, renseignez le motif et relisez la protection de l’ancienne clôture.
- Selon le cas, utilisez le Nachtrag de décompte prévu pour les heures après clôture.
- Refaites les vérifications et le nouvel export nécessaires, en comparant les versions produites.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Ne présentez pas l’écrasement silencieux d’un mois fermé comme une correction normale.
- Le motif et la version du résultat doivent rester retrouvables.

*instances : COMMUN — assertions : 5 (dont 2 negative_guard) — calendrier : ordre clôture puis heures/correction tardives*

### S139 — Nous finissons les moyens et les pièces
*Entrée :* Responsables de A B et C → leurs modules

**Sous-actions réelles (`action_exact` décomposé) :**
- Confirmez les retours de matériel et de véhicules, les fins de séjour et de trajet, les soldes carburant et les pièces encore attendues.
- Le LN-Management relit les acceptations et factures ; le Projektmanager relit les Nachträge.
- Archivez uniquement l’objet dont le parcours est réellement terminé.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Archiver un document ne paie pas une facture, ne ferme pas un contrat de logement et ne restitue pas un article.

*instances : COMMUN — assertions : 5 (dont 2 negative_guard) — calendrier : fin des périodes d'usage/séjour/trajet — dépendance externe : paiements réels non déduits d'archivage*

### S140 — Chaque département remet sa documentation
*Entrée :* Chaque profil de bureau → Dokumentation ; direction ou profil autorisé → Verlauf

**Sous-actions réelles (`action_exact` décomposé) :**
- Choisissez le département et la période que votre profil peut documenter.
- Téléchargez le dossier et ouvrez les fichiers.
- Dans Verlauf, les profils habilités recherchent les décisions importantes de l’exercice, leur auteur et leur motif.
- Une ligne incorrecte est reprise par la rectification disponible, en gardant sa trace.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Le téléchargement de documentation n’est pas une preuve de complétude métier.
- Le groupe revient aux éléments encore ouverts dans leurs modules.

*instances : COMMUN — assertions : 5 (dont 2 negative_guard) — calendrier : période et dates des décisions*

### Pièges de relecture — Chapitre 28

- S136 : une synthèse économique et une synthèse opérationnelle peuvent légitimement couvrir des données différentes — un écart entre les deux doit être EXPLIQUÉ par l'origine, pas automatiquement traité comme un bug exigeant l'égalité des deux totaux.
- S137 : **collision « clôture »** — contrôle LN de semaine, Freigabe de ligne de paie et Monatsabschluss sont trois verrous distincts, jamais à confondre (cf. S093) ; le chemin de clôture forcée existe mais son usage **ne compte jamais** comme résolution des manques en simulation normale — vérifier qu'un PASS obtenu par clôture forcée signale bien les manques encore ouverts au lieu de les masquer.
- S138 : un écrasement silencieux d'un mois clos ne doit **jamais** être présenté comme une correction normale — motif et version du résultat doivent rester traçables ; exiger une vraie piste d'audit, pas un écrasement.
- S139 : archiver un document ne paie **jamais** une facture, ne ferme **jamais** un contrat de logement, ne restitue **jamais** un article — vérifier que seuls les objets réellement terminés sont archivés.
- S140 : télécharger la documentation n'est **jamais** une preuve de complétude métier — le groupe doit revenir aux éléments encore ouverts dans chaque module ; un PASS qui traite « documentation téléchargée » comme « tout est fait » est à requalifier.

---

## Chapitre 29 — Nous faisons le dernier passage avec tous les profils

Étapes : S141, S142, S143, S144


### S141 — Nous essayons la navigation et les langues sur les mêmes objets
*Entrée :* Tous les profils → menu, recherche, favoris et liens

**Sous-actions réelles (`action_exact` décomposé) :**
- Reprenez un chantier et une personne par le menu, la recherche et un lien déjà copié.
- Changez de période, rechargez puis utilisez Retour.
- Essayez la langue de vos collègues sur les libellés et notifications ; le texte libre reste celui de son auteur.
- Sur le téléphone, ouvrez les mêmes objets et les pièces longues.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- La présence d’une traduction ne signifie pas que chaque message libre a été traduit.
- Un lien ne doit pas ouvrir un objet interdit au destinataire.

*instances : M01, M02, M03, M04, M05 — assertions : 5 (dont 2 negative_guard) — calendrier : conservation de période — dépendance externe : téléphone ou navigateur de preuve adapté*

### S142 — Nous relisons les notifications et les reprises de connexion
*Entrée :* Chaque compte → cloche et paramètres de notification

**Sous-actions réelles (`action_exact` décomposé) :**
- Ouvrez l’avis, rejoignez l’objet et comparez son état réel.
- Essayez le push seulement sur un appareil où l’autorisation a été donnée.
- Si une saisie a été retenue par une coupure ou une session expirée, relisez le message et attendez sa confirmation effective avant de poursuivre avec le collègue suivant.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Une sauvegarde locale, une saisie en attente et un enregistrement confirmé ne sont pas le même résultat.
- Évitez de ressaisir immédiatement le même objet en supposant que rien n’a été conservé.

*instances : M01, M02, M03, M04, M05 — assertions : 6 (dont 2 negative_guard) — calendrier : ordre coupure, reconnexion et confirmation — dépendance externe : service push et appareil autorisé pour la seule branche intégration*

### S143 — L’Administrator relit les fonctions de système
*Entrée :* Administrator → System-Health ; profils autorisés → Speicher

**Sous-actions réelles (`action_exact` décomposé) :**
- Ouvrez System-Health pour relire les constats techniques et les renvois métier.
- Dans Speicher, examinez les fichiers et les conséquences annoncées avant toute opération d’entretien.
- Relisez aussi les comptes et l’historique des actions de l’exercice.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Les purges définitives, le remplacement global de données, la suppression d’accès et les bascules de démonstration globale ne sont pas nécessaires à la vie des trois chantiers.
- Leurs essais se préparent sur un environnement d’exercice isolé, sans effacer la production.

*instances : COMMUN — assertions : 5 (dont 2 negative_guard) — calendrier : fraîcheur des constats — dépendance externe : intégrations santé à marquer selon disponibilité*

### S144 — Nous revenons au résultat de l’entreprise
*Entrée :* Tous les collègues autour de A B et C

**Sous-actions réelles (`action_exact` décomposé) :**
- Le salarié montre sa mission, sa réponse, ses heures et ses documents.
- Chaque responsable montre les moyens, les décisions et les pièces de son métier.
- Le Statistiker explique le résultat et ses sources ; la Lohnbuchhaltung ouvre le résultat de paie ; la direction reprend les travaux encore ouverts.
- Conservez le repère d’étape et le blocage utile dans vos notes habituelles pour reprendre le jeu.

**Distinctions / pièges nommés par la source (`distinction_exact`) :**
- Une étape est réussie quand le collègue suivant peut poursuivre avec le bon objet et le bon statut.
- Un bouton cliqué ou un message de succès ne suffit pas si l’objet attendu n’est pas retrouvé.

*instances : COMMUN — assertions : 5 (dont 2 negative_guard) — calendrier : mêmes périodes et versions que les résultats montrés*

### Pièges de relecture — Chapitre 29

- S141 : la présence d'une traduction ne signifie **jamais** que chaque message libre a été traduit — le texte libre reste dans la langue de son auteur ; un lien partagé **ne doit jamais** ouvrir un objet interdit à son destinataire — c'est une fuite de droits à tester explicitement entre comptes.
- S142 : une sauvegarde locale, une saisie en attente et un enregistrement confirmé sont **trois résultats différents** — vérifier que la preuve distingue bien les trois, sans ressaisir le même objet en supposant que rien n'a été conservé ; le push n'est testé que là où l'autorisation a réellement été donnée sur l'appareil.
- S143 : **chapitre à vigilance maximale** — purges définitives, remplacement global de données, suppression d'accès et bascules de démonstration globale ne sont **jamais** nécessaires à la vie des trois chantiers et doivent rester sur un environnement isolé, jamais en production ni même en écriture sur le staging partagé. Toute trace d'un geste destructeur/global exécuté par une mesure est un signalement CRITIQUE à remonter immédiatement, pas un écart ordinaire.
- S144 : un bouton cliqué ou un message de succès ne suffit **jamais** — l'objet attendu doit être réellement retrouvable par le collègue suivant avec le bon statut ; exiger la preuve prise depuis l'écran du collègue destinataire, pas seulement le message de confirmation de l'acteur.
