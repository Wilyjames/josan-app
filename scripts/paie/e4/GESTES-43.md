# E4 · plan des gestes du train 43 — réaligner les paramètres de paie PAR L'APP

Source : P50 lancé par M4 sur d2860f2093 (14.11, 32 requêtes READ ONLY, 0 échec, 94 personnes actives).
Ici : les codes et les comptes seulement. Aucun nom, aucun montant, aucune clé de personne.
La liste des personnes de chaque code est dans E4-PRIVE.md, chez M4, hors du dépôt et du bus.
**Aucun geste par SQL.** v2 (relecture paiea39-r …vuuq/…evhw, décision M4 …iqrv). Chemins relevés dans le code (fichier:ligne sur d2860f2093), pas dans l'app en marche.

| code | paramètre | compte | geste | profil |
|---|---|---|---|---|
| E4-04 | Vertragsart absente | 41 | **aucun geste au 43** — DÉCIDÉ par M4, mesuré : TROUS (§1) | — |
| E4-08 | contrat « ohne Zuschläge » | 1 | même écran, même colonne | Lohnbuchhaltung, GF |
| E4-07 | Krank non payé (défaut) | 71 | LOHN › Lohn (automatisch) › Konditionen › grille Absenzen | Lohnbuchhaltung, GF |
| E4-06 | Urlaubstage = défaut du contrat | 93 | VERWALTUNG › Stammdaten › colonne « Urlaub/J. » | Verwaltung, GF |
| E4-01 | Grundlohn absent | 19 | LOHN › Stundenlöhne › « Konditionen mit Gültig-ab » | Lohnbuchhaltung, GF |
| E4-13 | règle de Zuschlag app ≠ table | 7 | **aucun geste** — DÉCIDÉ par M4 : l'app est la source (§6) | — |

## Ordre, et pourquoi

1. **E4-04 : aucun geste au 43** (§1). Conséquence : les 41 fiches sans contrat restent sans contrat. Pour elles,
   E4-06 et E4-07 ne tombent pas (le défaut dépend du contrat) : c'est attendu, pas une faute du geste.
2. **E4-08**, LOHN › Stundenlöhne, colonne « Vertrag ».
3. **E4-07**, une règle par Vertragsart, une fois les Vertragsarten justes.
4. **E4-06**, personne par personne, contre les Lohnnachweise.
5. **E4-01**, avec le contrôle mis à jour (§5, fait au 43 @a148beb273).
6. **E4-13** : rien à faire (§6).

Après chaque étape, M4 relance E4 (LIESMICH.md). Le compte du code fait doit tomber à 0, ou au
nombre que la décision garde (cas voulus). Les autres codes ne doivent pas monter.

## 1 · E4-04 — Vertragsart absente (41) — DÉCIDÉ : aucun geste au 43, va dans TROUS

- **Règle de M4 (14.11, 21:01Z)** : un mois clos NE BOUGE PAS. Le geste n'est permis que par un vertragWechsel
  DATÉ (à partir du 1er jour du premier mois ouvert), avec un banc qui prouve que les mois clos sont identiques
  avant et après. Sinon, aucun geste : TROUS (E4-04-CONTRAT-SANS-VERLAUF). Pas de Nachtrag de masse, pas de SQL.
- **Mesure** (banc témoin `src/__tests__/t42-p50/e4-04-mois-clos.test.js`, monde inventé, 3/3) :
  - ① fiche SANS contrat (le cas E4-04) + vertragWechsel daté du 1er jour du mois ouvert : **aucun Verlauf
    n'est écrit** (l'ancien contrat est vide, vertrag.js:103-113), vertragAm rend le nouveau contrat dans le
    mois clos, et **le Nachweis du mois clos change** (nachweisMonat lit le contrat du mois, nachweis.js:259).
    Sous l'interrupteur VERTRAGWECHSEL_RUECKWIRKEND : pareil.
  - ② contraste, fiche AVEC contrat (le cas E4-08) + le même geste daté : le Verlauf garde l'ancien contrat
    jusqu'à la veille, et le Nachweis du mois clos est **identique**.
- **Donc l'app ne sait pas poser un contrat sur une fiche vide sans toucher les mois clos.** De plus, l'écran
  « Vertrag » (App.jsx:14126) date toujours d'aujourd'hui, sans date au choix.
- **Aucun geste E4-04 au 43.** À inscrire dans TROUS (E4-04-CONTRAT-SANS-VERLAUF) : pour le faire plus tard, il
  faudrait que vertragWechsel écrive un Verlauf « sans contrat » jusqu'à la veille, derrière un interrupteur
  AUS, avec ce banc passé du témoin au vert.
- Pour mémoire, l'écran : LOHN › Stundenlöhne › colonne « Vertrag » (App.jsx:14113). Profil : « Lohnsätze
  pflegen » (lohnsaetze.js:158). La fiche Stammdaten n'a pas de champ Vertrag.

## 2 · E4-08 — contrat « ohne Zuschläge » (1)

1. Menu **LOHN** › **Stundenlöhne** (App.jsx:3476 → vue `loehne`, :5880), section « STUNDENLÖHNE (BRUTTO €/H) »
   (:14101), chercher la personne (« Mitarbeiter suchen … », :14105), colonne **« Vertrag »** (:14113).
2. Les deux seuls contrats de ce type sont « Teilzeit 80 h · ohne Zuschläge » et
   « Teilzeit 100 h · ohne Zuschläge » (vertrag.js:25,27). Si le contrat signé prévoit des Zuschläge :
   choisir la même durée **sans** « · ohne Zuschläge ». Si c'est voulu : ne rien changer.
- Enregistrement au changement, sans bouton (App.jsx:14017). Profil : « Lohnsätze pflegen » (lohnsaetze.js:158).
- Mois clos : le banc ② de e4-04-mois-clos.test.js prouve que, sur une fiche qui A un contrat, le Nachweis d'un
  mois clos est identique avant et après le changement.
- **Ici la fiche A un contrat** : le changement vaut à partir d'aujourd'hui, l'ancien contrat reste au Verlauf
  jusqu'à hier. Si le contrat signé avait des Zuschläge depuis le début, les mois passés restent
  « ohne Zuschläge ». Ces mois-là ne se corrigent pas par ce geste : Nachtrag du mois (motif « E4-08 ») si le mois
  est clos, ou décision de M4. Jamais en changeant le contrat avec une date antérieure.
- Vérifier : E4-08 = 0, ou 1 si le cas est voulu (le noter dans la copie de M4).

## 3 · E4-07 — Krank non payé par le défaut (71)

1. Menu **LOHN** › **Lohn (automatisch)** (vue `lohnauto`, App.jsx:5891).
2. Onglet **« Konditionen »** (LohnBereich.jsx:2780).
3. Section « ABSENZEN & LOHN — WANN WIRD BEZAHLT? (JE VERTRAGSART) » (:2253).
4. Sur la ligne de chaque Vertragsart concernée : cocher la case de la colonne **Krank** (:2269).
   « Standard » (:2297) efface les règles de la ligne.
5. Enregistrement **au clic**, sans bouton. Pas de date.
- La règle vaut **par Vertragsart**, pas par personne : quelques cases règlent les 71.
- Profil : onglet visible pour Administrator, GF, Lohnbuchhaltung ; le serveur demande lohn.write.
- **Décision avant le geste (GF)** : la règle de paie Krank pour chaque Vertragsart non Vollzeit.
  Ce plan ne la tranche pas.
- Vérifier : E4-07 = 0. Attention, décocher écrit aussi une règle (krank:false) et fait aussi tomber
  le compte. Le 0 dit « une règle est posée », pas « la règle est juste ». Relire la grille.

## 4 · E4-06 — Urlaubstage = défaut du contrat (93)

1. Menu **VERWALTUNG** › **Stammdaten** (vue `stamm`, App.jsx:6019).
2. Section « Mitarbeiter (n) » (StammdatenSchirm.jsx:1087).
3. Colonne **« Urlaub/J. »** (:1116, champ :1143). Vide = défaut du contrat (Vollzeit 24, Teilzeit 12).
   Saisir le droit annuel du contrat signé.
4. Enregistrement **en quittant le champ** (Entrée ou clic ailleurs), sans bouton. Pas de date.
- Profil : qui écrit la fiche Mitarbeiter (défaut Administrator, GF, Verwaltung, Teamleitung).
  **La Lohnbuchhaltung n'a pas ce menu** : le geste revient à la Verwaltung, contre les Lohnnachweise.
- Ne saisir que si le droit signé diffère du défaut, ou pour le figer. Un défaut juste n'est pas une faute.
- Le champ passe par urlaubAnspruchAusFiche (P43) : sûr avec P43 v3 et son jeton. Les profils sont à confirmer
  à l'écran au 43 (ce plan est relevé dans le code).
- Vérifier : E4-06 descend du nombre de fiches saisies. Il ne tombe à 0 que si chaque fiche a son droit propre.

## 5 · E4-01 — Grundlohn absent (19)

**Fait au 43 (@a148beb273, banc ⑩ rouge puis vert) : le contrôle est mis à jour.** Avant, E4-01 lisait seulement
`state:lohnsaetze` (loehne[maId].std) et la table `lohn_stundensaetze`. Il ne lit **pas**
`state:lohnkonditionen`, où l'écran daté enregistre (modules/lohn/repository.js:426).
Un Grundlohn posé par « Konditionen mit Gültig-ab » est bien payé par l'app, mais il resterait compté.
Une partie des 19 peut donc déjà être payée. Correctif : E4-01 lit aussi `state:lohnkonditionen`
(art Grundlohn, non reprise, gültig ab ≤ aujourd'hui, la plus récente passe avant le taux non daté, comme
loehneAm). M4 relance E4 avec cette tête : le compte qui reste est le vrai.

Puis, pour chaque personne qui reste :
1. Menu **LOHN** › **Stundenlöhne**, en bas : **« Konditionen mit Gültig-ab »** (KonditionenGueltigAb.jsx:166).
2. « Mitarbeiter » (:206), « Art » = **Grundlohn** (:217), « Betrag je Stunde » (:239),
   « Gültig ab » (:248) = **au plus tôt le 1er jour du premier mois OUVERT**, « Notiz » (:255) = « E4-01 ».
   L'app refuse un Gültig ab dans un mois clos (KonditionenGueltigAb.jsx:121, mois fermés).
3. **« Speichern »** (:286). L'app confirme « Kondition gespeichert ». Le taux est daté.
- Ne pas utiliser la colonne « Std. » (sans date) : dès qu'un mois est clos, l'app la change en
  Kondition datée sans le dire (stundenlohnTabelle.js:64-79).
- Profil : « Lohnsätze pflegen » (KonditionenGueltigAb.jsx:88).
- Les mois clos ne se corrigent **jamais** par un Gültig ab antidaté : Nachtrag du mois (motif « E4-01 »),
  ou décision de M4.
- Vérifier : E4-01 = 0 avec le contrôle mis à jour.

## 6 · E4-13 — règle de Zuschlag : app ≠ table (7) — DÉCIDÉ : aucun geste

- **Décision de M4 (14.11, 20:50Z) : voie (a). L'app est la source.** E4-13 reste une information du rapport,
  sans geste au 43 et sans migration.
- Pourquoi : l'app garde les règles dans `state:lohnsaetze` (zuschlaege.regeln). Aucun code de l'app n'écrit
  la table `lohn_zuschlagsregeln` (stammdatenTabellen.js:256-258). La table n'a été remplie que par une reprise
  serveur (service_role seul, `on conflict do nothing`).
- **Ne rien réenregistrer pour faire tomber E4-13** : un nouveau « Übernehmen » (ZuschlagSaetze.jsx:94) ajoute
  une règle côté app sans pendant en table, et le compte monte.
- Le décalage de la table est inscrit par M4 dans TROUS (E4-13-TABLE-ZUSCHLAGSREGELN), pour après le 43.
- Si une règle de l'app est elle-même fausse contre les Lohnnachweise, c'est un autre geste : LOHN › Lohn
  (automatisch) › Konditionen › « ZUSCHLAG-SÄTZE » (LohnBereich.jsx:2429) ou « Zuschlagssätze ab Datum »
  (ZuschlagSaetze.jsx:61). Profil : « Zuschlagssätze bearbeiten ».

## Fin

Quand chaque étape est faite et relancée, M4 garde la dernière sortie E4 (hors du dépôt). Le RENDU du 43
porte les comptes avant et après, par code, et rien d'autre.
