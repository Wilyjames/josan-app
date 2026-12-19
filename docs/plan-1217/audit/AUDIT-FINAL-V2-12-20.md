# AUDIT FINAL V2 — concept §12–§20 (fenêtre DOSSIER, 19.12.2026, ordre du Chef)

Concept : `docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md` l. 878–1800. Pendant de `AUDIT-FINAL-V2.md` (C, §00–§11) : même
gabarit, mêmes états et classes (voir les « Références » de C). États : **prod** = code dans 89ca6594d4 ET clé an ; **prod (AUS)** =
code en prod, clé absente ; **pose m** = e1543740a3 ; **pose n** = pose-1218-n-essai 2dabda9b7e (+ branches non fusionnées, nommées) ;
**fehlt**. Suffixe « · écran fehlt » : moteur sans appelant dans ansicht/, components/ ni aucun .jsx (git grep). Classes : OUBLI (rien),
ERREUR (fait ou dit autre chose), MANQUE (partiel, dont moteur sans écran), LANGUE. Les audits du compte 2 sont cités, pas refaits ;
ceux à échelle inverse (AUDIT-09-10, AUDIT-10-1-10-2-16-5, AUDIT-10-5-12) sont reclassés, classe d'origine entre parenthèses.
Aucun code ; aucune paie ouverte. Livré par tranches (PRÊT par tranche) :

| Tranche | § | État |
|---|---|---|
| T1 | §12, §13, §14 | à venir |
| T2 | §15, §16 | **livrée** (ci-dessous) |
| T3 | §17, §18, §19, §20 | à venir |

# AUDIT FINAL V2 — tranche T2 : §15 (apprentissage, Josan-Assistent) et §16 (architecture de transition)

Concept : `docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md`, l. 1111–1183 (§15) et l. 1184–1292 (§16), lu sur
`reprise/pose-1218-n-essai`. Lecture seule, le 19.12.2026 : aucun code, aucune migration, aucune clé, aucun commit. La paie
n'a été ni ouverte ni cherchée. Les recherches `git grep` excluent `lohn*`, `AbwesenheitenView.jsx`, `src/lib/woche.js` et
`vertretungQuelle.js`.

## Références

| Quoi | Où | sha |
|---|---|---|
| **Prod** (code) | tête déployée citée par COORD ; elle contient la pose k `84201a787f` et la pose l `975579de5c` (`git merge-base --is-ancestor`) | `89ca6594d4` |
| Clés en prod | `docs/plan-1217/einstellung/read_from-prod.json` (`reprise/plan-1217`), relevé du 18.12 à 21:48 Berlin. `fix:v2_geld_sicht_1218` a été allumée ensuite (22:19Z, selon AUDIT-FINAL-V2) | — |
| Migrations en prod | `supabase/baseline/manifest-produktion.json` sur `89ca6594d4` (lu le 18.12 à 19:28Z), dernière `20261218160000` | — |
| **Pose m** | `reprise/pose-1218-m` | `e1543740a3` |
| **Pose n** (essai) | `reprise/pose-1218-n-essai` | `2dabda9b7e` |
| Branches non fusionnées, regardées une par une (diff contre l'essai) | `rouges-403` 17df74ae46, `raccord-zwei-tabs-c1` 3f245fef9b, `dossier-r6-zwei-tabs` 50213c418f, `dossier-c2-patchs` da0351a8bd, `dossier-c2-patchs-n` 00702d4079, `dossier-rouges-n` c4631e4c39, `b-projekte-deckel` 48e8da908d, `raccord-c2-patchs-js` 8c66c4ccd0, `wochenplan-gleichzeitig` b688ca6796, `fuhrpark-gleichzeitig` d195cd1653, `start-rpc` b70495d079, `c-probe-fix` 4aa7b552bd, `planspiel3-sicht-ma` 65dd1c8023, `planspiel2-signale-szene` 32efa4d44d | — |
| ÉTUDE-2 (état au 18.12 vers 16 h) | `docs/plan-1217/etude-v2/ETUDE-2-concept-878-1800.md`, `reprise/etude-v2-2-1218`, E2-216…E2-351 | `ea861c1ee8` |
| Audits du compte 1 et du compte 2 cités (pas refaits) | AUDIT-14-15 (F26), AUDIT-16 (V2, + G5, F30), AUDIT-10-1-10-2-16-5 (QUELLEN, **échelle inverse**, reclassée ci-dessous), V2-RACCORD-16-6-ausfuehrer, AUDIT-19 : tous sur la pose n ; AUDIT-RESTE-C2, F50-403-pose-n : `reprise/c2-403-c2-1219` `7d1e2cfca2` ; ZWEI-TABS-C1 : `reprise/c2-zwei-tabs-c1-1219` `bc79c01fcf` ; PRETS.md : `reprise/c2-controle-pose-n-1219` `ef7fd5e623` ; AUDIT-REVUE-1219 : `reprise/c2-audit-revue-1219` `3d5b0e770f` | — |

**États.**
- **prod** : le code est dans `89ca6594d4` et la clé y est « an ».
- **prod (AUS)** : le code est en prod, la clé est absente.
- **pose m**, **pose n** : le code est dans cette pose, clé AUS. « pose n+ » désigne une branche non fusionnée, nommée dans la ligne.
- **fehlt** : ni code ni branche.
- **· écran fehlt** : seul le moteur existe ; aucun fichier sous `ansicht/` ou `components/`, et aucun `.jsx`, ne l'appelle (vérifié par `git grep` sur `2dabda9b7e`, sans les `__tests__`).

**Classes.**
- **OK** : l'exigence est tenue.
- **OUBLI** : rien n'existe.
- **ERREUR** : le code fait ou dit autre chose que le concept.
- **MANQUE** : partiel, y compris un moteur sans écran.
- **LANGUE** : texte non allemand ou mal formé à l'écran.

---

## §15 · L'apprentissage et Josan-Assistent (l. 1111–1183)

**Corrections existantes.**

| Branche | sha | Clé | Contenu | Où |
|---|---|---|---|---|
| `reprise/c2-audit-14-15-1219` | `7f773f1b30` | `concept:v2_audit_14_15_1219` | `rahmenZeilen.js`, `variantenVerlauf.js`, `konfliktAlternative.js` | pose n seulement |
| `reprise/c2-lernen-1219` | `5923740ce6` | — | `gedaechtnis/voreinstellung.js` | pose n |
| R9 (fenêtre V2) | — | `concept:v2_assistent_1218`, `concept:v2_ergebnis_1218` | Assistent et Ergebniskontrolle | code en prod, clés absentes |

Aucune clé de ces corrections n'est « an » en prod (`read_from-prod.json`). `concept:v2_audit_14_15_1219` ne figure dans **aucun**
`docs/plan-1217/allumage-pose-*.md`.

Audits cités : AUDIT-14-15 (pose l `6a43136fc0`), E-15.2, E-15.3a, E-15.3b, E-15.3c, E-15.3d ; AUDIT-RESTE-C2 n° 35–39 (`7d1e2cfca2`).
AUDIT-REVUE-1219 l. 80-81 : `kontextBehalten` a été **refusé** (fichier épinglé) et `voreinstellung` a été **différé** à la pose n.

| Id | Exigence (ligne du concept) | Classe | Ce qui est livré (fichier:ligne, branche sha, clé) | État | Propriétaire |
|---|---|---|---|---|---|
| 15-01 | l. 1115 « rapprocher les éléments de preuve plutôt que créer plusieurs historiques indépendants » | MANQUE | `gedaechtnis/beweis.js` relie dossier, acte et résultat (moteur). Le dossier stocké R6 et ses mesures existent : migrations `20261218490000`, `20261218540100` (pose m). Mais l'écran Ergebniskontrolle ne les lit pas : `ansicht/ergebnis/beispiel.js:3-5` dit « aucun lecteur réel n'existe encore pour la chaîne hebdomadaire, les dossiers de décision ni les transports », et en données réelles chaque bloc affiche « nicht gelesen ». `beispiel.js` n'importe pas `dossier/speicher.js` (`git grep`). | prod (AUS) · écran sur copie seulement | V2 + DOSSIER |
| 15-02 | l. 1117-1124 six niveaux de preuve et leurs formulations | OK | `beweis.js:16-21` (de « Vorschlag angesehen » à « Wirtschaftliches Ergebnis ») ; affichés dans `V2Ergebniskontrolle.jsx` ① (clé `concept:v2_ergebnis_1218`) | prod (AUS) | V2 |
| 15-03 | l. 1126 exemple 75 / 39 / 8 → 28 ouvertes, 47 mesurées, aucune attribution | OK | `V2Ergebniskontrolle.jsx:4-5` (« 47 Std. besser · 28 Std. offen » sans attribution) ; `beweis.js:76` (`zugeschriebenMinuten` = l'effet estimé seulement, jamais les réponses observées) | prod (AUS) | V2 |
| 15-04 | l. 1132-1140 Q6 : +1 faux, −1 sur les paires alignées ; un tiret ≠ un zéro mesuré | OK | V2 : `wochen.js:9-10`. V1 : `hotfix:wirkung_datum_1215` AN (ÉTUDE-2 E2-229 à E2-232) | prod | V2 |
| 15-05 | l. 1144 lundi ISO avec l'année, périmètre, maillon, **définition et dénominateur** | MANQUE | La clé de semaine porte le lundi, la KW et le périmètre (`wochen.js:32-37`). La chaîne réelle n'a qu'un périmètre, « betrieb » (`wochen.js:28`). La définition et le dénominateur ne sont comparés que si l'appelant les fournit (`wochenLauf.js:67` `populationWechsel`) ; aucune source réelle ne les fournit. | prod (AUS) | V2 |
| 15-06 | l. 1144 contrôler les changements de site, de population et de méthode | MANQUE | `wochenLauf.js:67` `populationWechsel`, `wochenLauf.js:28` (version de méthode). Aucun lecteur réel de `zwilling_kette_woche` n'est branché (15-01). | prod (AUS) · écran sur copie seulement | V2 |
| 15-07 | l. 1145 jointure semaine + périmètre, paires incomplètes écartées, zéros gardés, exclusions expliquées, révisions traitées | OK | `wochen.js:43-60` (révisions), `:85` (`ausgeschlossen` avec `grund`) | prod (moteur) | V2 |
| 15-08 | l. 1146 minimum 4 sur les paires alignées, seuil 0,50, 12 semaines ; série constante → « nicht messbar » | OK | `wochen.js:10`, `:25-26` | prod (moteur) | V2 |
| 15-09 | l. 1147 retirer le signal positif ; « 4 semaines communes sur 6 · association négative · échantillon limité » | MANQUE | V2 : rendu à part (`wochen.js:171`), affiché seulement sur la copie. V1 (`WirktAuf`, en prod) ne montre aucune association négative : ÉTUDE-2 E2-242, noté « pas maintenant » (PRETS.md l. 54, `ef7fd5e623`). | prod (AUS) | V2 |
| 15-10 | l. 1147 quatre paires ne justifient aucun changement autonome de seuil | MANQUE | V2 : `autonomErlaubt: false` (`lektion.js:61`). V1 niveau 5 : garde « ≥ N paires » absente selon ÉTUDE-2 E2-243 (« pas maintenant ») ; **non revérifié ici**. | prod (moteur V2) | V2 / SELBST |
| 15-11 | l. 1148 un décalage d'une semaine est testé comme hypothèse annoncée avant le calcul, à part | OK | `wochenLauf.js:53` `versatzHypothese` (`angekuendigt` d'abord, `hauptergebnisUnveraendert`) | prod (AUS) · écran sur copie | V2 |
| 15-12 | l. 1148 relier chaque pièce à sa semaine de prestation ; garder la date de réception pour mesurer les délais | OUBLI | Aucun lecteur de LN ou de justificatifs dans `gedaechtnis/` (`git grep` sur Lieferschein, Leistungswoche, Eingang : 0). ÉTUDE-2 E2-245 « PAS FAIT », toujours vrai. | fehlt | V2 + QUELLEN |
| 15-13 | l. 1149 recalculer avec une version de méthode, suggestions à réexaminer, ancienne trace, responsable prévenu | MANQUE | `wochenLauf.js:28` (version, `zuPruefen`, signal au responsable seulement si une décision ouverte s'en sert) ; type de signal `lektion_revision` (`signale1216/signalPlan.js:380`). Rien ne tourne sur l'historique réel (15-01). | prod (AUS) · écran sur copie | V2 |
| 15-14 | l. 1149 une association seule ne justifie aucune attribution causale | OK | `beweis.js:76` ; textes « hängt zusammen mit » (V1, ÉTUDE-2 E2-248) | prod | V2 |
| 15-15 | l. 1153 dix champs de la leçon, dispersion d'une durée, non-clôturés ≠ succès | OK | `lektion.js:20`, `:33` (« nicht abgeschlossen » exclu), `:40` (p10/p90, `streuung` si ≥ 5 cas) | prod (moteur) | V2 |
| 15-16 | l. 1153 la leçon est conservée (révision, responsable) | MANQUE | Aucune table de leçons (`git grep -i lektion supabase/migrations` : 0). Les valeurs par défaut (`gedaechtnis/voreinstellung.js`, `c2-lernen` `5923740ce6`) ne sont importées nulle part (E-15.2, AUDIT-RESTE-C2 n° 35). | pose n · écran fehlt | V2 + compte 2 |
| 15-17 | l. 1155 départs de nuit par plage, type de site et transport ; contrôle de la charge ; aucun groupe témoin artificiel | MANQUE | `lektionPruefung.js:21`, `:25`, `:34` `lastKontrolle`, `:57` `nachtAbfahrtLektion`. Sans données de transport : « nicht gelesen » (en-tête l. 10). Affiché seulement sur la copie (`beispiel.js`). | prod (AUS) · écran sur copie | V2 + TERRAIN (transport) |
| 15-18 | l. 1157 seuil rejoué sur l'historique puis observé ; adoption selon les niveaux ; ancienne valeur gardée | MANQUE | `lektion.js:55-61` `schwelleAnpassen`. Aucun appelant hors `lektion.js` (`git grep`). Non relié au niveau 5. | prod (moteur) · écran fehlt | V2 / SELBST |
| 15-19 | l. 1161-1168 six demandes reconnues, avec le calcul attendu nommé | OK | `gedaechtnis/assistent.js:19-26` `FRAGETYPEN` | prod (AUS) | RACCORD |
| 15-20 | l. 1163-1168 chaque type reçoit son calcul (engagements concurrents, même population, options qui expirent, retrait du conducteur, suite d'une décision) | MANQUE | `anschluss/assistent.js:61-66` : seuls `investition` et « einstellen » ont un calcul propre. Les cinq autres types retombent sur la réponse de la semaine (`:67-80`). E-15.3b, toujours ouvert sur la pose n. | prod (AUS) | RACCORD |
| 15-21 | l. 1163 « coût connu et validité de l'option » | OUBLI | Aucun coût ni validité d'option dans la réponse. Seul « Kosten nicht gemessen » apparaît, pour le type investissement (`anschluss/assistent.js:65`). Dépend des prix (décision Chefin, LISTE-RESTE §H). | fehlt | RACCORD + décision Chefin |
| 15-22 | l. 1168 « Que s'est-il passé après ma décision ? » → exécution, résultat, incertitude, suites | MANQUE | `gedaechtnis/assistent.js:82` `nachEntscheidungAntworten` : aucun appelant (`git grep`). Le dossier stocké existe pourtant dans la pose m (`dossier/speicher.js` `dossierLesen`). | pose m (support) · écran fehlt | RACCORD + DOSSIER |
| 15-23 | l. 1170 afficher la date, le périmètre, la source, le calcul, les données manquantes et l'action proposée | MANQUE | Le cadre est calculé (`anschluss/assistent.js:70-74`, `rahmen`), mais `AssistentFrage.jsx` ne le montre pas (0 occurrence de « rahmen »). Le correctif `gedaechtnis/rahmenZeilen.js` `mitRahmen` (`c2-audit-14-15` `7f773f1b30`) n'a aucun appelant. E-15.3a. | prod (AUS) ; correctif pose n · écran fehlt | RACCORD |
| 15-24 | l. 1170 le moteur produit les chiffres ; l'assistant prépare un exercice | MANQUE | Seuls les chiffres de source « motor » sont gardés (`gedaechtnis/assistent.js:51`). Le lien vers un exercice sur copie (`ZIEL_UEBUNG`) n'existe que pour « einstellen » avec l'intention « uebung » (`anschluss/assistent.js:89`), pas pour les cinq autres types. | prod (AUS) | RACCORD |
| 15-25 | l. 1172 question, exercice et application sont trois intentions distinctes | OK | `gedaechtnis/assistent.js:31-36` ; utilisé par `anschluss/assistent.js:38`, `:76` | prod (AUS) | RACCORD |
| 15-26 | l. 1172 avant tout geste réel, le même circuit d'autorisation que dans l'écran métier | ERREUR | L'en-tête de `anschluss/assistent.js:8-9` dit qu'une demande d'action reçoit `anwendungPruefen`. Elle ne l'est jamais : la seule occurrence est ce commentaire (`git grep`). La réponse dit toujours « Ausführen kann ich das nicht » (`:76`), donc aucun geste ne part. `anwendungPruefen` utiliserait d'ailleurs `gesteZulaessig` (V2), et non le circuit réel de la Vernetzung (ÉTUDE-2 E2-270). | prod (AUS) | RACCORD |
| 15-27 | l. 1172 l'assistant ne crée ni disponibilité, ni qualification, ni prix absent | OK | `gedaechtnis/assistent.js:51-52` ; `anschluss/assistent.js:39` (« solange ist kein Verdikt „bereit“ ») | prod (AUS) | RACCORD |
| 15-28 | l. 1172 une nouvelle question ne garde le contexte que pour les objets encore autorisés | MANQUE (orig. OUBLI, E-15.3c) | `gedaechtnis/assistent.js:74` `kontextBehalten` : aucun appelant. Le correctif a été **refusé** (fichier épinglé, AUDIT-REVUE-1219 l. 80). | prod (moteur) · écran fehlt | COORD (épingle) |
| 15-29 | l. 1176 « déficit estimé de 53 journées-personnes par fonction », six postes contrôlés par bloc | MANQUE | `gedaechtnis/einstellen.js:40-53` attend `welt.deckung`. L'hôte de l'Assistent ne le fournit jamais : 0 occurrence de « deckung » transmise dans `src/lib/assistent` ou `src/modules/assistent`. En données réelles, la réponse dit donc toujours « Deckung je Funktion (Personentage) nicht gelesen » (`einstellen.js:42`) et jamais le déficit. | prod (AUS) | RACCORD |
| 15-30 | l. 1178 le bouton ouvre le contrôle commun **avec la semaine sélectionnée** | MANQUE | `einstellen.js:24` `ZIEL_GEMEINSAM = { view: "plan", anker: "v2.dossier.172" }` : aucune semaine transmise | prod (AUS) | RACCORD |
| 15-31 | l. 1178 dates et fonctions qui justifient chaque renfort, hypothèses de disponibilité, solutions déjà testées | OK | `einstellen.js:58` (« Begründet Verstärkung: Tag · Baustelle · fehlt … »), `:59` (« Annahme: … »), `:60` (« Schon geprüft (Kopie) ») | prod (AUS) | RACCORD |
| 15-32 | l. 1178 la conclusion sur un besoin durable reste ouverte **seulement** si les semaines suivantes sont illisibles | MANQUE | `anschluss/assistent.js:88` passe `folgewochen: null` : la conclusion reste toujours ouverte, même quand les semaines suivantes sont lues. E-15.3d. | prod (AUS) | RACCORD |

---

## §16 · L'architecture de transition (l. 1184–1292)

**Corrections existantes.**

| Branche | sha | Clé | Contenu | Où |
|---|---|---|---|---|
| AUDIT-16 B1/B2 | — | `concept:v2_audit16_1218` | `anschluss/audit16.js` | pose m ; aucun document d'allumage |
| G5 | — | `concept:v2_vertraege_echt_1218` | `anschluss/vertragEcht.js` | pose n ; `allumage-pose-n.md` § 4 |
| F30 compte 2 | `cc7122dbab` (selon `allumage-pose-n.md` l. 20) | `concept:v2_ressource_rueckkehr_1219` | `ressourcen/rueckkehr.js` | pose n |
| R6 (DOSSIER) | — | `concept:v2_dossier_1218` | `dossier/speicher.js`, migration `20261218490000` | pose m |
| Lot E | — | `concept:v2_ausfuehrung_1218` | `ansicht/ausfuehrung/V2Ausfuehrung.jsx` | pose m |
| G3 | — | `v2audit:g3_messung_1218` | mesures du dossier | pose m |
| G7 | — | `v2audit:g7_vorpruefung_1218` | relecture avant décision | pose n |
| PERF-LAUF | — | `perf:lauf_worker_1218` | `anschluss/laufHintergrund.js` | pose m ; aucun document d'allumage |
| Raccord 19 du compte 2 | `9c68d4e0bc` (`c2-raccords-c1-1219`) | `concept:v2_neuberechnen_1219` | — | **nulle part** : `neuBewertungMerken` 0 dans la pose n |
| Deux onglets | voir 16-50 | `fix:v2_dossier_zwei_tabs_1218` et autres | — | pose n+ |

**16.5 (fenêtre QUELLEN).** `fix:v2_geld_sicht_1218` (`reprise/fix-geld-sicht-1218` `9d602cf4fd`) est la seule correction
d'audit en prod et allumée. AUDIT-10-1-10-2-16-5 emploie l'**échelle inverse** (OUBLI ↔ MANQUE) : ses verdicts sont reclassés
ci-dessous, avec la classe d'origine entre parenthèses.

Audits cités : AUDIT-16, V2-RACCORD-16-6-ausfuehrer, ZWEI-TABS-C1 (`bc79c01fcf`), PRETS.md C2-ARCHI et C2-RUECKWEG (`ef7fd5e623`).

| Id | Exigence (ligne du concept) | Classe | Ce qui est livré (fichier:ligne, branche sha, clé) | État | Propriétaire |
|---|---|---|---|---|---|
| 16-01 | l. 1186 responsabilités, choix du stockage et du calcul ouverts | OK | Choix tranché et écrit : calcul dans le navigateur, avec Worker (16-22) ; dossier stocké dans l'ordre de la Vernetzung (LISTE-RESTE-V2 §H « tranché ») | — | COORD |
| 16-02 | l. 1191-1193 modules et événements → lecture datée et provenance | OK | `anschluss/lesen.js`, `quellen.js` (« gelesen » / « nicht gelesen », version par source) ; `concept:v2_echte_daten_1217` absente en prod | prod (AUS) | RACCORD |
| 16-03 | l. 1195 objets et relations temporelles ← file commune et historique | MANQUE | Aucune lecture de `zwilling_fakten` ni de `lib/verlauf` dans `src/modules/v2` : seulement des commentaires (`anschluss/l1.js:6`, `propagation/audit1218.js:8,23`) ; `lib/verlauf` : 0 | fehlt (branchement) | TERRAIN (L1) |
| 16-04 | l. 1197-1201 état constaté et variantes isolées | OK | `anschluss/echt.js` (`lauf`, un calcul par version) ; `zeit/vertraege.js:20-24` (une copie n'écrit pas) | prod (AUS) | V2 |
| 16-05 | l. 1203 mêmes règles métier (pas de copie divergente) | OK | Règles injectées ; banc d'égalité `ressourcen/__tests__/zuteilung-gleich-1218.test.js` (pose m ; il ferme l'OUBLI d'AUDIT-16) et banc des constantes de `tore.js` | pose m | V2 |
| 16-06 | l. 1205-1207 faisabilité → **dossier et choix sous autorisation** → opérations métier existantes | MANQUE | Le dossier stocké et sa porte unique existent : `dossier/speicher.js:8-12` (le choix passe par `stufeHandeln` de la Vernetzung, clé d'ordre `v2dossier:<id>:<option>`), migration `20261218490000`. Mais **aucun écran ne crée ni ne décide un dossier** : `dossierSpeichern`, `entscheiden` et `vorpruefen` n'ont aucun appelant sur la pose n ni sur les branches non fusionnées (`git grep`). ZWEI-TABS-C1 le confirme : « aucun écran de la pose m n'appelle `entscheiden` ». `V2Ausfuehrung.jsx:20` ne fait que lire. | pose m · écran fehlt | DOSSIER + RACCORD |
| 16-07 | l. 1209 relecture et mesure du résultat | MANQUE | Mesure sur le dossier : `V2Ausfuehrung.jsx:20` `messungErfassen` (clé `v2audit:g3_messung_1218`, pose m). Ergebniskontrolle lit la copie seulement (15-01). | pose m | DOSSIER + V2 |
| 16-08 | l. 1216 état daté et explicite des lecteurs, réponse absente comprise | OK | `anschluss/lesen.js` (« nicht gelesen », jamais un vide) ; pour `zwilling_fakten`, voir 16-03 | prod (AUS) | RACCORD |
| 16-09 | l. 1217 / l. 1233 identité stable du besoin, volume ferme, période, validité, nature de la source ; engagement avec projet, poste, échéance, priorité, état commercial | MANQUE | `anschluss/vertragEcht.js` (G5, pose n) : `nachfrage`, `prioritaet`, `kommerziell`, `projekt`, `frist` et `volumen` sont « nicht erfasst » sur chaque engagement réel (AUDIT-16, suite G5). `projekte` et `projektierung` ne sont pas lus (`git grep projektierung` dans `anschluss/` : 0). | pose n | V2 + QUELLEN |
| 16-10 | l. 1218 affectation globale des candidats admissibles, avec motifs d'exclusion | OK | `personal/motor.js` ; données réelles via `anschluss/echt.js` | prod (AUS) | V2 |
| 16-11 | l. 1219 / l. 1234 / l. 1270 capacités par intervalle **et disponibilité après restitution / date de réemploi** | MANQUE | Ressources réelles par Schicht : `anschluss/gesamtEcht.js:1-14` (lot 4f). Remise en service : `anschluss/audit16.js` `slotBelegung` (pose m) et `ressourcen/rueckkehr.js` `rueckkehrErkennen` / `mitRueckkehr` (pose n), mais **aucun appelant** hors de leur fichier (`git grep`). `allumage-pose-n.md` l. 39 : « aucun écran ne l'importe encore ». | pose n · écran fehlt | V2 + TERRAIN |
| 16-12 | l. 1220 référence commune, contrefactuel, comparaison nette, recherche par objectif | OK | `zeit/vertraege.js` `gleicheBasis`, `ziel/suche.js`, `ziel/varianten.js` ; écran Vergleich | prod (AUS) | V2 |
| 16-13 | l. 1221 populations mesurées, échéances, dédoublonnage des unités exposées | OK | `l0/messung.js`, `zeit/ketteWoche.js`, `gedaechtnis/nachspielen.js` (AUDIT-16 « Couvert ») | prod (AUS) | V2 |
| 16-14 | l. 1222 plan de gestes ordonnés et suivi du résultat, **sans dupliquer les exécuteurs** | MANQUE | L'exécuteur unique est la Vernetzung (`src/lib/vernetzung/ausfuehren.js`, `vernetzung:ausfuehrer_1217` « an » en prod). `V2Ausfuehrung.jsx:19` n'utilise que `jaSagen`, `neinSagen` et `rueckgaengigMachen`. Le moteur V2 `ausfuehrung/ausfuehren.js` reste dans le code **sans appelant** : aucun import hors de son dossier, seul un banc l'exécute (16-38). Le plan de gestes V2 n'atteint jamais la Vernetzung (16-06). | prod (Vernetzung) ; V2 pose m · écran fehlt | DOSSIER + RACCORD |
| 16-15 | l. 1223 références entre décision, opération réalisée, quantité et preuve économique | MANQUE | `gedaechtnis/wirtschaft.js` (moteur, aucune facture lue) ; le lien dossier ↔ ordre existe (`zwilling_entscheidung_entscheiden(…, p_auftrag_id)`, migration `20261218490000`) ; aucun lien avec la Statistik ni le LN | pose m (lien) | DOSSIER + QUELLEN |
| 16-16 | l. 1227 pas de migration automatique ; réutiliser les attributs natifs | OK | `zeit/vertraege.js` en mémoire. Les tables R6 (`20261218490000` et suivantes) résultent d'une décision explicite (§H), pas d'une migration automatique des contrats. | — | V2 |
| 16-17 | l. 1231-1238 champs indispensables des huit ensembles, contrôlés sur les vrais objets | MANQUE | Champs complets au moteur : `anschluss/audit16.js` `vertragPruefen` (B1, pose m, `concept:v2_audit16_1218`). Sur les vrais appelants, seuls Fait et Engagement passent par le contrat (`vertragEcht.js` dans `lage.js:15`, pose n) ; Relation, Créneau, Scénario, Décision et Mesure n'y passent jamais (AUDIT-16 « Vue d'ensemble 16.3 »). | pose m / pose n | V2 |
| 16-18 | l. 1236 la synthèse se réconcilie avec le détail (coûts compris) | OK | `ansicht/vergleich.js` `abgleich` (G5, `concept:v2_vertraege_echt_1218`) | pose n | V2 |
| 16-19 | l. 1237 une opération reçue deux fois ne produit pas deux effets | OK | `zwilling_auftraege.schluessel` est `not null unique` (`20261217120400:22`, RELECTURE-C1-POSE-M l. 49) ; clé déterministe `v2dossier:` (`speicher.js`) | prod | DOSSIER |
| 16-20 | l. 1238 les nouvelles observations complètent la trace sans réécrire la prévision | OK | Mesures en insertion seule : `zwilling_entscheidung_messungen` (`20261218540100:80`) ; `messungErgaenzen` (`vertraege.js`) | pose m | DOSSIER |
| 16-21 | l. 1242 calculs locaux sur les éléments autorisés ; contrôle final par la voie métier | OK | `anschluss/echt.js` (état déjà chargé) ; porte serveur de la Vernetzung | prod (AUS) | V2 |
| 16-22 | l. 1242 les calculs volumineux ne bloquent pas la navigation | OK | `anschluss/laufHintergrund.js:2-21` (Worker, `perf:lauf_worker_1218`) ; mesure dans la fiche `perf-lauf-worker-1218.md:10-17` : plus longue tâche 893 → 0 ms (voll) et 3109 → 157 ms (gross). La clé n'est dans **aucun** `allumage-pose-*.md`. | pose m | V2 (PERF) |
| 16-23 | l. 1244 ne recalculer que les objets potentiellement modifiés | MANQUE | Réutilisation par version : oui (cache `echt.js`). Recalcul partiel : non (AUDIT-16 G2). `aenderungenErkennen` et `invalidierung` ne servent qu'à l'affichage (`anschluss/seitSimulation.js:10`). | pose m (partiel) | V2 |
| 16-24 | l. 1245 élargir aux sites qui partagent une ressource ; un filtre d'écran ne masque pas un conflit | OK | `anschluss/lage.js:9-10` (calcul sur la semaine entière, filtre après coup) | prod (AUS) | V2 |
| 16-25 | l. 1246 ignorer le résultat tardif ; identifiant de calcul et version de la base | OK | `anschluss/rechnen.js` (`neueAnfrage`, `rechnungsId`) ; `lage.js` `kopf.basis` (AUDIT-16) | prod (AUS) | V2 |
| 16-26 | l. 1247 interruption, progression, réponse partielle qualifiée | OK | `anschluss/Fortschritt.jsx` (« n von m », « Abbrechen », « Teilergebnis ») | prod (AUS) | V2 |
| 16-27 | l. 1248 médiane et p95 sur un jeu représentatif ; < 300 ms local ; premier résultat < 5 s sur le petit exercice du ch. 09 | MANQUE | Mesures Node (`MESSUNG-16-4`) et Chromium CPU ×1/×4 (fiche perf l. 10-17) : premier résultat gross 2,7 s. **Aucune mesure sur téléphone** ; le petit exercice du ch. 09 n'est pas nommé comme jeu de mesure. | pose m | V2 (PERF) |
| 16-28 | l. 1252 ressource engagée sur un site invisible → « indisponible sur ce créneau », sans site ni personne | MANQUE (orig. MANQUE, échelle inverse) | `propagation/sichtbarkeit.js:56-71` sait le faire, mais aucun écran ne l'appelle. L'app n'a **aucun périmètre par chantier** : `anschluss/sicht.js` filtre par domaine (AUDIT-10-1-10-2-16-5 n° 9 ; décision H attendue). | prod (moteur) · écran fehlt | QUELLEN + décision |
| 16-29 | l. 1252 « à vérifier » si aucun service autorisé ne peut vérifier le conflit | MANQUE | `sichtbarkeit.js:69` (`zu_bestaetigen`), sans appelant à l'écran | prod (moteur) · écran fehlt | QUELLEN |
| 16-30 | l. 1254 scénarios, comparaisons, exports, assistant, historique et notifications : même périmètre | MANQUE (orig. OUBLI, échelle inverse) | Écrans, Meine Signale et Josan : porte `anschluss/sicht.js` (prod, AUS). `fuerKanal` n'a aucun appelant hors `sichtbarkeit.js` (`git grep`). Historique (`ansicht/ergebnis`) : ne passe pas par `sicht.js`. | prod (AUS) partiel | QUELLEN |
| 16-31 | l. 1254 vérifier l'habilitation au chargement, à la relecture du dossier et à l'exécution | MANQUE | Chargement : `sicht.js`. Exécution : `ausfuehrung/tore.js:70` et porte serveur de la Vernetzung. Relecture du dossier stocké : droits de `zwilling_entscheidungen_lesen` (`20261218490000:210`) **non relus ici** (non vérifié) ; garde bureau F50 dans `dossier-c2-patchs-n-1218` `00702d4079` (pose n+). | pose m / pose n+ | DOSSIER + QUELLEN |
| 16-32 | l. 1254 la fin d'une suppléance s'applique aux liens enregistrés | MANQUE (orig. MANQUE (preuve)) | `warum/adresse.js:35` réévalue au moment d'ouvrir ; `autonomie/zulaessigkeit.js:128` (`delegationBis`) ; banc `recette/__tests__/r30-relais-1218.test.js:60` (pose m) teste `leseZugriff` sur une suppléance expirée. Aucun banc ne couvre un lien enregistré vers un dossier stocké. | pose m | QUELLEN |
| 16-33 | l. 1256 analyse économique sur agrégats autorisés ; un écart portant sur une seule personne ne révèle ni paie ni motif | MANQUE | `fix:v2_geld_sicht_1218` : aucun montant hors `GELD_PROFILE`, à toute profondeur (`sicht.js:31-34`) — prod, allumée. `aggregat` (≥ 3 éléments) n'est appelé que par `propagation/geldAuftrag.js`, qu'aucun fichier n'importe. | prod (en partie) | QUELLEN |
| 16-34 | l. 1250 audit (journal des lectures) | MANQUE | `sichtbarkeit.js` `auditEintrag` : jamais appelé ni écrit (`git grep`) | prod (moteur) · écran fehlt | QUELLEN |
| 16-35 | l. 1260 règles dans leurs modules, adaptateurs de lecture, calculs purs sur données fictives | OK | `anschluss/werkzeugTor.js` ; bancs de pureté ; mondes inventés | prod | V2 |
| 16-36 | l. 1260 comparer V1 et V2 en parallèle, sans écriture, sur la même population | OK | `anschluss/echt.js` `v1Machbarkeit` ; `lage.js` `v1` ; banc `anschluss/__tests__/parallel-1218.test.js` (v2-g3-parallel, pose n) | prod (AUS) / pose n | V2 |
| 16-37 | l. 1262 interrupteurs identifiés, désactivation vérifiée ; AUS = l'app identique à l'octet | OK | `zeit/__tests__/zeit.test.js:322` (liste fermée `V2_HOSTS`) ; `src/modules/v2/__tests__/rueckweg-16-6-1219.test.js` ① (inventaire clé → fiche → banc AUS, pose n) | pose n | V2 + compte 2 |
| 16-38 | l. 1262 une désactivation retire les propositions et empêche les départs, sans annuler ni effacer ce qui est lancé ; **les dossiers ouverts restent repris** | ERREUR | Le banc ② de `rueckweg-16-6-1219.test.js` prouve la règle sur `ausfuehrung/ausfuehren.js` (import l. 13), un moteur **sans appelant**, et non sur le chemin réel (dossier stocké R6 et ordre de la Vernetzung). `speicher-r6-pglite.test.js` ① teste seulement « clé AUS → 55000 ». Aucun banc ne fait AUS puis AN avec un ordre en cours ; pendant AUS, `zwilling_entscheidungen_lesen` refuse, donc les dossiers ouverts sont invisibles (les ordres restent dans « Mein Zwilling »). La preuve existe, mais sur le mauvais exécuteur. | pose n | DOSSIER + compte 2 |
| 16-39 | l. 1268 besoins et personnes → convergence de Deckung, Machbarkeit, Disposition, projets et Vergleich | MANQUE | `anschluss/lage.js:57-60` `VERBRAUCHER` : 3 consommateurs seulement (écrans V2, Mein Zwilling, Josan). Les écrans V1 calculent encore seuls, ce qui est voulu pendant la transition (AUDIT-16 G3). | prod (AUS) | V2 |
| 16-40 | l. 1269 chantier hypothétique → comparateur, étude de projet, recherche par objectif | MANQUE | `szenario/neueBaustelle.js` est importé par `ansicht/zwilling/modell.js` seulement ; l'étude de projet n'est pas branchée | prod (AUS) partiel | V2 |
| 16-41 | l. 1270 ressources → projet, logement, parc, matériel, **contrôle avant envoi du plan** | MANQUE | Lecteurs et verdicts réels : `gesamtEcht.js`. Pas de date de réemploi (16-11). Aucun contrôle V2 avant l'envoi du plan (le contrôle V1 est `concept:plan_unterkunft_1214`, AN). | prod (AUS) | V2 + TERRAIN |
| 16-42 | l. 1271 impact → Lage, **Ziele, fiches d'alerte**, vue personnelle, assistant | MANQUE | Ziele et fiches d'alerte ne figurent pas dans `VERBRAUCHER` (`lage.js:57-60`) | prod (AUS) | V2 |
| 16-43 | l. 1272 historique → *Wirkt auf*, prévisions, contrôle des seuils | MANQUE | `gedaechtnis/wochen.js` n'est importé que par `ansicht/ergebnis` (`git grep`). `WirktAuf` (V1) garde son calcul daté. | prod (AUS) | V2 |
| 16-44 | l. 1273 action et résultat : identité du dossier, geste et version, réponse métier, preuve de relecture, résultat à l'échéance → vue personnelle, Abläufe, autonomie, statistique | MANQUE | `V2Ausfuehrung.jsx` (Mein Zwilling, pose m) lit le dossier et l'état de l'ordre. Rien n'alimente Abläufe ni la Statistik. Aucun dossier ne peut être créé (16-06). | pose m | DOSSIER + MZ |
| 16-45 | l. 1275 écrans à questions propres ; une mesure commune = même population et même calcul | OK | `echt.js` (même id kern pour Lage, Wochenplan, Dossier et Vergleich) | prod (AUS) | V2 |
| 16-46 | l. 1275 chaque résultat porte sa date de référence, sa fenêtre, ses sources manquantes et l'identité de sa variante | OK | `anschluss/lage.js:21-30` `lageKopf` | prod (AUS) | V2 |
| 16-47 | l. 1275 chaque vue ne reçoit que le détail autorisé ; un filtre d'affichage ne libère rien | OK | `anschluss/sicht.js` ; `lage.js:9-10` | prod (AUS) | QUELLEN + V2 |
| 16-48 | l. 1279-1285 tableau 16.8 : invalidation minimale et nouvel accord | MANQUE | `anschluss/neuberechnen.js` `ZEILEN_168`, affiché en comptes par `anschluss/SeitSimulation.jsx` (pose m, clé `concept:v2_warum_1218`). `freigabePruefen` (`neuberechnen.js:211`) n'a aucun appelant. `vorpruefen` (`speicher.js:211`, G7) n'est appelé que par `entscheiden` (`speicher.js:103`), qui n'a lui-même aucun appelant. Le raccord 19 (`concept:v2_neuberechnen_1219`) n'est pas dans la pose n. | pose m (affichage) · nouvel accord : écran fehlt | V2 + DOSSIER |
| 16-49 | l. 1279-1285 un seul moteur pour 16.8 | ERREUR | Il y en a toujours deux : `zeit/vertraege.js:120` `neuBewerten` (cases `zeit_oder_quali`…) et `anschluss/neuberechnen.js` (`zeit_quali`…). Doublon divergent relevé par AUDIT-16 ; aucune correction. | prod / pose n | V2 |
| 16-50 | l. 1287 essai de concurrence : deux copies de même version ; la première réservation réelle en recette fait foi | MANQUE | Wochenplan : `recette/__tests__/r7-staging-szenarien-pglite.test.js` (PGlite, pose m). Deux onglets : ZWEI-TABS-C1 (`bc79c01fcf`) a confirmé trois pertes muettes. Leurs correctifs sont dans des branches non fusionnées : `dossier-r6-zwei-tabs` `50213c418f` (`20261218590000`), `raccord-zwei-tabs-c1` `3f245fef9b` (`20261218580000`, `20261218581000`), `fuhrpark-gleichzeitig` `d195cd1653`, `wochenplan-gleichzeitig` `b688ca6796`. L'essai sur la vraie recette (staging) n'est **pas vérifié**. | pose m + pose n+ | RACCORD, DOSSIER, TERRAIN, ROUGES |
| 16-51 | l. 1287 un identifiant de requête protège contre la répétition du même geste | OK | `schluessel` unique (16-19) ; R18 dans le banc r7 | prod | DOSSIER |
| 16-52 | l. 1287 exclusivité de la ressource pour **deux demandes différentes** (lit, véhicule, article) | OUBLI | Aucune contrainte d'exclusion dans les migrations (`git grep -i "exclude using"` : 0) et aucun banc de deux réservations concurrentes sur une même ressource. AUDIT-16 G6 n'a jamais été lancé. | fehlt | TERRAIN + DOSSIER |

### Constats transversaux de la tranche (non comptés dans les tableaux)

- **Clés d'audit en prod.** `read_from-prod.json` ne contient que les 11 clés moteur `concept:v2_*_1216`, plus
  `vernetzung:ausfuehrer_1217`. Toutes les clés de §15 et §16 sont **absentes** (AUS) :
  - écrans et calcul réel : `concept:v2_assistent_1218`, `concept:v2_ergebnis_1218`, `concept:v2_echte_daten_1217` ;
  - corrections d'audit : `concept:v2_audit_14_15_1219`, `concept:v2_audit16_1218`, `concept:v2_vertraege_echt_1218`,
    `concept:v2_ressource_rueckkehr_1219` ;
  - dossier stocké : `concept:v2_dossier_1218`, `concept:v2_ausfuehrung_1218`, `v2audit:g3_*`, `v2audit:g7_*` ;
  - performance : `perf:lauf_worker_1218`.

  Seule exception : `fix:v2_geld_sicht_1218`.
- **Allumage.** Clés absentes des quatre `docs/plan-1217/allumage-pose-{l,l-reste,m,n}.md` (`git grep` sur `reprise/plan-1217`) :
  `concept:v2_audit_14_15_1219`, `concept:v2_audit16_1218`, `perf:lauf_worker_1218`, `v2audit:g7_vorpruefung_1218`,
  `concept:v2_neuberechnen_1219` → **OUBLI** (propriétaire COORD).
  - `concept:v2_assistent_1218` n'apparaît que dans `allumage-pose-l-reste.md`.
  - `concept:v2_ergebnis_1218` apparaît dans `allumage-pose-l-reste.md` et `allumage-pose-n.md`.
- **Registre de livraison.** `docs/v2-1216/REGISTRE-LIVRAISON.md` (pose n) a été généré contre la pose l `975579de5c`, contenue
  dans la prod `89ca6594d4` : la référence est cohérente. En revanche, son read_from date du 18.12 à 15:40, avant
  `fix:v2_geld_sicht_1218`. La colonne « Tests » vaut « Lauf nicht gelesen », et les lignes 16.1, 16.2, 16.3 et 16.5 ont
  « Stand » = « — » (registre l. 161-165). Il faut le régénérer après la pose n (`node scripts/v2-registre/registre.mjs`).
- **LANGUE (hors de ma portée, §14, rappel).** Les textes E-L1 à E-L4 d'AUDIT-14-15 sont toujours dans la pose n :
  - `ausfuehrung/ausfuehren.js:72` « Keine Tür des Moduls » ;
  - `ausfuehrung/tore.js:104` « Kein bestehender Autopilot-Geste » ;
  - `ausfuehrung/tore.js:129` « den bestehenden Geste » ;
  - `autonomie/zulaessigkeit.js:49` « Geste und eigene Schutzregel ».

  Les patchs du compte 2 (`c2-langue-patches-1219` `d032535807`, 02 et 03) ne sont pas fusionnés. Aucun texte en « h » ni en
  français n'a été trouvé dans les fichiers de §15 et §16 lus (`einstellen.js`, `lektion.js`, `beweis.js`,
  `anschluss/assistent.js`).

---

## Synthèse

Compté par script (`python3`) sur les lignes des deux tableaux ; une ligne compte sous la première classe de sa cellule :

| | OK | OUBLI | ERREUR | MANQUE | LANGUE | Total |
|---|---:|---:|---:|---:|---:|---:|
| §15 | 12 | 2 | 1 | 17 | 0 | 32 |
| §16 | 24 | 1 | 2 | 25 | 0 | 52 |
| **Total** | 36 | 3 | 3 | 42 | 0 | 84 |

Hors tableau : 1 OUBLI transversal (clés absentes des documents d'allumage, COORD) ; 4 LANGUE de §14 rappelées, non comptées.

### Les 10 OUBLI / ERREUR / MANQUE les plus lourds, avec ce qu'il faut faire

1. **16-06 / 16-14 / 16-44 — Aucun écran ne crée ni ne décide un dossier de décision** : `dossierSpeichern`, `entscheiden` et
   `vorpruefen` n'ont aucun appelant ; l'écran d'exécution ne lit qu'un dossier qui ne peut pas exister. À faire (DOSSIER +
   RACCORD) : monter la création et le choix (avec la relecture G7 et la garde F50) depuis le Dossier ou le Vergleich, avec la
   `handeln` de la Vernetzung.
2. **16-38 — La réversibilité 16.6 est prouvée sur le mauvais exécuteur** (`ausfuehren.js`, sans appelant). À faire (DOSSIER) :
   un banc PGlite sur le chemin réel (ordre en `einspruch_frist`, clé AUS puis AN, dossier relu et repris) ; décider si les
   dossiers restent lisibles quand la clé est AUS.
3. **16-52 — L'exclusivité d'une ressource entre deux demandes différentes n'est ni garantie ni testée.** À faire (TERRAIN +
   DOSSIER) : lot G6, une contrainte ou un verrou par lit, véhicule et article, avec son banc PGlite puis staging.
4. **15-23 — Le cadre de réponse de Josan (date, périmètre, source, calcul, données manquantes, action) n'est jamais
   affiché.** À faire (RACCORD) : envelopper les deux `return` de `anschluss/assistent.js` avec `mitRahmen` (`rahmenZeilen.js`)
   et l'allumer.
5. **15-29 / 15-32 — La réponse « Personal einstellen? » ne montre jamais le déficit ni la conclusion durable.** `welt.deckung`
   n'est jamais fourni, et `folgewochen: null` est écrit en dur. À faire (RACCORD) : passer la Deckung par fonction et le
   nombre de semaines suivantes lues.
6. **15-20 / 15-22 — Cinq des six questions de 15.3 n'ont pas leur calcul**, dont « Que s'est-il passé après ma décision ? »
   alors que le dossier stocké existe. À faire (RACCORD) : brancher `nachEntscheidungAntworten` sur `dossierLesen`, puis
   Krise (options qui expirent), `resilienz/mobilitaet` (conducteur) et `neueBaustelle` (chantier).
7. **15-01 / 15-13 / 16-07 — L'apprentissage ne tourne que sur des données inventées** : Ergebniskontrolle n'a aucun lecteur
   réel (chaîne hebdomadaire, dossiers, mesures). À faire (V2) : lire `zwilling_kette_woche` dans `wochenLauf`, et les
   dossiers et mesures stockés dans le bloc ①.
8. **16-11 / 16-41 — La disponibilité après restitution n'est utilisée nulle part** (`rueckkehr.js`, `slotBelegung` sans
   appelant). À faire (V2 + TERRAIN) : brancher `rueckkehrErkennen` / `mitRueckkehr` dans `echt.js`, et le `nachlauf` dans la
   recherche commune.
9. **16-49 — Deux moteurs 16.8 divergents** (`vertraege.js#neuBewerten` et `neuberechnen.js`). À faire (V2) : supprimer
   `neuBewerten` ou le faire déléguer ; puis brancher `freigabePruefen` sur le dossier ouvert (16-48).
10. **15-26 — Josan annonce un contrôle d'autorisation qu'il ne fait pas** (`anwendungPruefen` cité dans l'en-tête, jamais
    appelé). À faire (RACCORD) : soit l'appeler avec le circuit de la Vernetzung pour dire ce qui serait permis, soit corriger
    l'en-tête.

Hors tableau, à faire par COORD : inscrire `concept:v2_audit_14_15_1219`, `concept:v2_audit16_1218`, `perf:lauf_worker_1218`
et `v2audit:g7_vorpruefung_1218` dans un document d'allumage ; décider du sort de `kontextBehalten` (15-28, épingle) et du
périmètre par chantier (16-28).
