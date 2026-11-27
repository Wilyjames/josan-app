# RENDU — Diktat über den Browser (F4b, clé `tagesbericht:diktat_online`)

Branche `m3/tb-diktat-online` (issue de `dae517dd14`). Décision de la GF du 27.11.2026 : « un micro visible partout ».

## Clé

`tagesbericht:diktat_online` — client seule, **éteinte par défaut** (à allumer par la coordination, SQL dans la fiche
`docs/schalter/tagesbericht-diktat-online.md`). Effective seulement avec `tagesbericht:modul` ET `tagesbericht:diktat`.
Éteinte : mêmes octets qu'avant (bancs `diktat-online` ③, `josan-diktat` ③, `*-aus-empreintes`).

## Fait

- `diktatOnline.js` (neuf) : `onlineMoeglich` (lecture de la classe, aucune sonde), `diktatWeg` (au clic : local préféré,
  sinon en ligne, sinon rien), `onlineDiktieren` (SANS processLocally, de-DE, interimResults, continuous false), accord
  DISTINCT `localStorage["tagesbericht:diktat_online"]`, `textEinsetzen` (au curseur).
- `DiktatKnopf.jsx` : prop `online` (+ `feldId`) ; dialogue « Einverstanden » / « Abbrechen » avec le texte validé ; micro
  rouge et pulsé pendant l'écoute ; erreurs sur une ligne claire (`data-art="fehler"`) ; `DiktatOnlineZustimmungLeiste`
  (retrait) ; `DiktatFuer` (micro des champs hors TagEditor, insertion au curseur comme une frappe).
- `TagEditor.jsx` / `ThemaKarte.jsx` : micro dans chaque champ dès que la classe existe (sous la clé), texte au curseur.
- Champs couverts (clé AN) : Erledigt / Geplant / Zielbezug de chaque Aufgabe, Tages-Geplant (Kompakt) ; Dialog
  « Korrigieren », « Rückmeldung » / « Deine Antwort » ; « Worum geht's? » (Notiz an die GF) et la Notiz de Weitergabe ;
  Übergabe-Notiz et Rückgabe-Notiz ; « Meine Punkte », « Stellungnahme » (Zielgespräch) ; Leitung : Ziele (Warum,
  Beschreibung, Meilensteine), Zielgespräche (Beschreibung, Meilensteine, Vereinbarungen), Auftrag (Beschreibung),
  Lernen (Grund).
- CSS (§24, sous `.tb-modul[data-design]`) : `tb-diktat-knopf--hoert` (rouge `--st-gefahr`, halo en box-shadow, pas de
  transform, arrêt sous prefers-reduced-motion), ligne d'erreur. Aucun hex, aucun !important, aucun z-index, aucun sticky.
- `diagnose/sammler.js` : la clé locale de l'accord ajoutée à la liste.
- Sécurité : aucune sonde ni objet de reconnaissance au montage ; objet créé au clic seulement, après accord ; aucune
  requête réseau propre à Josan ; rien côté serveur.

## Téléphone

Chrome Android et iOS Safari (≥ 14.5) ont `webkitSpeechRecognition` : le micro y apparaît, bouton-icône 44 × 44 SOUS le
champ (dans le flux, ne recouvre pas le texte, reste atteignable clavier ouvert).

**Pour la GF :** sur un navigateur sans reconnaissance vocale (p. ex. Firefox, au PC ou au téléphone), il n'y a pas de
micro dans Josan — au téléphone, la touche micro du clavier (Gboard, clavier iOS) permet quand même de dicter dans
n'importe quel champ.

## Bancs

`src/modules/tagesbericht/__tests__/diktat-online.test.jsx` (neuf) : en ligne sans accord, avec accord, local
disponible, API absente, clé éteinte, erreur réseau, insertion au curseur. Commande demandée
(`timeout 1500 npx vitest run src/modules/tagesbericht src/__tests__/design.schrift-einheitlich.test.js src/__tests__/styles`)
sur 6964dd7c0c : **136 fichiers verts, 2827 tests verts, 1 sauté, 0 échec** (dont josan-diktat, *-aus-empreintes,
design3-feuille, styles).

## Captures

`docs/tagesbericht/captures-diktat/` (démo de la maison, clés de la prod + `diktat_online`, SpeechRecognition MOCKÉ par
addInitScript — aucun son, aucun réseau ; script `cap.mjs`, vite 5327 arrêté) : `diktat-mikro-{1440,390}` (le micro,
89 × 44 au PC avec le mot, 44 × 44 au téléphone), `diktat-zustimmung-{1440,390}` (le dialogue d'accord en ligne),
`diktat-hoert-{1440,390}` (micro rouge pendant l'écoute, aperçu provisoire, « Ich höre zu … (Erkennung über den Browser) »).
Champ capturé : la Übergabe-Notiz (le premier micro de « Mein Tagesbericht » en démo) ; 4 micros sur l'écran de démo.
