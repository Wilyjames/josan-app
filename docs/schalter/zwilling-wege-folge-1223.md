# zwilling:wege_folge_1223 — un seul « meilleur Weg » dans l'app, le Planspiel et Josan (compte 4, 23.12.2026)

**Clé** : `read_from["zwilling:wege_folge_1223"] = "an"` — **livrée AUS** (absente). Lue par `src/modules/planspielFassung/direkt/teile/faelle.js`, nulle part ailleurs.
**Profil** : tous ceux qui voient les Fälle aujourd'hui. Aucun droit élargi.
**Retour / Rückweg** : clé absente ou ≠ "an" → l'ordre du moteur, exactement. SQL : `update public.app_config set value = value - 'zwilling:wege_folge_1223' where key = 'read_from';`

## Ce qu'elle change
L'ordre des Wege d'un Fall dans le calcul partagé (`FAELLE`) : sans obstacle, puis ce qui reste à vérifier, puis sans lit libre, puis ce qui ne règle rien ; à égalité, le plus d'heures sauvées. La règle est dans `src/modules/planspielFassung/direkt/wegeFolge.js`. L'écran « Entscheidungen » du Zwilling la suit déjà, sous sa propre clé.

## Ce qu'elle ne change pas
- Les Wege eux-mêmes, leurs heures et leur `rang` : le Planspiel retrouve un Weg par son `rang`.
- Le conseil que la page du Planspiel calcule elle-même (`seite/rechner.js`, `rat`) : à aligner par COORD2 avant d'allumer.

**Empfehlung: aus** — jusqu'à ce que la page du Planspiel suive la même règle.

Bancs : `src/modules/planspielFassung/direkt/__tests__/wegeFolge.test.js` (UTC et Europe/Berlin).
