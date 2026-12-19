# Propositions D1 · D2 · D5 · D13 (K-PROPOSITIONS, compte 3, ordre COORD2 n°50, 19.12.2026 ~20:48Z)

Base : `reprise/pose-1218-n-essai` @ 8246c9bf7d. Document seulement : aucun code d'app, aucune clé, aucune migration.
Tableau lu : `docs/plan-1217/compte3/DECISIONS-A-PRENDRE.md` (branche `reprise/plan-1217`), y compris « TRANCHÉES PAR COORD2 ».
Concept : `docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md` (abrégé **CONCEPT**), §19.1 = l. 1476-1491.
Paie : aucun fichier de paie ouvert. `src/lib/woche.js` a seulement été COMPTÉ (`git grep -c packWeek` = 10), jamais lu.
COORD2 tranche ; rien ici n'est décidé.

---

## D1 · Prix d'un renfort (par Std.)

**Question.** Quel prix par heure pour un renfort externe (Verstärkung) ?

**Sources.**
- §19.1 (CONCEPT:1487) : « Quels prix afficher ? | Totaux autorisés, postes inconnus et hypothèses de calcul, sans détail individuel de paie ». **Aucun chiffre.**
- Seul chiffre écrit : l'exercice du ch. 09, CONCEPT:646 « E-A et E-B sont deux renforts distincts, proposés respectivement sur A pour 320 € et B pour 400 € » — par **renfort sur un poste de 8 h** (CONCEPT:635 « Chaque poste représente huit heures comptées »), pas par Std. Et CONCEPT:631 : « **Exercice de référence entièrement fictif.** Les prix, durées et ressources ci-dessous sont inventés ».
- Code : le seul prix réel lu est `auftrag.fremdPreise` « {code:€ je Schicht} » (`src/lib/zwilling/machbarkeit.js:316`, `:716`), repris par `src/modules/v2/ziel/lesen/realZustand.js:11`, `:65-68` (« auftrag.fremdPreise (nicht erfasst) » s'il manque). Unité : **€ par Schicht et par fonction**, pas par Std.
- `docs/v2-1216/arbitrages/ARBITRAGES-19-1.md:181` : « renfort par Schicht … à fournir par le Chef ».
- Autres docs (`git grep` renfort/Verstärkung + montant, hors concept) : 0 trouvé.

**Proposition.** **Aucun chiffre écrit par Std. trouvé : le chiffre doit venir du Chef.** Aucune division 320 / 8 (ce serait une estimation).
Note pour COORD2 (pas une proposition) : D3 a été adopté depuis le même exercice fictif (55 €, CONCEPT:648). Le seul équivalent écrit pour D1 est « 320 € par renfort et par poste de 8 h » (CONCEPT:646, fictif) ; il ne répond pas à l'unité « par Std. ». Le code réel attend d'ailleurs « € je Schicht », pas « € je Std. ».

**Ce que ça changerait.** Rien tant que le Chef n'a pas donné le chiffre : le levier « externe Verstärkung » reste « nicht gemessen » (`realZustand.js:68`). Aucune clé, aucun lot.

## D2 · Prix de location (véhicule)

**Question.** Quel prix pour une location de véhicule ?

**Sources.**
- §19.1 (CONCEPT:1487) : même ligne que D1, **aucun chiffre.**
- Exercice fictif, CONCEPT:647 : « V-L est une location possible sur C pour 90 € » — prix pour la nuit de l'exercice, sans unité (jour, Schicht) écrite ; CONCEPT:631 : prix « inventés ».
- `ARBITRAGES-19-1.md:96` : « Location de véhicule : aucun prix. » ; `:181` « location de véhicule par jour … à fournir par le Chef ».
- Code : aucune constante ni champ de prix de location de véhicule lu par la V2 (`git grep` mietPreis / MIET_PREIS : 0 trouvé). Les montants « MIETE » des docs de test (`docs/TEST-ULTIME/INVARIANTS.md:312` etc.) sont des loyers d'Unterkunft de banc, pas une location de véhicule.

**Proposition.** **Aucun chiffre écrit trouvé : le chiffre doit venir du Chef.** (Seul « 90 € » de l'exercice fictif, sans unité.)

**Ce que ça changerait.** Rien : coût de location « nicht gemessen ». Aucune clé, aucun lot.

---

## D5 · Les 10 arbitrages du §19.1

**Source mot pour mot** : CONCEPT:1482-1491 (en-tête l. 1480) (tableau « Question | Proposition de départ | Qui doit l'instruire »).
Contexte : ils sont déjà tranchés comme constantes de référence (`src/modules/v2/zeit/glossar.js:43-53`, `ARBITRAGE`), instruits option par option dans `docs/v2-1216/arbitrages/ARBITRAGES-19-1.md`. `glossar.js:7-9` : « aucun code ne lit ARBITRAGE (seuls les bancs) — chaque décision est appliquée par la constante de son moteur ».

| # | Question (mot pour mot) | Proposition de départ du concept (mot pour mot) | Proposition K-PROPOSITIONS (une ligne) | Justification (fichier:ligne) |
|---|---|---|---|---|
| A1 | « Quelle source établit une commande ferme ? » | « Référence client ou besoin explicitement confirmé, avec étiquette distincte pour toute quantité inférée du planning » | Garder « Basis Plan » partout tant qu'aucun lecteur d'Auftrag confirmé n'existe ; déclarer « ferme » reste un geste manuel dans Projekte. | `zeit/zahlen.js:82-84` (basis « Auftrag » / « Basis Plan ») ; `ansicht/lage/modell.js:122` `quelleUnabhaengig: false` en dur ; `glossar.js:44`. Lecteur d'Auftrag : `projekte/**` non lu (zone B) → pas de proposition plus loin. |
| A2 | « Quels services sont indivisibles ? » | « Définition par type de prestation et version du besoin. Toute règle inconnue reste à vérifier. » (+ note R-A, CONCEPT:1483) | Indivisible par défaut (déjà codé) ; `teilbar: true` seulement posé explicitement par la Disposition sur le Kasten (voir D13). | `kern/vertrag.js:10`, `:36` ; `l0/regeln.js:134-139` ; `resilienz/fragilitaet.js:147`, `:161` ; `modell/auftrag.js:266-277` (la version du besoin inclut déjà `teilbar`) ; `glossar.js:45`. |
| A3 | « Jusqu'où protéger une vacation confirmée ? » | « Maintien par défaut. Toute exception documentée conserve la version antérieure et son autorisation. » | Protégée par défaut ; exception seulement humaine (Disposition ou Direction), version d'avant et auteur gardés dans le dossier de la Vernetzung. | `zeit/zahlen.js:41` `gewinnMarginal` (variante qui perd des heures fermes = verworfen) ; `resilienz/fragilitaet.js:29` `entfernen(…, { geschuetzt })` ; `zeit/vertraege.js:101` ; `glossar.js:46`. |
| A4 | « Quelle réserve exiger ? » | « Commencer par tester la perte d'une ressource critique à la fois, puis les dépendances communes » | Exiger N-1 (une ressource critique perdue à la fois) ; montrer les dépendances communes sans les exiger ; aucun pourcentage (le concept n'en donne pas). | `resilienz/fragilitaet.js:110` `einzelpunkte`, `:127` `reserve(…, { ohne })` ; `glossar.js:47`. |
| A5 | « Comment choisir entre coût et résistance ? » | « Montrer les deux valeurs et les perturbations précises auxquelles chaque variante résiste » | Deux colonnes sans score combiné ; la Direction choisit ; coût « nicht gemessen » tant que D1/D2 manquent. | `zeit/zahlen.js:130` `zusatzKosten` (total partiel dit partiel) ; `fragilitaet.js:29` ; `glossar.js:48`. Un score exigerait une pondération que personne n'a écrite. |
| A6 | « Quels prix afficher ? » | « Totaux autorisés, postes inconnus et hypothèses de calcul, sans détail individuel de paie » | Prix existants seulement (D3 = 55 € adopté, « simuliert ») ; sinon « nicht gemessen · n Werte fehlen » ; jamais de paie. | `l0/messung.js:51` `summe` (absent ≠ 0) ; `teamUnterkunft1219/index.js:9` ; `autonomie/zulaessigkeit.js` (domaine lohn refusé) ; `glossar.js:49`. |
| A7 | « Quand une donnée devient-elle trop ancienne ? » | « Fixer la limite par source et horizon, selon le dernier délai utile d'intervention » | Déjà tranché par D4 : la table `maxalter.gen.json` telle quelle. Rien de plus à proposer. | DECISIONS-A-PRENDRE D4 « ADOPTÉ » ; `glossar.js:50` `maxAlter: null` (valeur de référence, la table prime). |
| A8 | « Quels gestes peuvent partir seuls ? » | « Appliquer les niveaux effectifs et protections existants. Évaluer chaque nouveau geste de la V2 séparément. » | Gestes Autopilot existants à leur niveau ; tout nouveau geste V2 : fiche, clé AUS, niveau 1 par défaut ; paie et Projekte jamais autonomes ; Lexoffice jamais (D8). | `autonomie/zulaessigkeit.js:73` `effektiveStufe`, `:108` `gesteZulaessig` ; `glossar.js:51` ; D7/D8 tranchés. |
| A9 | « Quelle information conserver pour apprendre ? » | « Le strict nécessaire pour expliquer l'action et sa mesure, conformément aux droits et règles existantes du module » | Minimum : action, auteur, date, version d'avant, mesure (population, période, résultat), source ; jamais paie, motif d'absence ni lieu de vie. Cohérent avec D6 adopté. | `zeit/vertraege.js:101` `messungErgaenzen`, `:106` `pruefeMessung` ; `glossar.js:52` ; D6 « ADOPTÉ ». |
| A10 | « Quel écran ouvrir en premier ? » | « Direction sur les décisions, terrain sur la prochaine mission, gestionnaire sur ses obligations datées » | Premier écran par profil selon `erstesBild` (leitung → Entscheidungen, feld → nächster Einsatz, sachbearbeitung → datierte Pflichten), sous une clé AUS. | `glossar.js:53` ; `git grep erstesBild` : seulement `glossar.js:9` et `:53` → aucun écran ne l'applique aujourd'hui (lot F10). |

**Ce que ça changerait.** Rien dans le code pour A1-A9 (constantes déjà en place, `glossar.js:43-53`) : COORD2 confirme ou corrige la ligne. A2 dépend de D13. A10 : seul point qui demande un lot (F10, clé AUS existante ou à créer, à vérifier par le lot).

---

## D13 · Source du type de prestation (Leistungsart) et qui fixe « teilbar »

**Question.** Où saisir la Leistungsart (ou la règle teilbar), et qui la fixe ?

**Sources.**
- Constat : le plan réel ne porte aucun type de prestation (`src/modules/v2/personal/lesen/wocheLesen.js:63-80` : titles, days, pers, soll) ; `planLesen.js:10` « le Kasten entier est UNE équipe indivisible (concept ch. 09 ; décision R-B, à confirmer par métier) ». `planLesen.js` ne pose jamais `teilbar` (`git grep teilbar` dans ce fichier : 0 trouvé).
- Aucune Leistungsart dans l'app : `src/lib/erfahrung/statistik.js:18-21`, `:55-56` « Leistungsart: nicht erfasst — die App führt dieses Feld nicht ».
- Concept §19.1 A2 (CONCEPT:1483) : « Définition par type de prestation et version du besoin. Toute règle inconnue reste à vérifier. » — à instruire par « Disposition, Projet et Qualité ». CONCEPT:545 : « Toute division de l'équipe exige une règle du projet qui l'autorise. »
- Le moteur sait déjà lire `teilbar` sur le Bedarf : `kern/vertrag.js:5`, `:36` ; `anschluss/lesen.js:126` et `anschluss/gesamtEcht.js:83` le transmettent ; `personal/motor.js:325-326` en fait une équipe par poste ; `modell/auftrag.js:277` l'inclut dans la version du besoin.
- Modèle de stockage existant : la Sollbesetzung est une donnée **du Kasten**, saisie dans le Wochenplan, qui voyage redondante sur chaque Schicht dans le sidecar (`src/data/repositories/planung.js:327` `sl`, relue `:425`) ; même chemin pour `eg`, `zl`, `sp` (`:322-326`). Pas de colonne nouvelle pour ces marques.

**Proposition (une seule).**
1. **Ne pas créer de Leistungsart.** Saisir directement la règle : un drapeau **`teilbar` sur le Kasten**, à côté de la Sollbesetzung, dans le Wochenplan. Absent = indivisible (R-A, inchangé). Le Kasten est déjà l'unité « besoin » (`planLesen.js:5`), et la version du besoin porte déjà `teilbar` (`auftrag.js:277`) → « par version du besoin » est respecté sans rien ajouter.
2. **Qui fixe** : la Disposition (profils chefin et dispo), Kasten par Kasten, case « teilbar » non cochée par défaut ; texte au survol « Nur wenn das Projekt die Teilung erlaubt » (CONCEPT:545). La V2 ne pose jamais le drapeau elle-même.
3. **Lecture** : `planLesen.js` passe `teilbar: true` au Bedarf seulement si le Kasten le porte ; sinon rien ne change (le lot `fix:v2_teilbar_regel_1219` garde son « unteilbar: 0 Std. bereit · falls teilbar: X Std. »).
4. **Migration** : aucune a priori — même chemin que `sl` (sidecar existant).

**Écart / limite déclarée.** `planung.js:317-320` dit que les marques du Kasten passent aussi par `packWeek` (clé `e`), second chemin d'enregistrement. `packWeek` est dans `src/lib/woche.js`, fichier **interdit (paie), non lu**. Si ce chemin doit aussi porter `teilbar`, le lot touche un fichier de paie → décision du Chef, ou preuve (par quelqu'un qui peut le lire) que le chemin `planung.js` suffit. Sans cela, l'alternative est une table à part (`kasten_regel` ou équivalent) = **migration inévitable** (non écrite ici).

**Ce que ça changerait.** Lot K-TEILBAR-KASTEN, clé AUS `concept:v2_teilbar_kasten_1219` (nom proposé) : case dans le Kasten + `sl`-like `tb` dans le sidecar + lecture dans `planLesen.js`. AUS = identique à aujourd'hui.

---

## Écarts

- Aucun fichier de paie ouvert. `src/lib/woche.js` : un seul COMPTE (`git grep -c packWeek` = 10), pour savoir où vit `packWeek` ; contenu non lu.
- `src/modules/projekte/components/MachbarkeitPanel.jsx` apparaît dans une sortie `git grep fremdPreise` (lignes seules, fichier non ouvert) ; il n'est pas cité comme source.
- Aucun autre.
