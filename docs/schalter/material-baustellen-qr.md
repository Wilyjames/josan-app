# `material:baustellen_qr` — K1-MATERIAL-FIX-2 : le QR d'Ausgabe par Baustelle, éteint mais gardé (fiche rattrapée, C · AUDIT-CLÉS 19.12.2026)

**Clé** : `read_from["material:baustellen_qr"]` = « an ». Absente = AUS (QR par Baustelle masqué ; rien n'est effacé). Client : `src/modules/material/baustellenQrLogik.js` (`BS_QR_SCHALTER`), `src/modules/material/baustellenQr.js` (`baustellenQrAn`).

**Profil** : Material/Lager und Einsatzleitung (Ausgabe an der Baustelle).

**Ce que fait la clé** : AN : réaffiche le QR d'Ausgabe par Baustelle. AUS : message « Der Ausgabe-QR je Baustelle ist ausgeschaltet — bitte den QR-Code am Material scannen. » Données (state:material.baustellenQr), portes et banc restent. Décision du propriétaire (31.10) : le QR est par matériel, pas par Baustelle — il tranchera définitivement.

**État prod (relevé COORD 19.12 05:32Z)** : an (à confirmer par la propriétaire : elle avait dit « pas un QR code par Baustelle »).

**Rückweg** : Retirer la clé : le QR par Baustelle est masqué, rien n'est effacé ; le QR par matériel reste.

**Banc** : `src/modules/material/__tests__/k1-material-qr-je-artikel.test.js`.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun calcul de paie lu ni modifié par cette clé.

_Fiche écrite après coup à partir du code lecteur et de son en-tête (sources citées ci-dessus) ; elle décrit, elle ne change rien._
