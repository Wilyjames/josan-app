# zwilling:q1_konzept_1213

**Clé** : `read_from["zwilling:q1_konzept_1213"] = "an"` (AUS par défaut). Z1, HF2, contre-audit Q1 du concept 1213
(rapport `docs/z1-rapports/q1-contre-audit-1213.md`, lignes #33, #42, #47, #57 — les quatre MANQUE).
Lue avec `schalterAn` comme les autres clés `zwilling:*` (`src/modules/zwillingRegler/q1Konzept/q1Konzept.js`).
Le Leitstand complet (`zwilling:leitstand_voll_1213`) doit être allumé pour que l'écran montre quelque chose.

**AN** :
- **#47 · Le goulot commande** (ch. 3) : chaque règle de la file porte le maillon qu'elle débloque (`REGEL_GLIED`) ; les
  « Ausnahmen » du Leitstand et les trois actions du jour de chaque profil (« Mein Regelkreis ») qui débloquent le maillon
  goulot de la semaine passent devant ; ensuite l'ordre d'hier (heures, cas, file), inchangé.
- **#42 · La condition « System »** (ch. 3) : une Schicht planifiée d'une personne qui n'a pas de compte actif dans l'app
  (lecture `push_erreichbarkeit`, Leitung seulement, déjà existante) devient le fait « konto_fehlt » sur cette Schicht
  (sid seul, aucun nom) ; la condition System est mesurée en heures bloquées (profil Administrator), l'Ausnahme propose
  « Konto anlegen » (écran des comptes) et « Ersatz einplanen ».
- **#57 · Rang 3 du Soll : les échéances** (ch. 4) : pour les maillons 3 (Bestätigt : X jours avant la Schicht, Frist
  « plan_bestaetigt »), 4 (Durchgeführt : le jour même) et 5 (Nachgewiesen : X jours ouvrés après la semaine, Frist
  « ln_3t »), le Soll = la part des heures planifiées dont l'échéance est passée aujourd'hui (source « fristen », rang 3) ;
  la Leitung (rang 1) et le contrat (rang 2) priment. Les Fristen réglées (`zwilling:fristen_wirken_1213`) agissent.
  **Reste nommé** : le maillon 6 (Freigegeben) n'a pas d'échéance lisible hors de la paie (date du Monatsabschluss) ; il
  garde sa source d'hier.
- **#33 · Le bilan referme la boucle** (ch. 3) : bloc « Bilanz schließt den Kreis » au Leitstand (vue d'hier et les deux
  vues premium) — par projet avec enveloppe (Soll du maillon 1) et Zeitraum, les heures du LV appelées projetées sur la
  part écoulée du Zeitraum : « Hält » ou « Nachtrag nötig », et le plafond d'heures par semaine jusqu'à la fin. Quantités
  seules, jamais un prix.

**Chantier ① « Soll descendu »** (PARTIEL #5, #25, #55, #56, #58, Mission 195) :
- **Rang 4 descendu** : le Soll général G se répartit sur les maillons 2-7 (perte permise 1 − G comme celle des valeurs de
  départ ; 95 % → 97 % confirmées), au lieu d'être copié sur les maillons ≥ 5.
- **Rang 2, le contrat** : le Versandtermin du LN de chaque projet actif (`ln_mail_einstellungen`) fixe le Soll du maillon 5.
- **Tous les appelants** (Leitstand, modèle premium, Mein Regelkreis, Regler, Regler premium) reçoivent les rangs 2 et 3.
- **Objectif du profil** : la perte permise de ses maillons en heures (« Erlaubter Verlust aus dem Gesamtziel ») ; les
  conditions : 0 h bloquée ; le Teamleiter : ses faits portant une Schicht remontent en heures.

**Chantier ② « Fristen »** (PARTIEL #65, #66, #68, #70) — les Fristen réglées n'agissent que si `zwilling:fristen_wirken_1213` est
allumée aussi :
- **Avance d'alerte des documents** : « Vorwarnung · fuhrpark » (TÜV, et l'horizon des Schichten regardées pour le Führerschein),
  « Vorwarnung · nachweis » (Vorschau des Nachweise, avant le réglage des Stammdaten). La validité d'un document ne se règle pas.
  Le texte de la règle « TÜV eines Fahrzeugs läuft ab » dit l'avance qui agit, lue au même endroit que la règle
  (`fuhrparkHorizontTage()`) ; clé AUS ou aucune Frist : « in den nächsten 30 Tagen », le texte d'hier à l'octet.
- **Erinnerung** : « nachtrag » (Nachtrag sans décision à relancer ; le réglage du projet passe devant). **Veraltet nach** :
  « messung » (âge au-delà duquel une mesure du Zwilling est « veraltet »).
- **Avant « Speichern »** (onglets Fristen, d'hier et premium) : Schritt → rejeu serveur des 4 dernières semaines ; Ziel
  « plan_bestaetigt » / « ln_3t » → le Soll du maillon aujourd'hui, actuel contre proposé ; autres sortes : la phrase dit
  qu'il n'y a pas encore de rejeu.

**Chantier ② suite** : **#67** les lecteurs passent profil et projet (la plus précise l'emporte : profil, projet, firma) ;
**#47, décision Z1** : le goulot est le maillon le plus loin sous son Soll (jamais un maillon à Soll 0 %), et chaque Soll est
plafonné par celui du maillon précédent (chaîne cumulative).

**Lectures** (clé AN seulement) : `push_erreichbarkeit` (déjà autorisée par `plan.select`) ; `ln_mail_einstellungen` (projet, actif,
Zeitplan — lecture RLS existante `ln_mail_leser`, seulement si `ln:mail_ms_1203` est allumée). Aucune écriture, aucune
migration, aucune donnée de paie ni de santé.

**AUS** : rien n'est lu, rien n'est rendu ; chaque fonction rend exactement ce qu'elle rendait (paramètres neufs ignorés),
la condition System reste « nicht gemessen » (banc `q1-konzept-1213.test.jsx` ①, ⑥).

**Bancs** : `src/modules/zwillingRegler/__tests__/q1-konzept-1213.test.jsx`, `q1-soll-1213.test.jsx`, `q1-fristen-1213.test.jsx` (UTC et Europe/Berlin) ; les bancs
`q1-kapitel-*-1213` restent les témoins de l'écart clé éteinte.

**Retour** : `read_from` sans la clé (ou ≠ "an") ; relu dans les 5 minutes.

**Chantier ③ « Actionneurs »** — #17 : chaque option d'une exception porte `katalog`, la ligne du catalogue du geste
(`q1Konzept/aktoren.js`, table `OPTION_ZEILE` ; « Jetzt lösen » = la ligne de la règle ; un geste sans ligne propre : `null`).
Les quatre leviers du ch. 11 qui nommaient un avis (« meldung ») nomment le geste du même profil (`HEBEL_GESTE`). Clé AUS :
options et leviers d'hier, sans champ neuf. Banc : `q1-aktoren-1213.test.js` ①.
#22 : chaque objectif a ses leviers (`zielHebel`, table `ZIEL_HEBEL`) ; la vue « Meine Ziele » (et sa version premium) les nomme
(« Hebel: … », ou « Kein Hebel im Katalog — dieses Ziel wird nicht geregelt. ») ; « Frist einstellen » refuse un Soll
(sorte « Ziel ») sur un objectif sans levier ou inconnu (`zielOhneHebelGrund`). Clé AUS : aucune ligne neuve, aucun refus neuf.
Banc : `q1-aktoren-1213.test.js` ② ; captures `captures-q1/hebel-*`.
#48 : chaque action et décision du catalogue porte son effet sur les maillons (`q1Konzept/wirkung.js` sur l'extrait engendré
`q1Konzept/katalogAuszug.js` ; régénérer : `node scripts/zwilling/katalog-wirkung.mjs`). Les options d'une exception, après
« Jetzt lösen », sont classées par leur effet sur la boucle générale (`sollLuecke` : l'écart mesuré au Soll de chaque maillon,
goulot double ; sans écart mesuré : 1 par maillon) ; le Leitstand (et sa version premium) dit l'effet de chaque option. Clé AUS :
aucune option ne porte d'effet, l'ordre d'hier. Banc : `q1-aktoren-1213.test.js` ③ ; captures `captures-q1/wirkung-*`.
#3 : « Regelkreis schließt die Lücke » (Leitstand, vue d'hier, premium et ultra) : l'écart mesuré du goulot, le levier qui l'aide
le plus, « Hebel starten » (ouvre la vue — rien ne s'exécute seul), puis à chaque lecture : Wirkt / Wirkt nicht → levier suivant /
Lücke geschlossen / Kein Hebel. Mémoire du levier lancé sur ce poste (`localStorage` « zwilling:q1_regelschleife » ; illisible :
la boucle repart de la mesure). Clé AUS : le bloc n'est pas monté. Banc : `q1-aktoren-1213.test.js` ④ ; captures `schleife-*`.
#10 : chaque maillon agit — sans option d'exception qui aide le goulot, la boucle propose le levier du ch. 11 du profil qui tient
le maillon (`gliedHebel`, vue du maillon `GLIED_VIEW`). Banc : `q1-aktoren-1213.test.js` ⑤ ; capture `schleife-glied-*`.
#61 : la date de chaque Soll à côté de son origine (onglet « Glieder », vue d'hier et premium ; `sollDatumText`). Clé AUS :
rien (aucun nœud neuf, marquage à l'octet). Banc : `q1-soll-1213.test.jsx` ⑥ ; captures `captures-q1/soll-datum-*`.
