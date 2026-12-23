# C2-ANTWORTEN : ce qui est prêt

## G6 (L3b) · Répondre Ja, Nein ou Einspruch aux propositions du Zwilling, depuis la ville

- **App** : branche `c2/antworten-1223`, tête `5cd925e8974`, posée sur `reprise/c2-h96h-1223`. Clé `planspiel:fassung_antwort_1223`, AUS ; sa fiche propose « an ».
- **Page** : sur ce bus, `e0ea07892f2` (`antwort-app.js`, `stil-antwort.css`, `pruefen-antwort.mjs`). Sans la clé, la page est celle d'hier.
- **Aucune migration.**

**Ce que le Chef voit** : maison du Zwilling, pièce « Vorschläge », un bloc « Ja oder Nein sagen » : la question, combien de propositions, depuis quand, à qui c'est. Un clic ouvre la fenêtre de l'app avec chaque ligne, le nom et ce qui va se passer. Rien n'est écrit avant son oui. Après : « Rückgängig » quand c'est possible, et la ville montre le nouvel état.

**Décidé**
- Une question = un même geste dans un même état.
- Tout est coché d'avance seulement si cela se défait ou n'écrit rien ; un geste sans retour se confirme un par un.
- Une simple proposition (niveau 2) n'a pas de « Ja », car la valeur manque : la page ouvre l'écran de l'app.
- Lohn : compté, jamais répondu depuis la ville. Aucun nom ne va à la page.
- Responsable inconnu = Geschäftsführung.
- Le serveur rend au plus 200 ordres par lecture ; je lis état par état, la limite vaut donc pour chacun.

**Épreuves**

| Épreuve | Avant | Après |
|---|---|---|
| `pruefen-antwort.mjs` (page ; 1440, 390, 360) | rouge | 60 sur 60 |
| `scripts/planspiel-direkt-1223/antwort-live.mjs` (app entière, base inventée ; 1440, 390, 360, clair et sombre) | bloc absent sans la clé | vert |
| `pruefen-direkt.mjs` | 130 sur 130 (1440) | 130 sur 130 (1440), 78 sur 78 (390) |
| `pruefen-gesten.mjs` | s'arrête : l'exemplaire du bus n'a pas le bloc « gesten » | même arrêt au même endroit : **non prouvé** par cette épreuve |

**À savoir**
- `kern-seite.test.js` est rouge (`css:v2_ueberschriften_1222` manque dans la liste), **déjà rouge sur c0a636e28fb** sans mes changements.
- `auftraege.js` et `zustaendig.gen.json` sont ceux de `c4/z1-tete-1223`, à l'octet près. Après le train avec Z1 : relancer `node scripts/planspiel-inventar-1222/inventar.mjs`.
- La base du banc n'a pas `zwilling_auftrag_ja_version` : l'app passe par le Ja simple. Le refus d'un brouillon changé entre-temps n'est donc pas éprouvé en direct.
