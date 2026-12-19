# `kraftstoff:beleg_teilannahme_1128` — M3 : le non-couvert d'un Tankbeleg (ersetzen, accepter une partie) (fiche rattrapée, C · AUDIT-CLÉS 19.12.2026)

**Clé** : `read_from["kraftstoff:beleg_teilannahme_1128"]` = « an ». Absente ou autre valeur = AUS (l'app d'hier à l'octet). Client : `src/modules/kraftstoff/belegTeilannahme.js` (`BELEG_TEILANNAHME_SCHALTER`), `belegStellvertretend.js` ; protocole serveur `20261128400200`.

**Profil** : Disposition/Büro (Kraftstoff-Prüfung, stellvertretender Beleg); Mitarbeiter (sieht den offenen Rest).

**Ce que fait la clé** : AN : ① le non-couvert d'une Anfrage = montant libéré − Belege des autres transactions ; ② « ersetzen » : le nouveau Beleg remplace l'ancien, l'écart se calcule sur le non-couvert, seul le delta part en UNE écriture « korrektur » ; ③ le Mitarbeiter voit le reste non couvert ; ④ « accepter une partie » : le manager coche les pièces acceptées et le montant, les autres sont refusées avec un motif ; ⑤ l'OCR de l'ancienne pièce passe dans l'historique (`ersetzteDateien`). La garde de clôture de mois est vérifiée AVANT toute écriture.

**État prod (relevé COORD 19.12 05:32Z)** : an.

**Rückweg** : Retirer la clé : ersetzen et la Prüfung reviennent au comportement d'hier. Les écritures « korrektur » déjà passées restent au compte (elles sont visibles et réversibles par une écriture inverse, à la main).

**Banc** : `src/__tests__/lauf4/wache-sonden-t26-pglite.test.js`, `src/__tests__/audit-schirm-rendu.test.js`.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Le compte Kraftstoff du Mitarbeiter peut bouger (écriture « korrektur ») ; la garde de paie et de mois clos est seulement LUE avant ; aucun calcul de paie modifié.

_Fiche écrite après coup à partir du code lecteur et de son en-tête (sources citées ci-dessus) ; elle décrit, elle ne change rien._
