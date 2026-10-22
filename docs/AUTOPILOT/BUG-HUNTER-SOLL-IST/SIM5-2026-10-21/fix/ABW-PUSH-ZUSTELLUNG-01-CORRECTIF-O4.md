# ABW-PUSH-ZUSTELLUNG-01 — le correctif : le compte ferme, et aucun refus ne se tait

**O4 · 22.10.2026 · branche `sim5/korrektur-o4` · famille push A19, maillon 3**
Constat chiffré : `ABW-PUSH-ZUSTELLUNG-01-CONSTAT-O4.md`.

**Migration : `supabase/migrations/20261022223000_sim5_push_zustellung_zaehlt_und_nennt.sql`
— ÉCRITE, JAMAIS APPLIQUÉE.**

> **AUCUN DROIT N'EST TOUCHÉ** : pas un `grant`, pas un `revoke`, pas une
> policy, pas un rôle. Les trois fonctions gardent leur signature, leur
> volatilité, leur `security definer` et leur `search_path` ; les `grant`
> d'origine restent valides tels quels. Les trois corps sont **dérivés de leur
> source**, non réécrits.

---

## 1. Les trois changements, et ce que chacun répare

### ① `glocke_empfaenger` — les deux moitiés de l'adressage s'accordent

```sql
when p_an like 'konto:%' and substr(p_an, 7) <> '' then
  p.id::text = substr(p_an, 7)
  or (p.email is not null and lower(p.email) = lower(substr(p_an, 7)))
```

Le contrat écrit sur la colonne dit `konto:<email>` ; le lecteur
(`eigene_meldungs_kanaele`) émet bien l'email ; seul cet émetteur attendait un
uuid. **On accepte désormais les deux** : l'uuid (ce que l'app émet aujourd'hui
— rien ne casse) et l'email (ce que le contrat décrit — et qui ne trouvait
personne). `konto:` nu continue de ne rien trouver : c'est une faute
d'émetteur, et la clause ① le fige.

### ② `glocke_senden` — le champ « geschrieben » cesse de mentir

Avant, `v_geschr := v_geschr + 1` vivait **hors** de la boucle des
destinataires. Maintenant, les **trois sorts** d'un avis sont distingués :

```sql
if v_emp_n = 0 then
  v_ohne := v_ohne || v_quelle;      -- un refus ne se tait jamais (X05)
elsif v_zeilen > v_vor then
  v_geschr := v_geschr + 1;          -- écrit ou changé : ce que le nom dit
else
  v_unver := v_unver + 1;            -- réémis à l'identique : voulu, et dit
end if;
```

Le retour devient :

```
{ geschrieben, empfaenger, unveraendert, ohne_empfaenger: [ids] }
```

`geschrieben` et `empfaenger` **gardent leur nom et leur sens** ; deux champs
s'ajoutent, donc **aucun lecteur existant ne change de comportement**.

### ③ `push_faellige_beanspruchen` — ce qu'on ne réclamera jamais est dit

Un `update` est inséré **avant** la réclamation :

```sql
update public.notifications n
   set push_ergebnis = case
         when n.empfaenger_id is null then 'kein_empfaenger'
         when not exists (select 1 from public.push_subscriptions s
                           where s.profile_id = n.empfaenger_id) then 'verfallen_ohne_geraet'
         else 'verfallen' end
 where n.push_gesendet_am is null
   and n.push_ergebnis is null
   and n.zurueckgezogen_am is null
   and (n.empfaenger_id is null or n.created_at <= now() - interval '6 hours');
```

**Ce bloc n'ajoute que de la parole**, et c'est délibéré :

- `push_ergebnis` n'apparaît dans **aucune** condition de réclamation → **rien
  ne change de ce qui part ou ne part pas** ;
- `push_gesendet_am` reste intouché → la ligne **ne se fait pas passer pour
  envoyée** ;
- le garde `push_ergebnis is null` fait que chaque ligne n'est motivée
  **qu'une fois** ;
- un avis **frais** sans appareil n'est **pas** motivé : il n'est pas refusé,
  il attend — le motiver tout de suite serait mentir dans l'autre sens
  (clause ⑧) ;
- `verfallen_ohne_geraet` se distingue de `verfallen` **à dessein** : le
  premier est un problème d'**inscription** de l'appareil (maillon 4), le
  second un échec de **livraison**. Les confondre renverrait au mauvais
  maillon.

## 2. La mesure : le compte ferme des deux côtés

| chemin | émises | lignes | réclamées | marquées | refus nommés |
|---|---|---|---|---|---|
| `konto:<uuid>` | 7 | 7 | 7 | 7 | — |
| `konto:<email>` **avant** | 7 | **0** | **0** | **0** | **aucun**, et « geschrieben : 7 » |
| `konto:<email>` **après** | 7 | **7** | **7** | **7** | — |

Et un lot de trois dont deux adresses ne désignent personne rend
`geschrieben: 1` avec `ohne_empfaenger: ["n-perdu", "n-perdu-2"]` — **le refus
porte le nom de l'avis**.

## 3. Le banc, et la preuve qu'il mord

`src/__tests__/sim5-abw-push-zustellung-01-pglite.test.js` — **11 clauses, 11
vertes.**

**Migration écartée : 10 rouges / 1 verte.** La seule qui reste verte est la
clause ⑤ — l'asymétrie `dispo:<drole>`, que ce lot **ne corrige pas** (§4).
C'est exactement le résultat attendu : tout ce que le correctif répare rougit
sans lui, et ce qu'il laisse en place ne bouge pas.

Journaux : `evidence/ABW-PUSH-ZUSTELLUNG/{constat.txt,rouge.txt,vert.txt}`.

## 4. Ce que ce lot NE répare pas — nommé, pas tu

### `BLANC-O4-PUSH-02` — l'asymétrie `dispo:<drole>`

L'émetteur exige `role = 'disposition'` ; le lecteur accepte tout `role`
portant le drole. Un compte peut **se croire destinataire — et le prouver,
puisque la RLS lui laisse lire l'avis — sans jamais en recevoir un.**

Les deux lectures sont défendables et choisir mal n'est pas neutre : élargir
l'émetteur enverrait des avis de la Disposition à des salariés ; restreindre le
lecteur rendrait invisibles des avis déjà écrits. **Décision de Wilfrid.** La
clause ⑤ fige l'écart pour qu'elle se voie quand elle viendra.

### `BLANC-O4-PUSH-03` — la ligne déversée en `konto:<uuid>`

Elle reste **invisible à son propre destinataire** : la RLS ne reconnaît un
compte qu'à son email. Corriger cela voudrait dire toucher
`eigene_meldungs_kanaele`, lue par neuf policies — donc un **droit**, que mon
interdit me défend. Ce qui change : **elle n'est plus muette**
(`kein_empfaenger`).

### `BLANC-O4-PUSH-04` — le client ne montre encore rien

`tabelleSenden` rend bien le résultat du serveur, et ses **deux** appelants
(`repository.js`, `sende` l.1608 et `sendeAlle` l.1633) le **jettent** ;
`push_ergebnis` n'a **aucun lecteur** dans `src/`.

Le refus **existe et se nomme** désormais ; le **montrer** est une décision de
doctrine — la maison écrit « Un échec **JETTE** (doctrine B) » juste au-dessus
de `tabelleSenden`, et un avis qui n'a atteint personne est un échec. Mais
jeter après que le serveur a commité ses lignes ferait croire à l'émetteur que
**tout** a échoué, alors qu'une partie est passée. **Ma recommandation** : ne
pas jeter ; remonter `ohne_empfaenger` et l'afficher là où l'émetteur regarde
(« 2 avis n'ont atteint personne : <ids> »), et montrer `push_ergebnis` sur la
fiche d'un avis. Je ne prends pas cette décision à la place de Wilfrid.

## 5. Voisinage

- **17 bancs PGlite de la maison : tous verts** — ils chargent *toutes* les
  migrations, donc les trois nouvelles. En particulier
  `push-kette-uhr-pglite` (**31/31**), le banc maison de la chaîne push, et les
  trois `wortlaut-532-*` de la cloche (**19/19, 15/15, 15/15**).
- **`src/modules/notifications` : 439/439** sur 37 fichiers — la forme du
  retour de `glocke_senden` a changé, et rien ne s'en trouve mal.
- `npx eslint` : **0**.
- Gate Sweep : **673 portes / 4206 verts / 0 rouge / 3197 ohne / 69 ohneTor** —
  inchangé.

## 6. Ce qui vaudra preuve

Rien n'est appliqué. Au staging, après application par qui en porte le
périmètre :

1. émettre N avis à un compte abonné, et relire N lignes, N réclamations,
   N `push_gesendet_am` ;
2. émettre un avis à une adresse qui ne désigne personne, et lire son id dans
   `ohne_empfaenger` ;
3. compter les lignes `push_gesendet_am is null and push_ergebnis is null` de
   plus de six heures : elles doivent tomber à **zéro**, remplacées par des
   motifs.
