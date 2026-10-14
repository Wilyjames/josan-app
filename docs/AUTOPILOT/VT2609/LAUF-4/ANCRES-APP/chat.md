# Paquet « chat » — les ancres d'app du module chat

> **CORRIGÉ le 14.10** — les recettes de cette page qui s'arrêtent au clic sont
> incomplètes : plusieurs boutons ouvrent une boîte `frage` et n'appellent la porte
> qu'après. Les recettes à jour, porte par porte, et la règle des boîtes :
> **`01-CORRECTIF-LES-RECETTES-VONT-JUSQU-A-L-ECRITURE.md`**.

Fenêtre « Ancres d'app » (LAUF 4), branche `lauf4-ancres-app`, base `v2-socle` 93e776a0f (train 60).
Posé le 14.10.2026. Fichiers : `src/modules/chat/components/MaChatSchichten.jsx`,
`src/modules/chat/components/DispoPosteingang.jsx`.

**Ce paquet ne change que des attributs.** Preuve : le diff de ces deux fichiers compte
9 + 5 lignes ajoutées et 9 + 5 retirées — aucune ligne n'entre ni ne sort, donc aucun
`fichier:ligne` du registre ne se décale, et aucun recalage n'est dû à la pose.

## Ce que le registre disait, et ce que la mesure dit

Les six portes sont au registre `PORTES-SANS-GABARIT.md` avec la cause **(iv) seule**.
Les relevés y mêlent DEUX obstacles : l'élément sans ancre (à l'app — ici) et
« eingabe ne donne aucun nom affiché pour cibler la ligne » (cause ii, K4).

Mesure du 14.10 sur les 7 281 gestes : **`konvId` est dans `eingabe` des six portes**
(archivieren 6/6, reaktivieren 6/6, alsGelesen 5/7, lesungZuruecknehmen 5/5,
nachrichtZuruecknehmen 7/16, nachrichtBearbeiten 6/23), et `nachrichtId` est dans
`eingabe` des deux portes de bulle. Depuis K9 `24b210fd1`, `${eingabe.x}` s'interpole
dans une ancre. **Une ancre qui porte le konvId suffit donc** : l'obstacle « id composite
opaque » tombait sur le filtre par TEXTE, pas sur l'ancre.

Les gestes qui portent déjà des pas visaient les bulles par sélecteur de position —
`.bub.me .bub-akt .linkbtn:last-child`, `.chat-schicht-karte` — c'est-à-dire en devinant
laquelle des bulles du fil viser. Les ancres ci-dessous retirent la devinette.

## Les ancres posées

| Porte | Fautes | Ancre posée | fichier:ligne |
|---|---|---|---|
| `chatRepository.alsGelesen` | 5 | `ma-chat.fil.<konvId>` | MaChatSchichten.jsx:211, :232, :259 |
| `chatRepository.lesungZuruecknehmen` | 5 | `ma-chat.fil.<konvId>` + `ma-chat.lesung-zuruecknehmen` | MaChatSchichten.jsx:211/232/259, :466 |
| `chatRepository.nachrichtZuruecknehmen` | 7 | `ma-chat.nachricht-zurueckziehen.<nachrichtId>` | MaChatSchichten.jsx:528 |
| `chatRepository.nachrichtBearbeiten` | 6 | `ma-chat.nachricht-bearbeiten.<id>`, `ma-chat.nachricht-text.<id>`, `ma-chat.nachricht-speichern.<id>` | MaChatSchichten.jsx:526, :542, :546 |
| `chatRepository.archivieren` | 6 | `postfach.fil-archivieren.<konvId>` | DispoPosteingang.jsx:155 |
| `chatRepository.reaktivieren` | 6 | `postfach.fil-reaktivieren.<konvId>` + `postfach.zeige-archiv` | DispoPosteingang.jsx:153, :110 |

Ancres d'appui, posées avec elles : `ma-chat.nachricht.<id>` (la bulle, MaChatSchichten.jsx:510,
pour un `warte`/`lies`), `postfach.fil.<konvId>` (la ligne de fil, DispoPosteingang.jsx:137),
`postfach.zeige-offen` (DispoPosteingang.jsx:107).

**Pourquoi `s.id` pour la carte de Baustelle (l.259)** : `konvIds = schichten.map((s) => s.id)`
(l.78) et `schichtKonvId(schicht)` rend `schicht.id` (chat/repository.js:431) — la clef de la
carte EST le konvId. Les deux cartes d'Abteilung (l.211 et l.232) portent la même ancre
parce que `abtAktiv` et `abtArchiv` sont disjointes (`!f.archiviert` / `f.archiviert`,
l.192-193) : un konvId ne rend jamais deux cartes.

## Les recettes qui s'appliquent désormais (à l'usage de CET)

Le registre laisse la colonne « recette » VIDE pour ces six portes. Les voici, mesurées
sur le code du 14.10 — CET reste seule écrivaine du catalogue.

- **alsGelesen** — la porte part toute seule à l'ouverture d'un fil (effet, l.327) :
  `[{"geh":"ma:chat"},{"klick":"ma-chat.fil.${eingabe.konvId}","nav":true}]`
- **lesungZuruecknehmen** — `[…ouvrir le fil…},{"klick":"ma-chat.lesung-zuruecknehmen"}]`
- **nachrichtZuruecknehmen** — `[…ouvrir le fil…},{"klick":"ma-chat.nachricht-zurueckziehen.${eingabe.nachrichtId}"},{"bestaetige":true}]`
  (la boîte `frage` exige un motif : `eingabe.grund`)
- **nachrichtBearbeiten** — `[…ouvrir le fil…},{"klick":"ma-chat.nachricht-bearbeiten.${eingabe.nachrichtId}"},{"fuelle":"ma-chat.nachricht-text.${eingabe.nachrichtId}","wert":"$eingabe.text"},{"klick":"ma-chat.nachricht-speichern.${eingabe.nachrichtId}"}]`
- **archivieren** — `[{"geh":"postfach"},{"klick":"postfach.fil-archivieren.${eingabe.konvId}"}]`
- **reaktivieren** — `[{"geh":"postfach"},{"klick":"postfach.zeige-archiv","nav":true},{"klick":"postfach.fil-reaktivieren.${eingabe.konvId}"}]`

## Ce qui reste, et n'est pas à moi

`mitarbeiter-chat-schicht` — cité comme `rezept.anker` par des gestes des deux portes de
bulle, **absent du code** et **non tranché** par `ANKER-RESOLUTION-LAUF3.json`. Décider
quel élément ce nom de FICHE désigne est la question du registre signé, pas une ancre :
voir BLOQUÉ-1 dans `TABLEAU/ANCRES.md`.

## Preuves (mesures exécutées, code de sortie nu)

- relevé `codeAnker()` : 2286 ancres avant / +12 pour ce paquet.
- `npx vitest run src/modules/chat/` → **EXIT 0**, 21 fichiers, 256 essais.
- `npx vitest run src/modules/notifications/__tests__/agenten-bauD-glocke-brett-chat-fragen.test.js`
  → **EXIT 0**, 12 essais. Ce banc lit la SOURCE et exige
  `<textarea className="inp cell chat-ta-ed" rows={2}` d'un seul tenant (l.126) : l'ancre
  de la textarea est donc posée APRÈS `rows={2}`, et la digue reste entière — elle n'a pas
  été touchée.
