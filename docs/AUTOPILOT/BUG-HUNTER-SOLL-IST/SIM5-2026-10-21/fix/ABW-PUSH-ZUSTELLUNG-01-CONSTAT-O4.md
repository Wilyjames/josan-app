# ABW-PUSH-ZUSTELLUNG-01 — « N émises = N arrivées » : le compte ne ferme pas, et personne ne le dit

**O4 · 22.10.2026 · branche `sim5/korrektur-o4` · famille push A19, maillon 3**
Mission **X05 MISSING REASON** — « un refus ne se tait jamais » — prise **à la
cause**, c'est-à-dire là où l'avis se perd, non là où on s'en aperçoit.

Ce document est le **CONSTAT**, mesuré. Le correctif suit dans le même lot.

---

## 1. La chaîne, telle que le dépôt la construit

```
émetteur → glocke_senden → glocke_empfaenger (éclatement de l'adresse)
        → lignes notifications → push_faellige_beanspruchen (le tic)
        → Worker → endpoint → appareil
```

Ce banc tient les **trois premiers maillons**, qui sont dans la base. Le
Worker, l'endpoint et l'appareil sont hors de PGlite : je ne les simule pas, et
je ne prétends donc pas clore la chaîne entière. **Ce que je prouve est que le
compte est déjà faux AVANT de sortir de la base** — donc qu'aucune mesure côté
Worker ne pouvait expliquer l'écart.

## 2. La trouvaille principale : ce n'est pas un silence, c'est une fausse confirmation

`20261010110000_w532_glocke_tabellen.sql`, dans `glocke_senden` :

```sql
      ...
      returning n.id into v_id;
      if v_id is not null then v_zeilen := v_zeilen + 1; end if;   -- l.82, par LIGNE
    end loop;                                                      -- fin des destinataires
    v_geschr := v_geschr + 1;                                      -- l.84, par AVIS VU
  end loop;
  return jsonb_build_object('geschrieben', v_geschr, 'empfaenger', v_zeilen);
```

`v_geschr` est incrémenté **hors** de la boucle des destinataires : il compte
les avis **vus**, écrits ou non. Le même fichier promet pourtant, en
commentaire : « Rend { geschrieben, empfaenger } : **avis écrits ou changés**,
et lignes de destinataires touchées ».

**Mesuré** : sept avis dont aucun ne produit de ligne font lire
`geschrieben: 7` — « écrites : sept » — pour **zéro** ligne en table. Le vrai
compte est dans `empfaenger`, dont le nom dit « destinataires ».

Ce n'est pas un refus muet : c'est une **confirmation fausse**, et elle porte
le nom qui trompe le mieux.

## 3. Pourquoi des avis ne trouvent personne : les deux moitiés de l'adressage ne s'accordent pas

Le contrat est écrit sur la colonne (`notifications.an`) :

> « L'adresse du magasin : `ma:<id>`, `dispo`, `dispo:<drole>`, **`konto:<email>`** »

Quatre endroits, **deux conventions** :

| endroit | ce qu'il fait de `konto:` |
|---|---|
| le contrat (commentaire de colonne) | `konto:<email>` |
| le **lecteur** — `eigene_meldungs_kanaele()` | émet `'konto:' \|\| lower(p.email)` |
| l'**émetteur** — `glocke_empfaenger()` | `p.id::text = substr(p_an, 7)` → un **UUID** |
| le garde client — `istKontoZiel()` | accepte **toute** chaîne non vide |

Mesuré : `glocke_empfaenger('konto:<email>')` rend **zéro** destinataire, là où
`glocke_empfaenger('konto:<uuid>')` en rend un. Ce n'est donc pas « adresse
invalide » : c'est un désaccord interne.

Et le garde client, `pruefeEmpfaenger`, porte lui-même le mot dans son code :
`// adresse inconnue = notification perdue en silence`. Il n'écrit qu'un
`console.warn` — y compris pour un `dispo:<drole>` inconnu, où il avertit
« diese Nachricht erreicht NIEMANDEN » **puis envoie quand même**.

### La double perte

Une ligne déversée avec `an = 'konto:<uuid>'` et `empfaenger_id` nul — la forme
des deux déversements du magasin (`20260912200000` l.1054, `20261008100000`
l.1114) — est perdue **des deux côtés à la fois** :

- **invisible à son propre destinataire** : la RLS ne reconnaît un compte qu'à
  son email, donc `konto:<uuid>` n'est pas dans ses canaux ;
- **jamais poussée** : `push_faellige_beanspruchen` exige
  `empfaenger_id is not null`.

Et `push_ergebnis` reste nul : aucun motif, d'aucun côté.

## 4. `dispo:<drole>` : le même mot ne désigne pas les mêmes gens

- l'**émetteur** exige `p.role = 'disposition'` ;
- le **lecteur** accepte n'importe quel `role` dès que `drole`/`droles` porte
  la valeur.

Un compte peut donc **se croire destinataire — et le prouver, puisque la RLS
lui laisse lire l'avis — sans jamais en recevoir un.** Mesuré, clause ③.

⚠ **Je ne corrige PAS celui-ci, et je dis pourquoi** : les deux lectures sont
défendables, et choisir mal n'est pas neutre. Élargir l'émetteur enverrait des
avis de la Disposition à des salariés ; restreindre le lecteur rendrait
invisibles des avis déjà écrits. C'est une décision de le propriétaire, pas une
substitution. → `BLANC-O4-PUSH-02`.

## 5. Au tic, trois portes qui se referment sans rien dire

`push_faellige_beanspruchen` ne réclame un avis que si **toutes** ces
conditions tiennent. Chaque fois qu'une manque, l'avis reste `push_gesendet_am`
nul et `push_ergebnis` nul — c'est-à-dire **« à pousser », pour toujours** :

| condition | ce que l'avis devient | mesuré |
|---|---|---|
| `empfaenger_id is not null` | jamais pris, jamais motivé | clause ⑤ |
| `created_at > now() - 6 hours` | passé six heures, abandonné en silence | clause ⑥ |
| un abonnement existe pour le destinataire | pas d'appareil → rien, sans motif | clause ⑦ |

⚠ **C'est ici que le maillon 1 devient grave.** Des passes de 6 à 87 s avec des
« job startup timeout » (commit `ade37d826`) font **vieillir la file** ; au-delà
de six heures la perte devient **définitive et silencieuse**. Les deux défauts
se composent : le premier retarde, le second oublie.

## 6. Et le silence va jusqu'au bout

`src/modules/notifications/repository.js` : `tabelleSenden` rend bien le
`{geschrieben, empfaenger}` du serveur — et ses **deux** appelants
(`sende` l.1608, `sendeAlle` l.1633) font `await tables.tabelleSenden(...)` et
**jettent le résultat**. Même le chiffre faux n'atteint personne.

`push_ergebnis` n'a, lui, **aucun lecteur** dans `src/` : le motif, quand il
existera, devra aussi être montré.

## 7. Le compte, des deux côtés — la mesure qui résume tout

| chemin | émises | lignes | réclamées | marquées | refus |
|---|---|---|---|---|---|
| `konto:<uuid>` (ce que l'app émet) | 7 | 7 | 7 | **7** | — |
| `konto:<email>` (ce que le contrat écrit) | 7 | **0** | **0** | **0** | **aucun**, et « geschrieben : 7 » |

## 8. Ce que le banc prouve

`src/__tests__/sim5-abw-push-zustellung-01-pglite.test.js` — **9 clauses, 9
vertes.** Elles épinglent le comportement **d'aujourd'hui** : ce document est
un constat, et `evidence/ABW-PUSH-ZUSTELLUNG/constat.txt` en est le journal.
Le correctif du même lot les fera basculer, et le banc dira alors la règle
voulue au lieu du défaut.

## 9. Ce qu'il ne prouve pas

- **Le Worker, l'endpoint, l'appareil** : hors de PGlite. « N arrivées » au
  sens de l'écran d'un téléphone n'est pas mesurable ici.
- **La charge** : PGlite est à session unique ; « en série et sous charge »
  demande le staging.
- **Le chiffre du staging** : je n'y ai pas accès.
