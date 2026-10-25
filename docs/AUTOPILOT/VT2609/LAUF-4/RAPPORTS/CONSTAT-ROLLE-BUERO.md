# Constat : asymétrie du paramètre `rolle` dans `bueroRepository` (M7, 13.10.2026)

Trouvé en écrivant le banc témoin du correctif Papierkorb (`src/modules/lohn/__tests__/n-buero-papierkorb-efface-par-ecriture-suivante.test.js`), pas cherché pour lui-même.

Les quatre portes déclarent la **même signature par défaut**, `rolle = null` — qui dit « facultatif, passe `null` pour sauter le contrôle » :

| Porte | Ligne (`src/modules/lohn/buero.js`) | Avec `rolle = null`… |
|---|---|---|
| `loeschen` | 255 : `if (rolle !== null && !darfSchreiben(...))` | …le contrôle est **sauté**. |
| `wiederherstellen` | 281 : `if (rolle !== null && !darfSchreiben(...))` | …le contrôle est **sauté**. |
| `bearbeiten` | 319 : `if (!rolle) throw new Error(tt("Rolle fehlt…"))` | …**refusé** : « Rolle fehlt ». |
| `pruefungAufheben` | 478 : `if (!rolle) throw new Error(tt("Rolle fehlt…"))` | …**refusé** : « Rolle fehlt ». |

Deux portes honorent leur propre valeur par défaut, deux la contredisent. Un appelant de bonne foi qui lit la signature de `pruefungAufheben` et copie le réflexe appris sur `loeschen` (« `null` passe ») écrit un appel qui jette — exactement ce qui vient de m'arriver en écrivant le banc témoin du Papierkorb (corrigé là, commit `27a6ed8b6`, mais c'est un défaut de l'app, pas du banc).

**Je ne tranche pas lequel des deux comportements est le bon** (lire `rolle` partout sans détour, ou l'accepter partout en option) — ça dépend de qui doit pouvoir appeler ces portes sans profil connu (l'historique dit déjà qu'un appel sans rôle existe pour `loeschen`/`wiederherstellen`, cf. commentaire "l'appel HISTORIQUE — sans rôle — continue de passer" dans `agenten-bau7-buero-korrektur-und-papierkorb.test.js:186`). C'est un constat, pas un correctif.
