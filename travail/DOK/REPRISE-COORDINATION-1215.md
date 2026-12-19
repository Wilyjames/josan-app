# PROMPT DE REPRISE — coordination du Digitaler Zwilling de Josan (15.12.2026)

Tu reprends la coordination que tenait DOK, avec un nouveau compte. Tu peux lancer jusqu'à 10 agents en parallèle.
Tu travailles pour la propriétaire de Josan GmbH. Elle écrit en français. Tous les textes de l'app sont en allemand.
Dépôt : `Wilyjames/josan-app` (React + Supabase). Le bus de coordination est la branche `coord/bus-1111` du même dépôt.
Ce prompt est autonome : lis-le en entier, puis lis les fichiers du bus qu'il cite. Il ne contient ni secret ni nom réel.

---

## 0. Ta mission, dans l'ordre

1. **Reprendre la coordination** : bus, branches, fenêtres de travail, trains, poses. Voir §3 et §4.
2. **Finir les 15 corrections** de la revue du jumeau. Voir §5 : plusieurs sont déjà en prod, d'autres sont livrées et doivent encore être posées.
3. **Concevoir AVEC la propriétaire une maquette graphique** qui montre le Digitaler Zwilling TEL QU'IL EST PROGRAMMÉ AUJOURD'HUI, à 100 %, sans aucune fonction nouvelle. On réfléchit d'abord ensemble, on ne code pas d'emblée. Voir §6.

---

## 1. Règles dures de la propriétaire (mot pour mot, toujours valables)

- « paie intouchable »
- « App.jsx et AssistentFrage.jsx : aucune ligne ajoutée » (une ligne existante peut être complétée, jamais une ligne nouvelle)
- « ne touche pas au bloc WORTLAUT 489 »
- « pas de <select>, pas de type date ou time, pas de px sauf 1px » (et pas de `#000` en dur : passer par les jetons `--tbd-*`)
- « aucun nom réel, aucun secret »
- « jamais git add -A ni git add . ; pas de stash, pas de --no-verify, pas de force-push, pas de PR »
- « tests en TZ=UTC ET en Europe/Berlin »
- « Oui fais les poses en prod avec le contrôle de paie » : contrôle de paie AVANT et APRÈS chaque étape ; si le verdict n'est pas IDENTIQUE, STOP.
- Délégation permanente (14.12, 09:50Z) : « Ne me pose plus de questions. Tout ce qui doit se faire automatiquement, tu dois le faire. Tu dois travailler de façon responsable. Ce que tu juges qui doit aller en production, tu le mets sans demander mon avis. Ne me pose plus de questions et ne te bloque plus parce que tu attends quelque chose de moi. »

Règles de la maison qui en découlent :
- `main` n'est jamais touché. Aucune PR.
- Jamais de DELETE en prod. Jamais d'écriture retenue. Données de test inventées uniquement.
- Aucune assertion affaiblie, aucun test sauté, aucune épingle déplacée pour faire passer un test.
- **Numéros de ligne épinglés** : de nombreux fichiers ont un nombre de lignes figé par des bancs. On COMPLÈTE des lignes existantes ; on n'en ajoute pas (sauf dans un fichier neuf).
- Toute nouveauté passe sous une **clé** `read_from` (`hotfix:*_1215`, `concept:*`…). Clé AUS = le rendu d'aujourd'hui, à l'octet.
- Avant d'allumer une clé : captures premium relues en clair ET en sombre, à 390 et 1440, police Inter.
- Lexoffice : ne jamais cliquer « An Lexoffice senden ». L'envoi à Lexoffice n'est JAMAIS automatique (`autopilot:geld_1214` reste « aus »).
- « Leitfäden » reste `codiert:false`.
- Maillon 6 (Freigegeben / Lohn) : la tuile paie est désactivée, jamais un lien vers la paie.
- Ne plus donner de travail aux anciens comptes Z1 et ULTRA (« l'autre compte n'a plus d'usage »).

**Partage des rôles** :
- Les fenêtres de travail ne posent RIEN : ni staging, ni prod, ni clé. Elles livrent UN sha.
- Seul le coordinateur pose : staging, puis prod, puis clé, avec le contrôle de paie à chaque étape.

---

## 2. Règle de livraison (fenêtres) et règle des commits

Chaque lot :
- **un seul sha**, enfant direct du front prod du moment (ou de la branche que le coordinateur indique) ;
- une clé `hotfix:<nom>_1215` (fiche `docs/schalter/<clé>.md`) ; AUS = identique à l'octet ;
- un **banc rouge sur la base, vert après**, en UTC ET en Berlin ;
- un **delta** vert : tous les tests qui importent, même de façon transitive, un fichier touché, plus les gardes (design/px/knopf/textes/fiches/manifest), en UTC ∥ Berlin. Un test qui dépasse son délai sous charge est rejoué seul et le rapport le dit ;
- `node scripts/zwilling-fichen-index.mjs` et `node scripts/messung-schalter-manifest.mjs` relancés si une clé est ajoutée (fichiers générés : en cas de conflit de fusion, on les RÉGÉNÈRE, on ne les fusionne jamais à la main) ;
- build vert, sans aucune adresse de prod dans `dist` ;
- captures 390/1440, clair et sombre, en Inter, dans un commit À PART (images seules, jamais posées) ;
- rapport au coordinateur : sha, parent, fichiers, lignes complétées, bancs (rouge→vert), delta, captures.

Commits de code : `git add` fichier par fichier, et le message se termine par :
```
Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: <le lien de ta session>
```
Commits du bus : signés `git -c user.name=<NOM> -c user.email=<nom>@bus`, poussés sur `coord/bus-1111`.

---

## 3. Le bus et les outils de pose

À lire d'abord :
- `travail/DOK/SYNC-1214.md` : le journal de coordination, chaque entrée datée en Z ;
- `travail/DOK/CARTE-PROD-1215-0145Z.json` : la carte des clés en prod (1616 clés, md5 0428896a732f) ;
- `travail/DOK/REVUE-EXTERNE-LIMITES-JUMEAU-1215.md` : la revue externe, à l'origine des corrections ;
- `travail/DOK/PLANSPIEL-KONZEPT-1215.md` : le concept de la maquette ;
- `travail/<FENÊTRE>/ETAT-*.md` : l'état de chaque fenêtre.

Outils de pose (sur le bus) :
- Front : `POSE_DIR=/home/user/pose bash travail/M8/outils-pose/dg-m8.sh <staging|production> <tag> <branche> <sha10> <base> [carte-avant.json]`
  - La tête distante de la branche doit être égale au sha.
  - Les migrations de base..sha doivent déjà être inscrites dans le monde visé.
  - Le script fait le contrôle de paie avant et après, puis le contrôle +5.
  - Nettoyage après : `rm -rf /home/user/wt-dg-<tag>*; git worktree prune`.
- Clés : `WT=<worktree au sha prod> SHA=<sha> REF=<base> bash travail/M8/outils-pose/sg-m8.sh production <tag> "k1,k2" <carte-avant> <carte-cible>`
  - La carte cible = la carte avant + les clés à « an ».
  - La carte +5 est écrite dans `travail/M4/controle/carte-prod-<tag>…-plus5.json`.
- Migrations : `travail/DOK/outils/mig.sh <monde> <fichier.sql> <tag>`. Le script fait le contrôle de paie avant, puis `migration-anwenden`, puis le contrôle de paie après ; il s'arrête si le verdict n'est pas IDENTIQUE.
- Exemple d'enchaînement : `travail/DOK/outils/pose-rev.sh` (staging, puis prod, puis clés). Écris toujours une pose en plusieurs étapes dans un fichier `.sh`, jamais en heredoc en arrière-plan.
- Lecture seule en prod : `sql("production", "begin transaction read only; …; rollback;")` depuis `scripts/v10/balayage/sql-mondes.mjs`.
  - Seul le DERNIER résultat est rendu. Pour mesurer plusieurs morceaux : des marqueurs `set_config('m.x', clock_timestamp()::text, …)` et un SELECT json final (voir `travail/DOK/outils/morceaux.mjs`).
- Empreintes de paie de référence : prod md5 `f967c8e801d148708ddd17603f71d7be` (40 lignes) ; staging `988ef55748b3807d45e0c23e0e834bbb` (14 lignes).
- Les accès (jeton Supabase, déploiement) se configurent dans l'environnement du nouveau compte. Aucun secret n'est écrit ici.

---

## 4. État au 15.12.2026, 02:00Z

**Prod**
- Front prod : `1134baef47` (`dok/revue-1215`). Clés allumées à 01:44Z : `hotfix:stunden_einmal_1215`, `hotfix:wirkung_datum_1215`, `hotfix:neue_baustelle_paar_1215`. Paie IDENTIQUE, +5 propre.
- Migration `20261214120900_netz_wortliste_schnell` posée à 01:22Z, paie IDENTIQUE.

**PASSATION 02:20Z — LIS D'ABORD `travail/DOK/PASSATION-1215.md` et les `travail/<FENÊTRE>/PASSATION-1215.md` de chaque fenêtre. Le jeton de pose est À TOI depuis 02:20Z.**

**JETON DE POSE** (historique) : une seule main pose. DOK le garde jusqu'à la clé `hotfix:machbarkeit_paar_1215`, puis écrit « JETON → REPRISE » dans `travail/DOK/SYNC-1214.md`. Avant cette ligne, ne lance ni `dg-m8`, ni `sg-m8`, ni `mig.sh` en staging ou en prod.

**Poses en cours ou prêtes** (vérifie d'abord dans le SYNC si elles ont abouti)
1. `dok/kette-zp-1215` @`0e676f35de`. Contenu :
   - la frise ZpKette du Leitstand premium D1, remise EN TÊTE avec des flèches, sous `hotfix:kette_kopf_1215` (demande de la propriétaire : « remets ma Kette der Stunde », « où sont les flèches ? ») ;
   - le complément #202 d'AUTO-LN (`register.js:34`).
   Staging fait à 01:54Z, paie IDENTIQUE. Ensuite : prod, puis la clé.
2. `dok/machbarkeit-1215` @`9c9396ede7` = `0e676f35de` + AUTO-PLAN `4a4e74418b` (`hotfix:machbarkeit_paar_1215`). POUSSÉE à 02:11Z, ne pas la recréer. DOK fait les bancs, la pose et la clé, puis passe le jeton (voir plus bas).
3. HF-TEXTE lot 3 `badbab92f4` (`hotfix:lesbar_1215`, enfant de `ce5534b662`), à fusionner sur la prod du moment.
   - Captures relues : OK.
   - Conflits attendus : `LeitstandPremium.jsx` l.27/136/169/208 et les fichiers générés.

**Fenêtres** (sessions de l'ancien compte ; recrée-les sur ton compte à partir de leur branche et de leur ETAT)

| Fenêtre | Branche | État |
|---|---|---|
| AUTO | `z1/autopilot-1214` | Lenteur de la Lage. Mesure prod (track_functions) : `netz_motor_schutz` appelé 1032 fois pour 491 sujets (3,36 s), `netz_schutz_wortliste` 1,75 s de temps propre, `netz_echt_alles_lohnwort` 0,68 s. En cours : ① un cache de `netz_motor_schutz` par instruction, ② baisser le coût par appel. Discipline : corps de prod gardé à l'octet, md5 des sorties identiques, corpus 0 écart, inverse, garde. |
| AUTO-PLAN | `z1/auto-plan-1214` | Suites de `machbarkeit_paar` : motif Matériel exact (« 4 gebraucht, 2 frei »), carte de « Machbarkeit prüfen » qui s'arrête au milieu du tableau (défaut existant), « 1 Person » au singulier. |
| AUTO-KOMM | `z1/auto-komm-1214` | `hotfix:lesbar_1215`, partie « Alles erledigt » hors Leitstand : Lage bureau, liste MA, Mein Zwilling… Fiche `hotfix-lesbar-1215-erledigt.md`. |
| AUTO-TERRAIN | `z1/auto-terrain-1214` | 403 de `zwilling_messung_lesen {p_profil:"regler"}` pour la chefin sur Regler > Glieder ; mots de `ReglerF2b` l.169 et `GliederPremium` l.64 (un rapport historique, pas un effet). |
| AUTO-LN | `z1/auto-ln-1214` | Libre. Audit du concept sur la tête FUSION : VISIBLE 331, CACHÉ 0, PAS EN PROD 4 (documents), MANQUE 1 (#214). |
| AUTO-RES | `z1/auto-res-1214` @`61a98e7bcb` | Libre. |
| HF-TEXTE | `z1/hf-texte-1214` | Lot 3 livré (voir plus haut). |
| AUTO-GELD | `z1/auto-geld-1214` @`e7b80e9589` | Écran Lexoffice/Geld refait en crème/or, POUSSÉ à 02:03Z. Le code est dans `7a52ece985` (qui retire aussi 12 anciennes captures), les captures dans `e7b80e9589` ; la base est `e0874c3536` ; la migration 160200 est inchangée. Le front `08e54cc163` (bloc bleu marine) avait été REFUSÉ. Ce qui change : une seule ligne crème « Tankbelege gehen nie automatisch an Lexoffice — jeden Beleg prüfen und selbst freigeben. », plus de compteurs, plus de seconde liste. Bancs ciblés verts (667 en UTC, 679 en Berlin). Restent : le delta complet en UTC et en Berlin, le build, la fusion sur la prod du moment, puis la pose. La commande exacte est dans `travail/AUTO-GELD/ETAT-1214.md`. 18 rouges md5 préexistants (11 fichiers tagesbericht/zwilling), identiques à la base. |
| FUSION | `z1/zwilling-fusion-1213` @`8dd0dfc42f` | Base qui réunit tout ce qui est posé. Lui donner chaque lot posé. |

| AUTO-VERW | `z1/auto-verw-1214` @`2f2d810860` | Patch du concept #253 (`travail/AUTO-VERW/konto-ohne-akte-1214.patch`), bancs 20/20 en UTC et en Berlin, JAMAIS posé. À rejouer par `git am` sur la prod du moment, puis à poser. |

**Tâche planifiée** : 06:30 Berlin, rapport de nuit de l'autopilote, en français, pour la propriétaire.

---

## 5. Les 15 corrections (concept V2, ch. 18, numéros R), avec leur état réel

Chacune passe sous sa clé `hotfix:*_1215` : AUS identique à l'octet, banc rouge puis vert en UTC et en Berlin.

**ÉTAT À 02:25Z (le plus récent ; il prime sur le détail plus bas)**
- EN PROD et allumées : 4, 5 et 6.
  - Pour 4, AUTO-TERRAIN a ajouté les mots « Bisher gingen … einher » : d533fa8ec4, à poser.
- Codées, À POSER : 1, 2 et 3, dans `dok/machbarkeit-1215` @`d9fc6c4134`.
  - Avec, sous la même clé : le motif Matériel « 4 gebraucht, 2 frei — 2 fehlen » et le singulier.
  - Ajoute ensuite les bancs « à vérifier » de 2 et 3.
- En partie codées (HF-TEXTE lot 3 `badbab92f4`, `lesbar_1215`, À POSER), À COMPLÉTER : 8, 9 et 12.
- En cours chez AUTO-KOMM (`lesbar_1215`) : 11. Voir sa PASSATION.
- À FAIRE entièrement : 7, 10, 13, 14 et 15.
- Ordre conseillé :
  1. poser 1-2-3, puis le lot 3 ;
  2. 7 et 13 (des chiffres que la propriétaire voit tous les jours) ;
  3. compléter 8, 9, 11 et 12 ;
  4. 10, puis 14 et 15 (robustesse, avec bancs en UTC et en Berlin, et le jour du changement d'heure).

**Décisions de la propriétaire, à respecter** :
- PAS de moteur de faisabilité ;
- PAS d'engagement de service ;
- PAS de « Même périmètre » séparé (les corrections 7 et 8 suffisent) ;
- PAS de simulation « peut-on prendre un Auftrag ».

**A. Chiffres faux**

1. **Personnes comptées dans plusieurs fonctions ; déficit additionné.** Fichiers : `lib/bedarfsprognose.js` l.344-415, `zwillingRegler/etape6/vorausblick.js` l.24. Repères R37, R38.
   - FAIT dans `4a4e74418b` (`machbarkeit_paar_1215`) : une personne compte une fois par jour ; déficit Σ max(0, bedarf_t − kap_t) ; `jeTag`. Vorausblick, Abdeckung et prognoseIst en héritent.
   - Reste : POSER.
2. **Une nuit réservée qui chevauche marque tout le séjour « GEDECKT ».** Fichier : `lib/zwilling/machbarkeit.js` l.604-625. Repères R06, R42, R43.
   - FAIT dans `4a4e74418b` : nuit par nuit, lits face aux personnes.
   - Reste à VÉRIFIER par un banc : un séjour qui finit le jour de l'arrivée ne compte pas ; une réservation annulée est exclue.
3. **Stock : lignes non déduites entre elles.** Fichier : `machbarkeit.js` l.570-598. Repères R48, R49.
   - FAIT dans `4a4e74418b` : regroupement par article et par nuit.
   - Reste à VÉRIFIER : une retransmission avec le même identifiant n'est pas comptée deux fois.
4. **Corrélation Q6 alignée par position.** Fichier : `q6/wirkung.js`. Repères R46, R47.
   - EN PROD, clé AN (`wirkung_datum_1215`) : jointure par lundi, n affiché, « hängt zusammen mit ».
   - Reste à VÉRIFIER : un zéro mesuré est gardé, une absence est exclue, une série constante n'est pas interprétable.
5. **Jours libres présentés comme une équipe.** Fichier : `q2/neueBaustelle.js`. Repères R03, R40, R41.
   - EN PROD, clé AN (`neue_baustelle_paar_1215`).
6. **8 h deviennent 16 h.** Fichiers : `leitstand/ausnahmen.js`, `stundenKette.js`. Repères R10, R44, R45.
   - EN PROD, clé AN (`stunden_einmal_1215`).

**B. Affichages trompeurs**

7. **Couverture −53 contre « 6 offen machbar ».** Fichiers : `q3/vorausO2.js` l.29-43, `q3/VorausO2.jsx` l.52-54. Repère R39.
   - À FAIRE : même dénominateur, et dire ce qui est compté (postes, blocs ou heures). vorausO2 hérite déjà des lacunes corrigées par `4a4e74418b`.
8. **Lage (lundi) et Ziele (7-15) sur des fenêtres différentes, sans le dire.** Repère R52.
   - En partie dans HF-TEXTE lot 3 (« x von y Std · KW »).
   - À COMPLÉTER : afficher la fenêtre, la base et le dernier maillon partout.
9. **Kraftstoff à 0,00 € alors que 7 montants manquent.** Repère R54.
   - En partie dans le lot 3 (« teilweise erfasst · x von n Fahrten mit Betrag »).
   - À COMPLÉTER : « unbekannt » au lieu de 0,00 € ; séparer le sous-total connu, les vrais zéros et les montants manquants.
10. **« Hebel starten » crédité sans preuve.** Fichier : `q1Konzept/RegelSchleife.jsx` l.48-69. Repère R21.
    - À FAIRE : distinguer proposé, exécuté et vérifié.
11. **Rapports 43/176 ; « Alles erledigt » de Mein Zwilling.** Repères R26, R53.
    - EN COURS (AUTO-KOMM, `lesbar_1215`) : distinguer les rapports dus de la journée en cours ; « Alles erledigt » seulement si la file commune le permet.
12. **Autonomie 661/104.** Repère R56.
    - En partie dans le lot 3 (« eingestellt », et « ausgeführt » seulement s'il y a une trace).
    - À COMPLÉTER : « 765 Katalogeinträge, heute 0 ausgeführt ».
13. **280,5/211,5 h.** Repère R51.
    - À FAIRE : « 69 Std. zu prüfen », jamais une perte définitive.

**C. Robustesse**

14. **Un résultat tardif de l'ancienne période s'affiche sous la nouvelle date.** Repère R28.
    - À FAIRE : ignorer toute réponse dont la période n'est plus celle affichée (jeton de requête).
15. **Heure d'été et frontière dimanche–lundi pour le repos.** Repères R04, R05.
    - À FAIRE : aujourd'hui, la Machbarkeit dit « die Ruhezeit wird innerhalb der Kalenderwoche geprüft ». Le repos doit aussi être vérifié avec la semaine voisine, avec des bancs le jour du changement d'heure.

Estimation donnée à la propriétaire, avec 10 agents :
- corrections : 35 à 60 h d'agent, soit environ 1 jour ;
- maquette, une fois décidée : environ 1 jour en HTML visuel, 3 à 5 jours en page branchée dans l'app.

---

## 6. La maquette graphique du jumeau (avec la propriétaire)

**But** : une maquette (un schéma) qui représente le Digitaler Zwilling **tel qu'il est programmé aujourd'hui, à 100 %**, sans aucune fonction nouvelle. Elle doit d'abord être parfaite sur le PRÉSENT ; le passé et l'avenir viennent après.

**Méthode** : on réfléchit d'abord ensemble avec la propriétaire, on ne code pas d'emblée. Tu proposes, elle tranche.

Points d'appui :
- `travail/DOK/PLANSPIEL-KONZEPT-1215.md`. Le concept, bâti sur `docs/ZWILLING-1213/KONZEPT-ZWILLING-1213.md` en entier (branche `origin/m3/zwilling-konzept-1213`), que la propriétaire a confirmé comme la version la plus récente. Il comprend :
  - 3 plans : Stunde, Organisation, Dinge ;
  - les 53 Abläufe comme chemins, avec des jetons-dossiers et 4 motifs de blocage ;
  - le rattachement proposé des Abläufe aux maillons et aux conditions, que la propriétaire doit valider ;
  - le scénario du lundi 05:40 comme test d'acceptation ;
  - un tableau de couverture chapitre par chapitre.
- `docs/zwilling/FAEHIGKEITEN-1213.md` (12 capacités et 6 gestes) et l'audit `docs/z1-audits/konzept-A-1213.md`.
- L'inventaire du réel, par le code et les fiches :
  - 53 modèles d'Ablauf (`katalogModelle-1204.gen.json`) ;
  - 46 types de signaux et 8 démarreurs (`netzKern.gen.json`) ;
  - le moteur (tic de 15 min, règles R1–R5, niveaux de Netz 0–3, autonomie 1–5) ;
  - 8 domaines d'autopilote (Lohn n'en a aucun) ;
  - les simulateurs existants : `wasWaere`, `reglerSimulation`, `leitstand/simulator.js`, `machbarkeit/variante`, `PlanungsVergleich`, `bedarfsprognose`, `q6`.
- La maquette d'exemple de la propriétaire (« Jumeau numérique V2 »), à lui redemander si besoin.

**Ce que la propriétaire a déjà rejeté**, à ne pas refaire :
- un concept « trop code » ;
- un concept qui ne part pas du 13.12 ;
- un concept qui n'utilise pas tout le jumeau ;
- un concept où les Abläufe ne sont pas au centre ;
- une estimation de 10 jours (« tout est déjà programmé »).

Côté visuel, elle aime la frise horizontale à pastilles et flèches de la Kette der Stunde, et la palette crème/or de l'onglet Lexoffice. Elle refuse le bleu marine en bloc.

---

## 7. Ta première heure

0. Lis le §8 (documents), le §9 (reprise des fenêtres) et le §10 (tests rapides).
1. Lis `travail/DOK/SYNC-1214.md` depuis « 01:00Z — DOK », la carte prod et les ETAT des fenêtres.
2. Vérifie en lecture seule le front prod et les clés, puis le contrôle de paie (référence ci-dessus).
3. Termine les poses en cours (§4), dans l'ordre : kette-zp, machbarkeit, lesbar lot 3. Chaque fois : staging, prod, clé, contrôle de paie.
4. Relance les fenêtres sur ton compte, chacune avec un prompt court : sa branche, son ETAT, sa correction (§5) et les règles §1-§2.
5. Ouvre avec la propriétaire la discussion sur la maquette (§6) : propose, elle décide.
6. Écris chaque décision et chaque pose dans `travail/<TOI>/SYNC-1215.md` sur le bus.

---

## 8. Tous les documents dont tu as besoin

Tout est réuni sur le bus, dans **`travail/DOK/REPRISE-1215/`**. Lis-les dans cet ordre.

| # | Fichier | Rôle |
|---|---|---|
| 1 | `concepts/PLANSPIEL-KONZEPT-1215-MAQUETTE.md` | **Le concept de la maquette, dernière version (15.12).** C'est ce que tu développes dès que la propriétaire le valide (§11). Il est aussi recopié en entier en Annexe A. |
| 2 | `concepts/KONZEPT-ZWILLING-1213.md` | Le concept du jumeau du 13.12, la version de référence confirmée par la propriétaire (chapitres 1 à 17 et annexe ; md5 b4ecc84e938d0f0ab43fbcc3303c2607). Il vient de la branche `m3/zwilling-konzept-1213`. |
| 3 | `concepts/KATALOG-1213.json` | Le catalogue : 1535 lignes, 73 modules, 53 Abläufe, 17 fonctions, 15 profils. |
| 4 | `concepts/FAEHIGKEITEN-1213.md` | Les 12 capacités et les 6 gestes, écran par écran. |
| 5 | `concepts/AUDIT-konzept-A-1213.md` | L'état réel du concept : ce qui est fait, partiel ou manquant. |
| 6 | `concepts/KONZEPT-JOSAN-NETZ-2026-11-28.md` | Le réseau, le signal, le moteur, les niveaux, la Steuerung. |
| 7 | `concepts/KONZEPT-JOSAN-ENTREPRISE-VIVANTE-2026-09-30.md` | Les 5 questions, le dossier vivant, les règles communes. |
| 8 | `maquette-proprietaire/JOSAN-Jumeau-numerique-V2-Maquette.html` (+ `.zip` et 2 aperçus `.png`) | La maquette d'exemple de la propriétaire, à ouvrir dans un navigateur. C'est le modèle visuel de départ. |
| 9 | `revue/JOSAN-Limites-jumeau-2026-12-15.md` | La revue externe (« limites du jumeau »), à l'origine des corrections 1 à 6. |
| 10 | `CARTE-PROD-1215-0145Z.json` | La carte des clés en prod à 01:45Z (1616 clés). |
| 11 | `../SYNC-1214.md` | Le journal de coordination complet (14 et 15.12). |
| 12 | `../outils/` | `mig.sh`, `mesure.mjs`, `morceaux.mjs`, `pose-rev.sh` (§3). |
| 13 | `travail/<FENÊTRE>/ETAT-*.md` | L'état de chaque fenêtre, écrit par elle. |
| 14 | `docs/schalter/<clé>.md` (dans le code) | La fiche de chaque clé : ce qu'elle fait, son retour arrière. |

| 15 | `concepts/JOSAN-Jumeau-numerique-V2.md` | **Le concept V2 de la propriétaire** (révision 2.1 du 15.12, 1800 lignes). Son **chapitre 18** contient la table des numéros **R01 à R60** cités dans les 15 corrections (§5). Déposé par AUTO-RES avec l'accord de la propriétaire (bus `2c0b5d2dd5`). |

---

## 9. Reprendre chaque fenêtre là où elle s'est arrêtée

Les fenêtres de l'ancien compte n'existent plus pour toi. Leur travail est sur leur **branche** et dans leur **ETAT**. Pour chacune, crée une fenêtre sur ton compte avec ce prompt court :
« Tu es <NOM>. Reprends exactement là où l'ancienne fenêtre <NOM> s'est arrêtée : branche `<branche>` @`<sha>`, état dans `travail/<NOM>/ETAT-*.md` sur le bus `coord/bus-1111`. Ta tâche : <la ligne ci-dessous>. Règles : §1, §2 et §10 du prompt de reprise (`travail/DOK/REPRISE-COORDINATION-1215.md`). Livre UN sha au coordinateur. »

| Fenêtre | Repartir de | Prochaine étape exacte |
|---|---|---|
| AUTO | `z1/autopilot-1214` (tête du moment) | Lenteur : la migration « cache de `netz_motor_schutz` par instruction », puis « coût par appel de wortliste et lohnwort ». Mesure avant/après avec `travail/DOK/outils/morceaux.mjs` et le `.sql` d'AUTO `docs/AUTOPILOT/POSE3-1214/netz-verlauf-funktionen.sql`. |
| AUTO-PLAN | `z1/auto-plan-1214` @`f1f7e6e6cc` | Corrections 2, 3 et 15 du §5 (vérifier, puis repos sur la semaine voisine et changement d'heure). Puis : motif Matériel, débordement de la carte Machbarkeit, singulier. |
| AUTO-KOMM | `z1/auto-komm-1214` (tête du moment) | Correction 11 : « Alles erledigt » hors Leitstand, sous `hotfix:lesbar_1215`. Fichiers réservés : `lesbarErledigt1215.js`, `startTag.js`, `smart/components/Lage.jsx`, `HeuteAufgaben.jsx`, plus son audit. |
| AUTO-TERRAIN | `z1/auto-terrain-1214` @`8a8bb74323` | Le 403 de la chefin sur Regler > Glieder ; les mots de `ReglerF2b`/`GliederPremium` ; puis la correction 4 à vérifier (zéro mesuré, absence, série constante). |
| AUTO-GELD | `z1/auto-geld-1214` @`e7b80e9589` | Finir le delta complet (UTC et Berlin) et le build, fusionner sur la prod du moment, livrer UN sha. `autopilot:geld_1214` reste « aus ». |
| AUTO-VERW | `z1/auto-verw-1214` @`2f2d810860` | Rejouer le patch #253 sur la prod du moment, refaire les bancs, livrer. |
| HF-TEXTE | `z1/hf-texte-1214` @`fd3586b2d6` | Lot 3 livré (`badbab92f4`). Ensuite : les corrections 8, 9, 12 et 13 à compléter (§5). |
| AUTO-LN | `z1/auto-ln-1214` @`ae72d5f730` | Libre. À prendre : les corrections 7 et 10. |
| AUTO-RES | `z1/auto-res-1214` @`61a98e7bcb` | Libre. À prendre : la correction 14, puis la maquette (§11). |
| FUSION | `z1/zwilling-fusion-1213` @`8dd0dfc42f` | Prendre chaque lot posé (`dok/kette-zp-1215`, `dok/machbarkeit-1215`, le lot 3), régénérer les fichiers générés, bancs en UTC et en Berlin. |

Branches de pose déjà prêtes (§4) : `dok/kette-zp-1215` @`0e676f35de`, `dok/machbarkeit-1215` @`9c9396ede7`.

---

## 10. Faire les tests VITE (sans perdre de temps)

1. **Jamais toute la suite.** Le dépôt a plus de 13 000 tests. On teste le DELTA :
   `TZ=UTC npx vitest related --run <fichiers touchés…>`
   Cette commande trouve d'elle-même tous les tests qui importent les fichiers touchés, même de façon transitive. Ajoute les bancs neufs du lot et les gardes (`src/__tests__/design*`, fiches, manifest).
2. **UTC et Berlin EN PARALLÈLE**, dans deux processus séparés :
   `(TZ=UTC npx vitest related --run $F > utc.txt 2>&1 &) ; TZ=Europe/Berlin npx vitest related --run $F > berlin.txt 2>&1 ; wait`
   Lis seulement les lignes `Test Files`, `Tests` et `FAIL` : `grep -E "Test Files|Tests |FAIL"`.
3. **Toujours `vitest run` ou `related --run`**, jamais le mode watch. Donne un `TMPDIR` propre à chaque worktree (`TMPDIR=$S/tmp-utc`). Un watcher de vite sur `node_modules` en lien symbolique peut épuiser les surveillances de fichiers (ENOSPC) : ce n'est pas un vrai rouge, rejoue sans watch.
4. **Worktrees légers** : `git worktree add /chemin <sha>`, puis `ln -s <clone principal>/node_modules node_modules`. Un seul `npm ci` dans le clone principal. Nettoie après : `git worktree remove`, puis `git worktree prune`.
5. **Rouges déjà connus, qui ne viennent pas de ton lot** (vérifie en les rejouant SEULS à la base) :
   - sous charge, ils dépassent leur délai : `design.klassen-existieren` (20 s), `r355`, `rejeu-global`. Rejoués seuls, ils sont verts ;
   - liés à la date sur la base prod : `verteilung-1204`, `kette-fusion-1204`. Ils sont corrigés (horloge figée) dans FUSION `7773d79c84` et après ;
   - `messung-alles-1213` est rouge si `schalterManifest.json` est périmé. La solution : `node scripts/messung-schalter-manifest.mjs`, puis `--pruefen` ;
   - la garde f2b compare `fichenIndex.json` au script. La solution : `node scripts/zwilling-fichen-index.mjs` ;
   - 18 rouges md5 dans 11 fichiers d'empreintes tagesbericht/zwilling, identiques à la base `e0874c3536` (relevés par AUTO-GELD).
   Un rouge qui disparaît à la base n'est PAS « connu » : c'est ton lot.
6. **Bancs PGlite** (`*-pglite.test.js`) : ils sont lents. Lance-les à part, dans les deux fuseaux, avec un `timeout` large ; ne les mélange pas au delta front.
7. **Navigateur** (`*-chromium.test.js`, `*-browser.test.js`) : Chromium et Playwright sont déjà installés, ne lance pas `playwright install`. Captures en Inter, à 390 et 1440, en clair et en sombre, `deviceScaleFactor: 1` pour celles que tu regardes toi-même.
8. **Rouge → vert** : prouve le rouge en copiant SEULEMENT les nouveaux fichiers de banc sur la base. Ne change jamais une assertion. Si la correction est sous une clé, le banc allume la clé dans `beforeEach` et l'éteint dans `afterEach`.
9. **Après une fusion** : régénère `fichenIndex.json` et `schalterManifest.json` par leurs scripts (jamais à la main), puis lance uniquement le delta des fichiers qui ont changé depuis le dernier vert.
10. **Build** : `npm run build` avec des adresses factices. Vérifie qu'aucun hôte de prod n'apparaît dans `dist`.

---

## 11. Développer la maquette dès la validation de la propriétaire

Le concept à développer est l'**Annexe A** (`PLANSPIEL-KONZEPT-1215-MAQUETTE.md`). Il ne change pas sans elle.

**Avant de coder, deux validations à obtenir de la propriétaire** :
- le concept lui-même, en particulier le **rattachement des 53 Abläufe** aux maillons et aux conditions (Annexe A, §5) ;
- le style visuel, à partir de sa maquette V2 et de la frise à pastilles et flèches de la Kette der Stunde.

**Cadre fixé par la propriétaire** :
- représenter le jumeau **tel qu'il est programmé aujourd'hui, à 100 %**, sans fonction nouvelle ;
- d'abord parfait sur le PRÉSENT ; le passé et l'avenir viennent après ;
- ce qui n'est pas encore mesuré est montré honnêtement (« nicht gemessen », « nicht gelesen »), jamais inventé ;
- pas de moteur de faisabilité, pas d'engagement de service, pas de simulation « peut-on prendre un Auftrag ».

**Plan de développement**, une fois validé (estimation donnée : environ 1 jour en HTML visuel, 3 à 5 jours en page branchée dans l'app ; tout le moteur existe déjà) :
1. **Maquette HTML visuelle** (environ 1 jour, 2 ou 3 agents) : les plans A Stunde, B Organisation et C Dinge, avec les Abläufe comme chemins, sur des données inventées tirées du catalogue réel (`KATALOG-1213.json`). Elle se montre à la propriétaire ; elle corrige ; on itère.
2. **Page branchée** (3 à 5 jours, jusqu'à 10 agents en parallèle, un par zone) :
   - les mêmes plans lisent l'état existant : Leitstand, Kette, Netz, Abläufe, catalogue, autonomie ;
   - « Und wenn jetzt … ? » utilise les simulateurs EXISTANTS (`wasWaere`, `reglerSimulation`, `leitstand/simulator.js`) ;
   - le tout sous une clé `concept:planspiel_1215`, AUS = rien.
3. **Acceptation** : les critères de l'Annexe A §13, dont le lundi 05:40 du ch. 16 rejoué de bout en bout.
4. **Pose** : comme tout le reste. Staging, prod, captures en clair et en sombre, puis clé, avec le contrôle de paie.

---

## Annexe A — Le concept de la maquette (Planspiel), dernière version du 15.12.2026, texte intégral

### Planspiel — le Zwilling de Josan, visible et jouable sur un seul schéma (version « Jetzt »)

Concept établi le 15.12.2026 par DOK, à la demande de la propriétaire. Sources lues en entier :
- `docs/ZWILLING-1213/KONZEPT-ZWILLING-1213.md` (13.12, version la plus récente, base principale, chapitres 1 à 17 et annexe) ;
- `docs/KONZEPT-JOSAN-NETZ-2026-11-28.md` (réseau, signal, moteur, niveaux, Steuerung) ;
- `docs/KONZEPT-JOSAN-ENTREPRISE-VIVANTE-2026-09-30.md` (5 questions, dossier vivant, règles communes) ;
- `docs/zwilling/FAEHIGKEITEN-1213.md` (12 capacités par écran) ;
- l'audit `docs/z1-audits/konzept-A-1213.md` (état réel : 25 faits, 130 partiels, 48 manquants sur 217 points) ;
- la maquette d'exemple de la propriétaire (Jumeau numérique V2).

Ce document ne décrit que le **présent**. Le passé (rejouer, prouver) et l'avenir (prévoir loin) viennent après, quand le présent est parfait.

---

#### 1. Ce qu'est le Planspiel

Le concept du 13.12 fait du Zwilling le **régulateur de l'entreprise** : Soll → écart → régulateur → actionneurs → entreprise → Ist (ch. 2). Le Planspiel est **ce régulateur dessiné**, à la minute présente, sur un seul schéma, avec une copie de jeu attachée :

1. **Voir** l'entreprise entière comme une seule boucle, en ce moment : où vont les heures, où elles se perdent, pourquoi, qui tient quoi, ce que le moteur fait.
2. **Jouer** sur une copie de cet instant n'importe quelle action du catalogue (1535 lignes) ou n'importe quelle perturbation, et voir la propagation à tous les profils.
3. **Retenir** un scénario : ses actions s'exécutent en vrai, exactement celles qui ont été simulées (ch. 13 « Simuler avant d'agir » ; principe Palantir, ch. 8 : simuler et exécuter passent par le même mécanisme).

Le Planspiel n'est pas un quatrième écran à côté des autres. Les trois écrans du concept (ch. 15) en deviennent des **vues** :
- **Leitstand** = le Planspiel en vue « exceptions » ;
- **Mein Zwilling** = le Planspiel filtré sur la boucle d'un profil ;
- **Regler** = le Planspiel en mode réglage.

C'est l'étape 8 du concept : « un seul Zwilling, une seule boucle ».

---

#### 2. Le schéma : trois plans d'un même graphe

Le concept relie chaque événement à plusieurs objets (principe Celonis, ch. 8 : une Schicht relie personne, chantier, position LV, LN et heures). Le schéma est donc **un seul graphe d'objets**, lu sur trois plans superposés.

##### Plan A — « Die Stunde » : la boucle générale (ch. 2 et 3), la colonne vertébrale

**Au centre, la chaîne de l'heure** en 7 maillons, de gauche à droite :

| Maillon | Ce qu'il mesure | Profil qui le tient |
|---|---|---|
| 1. Beauftragt | heures du Soll LV | Projektmanager |
| 2. Geplant | heures posées dans le Wochenplan | Einsatzleitung |
| 3. Bestätigt | Schichten confirmées | Einsatzleitung |
| 4. Durchgeführt | Schichten constatées | Einsatzleitung, Sakra |
| 5. Nachgewiesen | LN signé, libéré, envoyé, Rücklauf contrôlé | LN-Management |
| 6. Freigegeben | Ist-Zeit libérée, mois clos | Lohnbuchhaltung |
| 7. Bilanz | consommation LV, Wirtschaftlichkeit | Projektmanager, Statistiker |

**Sous la chaîne, les 8 conditions**, chacune avec son profil :

| Condition | Profil |
|---|---|
| Person in Regel | Verwaltung |
| Eingewiesen | QM |
| Fahrzeug & Fahrer | Fuhrpark |
| Fahrt | Fahrgemeinschaft |
| Unterkunft | Unterkunft |
| Material | Materialwirtschaft |
| Kraftstoff | Kraftstoff |
| System | Administrator |

**Au-dessus, les éléments du Regelkreis**, tels que dans le schéma de la propriétaire :
- Soll général ;
- Σ ;
- Régulateur ;
- Actionneurs ;
- Perturbations ;
- Anticipation ;
- Observateur.

Les trois compléments du concept (Perturbations, Anticipation, Observateur) sont dessinés en bleu pointillé, comme au ch. 2.

##### Plan B — « Die Organisation » : qui tient quoi

**Les profils.** Ce sont les 15 profils de l'app, plus l'employé lui-même et le Sakra sur place (ch. 10). Chacun est posé **sur son maillon ou sa condition** et porte sa boucle (ch. 11) : Soll, Ist, leviers.

**Les fonctions.** Ce sont les 17 fonctions du Netz, avec pour chacune :
- le titulaire ;
- la Vertretung ;
- le **porteur du jour** ;
- les absences.

**Les Abläufe.** Les 53 Abläufe sont des **trajets** qui vont de fonction en fonction, étape par étape (concept Netz §3 : Fait → Signal → Fonction → Aufgabe → Ablauf → fin → Signal → Ablauf suivant). Le détail est au §5.

**Les liens du Netz** relient les Abläufe entre eux :
- *startet* : un signal démarre un Ablauf ;
- *meldet* : une fin produit un signal ;
- *ergänzt* : un Ablauf complète une chaîne du code.

##### Plan C — « Die Dinge » : le terrain

Les objets réels de cet instant :
- chantiers et projets avec leurs positions LV ;
- Schichten de la semaine ;
- personnes, comptées et jamais nommées en démonstration ;
- véhicules ;
- logements ;
- matériel ;
- Nachweise ;
- LN.

Chaque objet est accroché aux maillons et aux conditions qu'il touche. Une Schicht se trouve sur les maillons 2 à 4. Son véhicule se trouve sur la condition « Fahrzeug ». Son LN se trouve sur le maillon 5.

**Un clic relie les trois plans.** Cliquer sur une Schicht (plan C) allume :
- ses maillons (plan A) ;
- ses profils et les Abläufe en cours qui la concernent (plan B) ;
- ses conditions, une par une.

---

#### 3. Le présent : ce que le schéma montre à cette minute

##### Le Regelkreis vivant (ch. 2, 4)
- **Soll** de chaque maillon, de chaque condition et de chaque profil, avec **son origine**. Les 6 rangs du ch. 4 : Leitung, contrat, échéance, Soll général descendu, historique, valeur de départ. Pour chacun : sa date et sa valeur atteignable.
- **Ist**, calculé et jamais saisi, avec **sa source et sa fraîcheur**. Quand la mesure arrive tard, la valeur affichée est **« geschätzt »**, et elle est donnée par l'Observateur. Exemple : l'enveloppe LV est estimée dès le plan confirmé.
- **Écart en heures**, avec sa couleur. Ce qui ne se traduit pas en heures garde son unité (Tankbelege, droits, qualité des données ; note du ch. 3).
- **Goulot du moment**, marqué sur la chaîne. Il fixe la priorité de tous (« le goulot commande », ch. 2 et 3).
- **Perturbations arrivées**, par exemple une Krankmeldung de ce matin ou un TÜV qui tombe.
- **Anticipation en cours** : ce que le Zwilling a déjà lancé avant que l'Ist ne dévie.
- **Temps mort** de chaque boucle : le délai entre un événement et sa mesure (règle 3 du ch. 2).

##### Le moteur (concept Netz §6, ch. 14)
- Dernier tick et prochain tick.
- Ce qu'il a fait au dernier passage.
- Ce qu'il propose, ce qu'il attend (Einspruch), et ce qu'un garde-fou a bloqué.
- Le **niveau d'autonomie** (1 à 5) de chaque action, avec son historique : exécutions, corrections humaines, erreurs.

##### Les cinq questions de « l'entreprise vivante », partout
Sur chaque point du schéma, le Planspiel répond à ces cinq questions :
1. Qu'est-ce qui est prévu ?
2. Qu'est-ce qui est fait ?
3. Quelles preuves avons-nous ?
4. Qu'est-ce qui manque ?
5. Quel geste fait avancer ?

---

#### 4. Les niveaux : la même boucle, du général au détail

Les 4 vitesses du ch. 12 deviennent ici les **niveaux de zoom du présent**. On ne change pas d'écran, on zoome :

| Zoom | Ce qu'on voit maintenant |
|---|---|
| **Unternehmen** | Soll général, Ist, écart total en heures, goulot, boucles des profils au vert, à l'orange ou au rouge |
| **Projekt** | la chaîne de l'heure de ce projet : enveloppe LV, preuve à temps, Nachtrag nécessaire ou non |
| **Profil** | la boucle du profil, son poids dans la boucle générale, et ses 3 actions au plus, triées par heures débloquées |
| **Schicht** | une heure précise : couverte, confirmée, conditions au vert une par une, remplaçants possibles tout de suite |

**Sur l'axe de l'organisation**, on descend de la même façon :

> Unternehmen → Abteilung → Funktion → Ablauf → Schritt → Aufgabe / Signal

**La règle d'exactitude du ch. 3 :** à chaque niveau, les écarts du niveau inférieur **s'additionnent exactement** à celui du niveau supérieur. Rien n'est compté deux fois et rien n'échappe. On descend de l'écart général jusqu'à l'action et à la pièce, puis on remonte.

**Le canal d'alarme direct (ch. 12) court-circuite les niveaux.** Un Arbeitsunfall ou un risque de sécurité apparaît immédiatement en tête, chez la Geschäftsführung.

---

#### 5. Les Abläufe sur le schéma

##### Ce qu'on voit
- **Les 53 modèles** sont dessinés comme des trajets entre fonctions (plan B). Pour chaque étape, on voit :
  - sa fonction ;
  - son délai ;
  - sa condition de fin (le fait qui la ferme) ;
  - son action (vorbereiten, starten, weitergeben, erinnern, schließen) ;
  - son niveau ;
  - son garde-fou (paie, personne, signature, client, argent, irréversible).
- **Chaque dossier en cours** est un point posé sur l'étape où il se trouve maintenant, avec :
  - le porteur du jour ;
  - le délai restant ;
  - son état : vert = avance, orange = en retard, rouge = bloqué.
- **Le motif de blocage est toujours nommé** (concept Netz §9) : en retard, pas de porteur ce jour-là, attend un humain, attend un fait.
- **La comparaison avec le modèle** (ch. 6 « Abläufe, Ketten ») : étape sautée, étape en retard, titulaire absent sans Vertretung, goulot par titulaire.
- **Les mesures réelles** : délai mesuré par étape comparé au délai déclaré, et part des étapes tenues à temps.
- **Les 10 chaînes de propagation qui existent déjà** (ch. 17) : Abwesenheit, Baustellenende, Neuer Auftrag, Aufnahme, Audit-Probe, Erneuerung Nachweis, TÜV, Führerschein, Material, Ersatz.

##### Leur place dans la boucle générale
Chaque Ablauf est rattaché au maillon ou à la condition qu'il fait avancer. Son retard compte donc **en heures**. Rattachement **proposé**, à valider par la propriétaire :

| Maillon / condition | Abläufe |
|---|---|
| 1. Beauftragt | neue_baustelle, ausschreibung_angebot, nachtrag, projekt_controlling, projekt_wochenstatus, altfall_klaerung |
| 2–3. Geplant / Bestätigt | wochenplan_bestaetigung, schicht_tausch, fahrgemeinschaft_ausfall, abwesenheit_ersatz *(étapes paie protégées)*, urlaub_antrag *(paie)* |
| 4. Durchgeführt | sicherungsplan, problem_baustelle, qualitaet_baustelle, arbeitsunfall *(alarme directe)*, baustellenende |
| 5. Nachgewiesen | ln_anforderung, audit_probe |
| 6. Freigegeben | monatsabschluss_lohn *(paie : visible, jamais simulé)*, vorschuss *(argent)* |
| 7. Bilanz | einsatz_zur_rechnung, rechnung_verfolgung, storno_ausgangsrechnung, eingangsrechnung, ust_bwa, steuer_finanzamt, jahresabschluss |
| Person in Regel | nachweis_ablauf, neueinstellung, austritt, mitarbeitergespraech, strafzettel, auslagen |
| Eingewiesen / Qualität | unterweisung_schulung, nichtkonformitaet, prozess_verbesserung, qm_jahresbewertung |
| Fahrzeug & Fahrer | fahrzeug, fahrzeug_nehmen, fahrzeug_rueckgabe, fahrzeug_schaden, fuehrerschein_kontrolle |
| Unterkunft | unterkunft, unterkunft_einzug, unterkunft_auszug, unterkunft_problem |
| Material | materialbestellung, mietmaterial, material_qr, material_verlust |
| Kraftstoff | tankbeleg, tank_kontrolle, tank_beleg_fehlt |

##### La vue « Abläufe »
Le même schéma, filtré sur les Abläufe. En tête, une ligne :
- **Läuft gerade** ;
- **Wartet auf dich** ;
- **Probleme** (avec les motifs) ;
- **Der Zwilling macht gerade**.

---

#### 6. Jouer au présent : « Und wenn jetzt … ? »

**Le mécanisme.** On prend une **copie exacte de l'état de cette minute**. On y applique **les mêmes actions qu'en vrai**, celles du catalogue de 1535 lignes, et non une imitation. Le Zwilling recalcule la boucle. On compare, puis on retient ou on jette.

##### Ce qu'on peut jouer

**1. Les perturbations (ch. 13).** Ce sont les 8 événements de la propagation :
- Krankmeldung ;
- changement de planning ;
- Neuer Auftrag ;
- Baustellenende ;
- Aufnahme ;
- Nachweis, TÜV ou Führerschein qui expire ;
- LN refusé au Rücklauf ;
- Arbeitsunfall.

S'y ajoutent les **46 signaux** du Netz et toute combinaison, par exemple « 3 Sipo malades + un 5e chantier » (cas durs, ch. 5 capacité 7).

**2. Les gestes.** Toute ligne du catalogue, sur n'importe quel objet : Ersatz, Plan senden, Fahrzeug zuordnen, Belegung ändern, Nachtrag erfassen, Vertretung setzen…

**3. Les réglages (mode Regler, ch. 15) :**
- un Soll (ch. 4, 11) ;
- une Frist, à ses 3 portées : entreprise, projet, profil ;
- une règle de distribution (ch. 10) ;
- un titulaire ou une Vertretung ;
- un niveau d'autonomie (ch. 14).

Le Planspiel montre l'effet de chaque réglage **sur l'état présent**. Le rejeu des 4 dernières semaines, qui existe déjà, s'y ajoutera dans la phase « passé ».

##### Ce que le Planspiel montre
- **La propagation au même instant** à tous les profils touchés. Les profils allumés sont ceux du ch. 13 : pour une Krankmeldung, ce sont Einsatzleitung, Lohnbuchhaltung, Fahrgemeinschaft, Unterkunft et LN-Management.
- **L'écart recalculé en heures** à chaque maillon, avec les conditions qui passent au rouge.
- **L'aperçu d'impact** (geste 2 du ch. 5) : qui est touché, combien d'heures, quelles conditions.
- **Deux ou trois options classées** par heures débloquées **pour toute la chaîne**, avec leurs **effets croisés**. Exemple : un remplaçant venu de loin couvre la Schicht, mais il demande un logement et consomme plus vite l'enveloppe LV. Les Schichten déjà confirmées ne bougent pas (principe des centres de contrôle, ch. 8).
- **Les scénarios côte à côte.**
- **« Übernehmen »** : les actions retenues s'exécutent en vrai, dans les droits existants et au niveau d'autonomie accordé, avec la trace dans le Verlauf et le dossier de décision.

##### Le cas de référence : le lundi matin du ch. 16
Le Planspiel doit rejouer ce cas sur l'état présent, minute par minute :
1. **05:40**, un Sipo est malade.
2. Impact : la Schicht, le LN, le trajet, le lit.
3. **05:41**, 3 remplacements.
4. **05:43**, une seule carte arrive à l'Einsatzleitung.
5. **05:44**, tout se met à jour ensemble.
6. **05:52**, retour au vert.

C'est aussi le **test d'acceptation** du Planspiel.

---

#### 7. Les 12 capacités et les 6 gestes, sur chaque point du schéma (ch. 5)

| # | Capacité | Au présent, dans le Planspiel | État aujourd'hui (ch. 17, audit A) |
|---|---|---|---|
| 1 | Voir | état vivant, source, fraîcheur | s'appuie sur l'existant |
| 2 | Comprendre | « Warum? » : la chaîne des causes tracée sur le schéma | partiel |
| 3 | Contrôler le déroulé | chaque Ablauf réel comparé à son modèle | s'appuie sur l'existant |
| 4 | Prévoir | seulement l'immédiat : ce qui passe au rouge **aujourd'hui** si rien n'est fait | à construire |
| 5 | Détecter l'anormal | ce qui sort de l'habitude maintenant (Tankbeleg hors trajet, heures contre le plan) | à construire |
| 6 | Recommander | le meilleur geste ici, en heures débloquées | partiel |
| 7 | Simuler | « Und wenn jetzt… ? » (§6) | partiel (plusieurs simulateurs séparés) |
| 8 | Optimiser | la meilleure combinaison : remplaçant, trajet, logement, véhicule | à construire |
| 9 | Agir | « Übernehmen », au niveau accordé | partiel (pas d'exécuteur général) |
| 10 | Rejouer et prouver | au présent : le fil de l'objet jusqu'à maintenant | s'appuie sur l'existant |
| 11 | Apprendre | chaque geste retenu est mesuré dans son effet réel | partiel |
| 12 | Répondre et former | « Frage an Josan » sur l'état présent ; exercice sur la copie de cette minute | partiel |

**Les 6 gestes**, présents sur chaque point :
- la bande Zwilling ;
- l'aperçu d'impact ;
- le tri par heures en jeu ;
- « Warum? » ;
- « Und wenn? » ;
- le fil de l'objet.

---

#### 8. Les organes et les raccordements (ch. 7)

Le régulateur est dessiné avec ses **7 organes** et les briques réelles de chacun : les sens, la prévision, les propositions, la simulation, les mains, la mémoire, la voix et le visage.

Les **7 raccordements** apparaissent sur le schéma :
- ce qui est relié : trait plein ;
- ce qui ne l'est pas encore : pointillé, dit clairement.

Le Planspiel **dépend** de trois raccordements :
- **n° 1, un seul état**. Sans lui, le schéma montrerait deux vérités, celle du navigateur et celle du serveur.
- **n° 4, un seul simulateur**. Sans lui, « Und wenn jetzt » ne mêle pas plan, logement, trajets et Fristen.
- **n° 5, une seule main**. Sans lui, « Übernehmen » n'exécute pas les mêmes actions que la simulation.

**Les assistants**, avant et après (ch. 7) : chacun devient un organe visible.
- Le Planungsassistent propose les options de la Schicht.
- Le LN-Prüfscore alimente le maillon 5.
- Le Lohn-Prüfassistent ne remonte que le **type** d'anomalie et le rôle responsable, jamais un montant.

---

#### 9. Les modules, les lignes et la distribution (ch. 6, 9, 10)

- **Les 73 modules (ch. 9)** sont des quartiers du schéma, rangés par domaine : Planung, Terrain, Abläufe & Koordination, LN & Projekte, Geld, Ressourcen, Verwaltung & Konformität, Kommunikation & Smart, Wochenplan & Zentrale. Chaque module montre **ce que le Zwilling y fait** (le tableau du ch. 6) et y renvoie en un clic, dans les deux sens.
- **Les 1535 lignes** (décisions, actions, alertes) sont les **actionneurs**. Elles sont rangées par module, et chacune porte :
  - son niveau d'autonomie ;
  - ses profils cibles ;
  - ses effets croisés sur les autres maillons.
- **La distribution (ch. 10).** On clique sur une ligne et on voit qui la reçoit, selon les 11 règles : profil métier, profils touchés ailleurs, Lohnbuchhaltung, Geschäftsführung, Teamleiter, Administrator, QM, Arbeitsunfall, communication, terrain, Vertretung.
  - **La charge de chaque profil** est visible. Par exemple, la GF reçoit 275 lignes et le Statistiker 22.
  - Quand un titulaire est absent, **on voit ses lignes passer à son remplaçant**, puis revenir.
  - Les **4 anciens mécanismes de distribution**, qui doivent devenir une seule table, sont marqués tant qu'ils existent.

---

#### 10. Les 15 boucles de profil (ch. 11)

Chaque profil est un nœud du schéma qui porte sa boucle complète :
- son **Soll** (valeurs de départ du ch. 11, à régler) ;
- son **Ist** et le module où il est mesuré ;
- son **écart en heures** ;
- ses **leviers réels**, par exemple « Ersatz vorschlagen » pour l'Einsatzleitung ou « LN versenden » pour le LN-Management.

**« Mein Zwilling »** est le Planspiel filtré sur un profil. Il montre ses objectifs, leur état, leur poids dans la boucle générale, et 3 actions au plus. « Alles erledigt » ne s'affiche que si c'est vrai. Cela reprend aussi la vue « Mon jumeau » par rôle de la maquette d'exemple.

---

#### 11. Ce que le Planspiel reprend de la maquette d'exemple

- Les **4 tuiles en tête**, rendues au concept : écart total en heures, goulot, points rouges et orange, ce que le Zwilling traite seul.
- La bascule **« Netz / Abhängigkeiten »** : le plan C pour le terrain, le plan B pour les dépendances.
- La **carte de décision** avec ses plans comparés : options classées, coût, heures, et « Pläne vergleichen ».
- Les **ressources partagées** : ce qu'une personne ou un véhicule ne peut pas faire à deux endroits.
- Le **scénario de crise** pas à pas, qui devient ici le lundi matin du ch. 16.
- Le **journal des décisions**, qui devient le dossier de décision et le Verlauf.

---

#### 12. Les garde-fous

**Les garde-fous du ch. 17 et du concept Netz §7 :**
- Le calcul de la paie n'est jamais modifié, et le Zwilling ne lit aucune paie individuelle. monatsabschluss_lohn et urlaub_antrag sont visibles, mais jamais simulés.
- Toute action passe par les droits existants et laisse une trace dans le Verlauf.
- Seul ce qui existe dans l'app est mesuré et piloté.
- Restent toujours au **niveau 1 au maximum**, sauf décision écrite de la propriétaire :
  - les décisions sur une personne ;
  - la paie ;
  - les signatures ;
  - ce qui part chez le client ;
  - l'argent qui sort ;
  - les actes irréversibles.

**La décision du 14.12 :** l'envoi à Lexoffice n'est **jamais** automatique, à aucun niveau.

**Les règles de jeu :**
- Une simulation n'écrit rien. Seul « Übernehmen » exécute.
- Le jeu sur copie ne juge jamais une personne.
- L'IA ne fait que reformuler une question ; tout le reste est calculé par des règles lisibles (note du ch. 7).

**Les règles de l'entreprise vivante :**
- une autorité par fait ;
- l'ignorance est visible (« nicht gelesen », jamais 0) ;
- le plan, le constat et la pièce restent distincts.

---

#### 13. Critères de perfection du présent (acceptation)

1. Chaque chiffre porte sa source et son heure ; ce qui n'est pas lu est dit « nicht gelesen » ; une estimation est dite « geschätzt ».
2. Les niveaux s'additionnent exactement, sur les deux axes.
3. Chaque point rouge ou orange a sa cause, son responsable, ses options et son bouton. Une alerte sans action possible n'est pas affichée (ch. 15).
4. Les 73 modules, les 53 Abläufe, les 15 profils, les 17 fonctions et les 1535 lignes sont présents. Ce qui n'est pas relié est montré comme tel.
5. Leitstand, Mein Zwilling, Regler, Lage, Cockpit et Josan lisent **le même état**.
6. Le schéma se met à jour au moment où un fait arrive.
7. Le lundi matin du ch. 16 est rejoué de bout en bout, sans écart.
8. Tout est en allemand, en mots simples, cliquable, et rapide : pas de squelettes qui traînent.

---

#### 14. Ordre de réalisation (aligné sur le ch. 17 du concept)

Le Planspiel ne peut être juste que si les fondations du concept existent. On suit donc l'ordre du ch. 17 et le Planspiel grandit avec lui :

| Étape du concept | Ce que le Planspiel gagne |
|---|---|
| 1. Catalogue = table de distribution unique | plan B juste : qui reçoit quoi, Vertretung, « Alles erledigt » vrai |
| 2. Un seul état (file unique serveur) | un schéma, une vérité ; propagation de tous les modules |
| 3. Boucle générale mesurée, Soll et Ist déduits | plan A vivant : chaîne de l'heure, conditions, goulot, écarts en heures |
| 4. 15 profils branchés | boucles de profil, Mein Zwilling = filtre du Planspiel |
| 5. Zwilling dans chaque module, assistants raccordés | les 73 quartiers et les 7 organes reliés |
| 6. Observateur, anomalies, contrôle du déroulé | capacités 3, 4 (immédiat) et 5 sur le schéma |
| 7. Regler, Fristen, simulateur commun, autonomie unique, entraînement | « Und wenn jetzt », mode Regler, « Übernehmen » |
| 8. Retrait des anciennes cartes | un seul Zwilling |

Le premier livrable visible sera le **schéma en lecture**, c'est-à-dire les plans A, B et C au présent, avec les données réelles déjà disponibles. Ce qui n'est pas encore mesuré y sera marqué honnêtement.

**Ce qui est encore à construire** (limites du ch. 17) :
- la traduction des écarts en heures ;
- les effets croisés entre maillons ;
- la prévision ;
- la détection d'anomalies ;
- l'optimisation.

---

#### 15. Couverture : où chaque partie des concepts est utilisée

| Source | Utilisé dans le Planspiel |
|---|---|
| Ch. 1 L'idée | §1 |
| Ch. 2 Regelkreis, 4 règles de régulation | §2 plan A, §3 |
| Ch. 3 Boucle générale, chaîne de l'heure, conditions, Soll qui descend, écarts additionnés, goulot, effets croisés | §2, §3, §4, §6 |
| Ch. 4 Soll et Ist sans saisie, 6 sources du Soll, Fristen réglables (3 portées) | §3, §6 (Regler) |
| Ch. 5 12 capacités, 6 gestes | §7 |
| Ch. 6 Zwilling dans chaque module | §9 |
| Ch. 7 Organes, 7 raccordements, assistants avant/après, place de l'IA | §8, §12 |
| Ch. 8 Grands groupes (Palantir, Celonis, Siemens, Kinaxis, centres de contrôle, o9, autonomie) | §1, §2, §6 |
| Ch. 9 1535 lignes, 73 modules, 9 domaines | §9 |
| Ch. 10 Distribution, 11 règles, charge par profil, moteur unique | §9 |
| Ch. 11 Les 15 boucles de profil | §10 |
| Ch. 12 4 vitesses, boucle d'apprentissage, canal d'alarme | §4 (zoom), §7 (capacité 11) ; la boucle d'apprentissage mensuelle complète vient en phase « passé/avenir » |
| Ch. 13 Propagation, simuler avant d'agir | §6 |
| Ch. 14 Autonomie action par action (1 à 5) | §3, §6, §8 |
| Ch. 15 Leitstand, Mein Zwilling, Regler, paramétrage sur une page | §1, §6, §10 |
| Ch. 16 Lundi matin | §6, §13 |
| Ch. 17 Mise en œuvre, base existante, garde-fous, limites | §12, §14 |
| Annexe KATALOG-1213.json | §9 |
| Concept Netz (5 briques, signal, routage, moteur, niveaux, garde-fous, Steuerung, poste de pilotage, règles) | §2 plan B, §3, §5, §6, §12 |
| Entreprise vivante (5 questions, dossier vivant, règles communes, Kompass par rôle) | §3, §10, §12 |
| 12 capacités par écran (FAEHIGKEITEN-1213) | §7, §9 |
| Maquette d'exemple de la propriétaire | §11 |

**Ce qui est volontairement reporté** au-delà du présent, comme demandé par la propriétaire :
- le rejeu des semaines passées ;
- la prévision sur 4 semaines et plus ;
- la boucle d'apprentissage mensuelle complète.

Leur place est déjà prévue sur le même schéma.
