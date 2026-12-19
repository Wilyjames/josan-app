# V2 · Les 10 arbitrages du §19.1, instruits (C2-ARBITRAGES, lot F7, 19.12.2026)

Base lue : `origin/reprise/pose-1217-l` @ 21031e1076. Document seulement : aucun code, aucune clé, aucune migration.
Source des questions : `docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md`, §19.1 (tableau « Décisions de conception à trancher avant un déploiement »).

## 0. Ce qui était déjà tranché (rien n'est refait ici)

- **ADAPTATION §5** (`docs/v2-1216/ADAPTATION.md`, R-A, vague 2) tranche déjà les dix questions : « Arbitrages du ch. 19.1, tranchés (R-A, vague 2) ». Les décisions sont des constantes : `src/modules/v2/zeit/glossar.js:38-49` (`ARBITRAGE`). Deux d'entre elles ont un banc : `src/modules/v2/zeit/__tests__/zeit.test.js:271` (« unteilbar ») et `:276` (« Preise »).
- **LISTE-RESTE-V2-1218 §H** (`docs/plan-1217/etude-v2/LISTE-RESTE-V2-1218.md` sur `reprise/plan-1217`) : « Les 10 arbitrages du §19.1 | propriétaires métier | à instruire ». La même section tranche aussi : « Pilote par profil | coordination | **tranché** : oui, clé par profil », « `autopilot:ln_1214` | coordination | **tranché** : reste AUS », « Stockage des dossiers de décision | coordination | **tranché** : réutiliser l'ordre de la Vernetzung (un seul exécuteur) ». Elle laisse deux points ouverts : les prix (renfort, location, nuit) et le `maxAlter` de chacune des 15 sources.
- **Ordres du Chef** (PROMPT-COMPTE-2 §2 et §2bis) : la paie est intouchable ; « Tout doit être eingestellt pour que ça marche automatiquement, sauf la paie et les projets » ; les noms des Mitarbeiter sont visibles par tout profil du bureau (18.12) ; on n'affiche jamais de motif d'absence.

Ce document n'ouvre donc pas de nouveau débat. Pour chaque arbitrage, il montre où le code applique la décision, quelles options restent, ce qu'elles entraînent, et ce qu'il faut encore demander au Chef. **Tout ce qui touche la paie, ou les projets (Projekte, Aufträge, Nachträge, Angebote), est noté « manuell, auf Wunsch des Chefs ».**

Fichiers de paie : non ouverts (règle §2). L'un d'eux, `src/lib/woche.js`, apparaît dans un `git grep` de « ARBITRAGE » ; il n'a pas été ouvert.

---

## A1 · Quelle source établit une commande ferme ?

- **Concept** : « Référence client ou besoin explicitement confirmé, avec étiquette distincte pour toute quantité inférée du planning » (Direction et Projet).
- **Code aujourd'hui**
  - `src/modules/v2/zeit/zahlen.js:82-84` `bedarfsDeckung` : `basis` vaut « Auftrag » si `quelleUnabhaengig`, sinon « Basis Plan », avec la limite « Keine vom Plan unabhängige Bestellung gelesen. ».
  - `src/modules/v2/ansicht/lage/modell.js:116` et `:121` : la Lage appelle ce calcul avec `quelleUnabhaengig: false` **en dur**. Aujourd'hui, la V2 affiche donc toujours « Basis Plan ».
  - Lecteur d'une référence client ou d'un Auftrag confirmé : aucun dans `src/modules/v2/**`. `src/modules/projekte/**` est en zone interdite (B) : nicht gelesen.
- **Déjà tranché** : ADAPTATION §5 : « Référence client ou besoin explicitement confirmé ; une quantité déduite du plan porte « Basis Plan » ». Valeur : `glossar.js:39` `festeBestellung`.
- **Options**
  1. *Statu quo* : tout est « Basis Plan » tant qu'aucun lecteur d'Auftrag n'existe. Conséquence : l'information reste honnête, mais aucune quantité n'est jamais dite « ferme ».
  2. *Lecteur en lecture seule* d'un champ de confirmation de l'Auftrag (référence client renseignée ou statut confirmé). L'étiquette « Auftrag » n'apparaît que si le champ est lu. Conséquence : il faut un fichier voisin hors `projekte/**` et connaître le champ exact (BESOIN COMPTE 1).
  3. *Confirmation inférée* (par exemple, une vacation planifiée depuis longtemps est considérée comme ferme). Conséquence : on invente une commande, ce qui est contraire à « Rien d'inventé ». **Rejetée.**
- **Proposition** : l'option 2, en lecture seule. **La déclaration « ferme » reste un geste humain dans Projekte : Projekte manuell, auf Wunsch des Chefs.** La V2 ne fait que lire le statut ; elle ne le pose jamais.

## A2 · Quels services sont indivisibles ?

- **Concept** : « Définition par type de prestation et version du besoin. Toute règle inconnue reste à vérifier. » (Disposition, Projet et Qualité).
- **Code aujourd'hui**
  - `src/modules/v2/kern/vertrag.js:10` : `teilbar` absent vaut false, « un service est INDIVISIBLE sauf mention explicite » ; contrôle du type à `:36`.
  - `src/modules/v2/l0/regeln.js:116` et `:134-135` `stundenEinmal` : un service indivisible menacé perd toute sa durée.
  - `src/modules/v2/resilienz/fragilitaet.js:147` `exposition(…, { teilbar = false })`.
  - Bancs : `l0/__tests__/sechs-versuche.test.js:63` et `:175` (R45 : 8 Std. fractionnable, 0 Std. indivisible) ; `zeit/__tests__/zeit.test.js:271`.
  - Base de données : aucune colonne (ADAPTATION §3 : « Caractère indivisible/fractionnable d'un service : aucune colonne → indivisible par défaut »).
- **Déjà tranché** : ADAPTATION §5 : « Tous, sauf `teilbar: true` explicite dans le Bedarf ». Le chapitre 19 d'ADAPTATION ajoute : « Décision R-A, à valider par REPRISE ».
- **Options**
  1. *Indivisible par défaut* (statu quo). Conséquence : c'est l'option la plus prudente, car on ne promet jamais une couverture partielle. Elle peut sous-estimer le gain d'une mesure sur un poste réellement fractionnable.
  2. *Table par type de prestation* (catalogue → `teilbar`). Conséquence : il faut une donnée qui n'existe pas encore, donc une migration et une saisie par la Disposition. Sans cette saisie, on revient à l'option 1.
  3. *Fractionnable par défaut*. Conséquence : on surestime le service rendu (les « 8 h deviennent 16 » du ch. 03). **Rejetée.**
- **Proposition** : l'option 1, posée comme valeur par défaut (déjà dans le code). L'option 2 n'est retenue que si la Disposition fournit la liste, et elle reste une saisie du bureau. Aucune migration n'est demandée maintenant.

## A3 · Jusqu'où protéger une vacation confirmée ?

- **Concept** : « Maintien par défaut. Toute exception documentée conserve la version antérieure et son autorisation. » (Disposition et Direction).
- **Code aujourd'hui**
  - `src/modules/v2/zeit/zahlen.js:41-47` `gewinnMarginal` : une variante qui fait perdre des heures **fermes** à un site est `verworfen`, avec le motif « Feste Stunden gehen verloren: … ».
  - `src/modules/v2/resilienz/ersatz.js:53` `besteZuteilung(…, { geschuetzt, fest })` et `fragilitaet.js:29` `entfernen(…, { geschuetzt })` : les affectations protégées ne sont pas déplacées.
  - `src/modules/v2/zeit/vertraege.js:101` : la prévision d'origine est conservée, et une mesure ne l'écrase pas.
- **Déjà tranché** : ADAPTATION §5 : « Maintien par défaut ; une variante qui retire des heures fermes est écartée ». Valeur : `glossar.js:41` `bestaetigteSchichtSchuetzen: true`. Stockage de l'exception : LISTE-RESTE §H, « réutiliser l'ordre de la Vernetzung (un seul exécuteur) ».
- **Options**
  1. *Protection absolue* : aucune variante ne touche une vacation confirmée. Conséquence : c'est simple, mais une crise (ch. 09) peut devenir insoluble sans geste humain.
  2. *Protection par défaut, exception humaine documentée* (statu quo + dossier). Conséquence : la variante qui déplace une vacation confirmée est affichée comme « verworfen » avec son motif. Seule une décision humaine (Disposition ou Direction) peut la reprendre, et le dossier garde la version d'avant et le nom de la personne qui a autorisé.
  3. *Seuil automatique* (on déplace si le gain dépasse X Std.). Conséquence : le système décide seul de retirer un engagement pris. **Rejetée.**
- **Proposition** : l'option 2. Aucune exception automatique. L'autorisation passe par le dossier de décision unique (Vernetzung).

## A4 · Quelle réserve exiger ?

- **Concept** : « Commencer par tester la perte d'une ressource critique à la fois, puis les dépendances communes » (Direction et responsables des ressources).
- **Code aujourd'hui**
  - `src/modules/v2/resilienz/fragilitaet.js:110` `einzelpunkte` : les points uniques, retirés un par un.
  - `fragilitaet.js:127` `reserve(…, { ohne, max = 50 })` : le nombre de postes en plus que l'équipe peut couvrir, y compris quand une ressource commune est retirée (`ohne`).
  - L0 compte une personne une seule fois dans la réserve (ADAPTATION §5).
- **Déjà tranché** : ADAPTATION §5 : « D'abord la perte d'une ressource critique, puis les dépendances communes ». Valeur : `glossar.js:42` `reserve`.
- **Options**
  1. *N-1 sur les ressources critiques* : chaque engagement prêt doit résister à la perte de n'importe quelle personne, véhicule ou lit critique, un à la fois. Conséquence : le test est lisible et rapide. Les pannes communes (un véhicule qui porte trois personnes) n'apparaissent qu'à l'étape 2.
  2. *N-1, puis dépendances communes* (le statu quo, étendu). Conséquence : on attrape la Fahrgemeinschaft ou le logement commun. Le calcul est plus long et reste borné par le solveur (200 000 nœuds, `ersatz.js:53`).
  3. *Quota fixe* (par exemple, 10 % de personnel en réserve). Conséquence : le concept ne donne aucun chiffre, ce serait donc un chiffre inventé. **Rejetée.**
- **Proposition** : l'option 2. Valeur par défaut posée : la **réserve exigée = résister à la perte d'une ressource critique (N-1)**, et l'écran montre en plus les dépendances communes sans les exiger. Aucun pourcentage.

## A5 · Comment choisir entre coût et résistance ?

- **Concept** : « Montrer les deux valeurs et les perturbations précises auxquelles chaque variante résiste » (Direction et Statistique).
- **Code aujourd'hui**
  - `src/modules/v2/resilienz/kosten.js:44` `kostenNachBuchung` et `:25` `summe`.
  - `src/modules/v2/zeit/zahlen.js:130` `zusatzKosten` : seuls les postes dont le prix existe sont comptés, et le total partiel est dit partiel.
  - `fragilitaet.js:29` `entfernen` : les perturbations auxquelles une variante résiste.
- **Déjà tranché** : ADAPTATION §5 : « Les deux valeurs, avec les perturbations auxquelles chaque variante résiste ». Valeur : `glossar.js:43`. LISTE-RESTE §H : prix du renfort, de la location et de la nuit « à fournir : sinon les écrans disent « nicht gemessen » ».
- **Options**
  1. *Deux colonnes côte à côte, sans pondération* (statu quo). Conséquence : la Direction choisit, et la V2 n'impose aucun taux de change entre l'euro et la résistance.
  2. *Score combiné* (€ par perturbation absorbée). Conséquence : il faut une pondération que personne n'a fixée, et un score n'est pas un gain mesuré (ch. 03, raison D). **Rejetée.**
  3. *Le moins cher parmi les variantes qui passent le N-1* (A4). Conséquence : c'est un ordre de présentation par défaut, pas une décision. Sans prix lu, l'ordre se fait sur la résistance seule.
- **Proposition** : l'option 1 pour l'affichage, et l'option 3 seulement comme **ordre de tri par défaut**. Le choix reste un geste de la Direction. Tant que les prix ne sont pas fournis, le coût s'affiche « nicht gemessen ».

## A6 · Quels prix afficher ?

- **Concept** : « Totaux autorisés, postes inconnus et hypothèses de calcul, sans détail individuel de paie » (Statistique et responsables habilités).
- **Code aujourd'hui**
  - `src/modules/v2/l0/messung.js:51` `summe` : un prix absent ne vaut jamais 0. Le texte devient « nicht gemessen · n Werte fehlen », et des unités différentes donnent « nicht_vergleichbar ».
  - Banc : `zeit.test.js:276`.
  - Prix lus aujourd'hui (ADAPTATION §0.3) : nuitée `unterkunft/erfahrung.js:38`, renfort `auftrag.fremdPreise` (`lib/zwilling/machbarkeit.js:316,716`), loyer `kostenMonat`. Location de véhicule : aucun prix.
  - Paie : `src/modules/v2/autonomie/zulaessigkeit.js:99-105` refuse toute action du domaine `lohn` avant de lire quoi que ce soit.
- **Déjà tranché** : ADAPTATION §5 : « Seulement les prix existants ; sinon « nicht gemessen » ; jamais de détail de paie ». ADAPTATION §0.3 : les montants du ch. 09 (320 €, 400 €…) sont « jamais affichés dans l'app ». Règle du Chef : « Jamais de montant de paie à l'écran ».
- **Options**
  1. *Statu quo* : prix existants seulement, le reste « nicht gemessen ». Conséquence : la plupart des décisions de crise restent non chiffrées.
  2. *Le Chef fournit trois prix de référence* (renfort par Schicht, location par jour, nuitée), saisis par le bureau dans une donnée existante. Conséquence : on obtient des décisions chiffrées, et chaque prix affiche sa source et sa date.
  3. *Coût salarial interne* pour comparer les variantes. Conséquence : c'est de la paie. **Exclu : Lohn manuell, auf Wunsch des Chefs.**
- **Proposition** : l'option 1 maintenant, puis l'option 2 dès que le Chef donne les prix. Affichage : totaux par variante, nombre de postes inconnus et hypothèse (« Preis laut … vom … »). Le détail est réservé aux profils habilités, et il n'y a jamais de ligne individuelle de paie.

## A7 · Quand une donnée devient-elle trop ancienne ?

- **Concept** : « Fixer la limite par source et horizon, selon le dernier délai utile d'intervention » (chaque propriétaire métier).
- **Code aujourd'hui**
  - `src/modules/v2/zeit/zeitachse.js:85` `quelleBewerten` : l'état « veraltet » n'apparaît que si `maxAlter` est donné.
  - `src/modules/v2/anschluss/quellenZeit.js:75` lit une table `maxAlter` par source.
  - `quellenZeit.js:86` : sans table, le texte est « Gültigkeitsdauer der Quellen nicht festgelegt: „veraltet“ wird nicht beurteilt. ».
  - `glossar.js:45` : `maxAlter: null`.
- **Déjà tranché** : ADAPTATION §5 : « Fixé par le propriétaire de chaque source (`maxAlter`) ; sans valeur, pas de « veraltet » automatique ». LISTE-RESTE §H : « proposition par défaut à écrire par la coordination ». Ce travail est le lot **F6 C2-MAXALTER** (table JSON + banc) ; il n'est pas refait ici.
- **Options**
  1. *Pas de limite* (statu quo). Conséquence : une donnée vieille d'une semaine est dite « gelesen ».
  2. *Une limite unique* (par exemple, 24 Std. pour tout). Conséquence : elle est trop stricte pour les Stammdaten et trop lâche pour le planning du jour.
  3. *Limite par source et horizon* = le dernier délai utile d'intervention de la source (la table de F6). Conséquence : c'est la règle du concept. Les valeurs sont proposées par défaut, et la fiche de chaque valeur porte sa source.
- **Proposition** : l'option 3, en reprenant la table de F6 telle quelle dès qu'elle est livrée, et la clé de F6 est allumée par le compte 1. En conformité avec §2bis, aucune source ne reste sans valeur. Pour les sources de paie, rien n'est lu, donc aucune limite n'est fixée.

## A8 · Quels gestes peuvent partir seuls ?

- **Concept** : « Appliquer les niveaux effectifs et protections existants. Évaluer chaque nouveau geste de la V2 séparément. » (Direction et propriétaire du geste).
- **Code aujourd'hui**
  - `src/modules/v2/autonomie/zulaessigkeit.js:67` `effektiveStufe` et `:99` `gesteZulaessig` : six contrôles (`:49`), avec `ausgefuehrt: false` toujours. C'est une lecture seule, qui n'exécute rien.
  - Un geste sans domaine connu donne « Diese Aktion ist keinem Bereich zugeordnet — sie läuft nicht von allein ».
  - Domaines existants : `lib/autopilot/autopilot.js:12-13` (`netz, plan, terrain, ln, geld, res, verw, komm`, cité par ADAPTATION §0.5).
- **Déjà tranché** : ADAPTATION §5 : « Seulement les gestes Autopilot existants, à leur niveau ; aucun nouveau geste V2 ». ADAPTATION §0.5 : « `geld` reste aus ; la paie n'est pas un domaine ». LISTE-RESTE §H : « `autopilot:ln_1214` … reste AUS, les pas LN passent par la Vernetzung ». Un seul exécuteur : la Vernetzung.
- **Options**
  1. *Statu quo* : la V2 propose et l'exécution reste aux gestes existants, à leur niveau. Conséquence : il n'y a aucun nouveau risque d'écriture. La V2 ne gagne rien en autonomie.
  2. *Chaque nouveau geste V2 passe par une fiche* (clé AUS, niveau 1 « Vorschlag » par défaut, montée de niveau par décision de la Direction après mesure). Conséquence : c'est conforme au concept, plus lent, et traçable.
  3. *Niveau hérité du domaine* pour tout nouveau geste. Conséquence : le geste n'est pas évalué séparément, ce qui est contraire au concept. **Rejetée.**
- **Proposition** : l'option 1 maintenant, puis l'option 2 pour chaque futur geste. Valeur par défaut d'un nouveau geste : niveau 1. **Lohn et Projekte (Projekte, Aufträge, Nachträge, Angebote) : jamais autonomes, manuell, auf Wunsch des Chefs.** Lexoffice reste jamais automatique (migration `20261214160200`).

## A9 · Quelle information conserver pour apprendre ?

- **Concept** : « Le strict nécessaire pour expliquer l'action et sa mesure, conformément aux droits et règles existantes du module » (Métier, Administration et Qualité).
- **Code aujourd'hui**
  - `src/modules/v2/zeit/vertraege.js:101` `messungErgaenzen` : les observations sont ajoutées, et la prévision d'origine reste.
  - `vertraege.js:105` `pruefeMessung` exige `population`, `referenzzeit` et `ergebnis`.
  - Les moteurs V2 sont purs (aucune écriture serveur : banc « pureté » de `zeit.test.js`). Le stockage passe par le dossier de la Vernetzung (LISTE-RESTE §H).
- **Déjà tranché** : ADAPTATION §5 : « Le strict nécessaire pour expliquer l'action et sa mesure ». Valeur : `glossar.js:47`.
- **Options**
  1. *Minimum* : action, auteur, date, version d'avant, mesure (population, période, résultat) et source. Conséquence : on peut expliquer et mesurer sans données personnelles inutiles.
  2. *Tout l'état du jumeau à chaque décision*. Conséquence : le volume est lourd, et on garde des motifs d'absence ou des données personnelles non nécessaires. **Rejetée.**
  3. *Agrégats seulement*. Conséquence : on ne peut plus expliquer une décision précise (« Warum? »).
- **Proposition** : l'option 1. **Ne jamais conserver** : montant ou détail de paie (Lohn manuell, auf Wunsch des Chefs), motif d'absence (seulement « abwesend »), ville d'un Mitarbeiter. La durée de conservation suit les règles existantes du module qui porte le dossier (Vernetzung). Elle n'est pas fixée par la V2.

## A10 · Quel écran ouvrir en premier ?

- **Concept** : « Direction sur les décisions, terrain sur la prochaine mission, gestionnaire sur ses obligations datées » (utilisateurs pilotes).
- **Code aujourd'hui**
  - `glossar.js:48` `erstesBild: { leitung: "Entscheidungen", feld: "nächster Einsatz", sachbearbeitung: "datierte Pflichten" }`.
  - `git grep` : aucun code ne lit `erstesBild` en dehors de sa définition. La constante n'est appliquée par aucun écran.
  - Écrans V2 présents : `src/modules/v2/ansicht/` (Lage, Dossier, Vergleich, Krise, Selbst, MZ, Terrain…). L'ordre d'allumage de la tranche 17.2 est dans LISTE-RESTE §3, étape 0 : « Lage, Wochenplan, Dossier ; puis Vergleich, Krise, Selbst, MZ, Terrain ».
- **Déjà tranché** : ADAPTATION §5 (« R-D (maquette) »). LISTE-RESTE §H : « Pilote par profil | **tranché** : oui, clé par profil » (lot F10 C2-PILOT-PROFIL).
- **Options**
  1. *Même premier écran pour tous* (Lage). Conséquence : c'est simple, mais le terrain voit une vue de bureau.
  2. *Premier écran par profil* selon `erstesBild` : Geschäftsführung et Leitung → décisions ouvertes (Lage / Dossier) ; Mitarbeiter et Teamleiter → prochain Einsatz (Selbst / Terrain) ; bureau → obligations datées. Conséquence : le profil doit être relié au premier écran, ce qui se fait par le mécanisme de F10 (une clé par profil), sans épingle.
  3. *Choix laissé à l'utilisateur*. Conséquence : c'est contraire à §2bis (« tout eingestellt »), car il faut un réglage préalable.
- **Proposition** : l'option 2, avec la table `erstesBild` comme valeur par défaut, branchée par F10, clé AUS puis « Empfehlung: an » après la pose. Un compte Mitarbeiter ne voit que lui-même. Les noms des Mitarbeiter ne sont visibles que par les profils du bureau.

---

## Récapitulatif

| # | Question | Déjà tranché | Proposition (une ligne) |
|---|---|---|---|
| A1 | Commande ferme | ADAPTATION §5 | Lire le statut confirmé de l'Auftrag en lecture seule ; sinon « Basis Plan » ; déclarer ferme reste manuel (Projekte, auf Wunsch des Chefs). |
| A2 | Indivisible | ADAPTATION §5 (« à valider par REPRISE ») | Indivisible par défaut (déjà codé) ; `teilbar` seulement par liste explicite de la Disposition. |
| A3 | Vacation confirmée | ADAPTATION §5 + dossier Vernetzung (§H) | Protégée par défaut ; exception seulement humaine, avec version d'avant et autorisation dans le dossier. |
| A4 | Réserve | ADAPTATION §5 | Exiger N-1 sur les ressources critiques ; montrer les dépendances communes ; aucun pourcentage. |
| A5 | Coût ou résistance | ADAPTATION §5 | Deux colonnes sans score ; tri par défaut : le moins cher parmi ceux qui passent N-1 ; la Direction choisit. |
| A6 | Prix | ADAPTATION §5 + §0.3 | Prix existants seulement, sinon « nicht gemessen » ; trois prix de référence à fournir par le Chef ; jamais de paie. |
| A7 | Âge d'une donnée | ADAPTATION §5 ; table = lot F6 | Limite par source et horizon = dernier délai utile ; reprendre la table F6, sans source laissée vide. |
| A8 | Gestes autonomes | ADAPTATION §5 + §0.5 + §H | Gestes Autopilot existants seulement ; tout nouveau geste V2 : fiche, niveau 1 par défaut ; Lohn/Projekte jamais. |
| A9 | Mémoire | ADAPTATION §5 | Minimum : action, auteur, date, version d'avant, mesure, source ; jamais paie, motif ou ville. |
| A10 | Premier écran | ADAPTATION §5 + §H (clé par profil) | `erstesBild` par profil, branché par F10, clé AUS puis « Empfehlung: an ». |

## BESOIN COMPTE 1 (décisions à demander au Chef ou à la coordination 1)

1. **Prix de référence** (A5, A6) : renfort par Schicht, location de véhicule par jour, nuitée. Ils sont à fournir par le Chef (LISTE-RESTE §H). Sans eux, le coût reste « nicht gemessen ».
2. **Commande ferme** (A1) : quel champ de l'Auftrag dit « confirmé » (référence client, statut) ? Ce champ est dans `src/modules/projekte/**`, zone B, nicht gelesen. Il faut aussi confirmer que la déclaration reste manuelle (Projekte).
3. **Indivisible par défaut** (A2) : ADAPTATION le marque « à valider par REPRISE ». La validation reste à obtenir, et la Disposition doit dire si une liste de prestations fractionnables existe.
4. **Exception sur une vacation confirmée** (A3) : quels profils peuvent autoriser une exception (proposition : Disposition et Geschäftsführung) ?
5. **Premier écran par profil** (A10) : faire valider la table `erstesBild` par profil par les utilisateurs pilotes au moment de F10.
6. **`maxAlter`** (A7) : la table est livrée par F6 ; seul le compte 1 peut l'allumer.
