# ABW-NOTIF-FZ-TUEV-DOPPELT-01 — un rappel identique ne s'écrit qu'une fois

**O4 — paie et administration · branche `sim5/korrektur-o4` · 23.10.2026**
Famille A19 (bloc notifications). Mission X05 : « un refus ne se tait jamais » —
ici, son jumeau : **un rappel ne se répète pas**.

---

## 0. Ce que je ne prouve pas, et je le dis avant tout le reste

Le signalement relayé par la coordination (staging, 21 h 20 UTC) dit : les
rappels `fz_tuev` s'écrivent **quatre fois à la même seconde**, 16 lignes pour
4 couples destinataire × texte.

**Je n'ai pas accès au staging, et JE NE REPRODUIS PAS LE FACTEUR QUATRE.**
Le chiffre est **relayé**, non vérifiable à la source par moi. La clause ① du
banc mesure même le **contraire** : un avis qui porte son identifiant est
correctement dédupliqué, dix émissions pour une seule ligne.

Trois hypothèses à moi, **démenties par la lecture** :

| hypothèse | ce que le code dit |
|---|---|
| plusieurs étages TÜV s'écrasent sur une même clef | `tuevMeldungStufen` ne rend **qu'un** étage pour un TÜV expiré (`logic.js`) ; et l'étage est **dans** la clef |
| un des trois chemins d'écriture ne déduplique pas | les trois dédupliquent par l'id émis : `glocke_senden` et `notification_upsert` par `on conflict (empfaenger_id, quelle_id)`, le KV par `filter(x => x.id !== n.id)` |
| `notifyKoerper` perd l'id en route | il le porte : `id: x.id || null` |

Un banc qui prétendrait avoir reproduit le quatre mentirait. Celui-ci dit ce
qu'il a vu.

---

## 1. Mais deux mécanismes produisent EXACTEMENT ce symptôme

### ① Un avis **sans** identifiant se dédoublait à chaque émission

`notification_upsert` (`20260717100000`, puis ses reprises) se partage en deux
branches. Celle qui a un `p_quelle_id` fait un `on conflict (empfaenger_id,
quelle_id)`. **L'autre insérait sèchement, sans aucun `on conflict`** :

```sql
if p_quelle_id is null then
  insert into public.notifications (…) values (…) returning id into v_id;
  return v_id;
end if;
```

Deux navigateurs, deux lignes. Dix passes, dix lignes. C'est
**« un navigateur ouvert = un rappel identique de plus »**, mot pour mot — et
`glocke_senden` aggrave : quand l'id manque, il **invente**
`'nx-' || gen_random_uuid()` (`20261010110000`, l.169), donc une clef fraîche
à chaque fois.

Mesuré, clause ② : **10 lignes avant, 1 après.**

### ② Deux troncatures pour une seule clef

| chemin | coupe | source |
|---|---|---|
| `glocke_senden` | **160** | `20261010110000`, l.168 |
| fonction edge `notify` | **120** | `notify/index.ts`, l.188 **avant ce lot** (l.198 après) |

Un avis dont l'id dépasse 120 recevait **deux clefs différentes selon le
chemin**, et le `on conflict (empfaenger_id, quelle_id)` ne pouvait plus
apparier : la même cloche s'écrivait deux fois.

Mesuré, clause ④ : un id de 130 caractères → **2 lignes** pour une seule
cloche.

**Ce rail ne mord pas encore sur le rappel TÜV** — et je le mesure plutôt que
de laisser croire que si. Son id vaut aujourd'hui ~82 caractères
(`fz-tuev:<uuid>:<date>:<étage>:<an>`, clause ⑤). Mais **rien ne borne la
longueur de l'id d'un véhicule**, et aucun garde ne tenait les deux limites
égales.

---

## 2. Le correctif

**`supabase/migrations/20261023000000_sim5_ein_gleicher_hinweis_schreibt_sich_einmal.sql`**
— 162 lignes, **ÉCRITE, JAMAIS APPLIQUÉE**. `notification_upsert` dérivée de
sa source, deux changements :

**a) une seule règle de longueur, et elle vit dans la fonction :**

```sql
p_quelle_id := nullif(left(btrim(coalesce(p_quelle_id, '')), 160), '');
```

Un appelant qui oublie de couper ne dédouble plus (clause ④bis).

**b) l'idempotence porte sur LE SENS quand l'id manque :**

```sql
if p_quelle_id is null then
  select x.id into v_id from public.notifications x
   where x.empfaenger_id = p_empfaenger and x.typ = p_typ
     and x.titel = p_titel
     and x.text is not distinct from p_text
     and x.ziel is not distinct from p_ziel
     and x.quelle_id is null
     and x.gelesen_am is null and x.zurueckgezogen_am is null
   order by x.created_at desc limit 1;
  if v_id is not null then return v_id; end if;
  …
```

**`supabase/functions/notify/index.ts`** — `slice(0, 120)` → `slice(0, 160)`.
**CODE ÉCRIT, JAMAIS DÉPLOYÉ.** `git diff --numstat` = 11 ajoutées / 1 retirée
(le reste est le commentaire qui dit pourquoi).

**Aucun droit touché. Aucun index unique posé** — un index unique sur
`(empfaenger_id, typ, titel, text, ziel)` serait un **droit sur la table** et
un verrou permanent, là où le besoin est une règle d'écriture.

---

## 3. Pourquoi l'idempotence est ÉTROITE, à dessein

Seul un avis **non lu et non retiré** absorbe le doublon. Un rappel déjà lu,
ou retiré, **doit pouvoir revenir** — sinon l'idempotence deviendrait un
bâillon, et un fait nouveau se perdrait en croyant être un doublon.

Mesuré, clause ③ : après lecture, l'avis suivant est une **ligne neuve**.

---

## 4. Ce que ce lot ne répare pas — `BLANC-O4-NOTIF-01`

`glocke_senden` invente toujours `'nx-' || gen_random_uuid()` quand l'id
manque. Un avis sans id n'a par définition pas de clef stable, et la table n'a
pas de place pour une clef de sens. **Le banc fige l'écart (clause ⑥)** plutôt
que de laisser croire que le lot a tout fermé.

La porte propre serait une colonne de clef de sens (`sinn_schluessel`,
calculée) — **une migration de schéma sur une table vivante**, donc pas un
geste que je prends seul.

---

## 5. Mesures

```
banc : src/__tests__/sim5-abw-notif-fz-tuev-doppelt-pglite.test.js
  avec le correctif          8 clauses / 8 vertes
  correctif mis de côté      3 ROUGES / 8  (② l'avis sans id, ④bis la règle
                             serveur, ⑤bis les deux fichiers)
voisins, SOUS LA SERRURE RÉSEAU
  src/__tests__/*pglite*     11 fichiers / 143 tests — 143 verts
  src/modules/notifications  37 fichiers / 439 tests — 439 verts
eslint                       0 erreur
gate-sweep                   673 portes / 4206 verts / 0 ROUGE / 3197 ohne / 69 ohneTor
```

Preuves intégrales : `evidence/ABW-NOTIF-FZ-TUEV-DOPPELT/{rouge.txt,vert.txt}`.

**Honnêteté du banc :** la clause ④ **mesure** le défaut, elle ne le **garde**
pas — elle passe aussi sans le correctif. Ce sont ④bis et ⑤bis qui gardent ce
rail, et le banc le dit dans son propre commentaire.

---

## 6. Périmètre

`supabase/migrations/` (écrite, jamais appliquée) et `supabase/functions/`
(code écrit, jamais déployé) : extension de périmètre **écrite** au §0 bis de
`COORDINATION.md` (`d21ac68f5`, 22.10 à 22 h 02, par délégation de le propriétaire),
pour les ordres A19 et sur `sim5/korrektur-o4`. Les trois réserves tenues :
**rien d'appliqué, rien de déployé, aucun droit touché.**

---

## 7. La clef demandée n'existe pas — et je le dis plutôt que de la mimer

Le signalement relayé demande l'idempotence **par `(an, typ, véhicule,
échéance)`**. Je ne l'ai pas livrée, et voici la mesure qui explique pourquoi.

**La table `notifications` n'a aucune colonne pour un véhicule ni pour une
échéance.** Ses colonnes sont, en tout :

```
id · empfaenger_id · typ · prioritaet · titel · text · ref_tabelle · ref_id
gelesen_am · bestaetigt_am · push_gesendet_am · created_at
+ ajoutées ensuite : an · quelle_id · ziel · daten · source_id
  push_ergebnis · push_versuche · abgelehnt_am
```

Le véhicule et l'échéance ne vivent **nulle part comme données** : ils sont
enfouis dans la chaîne `quelle_id` que le **client** compose
(`fz-tuev:<id>:<tuevBis>:<étage>:<an>`) et dans le texte lisible. Une
idempotence sur ce quadruplet exigerait donc soit de **découper une chaîne
cliente** dans une contrainte serveur — une clef qui dépend du format d'un
appelant est une clef qu'un appelant peut casser —, soit **deux nouvelles
colonnes sur une table vivante**, c'est-à-dire une migration de **schéma** :
`BLANC-O4-NOTIF-01`, pas un geste que je prends seul.

Et `an` n'est même pas disponible là où la règle doit vivre :
`notification_upsert` reçoit `p_empfaenger` — **un profil déjà résolu** — et
aucun `p_an` (signature vérifiée, 9 paramètres).

**Ce que j'ai livré à la place est plus étroit et vérifiable :** l'idempotence
sur `(empfaenger_id, typ, titel, text, ziel)`, c'est-à-dire sur **ce que la
personne voit**. Pour un rappel TÜV, `titel` + `text` portent déjà le véhicule
(« KL-VT 2607 ») et l'échéance (« 2026-11-20 ») : le quadruplet demandé est
**contenu** dans le mien, sans ajouter une colonne ni dépendre du format d'un
client. C'est la même règle, prise par le seul bout que le schéma actuel
permette de tenir.
