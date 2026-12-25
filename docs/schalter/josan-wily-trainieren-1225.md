# josan:wily_trainieren_1225 — Wily trainieren (ZWILLING-SMART-4, 25.12.2026)

**Clé** : `read_from["josan:wily_trainieren_1225"] = "an"`, avec `josan:wily_lernt_1224` = "an". Serveur : migration `20261224022100_wily_trainieren_1225.sql` (à poser AVANT la clé), inverse dans `supabase/rollback/`.
Modules : `src/modules/assistent/lernt1224/` (bouton, panneau, écran, mémoire), quelques mots dans `AssistentFrage.jsx`.

**Empfehlung: an**, après la migration.

**Retour / Rückweg** : « aus » ou absente → plus de bouton, plus d'écran « Wily trainieren » (la liste de `josan:wily_lernt_1224` revient), plus de réponse écrite ; Wily répond comme avant. L'inverse de la migration enlève les colonnes, la table `wily_lernt_eigen` et les fonctions, et remet celles d'avant.

## Ce qui change, clé allumée

1. Sous chaque réponse et chaque carte : « Falsch verstanden? ». Le panneau « Was hast du gemeint? » montre les cinq sens les plus proches, puis une recherche. Le choix est essayé d'abord : on lit ce que Wily répondra, ou la carte qu'il ouvrira. Si Wily a ouvert un mauvais écran, la phrase attend encore, avec son bouton, au retour dans Wily (dix minutes, même compte).
2. « So soll Wily antworten » : la réponse s'écrit à la main. Sans chiffre et sans nom ; pour un chiffre, on ajoute la question qui le lit à chaque fois.
3. Geschäftsführung et Administrator : vaut tout de suite pour toute la firme. Les autres : tout de suite pour eux-mêmes, et proposé à la Geschäftsführung.
4. L'écran « Wily trainieren » (Wily, sous le Wörterbuch) : les phrases les plus souvent ratées d'abord, « So soll er antworten », « Stimmt » pour une proposition, « Zurücknehmen », et le compte « Kann er · Von euch gelernt · Kann er noch nicht ».
5. « Sätze für das Training herunterladen » : `Klasse ⇥ gelernt ⇥ Satz`, le format de `scripts/wily-trainiert-1225/saetze.tsv`. Les noms y sont des exemples inventés.

## Ce qui ne part jamais

Aucun nom, rien de la santé (l'app et le serveur refusent tous les deux). Une phrase apprise ne donne aucun droit : elle est relue avec les droits de la personne et son propre « Ja ». Une urgence passe toujours avant une phrase apprise. L'écran dit combien de fois et depuis quel métier, jamais qui.

## Bornes

200 phrases à soi par compte, 400 caractères par réponse écrite.

## Essais

`src/__tests__/wily-lernt-1224/trainieren-sql-1225.test.js`, `trainieren-1225.test.js` ; dans l’app construite : `scripts/wily-trainieren-1225/spielen.mjs` (bureau) et `telefon.mjs` (Mitarbeiter).
