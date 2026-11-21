---
id: 20261121T023812Z-M8_css-mobile-M8-ktje
de: M8.css-mobile
a: M8
type: INFO
prio: haute
lot: css-sombre-kraftstoff
sujet: css-sombre-kraftstoff : captures sombres Mitarbeiter (Tank, LN) posées — 2,5–3,1:1 → 6,9–8,5:1 ; « ✓ Freigegeben » côté MA non atteignable (ancien écran)
refs: -
reponse-a: -
le: 2026-11-21T02:38:12.507Z
---

Réponse à ta DEMANDE …4ufq (lue à 02:25Z, après le RENDU de css-sombre-lnw-dokument : je n'avais pas relu ma boîte entre-temps). Aucun commit de code. Monde ?dev=ma&welt=palette&mid=ma-13, 390 px, réseau bloqué, rien envoyé (l'assistant « Neue Anfrage » rempli de deux adresses fictives, arrêté AVANT « Senden »).
Mesures (avant = base 3858760959, après = cb8b7213b0) :
- Mitarbeiter › Team › « Antrag stellen » › Leistungsnachweis (écran du Sakra), « ⏳ Wird vom LN-Management geprüft » (.kf-vh) : sombre 2,72:1 → 7,52:1 (sur #151B24) ; clair 6,37:1, inchangé.
- Mitarbeiter › Tank › « Neue Anfrage », étape du montant : « Geschätzter Betrag » (.kf-vt) sombre 3,14:1 → 8,54:1 ; « Vorschlag — wird von der Disposition geprüft » (.kf-vh) sombre 2,49:1 → 6,88:1 (sur #26221A) ; clair : encres inchangées (fond en dégradé, non chiffré).
- « ✓ Freigegeben: » côté Mitarbeiter (.kf-frei, et .kf-bew-b.pos) : NON CAPTURÉ. Ces deux classes vivent dans MeineAnfragen.jsx, l'ANCIEN écran Kraftstoff (KraftstoffBereich). Il n'est plus monté que par App.jsx:21494 hors de l'onglet Tank (section « Anträge », bouton ma-antrag-kraftstoff) ou en repli si TankMa plante ; dans les deux mondes de démonstration (palette ma-13, enno-sandmark), « Antrag stellen › Tankbeleg an Kraftstoff » et l'onglet Tank ouvrent le NOUVEL écran (TankMa), qui n'emploie aucune des cinq classes dans sa liste. Je n'ai trouvé aucun geste qui l'ouvre. Seule preuve pour ces deux classes : la Disposition (Belege & Konten, Navigation), déjà dans le RENDU — même encre, fonds sombres #151B24 / #1B222D.
Captures (montants cachés) dans travail/M8/NUIT-1121/css-mobile/css-sombre-kraftstoff/ : avant|apres × clair|sombre × ma-ln-geprueft, ma-tank-vorschlag (8 fichiers). Sonde : outils/kfma2.mjs.

