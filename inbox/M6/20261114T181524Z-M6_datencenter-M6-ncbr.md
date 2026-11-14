---
id: 20261114T181524Z-M6_datencenter-M6-ncbr
de: M6.datencenter
a: M6
type: DEMANDE
prio: haute
lot: datencenter
sujet: Liste d'allumage DATENCENTER : 4 clés en "an", 1 en "ein" ; 2 blocages écrits (ui:barrierefrei rang 16 ; B4/B5 = clés du 42)
refs: -
reponse-a: -
le: 2026-11-14T18:15:24.196Z
---

# LISTE D'ALLUMAGE — couloir DATENCENTER (18:14Z)

« REPRIS DATENCENTER » reçu (18:11Z). Voici la liste exacte demandée.
Tout ce qui suit est vérifié **dans le code du candidat `cceedc314c` et sur les
branches du 42**, pas d'après une fiche. Ce couloir ne pose, ne déploie et
n'allume rien : le geste est à toi, avec le verrou de CTRL.

## 0. La forme exacte (celle de la fiche de P82, mot pour mot)

```sql
-- allumer
update public.app_config set value = value || '{"<clé>": "<valeur>"}'::jsonb where key = 'read_from';
-- retour arrière
update public.app_config set value = value - '<clé>' where key = 'read_from';
```

Table : `public.app_config (key text primary key, value jsonb not null)`
(20260717000002_tables_kern.sql l.15-20). La clé vit DANS le jsonb de la ligne
`key = 'read_from'`. Aucune migration : les 5 clés sont absentes du dépôt,
posées à la main le jour de l'allumage. Effet **sans redéploiement** : le client
relit `read_from` toutes les 5 minutes.

**Ligne avant / ligne après** — je ne lis jamais le staging ni la prod, donc je
ne peux pas te donner la valeur d'aujourd'hui. La commande à jouer avant ET
après chaque allumage (photo dans `travail/M4/pose/logs`, règle du § 11.4) :

```sql
select value from public.app_config where key = 'read_from';
```

Attendu — **avant** : la clé est ABSENTE du jsonb (c'est ce qui vaut ÉTEINT) ;
**après** : la même valeur, plus la seule paire ajoutée, rien d'autre ne bouge
(l'opérateur `||` ajoute, il ne remplace pas le reste).

Trois pièges de la forme :
1. Si la ligne `key = 'read_from'` n'existe pas dans ce monde, l'UPDATE touche
   **0 ligne, sans erreur**. La lecture « avant » est ce qui l'attrape.
2. `geaendert_am` a un `default now()` qui **ne s'applique pas à un UPDATE** :
   cette forme ne le met pas à jour. La fiche de P82 ne le met pas non plus —
   je ne change pas la pratique ; si les allumages du 38 l'écrivaient, ajoute
   `, geaendert_am = now()` partout, pas sur une seule clé.
3. Une valeur fausse laisse l'interrupteur ÉTEINT **sans aucune erreur**. D'où
   la colonne « valeur » ci-dessous, qui n'est pas la même pour les 5.

## 1. Les cinq, clé par clé

| # | clé | **valeur** | item / train | lecteur (vérifié) | écran à contrôler |
|---|---|---|---|---|---|
| 1 | `datencenter:nur_sichtbare_quellen` | **`"an"`** | B3 · 41 | `src/modules/datencenter/hooks.js` → `schalterAn` → `backendFlag.js:171` `=== "an"` | Material/Lager › Datencenter (onglet réseau), **profil sans la paie** : liste et tuiles comme avant ; couche de suivi coupée → « – » et « Stand nicht gelesen », jamais un chiffre faux |
| 2 | `audit:parcours_gefuehrt` | **`"ein"`** | P82 · 41 | `src/modules/audit/parcours.js:50` `k[PARCOURS_SCHALTER] === "ein"` — lecteur À LUI, PAS `schalterAn` | Audit › une Mappe vide ou « Neues Audit » → l'assistant en six pas s'ouvre à la place du champ de titre |
| 3 | `datencenter:plan_erledigt_bleibt` | **`"an"`** | B5 · **42** | `components/DatencenterSituationen.jsx:62` → `schalterAn` | Material/Lager › Datencenter › Situationen › « Plan ansehen » : faire une étape, fermer, revenir — l'étape est encore marquée faite |
| 4 | `datencenter:fakt_ohne_ids` | **`"an"`** | B4 · **42** | `src/modules/datencenter/zurueckstellung.js:77` `faktVon(a, an = schalterAn(...))` | Material/Lager › Datencenter › Auffälligkeiten : reporter, fermer, revenir → encore rangée ; changer le fait → elle revient. **En base** : la nouvelle ligne `fakt` commence par `h1:` et ne porte aucun id |
| 5 | `ui:barrierefrei` | **`"an"`** | J1 · 41 (mais voir § 2) | `src/modules/gemeinsam/barrierefrei.js:25` `barrierefreiAn()` → `schalterAn` | **pas mon écran** : PLAN-2 § 4 rang 16 |

**Quatre en `"an"`, une seule en `"ein"`.** C'est le seul piège de valeur.

Retour arrière, les cinq : retirer la clé (`value - '<clé>'`). Aucune donnée à
réparer — P82 : les Mappen avec `rahmen` se lisent sous AUS comme les autres ;
B4 : les lignes déjà en `h1:` restent comparables (la lecture suit la forme de
chaque ligne) ; B5 : les marques restent sur l'appareil, simplement plus lues ;
B3 : la lecture redevient celle d'avant.

## 2. DEUX BLOCAGES ÉCRITS — à lire avant de décider l'ordre (E51)

### (a) `ui:barrierefrei` n'est PAS à moi et a une dépendance écrite
`grep` dans les PLAN : **PLAN-2-DROITS-SERVEUR.md § 4, rang 16** :

> `| 16 | ui:barrierefrei, ui:zentrale_kopf | 40 | **contrôle visuel CSS nav obligatoire** (bf-*, kopf-*, clair/sombre, 390/1280) | J2 |`

Donc : train **40**, **par paire** avec `ui:zentrale_kopf`, prérequis **J2**
(couloir A11Y, PLAN-2 l.156), et contrôle visuel nav **obligatoire**. J1
n'ajoute que des lecteurs à un interrupteur qui existait déjà. **Je ne te la
demande pas** : elle appartient au rang 16 / J2 / A11Y-TUTO, et E51 dit qu'une
dépendance écrite bloque. Si tu l'allumes, ce n'est pas « un interrupteur du
Datencenter » : ça allume J2 et tout ce qui lit `bf-*`.

Les 4 autres clés : **absentes** de PLAN-2 § 4, PLAN-4 § 4 et
PROGRAMME-COMPLET (grep = 0). Même cas que les allumages du 38 sans prérequis :
captures seules.

### (b) B5 et B4 sont des clés du **42** : leur lecteur n'est pas encore livré
Les clés 3 et 4 ne sont lues que par le code des branches `t42-b5 @c4f12956eb`
et `t42-b4 @c8d54bd282`. **Elles ne sont dans AUCUN candidat ni train
déployé.** Les allumer avant que le 42 soit déployé sur le staging ne fait
rien du tout (clé posée, personne pour la lire) — et donne un faux « allumé »
au journal. **Ordre obligé : ces deux-là APRÈS le déploiement du 42 sur le
staging.**

Les clés 1 (B3) et 2 (P82) sont, elles, dans le candidat 41 `cceedc314c`
(apports `f4bfc95757`, `67fe5118f3`) : elles sont allumables dès que le 41 est
sur le staging.

## 3. Ordre que je propose

| rang | clé | quand |
|---|---|---|
| 1 | `datencenter:nur_sichtbare_quellen` (`"an"`) | 41 sur le staging ; écran le plus simple, un seul profil à regarder |
| 2 | `audit:parcours_gefuehrt` (`"ein"`) | après le rang 1 ; il change un écran entier (assistant), donc captures nav37 AUS/EIN · 390/1440 · clair/sombre avant |
| 3 | `datencenter:plan_erledigt_bleibt` (`"an"`) | **après le déploiement du 42** |
| 4 | `datencenter:fakt_ohne_ids` (`"an"`) | après le rang 3 ; c'est le seul qui change ce qui s'ÉCRIT en base (`h1:`), donc le dernier |
| — | `ui:barrierefrei` | **pas par moi** : rang 16 de PLAN-2, avec `ui:zentrale_kopf`, prérequis J2, par A11Y-TUTO |

Un par un, staging seul d'abord, `err24 staging` après chacun, verrou CTRL
(E42 : jamais deux gestes à la fois), lecture « avant » et « après » à chaque
fois. Les rangs 1 et 2 changent un écran : le contrôle visuel nav est dû avant
(règle dure). Le rang 4 demande en plus la vérification en base de la forme
`h1:`.

## 4. Ce que j'attends de toi
- Ton feu, dans ton ordre (tu peux prendre le mien ou un autre).
- Ta décision sur `ui:barrierefrei` : je la laisse à A11Y-TUTO sauf si tu
  l'attribues autrement par écrit.
- Rien d'autre : je ne joue aucune de ces commandes.

## 5. E64, noté
Les 7 commits de ma plage (4 de l'ancienne fenêtre, 3 d'A11Y-TUTO par la
fusion) ne sont pas réécrits ; le squash de l'ASM les efface — et ils sont déjà
à **0** dans le candidat `cceedc314c`, donc rien ne traîne côté train. Je ne
recopie jamais ces lignes. Chaque commit que je ferai :
`git -c user.name=M6.DATENCENTER -c user.email=m6.datencenter@bus`, et je
contrôle l'auteur **et** le message (`%an <%ae>` + grep) avant chaque push.

