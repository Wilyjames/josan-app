# VT-LNS · COMMENT L'ORACLE SE COMPOSE

Écrit le 05.09.2026, **à blanc** : aucune sonde SCHIRM, aucun navigateur, aucun
serveur, aucune base. Le monde vit dans `MEM`, les cloches dans le magasin
démo, le journal dans `verlaufListe`. La preuve est le banc vitest.

Chaque nombre de `ORAKEL.json` a été **lu dans les moteurs de l'application**,
jamais posé à la main : `weltBauen()` bâtit le sol par les portes,
`kalenderSpielen()` rejoue septembre et octobre, puis
`berechneLohnMonat` / `mitAbzuegen` / `nachweisMonat` / `bueroLohnMonat` /
`baustellenBasis` / `rentabilitaetJeBaustelle` sont interrogés. Les heures et
les Grundlöhne du `DATENSATZ` et du `KALENDER` ont été **ajustés jusqu'à ce que
le moteur rende les cibles du cahier**, pas l'inverse.

---

## 1. Ce qui compose un euro, dans l'ordre où la maison le calcule

| Étage | Où il vit | Ce qu'il ajoute |
|---|---|---|
| **Grundlohn** | `rateFor` = Grundlohn individuel + Funktionszusatz du code | `net/60 × taux`, par Einsatz |
| **ÜZ** | *n'existe plus* (n°282, Wortlaut 154) | rien : l'heure au-delà du contrat part **au compte AZK** |
| **NZ / SZ / FZ** | `zuschlaegeFuer`, règles de `sd.zuschlaege.regeln` | minutes dans la fenêtre × prorata net/brut × taux × % |
| **Absences payées** | `kategorienLohn` (UP · Krank · Urlaub · Feiertag) | heures × **Grundlohn NU** — jamais de Zusatz, jamais de Zuschlag |
| **Büro** | `bueroLohnMonat` — **une autre paie** (décision 29) | heures validées × Grundlohn nu, dans son propre document |
| **VMA** | `nachweisMonat` seulement | 14,00 € par jour ≥ 8 h nettes — **et il s'arrête là** (LNS-005) |
| **AZK** | `azkMonat` / la chaîne du Nachweis | **aucun euro** : un compteur d'heures |
| **Abzüge** | `abzuegeJeMitarbeiter` + `mitAbzuegen` | Lohnart 2000, **réduit l'Auszahlung, jamais le Lohnkosten** |

L'arrondi tombe **une seule fois**, sur la ligne de Lohnart du mois
(`geldLinie`, n°230). Un total n'est jamais que la somme de ses lignes déjà
arrondies.

---

## 2. Les taux, et pourquoi ils sont des multiples de 0,40 €

| MA | Grundlohn | Funktionszusätze (globaux) | Taux effectifs |
|---|---:|---|---|
| **NW01** | 20,00 | 100 → 0 · 150 → 1,20 · 250 → 0,80 · 300 → 2,00 · 325 → 0,40 | 20,00 · 21,20 · 20,80 · 22,00 · 20,40 |
| **NW02** | 16,00 | 175 → 1,20 · 200 → 0 · 225 → 0,80 · 275 → 2,00 · 350 → 0,40 | 17,20 · 16,00 · 16,80 · 18,00 · 16,40 |
| **NW03** | 15,20 | 375 → 0,40 · **425 → 1,20 (barème INDIVIDUEL)** · 100 → 0 · 250 → 0,80 | 15,60 · **0,00 (400, taux explicite)** · 16,40 · 15,20 · 16,00 |

**Pourquoi 0,40.** Une nuit pleine 22:00–06:00 vaut `1,875 × taux`
(480 min brutes, 450 nettes, prorata net/brut = 0,9375, majoration 25 %).
Un dimanche plein vaut `3,75 × taux`. Avec un pas de 0,40 €, ces deux lignes
tombent **juste au centime** — donc l'arrondi de la ligne de Lohnart ne mord
pas, et l'agrégat **par chantier** (décision 4) rend exactement le même euro
que l'agrégat **par homme**. C'est ce qui rend l'égalité
« Lohn = Statistik » vraie *au centime* et non *à peu près*.

---

## 3. La dérivation, pas à pas

La cible est double et le cahier la donne deux fois :
**§8 par homme** (6.800 / 5.900 / 5.300) et **§13 par chantier**
(8.000 / 6.000 / 4.000). Les deux somment à 18.000 € : c'est **une seule
masse, lue deux fois**. La matrice qui les réconcilie :

|  | NW-B01 | NW-B02 | NW-B03 | **total homme** |
|---|---:|---:|---:|---:|
| **NW01** | 6.800,00 | — | — | **6.800,00** |
| **NW02** | 1.200,00 | 4.700,00 | — | **5.900,00** |
| **NW03** | — | 1.300,00 | 4.000,00 | **5.300,00** |
| **total chantier** | **8.000,00** | **6.000,00** | **4.000,00** | **18.000,00** |

Le calendrier a été construit pour la réaliser :

1. **NW01 ne travaille que sur B01.** Sa tranche EST le total de sa colonne.
2. **NW02 travaille B01 avec 175/200 et B02 avec 225/275/350.** Les codes
   décident du chantier — donc le partage est réglable par les jours de
   chaque code.
3. **NW03 travaille B02 avec 375/400 et B03 avec 425/100/250.**

Puis, dans cet ordre :

* **le Grundlohn** est réglé pour approcher le total de l'homme. La sensibilité
  ∂€/∂Grundlohn a été **mesurée**, pas estimée : le monde a été rejoué avec
  +1,00 €/h et la différence lue —
  NW01 334,41 · NW02 347,26 · NW03 321,76 € par euro de Grundlohn ;
* **les jours** déplacent la tranche entre les deux chantiers d'un même homme ;
* **l'Ausgleich** ferme le reste. C'est une Schicht courte, un samedi (aucun
  Samstagszuschlag : la règle `z-sa` est inactive), dont la **durée nette en
  minutes** est le reste de la dérivation.

| Ausgleich | date | fonction | chantier | minutes nettes | euros |
|---|---|---|---|---:|---:|
| NW01 | 10.10 | 325 BÜP (20,40 €/h) | B01 | 54 | 18,36 |
| NW01 | 17.10 | 100 SI (20,00 €/h) | B01 | 129 | 43,00 |
| NW02 | 10.10 | 200 ARB (16,00 €/h) | B01 | 18 | 4,80 |
| NW02 | 17.10 | 225 ARB W (16,80 €/h) | B02 | 155 | 43,40 |
| NW02 | 24.10 | 275 MO LF (18,00 €/h) | B02 | 63 | 18,90 |
| NW03 | 10.10 | 375 HIB (15,60 €/h) | B02 | 250 | 65,00 |
| NW03 | 17.10 | 375 HIB (15,60 €/h) | B02 | 250 | 65,00 |
| NW03 | 24.10 | 425 WS HFE (16,40 €/h) | B03 | 105 | 28,70 |
| NW03 | 31.10 | 250 BE (16,00 €/h) | B03 | 336 | 89,60 |

La durée **nette** est celle qui paie : `kalender.js#bisFuerNetto` cherche la
durée BRUTE dont la Pausenregel de la maison retranche la bonne pause
(≥ 5 h → 30 min). 336 min nettes s'écrivent donc 08:00–14:06.

**Résultat : les six cibles tombent au centime.**

---

## 4. Le Brutto complet, homme par homme

`lohn_einsatz` n'est pas la fiche de paie : c'est sa part de chantier. Le
Brutto que le Lohn-Monat affiche ajoute les **absences payées**, et le **Büro**
est encore ailleurs (décision 29, deux clôtures, deux Nachweise, deux chaînes
AZK).

| | Einsätze | + absences payées | = Brutto chantier | − Abzüge | = Auszahlung | Büro (à part) |
|---|---:|---:|---:|---:|---:|---:|
| **NW01** | 6.800,00 | 1.280,00 | **8.080,00** | 325,00 | **7.755,00** | 160,00 |
| **NW02** | 5.900,00 | 896,00 | **6.796,00** | 200,00 | **6.596,00** | 128,00 |
| **NW03** | 5.300,00 | 486,40 | **5.786,40** | 40,00 | **5.746,40** | 182,40 |

*Les absences* : NW01 (Vollzeit) 3 jours en septembre (Krank + Urlaub + UP,
24 h × 20,00 = 480,00) et 5 jours d'Urlaub en octobre (40 h × 20,00 = 800,00).
NW02 (Vollzeit) 512,00 puis 384,00. NW03 est en **Teilzeit** : son Krank est
documenté et **non payé** (n°64) — 243,20 € par mois, soit 16 h × 15,20 €
(Urlaub + UP seulement).

> **30.10.2026 · QCM B3** (Inhaber : « un mitarbeiter qui va au schulung est
> payer que s il est vollzeit ») : la UP de NW03 (Teilzeit) n'est plus payée.
> Il ne reste que l'Urlaub, **121,60 € par mois** (8 h × 15,20) ; le Brutto de
> NW03 baisse de 121,60 € en septembre et en octobre (2.877,80 → 2.756,20 ;
> 2.985,10 en octobre, plancher du 22.10 compris). La ligne 1001 quitte son
> DATEV (6 → 5 lignes). Les valeurs relues dans le moteur sont dans
> `ORAKEL.json` et `ORAKEL-LOHN.json` ; le tableau ci-dessus garde l'état du 05.09.
>
> **31.10.2026 · B-05 (K1E-16, `K1-ENTSCHEIDE-2026-10-31.md`)** : la règle ne
> vaut qu'à partir du Stichtag `sd.upRegelAb` (standard 01.11.2026). Septembre
> et octobre se calculent avec l'ancienne règle, même recalculés : la UP de
> NW03 reste payée, **243,20 € par mois**, Brutto 2.877,80 € et 3.106,70 €,
> DATEV 6 lignes (1001 comprise). `ORAKEL.json` et `ORAKEL-LOHN.json` sont
> revenus aux valeurs du moteur sous ce Stichtag.

*Les Abzüge* réduisent l'**Auszahlung**, jamais les Lohnkosten : les 18.000 €
de chantier ne bougent pas d'un centime. NW01 porte **deux** lignes de Lohnart
2000 distinctes, avec leurs deux motifs (S52) : `Vorschuss · Vorschuss August`
−300,00 et `Kraftstoff · Tankbeleg-Differenz KW37` −25,00.

---

## 5. Les majorations, et le FZ qui ne s'écrit pas

Aucun banc n'écrit un pourcentage : le FZ se **lit** dans
`nachweisSaetze(sd).fz`, qui dérive de la règle `z-fei` — **125 %**, la valeur
de la maison, et non les 100 % du gabarit PDF (JOSAN-P0-005).

Le cas riche est la Schicht de NW01 du **samedi 03.10, 22:00–06:00** :

* le **Feiertag** (03.10) couvre 22:00–24:00, soit 120 min brutes →
  `120 × 0,9375 / 60` = **1,875 h** → `1,875 × 20,40 × 1,25` = **47,81 €** ;
* la **nuit** couvre toute la Schicht → 7,5 h → `7,5 × 20,40 × 0,25` = **38,25 €** ;
* le **dimanche** commence à minuit : 04.10 de 00:00 à 06:00, 360 min brutes →
  5,625 h → `5,625 × 20,40 × 0,50` = **57,38 €**, qui s'ajoutent aux 75,00 €
  du dimanche 11.10 → ligne 8101 = **132,38 €**.

Une seule Schicht, trois Lohnarten, trois fenêtres qui ne se recouvrent pas de
la même façon : c'est le cas que le cahier §4 demande, et il tient au centime.

---

## 6. L'AZK sur deux mois (cahier §7)

Le Vormonat de septembre est **saisi** (+4,0 / −2,0 / +6,0) ; le NEU de
septembre devient **automatiquement** le Vormonat d'octobre.

| | soll | ist 09 | vormonat | aufbau | **neu 09** | ist 10 | aufbau | **neu 10** |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| NW01 | 168 | 183,00 | +4,0 | 15,00 | **19,00** | 202,05 | 34,05 | **53,05** |
| NW02 | 168 | 200,00 | −2,0 | 32,00 | **30,00** | 195,93 | 27,93 | **57,93** |
| NW03 | 100 | 190,50 | +6,0 | 90,50 | **96,50** | 190,69 | 90,69 | **187,19** |

L'`ist` compte les Einsätze **plus** les catégories documentées, payées ou non
(n°104) : un jour de maladie ne coûte pas des heures de compte à NW03.

> **30.10.2026 · QCM W1I.5** (« Jours de formation crédités ? » — a) « Oui, si la
> formation est du temps de travail payé ») : la UP **non payée** reste
> documentée mais ne se crédite plus. NW03 : ist 09 190,50 → **182,50**, aufbau
> 90,50 → 82,50, neu 09 96,50 → **88,50** ; ist 10 190,69 → 182,69, aufbau
> 90,69 → 82,69, neu 10 187,19 → **171,19** (−8 h par mois, −16 h par la chaîne).
> NW01 et NW02 (Vollzeit, UP payée) ne bougent pas.
>
> **31.10.2026 · B-05 (K1E-16)** : septembre et octobre sont avant le Stichtag
> (01.11.2026) — toute UP y reste dans l'Ist. NW03 : ist 190,50 / 190,69, neu
> 96,50 / **187,19**, comme avant le QCM. Un mois à partir du Stichtag suit W1I.5.
>
> **06.11.2026 · AUDIT L-B1 (décision A, 20261106T205849Z-A-B-7h5o, point 4)** : une heure
> de catégorie NON payée comble le Soll (n°104) mais ne le dépasse plus — sinon elle devient
> un Aufbau retenu en M et versé en M+1, et le Krank non payé finit payé. NW03 (Teilzeit,
> 182,50 h payées en septembre ≫ Soll 100, 8 h de Krank non payé) : ist 09 190,50 →
> **182,50**, aufbau 82,50, neu 09 **88,50** ; octobre (pas de Krank) ist 190,69,
> aufbau 90,69, neu 10 **179,19**. NW01 et NW02 ne bougent pas.

---

## 7. Du Lohn à la Statistik

`baustellenBasis` agrège **par (mois, Lohnart, chantier)** — décision 4. C'est
la même règle que la paie, transposée au chantier, et c'est pour cela que
« Lohn de chantier » et « Statistik » disent **le même euro** :

* Lohn de chantier, somme par homme : **18.000,00 €**
* Statistik, somme par chantier : **18.000,00 €**

Les Kosten complémentaires entrent chacune par la porte de son domaine :

| famille | porte | total |
|---|---|---:|
| Kraftstoff | module Kraftstoff (Anfrage libérée, `schichtInfo.baustelle`) | 1.800,00 |
| Unterkunft | `verwaltungRepository.kostenSpeichern`, catégorie `unterkunft` | 1.700,00 |
| Material | Eigene Kosten du Statistiker, catégorie `material` | 1.600,00 |
| Autres | Eigene Kosten du Statistiker, catégorie `fremdleistung` | 1.000,00 |
| **Kosten Gesamt** | | **24.100,00** |

Et la Rentabilität du cahier §15 tombe :

| | Erlös | Kosten | Ergebnis | Marge |
|---|---:|---:|---:|---:|
| **NW-B01** | 18.000,02 | 9.000,00 | +9.000,02 | 50,0 % |
| **NW-B02** | 13.999,98 | 8.200,00 | +5.799,98 | 41,4 % |
| **NW-B03** | 9.000,07 | 6.900,00 | +2.100,07 | 23,3 % |

Les **Kosten** sont exacts au centime. L'**Erlös**, lui, porte 7 centimes de
dérive — et ce n'est pas le monde qui les fabrique : voir `BEFUNDE.jsonl`,
LNS-001.

---

## 8. Ce que la dérivation a mis au jour

Six défauts, tous mesurés sur ce monde-ci, tous épinglés par un `it.fails`
dans `vt-lns-orakel.test.js` — vert tant que le défaut est là, rouge le jour
où quelqu'un le répare.

| id | question | sévérité | en une phrase |
|---|---|---|---|
| **LNS-001** | 3 | hoch | L'Erlös d'une Rechnung se disperse : 41.000,00 € facturés deviennent 41.000,07 € en Statistik. |
| **LNS-002** | 2 | kritisch | Le Nachweis ignore un taux EXPLICITE par fonction : 126,00 € imprimés en septembre que la paie ne verse pas. |
| **LNS-003** | 2 | hoch | Le contrôle n° 3 du Nachweis (chaîne AZK) rend `false` sur une chaîne juste, dès que les heures ne tombent pas rond. |
| **LNS-004** | 1 | hoch | Le Stundenzettel de NW02 en octobre dit 3.367,54 € là où la paie verse 3.367,55 €. |
| **LNS-005** | 1 | hoch | Le VMA (910,00 € sur les deux mois) ne quitte jamais le Nachweis : ni Lohn-Monat, ni CSV, ni DATEV. |
| **LNS-006** | 1 | hoch | La règle « abwesend_mit_stunden » du Prüfassistent est **dormante** : personne n'écrit le champ qu'elle lit. Krank + heures le même jour passent sans un mot. |
