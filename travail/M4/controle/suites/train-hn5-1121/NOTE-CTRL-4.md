8656d8d9d4a3dd2837999d982ebb513ee9e48d63
NOTE CTRL, tranche 4/8, HN5 @4aa1f13b7c. 07:21Z.
Worktree propre /home/user/wt-h5 ; build aux adresses fausses, exit 0 ; passe-finale.sh 4.
Résultat : 1127 fichiers, dont 1123 verts, 3 rouges et 1 sauté. Tests : 10217 verts, 4 rouges, 14 sautés.

ROUGES, chacun joué SEUL et classé :
1. src/__tests__/lauf4/modelle-im-journal.test.js (2 tests) : BRUIT CONNU. Mon clone est superficiel (--is-shallow-repository = true), et le banc lit le vrai journal git.
2. src/modules/datencenter/__tests__/agenten-responsive-planung.test.jsx (b) : DÉFAUT DU TRAIN, encore rouge joué seul. Il reçoit « kraftstoff/ChatZuruecknehmenKnopf.jsx: minHeight: 48 ». Cause : n°27, ChatZuruecknehmenKnopf.jsx:26, `style={{ minHeight: 48, alignSelf: "flex-end" }}`, alors que les largeurs et hauteurs en px du JSX doivent passer par une classe NOMMÉE.
3. src/__tests__/bugs947/l07/S145-S150-ecrans-kraftstoff-low.test.js, S149-3 : DÉFAUT DU TRAIN, encore rouge joué seul. Le banc lit la source de TransaktionsChat.jsx:71 avec une expression exacte. Le n°27 (595c504826, b38d57fcde) a changé la ligne en `faden.filter((c) => c.von !== von && !(knopf && c.zurueckgenommen)`. Avec la clé AUS, knopf est faux et le comportement ne change pas. Mais le banc défend la forme de la ligne, et la ligne a changé.
SAUTÉS : 1 fichier. Le nom n'est pas encore identifié : le rapporteur par défaut ne le nomme pas. Je le cherche avec le rapporteur JSON et je complète cette note.
