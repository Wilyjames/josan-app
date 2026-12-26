# R-TEAM — « Frag Wily » dans Team › Chats du Mitarbeiter (lot 2, agent TEAM)

Clé `team:wily_faden_1224`, neuve, éteinte. Livré par MAQUETTE sur `c4/frag-wily-1224` (base du train 34, d6ff6c735d8).

## 1. Ce que la personne voit
- **Team › Chats** : « Frag Wily » est la première ligne sous la recherche ; dessous « Dein Assistent aus dem Cockpit », puis l'aperçu de sa dernière réponse.
- **Le chat** : en-tête de nuit, accueil (sphère, « Hallo, <Vorname>. », une phrase, quatre vraies questions), puis la conversation. « Ja » plein et en premier. Champ en bas, micro en or, « Abbrechen » pendant l'écoute.
- **« Für dich »** : un ordre qui attend le « Ja » s'y lit et mène au chat.
- **Le rond de Wily** mène au chat, et se tait quand le chat est ouvert.
- **Sakra** : le même chat. **Écran large** : la liste à gauche, le chat à droite.

## 2. Comment c'est fait
- Un seul cerveau : `AssistentFrage` (non modifié), avec les mêmes portes et les mêmes données que le champ de « Heute ». Dans `App.jsx`, `welt` et `tueren` de « Heute » portent maintenant un nom (`wilyWelt`, `wilyTueren`) et servent aux deux.
- L'habit est posé dehors : des feuilles sous `#wily-faden`, et des marques (`useFadenMarken.js`) lues dans le texte déjà écrit. Rien n'est recalculé, rien n'est gardé une deuxième fois.
- Une seule police, celle de l'app (`--jf`), sans italique.

## 3. Fichiers
**Neufs**, `src/modules/wilyTeam1224/` : `schalter.js` (la clé), `imTeam.js` (la ligne, « Für dich », la porte paresseuse), `vorschau.js`, `ersteFragen.js`, `tueren.js`, `WilyFaden.jsx`, `WilyKopf.jsx`, `WilyStart.jsx`, `zeichen.js`, `useFadenMarken.js`, `kugel.js` (de MAQUETTE), `stil/{grund,gemeinsam,zeichen,start,feld,antwort,ja,hoert}.css`, `bilder/{stadt-telefon.webp,wily-rund.webp,welle.svg}`, `__tests__/{wily-team-1224.test.jsx,_komplementeApp.js}`.

**Lignes complétées, aucune ajoutée dans `App.jsx`** :
| Où | Avant → après |
|---|---|
| `App.jsx` 663 | + l'import de `wilyFadenAn` |
| `App.jsx` 19778 | + `wilyWelt`, `wilyTueren` (le texte de « Heute », mot pour mot) |
| `App.jsx` 19986–19987 | `welt={()=>…}` `tueren={{…}}` → `welt={wilyWelt}` `tueren={wilyTueren}` |
| `App.jsx` 20012 | `<TeamMaB1 … tt={tt}` → + `wily={{Feld:AssistentFrage, …}}` |
| `App.jsx` 20076 | le rond : clé allumée → Team, chat ouvert ; sinon comme avant |
| `maTeamB1/TeamMaB1.jsx` | la ligne, le fil, « Für dich », l'ouverture par le rond ; tout derrière `wilyAn` |
| `scripts/lib/ma-vorrat.mjs` | + `WilyFaden.jsx` dans `MA_FAUL` (réserve hors ligne) |

**Essais touchés** : `maTeamB1/__tests__/team-ziel-abteilung`, `faul-hors-ligne/sw-ma-vorrat`, `u-app2-1111/p083-w2-ma-tuer-sagt-nein`, `u-app3-g-1111/w477-7-3-kontoid-relais`, `lib/__tests__/smart-plan-tuer-quelle`, `c2-parcours-1222/_komplemente.js` ; listes fermées `wilyTeam1224/__tests__/_komplementeApp.js` et `wilyPlattform1224/__tests__/_komplementeApp.js`.

## 4. Vu au banc (vraie app, monde inventé, livraison exacte)
- **Clé éteinte** : écrans de Team identiques à l'octet à la base.
- **Fil long** (30 questions, 360 × 780, clair et sombre) : réponse en 0,17 s (médiane), 0,32 s au plus ; rien de coupé ; clavier ouvert, « Ja » et « Nein » entiers.
- **Tailles** : 320, 360, 390, 1440 ; hauteurs 780, 640, 568 ; Sakra. Boutons entiers, cibles de 44 px. À 1440, « Warum? » fait 78 × 43 et de petits textes sont sous 12 px (échelle de la maison).
- **Menu de l'avatar** : ouvrir « Frag Wily » avec la liste de Team déjà ouverte refermait le chat aussitôt ; corrigé (`nachDerFeuille`).
- **Inventaire de 26 questions** : six défauts d'habit trouvés et corrigés (boutons des réponses en deux parties, « Ja, fragen », « Zum Beispiel », point de « Schon erledigt », ligne vide sans « Warum? », « Antrag » avant le message).
- Seul manque relevé dans la console : 404 de `assistent-ki`, que le banc n'a pas.
- **dist-39b** : menu de l'avatar depuis la liste, après un chat, depuis un fil : le chat s'ouvre et reste ouvert 6 s, 3 fois sur 3. Flèche avec un mot écrit, 390 et 360, clair et sombre : image présente, 44 px.
- **Feuilles d'aujourd'hui posées par-dessus dist-39b** (pas encore dans une construction) : portée `.wpl-lade` (193 éléments de la conversation, styles calculés identiques), les six défauts, la flèche centrée, le fondu de 24 px clavier ouvert.

## 5. Essais
- ESLint sur le module : aucun message. 266 sélecteurs passés par la règle de l'essai ⑨ et par `hasTeuer`, hors vitest : 0 refus.
- Vitest non lancé par moi sur les paquets 2, 3 et 4 (consigne) ; MAQUETTE dit le paquet 3 vert.

## 6. Images
`/tmp/claude-0/s/752535486673/scratchpad/analyse/bilder-app/lot2-*.png` : `liste, start, antwort, ja, danach, mikro-frage, hoert, fuerdich, wieder` (390 et 360, clair et sombre) ; `frage1…4`, `nach-abbruch`, `leicht-*`, `*-sakra`, `tastatur-*`, `fehlt`, `breit*` (1440 × 900), `pfeil-gebaut-*`, `habit-*`, `tastatur-verlauf-*`, `tastatur-ende-*`.

## 7. Ce qui reste, ce qui n'est pas vérifié
- Paquet 4 : vitest et une vraie construction restent à passer ; `.wpl-lade` n'a pas été vu dans le tiroir du bureau.
- Conversation retrouvée au retour : attend la réponse de S5 ; brouillon `outils/pruef/fadenHalter.entwurf.js` (essai à sec 6/6), rien dans l'app.
- « Quelle: Mein Wochenplan » : texte de S1 (`lib/assistent/wissen/fragen/leser/`), non touché.
- Clé éteinte avec le menu de l'avatar : non rejoué au banc.
- La fiche de la clé dit « aucun code neuf n'est téléchargé » ; la réserve hors ligne prend environ 12 ko compressés.
- Aucun vrai téléphone : clavier simulé au banc.
