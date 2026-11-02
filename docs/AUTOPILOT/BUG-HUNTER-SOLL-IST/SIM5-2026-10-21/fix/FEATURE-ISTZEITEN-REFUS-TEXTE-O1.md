# Textes des 8 refus du Lohn (AZK / Sonderfall) — pour O1, prêts à poser

Demande de la coordination (23.10, 02 h 35) : le lot B a relu le train 3
(`sim5/integration-batch-b` 396b1a18c) — mes 8 refus neufs n'ont aucune
traduction, et App.jsx:16930 toaste le refus du Sonderfall sans `tt()`.
**O1 pose le dictionnaire et App.jsx ; moi, j'écris ici les phrases** (je ne
touche ni `src/i18n.auto.js` ni `src/App.jsx`).

Les clés sont les constantes allemandes EXACTES de
`src/modules/lohn/azk.js:40-45` et `src/modules/lohn/sonderfall.js:37-38`
(« Les refus, en toutes lettres — un refus sans motif n'est pas
exploitable »). Règles de pose pour O1 : chaque clé va à la FIN de son bloc
de langue dans `src/i18n.auto.js` (règle maison des 5 langues fr, en, tr,
pl, ro) ; pas de point final (les clés n'en ont pas) ; App.jsx:16930 passe
le message par `tt()` comme ses voisins.

Registre relu sur les voisines du MÊME panneau (déjà traduites) :
« AZK-Korrektur zurückgenommen » → Correction AZK retirée / AZK correction
withdrawn / AZK düzeltmesi geri alındı / Korekta AZK wycofana / Corecție
AZK retrasă ; « Sonderfall » → Cas particulier / Special case / Özel durum /
Przypadek szczególny / Caz special ; « Eine Ablehnung braucht einen
Grund. » → a besoin d'un motif / needs a reason / bir gerekçe gerektirir /
wymaga powodu / are nevoie de un motiv ; « Buchung nicht gefunden » →
introuvable / not found / bulunamadı / Nie znaleziono … / nu a fost găsită ;
« Mitarbeiter » (panneau) → employé / employee / çalışan / pracownik /
angajat.

## 1. `AZK_GRUND_FEHLT` — "Eine AZK-Korrektur braucht einen Grund"

- fr : `Une correction AZK a besoin d'un motif`
- en : `An AZK correction needs a reason`
- tr : `Bir AZK düzeltmesi bir gerekçe gerektirir`
- pl : `Korekta AZK wymaga powodu`
- ro : `O corecție AZK are nevoie de un motiv`

## 2. `AZK_ZIEL_FEHLT` — "Eine AZK-Korrektur braucht Mitarbeiter und Monat"

- fr : `Une correction AZK a besoin d'un employé et d'un mois`
- en : `An AZK correction needs an employee and a month`
- tr : `Bir AZK düzeltmesi çalışan ve ay gerektirir`
- pl : `Korekta AZK wymaga pracownika i miesiąca`
- ro : `O corecție AZK are nevoie de un angajat și o lună`

## 3. `AZK_STUNDEN_FEHLT` — "Eine AZK-Korrektur braucht Stunden (nicht 0)"

- fr : `Une correction AZK a besoin d'heures (pas 0)`
- en : `An AZK correction needs hours (not 0)`
- tr : `Bir AZK düzeltmesi saat gerektirir (0 olamaz)`
- pl : `Korekta AZK wymaga godzin (nie 0)`
- ro : `O corecție AZK are nevoie de ore (nu 0)`

## 4. `AZK_STUNDEN_MASSLOS` — "Mehr als 744 h in einem Monat gibt es nicht"

- fr : `Plus de 744 h dans un mois, ça n'existe pas`
- en : `More than 744 h in one month does not exist`
- tr : `Bir ayda 744 saatten fazlası olmaz`
- pl : `Więcej niż 744 h w miesiącu nie istnieje`
- ro : `Mai mult de 744 h într-o lună nu există`

## 5. `AZK_SCHON_ZURUECK` — "Diese Korrektur ist bereits zurückgenommen"

- fr : `Cette correction est déjà retirée`
- en : `This correction is already withdrawn`
- tr : `Bu düzeltme zaten geri alındı`
- pl : `Ta korekta jest już wycofana`
- ro : `Această corecție este deja retrasă`

## 6. `AZK_NICHT_GEFUNDEN` — "Korrektur nicht gefunden"

- fr : `Correction introuvable`
- en : `Correction not found`
- tr : `Düzeltme bulunamadı`
- pl : `Nie znaleziono korekty`
- ro : `Corecția nu a fost găsită`

## 7. `SONDERFALL_GRUND_FEHLT` — "Ein Sonderfall braucht einen Grund"

- fr : `Un cas particulier a besoin d'un motif`
- en : `A special case needs a reason`
- tr : `Bir özel durum bir gerekçe gerektirir`
- pl : `Przypadek szczególny wymaga powodu`
- ro : `Un caz special are nevoie de un motiv`

## 8. `SONDERFALL_TAG_FEHLT` — "Ein Sonderfall braucht Mitarbeiter und Tag"

- fr : `Un cas particulier a besoin d'un employé et d'un jour`
- en : `A special case needs an employee and a day`
- tr : `Bir özel durum çalışan ve gün gerektirir`
- pl : `Przypadek szczególny wymaga pracownika i dnia`
- ro : `Un caz special are nevoie de un angajat și o zi`
