# LOHN-PARAMETER-INVENTAIRE · lot LOHN-EINSTELLUNGEN · M4.r-paie-39

Lecture du code seulement, sur la prod coord/train-ecrans-5 @86cba9abef. Aucune base de données lue, aucun navigateur.
Le 39 (a/train39b-1113 @e62014b12c) ne change, côté paie, que des textes du tutoriel (src/lib/tutorial/kapitel/lohn.js, lnb.js) : cet inventaire vaut donc aussi pour le 39.
Les valeurs sont les DÉFAUTS ÉCRITS DANS LE CODE. Il n'y a aucun nom de personne et aucun montant réel.
Les références fichier:ligne ont été contrôlées par sondage (16 sur 16 justes).

## 0. Le « zusätzlicher Lohn » dans le code

L'expression n'existe pas dans le code. Ce que les écrans montrent comme paie en plus du Grundlohn, c'est :
- **Lohn-Monat** : les colonnes Zuschläge (`zuschlagSum`).
- **Nachweis** : `zulagenSumme`, c'est-à-dire les lignes Funktionszusatz plus ÜZ/NZ/SZ/FZ. `stdUndZulagen` = Grundlohn + zulagenSumme (src/modules/lohn/nachweis.js:633-635).
- **Autres lignes d'argent du mois** : Aufstockung 8 h (Lohnart 1006), argent AZK (1007/1008/1009), Ausgleich Vormonat (1012/1013), VMA (1005, steuerfrei, HORS Brutto).
- **N'existent pas comme ligne payée** : Prämie, Fahrgeld, Auslöse, Mehrstunden. Les Mehrstunden vont dans l'AZK (src/lib/lohn.js:1342ff, src/modules/lohn/azkAuszahlungRegel.js:51).

### Chemin exact du calcul (ordre)

1. **Écran Lohn** : LohnBereich.jsx:454 appelle `berechneLohnMonat(lohnMonatArgumente(…))`.
   - Autres appels : BueroTab.jsx:356, LohnabzuegeTab.jsx:321, lohnMonatQuelle.js:123.
   - L'ancienne vue (src/legacy/App.jsx:16151-16909) appelle `lohnVoll` directement.
2. **`berechneLohnMonat`** (src/modules/lohn/logic.js:289). Pour chaque Einsatz : `zaehltMit` (185), puis `konstatOffen` (lib/lohn.js:851), puis `lohnEinsatz` (logic.js:209).
3. **`lohnEinsatz`** appelle `lohnVoll` (lib/lohn.js:852). Pour un « Ausfall bezahlt », les Zuschläge tombent, sauf si `konfig.ausfallBezahltZuschlaege` est vrai ET `ausfallZuschlagAltRecht` aussi (logic.js:224-242).
4. **`lohnVoll`**, dans cet ordre :
   - `lohnStamm` (1120) ;
   - `rateFor(sdZumTag(…))` (1144) : le taux de la fonction s'il existe, sinon `l.std` + `zusatzFuer` (1173). `zusatzFuer` prend `l.zusaetze[code]` de la personne, sinon `funktionsZusatz(fn, sd.funktionsZusaetze)` (src/lib/funktionen.js:844). **C'est là qu'entre la Funktionszulage** ;
   - `istEinsatz` (841) : l'Abrechnung du Lohnmanager passe avant l'Ist, qui passe avant le plan ;
   - `grund = net/60 × rate` ;
   - `zuschlagBasisAm` (1336) : à partir de `zuschlagBasisAb`, la base des Zuschläge est le Grundlohn SANS le Zusatz ;
   - porte : `zuschlagPflicht` (142) et `zuschlaegeErlaubt` (src/lib/vertrag.js:129, avec `zuschlagVertragGesperrt` à la ligne 145) ;
   - `zuschlaegeFuer` (lohn.js:669).
5. **`zuschlaegeFuer`** :
   - Règles : `sd.zuschlaege`, sinon `ZUSCHLAG_DEF`.
   - Feiertage : `feiertageFuerJahr` / `deutscheFeiertage` (229/209).
   - Minutes vécues : `gelebteMinuten` (1403). Les règles hors vigueur sont sautées via `zuschlagAusserKraftAm` (332).
   - Type `ueberstunden` : les minutes nettes au-delà de `referenzStunden`. Types nacht/tag/feiertag/immer : minute par minute. Les pauses selon `pauseZuschlagAb` et `pauseNachMitternachtAb`.
   - Les heures passent ensuite par `zuschlagStundenOpt` (src/lib/lnOptimierung.js:180), puis `zuschlagPosten` / `zuschlagEuro` (174/171) : soit € par heure × h, soit h × base × prozentSatz/100.
6. **Retour dans `berechneLohnMonat`** (458-470) :
   - somme par nom de Zuschlag, puis `geldLinie` (rund2), un arrondi par ligne (654) ;
   - `mindestJeTag` (logic.js:1786), puis l'argent AZK, puis l'Ausgleich ;
   - `brutto = grund + zuschlagSum + katBetrag + mindest + azkAuszahlung + ausgleich` ;
   - VMA à part, hors Brutto (`vmaRegelAm` / `vmaTagesSatz`, lohn.js:421/469) ;
   - arrondi final : `rundeBetrag(konfig.rundung)`.
7. **Nachweis** : `nachweisMonat` (nachweis.js:245) → `zuschlagStunden` (189, appelle `zuschlaegeFuer` avec un taux de 1) → base `zuschlagBasisAm(rateFor)` (559) → `funktionsLinien` + zuschlaege → `zulagenSumme` (633).
8. **Statistik** : src/lib/geld.js:547 garde `lohnVoll().total` et `.zu.sum` par Einsatz.

**Stockage** :
- `sd` : clé KV `app:stammdaten`, lu par src/lib/lohnsaetze.js:94 et normalisé par `normSd` (lohn.js:930). Les champs `loehne`, `zuschlaege`, `funktionsZusaetze`, `vma` y vivent (lohnsaetze.js:112).
- Miroirs KV : lohn_stundensaetze, lohn_funktionszusaetze, lohnsatz_kv_eintraege (migration 20261031070000).
- Il n'y a pas de table dédiée aux Zuschläge.

### Ce qui est DÉJÀ réglable aujourd'hui (écran → stockage → droit)

- **Zuschläge** :
  - écrans ZuschlagSaetze.jsx et ZuschlagRegelZusatz.jsx (nom, %/€, type, von/bis, Tage, gültig ab, Lohnart, aktiv, referenzStunden) → `sd.zuschlaege`, en versions gültigAb ;
  - droit `lohn.zuschlaege_bearbeiten` (master/chefin/lohn par défaut), contrôlé aussi côté serveur (migration 20261031099700) ;
  - même tableau dans l'ancienne vue : App.jsx:15999-16060.
- **Stundensätze et Funktionszusätze** : StundensatzMatrix.jsx et KonditionenGueltigAb.jsx → lohn_stundensaetze (daté). Droit `lohn.saetze_pflegen` (KonditionenGueltigAb.jsx:88).
- **Feiertage** : FeiertageListe.jsx (Konditionen) → `sd.zuschlaege.feiertage` et `sd.feiertagNamen`.
- **VMA** : versions VMA dans Konditionen (table lohn_vma_regeln, CHECK schwelle>0). VmaAussendienstFeld.jsx → `sd.vmaAussendienstEur`.
- **Lohn › Konditionen** (LohnBereich.jsx, KonditionenTab l.1918), droit `darfLohn` (src/modules/lohn/rechte.js:26) :
  - → `sd` : Pausenregel, absenzRegeln (grille contrat × catégorie, l.2048-2064, 2262), upRegelAb (l.2308), Urlaubsentgelt 8 h / 13 Wochen (l.2316) ;
  - → `lohn_konfig` (`state:lohnkonfig`) : rundung (l.2348), nurBestaetigt, ausfallBezahltZuschlaege, zielStundenWoche. Un CHECK n'admet que ces 4 clés (migration 20260912170000:242).
- **AZK** :
  - AzkAuszahlungFelder.jsx : interrupteurs + Stichtag ;
  - AzkModusJeMa.jsx → `sd.azkModus` par personne ;
  - AzkEinstellungen.jsx → `state:azkeinstellungen`, daté par mois, motif obligatoire (bornes, Soll, Startsaldo, `vertragStunden`) ;
  - VertragsWochenstunden.jsx, droit `lohn.vertragsstunden_pflegen`.
- **Büro** : table buero_konditionen, gueltig_ab par mois (CHECK ist_monat).
- **Stammdaten** (StammdatenSchirm.jsx:794) : Pausenregel et urlaubTage par personne. La Vertragsart est datée via `vertragWechsel` (vertrag.js:103).
- **ArbZG** : ArbzgRegelungSchalter.jsx, clé `planung:arbzg_streng`, droit `sonder.arbzg_regelung`, RPC `arbzg_regelung_setzen`.
- **Interrupteurs app_config** (droit `config.write`, AUCUN écran dédié) : `lohn:ohne_pause_schicht`, `lohn:urlaub_ohne_vertrag_unbezahlt`, `lohn:minijob_baustelle_mindest`, `lohn:feiertag_stundengenau`, `lohn_nachweis_festsatz_zeile`, `lohn_grundlage_ausgleich`, `lohn:vma_regel_geschlossen`, `lohn:azk_vormonat_grund_folgemonat`, `lohn:azk_lesefehler_sperre`, `lohn:nachweis_feiertag_vertrag_am`, `lohn:nachweis_verlauf_feiertage_berechnet`.

## 1. zusätzlicher Lohn : paramètres en dur ou cachés

Colonnes : domaine | paramètre | fichier:ligne | défaut code | lu où | réglable aujourd'hui ? (qui / écran) | daté ? | risque si réglable

| domaine | paramètre | fichier:ligne | défaut code | lu où | réglable aujourd'hui ? | daté ? | risque si réglable |
|---|---|---|---|---|---|---|---|
| Zuschlag | ZUSCHLAG_DEF Nacht | lib/lohn.js:145-146 | 25 %, 22:00–06:00, Lohnart 8100 | calcul, Nachweis, DATEV | OUI : ZuschlagSaetze (lohn.zuschlaege_bearbeiten) | oui (gültigAb) | §3b steuerfrei : bornes légales |
| Zuschlag | ZUSCHLAG_DEF Sonntag | lohn.js:145-150 | 50 %, Lohnart 8101 | idem | OUI, idem | oui | idem |
| Zuschlag | ZUSCHLAG_DEF Feiertag | lohn.js:145-150 | **125 %**, Lohnart 8102 | idem | OUI, idem | oui | idem |
| Zuschlag | ZUSCHLAG_DEF Samstag | lohn.js:145-150 | 20 %, aktiv:false, Lohnart 8103 | idem | OUI, idem | oui | — |
| Zuschlag | Versions LN injectées (`lnZuschlagVersionen`) | lohn.js:1033-1048 (appelée par normSd:1003) | NZ 23–06 25 %, SZ 50 %, FZ **100 %**, ÜZ 25 % au-delà de 8 h, ab `zuschlagRegelnAb` (2026-09-01) | calcul | NON comme défaut ; on peut les supprimer une fois enregistrées ; marque `sd.lnAbgleichRegeln` (« eingespielt » / « aus ») | oui | se réinjectent : une correction peut sembler ne pas tenir |
| Zuschlag | UEZ_REFERENZ_STANDARD | lohn.js:156 | 8 h | calcul ÜZ | OUI par règle (referenzStunden, ZuschlagRegelZusatz) | via la règle | — |
| Zuschlag | EUR_PRO_STUNDE_MAX | lohn.js:168 | 100 €/h | contrôle de saisie €/h | non | — | faible |
| Zuschlag | prozentSatz (troncature) | lohn.js:143 | % tronqué à 1 décimale | calcul | non | — | faible |
| Zuschlag | Base = Grundlohn sans Zusatz | lohn.js:1326, 1336 | `sd.zuschlagBasisAb` (défaut lnAbgleichAb 2026-09-01) | calcul | champ seulement, aucun écran | oui | rétroactif sur des mois payés |
| Zuschlag | Ausfall sans Zuschläge | lohn.js:136 ; modules/lohn/logic.js:224-242 | AUSFALL_OHNE_ZUSCHLAEGE_AB 2026-10-01 (en dur) ; konfig.ausfallBezahltZuschlaege false | calcul | konfig : OUI (Konditionen) ; Stichtag : non | Stichtag en dur | — |
| Zuschlag | Zulagen par contrat | lib/vertrag.js:22-29, 129, 143-155 | catalogue `zuschlaege:true/false` en dur ; GF/TZ sans dès `zuschlagVertragAb` | porte du calcul | champ Stichtag seulement | oui | droit à Zuschlag pour Teilzeit (égalité de traitement §4 TzBfG) |
| Zuschlag | NZ max 6 h | lnOptimierung.js:50, 57 | NZ_MAX_6H=false, NZ_MAX_STUNDEN 6 | zuschlagStundenOpt | non (constante) | LN_OPT_AB 2026-12-01 | — |
| Zuschlag | FZ toute la Schicht | lnOptimierung.js:51 | true | idem | non ; interrupteur `lohn:feiertag_stundengenau` (l.319) pour l'heure exacte | ≥2026-12-01 | — |
| Zuschlag | Werkstudent sans Zulagen | lnOptimierung.js:52 | true | idem | non | ≥2026-12-01 | égalité de traitement |
| Zuschlag | Pause dans les Zuschläge | lohn.js (pauseZuschlagAb, pauseNachMitternachtAb) | lnAbgleichAb | calcul NZ | champ seulement | oui | — |
| Zuschlag | Feiertage hors 2026 | lohn.js:150, 209-234 ; lib/feiertagListe.js:22 | 2026 écrit à la main ; les autres années calculées pour **Hessen en dur** ; Fronleichnam dès lnAbgleichAb | FZ, absences | liste : OUI (FeiertageListe) ; Bundesland : non | par date | un chantier hors Hessen → mauvais fériés |
| Zuschlag | Taux du Nachweis (impression) | modules/lohn/nachweis.js:39 | {uez:25, nz:25, sz:50, fz:100} | Nachweis | `sd.nachweisSaetze` (Konditionen) | non | **INCOHÉRENCE** : LohnBereich.jsx:2110 et 2236 affichent fz 125 |
| Funktion | Funktionszusatz | lib/funktionen.js:844 ; lohn.js:1173 | `sd.funktionsZusaetze` global, sinon `l.zusaetze[code]` par personne | taux, Nachweis | OUI : KonditionenGueltigAb / StundensatzMatrix (lohn.saetze_pflegen) | oui | — |
| Plancher | 8 h par jour (Aufstockung, 1006) | lohn.js:1442, 1465 ; logic.js:1786, 2027-2053 | 480 min dès MINDEST_PFLICHT_AB 2026-10-22 ; MINDEST_V2_AB 2026-11-09 ; chantier seulement (pas Büro 999), pas Minijob | Lohn-Monat, DATEV | en dur ; motif obligatoire pour descendre sous 8 h (mindestGrund.js:21) ; `mindestAusAb` en champ ; interrupteur `lohn:minijob_baustelle_mindest` | oui | une erreur de réglage = argent versé ou retiré sur tous les jours |
| VMA | VMA_DEF | lohn.js:399 | « hinweis », 14 €, dès 8 h | Nachweis, DATEV | OUI : versions VMA (Konditionen) | oui | Pauschale steuerfrei |
| VMA | LN_VMA | lohn.js:404 | 8 € dès 8 h net, forcé « auszahlung » dès vmaAb 2026-09-01 | idem | non | oui | — |
| VMA | Außendienst | lnOptimierung.js:53, 58 | 8 €, code 999 | idem | OUI : VmaAussendienstFeld | non | — |
| AZK | Interrupteurs Auszahlung | modules/lohn/azkAuszahlungRegel.js:66-69 | ab 2026-11-01 ; abbauBezahlt true, ohneGuthaben false, aufbauAusgezahlt true | Lohn-Monat, DATEV 1007/1008 | OUI : AzkAuszahlungFelder | oui | double paiement ou heures payées non faites |
| Interrupteur | VITE_LOHN_REVUE_LIB | lohn.js:1073 | variable de BUILD, pas app_config | zuschlagZahlt, arrondi kategorienLohn, minutes, VMA | non (build) | — | ne se règle pas en marche |

## 2. Les autres paramètres de paie

| domaine | paramètre | fichier:ligne | défaut code | lu où | réglable aujourd'hui ? | daté ? | risque si réglable |
|---|---|---|---|---|---|---|---|
| Pausen | PAUSENREGEL (paliers) | lib/lohn.js:883-884 ; recopiée en dur dans LohnBereich.jsx:1973 et StammdatenSchirm.jsx:794 | >5 h → 30, >9 h → 45, >10 h → 60 | netMinutes, pauseMinFor, Nachweis | OUI : `sd.pausenregel` (Konditionen, Stammdaten) | non | en dessous d'ArbZG §4 = minutes payées illégales ; 3 copies à aligner |
| Pausen | « 45 min seulement si > 9 h » | lohn.js:899-919 | `sd.pausenregelAb`, sinon lnAbgleichAb | pauseMinFor | champ seulement | oui | rétroactif |
| Pausen | Pas de pause jusqu'à 6 h | lohn.js:900 | `sd.pause6hAb` | idem | champ seulement | oui | idem |
| Pausen | SCHICHTMODELL_PAUSEN | lnOptimierung.js:60 ; PAUSE_AUS_SCHICHTMODELL=false (l.49) | 06–18 : 0, 18–06 : 0, 21:00–07:45 : 45, 22:00–08:45 : 45 | lohn.js:1469ff | champ `sd.schichtPausen` seulement | `pauseSchichtmodellAb` ≥2026-12-01 | 12 h sans pause = contraire à l'ArbZG |
| Pausen | Poste P0 « ohne Pause » | lib/ohnePauseSchicht.js:12 | AUS | lohn.js:1481 | app_config `lohn:ohne_pause_schicht` | non | aucune pause retenue |
| ArbZG | Seuils | lib/arbzg.js:48-52, 65 | plafond 600 min, règle 480, repos 660 ; pas de défaut pour l'Ausgleich 24 semaines / 6 mois | avertissements du plan | interrupteur seulement (ArbzgRegelungSchalter) ; seuils non | non | seuils légaux : ne pas les ouvrir |
| Urlaub | Droit annuel par contrat | vertrag.js:60-61 | Vollzeit 24, Teilzeit 12, GF/Werkstudent null | Urlaubskonto | OUI par personne (`ma.urlaubTage`, Stammdaten) ; le défaut par contrat est en dur | non | Teilzeit 12 j fixes : à vérifier au BUrlG (prorata) |
| Urlaub | Verfall du Übertrag | modules/verwaltung/logic.js:1332 | valable jusqu'au 31.03, verfällt le 01.04 | urlaubRest | non (Verfall buchen / aufheben à la main, hooks.js:104) | non | jurisprudence BAG (Hinweispflicht) |
| Urlaub | Urlaubsentgelt | modules/lohn/urlaubsentgelt.js:32-34 ; nachweis.js:1153 | 8 h × Grundlohn ; option 13 semaines (§11 BUrlG) | Nachweis, Lohn-Monat | OUI : `sd.urlaubsentgelt` (Konditionen) ; 8 h et 13 semaines en dur | non | change l'argent des congés passés |
| Urlaub | Urlaub sans Vertragsart = non payé | vertrag.js:309-312 | AUS | absenzBezahlt | app_config `lohn:urlaub_ohne_vertrag_unbezahlt` | non | perte de paie |
| Urlaub | Kürzung Unbezahlt frei | modules/lohn/abwesenheitHinweise.js:15 | prorata lun–ven, 0,01 j | indication seulement | non | non | — |
| Krank | Krank payé = Vollzeit seulement | vertrag.js:40, 225 | Vollzeit oui, autres non | absenzBezahlt | OUI : grille `sd.absenzRegeln` (Konditionen) | non | l'EFZG §3 vaut pour tous : **défaut probablement contraire à la loi** |
| Krank | Wartezeit Büro | modules/lohn/buero.js:1222 | 4 semaines (EFZG §3 Abs.3) | Büro | non | non | — |
| Krank | Alerte 7e semaine | abwesenheitHinweise.js:11 | > 42 jours, alerte seulement | écran Paie | non | non | — |
| UP/Schulung | UP payée = Vollzeit | vertrag.js:195, 225 | UP_REGEL_AB_STANDARD 2026-11-01 | absenzBezahlt | OUI : `sd.upRegelAb` + grille (Konditionen) | oui | rétroactif |
| AZK | Modus vortragen / auszahlen | lnOptimierung.js:46-47, 72-92 | vortragen ; azkVortragenAb ≥2026-12-01 | azkFolgemonat | OUI par personne (AzkModusJeMa) | oui | — |
| AZK | Bornes, Startsaldo, Wochen, Arbeitstage | modules/lohn/azkEinstellungenRegel.js:59-84 | ±9999, 1–168 semaines, 5 jours, Tagesreferenz 8 ; Übertrag mois/année et Überstunden figés sur « voll » / « abbau » | AZK | OUI : AzkEinstellungen (gültig ab mois, motif obligatoire) ; les deux modes figés : non | oui (mois) | — |
| AZK | Soll par contrat (h/mois) | vertrag.js:21-30, 120-125 ; lnOptimierung.js:62 | 36/40/80/100/168 ; Werkstudent 80 « mz » | azkMonat | OUI : `sd.vertragStunden` (AzkEinstellungen) | contrat oui, volume non | réécrit les soldes passés |
| AZK | Wochenstunden Stundenkonto | modules/lohn/vertragsWochen.js:25 | 40 | Büro | OUI : VertragsWochenstunden (lohn.vertragsstunden_pflegen) | oui | — |
| AZK | Arrondi H2 | vertrag.js:275 | 0,01 h | chaîne AZK | non | — | — |
| AZK | azkImKontoAb | lnAbgleich.js:68 | « aus » | AZK | champ seulement | oui | — |
| Mindestlohn | Valeur légale MiLoG | — | **ABSENTE** du code et des migrations (« Mindestlohn-Aufstockung » = le plancher de 8 h) | — | non | non | aucun contrôle qu'un taux soit au moins au minimum légal |
| Minijob | Grenze | lnOptimierung.js:56, 105-108 | 603 € ; le reste en heures vers l'AZK (MINIJOB_REST_INS_AZK=true) | Lohn-Monat | champ `sd.minijobGrenze` seulement, aucun écran | Stichtag minijobDeckelAb ≥2026-12-01 ; la VALEUR n'est pas datée | une hausse légale fausse les mois passés (pas d'historique) |
| Midijob | Übergangsbereich | — | absent | — | — | — | — |
| Rundung | rund2 | lib/format.js:42 | demi vers le haut, toPrecision(15) | partout | non | — | — |
| Rundung | Brutto | modules/lohn/logic.js:66, 915 ; lohnarten.js:2 (DATEV 2001) | « none » (cent / euro au choix) | Lohn-Monat, DATEV, CSV | OUI : konfig.rundung (Konditionen, lohn_konfig) | non | change des mois déjà exportés |
| Konfig | nurBestaetigt, zielStundenWoche | logic.js:59-67 | true, 40 | porte du calcul, Verlauf | OUI : Konditionen (lohn_konfig) | non | nurBestaetigt=false paie des Einsätze non confirmés |
| Konfig | KONSTAT_PFLICHT_AB | lohn.js:851 | 2026-10-01 | konstatOffen | non (en dur) | oui | — |
| Abzug | Plafond de retenue (Vorschuss, Kraftstoff) | modules/lohn/abzugVerfuegbar.js:4-30 | Brutto du mois moins les retenues déjà faites ; **pas de Pfändungsfreigrenze** ; une ligne DATEV 2000 | Lohnabzüge, DATEV | non | non | Netto sous le Pfändungsfrei (§394 BGB) |
| Steuer/SV | Steuerklasse 1–6 | vertrag.js:233 | gardée seulement ; aucun calcul d'impôt ni de SV | export DATEV | par personne (Stammdaten) | non | — |
| Stundensatz | Pas de défaut global | lohnsaetze.js:112 | `loehne.std` par personne, sinon rien | lohnVoll | OUI : StundensatzMatrix / KonditionenGueltigAb (lohn_stundensaetze) | oui | — |
| Dates socle | LN_ABGLEICH_AB, LN_OPT_AB | lnAbgleich.js:30, 71 ; lnOptimierung.js:40 | 2026-09-01 / 2026-12-01 ; « aus » = jamais | toutes les règles LN | champ `sd.lnAbgleichAb` et chaque `sd.<règle>Ab`, AUCUN écran (sauf upRegelAb) | oui | rejoue des mois déjà payés |

Les Stichtage sans écran, lus par `lnAbgleichAb` dans cet ordre : champ propre, puis `sd.lnAbgleichAb`, puis le défaut.
zuschlagBasisAb, zuschlagRegelnAb, pauseZuschlagAb, pausenregelAb, vmaAb, feiertagBezahltAb, azkFolgemonatAb, zuschlagVertragAb, vmaVertragAb, pause6hAb, pauseNachMitternachtAb, mindestAusAb, pauseSchichtmodellAb, minijobDeckelAb, azkVortragenAb. Il y a aussi `bereitsAusgezahltAlt`, une liste vide par défaut.

## 3. Trous et points à trancher (pour M3 / M4)

1. **Zuschläge :**
   - FZ vaut 125 % dans ZUSCHLAG_DEF mais 100 % dans les versions LN et dans le Nachweis.
   - L'écran Konditionen affiche 125 en exemple de saisie (placeholder, LohnBereich.jsx:2236) et comme valeur standard (l.2110).
   - Il faut une seule source.
2. **Stichtage :** les ~15 `sd.*Ab` n'ont aucun écran. Les rendre réglables, c'est permettre de rejouer des mois payés. Il faut au moins une lecture seule et un garde « mois clos ».
3. **Minijob :** la Grenze (603 €) n'a pas d'écran et sa valeur n'est pas datée. Il faut une version gültig ab avant de l'ouvrir.
4. **Absents du code :**
   - le Mindestlohn légal (aucun contrôle) ;
   - le Midijob ;
   - la Pfändungsfreigrenze (retenues).
5. **Défauts probablement contraires à la loi :**
   - Krank payé = Vollzeit seulement ;
   - Urlaub Teilzeit 12 j fixes ;
   - Werkstudent / Teilzeit sans Zulagen.
   La grille existe : c'est le DÉFAUT qu'il faut revoir, pas l'écran.
6. **Pausen :** les paliers sont écrits à 3 endroits (lohn.js, LohnBereich.jsx, StammdatenSchirm.jsx). SCHICHTMODELL_PAUSEN n'a pas d'écran et autorise 12 h sans pause.
7. **Bundesland :** Hessen est en dur pour les fériés des années hors 2026.
8. **Interrupteurs :** onze interrupteurs `lohn:*` en app_config n'ont aucun écran (droit config.write). VITE_LOHN_REVUE_LIB est une variable de build, pas un réglage.
9. **Constantes LN-OPT en dur :** NZ_MAX_6H, FZ_GANZE_SCHICHT, WERKSTUDENT_OHNE_ZULAGEN, MINIJOB_REST_INS_AZK, AUSSENDIENST_MARKIERUNG. Ce sont les plus simples à ouvrir, en versions datées et derrière une clé AUS.

## §E4 · Script de lecture seule (travail/M4.r-paie-39/E4-lecture-prod.sql)

**v2 (04:55Z), celle à jouer** : travail/M4.r-paie-39/E4-requetes-select.sql, pour sql-mondes.
- 32 blocs, chacun UNE requête SELECT, sans variable psql : Q00 (totaux), puis pour chaque code E4-01…E4-15 un bloc COMPTE (code, paramètre, personnes_ou_cles, lignes ; aucun nom, aucun montant) et un bloc DÉTAIL (privé), puis TABLEAU (privé).
- Banc local : travail/M4.r-paie-39/e4-banc.mjs.

La v1 (psql) ci-dessous reste comme référence.

Joué par M4 seul, sur la prod, dans une transaction READ ONLY terminée par ROLLBACK. Il produit deux fichiers PRIVÉS :
- e4-detail.txt (noms et taux, hors bus) :
  - A. un tableau par personne active (Vertragsart, Urlaubstage, Grundlohn de l'app et de la table, Zusätze propres, mois avec document / Freigabe / abgerechnet sur 12 mois), à poser à côté des Lohnnachweise ;
  - B. les écarts ligne par ligne.
- e4-comptes.txt (comptes seulement, peut aller sur le bus).

Codes des écarts : chacun dit le PARAMÈTRE en cause. Le réalignement se fait par les écrans, jamais par SQL.

| code | paramètre | ce que ça veut dire | écran pour réaligner |
|---|---|---|---|
| E4-01 | Grundlohn absent | personne active sans aucun taux : l'app paie 0 | StundensatzMatrix / KonditionenGueltigAb |
| E4-02 | Grundlohn app ≠ table | le blob (state:lohnsaetze) et la table lohn_stundensaetze ne disent pas le même taux | idem (réenregistrer le taux daté) |
| E4-03 | Grundlohn d'un seul côté | taux dans l'app seulement, ou dans la table seulement | idem |
| E4-04 | Vertragsart absente | pas de contrat : Urlaub/Krank/AZK prennent le cas « sans contrat » | Stammdaten (vertragWechsel) |
| E4-05 | Vertragsart inconnue | id hors du catalogue vertrag.js:21-30 | Stammdaten |
| E4-06 | Urlaubstage = défaut | pas de droit annuel propre : 24 / 12 / aucun selon le contrat | Stammdaten (urlaubTage) |
| E4-07 | Krank non payé (défaut) | non-Vollzeit sans case absenzRegeln : Krank NON payé | Lohn › Konditionen (grille) |
| E4-08 | Contrat ohne Zuschläge | contrat *_oz : aucun Zuschlag calculé | Stammdaten (contrat) |
| E4-09 | Document sans Freigabe | une Lohnabrechnung est déposée, mais le mois n'est pas libéré | Lohn › Freigabe |
| E4-10 | Freigabe sans document | mois libéré sans document déposé | Lohn › Abrechnungen |
| E4-11 | Abgerechnet sans Freigabe | mois marqué abgerechnet sans Freigabe | Lohn › Abschluss |
| E4-12 | Funktionszusatz app ≠ table | barème global d'une fonction divergent | KonditionenGueltigAb |
| E4-13 | Zuschlag-Regel app ≠ table | %, aktiv ou gültig ab divergent (FZ 125/100 en premier) | ZuschlagSaetze |
| E4-14 | Stichtag posé (sd.*Ab) | une date d'effet est réglée à la main (aucun écran) | — (à décider : inventaire §3.2) |
| E4-15 | minijobGrenze réglée | la Grenze diffère du défaut du code | — (aucun écran : §3.3) |

Essai : PGlite, toutes les migrations du dépôt, données INVENTÉES (5 personnes fictives), sous piège (0 sortie). Chaque code se déclenche sur son cas posé (19 lignes), la personne archivée est exclue, et une écriture est refusée en read only.
Limites :
- le script ne lit pas le CONTENU des documents déposés (ce sont des fichiers). La comparaison chiffre par chiffre avec les Lohnnachweise se fait à la main, sur le tableau A ;
- `austritt` passé ou `archiviert` = non actif.
