# zwilling:entscheidungen_einsatzleitung_1223 — « Entscheidungen » au menu de l'Einsatzleitung (compte 4, 23.12.2026)

**Clé** : `read_from["zwilling:entscheidungen_einsatzleitung_1223"] = "an"` — **livrée AUS** (absente). Lue par `src/lib/roles.js` (`EL_ENTSCHEIDUNGEN`), nulle part ailleurs.
**Profil** : Einsatzleitung. **Elle élargit ce que ce profil voit** : une vue de plus à son menu. À allumer par COORD2 seulement (décision notée dans `docs/plan-1217/compte4/DECISIONS-1223.md`).
**Demande aussi** : `zwilling:nach_planspiel_1223`. Sans elle, rien ne s'ouvre : l'ancien écran montre des chiffres de la Geschäftsführung.
**Retour / Rückweg** : clé absente ou ≠ "an" → le menu d'aujourd'hui, exactement. SQL : `update public.app_config set value = value - 'zwilling:entscheidungen_einsatzleitung_1223' where key = 'read_from';`

## Ce qu'elle change
« Entscheidungen » entre en fin de menu de l'Einsatzleitung : les cas ouverts, leurs Wege, ce qui a été décidé.

## Ce qu'elle ne change pas
- L'écran d'arrivée, et les autres profils.
- Aucun droit d'écriture ; aucun droit du serveur : ce que le serveur refuse à ce profil est dit « für dein Profil nicht sichtbar ».
- Aucun montant : les Mehrkosten ne sont ni lues ni montrées.
- La « Bisherige Ansicht » (cockpit de la Geschäftsführung) n'est pas offerte à qui n'a pas ce cockpit.

**Empfehlung: an** — après l'écran `zwilling:nach_planspiel_1223`.

Bancs : `src/modules/zwillingNeu/entscheidung/__tests__/einsatzleitung.test.js`.
