# `audit:mappe_pdf` — la Mappe d'audit en PDF (T35) (fiche rattrapée, C · AUDIT-CLÉS 19.12.2026)

**Clé** : `read_from["audit:mappe_pdf"]` = « an ». Absente = AUS (défaut). Lue côté écran : `src/modules/audit/mappePdf.js` (`MAPPE_PDF_SCHALTER`).

**Profil** : Wer die Audit-Mappe sieht (Geschäftsführung, QM) — nur Ansicht und Export, keine Daten.

**Ce que fait la clé** : AN : un bouton exporte en PDF la Mappe telle qu'elle est à l'écran (mêmes maillons, même version ; un maillon non mesuré reste « nicht gemessen »), par le modèle de document de la maison (`lib/export/dokument.js`, `lib/export/pdf.js`). Rien n'est lu ni écrit en plus.

**État prod (relevé COORD 19.12 05:32Z)** : an.

**Rückweg** : Retirer la clé (ou toute valeur ≠ « an ») : le bouton disparaît, l'écran est celui d'avant à l'identique. Rien en base.

**Banc** : `src/modules/audit/__tests__/t35-mappe-pdf.test.jsx`.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun calcul de paie lu ni modifié par cette clé.

_Fiche écrite après coup à partir du code lecteur et de son en-tête (sources citées ci-dessus) ; elle décrit, elle ne change rien._
