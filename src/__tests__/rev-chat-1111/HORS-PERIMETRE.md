# Revue chat (rev-chat-1111, 11.11.2026) — fautes HORS périmètre, à faire corriger par la fenêtre propriétaire

## H4 (signalé par l'audit ma-design, chef de groupe 3) · `src/lib/komm12-ma-premium.css:196`
- Obtenu : écran Team du Mitarbeiter à 360 px, champ « Suchen » (`src/modules/maTeamB1/TeamChats.jsx:166`,
  classe `mx-team-suche`) = 278 × 40 px : la règle `… :is(.mx-team,.mx-team-dk) .mx-team-suche{height:40px;min-height:40px;…}`
  écrase `src/styles/ma-app.js:1346` (`height:var(--mx-ziel)`).
- Attendu : cible tactile ≥ 44 px.
- Correction exacte (ligne 196, remplacement un pour un) : `height:40px;min-height:40px` → `height:44px;min-height:44px`.
- Pas dans le module chat : le champ de chat (`chat/components/MaTeamHeld.jsx:39`, `.mth-suche`) a déjà `min-height:44px`.

## F20-H1, seconde moitié · `src/modules/dispoteam/komm/KommTeam.jsx:577` (dispoteam)
- Depuis rev-chat 4, `teamServer.alleLesen` LÈVE sur panne et rend `null` seulement quand le serveur dit « pas membre ».
- Correction exacte : `() => setAlleAntwort(null)` (le gestionnaire de rejet) → `() => setAlleAntwort((alt) => alt)`.
  Le `.then((r) => setAlleAntwort(r || null), …)` reste tel quel (null = plus membre). Pas besoin d'`alleLeseFehler()`.

## F20-H3, suite · `src/modules/dispoteam/komm/KommTeam.jsx:1184` (dispoteam)
- Depuis rev-chat 6, `gruppenServer.senden(g, id, text, bestaetigung, zitat, dringend)` porte « Dringend » jusqu'à
  `team_gruppe_dringend_senden` (Verwalter seul ; avec citation ou Bestätigung → rejet 22023).
- Correction : remettre `dringendOk` pour `gId` quand l'utilisateur est Verwalter du groupe, et passer `true` en 6ᵉ argument.

## F20-H2, suite · `src/modules/dispoteam/audio/aufnahme.js:32, :146` (dispoteam)
- Le garde ⑥ de `chat/__tests__/ma-chat-sprache-ui.test.jsx` laisse passer EXACTEMENT la correction de l'audit dispoteam :
  ajouter `"stopp-fehler": "Aufnahme konnte nicht beendet werden. Bitte erneut aufnehmen."` et
  `try { rec.stop(); } catch { scheitern("stopp-fehler"); }`. Tout autre changement du dossier audio rougit encore.

## P005-01, part antraege · `src/modules/antraege/logic.js:957-966` (antragSpanne) et `src/legacy/App.jsx:22023, :22033`
- Le chat ne dépend plus d'antragSpanne pour « Gesendet » (rev-chat 2 compte lui-même lu–ve moins les fériés) :
  la correction d'antragSpanne (3ᵉ paramètre feiertage) ne fera PAS de double retrait côté chat.
- Restent chez antraege : le compteur du formulaire Urlaub/Krank (App.jsx 22023/22033) dit encore 11 au lieu de 9.

## À regarder (pas une faute prouvée) · `src/modules/chat/maKanaele/todoKarten.js:78` — `konv: s(d.konv)`
- Le serveur range la source d'une Anforderung sous `details.bezug.konv` (20261108270500), jamais `details.konv` :
  toute carte tombe donc dans le fil de son Abteilung, aucune dans le fil nommé. Les formes de `bezug.konv`
  (`alle`, `brett`, `gruppe:<uuid>`…) ne sont pas les konvId des fils MA ; brancher l'un sur l'autre ferait
  disparaître des cartes du fil d'Abteilung. Décision de produit avant tout changement.
