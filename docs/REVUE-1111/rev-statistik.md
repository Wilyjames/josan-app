# Revue 43 — statistik (11.11.2026) : fautes HORS périmètre, à router

## P018-D1 — « Monat & Statistik » tait les Schichten pas encore konstatiert

- Où : `src/legacy/App.jsx:12616` (MonatView) — hors du périmètre statistik
  (`src/modules/statistik`), App.jsx est à invariant de lignes.
- Obtenu : novembre 2026, 4 Einsätze / 1 Mitarbeiter ; la Wochenbilanz d'une
  semaine du même mois montre 7 Schichten / 5 Mitarbeiter. MonatView ne compte
  que `e.wirk.zaehlt` (l. 12532) ; une Schicht planifiée non konstatiert
  (depuis `KONSTAT_PFLICHT_AB`, 01.10.2026) disparaît sans un mot.
- Attendu (recommandation la plus prudente, délégation de le propriétaire du 10.11) :
  aucun calcul ne change ; si N > 0, la tuile dit « + N noch nicht konstatiert ».
- Correction proposée — REMPLACER la ligne 12616 (une pour une, 22520 lignes
  gardées) :

      <Kpi l={(n=>n>0?`${tt("Einsätze")} (+${n} ${tt("noch nicht konstatiert")})`:"Einsätze")((mode==="quartal"?monatsQuelle:monatsQuelle.filter(e=>monthKey(e.date)===mk)).filter(e=>!e.wirk.zaehlt).length)} v={agg.count} c={C.prim}/>

  (`monatsQuelle` = les Schichten PLANIFIÉES, l. 12535 ; en mode Quartal la
  même portée que `list`, l. 12561.) Mot « davon » écarté : ces Schichten ne
  sont PAS dans le compte affiché. Banc à écrire par la fenêtre qui tient
  App.jsx : un monde de 2 Schichten konstatiert + 1 planifiée non konstatiert
  → tuile « Einsätze (+1 noch nicht konstatiert) », valeur 2.

## C1 — un chantier à Erlös NÉGATIF (Gutschrift seule) et des coûts

- Où : `src/modules/statistik/logic.js:1561-1563` (`defizit` exige
  `erloesCt > 0`, `erloesFehlt` exige `erloesCt === 0`).
- Obtenu : Erlös −200 €, Kosten 500 € → ni « defizit » ni « Erlös fehlt » ;
  au GF-Cockpit (`baustellenVerdikt`) compté « ohne Bewegung ».
- Attendu : c'est une perte. Décision métier (le même verdict pilote l'écran
  Rentabilität et le Cockpit) — non changé ici.

## Décisions tranchées (délégation de le propriétaire du 10.11, recommandation la plus prudente)

1. **P018-D1** : pas de décision à prendre ici. La correction vit dans `App.jsx`, hors du
   périmètre statistik : la ligne de remplacement ci-dessus est à appliquer par la fenêtre
   qui tient App.jsx. Elle ne change aucun calcul.
2. **Erlös négatif** : TRANCHÉ — aucun changement. Le verdict d'aujourd'hui (« ohne
   Bewegung ») est gardé, le même au Rentabilität et au GF-Cockpit. Banc
   `rev-1111-02-erloes-negativ-verdikt`. Alternative écartée : le compter « im Minus », qui
   change la tuile et la liste de chaque profil.
3. **Interrupteur de la cloche d'un Befund (audit 31)** : POUR LE PROPRIÉTAIRE, non tranché. C'est un
   interrupteur, et le faire passer au motif `app_config` le règlerait en prod. Il reste
   ÉTEINT, dans le `localStorage`.
4. **Position du sammler sans date (H1)** : POUR LE PROPRIÉTAIRE, non tranché. `sammler.js` est tenu
   par un autre lot, et la correction change des montants de la Statistik. Rien n'est modifié.

## Relecture demandée (00:10Z) — Wirtschaftsbuch VT2609 : 130 830,00 → 175 885,22 €

**Verdict : OUI.** Les 45 055,22 € sont exactement les seaux « ohne Baustelle » de l'écran
Kosten & Erlöse. La part des coûts récurrents est de 0,00 € dans ce monde.

| Poste (libellé, `statistik/logic.js:1784-1786`) | Montant |
|---|---|
| Mindestlohn-Aufstockung (ohne Baustelle) | 6 794,42 € |
| Bezahlte Abwesenheiten (ohne Baustelle) | 29 184,00 € |
| Büro-Lohn (ohne Baustelle) | 7 473,60 € |
| AZK-Abbau bezahlt (abgeschlossene Monate, Grundlohn, ohne Baustelle) | 1 603,20 € |
| **Somme** | **45 055,22 €** |

Kosten du livre : 130 830,00 + 45 055,22 = 175 885,22 €. Gewinn : 189 300,00 − 175 885,22 = 13 414,78 €.
Les deux seaux absents du tableau (Gemeinkosten / Leerstand ; Nicht zugeordnet) valent 0 € dans ce monde.

- **Même fonction, mêmes sources que l'écran.** Le livre appelle `mitLohnAgregat`, puis
  `mitFirmenSeaue` (`dokumentation/repository.js:796-797`), avec `firmenQuellenLesen` et
  `lohnkostenRepository.liste()`. L'écran appelle le même `mitFirmenSeaue`
  (`statistik/components/StatistikBereich.jsx:2151`) avec la même requête `useFirmenQuellen`.
  Les seaux sont calculés dans `statistik/firmenkosten.js:222` (`mitFirmenSeaue`), et le livre
  les liste par `seauExportZeilen` (`statistik/logic.js:1791`).
- **Récurrents : 0,00 €.** W6 déplie les coûts récurrents (`expandRecurring`). Dans VT2609,
  toutes les Eigene Kosten sont « einmalig », et la somme des sept chantiers vaut 130 830,00 €
  avant ET après W6+W7, au centime (18 332,41 + 26 956,27 + 18 339,90 + 21 832,84
  + 12 385,13 + 12 539,73 + 20 443,72).
- **Le banc qui le prouve :** `src/modules/dokumentation/__tests__/buecher.test.js` (rev 4,
  commit 9161536ed4). Il exige l'oracle chantier par chantier, les quatre postes nommés, et
  Kosten = chantiers + ohne Baustelle au centime.

## Tout est tranché (ordre de le propriétaire, 00:25Z)

- **n° 1 — Wirtschaftsbuch = Kosten de l'écran : GARDÉ.** W6+W7 reste tel quel ; le banc de
  l'oracle (rev 4) le tient.
- **n° 28 / H6 — la cloche d'un Befund : l'interrupteur reste AUS.** `v2:befund_glocke_ohne_betrag`
  est éteint : la cloche reste celle d'aujourd'hui, montant compris. Le lien « defizit » n'est pas
  changé. Banc : `ms31-glocke-befund-schalter-aus`. Aucun code changé.
- **Sammler H1 — position sans date : la règle ne bouge pas.** Elle compte dans chaque période ;
  aucun montant n'est changé. La date doit venir du collecteur (`sammler.js`, lot J). Banc neuf :
  `rev-1111-03-position-ohne-datum-regel`.
- **Wagon 4.3 :** abandonné, sur ordre. La branche `a/wagon-4-3-1111` @ bccf206b43 est laissée
  en place, non supprimée ; plus rien n'y est ajouté.
