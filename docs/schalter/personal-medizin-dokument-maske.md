# Interrupteur `personal:medizin_dokument_maske` (train 41, VW-04, 14.11.2026 ; couvre B14 du 42, décision M4 17:32Z)

Repris de feat/qcm-pa1 @9642d99804 (QCM du propriétaire 30.10, K09.15b : « Documents médicaux : nom et note visibles » → a) masquer NOM ET NOTE pour les profils sans droit santé). C'est un ⚠ retrait de vue, donc AUS par défaut.

- Où : `app_config.read_from["personal:medizin_dokument_maske"]`. `"an"` = allumé ; absent, autre valeur ou carte illisible : AUS.
- Code client :
  - `src/modules/verwaltung/medizinSicht.js` (`dokumenteMaskiert`, `MEDIZIN_NOTIZ_MASKE_HINWEIS`, `medizinDokumentMaskeAn`) ;
  - `src/modules/verwaltung/components/VerwaltungBereich.jsx` (3 lignes remplacées : l’import de MEDIZIN_NOTIZ_MASKE_HINWEIS, « verdeckt » à la place du nom du prüfer, 🔒 et la phrase à la place de la note).
- Droit : `personal.gesundheit_lesen`, existant ; aucun droit n'est créé ni retiré côté client. La part serveur (A.mig) suit avec son propre texte.

## AUS (défaut) : comme aujourd'hui
Seuls les NOMS des types médicaux sont masqués (r33, « Pflichtuntersuchung »). La note de la prüfung, le nom du prüfer, la note et le nom de fichier du document restent lisibles, comme avant.

## AN
Pour un profil SANS `personal.gesundheit_lesen` (QM, par exemple), sur un document de catégorie médicale ou inconnue :
- sont retirés : `notiz`, `fname`, `pruefung.notiz`, `pruefung.wer` ;
- restent : l'échéance (`ausgestelltAm`, `ablaufAm`), `pruefung.status` et `pruefung.am`.
L'écran dit « verdeckt » et « 🔒 Vermerk nicht angezeigt… ». Qui porte le droit voit tout, sans changement.

## Bancs
`src/modules/verwaltung/__tests__/vw04-medizin-dokument-maske.test.js` : AN = les clauses ①–⑨ de K09.15b, telles quelles ; AUS = la vue d'hier, à la référence près.

## Retour arrière
Retirer la valeur. Rien n'est écrit : c'est un masque de lecture. Allumage par M4 seul, staging d'abord.
