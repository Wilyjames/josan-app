# zwilling:ersatz_server_1224 — Der Server beurteilt einen Ersatz, auch ohne geöffnetes Büro (nur Probe)

**Clé** : `read_from["zwilling:ersatz_server_1224"] = "an"` — **livrée AUS** (absente). Lue par la fonction de bord `zwilling-ersatz` et par les portes de la migration 20261224016200.

**Profil** : kein eigener Bildschirm. Kein neues Recht.

**Retour / Rückweg** : clé absente ou ≠ « an » → la fonction ne lit que la carte des clés, l'horloge ne fait rien. SQL : `update public.app_config set value = value - 'zwilling:ersatz_server_1224' where key = 'read_from';` Inverse de la migration : `supabase/rollback/20261224016200_zwilling_ersatz_server_1224_inverse.sql`.

**Empfehlung: aus** en production. An sur le projet de test, pour comparer avec l'app.

## Ce qu'elle fait
- Un ordre « Ersatz über die Ersatzkette einplanen » du niveau 4 arrive à la fin de son délai : deux minutes avant, le serveur lit le plan et juge avec les règles de l'app (absence enregistrée, « darf eingeplant werden », début de la Schicht, mois clos, Stopp).
- Il note « eingesetzt » (il aurait écrit) ou « nicht » avec une raison d'une liste fermée. Aucun nom.
- Il **n'écrit jamais dans le plan**, ne touche pas l'ordre, n'envoie rien. L'app fait comme aujourd'hui.
- Une source pas lue : « nicht_gelesen », jamais « eingesetzt ». Deux essais au plus par ordre.

## Comparer
`select public.zwilling_ersatz_vergleich();` (clé service) : `gleich` (serveur et app d'accord), `anders` (avec le numéro de l'ordre), `wartet` (aucun bureau n'a encore pris l'ordre), `entfallen` (Einspruch, ou l'app plus rapide), `ohne_antwort`, et combien de minutes l'app a mis au plus.
Avant de laisser le serveur écrire : `anders` vide sur de vrais ordres.

## Mettre en place (COORD, projet de test d'abord)
1. Migration 20261224016200. 2. `node scripts/zwilling-ersatz-buendel-1224.mjs --pruefen`, puis déployer `zwilling-ersatz` avec `--no-verify-jwt`. 3. Secret `zwilling_ersatz_secret` au Vault et `zwilling_ersatz_uhr.edge_url`. 4. Mesurer : `{"messen": true}`. 5. La clé.

## Pas encore fait
Le serveur n'inscrit rien. L'inscription sous « Wily (automatisch) », avec l'heure, le Verlauf et le Rückgängig, est le lot suivant.

## Standardwerte
Aucune valeur à régler.

Banc : `src/__tests__/zwilling-nacht-1224/ersatz-server-pglite.test.js` ; à côté de l'app montée : `scripts/zwilling-nacht-1224/stufe.mjs`.
