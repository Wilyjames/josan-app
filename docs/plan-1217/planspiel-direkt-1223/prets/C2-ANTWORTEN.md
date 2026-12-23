# C2-ANTWORTEN : ce qui est prêt

## G6 (L3b) · Répondre Ja, Nein ou Einspruch aux propositions du Zwilling, depuis la ville

- **App** : branche `c2/antworten-1223`, tête `7a1e30f5c43` (G6, G2 et G11), posée sur `reprise/c2-h96h-1223` et fusionnée avec `c2/blockaden-1223` (765370e522e). Clé `planspiel:fassung_antwort_1223`, AUS ; sa fiche propose « an ».
- **Page** : sur ce bus, `e0ea07892f2` (`antwort-app.js`, `stil-antwort.css`, `pruefen-antwort.mjs`). Sans la clé, la page est celle d'hier.
- **Aucune migration à moi.** Celles de C2-BLOCKADEN (20261223140000 et suivantes) sont dans la branche par la fusion : à poser selon leur fiche.

**Ce que le Chef voit** : maison du Zwilling, pièce « Vorschläge », un bloc « Ja oder Nein sagen » : la question, combien de propositions, depuis quand, à qui c'est. Un clic ouvre la fenêtre de l'app avec chaque ligne, le nom et ce qui va se passer. Rien n'est écrit avant son oui. Après : « Rückgängig » quand c'est possible, et la ville montre le nouvel état.

**Décidé**
- Une question = un même geste dans un même état.
- Tout est coché d'avance seulement si cela se défait ou n'écrit rien ; un geste sans retour se confirme un par un.
- Une simple proposition reçoit un « Ja » si `zwilling:vorschlag_ja_1223` (C2-BLOCKADEN) est allumée et si l'app sait exécuter le geste. Sinon : « Nein », ou l'écran de l'app quand une personne seule connaît la valeur.
- Lohn : compté, jamais répondu depuis la ville. Aucun nom ne va à la page.
- Responsable inconnu = Geschäftsführung.
- Le serveur rend au plus 200 ordres par lecture (1 000 avec la migration 20261223140000) ; je lis état par état, la limite vaut donc pour chacun.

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

## G2 · La fiche d'une Schicht reste ouverte quand son heure change

**Ce que le Chef voit** : il lit une Schicht, un collègue change l'heure ; 2 à 3 secondes après, la fiche est toujours là et dit « Beginn geändert: 07:00 → 08:00 » (et « Ende geändert … »). La phrase reste jusqu'à ce qu'il ferme la fiche. Si la Schicht a disparu du plan, la page le dit.

- **Page** : `zeit-neu.js`, `stil-zeit-neu.css`, `pruefen-zeit-neu.mjs` ; retouches dans `teile/e1-direkt.js`, `direkt-kern.js`, `reihenfolge.txt`, `bauen.py`.
- **App** : chaque Schicht porte `kn` (Kasten et jour) dans D1. Pas de clé : un champ de plus, sans effet sur une page d'hier. Page neuve avec une app d'hier : elle retrouve la Schicht par le nom, comme avant, et la phrase s'affiche quand même.
- Trouvé en chemin : avec deux Schichten pareilles au même endroit, l'ancienne page pouvait rouvrir **l'autre** Schicht sans le dire.

| Épreuve | Avant | Après |
|---|---|---|
| `pruefen-zeit-neu.mjs` (1440, 390, 360) | 21 rouges | 33 sur 33 |
| `scripts/planspiel-direkt-1223/schicht-uhrzeit-live.mjs` (app entière, base inventée, 1440) | pas joué sur l'ancienne page | vert, Wochenplan et Einsatzleitung |

## G11 · Les nombres de la tête : la donnée (l'affichage est à C2-UEBERBLICK)

Dans D2, champ `kz` : écart net, blocage principal, urgences uniques, prévu contre réel. Un seul calcul (`src/modules/planspielFassung/direkt/kopf/rechnen.js`), chaque nombre porte sa liste. Pas de clé : rien ne change à l'écran tant que la page ne le montre pas.

**Décidé**
- Une Schicht = un seul motif, le premier qui l'arrête. Vorbei et kommt sont séparés.
- Écart net = heures encore possibles (le meilleur chemin déjà calculé par les Fälle, au plus les heures ouvertes) moins heures ouvertes à venir. Ce que les Fälle n'ont pas calculé est dit à part.
- Blocage principal = le motif qui, seul levé, libère le plus d'heures. Les heures touchées par deux motifs apparaissent sous les deux : on ne les additionne pas.
- Durchführung pas saisie = « nicht eingetragen », jamais une perte.

**Épreuves** : `kopfzahlen.test.js` (9) ; `scripts/planspiel-direkt-1223/kopfzahlen-live.mjs` dans l'app montée : nombres recomptés depuis les Schichten affichées, vert pour chefin. Cette épreuve a trouvé un défaut, corrigé (l'heure des Schichten n'était pas lue). **Pas éprouvé** : les autres profils, à qui la page ne s'ouvre pas encore au banc ; le mouvement « 3 de plus qu'hier » n'existe pas dans la donnée.
