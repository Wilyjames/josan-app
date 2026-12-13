# business:rechnung_ueberfaellig_1213 — relance des factures échues (Z1, lot N3, 13.12.2026)

**Constat (audit app-BUSINESS-1213, HAUT 5)** : une facture échue n'était suivie que de 1 à 60 jours après l'échéance, puis sortait du signal sans un mot ; la relance n'était qu'une proposition du réseau, aucune règle ni cloche vers un profil.

- **AN** :
  - réseau (`20261213200100`) : la borne « échéance ≥ heute − 60 » tombe ; le fait `rechnung:ausgang_ueberfaellig` reste tant que la facture n'est ni payée ni stornée ;
  - file : règle `rechnung_ueberfaellig` (« Rechnung überfällig — Zahlung nachfassen »), propriétaire **chefin**, écran `finanzen`, **comptée au menu** ; un fait par facture avec le compte en jours (« 12 Tage überfällig »), la plus ancienne d'abord. Payée (registre ou Zahlungseingang, une seule source) ou stornée : le fait se ferme.
  - Source lue seulement pour un profil qui a l'écran Finanzen (registre + Zuordnung, lecture seule).
- **AUS** : rien ; la borne de 60 jours d'hier.
- **À trancher par la propriétaire** : propriétaire chefin ou Statistiker (une ligne : `besitzer` de la règle dans `src/lib/entscheidungen.js`, `N3_REGELN`).
- **Retour** : `read_from["business:rechnung_ueberfaellig_1213"]` ≠ « an ».

Fichiers : `src/modules/ln/rechnungKreis1213.js#rechnungUeberfaelligListe`, `src/lib/entscheidungen.js` (`N3_REGELN`), `src/hooks/useC2Quellen.js`.
Bancs : `src/__tests__/n3-circuits-1213/a-geld-kreislauf.test.js` ⑤, `src/__tests__/n3-circuits-1213/a-rechnung-netz-pglite.test.js` ③.
