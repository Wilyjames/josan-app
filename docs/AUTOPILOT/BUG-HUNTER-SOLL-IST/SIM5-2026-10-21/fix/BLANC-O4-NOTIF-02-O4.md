# BLANC-O4-NOTIF-02 — une clef inventée n'apparie rien, et ne nomme personne

**O4 · branche `sim5/korrektur-o4` · 23.10.2026 · pour le TRAIN 4**
Banc : `src/__tests__/sim5-blanc-o4-notif-02-erfundene-quelle-pglite.test.js`
— **8 / 8**, migration mise de côté **4 rouges / 8**.
Preuves : `evidence/BLANC-O4-NOTIF-02/{rouge.txt,vert.txt}`.

> **Migration ÉCRITE, JAMAIS APPLIQUÉE.** Rien ne s'applique au train 4.

---

## 1. Le fait

`glocke_senden` portait, depuis `20261010110000` (l.169) et reprise telle
quelle par ma `20261022223000` :

```sql
if v_quelle is null then v_quelle := 'nx-' || gen_random_uuid()::text; end if;
```

Quand l'avis n'a pas d'identifiant, la fonction en **invente** un. Deux
conséquences, et la seconde est de mon fait.

**① L'appariement ne peut plus avoir lieu.** Le `on conflict (empfaenger_id,
quelle_id) where quelle_id is not null` juste en dessous ne trouve jamais
rien, puisque la clef est **fraîche à chaque émission**. Mesuré : **dix
émissions du même avis = dix lignes**. C'est le défaut de FZ-TUEV-DOPPELT sur
l'**autre** chemin d'écriture — `notification_upsert` a été corrigée
(`20261023000000`), celle-ci non.

**② Le refus nommait une chaîne que personne ne reconnaît, et c'est ma
ligne.** Mon maillon 3 a ajouté `v_ohne := v_ohne || v_quelle` pour qu'un avis
sans destinataire se **nomme** (X05 : « un refus ne se tait jamais »). Mais
quand l'id manque, ce qui partait dans `ohne_empfaenger` était le `nx-<uuid>`
inventé à la ligne d'avant : un refus qui parle, oui, mais dans une langue que
personne ne comprend. **Un refus illisible est à peine mieux qu'un refus
muet.**

---

## 2. Je m'étais trompé sur la porte à prendre

Au maillon 3 j'ai écrit que fermer cet écart demanderait « une colonne de clef
de sens (`sinn_schluessel`), donc une migration de **schéma** sur une table
vivante, pas un geste que je prends seul ».

**C'était faux.** La règle que j'avais **déjà écrite** pour
`notification_upsert` suffit : cesser d'inventer, laisser `quelle_id` à NULL —
le `on conflict` partiel l'ignore alors comme il est écrit pour le faire — et
porter l'idempotence sur **le sens**. Aucune colonne, aucun index, aucun
droit. La prudence était bonne, le diagnostic non.

---

## 3. Le correctif

`supabase/migrations/20261023002000_sim5_eine_erfundene_quelle_passt_zu_nichts.sql`
— 203 lignes, **écrite, jamais appliquée**, `glocke_senden` dérivée de **ma**
`20261022223000` (la définition courante, pas l'originale).

```sql
-- plus de clef inventée : quelle_id reste NULL
if v_quelle is null then
  perform 1 from public.notifications x
   where x.empfaenger_id = v_emp and x.quelle_id is null
     and x.typ = v_typ and x.titel = v_titel
     and x.text is not distinct from v_text
     and x.ziel is not distinct from v_ziel
     and x.gelesen_am is null and x.zurueckgezogen_am is null;
  if found then continue; end if;
end if;
...
v_ohne := v_ohne || coalesce(v_quelle, v_an || ' · ' || v_titel);
```

Trois variables (`v_typ`, `v_text`, `v_ziel`) sont **hissées** hors de
l'INSERT, parce que l'idempotence de sens doit les relire : le même calcul,
nommé une fois au lieu de deux.

**L'idempotence reste étroite, à dessein** : seul un avis **non lu et non
retiré** absorbe la réémission (clause ⑦). Un rappel déjà lu doit pouvoir
revenir, sinon l'idempotence deviendrait un bâillon.

**Ce que la migration ne réécrit pas :** `20261010110000` garde sa ligne.
L'histoire reste telle qu'elle fut, et le banc vérifie **les deux** — que le
code neuf n'invente plus, et que l'ancien porte toujours sa trace.

---

## 4. Paragraphe de manifeste

| | |
|---|---|
| **migration** | `20261023002000_sim5_eine_erfundene_quelle_passt_zu_nichts.sql` (203 l.) |
| **objet remplacé** | `public.glocke_senden(jsonb)` — dernière définition avant elle : `20261022223000` (la mienne) |
| **ce qu'elle change** | `quelle_id` reste NULL quand l'avis n'a pas d'identifiant ; l'idempotence porte alors sur `(empfaenger_id, typ, titel, text, ziel)` pour un avis non lu et non retiré ; `ohne_empfaenger` nomme l'adresse et le titre au lieu d'un `nx-<uuid>` |
| **ce qu'elle ne change pas** | un avis **qui porte** son identifiant s'apparie exactement comme avant ; aucune écriture n'est ajoutée ni retirée ; les quatre champs du retour gardent leur nom et leur sens |
| **rejouable deux fois** | **oui, mesuré** — `create or replace function`, et le banc `sim5-o4-migrationen-zweimal-pglite` la rejoue : 10/10, `pg_get_functiondef` identique entre les deux passages |
| **GRANT ?** | **non** — aucun `grant`, aucun `revoke` dans le fichier |
| **policy ?** | **non** — la liste complète de `pg_policies` est identique avant et après (clause ⑥ du banc du manifeste) |
| **droit de profil ?** | **non** — `pg_proc.proacl` et `prosecdef`, `pg_class.relacl` et `relrowsecurity`, et `pg_roles` sont identiques avant et après (clauses ④ ⑤ ⑦) |
| **retour en arrière** | rejouer `20261022223000` telle quelle : elle redéfinit `glocke_senden` dans son état d'avant, clef inventée comprise. Aucune donnée à défaire — la migration ne touche aucune ligne, seulement un corps de fonction. ⚠ Le retour en arrière **ramène les deux défauts** (dédoublement à chaque émission, et `ohne_empfaenger` illisible) : c'est normal pour un retour en arrière, mais il faut le savoir. |
| **train** | 4. Rien ne s'applique. |

---

## 5. Mesures

```
banc BLANC-O4-NOTIF-02        8 / 8 verts
migration mise de côté        4 ROUGES / 8  (① dix lignes, ① quelle_id,
                              ② le nx- illisible, et le garde de code)
banc du manifeste             10 / 10 — la SIXIÈME migration s'y ajoute,
                              rejouée deux fois, droits identiques
src/__tests__/*pglite*        13 fichiers / 161 tests — 161 verts
src/modules/notifications     37 fichiers / 439 tests — 439 verts
eslint                        0 erreur
gate-sweep                    673 portes / 4206 verts / 0 ROUGE / 3197 ohne / 69 ohneTor
```

La migration a été restaurée par `cmp` **octet pour octet** après le rouge.

**Honnêteté du banc :** la clause « un TEXTE différent est un autre avis »
passe **aussi** sans le correctif — avant, chaque émission créait une ligne de
toute façon. Elle garde le correctif contre un excès de zèle, elle ne mesure
pas le défaut. Ce sont les clauses ① et ② qui le mesurent.
