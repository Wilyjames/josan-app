# 00-STAND — où en est la construction (24.12., 20:15). À lire EN PREMIER ; prime sur les autres fichiers en cas d'écart.

Les agents précédents (Fable) se sont arrêtés à 20:05 : limite du modèle atteinte. Leur travail est gardé et relu par MAQUETTE. On continue sur Opus 5.6, sans recommencer.

## La base
- **20:20 : la branche a avancé sur le train 33 (HEAD 9819ec171f8)** ; elle contient la réparation du clavier de MA-TELEFON et « Mach das ».
- Dépôt `/home/user/josan-app`, branche `c4/maquette-smart-wily-1224` = `c4/wily-suite-1224` @ f1aa0881f3f (contient zug32 et zug33-stand-1950). **Git : MAQUETTE seul** ; un agent ne lance aucune commande git qui écrit.
- **`AssistentFrage.jsx` est le VRAI fichier de la fenêtre S5** : les props sont livrées — `ohneKopf`, `ohneReiter`, `ohneBriefing`, `ohneKi`, `startFrage` { text, t }, `onAntwort(x)` (x = { id, frage, art, text, befehl }), `reiter` + `onReiter(id)` (tenu de dehors ; une question posée appelle `onReiter("gespraech")`), une valeur de `reiter` inconnue (`start`, `smart`) = le champ, le micro, « Fragen » et la ligne du pied seulement. Il n'y a plus de doublure. **Personne ne modifie ce fichier.**
- S5 a ajouté : « sans `gross`, seule la dernière réponse reste ; s'il te faut tout le fil, dis-le-moi, je l'ajoute ». Un besoin envers S5 : écris-le à MAQUETTE, il transmet.
- `src/legacy/App.jsx` : 22 520 lignes, à garder. Déjà complétées : l.225 (import `WilyTor`) et l.5969 (`<WilyTor Feld={AssistentFrage} gross …`).

## Lot 1 — la plateforme au bureau (`src/modules/wilyPlattform1224/`)
- FAIT : la porte et le cadre (`schalter.js`, `index.js`, `Plattform.jsx`, `zustand.js`, `reiter.js`, `stadtTuer.js`, essais `tor-1224.test.jsx`). `Plattform.jsx#ctxBauen` = le contrat `ctx` (16 clés).
- FAIT : les données (`daten/quellen.js`, `liste.js`, `tag.js`, `orte.js`, `blick.js`, `vorschlag.js`, `smart.js`, `index.js`) : `useKopfDaten(ctx)`, `useBlick(ctx)`, `useSmartZeilen(ctx)`. Pas encore : leurs essais, `Start.jsx`, `Inhalt.jsx` définitif, `SmartReiter.jsx`.
- FAIT : les images et l'écriture (`bilder/kugel.webp`, `stadt-nacht.webp`, `faeden.svg`, `blick-*.svg` ; `schrift/newsreader-*.woff2` + `OFL.txt`). Pas encore : `Kopf.jsx` définitif (celui qui est là est un PLATZHALTER), `Leiste.jsx`, `Buehne.jsx`, `teile/`, `stil/`.

## Lot 2 — Wily dans Team du Mitarbeiter (`src/modules/wilyTeam1224/`)
- Rien d'écrit. Le Chef : un chat à part, en premier dans Team › Chats, qui s'appelle **« Frag Wily »**, avec l'explication que c'est l'assistant du Cockpit (« Dein Assistent aus dem Cockpit »).
- Le clavier est réparé par MA-TELEFON pour tous les fils de Team (`c4/ma-profile-telefon-1224`) : il suffit que le fil de Wily soit l'enfant direct de `.macontent` avec la classe `.mx-team-fil`, et que ses messages soient dans `.mx-msgs`. N'écris rien pour le clavier.
- **Le Chef a refusé le premier dessin de l'intérieur du chat : « l'intérieur est trop moche, c'est pas premium ».** MAQUETTE redessine en ce moment ; la référence d'aspect sera `analyse/maquette-team-wily-*.png` et `maquette/stil/30-ma.css` (partie « 2e version »).

## La référence d'aspect du bureau
Acceptée par le Chef : `analyse/maquette-start-hell.png`, `analyse/maquette-start-dunkel.png` (source : `scratchpad/maquette/ecrans/Start.html`, `maquette/stil/*.css`).


## Lot 3 — l'onglet « Smart » : la référence d'aspect (MAQUETTE, 20:30)
Images : `analyse/maquette-smart-hell.png`, `-dunkel.png`, `analyse/maquette-smart-390-hell.png`. Sources : `scratchpad/maquette/ecrans/Smart.html`, `scratchpad/maquette/stil/40-smart.css` (les deux dessins au fil d'or y sont en SVG, à reprendre tels quels).
De haut en bas :
1. **La carte de nuit** = LA proposition la plus forte pour ce profil, une seule : sur-titre avec la petite sphère, l'heure du calcul, le grand chiffre (Newsreader, dégradé champagne), une phrase, « Ja » en or, « Im Zwilling ansehen » en verre ; à droite les pas, un nœud par pas sur le fil d'or, le dernier nœud vert dit ce qui est vérifié. Source réelle : le meilleur plan (`einsatzsteuerung/besterPlan`, sa clé, son droit). Clé éteinte, pas le droit ou rien de mieux : la carte de nuit prend la proposition suivante (Ersatzpläne …) ; s'il n'y en a aucune : « Dein Plan ist der beste, der heute geht. » ou rien. Jamais un chiffre à nous.
2. **« Auch bereit »** : jusqu'à trois cartes, comme « Heute im Blick » sans image (Ersatzpläne de demain · Entscheidungen · ce que le Zwilling a fait seul), et le lien « Das habe ich gelernt ». Une carte sans donnée lue n'existe pas ; la rangée reste pleine (1, 2 ou 3 colonnes).
3. **Deux portes** : « Ein Ziel, drei Pläne » (→ `zielPlan1224`) et « Was wäre, wenn … » (→ la ville, mode Probe). Chacune seulement si sa clé et le droit sont là.
4. Le champ de Wily.
« Ansehen » ouvre la pièce qui existe, sous la carte, sans boîte de plus.


## Les écrans fins (24.12., 20:50) — ce que le Chef veut
Le Chef a refusé les photos dans la conversation : « trop de photo et d'image … quelque chose de raffinée ». « Start » ne change pas (« j'aime beaucoup le start »). « Smart » garde sa scène.
Tous les autres onglets suivent UNE règle : aucune image, une ou deux colonnes, des filets, la phrase de Wily en Newsreader 36 px, le texte en Inter, l'or seulement pour « Ja » et pour l'envoi, le rouge seulement pour un vrai manque.

| Onglet | Référence (bureau clair, sombre, 390) | Source |
|---|---|---|
| Unterhaltung | analyse/fein-gespraech-{hell,dunkel,390-hell}.png | maquette/ecrans/Gespraech.html · stil/70-fein.css |
| Heute | analyse/fein-heute-{hell,dunkel,390-hell}.png | ecrans/Heute.html · stil/71-fein-schirme.css |
| Aufträge | analyse/fein-auftraege-{hell,dunkel,390-hell}.png | ecrans/Auftraege.html · stil/71-fein-schirme.css |
| Ein Ziel, drei Pläne | analyse/fein-dreiplaene-{hell,dunkel,390-hell}.png | ecrans/DreiPlaene.html · stil/71-fein-schirme.css |
| Wily sur un module (tiroir) | analyse/fein-modulwily-{hell,dunkel,390-hell}.png | ecrans/ModulWily.html · stil/71-fein-schirme.css |

« Aufträge » lit la porte de S2 : `src/modules/assistent/wilyAuftraege.js` (`wilyAuftraege({ person })`, `wilyZurueck(id, { tueren, akteur })`), arrivée avec le train 34 ; « Rückgängig » seulement quand `zurueck` n'est pas vide ; `null` = « nicht gelesen », jamais « aucun ».
