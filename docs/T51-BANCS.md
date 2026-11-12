# T51 — BANCS : jeu FICTIF de 4 Lose et valeurs attendues, chiffrées à la main d'après la SPEC

Auteur : M1.ba-04 · 12.11.2026 · branche `m1/t51-nachtrag-1112`.
Source des règles : `docs/NACHTRAG-TRACKER-SPEC.md` (§3 calculs, §4 statuts et Alarm-Zentrale, §5 NT-Antrag, §8 agrégation).
Toutes les quantités, tous les prix et toutes les dates sont **inventés**. Aucun nom réel, aucun montant réel. `<Firma>` reste un placeholder.
Chaque cas porte un identifiant `B-…` pour devenir un banc. Pas de code dans ce lot.

**Contrôle croisé** : les valeurs ont été posées à la main avec les formules simplifiées du §0.3. Je les ai ensuite recalculées avec un petit calculateur écrit uniquement d'après la SPEC, sans le code de l'app ; il reste local et n'est pas versé. Les deux concordent au centime et au jour près.

---

## 0. Conventions

### 0.1 Parameter (communs aux 4 Lose)
| Paramètre | Valeur |
|---|---|
| Alarm-Schwelle (D5) | 25 % |
| Warn-Schwelle (D6) | 40 % |
| MwSt (D7) | 19 % |
| Projektbeginn (D8) | 01.01.2026 |
| NT-Vorschlag Ziel-Rest (D9) | 50 % |
| Projektende (D10) | 31.12.2026 |
| MOIS | 30,4375 jours |

### 0.2 LV (le même dans les 4 Lose ; chaque Los a ses propres colonnes)
Seules 4 des 17 positions ont un LV. Les 13 autres ont Preis 0 et Menge LV 0 : leur statut est « – » (voir B-GR-09).

| Code | OZ | Kurztext | Preis € | Menge LV |
|---|---|---|---|---|
| **P1** | 01.01.0010. | [h] Einsatz Sicherungsaufsicht | 50 | 1 000 |
| **P2** | 01.02.0010. | [h] Einsatz Sicherungspersonal | 40 | 2 000 |
| **P3** | 03.01.0010. | [St] Schutzhaltsignal (Sh2), auf- und abbauen | 100 | 40 |
| **P4** | 03.02.0020. | [d] Erdungsvorrichtung | 20 | 200 |

LV netto par Los = 50×1 000 + 40×2 000 + 100×40 + 20×200 = **138 000,00 €**.
Ligne de la feuille Los : P1 = 11, P2 = 16, P3 = 21, P4 = 26, ce qui sert aux clés de tri.

### 0.3 Formules simplifiées (équivalentes à la SPEC quand Monate ab Start ≥ 1)
Notation : `Tb` = jours entre Projektbeginn et Letzter bez. LN ; `Te` = jours entre Letzter bez. LN et Projektende.
Ø Verbrauch = I / (Tb/MOIS), d'où :
- Reichweite × MOIS = K / I × Tb jours ;
- Erschöpft voraussichtl. = Letzter bez. LN + ⌊K / I × Tb⌋ jours (date affichée tronquée) ;
- NT-Bedarf = ⌈I × Te / Tb − K⌉, plancher 0.

Quand Monate ab Start = 1 (clamp, Tb < MOIS), on a Ø Verbrauch = I.

### 0.4 Parameter par Los et registre Nachträge
| Los | Budget netto (J) | NT genehmigt manuell € (K) | LV « Menge NT genehmigt » manuel |
|---|---|---|---|
| Los 010 | = LV netto (défaut) | 0 | — |
| Los 011 | **130 000** (écrasé) | **2 000** | P4 : **50** |
| Los 012 | = LV netto | 0 | — |
| Los 013 | = LV netto | 0 | — |

| Ligne | Los | NT-Nr. | Position | Menge beantragt | Status | Menge genehmigt |
|---|---|---|---|---|---|---|
| R1 | Los 010 | NT-01 | P1 | 300 | Beantragt | — |
| R2 | Los 010 | NT-02 | P3 | 10 | **Entwurf** | — |
| R3 | Los 011 | NT-03 | P2 | 500 | Genehmigt | **400** |
| R4 | Los 011 | NT-04 | P1 | 200 | Abgelehnt | — |
| R5 | Los 011 | NT-05 | P3 | 5 | Genehmigt | **(vide)** |
| R6 | Los 013 | NT-06 | P1 | 50 | Beantragt | — |

### 0.5 Leistungsnachweise (Erfassung)
« brutto = LN » : la Rechnung brutto est égale au LN-Wert brutto (Abweichung 0).

| Los | LN-Nr. | LN-Datum | Rechnungs-Nr. | Rechnung brutto | Bezahlt am | Mengen |
|---|---|---|---|---|---|---|
| 010 | 010-1 | 31.03.2026 | RE-010-1 | = LN (55 692,00) | 15.04.2026 | P1 400 · P2 600 · P3 20 · P4 40 |
| 010 | 010-2 | 31.05.2026 | RE-010-2 | **52 800,00** | 20.06.2026 | P1 350 · P2 600 · P3 20 · P4 40 |
| 010 | 010-3 | 30.06.2026 | RE-010-3 | = LN (15 470,00) | — | P1 100 · P2 200 |
| 010 | 010-4 | 15.07.2026 | (vide) | 0 | — | P1 50 |
| 010 | (vide) | 20.07.2026 | (vide) | 0 | — | P2 10 |
| 011 | 011-1 | **20.01.2026** | RE-011-1 | = LN (113 645,00) | 05.02.2026 | P1 650 · P2 1 500 · P3 10 · P4 100 |
| 011 | 011-2 | 10.02.2026 | **RE-2026-020** | 1 190,00 | 20.02.2026 | P1 20 |
| 011 | **011-3** | 15.02.2026 | RE-011-3 | = LN | — | P2 50 |
| 011 | **011-3** | 16.02.2026 | RE-011-4 | = LN | — | P2 60 |
| 012 | 012-1 | 10.03.2026 | RE-012-1 | = LN (10 710,00) | — | P1 100 · P2 100 |
| 012 | 012-2 | 20.03.2026 | **RE-2026-020** | 2 380,00 | — | P1 40 |
| 012 | 012-3 | 25.03.2026 | RE-012-3 | **0** | — | P3 5 |
| 012 | 012-4 | 05.04.2026 | RE-012-4 | = LN (238,00) | — | P4 10 |
| 013 | 013-1 | **(vide)** | RE-013-1 | = LN (70 805,00) | 20.11.2026 | P1 700 · P2 500 · P3 45 |
| 013 | 013-2 | **(vide)** | RE-013-2 | **52 361,00** | 30.11.2026 | P2 1 100 |

---

## 1. Statut de chaque LN (SPEC §3.1, ordre d'évaluation 1→6) et montants (§3.2)

| Banc | LN | Statut attendu | Règle | LN-Wert brutto | Abweichung RE – LN | Signalée (> 1 €) |
|---|---|---|---|---|---|---|
| B-LN-01 | 010-1 | **Bezahlt** | 5 | 46 800 × 1,19 = 55 692,00 | 0,00 | non |
| B-LN-02 | 010-2 | **Bezahlt** | 5 | 44 300 × 1,19 = 52 717,00 | **+83,00** | **oui** |
| B-LN-03 | 010-3 | **RE offen** | 6 | 13 000 × 1,19 = 15 470,00 | 0,00 | non |
| B-LN-04 | 010-4 | **RE fehlt** | 4 (RE-Nr. vide) | 2 500 × 1,19 = 2 975,00 | — (Rechnung 0) | — |
| B-LN-05 | (vide) | **LN fehlt** | 2 | 400 × 1,19 = 476,00 | — | — |
| B-LN-06 | 011-1 | **Bezahlt** | 5 | 95 500 × 1,19 = 113 645,00 | 0,00 | non |
| B-LN-07 | 011-2 | **⚠ Doppelt** | 3 (RE-2026-020 aussi dans Los 012 : contrôle **sur les 4 Lose**) | 1 190,00 | 0,00 | non |
| B-LN-08 | 011-3 (15.02.) | **⚠ Doppelt** | 3 (LN-Nr. 2× dans le Los ; **les deux** occurrences) | 2 380,00 | 0,00 | non |
| B-LN-09 | 011-3 (16.02.) | **⚠ Doppelt** | 3 | 2 856,00 | 0,00 | non |
| B-LN-10 | 012-1 | **RE offen** | 6 | 10 710,00 | 0,00 | non |
| B-LN-11 | 012-2 | **⚠ Doppelt** | 3 (la 2e occurrence de RE-2026-020) | 2 380,00 | 0,00 | non |
| B-LN-12 | 012-3 | **RE fehlt** | 4 (RE-Nr. présente mais brutto = 0) | 595,00 | — | — |
| B-LN-13 | 012-4 | **RE offen** | 6 | 238,00 | 0,00 | non |
| B-LN-14 | 013-1 | **Bezahlt** | 5 | 70 805,00 | 0,00 | non |
| B-LN-15 | 013-2 | **Bezahlt** | 5 | 52 360,00 | **+1,00** | **non** (limite : > 1 € exigé) |

Effets : seuls les Bezahlt comptent dans les positions et le budget ; seuls les RE offen entrent dans « offene RE ». Doppelt, RE fehlt et LN fehlt ne comptent **nulle part**. C'est ce qui fait sortir 011-2 (pourtant payé) du calcul : B-LN-07.

---

## 2. Positions : % Rest, statut, offene RE, NT-Vorschlag, prévision, Handlung

Colonnes : **G** gesamt · **I** bezahlt · **K** Rest · **M** % Rest · **N** Status · **O** in offenen RE · **P** Rest nach offenen RE · **R** NT-Vorschlag · **S** NT beantragt (offen) · **Ø** Verbrauch/Monat · **U** Reichweite (Monate) · **V** Erschöpft voraussichtl. · **W** NT-Bedarf bis Projektende · **H** Handlung.

### 2.1 Los 010 — Letzter bez. LN 31.05.2026 · Tb = 150 j · Te = 214 j · Monate ab Start = 150/30,4375 = 4,9281
| Banc | Pos | G | I | K | M | N | O | P | R | S | Ø | U | V | W | H |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| B-POS-010-1 | P1 | 1 000 | 750 | 250 | **25,0 %** | **Alarm – NT beantragen** | 100 | 150 | ⌈500 − 250⌉ = **250** | 300 | 152,1875 | 1,6427 | 31.05. + 250/750×150 = +50 j → **20.07.2026** | ⌈750×214/150 − 250⌉ = ⌈820⌉ = **820** | **NT läuft – nachfassen** |
| B-POS-010-2 | P2 | 2 000 | 1 200 | 800 | **40,0 %** | **Achtung** | 200 | 600 | 0 | 0 | 243,5 | 3,2854 | +100 j → **08.09.2026** | ⌈1 712 − 800⌉ = **912** | **Prognose: NT einplanen** |
| B-POS-010-3 | P3 | 40 | 40 | **0** | **0,0 %** | **Erschöpft – NT** | 0 | 0 | ⌈20 − 0⌉ = **20** | 0 (R2 est Entwurf) | 8,1167 | 0,0 | +0 j → **31.05.2026** | ⌈57,07⌉ = **58** | **➜ NT jetzt beantragen** |
| B-POS-010-4 | P4 | 200 | 80 | 120 | 60,0 % | OK | 0 | 120 | 0 | 0 | 16,2333 | 7,3922 | +225 j → **11.01.2027** | ⌈114,13 − 120⌉ < 0 → **0** | **–** |

### 2.2 Los 011 — Letzter bez. LN 20.01.2026 · Tb = 19 j < MOIS, donc **Monate ab Start = 1** (clamp) · Te = 345 j = 11,3347 mois
Menge NT : P2 = 400 (R3 Genehmigt) ; P4 = 50 (manuel LV) ; P3 = 0 (R5 Genehmigt sans Menge genehmigt).

| Banc | Pos | G | I | K | M | N | O | R | S | Ø | U | V | W | H |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| B-POS-011-1 | P1 | 1 000 | 650 | 350 | 35,0 % | Achtung | 0 | 0 | 0 (R4 Abgelehnt) | 650 | 0,5385 | 20.01. + ⌊0,5385×30,4375⌋ = +16 j → **05.02.2026** | ⌈650×11,3347 − 350⌉ = **7 018** | **Prognose: NT einplanen** |
| B-POS-011-2 | P2 | **2 400** | 1 500 | 900 | **37,5 %** | Achtung | 0 | 0 | 0 | 1 500 | 0,6 | **07.02.2026** | **16 103** | **Prognose: NT einplanen** |
| B-POS-011-3 | P3 | 40 | 10 | 30 | 75,0 % | OK | 0 | 0 | 0 | 10 | 3,0 | **21.04.2026** | **84** | **Prognose: NT einplanen** |
| B-POS-011-4 | P4 | **250** | 100 | 150 | 60,0 % | OK | 0 | 0 | 0 | 100 | 1,5 | **06.03.2026** | **984** | **Prognose: NT einplanen** |

B-POS-011-2 bis : **sans** R3, P2 aurait G = 2 000, K = 500, M = 25,0 %, donc « Alarm ». Le NT genehmigt fait remonter le % Rest au-dessus de 25 % et sort la position de l'alarme, sans aucun drapeau (SPEC §4.3).

### 2.3 Los 012 — **aucun LN payé** : Letzter bez. LN = 0, Monate ab Start = 0, prévision neutralisée
| Banc | Pos | G | I | K | M | N | O | P | R | Ø | U | V | W | H |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| B-POS-012-1 | P1 | 1 000 | 0 | 1 000 | 100 % | OK | 100 | 900 | 0 | 0 | « – » | « – » | 0 | – |
| B-POS-012-2 | P2 | 2 000 | 0 | 2 000 | 100 % | OK | 100 | 1 900 | 0 | 0 | « – » | « – » | 0 | – |
| B-POS-012-3 | P3 | 40 | 0 | 40 | 100 % | OK | 0 (012-3 est RE fehlt) | 40 | 0 | 0 | « – » | « – » | 0 | – |
| B-POS-012-4 | P4 | 200 | 0 | 200 | 100 % | OK | 10 | 190 | 0 | 0 | « – » | « – » | 0 | – |
La quantité P1 40 de 012-2 (Doppelt) n'entre pas dans O.

### 2.4 Los 013 — LN-Datum vides : Letzter bez. LN = max des dates de paiement = **30.11.2026** · Tb = 333 j · Te = 31 j · Monate ab Start = 10,9405
| Banc | Pos | G | I | K | M | N | R | S | Ø | U | V | W | H |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| B-POS-013-1 | P1 | 1 000 | 700 | 300 | 30,0 % | Achtung | 0 | **50** (R6) | 63,9827 | 4,6888 | +⌊142,71⌋ j → **21.04.2027** | 0 | **beobachten** (S > 0, mais pas d'alarme : la règle 1 ne joue pas) |
| B-POS-013-2 | P2 | 2 000 | 1 600 | 400 | 20,0 % | **Alarm – NT beantragen** | ⌈1 000 − 400⌉ = **600** | 0 | 146,2462 | 2,7351 | +⌊83,25⌋ j → **21.02.2027** | 0 | **➜ NT jetzt beantragen** |
| B-POS-013-3 | P3 | 40 | **45** | **−5** | **−12,5 %** | **Erschöpft – NT** | ⌈20 + 5⌉ = **25** | 0 | 4,1132 | **−1,2156** | −37 j → **24.10.2026** (date **passée**) | ⌈45×31/333 + 5⌉ = ⌈9,19⌉ = **10** | **➜ NT jetzt beantragen** |
| B-POS-013-4 | P4 | 200 | 0 | 200 | 100 % | OK | 0 | 0 | **0** | « – » | « – » | 0 | – |
B-POS-013-4 : un Los où des LN sont payés, mais où cette position n'en a aucun. Ø = 0, donc pas de prévision.

---

## 3. KPI de chaque Los (SPEC §3.4) et ligne SUMME (§3.3)

| Banc | KPI | Los 010 | Los 011 | Los 012 | Los 013 |
|---|---|---|---|---|---|
| B-KPI-1 | BUDGET NETTO | 138 000,00 | 130 000 + 2 000 + 40×400 = **148 000,00** | 138 000,00 | 138 000,00 |
| B-KPI-2 | BEZAHLT NETTO (factures / 1,19) | (55 692 + 52 800)/1,19 = **91 169,75** | 113 645/1,19 = **95 500,00** | **0,00** | (70 805 + 52 361)/1,19 = **103 500,84** |
| B-KPI-3 | REST NETTO | **46 830,25** | **52 500,00** | **138 000,00** | **34 499,16** |
| B-KPI-4 | % REST | **33,93 %** | **35,47 %** | **100,00 %** | **24,9994 %** |
| B-KPI-5 | BUDGET-STATUS | **Achtung** | **Achtung** | **OK** | **Alarm – NT beantragen** (juste sous 25 %) |
| B-KPI-6 | LN BEZAHLT | 2 | 1 | 0 | 2 |
| B-KPI-7 | RE OFFEN NETTO | 15 470/1,19 = **13 000,00** | 0,00 | (10 710 + 238)/1,19 = **9 200,00** | 0,00 |
| B-KPI-8 | REST N. OFF. RE | **33 830,25** | 52 500,00 | **128 800,00** | 34 499,16 |
| B-KPI-9 | POS. ALARM (Alarm + Erschöpft) | **2** (P1, P3) | 0 | 0 | **2** (P2, P3) |
| B-KPI-10 | POS. ACHTUNG | 1 (P2) | 2 (P1, P2) | 0 | 1 (P1) |
| B-KPI-11 | NT-VORSCHLAG € | 50×250 + 100×20 = **14 500,00** | 0,00 | 0,00 | 40×600 + 100×25 = **26 500,00** |
| B-KPI-12 | LETZTER BEZ. LN | 31.05.2026 | 20.01.2026 | **0** | **30.11.2026** (dates de paiement) |
| B-KPI-13 | MONATE AB START | 4,9281 | **1** (clamp) | **0** | 10,9405 |
| B-KPI-14 | RE OFFEN (ANZ.) | 1 | 0 | 2 | 0 |
| B-KPI-15 | Barre █ (round(clamp(%Rest) × 86)) | round(29,18) = **29** | round(30,51) = **31** | **86** | round(21,4995) = **21** (sous 21,5) |
| B-KPI-16 | Texte C8 | « 46.830 € von 138.000 € netto » | « 52.500 € von 148.000 € netto » | « 138.000 € von 138.000 € netto » | « 34.499 € von 138.000 € netto » |

Ligne **SUMME** des positions, calculée sur les quantités et non sur les factures :

| Banc | Los | Σ Betrag gesamt | Σ Betrag bezahlt | Σ Rest | % Rest | Statut |
|---|---|---|---|---|---|---|
| B-SUM-010 | 010 | 138 000 | 91 100 | 46 900 | 33,99 % | Achtung |
| B-SUM-011 | 011 | 155 000 | 95 500 | 59 500 | 38,39 % | Achtung |
| B-SUM-012 | 012 | 138 000 | 0 | 138 000 | 100 % | OK |
| B-SUM-013 | 013 | 138 000 | 103 500 | 34 500 | **25,00 % exactement** | **Alarm – NT beantragen** |

- B-SUM-010 contre B-KPI-2 : l'écart de 69,75 € est égal à 83,00/1,19. C'est l'Abweichung du LN 010-2 : le budget suit les factures, les positions suivent les quantités (SPEC §3.4, note de cohérence).
- B-SUM-011 contre B-KPI-1 : 155 000 = 138 000 + 40×400 (NT-03) + 20×50 (NT manuel LV de P4). Le budget, lui, vaut 148 000 : J a été écrasé à 130 000, K vaut 2 000, et la quantité NT manuelle **n'entre pas** au budget (SPEC §6.2).

---

## 4. Cockpit : tuiles et totaux (SPEC §3.5, §4.4)

| Banc | Élément | Attendu |
|---|---|---|
| B-KACH-010 | tuile Los 010 | **« 2 Alarme »** |
| B-KACH-011 | tuile Los 011 | **« Achtung »** |
| B-KACH-012 | tuile Los 012 | **« OK »** |
| B-KACH-013 | tuile Los 013 | **« 2 Alarme »** |
| B-KACH-1 (variante) | une seule position en alarme | « 1 Alarm » (singulier) : Los 013 si l'on retire LN 013-2 → seule P3 (Erschöpft) reste en alarme |
| B-COCK-1 | Budget netto gesamt | 138 000 + 148 000 + 138 000 + 138 000 = **562 000,00** |
| B-COCK-2 | Bezahlt von `<Firma>` | 91 169,75 + 95 500,00 + 0 + 103 500,84 = **290 170,59** · sous-ligne « **5** bezahlte LN » |
| B-COCK-3 | Rest-Budget | **271 829,41** · sous-ligne « nach offenen RE: **249.629,41** € » |
| B-COCK-4 | % Rest-Budget (pondéré) | 271 829,41 / 562 000 = **48,37 %**, et non la moyenne des 4 %, qui vaudrait 48,60 % |
| B-COCK-5 | Status gesamt | **OK** (informatif, jamais une alarme propre) |
| B-COCK-6 | Rechnungen offen | **22 200,00 €** · « **3** Rechnung(en) gestellt, nicht bezahlt » |
| B-COCK-7 | Positionen im Alarm | **4** · « in **2** Los(en) · NT-Vorschlag **41.000** € » |

B-KACH-1, détail : sans LN 013-2, P2 a I = 500, K = 1 500, M = 75 %, donc OK ; P3 reste Erschöpft. POS. ALARM = 1, et la tuile affiche « 1 Alarm ».

---

## 5. Alarm-Zentrale : tri et Handlung (SPEC §4.4)

### 5.1 Une règle, un cas, dans l'ordre de priorité
| Banc | Règle (ordre) | Condition | Cas | Handlung attendue |
|---|---|---|---|---|
| B-AZ-1 | 1 | ALARM/ERSCHÖPFT **et** NT beantragt > 0 | Los 010 · P1 (25,0 %, S = 300) | **NT läuft – nachfassen** |
| B-AZ-2a | 2 | ALARM, NT beantragt = 0 | Los 013 · P2 (20,0 %) | **➜ NT jetzt beantragen** |
| B-AZ-2b | 2 | ERSCHÖPFT à exactement 0, NT beantragt = 0 (un **Entwurf** ne compte pas) | Los 010 · P3 (0,0 %, R2 Entwurf) | **➜ NT jetzt beantragen** |
| B-AZ-2c | 2 | ERSCHÖPFT négatif | Los 013 · P3 (−12,5 %) | **➜ NT jetzt beantragen** |
| B-AZ-3a | 3 | Achtung **et** NT-Bedarf > 0 : la règle 3 passe avant la 4 | Los 010 · P2 (40,0 %, W = 912) | **Prognose: NT einplanen** |
| B-AZ-3b | 3 | OK **et** NT-Bedarf > 0 | Los 011 · P3 (75 %, W = 84) | **Prognose: NT einplanen** |
| B-AZ-4 | 4 | Achtung, W = 0 ; un NT Beantragt ne déclenche pas la règle 1 hors alarme | Los 013 · P1 (30 %, S = 50, W = 0) | **beobachten** |
| B-AZ-5a | 5 | OK, W = 0 | Los 010 · P4 | **–** |
| B-AZ-5b | 5 | pas de LN payé, prévision neutralisée | Los 012 · P1 à P4 | **–** |
| B-AZ-5c | 5 | Menge gesamt = 0 | Los 010 · 01.01.0020. | **–** (statut « – ») |

### 5.2 Ordre de tri (clé = % Rest + ligne/10⁶)
- **B-AZ-TRI-013** : P3 (−0,125) est **rang 1**. Viennent ensuite les 13 positions vides (0 + ligne/10⁶), puis P2 (0,20), P1 (0,30) et, en dernier, P4 (1,00).
- **B-AZ-TRI-010** : les positions vides des lignes 12 à 15 et 17 à 20 viennent **avant** P3, ligne 21, qui est la 9e. Ensuite les vides des lignes 22 à 25 et 27, puis P1 (0,25), P2 (0,40), P4 (0,60).
- **⚠ Point à déclarer** : la SPEC trie les 17 positions et donne 0 % aux positions sans quantité. Dans un LV clairsemé, des lignes « – » montent donc au-dessus des vraies alarmes. Dans le classeur, les 17 positions ont toutes un LV et le cas ne se voit pas. Proposition pour l'app : exclure Menge gesamt = 0 du classement, et le DÉCLARER comme écart.

### 5.3 Handlungsbedarf du Cockpit (top 3 par Los, score = prio×10 + (1 − clamp(%Rest)) + ligne/10⁵)
| Banc | Los | Rang | Position | Score | Badge | Ligne 2 |
|---|---|---|---|---|---|---|
| B-HB-010-1 | 010 | 1 | 03.01.0010. [St] Schutzhaltsignal (Sh2), auf- und abbauen | 41,00021 | NT beantragen | « Rest 0,0 % · voraussichtlich erschöpft am 31.05.2026 » |
| B-HB-010-2 | 010 | 2 | 01.01.0010. [h] Einsatz Sicherungsaufsicht | 30,75011 | NT nachfassen | « Rest 25,0 % · voraussichtlich erschöpft am 20.07.2026 · NT 300 beantragt » |
| B-HB-010-3 | 010 | 3 | 01.02.0010. [h] Einsatz Sicherungspersonal | 20,60016 | NT einplanen | « Rest 40,0 % · Prognose: Bedarf von 912 bis Projektende nicht gedeckt » |
| B-HB-011 | 011 | 1–3 | P1 (20,65011) · P2 (20,62516) · P4 (20,40026) ; P3 (20,25021) est **4e et ne s'affiche pas** | | NT einplanen ×3 | « Rest 35,0 % · Prognose: Bedarf von 7018 … » · « Rest 37,5 % · … 16103 … » · « Rest 60,0 % · … 984 … » |
| B-HB-012 | 012 | — | aucune | | **OK** | « Keine kritischen Positionen » / « Alle Positionen über der Warn-Schwelle, Prognose gedeckt » ; lignes 2 et 3 vides |
| B-HB-013 | 013 | 1–2 | P3 (41,00021) puis P2 (40,80016) ; P1 (beobachten, prio 0) **non listé** ; 3e ligne vide | | NT beantragen ×2 | « Rest -12,5 % · voraussichtlich erschöpft am 24.10.2026 » · « Rest 20,0 % · voraussichtlich erschöpft am 21.02.2027 » |

4e ligne (première facture RE offen du Los, dans l'ordre de saisie) :

| Banc | Los | Attendu |
|---|---|---|
| B-HB4-010 | 010 | « Rechnung RE-010-3 (010-3) » · badge « Zahlung prüfen » · « 15.470,00 € brutto · LN vom 30.06.2026 · Zahlung der `<Firma>` ausstehend » (aucune autre RE offen) |
| B-HB4-012 | 012 | « Rechnung RE-012-1 (012-1) » · « Zahlung prüfen » · « 10.710,00 € brutto · LN vom 10.03.2026 · Zahlung der `<Firma>` ausstehend · **+1 weitere** » |
| B-HB4-011 / 013 | 011, 013 | « Keine offenen Rechnungen » · « OK » · « Alle gestellten Rechnungen sind von der `<Firma>` bezahlt ». En 011, les Doppelt ne sont **pas** des RE offen. |

| B-HB4-N0 | 010 (une seule RE offen, n = 0) | le détail se termine par « … Zahlung der `<Firma>` ausstehend », **sans** « · +0 weitere » ni séparateur final ; dès n ≥ 1 : « · +n weitere » (B-HB4-012) |

Décision M1 (12.11, 09:00Z) : quand n = 0, « +n weitere » n'est **pas** affiché.

---

## 6. NT-Vorschlag et NT-Antrag (SPEC §3.3, §5)

### 6.1 NT-Vorschlag Menge = ⌈G × 50 % − K⌉, plancher 0, seulement en ALARM/ERSCHÖPFT
| Banc | Cas | Calcul | Attendu |
|---|---|---|---|
| B-NTV-1 | 010 P1 (Alarm à exactement 25 %) | 500 − 250 | **250** |
| B-NTV-2 | 010 P3 (Erschöpft, exactement 0) | 20 − 0 | **20** |
| B-NTV-3 | 013 P3 (Rest négatif) | 20 − (−5) | **25** |
| B-NTV-4 | 013 P2 (Alarm à 20 %) | 1 000 − 400 | **600** |
| B-NTV-5 | 010 P2 (Achtung à 40 %) | hors alarme | **0** |
| B-NTV-6 | arrondi supérieur (variante) | G = 1 000, K = 249,5 : 500 − 249,5 = 250,5 | **251** |
| B-NTV-7 | approximation de l'auteur, conservée | après 250 sur 010 P1 : (250 + 250)/(1 000 + 250) | **40 %**, et non les 50 % visés (SPEC §3.3) |

### 6.2 NT-Antrag Los 010 (Vorschlag J = max(R, W) ; L = K saisi sinon J ; M = D × L)
| Banc | Pos | R | W | J | L (sans saisie) | M € |
|---|---|---|---|---|---|---|
| B-NTA-010-P1 | P1 | 250 | 820 | **820** | 820 | 41 000,00 |
| B-NTA-010-P2 | P2 | 0 | 912 | **912** | 912 | 36 480,00 |
| B-NTA-010-P3 | P3 | 20 | 58 | **58** | 58 | 5 800,00 |
| B-NTA-010-P4 | P4 | 0 | 0 | 0 | 0 | 0,00 |

| Banc | Total / en-tête | Attendu |
|---|---|---|
| B-NTA-010-T1 | NACHTRAG NETTO | **83 280,00** |
| B-NTA-010-T2 | MwSt 19 % | **15 823,20** |
| B-NTA-010-T3 | NACHTRAG BRUTTO | **99 103,20** |
| B-NTA-010-K1 | Budget bisher / Rest / % / Status (M8 à M11) | 138 000,00 / 46 830,25 / 33,93 % / Achtung |
| B-NTA-010-K2 | Budget neu (mit NT) netto (M12) | 138 000 + 83 280 = **221 280,00** |
| B-NTA-010-S1 | saisie K : P1 = 300 (surcharge) | L(P1) = 300, NETTO = 15 000 + 36 480 + 5 800 = **57 280,00** |
| B-NTA-013 | Los 013 | P2 : max(600, 0) = 600 → 24 000 · P3 : max(25, 10) = 25 → 2 500 · NETTO **26 500,00** · brutto **31 535,00** |
| B-NTA-DATE | date du formulaire | **figée** à la génération, et non la date du jour à chaque ouverture (SPEC §5) |

---

## 7. Prévision : portée, date d'épuisement, besoin jusqu'à Projektende
Les cas sont dans les tableaux du §2. Les cas de prévision à banquer :

| Banc | Cas | Attendu |
|---|---|---|
| B-PROG-1 | Los 010 P1 : V et W par la formule simplifiée | V = 20.07.2026 (+50 j exactement) ; W = 820 |
| B-PROG-2 | Los 010 P3 : Rest 0 | U = 0,0 ; V = Letzter bez. LN (31.05.2026) ; W = 58 |
| B-PROG-3 | Los 011 : clamp Monate ab Start = 1 | Ø = Menge bezahlt ; W(P2) = ⌈1 500 × 345/30,4375 − 900⌉ = **16 103** |
| B-PROG-4 | Los 012 : aucun LN payé | Ø = 0, U et V « – », W = 0, partout |
| B-PROG-5 | Los 013 P3 : Rest négatif | U = **−1,2156** ; V = **24.10.2026**, avant Letzter bez. LN ; W = 10 |
| B-PROG-6 | V antérieure à Projektende : affichée en **rouge** | 010 P1 (20.07.2026), 010 P2, 010 P3, 011 P1 à P4, 013 P3 : rouge. 010 P4 (11.01.2027), 013 P1 et 013 P2 (2027) : **pas** rouge |
| B-PROG-7 | Letzter bez. LN sans LN-Datum | 013 : max des dates de paiement = 30.11.2026 |
| B-PROG-8 | une position sans consommation dans un Los payé | 013 P4 : Ø = 0, U et V « – », W = 0 |

---

## 8. Registre « Übersicht je Los » (SPEC §2.5)
| Banc | Los | beantragt offen (Anz.) | genehmigt (Anz.) | abgelehnt (Anz.) | Beantragt offen netto | Genehmigt netto | Genehmigt brutto |
|---|---|---|---|---|---|---|---|
| B-REG-010 | 010 | 1 (R1) | 0 | 0 | 50 × 300 = **15 000,00** | 0,00 | 0,00 |
| B-REG-011 | 011 | 0 | **2** (R3 et R5 : on compte des **lignes**, même R5 sans Menge) | 1 (R4) | 0,00 | 40 × 400 + 100 × 0 = **16 000,00** | **19 040,00** |
| B-REG-012 | 012 | 0 | 0 | 0 | 0,00 | 0,00 | 0,00 |
| B-REG-013 | 013 | 1 (R6) | 0 | 0 | 50 × 50 = **2 500,00** | 0,00 | 0,00 |

B-REG-E1 : **Entwurf** (R2) ne figure dans aucun compteur et n'a aucun effet (S de 010 P3 = 0).
B-REG-E2 : R5 Genehmigt sans Menge genehmigt : la cellule Menge genehmigt est **en rouge** (obligatoire) ; Betrag genehmigt = 0 et Menge NT P3 = 0.

---

## 9. Vue mensuelle du Cockpit, Los 010 (SPEC §3.5 ; budget actuel 138 000 pour tous les mois)
| Banc | Mois | Payé netto (date de paiement dans le mois) | Rest-Budget fin de mois | % Rest | Alarmgrenze € |
|---|---|---|---|---|---|
| B-MON-1 | 01 à 03.2026 | 0 | 138 000,00 | 100,0 % | 34 500,00 |
| B-MON-2 | 04.2026 | 55 692/1,19 = **46 800,00** | **91 200,00** | 66,09 % | 34 500,00 |
| B-MON-3 | 05.2026 | 0 | 91 200,00 | 66,09 % | 34 500,00 |
| B-MON-4 | 06.2026 | 52 800/1,19 = **44 369,75** | **46 830,25** | 33,93 % | 34 500,00 |
| B-MON-5 | 07.2026 à 01.2027 (13 mois : 01.2026 à 01.2027) | 0 | 46 830,25 | 33,93 % | 34 500,00 |

Le paiement de RE-010-1 tombe en avril (15.04), et non en mars, mois du LN-Datum : la courbe suit la **date de paiement**.

---

## 10. Cas limites (récapitulatif)
| Banc | Limite | Où | Attendu |
|---|---|---|---|
| B-GR-01 | **exactement 25 %**, position | 010 P1 | Alarm (≤ 25 %) |
| B-GR-02 | **exactement 25 %**, ligne SUMME | 013 SUMME (34 500/138 000) | Alarm |
| B-GR-03 | juste sous 25 %, budget | 013 KPI (24,9994 %) | Alarm |
| B-GR-04 | **exactement 40 %** | 010 P2 | Achtung (≤ 40 %) |
| B-GR-05 | **exactement 0** | 010 P3 | Erschöpft – NT ; NT-Vorschlag 20 ; U 0,0 ; V = Letzter bez. LN |
| B-GR-06 | Rest négatif | 013 P3 | Erschöpft ; NT-Vorschlag 25 ; U < 0 ; V passée ; ligne 2 du Cockpit « Rest -12,5 % » |
| B-GR-07 | Abweichung **exactement 1,00 €** | LN 013-2 | non signalée (> 1 € exigé) |
| B-GR-08 | Monate ab Start < 1 | Los 011 (19 j) | clamp à 1 |
| B-GR-09 | Menge gesamt = 0 | 13 positions vides | statut « – », Handlung « – », mais triées à 0 % (voir §5.2) |
| B-GR-10 | aucun LN payé | Los 012 | prévision neutralisée ; Letzter bez. LN = 0 ; Monate = 0 |
| B-GR-11 | RE-Nr. en double **entre deux Lose** | 011-2 / 012-2 | les deux « ⚠ Doppelt » ; 011-2, pourtant payé, ne compte pas |
| B-GR-12 | RE-Nr. présente, brutto 0 | 012-3 | RE fehlt |
| B-GR-13 | NT Genehmigt sans Menge genehmigt | R5 | compté genehmigt ; aucun effet ; cellule rouge |
| B-GR-14 | Entwurf | R2 | aucun effet, aucun compteur |
| B-GR-15 | Beantragt sur une position non en alarme | R6, 013 P1 | S = 50 ; Handlung « beobachten » ; Beantragt offen netto 2 500 |
| B-GR-16 | budget écrasé et NT manuel € | Los 011 | 148 000 ; la quantité NT manuelle (P4 50) n'entre pas au budget |
| B-GR-17 | NT genehmigt qui sort une position de l'alarme | 011 P2 | 25 % sans NT → 37,5 % avec |
| B-GR-18 | % global pondéré | Cockpit | 48,37 %, et non 48,60 % |
| B-GR-19 | 4e position du Handlungsbedarf | Los 011 P3 | non affichée (top 3) |
| B-GR-20 | tuile au singulier | variante B-KACH-1 | « 1 Alarm » |

---

## 11. Points ouverts pour A (relecture, point d'arrêt 1)
1. **Tri de l'Alarm-Zentrale** (§5.2) : les positions sans quantité sont triées à 0 % et passent devant les vraies alarmes d'un LV clairsemé. Recommandation : les exclure du tri, en écart DÉCLARÉ. **En attente de la décision du propriétaire** (liste des écarts de M1) ; d'ici là, les bancs B-AZ-TRI-* gardent le comportement du tableur.
2. **« +n weitere » quand n = 0** (§5.3) : **décidé**, rien ne s'affiche (banc B-HB4-N0).
3. **Budget et positions divergent** (013 P3 Erschöpft alors que le budget du Los est presque à 25 %, et 010 SUMME ≠ KPI) : c'est le comportement voulu de la SPEC (factures contre quantités). **Décidé** : figé tel quel par les bancs.
4. **NT-Vorschlag** : l'approximation de l'auteur est conservée (B-NTV-7). La part réelle après NT est inférieure à Ziel.
