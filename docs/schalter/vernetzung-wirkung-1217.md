# vernetzung:wirkung_<domaine>_1217

**Profil** : Büro mit Zwilling-Regler — „Mein Zwilling“, „Aufträge des Zwillings“ je Bereich; Lohn nur nach Ja, eingestellt von der Geschäftsführung im Planspiel. Rechte unverändert.

**Clés** (une par domaine, chacune = "an" dans `read_from`) : `vernetzung:wirkung_verw_1217`, `vernetzung:wirkung_plan_1217`, `vernetzung:wirkung_terrain_1217`, `vernetzung:wirkung_ln_1217`, `vernetzung:wirkung_projekte_1217`, `vernetzung:wirkung_res_1217`, `vernetzung:wirkung_komm_1217`, `vernetzung:wirkung_netz_1217`, `vernetzung:wirkung_geld_1217` et `vernetzung:wirkung_notation_1217`.
- Chacune agit **avec** la maîtresse `concept:vernetzung_1217` et la clé des exécuteurs `vernetzung:ausfuehrer_1217` (V5).
- Toutes sont AUS par défaut.
- La paie : `vernetzung:wirkung_lohn_1217` (LOT 54, 18.12), voir la section « V6.lohn » en fin de fiche.
- Lots V6.* de la VERNETZUNG (`docs/ablaeufe-1217/VERNETZUNG.md` ④).

**Socle (V6, commun)** :
- **Client** : `src/lib/vernetzung/lauf.js`, le lanceur commun.
  - Un « Auslöser » réutilise la reconnaissance déjà écrite par le module et rend les faits ; chaque fait passe par `stufeHandeln` (V5), qui agit selon le niveau réglé.
  - Les fichiers de branchement (`src/lib/vernetzung/wirkung/<domaine>.js`) ne sont **chargés que sous leur clé** (import dynamique).
  - Le passage se fait à l'ouverture de « Mein Zwilling », avant l'exécution des ordres échus.
  - Sources : le domaine de chaque Ablauf (`domaenen.gen.js`) et le niveau de l'autopilote tel que le client le connaît.
- **Serveur** : migration ÉCRITE et GÉNÉRÉE `20261217120500_vernetzung_wirkung.sql`, avec son inverse (`scripts/vernetzung/wirkung-bauen.mjs`, `--check`).
  - Table `zwilling_ablauf_domaene` : 700 Abläufe et leur domaine.
  - `vernetzung_wirkung_an(domaine)`.
  - `zwilling_auftrag_anlegen` est redéfinie : un ordre pour un Ablauf du catalogue exige la clé de son domaine (55000), et le niveau est revérifié **avec** le domaine.

**Branchements livrés** :
- **V6.verw.1a** (`src/lib/vernetzung/wirkung/verw.js`) : les Abweichungen (registre `nichtkonformitaeten.js`), soit 6 Abläufe, 11 gestes (un par pas de la dissection) et 8 déclencheurs. Le tableau des plafonds est en tête du fichier. Ce qui reste humain par nature (Erklärung, Meldung du Mitarbeiter) est plafonné à 1, et c'est dit.
- **V6.verw.1b** (`src/lib/vernetzung/wirkung/verwAudit.js`, enregistré par `verw.js`) : l'Audit-Mappe et le Nachfassen du QM, soit 2 Abläufe, 8 gestes et 5 déclencheurs. Au plus « nach Ja » : Korrektur zuweisen, erledigt melden, Mappe zurückziehen, Nachfassen. Anlegen, Umfang et Befund sont plafonnés à 1, avec leur raison dite.
- **V6.verw.1c** (`src/lib/vernetzung/wirkung/verwUnfall.js`) : l'Arbeitsunfall, soit 2 Abläufe, 4 gestes et 3 déclencheurs. Aucune donnée de santé dans un brouillon. Après le Ja : Verbandbuch « bearbeitet » et Abweichung eröffnen. La décision BG n'est jamais posée par le Zwilling.
- **V6.verw.1d** (`verwDateien.js`, `verwDokumente.js`) : les Dateien, soit 12 Abläufe, 25 gestes et 6 déclencheurs. Ce que l'écran garde dans l'état de la fenêtre n'est jamais écrit d'ici. Après le Ja : doublons de photo et de Tankbeleg à la corbeille, et documents (unterschrieben, neue Fassung, archivieren). Signatures et effacements de masse : 1 au plus.
- **V6.verw.1e** (`verwDatencenter.js`) : le Datencenter, soit 3 Abläufe, 6 gestes et 2 déclencheurs. Après le Ja : Zeiger vers un objet disparu, sur un index lu en entier. Jusqu'au niveau 4 : report échu. V6.verw.1 est complet (25 Abläufe).
- **V6.verw.2a** (`verwRegister.js`, plus `registerNachfuehrung.js`) : l'inscription au registre lit le niveau réglé ; un niveau jamais réglé ne change rien. Sous 4, la pièce attend le Ja. Une proposition à deux indices au moins est confirmée jusqu'à 4. Lecteur commun : `lauf.js automatikStufe`.
- **V6.verw.2b–2c** (`verwStamm.js`) : Papierkorb, Rückgängig, Pflichten, Rechte, Demo et Stammdaten, soit 18 Abläufe, 29 gestes et 3 déclencheurs, sans aucun exécuteur. Trois Vorschläge : Pflichtangaben manquantes, sortie atteinte, salarié sans contrat. Tout le reste est à 1, avec sa raison.
- **V6.verw.3a** (`verwVerwaltungDok.js`) : Dokumente et Nachweise de la Verwaltung, soit 8 Abläufe, 46 gestes et 5 déclencheurs. Après le Ja (3 au plus) : demander une pièce dont l'échéance a franchi un palier ; marquer geprüft une pièce neuve sans écart ; archiver un exemplaire remplacé par un geprüft (Rückgängig) ; mettre à la corbeille un type inutilisé, purger un type en corbeille depuis plus de 90 jours. Le médical n'est jamais touché ; tout le reste est à 1, avec sa raison.
- **V6.verw.3b** (`verwVerwaltungKonten.js`) : Urlaub, Schulung, Kosten, Medizinisch et PSA, soit 9 Abläufe, 35 gestes et 2 déclencheurs. Jusqu'au niveau 4 : commande PSA « offen » sous le Mindestbestand (Rückgängig tant qu'elle est « offen »). Après le Ja : retour au stock d'une remise stornée (seulement avec `psa:ausgabe_storno_bestand_1201`). Argent, congés, Art. 9, faits physiques et signatures : 1.
- **V6.verw.3c** (`verwVerwaltungRest.js`) : sept derniers Abläufe (Sicherheitsrisiko, Kundenstamm, Austritt, Richtigstellen, Sperrregel, Schreibrechte, Vorschau-Horizont), 7 gestes tous à 1, sans déclencheur. V6.verw est complet : 180 gestes et 37 déclencheurs ; un banc vérifie que chaque pas du domaine a son geste.
- **V6.plan.1** (`plan.js`, clé `vernetzung:wirkung_plan_1217`) : premier sous-lot du domaine plan, soit 25 Abläufe D1 (Abwesenheiten, plan de la semaine), 41 gestes tous à 1 avec leur raison, sans déclencheur. Le plan vit dans la fenêtre (App.jsx) et n'est jamais écrit d'ici ; les décisions, les gestes du Mitarbeiter, les heures et l'argent restent humains.
- **V6.plan.2** (`plan.js`) : 25 Abläufe D1 de plus (Kasten, Kontingent, Kostenmodell, Kraftstoff, LN, Portail du Mitarbeiter), 59 gestes tous à 1, sans déclencheur : écran du plan (App.jsx), gestes du Mitarbeiter lui-même, LN, argent.
- **V6.plan.3** (`plan.js`) : 25 Abläufe D1 de plus (Material, Rechnungen, Zugang, Versand, Schichten, Schreibrechte, Abrechnung), 51 gestes tous à 1, sans déclencheur.
- **V6.plan.4** (`plan.js`) : 25 Abläufe D1 de plus (Wochenplan, Zugänge, Befehle, Bestätigung, Durchführung), 50 gestes tous à 1, sans déclencheur. La relance des Unbestätigte passe par WhatsApp et la vue : le Zwilling ne la déclenche pas.
- **V6.plan.5–6** (`plan.js`) : Anforderungen, Einsatzsteuerung, Koordination et Anträge, soit 31 Abläufe et 70 gestes. Un déclencheur : le rappel d'une Anforderung en retard, après le Ja (3 au plus, une fois par jour), en plus des deux relances du serveur. Le Tausch reste humain (TAUSCH_AUTO_FREIGEGEBEN = false). V6.plan est complet : 271 gestes.
- **V6.terrain.1–2** (`terrain.js`, clé `vernetzung:wirkung_terrain_1217`) : le domaine terrain, soit 45 Abläufe et 78 gestes, tous à 1, sans déclencheur. Portail du Mitarbeiter (ses propres gestes), Zeitbefund (heures et paie, jamais écrits), Phase C (QM, LN, Akte, Archiv) : humains.
- **V6.res.1–3** (`res.js`, clé `vernetzung:wirkung_res_1217`) : Fahrgemeinschaft, Fuhrpark, Kraftstoff, Material et Unterkunft, soit 65 Abläufe et 162 gestes, tous à 1, sans déclencheur. Argent, Lohnabzug (et la relance du Tankbeleg qui y mène), décisions, faits physiques : humains.
- **V6.komm.1–3** (`komm.js`, clé `vernetzung:wirkung_komm_1217`) : Glocken, Chat, Mitteilungen, Todo et Dispo-Team, soit 52 Abläufe et 139 gestes, tous à 1, sans déclencheur. Le Zwilling n'écrit à la place de personne.
- **V6.netz.1** (`netz.js`, clé `vernetzung:wirkung_netz_1217`) : le Josan-Assistent, soit 8 Abläufe et 15 gestes, tous à 1 : un Auftrag part d'une phrase humaine et attend le Ja.
- **V6.netz.2–3** (même fichier, même clé) : +2 Abläufe nommés par les Regler du Netz, `D2.tagesbericht.ablaufFuehren` (4 pas) et `D2.tagesbericht.netzEskalationEinstellen` (6 pas) ; 10 gestes à 1. Le moteur du Netz et ses Regler restent aux mains de la Chefin. Les 71 Regler sans Ablauf sont classés dans `docs/stand-1217/B.md` (LOT 30) ; rien d'autre ne change.
- **V6.geld** (`geld.js`, clé `vernetzung:wirkung_geld_1217`) : Statistik et Smart, soit 18 Abläufe et 40 gestes, tous à 1 : argent et décisions humains ; le geld-Autopilot existant n'est pas modifié.
- **V6.ln** (`ln.js`, clé `vernetzung:wirkung_ln_1217`), **V6.projekte** (`projekte.js`, clé `vernetzung:wirkung_projekte_1217`), **V6.notation** (`notation.js`, clé `vernetzung:wirkung_notation_1217`) : les Abläufe que nomment ces Regler sans Ablauf propre, soit 47, 29 et 7 gestes, tous à 1. Leistungsnachweis et factures, Projektierung, évaluation de personnes : humains.

**Retour en arrière** :
- clé du domaine absente → son fichier n'est pas chargé, rien n'est lu ;
- l'inverse rend le corps V5 de `zwilling_auftrag_anlegen`. La table reste.

**Bancs** (UTC et Europe/Berlin) : `src/lib/vernetzung/__tests__/wirkung-verw-1a.test.js` et `wirkung-v6-pglite.test.js`.

**Retour en arrière, V6.verw.2a** : avec la clé du domaine AUS, `registerNachfuehrung.js` ne lit rien et inscrit seul, comme avant.

## `vernetzung:frist_einheit_1217` (LOT 31, V6.netz.3 « frist.einheit »)

**AN** : `fristWirkt` convertit une Frist réglée dans une autre unité quand c'est exact (Tage ↔ Std.) ; l'onglet « Fristen » n'offre et n'enregistre que l'unité du catalogue pour un élément connu.

**AUS** (défaut) : comme avant ; une autre unité rend la valeur codée, l'écran offre les trois unités (même tableau).

**Retour en arrière** : clé absente. Aucune migration, rien n'est écrit en plus.

**Banc** (UTC et Europe/Berlin) : `src/modules/zwillingRegler/__tests__/frist-einheit-1217.test.js`.

## `vernetzung:autonomie_beleg_1217` (LOT 32, V6.netz.3 « autonomieMelden »)

**AN** : le clic sur une option d'exception du Leitstand (qui navigue seulement) n'est plus déclaré à `zwilling_autonomie_melden`.

**AUS** (défaut) : comme avant : déclaré « ausgefuehrt » / « korrigiert », sauf sous `hotfix:lesbar_1215`.

**Retour en arrière** : clé absente. Aucune migration.

**Banc** (UTC et Europe/Berlin) : `src/modules/zwillingRegler/__tests__/autonomie-beleg-1217.test.js`.

## V6.reprise : le plafond d'un pas = ce que le code permet (LOT 36 verw, LOTS 37–38 plan, LOT 39 terrain, LOT 40 res, LOT 41 komm, LOT 42 netz, LOT 43 geld, LOT 44 ln, LOT 45 projekte, LOT 46 notation)

Pas de nouvelle clé : chaque domaine reste sous sa clé `vernetzung:wirkung_<dom>_1217`. Comme verw est AN en prod, le LOT 36 entre en service avec sa mise en prod. Plan est AUS tant que la coordination ne le pose pas.

**AN** :
- Les pas qui ont une porte d'écriture reçoivent un exécuteur : jusqu'à 4 avec Rückgängig, sinon 3 avec Ja.
- Le niveau réglé du Regler reste celui d'aujourd'hui : c'est lui qui retient le Zwilling.
- verw : 15 gestes à 4, 25 à 3.
- plan (r1 + r2, LOTS 37–38) : 17 à 4, 23 à 3, 10 à 2 (brouillon) ; verw : 16 à 4 depuis le LOT 38 (Schreibrecht).
- terrain (LOT 39) : 2 à 4, 3 à 3, 1 à 2.
- res (LOT 40) : 14 à 4, 54 à 3, 26 à 2.
- komm (LOT 41) : 15 à 4, 23 à 3, 26 à 2.
- netz (LOT 42) : tous à 1, avec une raison structurelle (les commandes du Zwilling restent au Mensch).
- geld (LOT 43) : 14 à 4, 10 à 3, 7 à 2.
- ln (LOT 44) : 8 à 4, 14 à 3, 14 à 2 ; aucun calcul de paie touché.
- projekte (LOT 45) : 4 à 4, 3 à 3, 14 à 2 (objet de la vue ou identité de qui écrit : à relever avec V9b/V9c).
- notation (LOT 46) : 2 à 4, 1 à 3 ; les décisions sur une personne restent à 1 (Art. 22 DSGVO).
- Les plafonds restants ont une raison technique (Schreiber ou setters de la fenêtre, App.jsx ; pas de canal) ou légale (Art. 9 ; fait constaté sur place).

**AUS** : rien n'est chargé, comme avant.

**Retour en arrière** : la clé du domaine absente. Aucune migration.

**Bancs** (UTC et Europe/Berlin) :
- `src/lib/vernetzung/__tests__/wirkung-verw-reprise.test.js` ;
- `src/lib/vernetzung/__tests__/wirkung-plan-reprise.test.js` ;
- `src/lib/vernetzung/__tests__/wirkung-terrain-reprise.test.js` ;
- `src/lib/vernetzung/__tests__/wirkung-res-reprise.test.js` ;
- `src/lib/vernetzung/__tests__/wirkung-komm-reprise.test.js` ;
- `src/lib/vernetzung/__tests__/wirkung-netz-reprise.test.js` ;
- `src/lib/vernetzung/__tests__/wirkung-geld-reprise.test.js` ;
- `src/lib/vernetzung/__tests__/wirkung-ln-reprise.test.js` ;
- `src/lib/vernetzung/__tests__/wirkung-projekte-reprise.test.js` ;
- `src/lib/vernetzung/__tests__/wirkung-notation-reprise.test.js` ;
- `src/lib/vernetzung/__tests__/wirkung-v9a-admin-tuer.test.js` (V9a, clé `vernetzung:admin_tuer_1217`, fiche à part) ;
- `src/lib/vernetzung/__tests__/wirkung-v9c-ich.test.js` (V9c, clé `vernetzung:ich_1217`, fiche à part) ;
- `src/lib/vernetzung/__tests__/wirkung-v9b-objekt.test.js` (V9b, clé `vernetzung:entwurf_objekt_1217`, fiche à part).

## V6.lohn — LOT 54 « Lohn reliée » (18.12.2026), clé `vernetzung:wirkung_lohn_1217` (AUS)

Ordre de la Chefin : « tous les Abläufe reliés, paie comprise… quand on paramètre, ça doit fonctionner, même la paie ». Règle : aucun calcul de paie modifié.
- **Client** : `src/lib/vernetzung/wirkung/paie.js` (72 Abläufe du domaine lohn, 177 gestes, un par pas du catalogue) et `paieReprise.js` (35 exécuteurs qui appellent les portes EXISTANTES des écrans de la paie, chargées à la demande).
  - argent ou envoi (Freigabe, Abzug, Vorschuss, Sonderfall, AZK, Kondition, Monat schließen ou öffnen, Klärung, Büro-Stunden prüfen ou löschen) : **3, « nur nach Ja »**, jamais 4 sans Ja (34 gestes) ;
  - lecture et contrôle (Sperren der Freigabe prüfen) : **4** (1 geste) ;
  - porte qui prend un objet entier de l'écran (Kondition, Einstellung, Kalender, Export…) : **2**, Vorschlag (86 gestes) ;
  - **1** avec sa raison (56 gestes) : calcul du Lohnmotor (il tourne déjà seul), miroirs et gardes du serveur, ce que l'écran ouvert montre, gestes du Mitarbeiter ou de l'Einsatzleitung.
  - `lauf.js` : lohn rejoint les domaines (`wirkungAn("lohn")`) ; `stufe.js` : le plafond 0 « Schutz: Lohn » ne tient plus clé AN (source `lohnWirkung`) ; `ereignis.js` : une suite de paie part comme les autres clé AN.
- **Serveur** : migration `20261217202300_vernetzung_paie.sql` (+ inverse exact) : `vernetzung_wirkung_an` connaît lohn ; `vernetzung_stufe` lève le plafond 0 de la paie clé AN. Aucune donnée, aucun niveau changé : la Chefin règle la paie dans le Planspiel.
- **Clé AUS** : rien n'est enregistré, la paie reste à son plafond 0, l'app est identique.

## Ergänzung K-FICHES (compte 3, 19.12.2026)
**Empfehlung: an** — für jeden Bereich AUSSER lohn und projekte: vernetzung:wirkung_lohn_1217 und vernetzung:wirkung_projekte_1217 bleiben AUS (manuell, auf Wunsch des Chefs).
- **Rückweg** : Clé auf « aus » setzen oder entfernen — die App von vorher; siehe Abschnitt Retour/Rollback dieser Fiche.
- **Standardwerte** : Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.
- **Lohn/Projekte : manuell, auf Wunsch des Chefs.**

## P3-PROJEKT-AUTO (23.12.2026) : `vernetzung:wirkung_projekte_1217`, ce qui se passe à l'allumage

**Empfehlung: an**, après les migrations `20261223205000` (réservation de Z5-SERVER, obligatoire), `20261223421000` et `20261223422000` (niveaux).

**AN** (avec `concept:vernetzung_1217` et `vernetzung:ausfuehrer_1217`), dans une session du bureau qui a le droit « nachtrag » :
1. **Gemeldete Mehrleistung d'un projet connu → Nachtrag « erfasst » à 0 €** : ce que fait le bouton « Als Nachtrag erfassen ». Niveau 4 : annoncé dans « Aufträge des Zwillings », 24 h d'Einspruch, puis exécuté. Niveau 3 : après un Ja. Niveau 2 : proposition seule. Rückgängig : Nachtrag storniert et Mehrleistung de nouveau « gemeldet », refusé dès qu'une personne y a travaillé.
2. **Nachtrag « erfasst » avec montant et Nachweis → « in Prüfung »** : jamais seul, toujours après un Ja (niveau 3 au plus). Retour à la main : « zurück zu erfasst ».
3. **LV-Alarm d'un Los (une position au moins) → Nachtrag « erfasst » chiffré** (lot 2) : ce que fait le bouton « Nachtrag beantragen » de « LV & Lose », mêmes Positionen, même montant. Jamais seul, toujours après un Ja (niveau 3 au plus, migration `20261223422000`). Recalculé après le Ja : alarme éteinte ou Nachtrag déjà en cours → rien n'est écrit. Rien si une source n'est pas lue, si l'alarme ne porte que sur le budget, ou si le projet suit le Nachtrag-Modell. Un Nein vaut jusqu'au prochain Nachtrag de ce Los. Rückgängig : storniert, refusé dès qu'une personne y a travaillé.
4. **Un Nachtrag qui dort** (lot 3 ; genehmigt et pas abgerechnet depuis 7 jours, in Prüfung ou erfasst depuis 14 jours, la règle de l'écran) → une proposition « Nachtrag liegt: bitte weiterführen » dans « Aufträge des Zwillings ». Rien n'est écrit, aucune cloche. Verworfen → plus redit tant que l'état ne change pas. Une proposition déjà affichée reste jusqu'à « Verwerfen », même si le Nachtrag a avancé.
5. **Trois lignes « schau hier »** (lot 4, niveau 2, sans exécuteur) : Aushang en vigueur, publié ou changé il y a 3 à 30 jours, pas confirmé par tous (droit « anschlaege », migration `20261223423000`) ; Nachtrag avec montant, in Prüfung ou eingereicht, sans Nachweis ; Behinderung du Bautagebuch des 14 derniers jours, candidate à un Nachtrag (droits « nachtrag » et « baustellen », clé `n3:q2_reste_1213`). Aucun message à une personne, aucune écriture. La ligne ne porte ni nom, ni titre, ni texte, ni montant.
6. **La carte « Aufträge des Zwillings »** apparaît dans « Mein Zwilling » (page Fokus, clé `zwilling:mein_fokus_1208`, AN en production), avec les ordres des projets seulement : Ja, Nein, Einspruch, Verwerfen, Rückgängig. Avant, cette page ne la montrait pas : personne n'aurait pu s'opposer à temps.

**Ne se passe jamais** : envoi hors de l'app, montant posé sans Ja, einreichen, décision, facture, paie. Les suites d'un Ablauf fini laissent une ligne de journal, aucun ordre (au plus une proposition de Freigabe quand la fin nomme l'élément). Un brouillon incomplet ne crée aucun ordre. Freigabe pour l'Auftraggeber : proposition au plus.

**Un seul poste exécute** : l'ordre est réservé au serveur ; sans la migration `20261223205000`, même clé `fix:vernetzung_einmal_1223` éteinte, les ordres des projets restent « faellig » et rien n'est écrit.

**Rückweg** : clé absente → rien n'est lu ni créé. Un ordre déjà là qui arrive à échéance est marqué « Fehler » (geste inconnu) et n'écrit rien ; un Nachtrag déjà créé reste, il se storniert à la main.

**Bancs** : `src/__tests__/p3-projekt-auto-1223/`.

## Lohn (vernetzung:wirkung_lohn_1217), Nachtrag 23.12.2026 (Z4)
Sept départs lus dans la chaîne du mois (`wirkung/paieMonat1223.js`) : Abzug Kraftstoff, Abzug Fuhrpark, Vorschuss, Klärung, Freigabe de tous ceux qui sont prêts (3, « nach Ja ») ; Abschluss et DATEV (2, proposition). Un niveau réglé sur l'Ablauf décide s'ils partent ; sans réglage le serveur compte 1 et refuse, et le Lohn-Monat le dit (la Geschäftsführung l'y règle).
L'ordre porte le mois, un nombre et un numéro interne, ni nom ni montant. La personne qui a l'écran Lohn voit qui et combien à l'étape du Lohn-Monat (`zwilling:lohn_kette_1223`, exigée pour répondre) ; sans l'avoir vu, pas de Ja.
Rückweg : clé absente → aucun départ, la paie garde son plafond 0.

## Lohn, Nachtrag 25.12.2026 (Z4) : la paie se règle à tous les niveaux
Ordre du Chef (25.12., 14:55 et 15:20) : par standard rien ne part seul, mais tout se règle, automatique compris. Il remplace pour la paie le « bleiben AUS » du 19.12. ci-dessus.
- **Standard** : 3, « nach Ja » (« Vorbereiten lassen »). Un 4 hérité reste une question (`nurVorschlag1225.js`, 20261224020700).
- **4 posé exprès** sur l'Ablauf : Abzug Kraftstoff, Abzug Fuhrpark, Vorschuss, geklärter Fall, Lohn freigeben, Monat abschließen. Annoncé 24 heures dans le Lohn-Monat et sous « Angekündigt » chez qui a la paie, avec « Nicht machen » ; ensuite fait dans la première session qui a le droit, au nom « Zwilling » ; « Rückgängig » en un appui. Juste avant d'écrire, le mois est relu : si ce n'est plus exactement cela, rien n'est écrit.
- **Où régler** : Lohn-Monat (Leitwerk, « Entscheidungen & Abläufe »), « Was der Zwilling im Lohn darf » : « Nur zeigen », « Nach meinem Ja », « Selbst » ; aussi par Ablauf dans « Ketten ». Qui règle : inchangé.
- **Jamais seul** : Lexoffice ; la validation des heures d'un autre (Vier Augen) ; la Datei für DATEV, qui se pose sur l'appareil de la personne qui la crée.
- **Banc monté** : `scripts/dossier-1225/lohnselbst.mjs`.
