# HF-TEXTE · 2 correctifs premium (14.12.2026, demande DOK 15:45Z)

Base : `dok/pose2b-1214` @ 46145857ee. Captures `rundgang.mjs` (compte chefin, monde du banc, date réelle = lundi 14.12 → KW 51).
`aus/` = carte prod 07:40Z telle quelle ; `an/` = la même + `zwilling:cockpit_fuenf_offen_1214=an` + `hotfix:anzeige_1214=an`.
390 et 1440, clair (`-hell`) et sombre (`-dunkel`), `nah-*` = gros plan du chemin.

## ① zwilling:cockpit_fuenf_offen_1214 — « Verbindungen (Stufe) » dans « Einstellungen des Netzes »
- « du » : « Hier entscheidest du … » / « … wartet auf dein „Annehmen“ ».
- Une ligne par Verbindung : intitulé + badges lisibles (« 90 offen ») ; « erlaubt » / « aus » seulement s'ils ne sont pas à 0 ;
  même bouton, même aria-expanded, même geste qu'avant. Fichiers : `cockpitFuenf/VerbindungZeile.jsx` (texte, badges, VB_CSS),
  `NetzVerbindungen.jsx` (prop `premium`, aucune ligne ajoutée), `CockpitFuenf.jsx` (passe `premium`, pose VB_CSS).
- Sans `premium` (tout autre appelant de NetzVerbindungen) : l'ancien texte et l'ancienne pastille, à l'octet.

## ② hotfix:anzeige_1214 — Leitstand « nur abgeschlossene Tage (bis gestern) », le lundi
- Le lundi, la semaine n'a aucun jour fini : on montre la dernière semaine close, avec la phrase
  « Letzte abgeschlossene Woche (KW 50) — diese Woche hat noch keinen fertigen Tag. » (une seule fois).
- Une tuile sans mesure n'est plus un gros chiffre vert : « — », ton neutre, pied « nicht gemessen » (dit une fois).
- Fichiers : `src/lib/hotfixAnzeige1214.js` (lignes en fin de fichier), `LeitstandPremium.jsx` (aucune ligne ajoutée).
  `zeitraumFenster` (ausnahmen.js) n'est pas touché : un banc l'épingle.

## Mesures rundgang (les 16 écrans)
Débordement 0, texte technique 0, select 0, input date 0. Connu et identique AUS/AN : la bannière fixe « Quelle fehlt ·
Mitteilungen … » (les 400 /notifications du banc) et la chaîne `zentrale-glied` défilante à 390.

## Reste ouvert
- Le Zeitregler dit encore « KW 51 · diese Woche » au-dessus de chiffres de KW 50 (la phrase le dit ; le régleur n'est pas changé).
- Les entrées dépliées montrent encore l'id brut (S31…) : hors de cette demande.
