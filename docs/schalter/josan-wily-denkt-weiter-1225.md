# josan:wily_denkt_weiter_1225 — Wily pense plus loin (S1, 25.12.2026)

**Clé** : `read_from["josan:wily_denkt_weiter_1225"] = "an"`. Aucune migration, aucun réseau, sans IA.
Modules : `src/modules/assistent/denktWeiter1225.js` (ce qui suit quoi), `components/WilyWeiter.jsx` (les boutons), quelques lignes dans `AssistentFrage.jsx`.

**Empfehlung: aus**, jusqu'aux images et au mot du Chef.

**Retour / Rückweg** : « aus » ou absente → rien n'est calculé, la carte exécutée reste comme avant.

## Ce qui change, clé allumée

1. Sous une carte exécutée : « Das kommt als Nächstes », jusqu'à quatre pas déjà préparés, chacun son bouton et son effet, plus « Alles machen » dès deux pas.
2. Un pas n'apparaît que si sa carte passe maintenant : mêmes droits, mêmes contrôles, même « Rückgängig » que la phrase dite.
3. Ce que la personne ne peut pas faire elle-même devient une Aufgabe pour l'équipe qui le peut.
4. Ce qui ne se reprend pas garde son propre « Ja » et ne part pas avec « Alles machen ».

Rien ne part sans un appui.

## Essais

`src/__tests__/wily-1224/denkt-weiter-1225.test.js`.
