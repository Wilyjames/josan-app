# RAPPORT m3/t35-1112 — T35 QM : PDF de l'Audit-Mappe ; Datencenter : rapport partagé

Fenêtre : M3.t39-35 · base prod @bcf6e6d236.

## 1. Audit-Mappe en PDF — fait
- `src/modules/audit/mappePdf.js` (pur) : `mappePdfDokument` range la Mappe telle que l'écran la montre (version, période,
  Stichtag, Stichprobe, somme du paquet, une table par chantier avec ses 13 maillons, table des lacunes) dans le modèle
  `lib/export/dokument.js`. Dessin par la chaîne PDF de la maison `lib/export/pdf.js` (jsPDF déjà en dépendance, chargé à la demande).
  Aucune dépendance neuve. « nicht gemessen » reste « nicht gemessen ».
- `AuditMappe.jsx` : bouton « Als PDF » dans le pas 4 (Nachweis-Paket), lecture seule, `title` quand il attend.
- Interrupteur proposé : `read_from["audit:mappe_pdf"] = "an"` ; AUS = pas de bouton, écran d'aujourd'hui.

## 2. Datencenter : rapport partagé entre collègues — DÉJÀ FAIT (preuve)
- `DatencenterAuffaelligkeiten.jsx:46` lit `zurueckRepository.reportLesen` : mode « geteilt » (table
  `datencenter_zurueckstellungen`, migration 20261106150000, RLS par droit « Dateien », sans DELETE, Verlauf à chaque geste),
  repli « lokal » dit à l'écran si la table manque.
- La table est dans la matrice RLS de prod : docs/PREUVES-1111/MATRICE-RLS-1111.md:97.
- Rien changé : aucun accès de plus qu'aujourd'hui.

## Bancs
- `src/modules/audit/__tests__/t35-mappe-pdf.test.jsx` : rouge sur la base (mappePdf.js absent) → 4/4 vert
  (modèle, « PDF généré » : octets `%PDF-` … `%%EOF`, refus sans Mappe, interrupteur AUS/an).
- Lecteurs : gate-sweep*, wortlaut-*, v10.loi, hotfix-*, design.klassen-existieren, src/modules/diagnose, src/modules/audit,
  bancs qui lisent AuditMappe ou lib/export/pdf : 152 fichiers, 1316 tests ; 1 rouge trouvé (m8 : bouton gris sans title) → corrigé,
  module audit + v10.loi rejoués : 36 fichiers / 173 tests verts.
- eslint 0 ; npm run build OK puis dist supprimé. Aucune classe CSS neuve.

## Gros fichiers
App.jsx 22520 · styles.js 21440 · roles.js 1901 (non touchés).

## POINT D'ARRÊT
Rendu. Mes deux lignes (T39, T35) sont rendues.
