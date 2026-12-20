# `fix:fragilitaet_doppel_1219` — V2 · Résilience : une double affectation déjà présente dans le plan réel n'arrête plus le calcul de repli

**Clé** : `read_from["fix:fragilitaet_doppel_1219"] = "an"` — AUS par défaut (absente). Livrée AUS (clé neuve, 19.12.2026, branche `c3/fragilitaet-doppel-1219`, base essai adef2cda20). Aucune migration.
**Profil** : jedes Büro-Profil, das eine Simulation „Jemand fällt aus“ auf dem echten Plan rechnet (Szenarien der Zwilling-Steuerung, Krise, Resilienz-Prüfungen). Namen im Befund nur so, wie die Namenspforte sie zeigt; sonst „Person ohne Namen“. Der Mitarbeiter sieht diesen Befund nicht.
**Rückweg** : clé absente, illisible ou ≠ "an" → `resilienz/ersatz.js besteZuteilung` lève comme hier dès qu'une double affectation figure dans le résultat ou dans le reste figé ; `resilienz/fragilitaet.js entfernen` ne rend aucun champ de plus (banc ②).

## Pourquoi
Constat du lot K-SZENARIEN-ECHT (c3/szenarien-echt-1219), remonté à COORD2 : sur un plan réel qui contient DÉJÀ une double affectation (une personne inscrite sur deux Schichten qui se chevauchent), retirer une AUTRE personne levait « Resilienz: Doppelbelegung im Ergebnis (Programmfehler) ». Le contrôle de `besteZuteilung` comptait aussi les conflits du reste figé du plan (`fest`), qui ne viennent pas du calcul.

## AUS (défaut)
Le comportement d'hier, à l'octet : toute double affectation dans « résultat + fest » lève.

## AN
- `besteZuteilung` : ne lève que si un conflit touche une affectation NOUVELLE (paires nouveau/nouveau ou nouveau/fest : « plus de conflits que `fest` seul »). Un vrai défaut du calcul se voit donc toujours.
- `entfernen` : calcule le repli sans la personne retirée, comme pour un plan sans double affectation, et rend en plus `bestehendeDoppelbelegung` : la double affectation existante en CONSTAT, `{ person, tag, text }` — « Bereits doppelt eingeteilt: MA-01 (Mo 14.12.) » — aucun identifiant.
- Sans double affectation dans le plan : résultat identique à AUS (le constat est vide).

## Standardwerte (valeurs par défaut)
Aucune valeur réglable. Le jour du constat est le jour de Berlin du début du chevauchement.

## Ce que la clé ne fait PAS
Elle ne corrige pas le plan, ne choisit pas laquelle des deux Schichten garde la personne, n'écrit rien, n'envoie rien. Aucune paie, aucun PGlite, aucun droit ajouté, aucun fichier épinglé.

## Preuve
`src/modules/v2/resilienz/__tests__/fragilitaet-doppel-1219.test.js` — ① la clé ; ② AUS = hier (levée pour MA-04/05/06 sur le monde de banc inventé, aucun champ ajouté ; besteZuteilung direct) ; ③ AN : plus de levée pour les 6, constat « MA-01 (Mo 14.12.) » sans id, calcul sans la personne retirée, AN = AUS pour MA-01/02/03 au champ près ; ④ sans double affectation : AN = AUS pour les 6 ; ⑤ règle de comptage (un conflit touchant le nouveau lève toujours) ; ⑥ source. 13/13 UTC et Europe/Berlin sous le surveillant de paie. Contre-tests : clé ignorée → 4 rouges ; clé forcée → 7 rouges. Aucune base figée dans le banc.

## Empfehlung: an
Avec `concept:v2_szenarien_echt_1219` : « Jemand fällt aus » répond aussi quand le plan réel a déjà une double affectation, et la dit.
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Ne lit ni paie ni montant ; ni projet.
**Rückweg** : `update public.app_config set value = value - 'fix:fragilitaet_doppel_1219' where key = 'read_from';`
