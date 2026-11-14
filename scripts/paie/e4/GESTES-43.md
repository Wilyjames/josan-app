# E4 · plan des gestes du train 43 — réaligner les paramètres de paie PAR L'APP

Source : P50 lancé par M4 sur d2860f2093 (14.11, 32 requêtes READ ONLY, 0 échec, 94 personnes actives).
Ici : les codes et les comptes seulement. Aucun nom, aucun montant, aucune clé de personne.
La liste des personnes de chaque code est dans E4-PRIVE.md, chez M4, hors du dépôt et du bus.
**Aucun geste par SQL.** Chemins relevés dans le code (fichier:ligne sur d2860f2093), pas dans l'app en marche.

| code | paramètre | compte | geste | profil |
|---|---|---|---|---|
| E4-04 | Vertragsart absente | 41 | LOHN › Stundenlöhne › colonne « Vertrag » | Lohnbuchhaltung, GF |
| E4-08 | contrat « ohne Zuschläge » | 1 | même écran, même colonne | Lohnbuchhaltung, GF |
| E4-07 | Krank non payé (défaut) | 71 | LOHN › Lohn (automatisch) › Konditionen › grille Absenzen | Lohnbuchhaltung, GF |
| E4-06 | Urlaubstage = défaut du contrat | 93 | VERWALTUNG › Stammdaten › colonne « Urlaub/J. » | Verwaltung, GF |
| E4-01 | Grundlohn absent | 19 | LOHN › Stundenlöhne › « Konditionen mit Gültig-ab » | Lohnbuchhaltung, GF |
| E4-13 | règle de Zuschlag app ≠ table | 7 | **aucun geste d'app ne réaligne** — à décider (§6) | — |

## Ordre, et pourquoi

1. **E4-04 d'abord.** E4-06, E4-07 et E4-08 dépendent de la Vertragsart (défauts du contrat).
   Les poser avant la Vertragsart donnerait des comptes faux.
2. **E4-08**, dans le même écran que E4-04.
3. **E4-07**, une règle par Vertragsart, une fois les Vertragsarten justes.
4. **E4-06**, personne par personne, contre les Lohnnachweise.
5. **E4-01**, après la mise à jour du contrôle (§5).
6. **E4-13** attend une décision (§6).

Après chaque étape, M4 relance E4 (LIESMICH.md). Le compte du code fait doit tomber à 0, ou au
nombre que la décision garde (cas voulus). Les autres codes ne doivent pas monter.

## 1 · E4-04 — Vertragsart absente (41)

1. Menu **LOHN** › **Stundenlöhne** (App.jsx:3476 → vue `loehne`, :5880).
2. Section « STUNDENLÖHNE (BRUTTO €/H) — JE MITARBEITER & FUNKTION » (App.jsx:14101).
   Chercher la personne avec « Mitarbeiter suchen … » (:14105).
3. Colonne **« Vertrag »** (:14113) : choisir la Vertragsart du contrat signé (liste VERTRAGSARTEN,
   lib/vertrag.js:21-30). « — kein Vertrag — » est le vide.
4. Enregistrement **au changement**, sans bouton (App.jsx:14017). L'app date le changement d'aujourd'hui
   et garde l'ancien contrat au Verlauf (vertragWechsel, vertrag.js:103). Pas de date au choix.
- Profil : qui a « Lohnsätze pflegen » (lohnsaetze.js:158 ; défaut Administrator, GF, Lohnbuchhaltung).
  Sans ce droit l'écran dit « Nur lesen … » (App.jsx:14071). Le serveur demande lohn.write.
- Vérifier : E4 relancé, **E4-04 = 0**.
- À savoir : la fiche Stammdaten n'a PAS de champ Vertrag ; c'est le seul écran qui le pose.

## 2 · E4-08 — contrat « ohne Zuschläge » (1)

1. Même chemin que §1, colonne **« Vertrag »**.
2. Les deux seuls contrats de ce type sont « Teilzeit 80 h · ohne Zuschläge » et
   « Teilzeit 100 h · ohne Zuschläge » (vertrag.js:25,27). Si le contrat signé prévoit des Zuschläge :
   choisir la même durée **sans** « · ohne Zuschläge ». Si c'est voulu : ne rien changer.
- Profil, enregistrement, date : comme §1.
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
- Vérifier : E4-06 descend du nombre de fiches saisies. Il ne tombe à 0 que si chaque fiche a son droit propre.

## 5 · E4-01 — Grundlohn absent (19)

**À faire d'abord, sur la branche E4 du 43 : mettre à jour le contrôle.** E4-01 lit seulement
`state:lohnsaetze` (loehne[maId].std) et la table `lohn_stundensaetze`. Il ne lit **pas**
`state:lohnkonditionen`, où l'écran daté enregistre (modules/lohn/repository.js:426).
Un Grundlohn posé par « Konditionen mit Gültig-ab » est bien payé par l'app, mais il resterait compté.
Une partie des 19 peut donc déjà être payée. Correctif : E4-01 lit aussi `state:lohnkonditionen`
(art Grundlohn, gültig ab ≤ aujourd'hui), banc rouge puis vert. M4 relance E4, et le compte qui reste
est le vrai.

Puis, pour chaque personne qui reste :
1. Menu **LOHN** › **Stundenlöhne**, en bas : **« Konditionen mit Gültig-ab »** (KonditionenGueltigAb.jsx:166).
2. « Mitarbeiter » (:206), « Art » = **Grundlohn** (:217), « Betrag je Stunde » (:239),
   « Gültig ab » (:248) = début du contrat ou du taux du Lohnnachweis, « Notiz » (:255) = « E4-01 ».
3. **« Speichern »** (:286). L'app confirme « Kondition gespeichert ». Le taux est daté.
- Ne pas utiliser la colonne « Std. » (sans date) : dès qu'un mois est clos, l'app la change en
  Kondition datée sans le dire (stundenlohnTabelle.js:64-79).
- Profil : « Lohnsätze pflegen » (KonditionenGueltigAb.jsx:88).
- Vérifier : E4-01 = 0 avec le contrôle mis à jour.

## 6 · E4-13 — règle de Zuschlag : app ≠ table (7) — À DÉCIDER

- L'app garde les règles dans `state:lohnsaetze` (zuschlaege.regeln). Aucun code de l'app n'écrit
  la table `lohn_zuschlagsregeln` (stammdatenTabellen.js:256-258 le dit).
- La table n'est remplie que par une reprise serveur (`reprise_lohn_buero_aus_kv`,
  migration 20261113432850). Elle est réservée au service_role, n'est appelée par aucun écran,
  et fait `on conflict do nothing` : la rejouer ne met pas à jour une ligne qui existe.
- Donc **réenregistrer la règle à l'écran ne réaligne pas la table**. Une nouvelle version
  « Übernehmen » (ZuschlagSaetze.jsx:94) ajoute même une règle côté app sans pendant en table :
  E4-13 monte.
- **Ne pas faire de geste E4-13 tant que M4 n'a pas décidé.** Deux voies, à décider par M4 :
  (a) l'app est la source, la table n'est qu'une copie historique : E4-13 devient une information,
      et on le retire du compte des écarts au 43 (contrôle révisé, banc) ;
  (b) la table doit suivre : une migration serveur neuve, derrière un interrupteur AUS, avec sa fiche
      docs/schalter/, staging avant prod. Ce n'est pas un geste de paie et ça ne passe pas par ce plan.
- Écrans, si une règle de l'app elle-même est fausse : LOHN › Lohn (automatisch) › Konditionen ›
  « ZUSCHLAG-SÄTZE » (LohnBereich.jsx:2429 ; Aktiv, Prozent, gültig ab, enregistrement au changement)
  ou « Zuschlagssätze ab Datum » (ZuschlagSaetze.jsx:61 ; « Übernehmen »). Profil : « Zuschlagssätze
  bearbeiten » (défaut Administrator, GF, Lohnbuchhaltung).

## Fin

Quand chaque étape est faite et relancée, M4 garde la dernière sortie E4 (hors du dépôt). Le RENDU du 43
porte les comptes avant et après, par code, et rien d'autre.
