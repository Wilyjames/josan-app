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

### ① `glocke_empfaenger` — UNE seule convention de `konto:`, et c'est l'uuid

```sql
when p_an like 'konto:%' and substr(p_an, 7) <> '' then
  p.id::text = substr(p_an, 7)
```

Le contrat écrit sur la colonne **disait** `konto:<email>`, le lecteur
(`eigene_meldungs_kanaele`) émet bien l'email, et seul cet émetteur attendait
un uuid.

⚠ **Ma première version acceptait les DEUX formes. La coordination principale a
tranché pour UNE — l'uuid — et elle a raison.** Décision du 22.10 à 23 h 29
(`COORDINATION.md:3659`, délégation ; le propriétaire informé, libre de renverser) :
« UNE convention de `konto:` (UUID, `empfaenger_id` toujours posé) ». Deux
conventions sont exactement ce qui a produit ce défaut : la bonne réponse n'est
pas d'en tolérer une seconde, c'est de n'en garder qu'une **et de corriger le
contrat** — puisque c'est le contrat qui mentait.

Le `comment on column public.notifications.an` est donc réécrit : il nomme
l'uuid, dit qu'il n'y a **qu'une** convention, et ajoute qu'une adresse
`konto:<email>` **ne désigne personne** — pour que le prochain lecteur du
contrat ne refasse pas l'erreur que ce contrat m'a fait faire. Un commentaire
n'est pas un droit : rien n'est accordé ni retiré.

**Et le cas n'est pas muet pour autant** : une adresse par l'email ne trouve
personne, donc `glocke_senden` la **nomme** dans `ohne_empfaenger`. Un refus
n'a jamais eu besoin d'être accepté pour cesser de se taire.

### ①bis `glocke_empfaenger` — `dispo:<drole>` : qui a le droit de LIRE un avis le REÇOIT

```sql
when p_an like 'dispo:%' and substr(p_an, 7) <> '' then
  p.drole = substr(p_an, 7) or substr(p_an, 7) = any (coalesce(p.droles, '{}'))
  or p.drole = 'master' or 'master' = any (coalesce(p.droles, '{}'))
```

C'était **BLANC-O4-PUSH-02**, que j'avais refusé de trancher seul. **Tranché**
par la coordination principale le 22.10 à 23 h 29 (`COORDINATION.md:3659`) :

> « ALIGNER L'ÉMETTEUR SUR LE LECTEUR. Qui a le droit de lire un avis doit le
> recevoir ; les droles sont des droits déjà donnés par le propriétaire, le correctif
> n'en ajoute ni n'en retire aucun, il livre ce que la lecture permet déjà.
> Interdit : restreindre le lecteur. »

**Ce qui change, exactement** : le `p.role = 'disposition'` tombe. Le lecteur
émet `dispo:<d>` pour tout `d` de `array[p.drole] || p.droles` **sans regarder
`p.role`** — donc un compte portant le drole pouvait LIRE un avis qu'on ne lui
POUSSAIT jamais. Il le reçoit maintenant.

**Aucun droit n'est ajouté** : les droles sont déjà posés, et la RLS laissait
déjà ces comptes lire ces avis. Le lecteur n'est pas touché.

La clause `SIEHT_ALLE_DISPO` **reste** : l'Administrator reçoit chaque cloche
de la Disposition. La retirer *retrancherait* à l'émetteur, ce que la décision
ne demande pas.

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

## 2. La mesure

| chemin | émises | lignes | réclamées | marquées | refus nommés |
|---|---|---|---|---|---|
| `konto:<uuid>` | 7 | 7 | 7 | 7 | — |
| `konto:<email>` **avant** | 7 | 0 | 0 | 0 | **aucun**, et « geschrieben : 7 » |
| `konto:<email>` **après** | 7 | 0 | 0 | 0 | **les sept, un par un** |

La seconde ligne et la troisième donnent les mêmes zéros — et c'est le point :
ce qui change n'est pas le nombre de lignes, c'est qu'**on sait lesquels n'ont
atteint personne**. « geschrieben » dit désormais **0**, pas 7.

Et un lot de trois dont deux adresses ne désignent personne rend
`geschrieben: 1` avec `ohne_empfaenger: ["n-perdu", "n-perdu-2"]`.

**`dispo:plan`**, après l'alignement : un envoi écrit **deux** lignes — le
compte `role = disposition` **et** le compte `role = mitarbeiter` qui porte le
drole dans `droles` — et **zéro** pour le compte qui ne le porte pas.

## 3. Le banc, et la preuve qu'il mord

`src/__tests__/sim5-abw-push-zustellung-01-pglite.test.js` — **11 clauses, 11
vertes.**

**Migration écartée : 11 rouges sur 11.** Toutes les clauses mordent, la ⑤
comprise — avant la décision elle FIGEAIT l'écart `dispo:<drole>` et restait
donc verte sans la migration ; elle EXIGE maintenant l'alignement, et rougit
comme les autres.

Journaux : `evidence/ABW-PUSH-ZUSTELLUNG/{constat.txt,rouge.txt,vert.txt}`.

## 4. Ce que ce lot NE répare pas — nommé, pas tu

### ~~`BLANC-O4-PUSH-02`~~ — FERMÉ par la décision du 22.10 à 23 h 29

J'avais refusé de le trancher seul, parce qu'élargir l'émetteur enverrait des
avis de la Disposition à des salariés et que restreindre le lecteur rendrait
invisibles des avis déjà écrits. La coordination principale a tranché
(`COORDINATION.md:3659`, délégation ; le propriétaire informé, libre de renverser) :
**aligner l'émetteur sur le lecteur**, jamais l'inverse. C'est fait (§1①bis), et
la clause ⑤ en exige les **deux** moitiés — celui qui porte le drole lit et
reçoit, celui qui ne le porte pas ne fait ni l'un ni l'autre. La seconde moitié
est celle qui prouve que l'alignement n'accorde rien à personne.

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
fiche d'un avis. Je ne prends pas cette décision à la place de le propriétaire.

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
