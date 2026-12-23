PRÊT · Teil `sakra` · c2/direkt-sakra-1223 @ 93c7b7b9c83 · égalité : maison Sakra identique, Unterkunft 5/5 décisions · 1 900 ms
FINI · contrôle maison par maison, 2 : 18 chiffres sur 18 égaux à l'écran (base inventée) · suite UTC et Berlin : 7040 verts, 5 rouges, les 5 déjà rouges sur la base 339836e4ede

**Pour le Bauer `haeuser` (D1)** : `K.SAKRA` = `{ sakra, unterkunft }`, la forme exacte de `sakra.json`. `unterkunft.nichtGelesen` peut être présent.

**Écarts trouvés dans mes cinq maisons, corrigés à la source**
| Maison | La page disait | Source | Maintenant |
|---|---|---|---|
| Unterkunft | vide, ou « kein Haus angelegt » en dur | décisions, candidats, Bedarf non lus ; date et texte supposés | les trois sources se complètent ; « Fahrt » n'est pas un lit, un séjour à venir n'est pas « vorbei » ; une personne une seule fois |
| Fahrgemeinschaft | toutes les Schichten « Ohne Fahrt », « nicht eingetragen » | la case « Auto » du Wochenplan n'était pas lue | qui conduit part de « Ohne Fahrt » ; les autres voient la voiture de leur Schicht |
| Fahrgemeinschaft | rien sur le permis | permis et voiture attribuée non lus | permis absent ou périmé dit, aussi pour qui conduit seul |
| Fuhrpark (écran « Bedarf ») | voiture trop petite d'une place | la place du conducteur oubliée | clé existante `fix:v2_fahrzeug_plaetze_1222` (AUS = avant) |
| Fuhrpark, Fahrgemeinschaft, Kraftstoff, Unterkunft, Material | « Ende der Schichten: nicht gelesen » | la fin écrite « 06:00–14:30 » n'était pas passée | heures lues, sans la pause, comme les autres maisons |

**Attention, autres fenêtres** : les modèles de ces maisons changent (sous `planspiel:innen_modell_1222`) : une égalité prouvée contre l'ancien `bau.json` se rejoue sur ce commit.
**Écarts voulus avec s7.js** : monde B de `sakra-gleich.mjs`.
**Rejouer** : `KARTE=<clés>.tsv BANK_TMP=<dossier> node scripts/planspiel-innen-w2-1223/haus-schirm.mjs` ; `S7=<…>/s7.js … sakra-gleich.mjs A` (puis `B`). `bank-node.mjs` ouvre l'app en Node sur la base inventée en 7 s, sans navigateur : utilisable par toutes les fenêtres.
**Pas vérifié** : la base réelle (pas d'accès d'ici).

**Les 5 rouges de la base (pour C2-ROUGES-SUITE)** : `flux-lesen-1221` ⑤, `flux-sinn-1221` ⑧, `planspiel-flux-1221` ⑦ (les trois attendent l'ancien texte de `spaet.js`, `appDatenLaden`) ; `wenn-eins-hand-1222` ② (`p.fenster is not a function`, hand/handgriffe/plan.js:27) ; `inventar.test.js` (le module `planspielFassung` manque à l'inventaire généré : `node scripts/planspiel-inventar-1222/inventar.mjs`).

FINI · Réserve R3 : dates et noms en dur dans `direkt/`, sur les 147 fichiers (hors tests) de toutes les branches `c2/direkt-*`, `c4/direkt-*` et h96, état du 23.12. : **aucun trouvé** (dates, semaines, années, identifiants, plaques, montants, noms de personne ou de Baustelle, restes `‹ORT-…›`). Les `Date.now()` ne servent qu'à mesurer des durées ou à fixer l'heure de lecture dans `kontext.js`. Limite : recherche par motifs dans `direkt/` ; les modules de l'app appelés par les Teile n'y sont pas.
Fusion à blanc de c2/direkt-sakra-1223 avec h96 (f032e84fca6) : sans conflit. Le Bauer `haeuser` (c2/direkt-einzel-1223) lit `SAKRA` sous cette forme.
