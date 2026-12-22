# fix:homonyme_1222 — Machbarkeit und Wochenplan: gleiche Namen nicht verwechseln (RECETTE-60, D6)

**Clé** : `read_from["fix:homonyme_1222"] = "an"` — **livrée AUS** (absente). Client seulement, aucune migration, aucun serveur.
Lue par `src/lib/zwilling/homonyme1222.js`, appelé par `src/lib/zwilling/machbarkeit.js` et `src/modules/einsatzsteuerung/wochePruefen.js`.

**Profil** : kein eigener Bildschirm. Wirkt in « Machbarkeit prüfen », « Diese Woche prüfen » und in der Simulation eines Ersatzes.

**Rückweg** : clé absente, illisible ou ≠ « an » → le calcul d'avant, par le nom. Rien n'est écrit en base.

**Empfehlung: an** — lecture seule ; un faux manque disparaît.

## Pourquoi (R11)
Deux personnes du même nom : la première travaille, la seconde est libre et qualifiée. L'app disait les deux « anderweitig eingeplant ».

## Ce que fait la clé AN
- La Schicht appartient à la personne dont elle porte le numéro (maId). Le repos de 11 Std. se juge de même, par personne.
- Schicht sans numéro : rattachée par le nom seulement si une seule personne le porte. Si deux le portent : « gleicher Name im Plan: Person klären »,
  à confirmer pour chacune, jamais comptée comme sûre.
- Deux noms pareils s'affichent avec leur Kürzel. La simulation d'un remplacement juge la personne désignée par son numéro.

Quand personne n'a le même nom, le résultat est celui d'avant (banc, cas par cas).

## Standardwerte
Aucune valeur à régler.

**Banc** : `src/lib/zwilling/__tests__/homonyme-1222.test.js`, `src/__tests__/recette-60-1222/app-1222.test.js` (R11) ; UTC et Europe/Berlin.
