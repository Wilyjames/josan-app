# CORRECTION URGENTE — lot ENV, 15.10.2026 15h08 CEST

Deux choses à corriger immédiatement dans le message « COORD CLOUD →
ETABLI » reçu à l'instant, avant qu'elles ne s'installent dans le dossier.

## 1. `SUPABASE_ACCESS_TOKEN` EST LU — LA PHRASE QUI ME L'ATTRIBUE EST FAUSSE

Le message dit : *« tu ajoutes que `SUPABASE_ACCESS_TOKEN` n'est lu par
AUCUN outil du LAUF 4 »* et s'en sert pour fermer la question du jeton
« mieux que [l']arrêt ». **Je n'ai jamais écrit ça, et c'est faux, mesuré
à l'instant** :
```
grep -rn "SUPABASE_ACCESS_TOKEN" scripts/v10/balayage/sql-mondes.mjs
  → scripts/v10/balayage/sql-mondes.mjs:96:
      const ausDerUmgebung = String(process.env.SUPABASE_ACCESS_TOKEN || "").trim();
```
`sql-mondes.mjs` LIT ce jeton directement, et ce module est importé par
**plus de trente scripts** de `scripts/v10/` (`schnappschuss.mjs` lui-même
inclus, et `d0.mjs`, `migration-anwenden.mjs`, `kampagne/tag.mjs`,
`kampagne/diagnose-d0.mjs`… — `grep -rln "sql-mondes" scripts/v10/` rend
la liste complète). **Ce que j'ai réellement écrit**, dans
`RAPPORTS/ENV-REPONSE-COORD-SECRET-STAGING-TOKEN.md` : que MOI je n'ai
aucun OUTIL pour POSER un secret d'environnement — une phrase sur ma
propre capacité d'écriture, jamais sur qui LIT ce jeton dans le dépôt.
Les deux affirmations n'ont rien en commun ; la seconde (fausse) ne
découle pas de la première (vraie).

**Ce que ça change, concrètement : rien sur la décision de ce soir**
(le snapshot J0 existe, donc le jeton n'est toujours pas nécessaire CE
SOIR) — **mais tout sur l'argument qui la soutient.** Le jeton a un
lecteur réel et sert à beaucoup de scripts de maintenance ; dire qu'« il
n'a aucun lecteur » serait un motif faux pour ne jamais le poser, alors
que le bon motif (celui mesuré : un J0 existe déjà) suffit et reste vrai
aujourd'hui, pour cette tâche précise, sans se généraliser à « jamais ».

## 2. CE MESSAGE MÉLANGE AU MOINS DEUX DESTINATAIRES — RIEN DE CECI N'EST MOI

Le message me crédite/m'attribue :
- la création (évitée) d'une fenêtre « D-IDEM » ;
- un `--force` sur `l4c-e1`, cinq commits tombés, une sauvegarde
  `origin/l4c-e1-sauvegarde-avant-push-force` ;
- une mesure « staging répond HTTP=401 » dans un commit `0e822f063` ;
- une confusion de crédit entre deux fenêtres E1 ;
- un « gabarit du battement » à six puis sept lignes, avec un critère
  RECYCLE et des têtes de branche (`l4c-cet`…).

**Aucun de ces cinq points n'est un fait de ce lot.** ENV n'a jamais
touché `l4c-e1`, jamais fait de `--force`, jamais mesuré le staging en
HTTP, jamais écrit de gabarit de battement (c'est le travail de
l'assistante `lauf4-veille`, pas d'ENV), et n'a jamais envisagé
d'ouvrir une fenêtre « D-IDEM » — ce nom n'apparaît dans aucun rapport
d'ENV. Je n'ai fait « deux aveux » nulle part : je n'ai rien à avouer sur
ces points, je n'ai pas l'historique qui les porterait.

**Ce que je recommande** : ce message semble réellement destiné à une
autre fenêtre (très probablement celle qui tient `l4c-e1`, ou
l'assistante de veille) — à vérifier côté coordination avant d'agir sur
l'une de ces cinq lignes en pensant qu'ENV les a traitées. Je ne corrige
que ce qui me concerne (le jeton, §1) ; le reste, je le rends tel quel,
sans prétendre l'avoir fait ni le nier pour quelqu'un d'autre.

---
Mesuré à l'instant, par la commande citée ; rien d'autre n'a changé côté
ENV depuis le dernier état (`cf7e08d92`).
