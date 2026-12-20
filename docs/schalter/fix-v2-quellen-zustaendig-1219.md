# `fix:v2_quellen_zustaendig_1219` — le bandeau des sources dit le service responsable du Wochenplan (fenêtre P, 19.12.2026, audit 13-44)

**Clé** : `public.app_config`, ligne `key = 'read_from'`, entrée `"fix:v2_quellen_zustaendig_1219"`. Seule la valeur `"an"` allume ; absente, illisible ou autre = AUS.
Côté CLIENT seulement : aucune fonction serveur, aucune migration, aucune écriture.
**Rückweg** : clé AUS → `v2/anschluss/QuellenBand.jsx` rend le bandeau d'hier, à l'octet (banc `besoin-i120-quellen-zustaendig-1219` ①, empreintes R3 AN et R3 AUS).

**Pourquoi** (audit final 13-44, concept 13.6) : quand la lecture du Wochenplan échoue, le bandeau dit la dernière tentative, mais pas QUI s'en occupe.

**Ce que fait la clé** (patch compte 2 `besoins/audit-final-reste/02`, posé par la fenêtre P) : sous la dernière tentative, une ligne
« Zuständig für den Wochenplan: Einsatzleitung ». Le service vient de `zeit/voreinstellung.js` (`VOREINSTELLUNG.zustaendig`) : un PROFIL, jamais une personne, jamais un nom.

**Profil** : Einsatzleitung (le service nommé) ; la ligne se lit par tout profil qui voit le bandeau. Aucun droit neuf.
**Empfehlung** : an.
**Lignes** : `QuellenBand.jsx` a 2 lignes complétées, aucune ajoutée (105 lignes, comme la base).
**Banc** : `src/modules/v2/anschluss/__tests__/besoin-i120-quellen-zustaendig-1219.test.jsx` (UTC et Europe/Berlin).
