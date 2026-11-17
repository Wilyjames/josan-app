# Interrupteur `chat:abteilung_gesten_eigene` — les gestes d'un fil d'Abteilung restent à l'Abteilung (e19b, client)

17.11.2026, DIAG, décision de M6 : « e19 reste éteint ; lot neuf e19b : garde d'ÉCRITURE seulement. Côté client
d'abord : archiver / rouvrir / alsGelesen suivent darfAbteilungChat (bouton masqué/désactivé, pas d'erreur) —
ce morceau peut entrer seul, clé AUS. » Client seulement, aucune migration. La LECTURE ne change pas.

## Le trou
L'envoi dans un fil `a_<abteilung>_…` suit déjà `darfAbteilungChat` (repository `dispoSenden`). Trois écritures ne
regardaient que `nurLesen` : **archiver**, **rouvrir à la main**, la **quittance « lu »** (`gelesenVon`). Un profil
qui ouvre le fil d'une autre Abteilung (par exemple sous `komm:alle_sehen`) pouvait donc le classer, le rouvrir,
ou le marquer lu à la place de l'Abteilung.

## Ce que fait l'interrupteur
- AUS (défaut) : rien ne change.
- EIN (`"an"` dans `app_config.read_from`) : dans le fil d'une Abteilung qui n'est pas des siennes
  (`chatAbteilungenFuer` ; master et chefin ont les 10) :
  - Posteingang : « Archivieren » / « Wieder öffnen » désactivés, raison en title
    (« Nur Ansicht — das kann nur <Abteilung> ») ;
  - le fil ouvert depuis le Posteingang s'ouvre en lecture (`nurLesen`) : pas de quittance « lu », pas d'envoi ;
  - le dépôt n'écrit rien (`archivieren` / `reaktivieren` rendent `{ nurAnsicht: true }`, pas d'erreur) ;
    Team et la Zentrale disent « Nur Ansicht — archivieren kann nur die Abteilung » ;
  - la réouverture AUTOMATIQUE (un homme réécrit) passe toujours ; une session MA ou un appel sans profil
    n'est jamais retenu.

## Code
- `src/modules/chat/abteilungGesten.js` (règle pure) ;
- ajouts en fin de ligne dans `chat/repository.js`, `DispoPosteingang.jsx`,
  `MitteilungenZentrale.jsx`, `KommTeam.jsx`. Aucune ligne ajoutée (des bancs citent ces fichiers par ligne).
  `DispoChatFaeden.jsx` n'est PAS touché (gelé par ma-chat-sprache-ui ⑥).
- Banc : `src/__tests__/e19b-client-1117/abteilung-gesten.test.jsx` (règle 15 profils × 10 Abteilungen, dépôt,
  rendu du Posteingang AUS / EIN).

## Allumer / éteindre
`"chat:abteilung_gesten_eigene": "an"` dans `app_config.read_from` ; retrait de la valeur pour revenir. Effet à
la prochaine relecture de la carte (au plus 5 min). À allumer AVANT `komm:alle_sehen` ou avec elle.

## La suite (serveur, e19b)
La garde serveur d'écriture viendra par une migration séparée (staging d'abord, interrupteur AUS) ; elle ne
touche pas `c15_e19`.
