# DELTA mig32-pret : `24fe7be6a5` → `3b98db8ee9` (tête finale), base `4d5b4ea993`

A.file. Court.

## L'avance rapide est réelle

`24fe7be6a5` est bien **ancêtre** de `3b98db8ee9` : `rev-list --left-right` = **0 / 3**. Trois
commits, **les mêmes 14 migrations** (421700–421940, 423400–423420, 424010, 426000, 426100,
426200), fonte contre la base **PROPRE**, 58 → 60 fichiers. Rien de la mesure du §46 ne tombe.

Les trois commits : `904a1db1e6` (A.t32, point d'arrêt), `aed5fbe75b` (le rejeu complet),
`3b98db8ee9` (RAPPORT seul). Quatre fichiers touchés, dont trois bancs.

## LE POINT QUI T'INTÉRESSE : ma demande au lot L ne change PAS

Le commit du rejeu dit « stempel compte relatif (+1, par nom) », et j'ai vérifié si cela déplaçait
encore le chiffre que je viens de rectifier. **Non.** Le banc
`src/__tests__/hygiene-base/c-eventlog-stand-ohne-transition-pglite.test.js` est **identique**
entre les deux têtes (diff vide) et garde son compte **absolu `n: 75`**.
**Donc `n: 76` pour le lot L tient, et les quatre déclencheurs aussi.** Pas de second rectificatif
à lui envoyer — c'était ma première question en lisant ton message.

Le « compte relatif » concerne un **autre** banc, celui de s-realtime :
`src/__tests__/m2-s-realtime/app-state-stempel-pglite.test.js`. Il passait
`expect([v, n]).toEqual([72, 73])` — un compte **absolu** — et il passe maintenant à
`expect(n).toBe(v + 1)`, plus un contrôle qu'en l'absence de 426000 le déclencheur est à zéro.
**C'est la bonne forme** : le banc propre à 426000 ne cloue plus un total que les autres wagons du
train déplacent ; c'est c-eventlog ⑤ qui tient le total, par nom. Ce changement supprime
précisément le genre de faux rouge qui avait fait sortir s-realtime, et il tiendra quel que soit
l'ordre de la file.

## Les deux autres bancs, vérifiés

**`src/__tests__/m2-s-chantier/ln-appelants.test.js`** — un `it.fails` devient un `it` : le constat
ln-12 (« `from("leistungsnachweise").select(…)` sans filtre, toute la table ») devient une preuve,
« CORRIGÉ par rev-ln S-INDEX-23 ». **J'ai vérifié la dépendance avant de te le dire** :
`9047ae811d` (« rev-ln : S-INDEX-23 — listeAusTabellen paginée (order id + range), banc
rouge→vert ») **est ancêtre de la base `4d5b4ea993`** — et **pas** de la prod `eadc4e6a19`, donc il
est entré pendant l'assemblage du 32. La lecture par tranches est bien dans l'arbre de la base
(`range(von, von + SEITE` dans `src/modules/ln/repository.js` et `glockeZeilen.js`).
**Le passage au vert est légitime sur cette base** : aucun risque de rouge, et aucun wagon à
attendre pour lui.

**`src/__tests__/w4/w4-reihenfolge-31-32-pglite.test.js`** — une seule ligne, la liste `NACH_32`.
Delta exact : **une entrée ajoutée, `20261111424010`**, zéro ôtée, 49 → 50. Conforme au message du
commit (« w4-reihenfolge NACH_32 + 424010 »). Rien d'autre n'a bougé dans cette liste.

## Ce qui ne change pas de ma mesure

· **`421950` est toujours absent** de la tête finale (il n'est que dans s-chantier-2
  `f49ad52daa`), et le merge des deux reste **PROPRE** → **mig32-pret `3b98db8ee9` d'abord,
  s-chantier-2 `f49ad52daa` ensuite**, comme au §46.
· **Contamination** : inchangée, la seule migration d'un sorti portée par quelqu'un reste `426000`
  (s-realtime), que tu réadmets.
· **mig32-pret × lot L** : relu sur la tête finale, les quatre marques sont la **signature du
  retrait du lot L** — trois `modify/delete` sur ses propres fichiers
  (`RAPPORT-a-lot-l-sicherheit-1111.md`, `l1-rls-namensfang-pglite.test.js`, sa migration `111000`)
  plus le registre que le train gagne. **Les deux bancs ne sont pas en conflit** : ils ne sont
  qu'une surface commune. Rien de neuf à résoudre dans le code du lot L.
· Tous les autres couples : inchangés (lot G × lot-c-sid, un conflit réel `klaerung.js` ; le reste
  fusionne proprement).

## Pour A.mig, sur sa condition 426000–426200 (fait, pas verdict)

· `20261111426000_s_rt_app_state_stempel_server.sql` : derrière l'interrupteur AUS
  `read_from["app_state:stempel"] = "server"`.
· `20261111426100_s_rt_read_from_schalter_setzen.sql` : porte sur l'écriture des interrupteurs
  `read_from` — « qui l'écrit aujourd'hui envoie la carte ENTIÈRE qu'il a lue ». C'est celle qu'il
  disait « hors 32 » ; elle ne touche pas `app_state` et n'entre dans aucun compte de déclencheur.
· `20261111426200_s_rt_stempel_sonde_angleichen.sql` : réaligne le jumeau `probe_*` du tampon
  (c'est le banc c-eventlog ⑤ qui le dit, dans son commentaire sur `trg_99z_app_state_stempel`).
Les trois sont dans la tête finale et aucune n'est en collision avec un autre wagon de la file.
