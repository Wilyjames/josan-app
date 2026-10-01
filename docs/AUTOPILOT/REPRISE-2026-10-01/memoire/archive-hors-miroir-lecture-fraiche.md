---
name: archive-hors-miroir-lecture-fraiche
description: "24.09 : state:eventlog_archiv sorti du miroir local (2,6 Mo sur 4,7) ; une clé qu'on AJOUTE à ce qu'on a lu ne se réécrit que sur une lecture fraîche (frischGelesen), sinon le repli [] écrase le serveur"
metadata:
  node_type: memory
  type: project
  originSessionId: a36463ca-1fca-4a3b-98d1-8a32829dd5c3
  modified: 2026-09-24T05:10:36.763Z
---

24.09 matin, proposition 3 du « corrige et fait selon tes vorschlag » (cache local au-dessus du repère 5 Mo, mesuré sur le staging connecté : 4 665 k, dont `spiegel:state:eventlog_archiv` 2 589 k, notifv2 671 k, baustelle_delete_audit 348 k, eventlog 295 k).

Correctif dans `src/lib/storage.js` : `SPIEGEL_NUR_SERVER` (l'archive n'est plus recopiée, la vieille copie est effacée à la lecture suivante, `spiegelLesen` rend le repli) et export `frischGelesen(key)` (vrai si `versionen` connaît la clé, vrai en démo ou en mode local). Dans `src/lib/verlauf.js`, `logEreignis` : si l'archive n'est pas fraîchement lue, on n'archive pas, la fenêtre vive garde le débordement (501) et on repart au prochain événement en ligne. Banc `src/lib/__tests__/archiv-nur-auf-dem-server.test.js`.

**Why:** sortir une clé du miroir change sa lecture hors ligne en `[]`. Tout code qui fait « lire, ajouter, réécrire » détruit alors le serveur par une écriture aveugle (version inconnue après un échec de lecture). Le contre-essai a montré que le défaut EXISTAIT DÉJÀ en production : miroir vide (démarrage à froid) ou plein (quota) plus lecture tombée, et 1 200 archives devenaient 1.

**How to apply:** avant de retirer une clé du miroir, chercher ses écritures « lire puis ajouter » et les garder par `frischGelesen`. Dans un banc de storage, la file hors ligne vit en mémoire du module (`ausstandCache`, pas d'export de remise à zéro) : `vi.resetModules()` et import dynamique à chaque test, sinon une écriture coupée d'un test repart dans le suivant. Couper la LECTURE seule, pas l'écriture, pour voir le cas qui détruit.

Voir [[garde-fou-cache-manque]], [[un-constructeur-supabase-na-pas-de-catch]], [[doctrine-b-ecriture-echouee]].

**Suite du 24.09 (08h).** Après la bascule 07:49, l'écran a montré que la vieille copie restait (personne ne relit l'archive). Première purge AU CHARGEMENT du module (b6cb865f) : `backendFlag.test.js` a rougi, son faux localStorage n'a qu'une valeur pour toutes les clés. Purge déplacée à la PREMIÈRE LECTURE, `sGet` de n'importe quelle clé (0fceaf44). Règle : jamais d'effet de bord à l'import de storage.js, qui est importé partout.
