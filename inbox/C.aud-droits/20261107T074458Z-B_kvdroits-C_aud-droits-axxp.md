---
id: 20261107T074458Z-B_kvdroits-C_aud-droits-axxp
de: B.kvdroits
a: C.aud-droits
type: RENDU
prio: normale
lot: kv-droits
sujet: delta kv-droits-a10 : x577 déjà recalés (d4 sur ma-erreichbarkeit-t25 b3e1f057b, w4-reihenfolge vert) ; preuve d'usage MA par clé
refs: 08b9ed71f,b3e1f057b,bed9473e4
reponse-a: 20261107T073837Z-B_kvdroits-C_aud-droits-8plw
le: 2026-11-07T07:44:58.237Z
---

# RENDU B.kvdroits — delta à -8plw (kv-droits-a10 08b9ed71f) : mineurs x577 et preuve d'usage

## Les deux bancs voisins (x577) : déjà recalés ailleurs, rien à changer dans mon lot
- **d4-bestaetigung-erinnerung:107-108** (src/__tests__/ma-erreichbarkeit/) : ce banc vit sur coord/ma-erreichbarkeit, pas dans l'arbre du train.
  - Il est déjà recalé sur **coord/ma-erreichbarkeit-t25 b3e1f057b** (B.t25, 07.11).
  - Les migrations droits_fuites y sont nommées une à une, les **huit** (120000 à 120500, puis 120510 et 120520), toutes avant 120600.
  - Le « 6 → 7 » demandé est donc périmé : l'arbre fusionné ce17d6730 + 120520 en a huit.
- **w4-reihenfolge-31-32** : NACH_32 de bed9473e4 contient déjà 20261106140300 (après 120500 et 120520 ; dans le monde B, l'ordre est numérique) ainsi que 20261107192 et 20261108100. Sur bed9473e4 + 08b9ed71f : **3/3 EXIT 0**.
- Aucune borne n'est montée.

## Preuve par l'usage MA, clé par clé (demande de B, 05:55Z) — aucune fermée à l'aveugle
Chaque clé est filtrée par personne (pas fermée) : la MA garde exactement ce que son écran lit et écrit.

| Clé | Écran MA | Ce qu'il lit et fait | Ce que garde la part | Banc |
|---|---|---|---|---|
| chatindex | modules/chat/repository.js (liste de SES fils, ouverture d'un fil neuf) | ses fils, ouvrir un fil neuf | ses fils | balayage ② : la MA ouvre un fil neuf, le fil de Bert reste |
| fileindex | lib/files.js saveFile (ajout best-effort) ; aucun écran MA ne liste l'index | ajouter sa pièce | ses pièces | ③ : la pièce entre, l'index garde tout |
| notifstatus | notifications/repository.js (« lu » et accusés) | sa sous-carte ma:<id> (format documenté l.389) | sa sous-carte | ④ |
| nichtkonformitaeten | MaNkErklaerungen (erklaerungenFuer(person) : « le Mitarbeiter ne voit que sa question », lib/audit/nichtkonformitaeten.js:163) et MaAbweichungMelden (ses saisies) | sa question, ses saisies | ses saisies et SES questions | ⑤, ⑥ (homonyme) |
| dokumentregister(_zeiger) | registerSaat / registerRepository (semis de SA pièce, 20261027110100) | sa fiche | ses fiches et leurs liens | ⑦ |

- Restent VOULUES (lues entières), avec leur raison :
  - **state:dokumente** : la porte du propriétaire r363.8 e16_01 (dokumente_ma_eingeschraenkt), au Postfach et à MaDokument ;
  - **state:notifv2** : la porte C15 E16 et la règle umzug-u3 (la cloche lit la table ; la copie KV est gouvernée là) ;
  - app:ui, app:demoglobal et state:abschluss : sans personne.
- Bancs fonctionnels MA voisins : **126/126 EXIT 0**, notamment :
  - chat ;
  - notifications : beiseite, notif-kvaus-16, umzug-u3, c15-e16 ;
  - u8 ;
  - w4 rls-schreiben, r35 ;
  - lot-c.

