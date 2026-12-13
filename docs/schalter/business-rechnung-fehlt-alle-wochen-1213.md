# business:rechnung_fehlt_alle_wochen_1213 — « Rechnung fehlt » sur toutes les semaines (Z1, lot N3, 13.12.2026)

**Constat (audit app-BUSINESS-1213, HAUT 6 et MOYEN storno)** : « Rechnung fehlt » ne regardait que la semaine ouverte à l'écran ; un Kasten d'une semaine passée sans facture n'était plus jamais signalé ; la règle ne comptait pas au menu (`pastille: false`). Une facture stornée après la pose du RE-Haken laissait le « X » et la Nr. : le fait se taisait.

- **AN** :
  - la règle `rechnung_fehlt` est allumée (même sans `entscheidungen:rechnung_fehlt`) et **compte au menu** ;
  - sa source = la liste d'hier (semaine ouverte) ∪ chaque Kasten dont un LN est accepté (règle de l'écran LN : `lnBaustellenboxen` avec les documents, plus le LNW accepté au Postfach) et sans RE (ni Rechnungs-Nr., ni RE-Haken sur tous les jours qui comptent), dans la fenêtre réglable `read_from["business:rechnung_fehlt_fenster_tage"]` (7 à 730, défaut **90** jours) ;
  - storno : un Kasten dont la Rechnungs-Nr. est stornée au registre (et n'existe pas vivante) redevient « ohne RE » (motif `storniert`).
  - Lectures (state:ln, documents, registre) montées seulement pour un profil qui a les écrans LN et Plan ; mêmes clés de cache que le module LN.
- **AUS** : la règle d'hier (semaine ouverte, jamais au menu), sous sa propre clé.
- **Retour** : `read_from["business:rechnung_fehlt_alle_wochen_1213"]` ≠ « an ».

Fichiers : `src/modules/ln/rechnungKreis1213.js`, `src/hooks/useC2Quellen.js`, `src/lib/entscheidungen.js` (`auchSchalter`, `pastilleSchalter`).
Banc : `src/__tests__/n3-circuits-1213/a-geld-kreislauf.test.js` ③ ④.
