# concept:v2_rechnungen_bezahlt_echt_1219 — V2 · R25, zweite Zahlungsquelle: Zahlungseingang der Rechnungen (compte 2, I158g)

**Clé** : `read_from["concept:v2_rechnungen_bezahlt_echt_1219"] = "an"` — livrée **AUS**. Agit seulement avec `concept:v2_rechnungen_echt_1219`
ET `concept:v2_echte_daten_1217` AN. Lue par le client seulement (`src/modules/v2/ansicht/rechnungen/rechnungenEcht.js`, `rechnungenBezahltEchtAn`).

**Profil** : nur Geld-Profile (Chefin, Statistiker, Projektmanager; Recht `sonder.v2_betraege_sehen`) — Mitarbeiter und alle anderen Profile sehen kein Zahlungsdatum und keinen Betrag, es wird nichts gelesen.

**Empfehlung: an** — en même temps que `concept:v2_rechnungen_echt_1219` : sans elle, R25 ne connaît que le registre Rechnungsausgang ;
avec elle, la date de Zahlungseingang que le LN-Management pose sur la facture est lue et rapprochée du registre (une facture payée
dans les deux sources compte une fois).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** « bezahltAm » est ici la date de paiement des **factures** (Rechnungen), pas la paie :
aucun fichier de paie n'est lu ni importé (banc : graphe d'import parcouru). Lecture seule : aucune date posée ni retirée.

## Ce qui est lu (SELECT seul, aucune migration)

| Source | Champs | Droits |
|---|---|---|
| `app_state`, clé `state:rechnungzuordnung` | entrées confirmées (`bestaetigt` vrai, pas `abgelehnt`) : `nr`, `bezahltAm` (AAAA-MM-JJ) | Lesematrix 20261103180000_s1_lesen_schreiben_schliessen.sql:200 (`ansicht.ln`, `ln.select`, …), armée par 20261103180290 ; REVOKE app_state seulement pour anon (20260807000000_app_state_rls.sql:64) |

- Écrite par `ln/rechnungBezahlt.js` (clé `rechnung:bezahlt_1130`) : toutes les lignes confirmées d'une même Rechnungs-Nr. portent la même date.
- La table `rechnung_zuordnungen` n'a aucune colonne de paiement ; `rechnung_register_zeilen` (REVOKE ALL, 20261104100000) n'est jamais lue.
- Affichage : « Zahlungseingang (Zuordnung): N Rechnungen bezahlt (RE-… am TT.MM.JJJJ, …) · M davon auch im Rechnungsausgang eingegangen:
  einmal gezählt ». Hinweise : dates divergentes pour une facture, payée selon la Zuordnung mais « offen » au registre, date dans le futur
  (jour de Berlin), date illisible (jamais comptée).
- Clé illisible, vide, sans Zuordnung confirmée ou JSON cassé → « Zahlungseingang (Zuordnung): nicht gelesen », jamais 0 €, jamais la Kopie.
  Un profil Geld sans `ln.select` lit une valeur vide (RLS) → « nicht gelesen ».

## Valeurs par défaut
Aucune valeur à régler : un interrupteur (cette clé, `concept:v2_rechnungen_echt_1219`, `concept:v2_echte_daten_1217`) ; le jour de
référence pour « in der Zukunft » = le jour de Berlin (même règle que `ln/rechnungBezahlt.js berlinHeute`, source du concept §18.2 R25).

## Rückweg

**Rückweg** : remettre la clé à « aus » (`read_from["concept:v2_rechnungen_bezahlt_echt_1219"] = "aus"`) : `rechnungenEchtLesen` rend le même
objet qu'avant (aucun appel à `state:rechnungzuordnung`), `RechnungenEcht` le même HTML : app identique, à l'octet (banc). Rien n'est écrit en
base, aucune migration : rien à défaire ; les dates de paiement restent où le LN-Management les a posées. Retrait complet : supprimer le bloc
I158g de `rechnungenEcht.js`, les deux lignes `r.bezahlt` de `RechnungenEcht.jsx` et le banc.

Banc : `src/__tests__/c2-r25-r44-echt-1219/echt-r25-bezahlt-1219.test.jsx` (UTC et Berlin ; AUS = octet ; contre-épreuve rouge).
