# Concept d'écran « Lohn-Einstellungen » · M3.app37 · 14.11.2026

Source : travail/M4.r-paie-39/LOHN-PARAMETER-INVENTAIRE.md (prod @86cba9abef, vaut pour le 39 @e62014b12c).
Les numéros « T1-n » et « T2-n » renvoient aux lignes des tableaux 1 et 2 de cet inventaire.
Ce fichier ne contient aucun nom de personne et aucun montant réel. Les nombres cités sont les défauts du code.

## 0. Les 6 règles du concept

1. **Tout est visible.** Chaque paramètre de l'inventaire a une ligne à l'écran. On y voit la valeur qui s'applique, d'où elle vient (« Standard (Code) » ou « gesetzt ab MM.JJJJ ») et depuis quand.
2. **Tout est modifiable, à une date.** Une modification = une NOUVELLE VERSION avec « gültig ab » (le 1er d'un mois). On n'écrase jamais une version. Un mois déjà clos (Monatsabschluss) est refusé, à l'écran ET au serveur.
3. **Verlauf.** Chaque ligne ouvre son historique : version, gültig ab, ancienne → nouvelle valeur, motif, rôle, horodatage. On ne supprime rien. Pour annuler, on crée une nouvelle version qui remet l'ancienne valeur.
4. **Aperçu de l'effet AVANT d'enregistrer.** Le bouton « Vorschau » recalcule le premier mois ouvert avec l'ancienne puis avec la nouvelle valeur (`berechneLohnMonat`, à blanc, rien n'est écrit). Il montre :
   - le nombre de personnes touchées ;
   - la somme des écarts de Brutto ;
   - les écarts par Lohnart (8100…, 1006, 1007…) ;
   - la liste des personnes touchées, au survol, pour la personne qui a le droit.
   « Speichern » n'est actif qu'après une Vorschau sur la même valeur, et avec un motif.
5. **Défaut = aujourd'hui.** Sans version enregistrée, la valeur lue est EXACTEMENT celle que le code utilise aujourd'hui. Le banc « AUS identique » le prouve (comme d1-aus-empreinte).
6. **Droit dédié.**
   - `lohn.einstellungen_pflegen` : écrire. Standard : master, chefin.
   - `lohn.einstellungen_sehen` : lire, avec la Vorschau. Standard : master, chefin, lohn.
   Le serveur contrôle l'écriture (RPC), pas seulement l'écran. L'interrupteur `read_from["lohn.einstellungen"]` est AUS par défaut. Sous AUS, l'écran n'existe pas et le calcul ne lit aucune version.

## 1. Données (une seule source datée)

**Table `lohn_einstellungen`** (nouvelle migration, via A.mig) :
- colonnes : `schluessel` text, `wert` jsonb, `gueltig_ab` date (CHECK : 1er du mois), `grund` text NOT NULL, `rolle` text, `erstellt_am`, `erstellt_von` ;
- clé : (schluessel, gueltig_ab) ;
- pas d'UPDATE ni de DELETE (trigger).

**RPC `lohn_einstellung_setzen(schluessel, wert, gueltig_ab, grund)`** :
- contrôles : droit, schluessel dans le catalogue, gueltig_ab ≥ premier mois ouvert, bornes du catalogue (min/max, garde légale) ;
- écrit aussi une ligne de Verlauf (`verlaufListe("lohn")`).

**Lecteur `lohnEinstellungAm(schluessel, datum)`**, nouveau fichier src/lib/lohnEinstellungen.js :
- sous AUS, il rend le défaut du code ;
- sous EIN, il rend la dernière version ≤ datum, sinon le défaut du code.
Les constantes en dur (NZ_MAX_6H, MINIJOB_GRENZE…) restent dans le code comme défauts. Chaque lecteur passe par `lohnEinstellungAm`, sur une ligne remplacée, sans insertion au milieu.

**Catalogue `LOHN_EINSTELLUNGEN`**, dans le même fichier. Une entrée par paramètre :
- clé, libellé, domaine, type (prozent | euro | minuten | stunden | tage | datum | schalter | liste) ;
- défaut = le lecteur actuel ;
- bornes, et garde légale (bloquant | warnung) ;
- Lohnarten touchées.
L'écran est généré depuis ce catalogue. Un paramètre ajouté au catalogue apparaît à l'écran, et un banc vérifie que chaque ligne de l'inventaire a son entrée.

**Ce qui a DÉJÀ un stockage daté n'est pas recopié.** L'écran l'affiche et ouvre l'éditeur existant dans le même cadre :
- `sd.zuschlaege` (ZuschlagSaetze) ;
- `lohn_stundensaetze` (KonditionenGueltigAb) ;
- `lohn_vma_regeln` ;
- `state:azkeinstellungen` ;
- `buero_konditionen`.
Ce qui n'est pas daté aujourd'hui passe dans `lohn_einstellungen` :
- `lohn_konfig` (rundung, nurBestaetigt…) ;
- les champs `sd.*Ab` ;
- la Minijob-Grenze ;
- les constantes LN-OPT ;
- les interrupteurs `lohn:*`.

## 2. L'écran

**Accès :** Lohn › onglet « Einstellungen » (à côté de Konditionen), et Stammdaten › « Lohn-Einstellungen » (lien). Ancre `lohn.einstellungen`.

**En-tête :**
- mois de référence = premier mois ouvert ;
- filtre « nur geänderte » ;
- recherche ;
- ligne d'état : « N Einstellungen · davon M abweichend vom Standard · nächste Änderung ab MM.JJJJ ».

**Une ligne par paramètre**, même gabarit partout :
`Libellé · valeur en vigueur · badge source (Standard / ab MM.JJJJ / Code fest) · [Ändern] · [Verlauf]`

**Panneau [Ändern] :**
1. nouvelle valeur ;
2. gültig ab (sélecteur de mois, mois clos grisés) ;
3. motif (obligatoire) ;
4. [Vorschau] : le tableau d'effet (règle 4), avec en rouge les écarts négatifs pour une personne ;
5. [Speichern]. Les gardes légales s'affichent en bandeau : bloquant = bouton grisé, warnung = case « Ich habe den Hinweis gelesen ».

**Panneau [Verlauf] :** les versions, la plus récente en haut, plus « Code-Standard » tout en bas.

**Ordre des sections :** A d'abord, puis B à H (§3).

À vérifier par nav : 390 et 1440, clair et sombre. Rôles : master (écrit), chefin (écrit), lohn (lit), teamleiter et MA (rien).

## 3. Sections et paramètres

### A. Zusätzlicher Lohn (EN PREMIER)

| n° | paramètre | défaut (= aujourd'hui) | stockage | édition | garde |
|---|---|---|---|---|---|
| A1 | Zuschläge Nacht / Sonntag / Feiertag / Samstag (T1-1..4) | 25 % 22–06 / 50 % / 125 % / 20 % aus | sd.zuschlaege (daté) | éditeur existant ZuschlagSaetze, dans le cadre | §3b EStG : warnung au-delà des bornes steuerfrei |
| A2 | Versions LN injectées (T1-5) | NZ 23–06 25 %, SZ 50 %, FZ 100 %, ÜZ 25 % > 8 h | lnZuschlagVersionen | lecture + Verlauf ; option « nicht mehr einspielen » datée | — |
| A3 | **FZ : écart 125 / 100 montré** (T1-3, T1-17) | inchangé : ZUSCHLAG_DEF 125, versions LN et Nachweis 100, comme aujourd'hui | — | lecture seule, avec un bandeau « Abweichung » | DÉCISION DU PROPRIÉTAIRE (§5-1) |
| A4 | ÜZ Referenz (T1-6) | 8 h | par règle | éditeur existant | 0 < h ≤ 10 |
| A5 | Base des Zuschläge sans Zusatz, dès (T1-9) | 2026-09-01 | lohn_einstellungen | Ändern (date) | mois clos refusés |
| A6 | Ausfall bezahlt : Zuschläge (T1-10) | konfig false ; Stichtag 2026-10-01 | lohn_einstellungen (konfig + Stichtag) | Ändern | — |
| A7 | Zulagen par Vertragsart (T1-11) | grille du code (GF/TZ sans) | lohn_einstellungen `zulagen.vertrag` (grille) | grille contrat × oui/non | warnung §4 TzBfG si TZ = non |
| A8 | NZ plafonné à 6 h (T1-12) | aus, 6 h, dès 2026-12-01 | lohn_einstellungen | schalter + stunden | — |
| A9 | FZ toute la Schicht (T1-13) | an ; interrupteur lohn:feiertag_stundengenau | lohn_einstellungen | schalter | — |
| A10 | Werkstudent sans Zulagen (T1-14) | an | lohn_einstellungen | schalter | warnung égalité de traitement |
| A11 | Pause dans les Zuschläge, dès (T1-15) | lnAbgleichAb | lohn_einstellungen | date | — |
| A12 | Feiertage, Bundesland (T1-16) | liste 2026 + Hessen calculé, inchangé | sd.feiertage | éditeur FeiertageListe ; Land en lecture seule « Hessen (Code fest) » | DÉCISION DU PROPRIÉTAIRE (§5-5) |
| A13 | Funktionszusätze (T1-18) | sd.funktionsZusaetze / par personne | lohn_stundensaetze (daté) | éditeur existant KonditionenGueltigAb | — |
| A14 | Aufstockung 8 h / jour (T1-19) | 480 min, chantier seulement, pas Minijob | lohn_einstellungen | minuten + périmètre | bloquant si < 0 ; warnung « tous les jours » |
| A15 | VMA (T1-20..22) | 14 € hinweis / LN 8 € dès 8 h / Außendienst 8 € | lohn_vma_regeln (daté) + lohn_einstellungen pour LN_VMA | éditeur existant + Ändern | warnung Pauschale steuerfrei |
| A16 | AZK Auszahlung (T1-23) | dès 2026-11-01 ; 3 interrupteurs | déjà daté | éditeur existant AzkAuszahlungFelder | — |
| A17 | Taux du Nachweis (T1-17) | {uez 25, nz 25, sz 50, fz 100}, inchangé | sd.nachweisSaetze | éditeur existant (Konditionen), avec le bandeau d'écart de A3 | suite selon §5-1 |
| A18 | EUR_PRO_STUNDE_MAX, troncature % (T1-7, T1-8) | 100 €/h ; 1 décimale | code fixe | lecture seule « Code fest » | — |
| A19 | VITE_LOHN_REVUE_LIB (T1-24) | variable de build | — | lecture seule, avec la mention « Build » | — |

### B. Pausen
- B1 : paliers PAUSENREGEL (T2-1). **Une seule source**, les 2 copies (LohnBereich, Stammdaten) lisent le catalogue. Garde bloquante < ArbZG §4 (> 6 h → 30, > 9 h → 45).
- B2 : « 45 min seulement > 9 h » dès, et « pas de pause jusqu'à 6 h » dès (T2-2, T2-3). Dates.
- B3 : SCHICHTMODELL_PAUSEN (T2-4). Tableau de postes. Garde bloquante : 0 min sur un poste > 6 h.
- B4 : poste « ohne Pause » (T2-5). Interrupteur, avec un Verlauf.

### C. ArbZG
- C1 : seuils 600 / 480 / 660 (T2-6). Lecture seule, valeurs légales, non ouvertes. L'interrupteur `planung:arbzg_streng` reste dans son écran ; ici on n'a qu'un lien.

### D. Urlaub, Krank, UP
- D1 : droit annuel par Vertragsart (T2-7). Grille datée. Warnung BUrlG si TZ est fixe et non au prorata.
- D2 : Verfall du Übertrag, 31.03 (T2-8). Date. Warnung Hinweispflicht.
- D3 : Urlaubsentgelt, 8 h / 13 semaines (T2-9). Déjà réglable ; ici, les 8 h et les 13 semaines deviennent visibles et datées.
- D4 : Urlaub sans Vertragsart = non payé (T2-10). Interrupteur.
- D5 : Krank payé par Vertragsart (T2-12). La grille sd.absenzRegeln existe déjà : ici, le DÉFAUT est visible. Warnung EFZG §3 sur toute case « non ».
- D6 : Wartezeit Büro 4 semaines, alerte à la 7e semaine (T2-13, T2-14). Lecture seule (légal).
- D7 : UP / Schulung (T2-15). Déjà daté.

### E. AZK
- E1 : Modus vortragen / auszahlen par personne (T2-16). Éditeur existant.
- E2 : bornes, Startsaldo, semaines, jours, modes figés (T2-17). Éditeur existant AzkEinstellungen. Les deux modes figés passent en lecture seule « Code fest ».
- E3 : Soll par Vertragsart (T2-18). Une version datée par volume (aujourd'hui seul le contrat est daté). Warnung : réécrit les soldes des mois ouverts seulement.
- E4 : Wochenstunden Stundenkonto, 40 (T2-19). Éditeur existant.
- E5 : arrondi 0,01 h, azkImKontoAb (T2-20, T2-21). Lecture seule, et une date.

### F. Minijob, Mindestlohn, Midijob
- F1 : Minijob-Grenze 603 € (T2-23). Valeur affichée ; sa datation dépend du §5-7. Le reste va à l'AZK (interrupteur).
- F2 : Mindestlohn légal (T2-22). Absent aujourd'hui : la ligne « nicht im Code » est affichée. Ajout éventuel selon le §5-4.
- F3 : Midijob (T2-24). Hors périmètre : la ligne « nicht berechnet » est affichée.

### G. Rundung, Konfig, Abzüge
- G1 : rund2 (T2-25). Lecture seule.
- G2 : Brutto-Rundung, nurBestaetigt, zielStundenWoche (T2-26, T2-27). Datés (aujourd'hui non datés). Warnung pour nurBestaetigt=false.
- G3 : KONSTAT_PFLICHT_AB (T2-28). Date, en lecture seule tant que M4 ne l'ouvre pas.
- G4 : plafond de retenue (T2-29). Lecture seule, avec la mention « keine Pfändungsfreigrenze ». À trancher (§5-4).
- G5 : Steuerklasse (T2-30). Lien vers Stammdaten.

### H. Stichtage et interrupteurs
- H1 : les ~15 `sd.*Ab` + LN_ABGLEICH_AB / LN_OPT_AB (T2-32, liste). Section « Stichtage », en **lecture seule** au départ (§5-2). Le champ « Ändern » n'apparaît que pour master, et refuse tout mois clos.
- H2 : les 11 interrupteurs `lohn:*` (app_config). Chacun a son libellé, son état, son Verlauf, et un lien vers le banc qui le prouve. Ils restent écrits par la RPC existante (config.write) ; l'écran ajoute la lecture, le Verlauf et la Vorschau.

## 4. Découpage en lots (tout sous la clé AUS)

| lot | contenu | preuve |
|---|---|---|
| LE-1 | migration (table + RPC + droit `lohn.einstellungen_*`), `lohnEinstellungen.js` (catalogue + lecteur), AUS | banc « AUS identique » : empreinte de berechneLohnMonat + nachweisMonat sur le décor, octet pour octet ; banc catalogue ⊇ inventaire |
| LE-2 | écran en lecture seule (toutes les lignes, sources, Verlauf) | bancs écran + nav 390/1440 clair/sombre, rôles master/chefin/lohn/teamleiter |
| LE-3 | section A modifiable + Vorschau | banc Vorschau = recalcul réel ; banc mois clos refusé au serveur ; banc garde légale |
| LE-4 | sections B à G modifiables | idem, par section |
| LE-5 | H (Stichtage, interrupteurs) en écriture | seulement après la décision du propriétaire (§5-2) |

src/lib : un jeton par fichier via M4, revue s-lib37. App.jsx : aucun changement nécessaire (l'écran vit dans src/modules/lohn).

## 5. Décisions du propriétaire (le concept ne choisit rien)

Tant qu'il n'y a pas de décision, l'écran montre l'écart avec un bandeau « Entscheidung offen », et le calcul garde le comportement d'aujourd'hui.

1. **FZ :** ZUSCHLAG_DEF et l'écran Konditionen disent 125 %. Les versions LN, dès 2026-09-01, et le Nachweis disent 100 %. Faut-il une seule source, et à quelle valeur ?
2. **Stichtage (~15 `sd.*Ab`) :** faut-il les ouvrir à l'écriture (qui, avec quelle garde) ou les laisser en lecture seule ?
3. **Défauts probablement contraires à la loi :** Krank payé = Vollzeit seulement ; Urlaub Teilzeit 12 j fixes ; Teilzeit / Werkstudent sans Zulagen. L'écran les AFFICHE avec une warnung, sans rien changer. Changer un défaut, c'est changer la paie.
4. **Absents du code :** Mindestlohn légal, Midijob, Pfändungsfreigrenze. Faut-il les ajouter ? Si oui : alerte seule ou blocage ?
5. **Bundesland :** Hessen est en dur. Faut-il un Land pour l'entreprise, un Land par chantier, ou garder Hessen ?
6. **Pausen :** les paliers sont écrits 3 fois. SCHICHTMODELL_PAUSEN permet 12 h sans pause. Les gardes ArbZG du §3-B doivent-elles être bloquantes ?
7. **Minijob-Grenze :** la valeur actuelle (603) n'est pas datée. Faut-il la dater à partir de quand ?

Note : les gardes légales du §3 (« bloquant » / « warnung ») sont des PROPOSITIONS de forme. Leur niveau final dépend aussi des points 3, 4 et 6.
