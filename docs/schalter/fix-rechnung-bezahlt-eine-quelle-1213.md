# fix:rechnung_bezahlt_eine_quelle_1213 — une seule source « facture payée » (Z1, lot N3, 13.12.2026)

**Constat (audit app-BUSINESS-1213, HAUT 4)** : deux vérités pour « facture payée ». Le LN-Management saisit le Zahlungseingang dans la Zuordnung (`bezahltAm`, lu par le LV-Tracker) ; la Statistik (« Erlös eingegangen ») et le signal réseau « überfällig » lisaient seulement le statut du registre Excel importé. Une facture pouvait être « bezahlt » au Tracker, « offen » en Statistik et « überfällig » au réseau.

- **AN** (avec `rechnung:bezahlt_1130`, qui porte le geste Zahlungseingang) : payée = statut du registre « bez… » **ou** `bezahltAm` de la Zuordnung confirmée.
  - Statistik : `useRentabilitaet` passe à `buildGeld` le registre où la facture payée par la Zuordnung porte « bezahlt » et l'encaissé = netto (`rechnregMitZahlung`) ;
  - réseau : `tagesbericht_netz_ereignisse_rechnung` (migration `20261213200100`) lit la Zuordnung : la facture compte « bezahlt » (datée du paiement) et ne sonne plus « überfällig » ;
  - le LV-Tracker lisait déjà la Zuordnung (inchangé) ;
  - une facture stornée ne devient jamais payée ; une Zuordnung non confirmée ne compte pas.
- **AUS** : le registre tel quel, aucune requête de plus ; le corps réseau d'hier dans ses effets.
- **Reste** : le Tracker ne lit pas le seul statut « bez. » du registre sans date (décision E2 : un LN compte au paiement daté).
- **Paie** : aucun calcul de paie touché (seul le chiffre d'encaissement de la Statistik).
- **Retour** : `read_from["fix:rechnung_bezahlt_eine_quelle_1213"]` ≠ « an » ; inverse SQL `supabase/rollback/20261213200100_netz_n3_rechnung_eine_quelle_inverse.sql`.

Fichiers : `src/modules/ln/rechnungKreis1213.js`, `src/modules/ln/useRechnregEineQuelle1213.js`, `src/modules/statistik/components/StatistikBereich.jsx` (une ligne).
Bancs : `src/__tests__/n3-circuits-1213/a-geld-kreislauf.test.js` ⑥, `src/__tests__/n3-circuits-1213/a-rechnung-netz-pglite.test.js`.
