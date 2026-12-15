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

**Poses en cours ou prêtes** (vérifie d'abord dans le SYNC si elles ont abouti)
1. `dok/kette-zp-1215` @`0e676f35de`. Contenu :
   - la frise ZpKette du Leitstand premium D1, remise EN TÊTE avec des flèches, sous `hotfix:kette_kopf_1215` (demande de la propriétaire : « remets ma Kette der Stunde », « où sont les flèches ? ») ;
   - le complément #202 d'AUTO-LN (`register.js:34`).
   Staging fait à 01:54Z, paie IDENTIQUE. Ensuite : prod, puis la clé.
2. `dok/machbarkeit-1215` @`9c9396ede7` = `0e676f35de` + AUTO-PLAN `4a4e74418b` (`hotfix:machbarkeit_paar_1215`). Bancs en cours, puis pose et clé.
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
| AUTO-GELD | `z1/auto-geld-1214` | Écran Lexoffice/Geld à refaire en crème/or : aucun bloc bleu marine, aucune liste en double, une seule ligne discrète « Tankbelege gehen nie automatisch an Lexoffice — jeden Beleg prüfen und selbst freigeben. ». Le front `08e54cc163` a été REFUSÉ par la propriétaire. Relis son ETAT. |
| FUSION | `z1/zwilling-fusion-1213` @`8dd0dfc42f` | Base qui réunit tout ce qui est posé. Lui donner chaque lot posé. |

**Tâche planifiée** : 06:30 Berlin, rapport de nuit de l'autopilote, en français, pour la propriétaire.

---

## 5. Les 15 corrections (concept V2, ch. 18, numéros R), avec leur état réel

Chacune passe sous sa clé `hotfix:*_1215` : AUS identique à l'octet, banc rouge puis vert en UTC et en Berlin.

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

1. Lis `travail/DOK/SYNC-1214.md` depuis « 01:00Z — DOK », la carte prod et les ETAT des fenêtres.
2. Vérifie en lecture seule le front prod et les clés, puis le contrôle de paie (référence ci-dessus).
3. Termine les poses en cours (§4), dans l'ordre : kette-zp, machbarkeit, lesbar lot 3. Chaque fois : staging, prod, clé, contrôle de paie.
4. Relance les fenêtres sur ton compte, chacune avec un prompt court : sa branche, son ETAT, sa correction (§5) et les règles §1-§2.
5. Ouvre avec la propriétaire la discussion sur la maquette (§6) : propose, elle décide.
6. Écris chaque décision et chaque pose dans `travail/<TOI>/SYNC-1215.md` sur le bus.
