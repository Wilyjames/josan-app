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
- Les entrées dépliées montrent encore l'id brut (S31…) : hors de cette demande.

## ② bis (16:10Z, retour DOK) — le curseur dit la semaine montrée — `kw50/` (390, clair/sombre, AUS/AN)
- Sous la clé, le lundi, le Leitstand DÉMARRE sur « vorwoche » : curseur « KW 50 · 07.12.–13.12. · letzte abgeschlossene Woche »,
  phrase une fois ; « › », « Diese Woche » et « Spätere Woche › » (actif) mènent à KW 51. Le mardi et clé AUS : rien ne change.
- Fichiers : hotfixAnzeige1214.js (vorwocheZu), LeitstandPremium.jsx, q6/Zeitregler.jsx, q2/WocheNachspielen.jsx (prop `zu`, 0 ligne ajoutée).
