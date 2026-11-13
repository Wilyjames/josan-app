# Interrupteur `read_from["anforderungen.antwort_vor_ort"]` — FAUTE-A2-partiels-09, partie Aushang (M2.a2-durch, 13.11.2026, OUI M1)

Code : `src/modules/anforderungen/fuerDichAnsicht.js` (`fuerDichKarte` : champ `vorOrt` ; `ANTWORT_VOR_ORT_SCHALTER`, `antwortVorOrtAn` en fin de fichier) ; `MaFuerDich.jsx` (bouton `fuer-dich-vor-ort`) ; `src/modules/chat/maKanaele/todoKarten.js` (carte du chat).
Banc : `src/__tests__/m2-a2-durch-1113/antwort-vor-ort-schalter.test.js` (AUS, EIN, autres types, écran).
Aucune migration : `team_anforderung_antworten` ferme déjà toute Anforderung qui reçoit une réponse.

## Ce que c'est
Une Anforderung « aushang_lesebestaetigung » ne se fermait que par `team_anforderung_antworten`. « Für dich » et la carte du chat ne faisaient que MENER à l'Aushang (la carte appelait même son lien « Gelesen & verstanden ») : l'Anforderung restait offen, passait überfällig, et la relance automatique partait.

## AUS (défaut)
Les deux écrans d'avant, mot pour mot.

## EIN
- « Für dich » : un bouton « Gelesen & verstanden » répond sur place (`ja: true`).
- Carte du chat : « Gelesen & verstanden » répond sur place ; à côté, « Aushang öffnen » mène au chat comme avant.
- « wochenplan_senden » (faute à part, OUI M1 …4q8n) : un bouton « Gesehen » répond sur place (`ja: true`), dans les deux écrans ; le lien vers le Plan reste. Avant, rien ne fermait jamais cette Anforderung.
- Les autres types ne changent pas.

## Qui perd quoi
Personne. Le Mitarbeiter gagne une réponse sur place ; le lien reste.

## Basculer
`… value || '{"anforderungen.antwort_vor_ort":"an"}'::jsonb …` ; retour : `value - 'anforderungen.antwort_vor_ort'`.
Textes neufs (allemand, à traduire) : « Aushang öffnen », « Bestätigt » (« Gesehen » existe déjà).
