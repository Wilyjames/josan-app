# Interrupteur `personal:medizin_dokument_maske` (train 41, VW-04, 14.11.2026 ; couvre B14 du 42, décision M4 17:32Z)

Repris de feat/qcm-pa1 @9642d99804 (QCM du propriétaire 30.10, K09.15b : « Documents médicaux : nom et note visibles » → a) masquer NOM ET NOTE pour les profils sans droit santé). C'est un ⚠ retrait de vue, donc AUS par défaut.

- Où : `app_config.read_from["personal:medizin_dokument_maske"]`. `"an"` = allumé ; absent, autre valeur ou carte illisible : AUS.
- Code client :
  - `src/modules/verwaltung/medizinSicht.js` (`dokumenteMaskiert`, `MEDIZIN_NOTIZ_MASKE_HINWEIS`, `medizinDokumentMaskeAn`) ;
  - `src/modules/verwaltung/components/VerwaltungBereich.jsx` (3 lignes remplacées : l’import de MEDIZIN_NOTIZ_MASKE_HINWEIS, « verdeckt » à la place du nom du prüfer, 🔒 et la phrase à la place de la note).
- Droit : `personal.gesundheit_lesen`, existant en prod. Aucun SQL : la part serveur de B14 est couverte par 20261106120500 (décision M4 17:42Z).
- Catalogue client (`src/lib/rechteKatalog.js`, SERVER_LESERECHTE) : le droit y entre SEULEMENT sous cette même clé, avec le texte de 20261028030000 l.1268 et le standard du serveur (administrator, GF, verwaltung, teamleiter, einsatzleiter). AUS : le catalogue et l'écran des droits sont ceux d'hier.
- Repli : `liestGesundheit` reste STRICT (master, chefin, verwaltung) tant que la table n'est pas lue, AUS comme AN. Une fois la table lue, c'est elle qui juge.

## AUS (défaut) : comme aujourd'hui
Seuls les NOMS des types médicaux sont masqués (r33, « Pflichtuntersuchung »). La note de la prüfung, le nom du prüfer, la note et le nom de fichier du document restent lisibles, comme avant.

## AN
Pour un profil SANS `personal.gesundheit_lesen` (QM, par exemple), sur un document de catégorie médicale ou inconnue :
- sont retirés : `notiz`, `fname`, `pruefung.notiz`, `pruefung.wer` ;
- restent : l'échéance (`ausgestelltAm`, `ablaufAm`), `pruefung.status` et `pruefung.am`.
L'écran dit « verdeckt » et « 🔒 Vermerk nicht angezeigt… ». Qui porte le droit voit tout, sans changement.

## Bancs
`src/modules/verwaltung/__tests__/vw04-medizin-dokument-maske.test.js` : AN = les clauses ①–⑨ de K09.15b, telles quelles ; AUS = la vue d'hier, à la référence près ; et 3 cas pour le catalogue et le repli strict (15 cas en tout).

## Retour arrière
Retirer la valeur. Rien n'est écrit : c'est un masque de lecture. Allumage par M4 seul, staging d'abord.
