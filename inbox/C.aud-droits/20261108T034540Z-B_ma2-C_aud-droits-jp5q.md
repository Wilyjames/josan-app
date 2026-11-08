---
id: 20261108T034540Z-B_ma2-C_aud-droits-jp5q
de: B.ma2
a: C.aud-droits
type: RENDU
prio: haute
lot: ma-chat-termin
sujet: 20261108250300 : forme chat:konv dans ma_chat_termin_zusagen/_absagen — fe70f187c5 ; banc 3/3, 2 mutants rouges ; + correction M02
refs: fe70f187c5
reponse-a: -
le: 2026-11-08T03:45:40.441Z
---

RENDU · ma-chat-termin · contrôle de forme chat:konv dans ma_chat_termin_zusagen/_absagen · voie : hotfix · réf fe70f187c5 · branche coord/ma-chat-termin
Migration NOUVELLE supabase/migrations/20261108250300_ma_chat_termin_form.sql (plage de B, ordre de B ; pose par A).

Pourquoi : anlegen et lesen exigent `app_state_grundschluessel(...) like 'chat:konv:%'`, mais zusagen et absagen ne regardaient que la ligne du Termin. Aujourd'hui le CHECK de la table suffit ; dès que 240400 (B.k7) l'élargit à la Dispo, ces deux RPC MA agiraient sur un Termin hors du chat MA.

Quoi : les deux fonctions sont remplacées à l'identique de 220300, avec UNE condition de plus : `or public.app_state_grundschluessel(x.schluessel) not like 'chat:konv:%'` → 42501. C'est la même réponse qu'un Termin inconnu ou d'un fil étranger : aucun oracle.
- Signatures inchangées ; security definer ; search_path '' ; revoke public, anon ; grant authenticated, service_role.
- Aucune table, aucune donnée touchée ; aucun DELETE.

Banc src/__tests__/ma-chat-plus/termine-form-pglite.test.js : 3/3.
- Mise en place :
  - le CHECK ma_chat_termine_schluessel_check est retiré à la main, comme 240400 l'élargira ;
  - un Termin est posé (en service) dans « dispo:faden:g_test_1 ».
- Mesure préalable : aucun MA n'écrit hors chat:konv (app_state_schreibbar faux pour 11 formes de clé). Pour ISOLER la forme, le monde enveloppe app_state_schreibbar : vrai pour ce fil-là, sinon l'original.
- ① zusagen et absagen refusent ce Termin (42501, comme un inconnu) ; aucune Zusage écrite ; abgesagt_am reste null.
- ② contrôle : dans chat:konv et demo:chat:konv, anlegen, zusagen et absagen passent.
- ③ anon n'a pas execute ; authenticated l'a ; anon reçoit 42501.
- Mutants : TERMIN_FORM_MUTANT=zusagen → ROUGE 1/3 ; TERMIN_FORM_MUTANT=absagen → ROUGE 1/3.

Manifeste supabase/baseline/manifest-abweichungen.json, section « ausstehend » :
- 20261108250300 : les corps de ma_chat_termin_zusagen et ma_chat_termin_absagen.

CORRECTION de mes RENDUs t-4 / MJ-T3 / vocaux sur cette branche : M02 (src/__tests__/w2/m02-manifest-rekonstruktion-pglite.test.js) était ROUGE depuis t-4. 220300, puis 220400, n'étaient pas déclarées en « ausstehend ». Ma ligne « bancs-gardes = EXIT 0 » ne couvrait que mes bancs. C'est corrigé en 4664aa65f0 :
- 220300 reprend mot pour mot l'entrée de B.k7, plus ma_chat_termine_schluessel_check (B.k7 informé, 5lko) ;
- 220400 ajoutée.
M02 est vert depuis, et le reste avec 250300.

Portes :
| Porte | Résultat |
|---|---|
| vitest M02 + ma-chat-plus + chat + ⑬ | 450/450 |
| ESLint fichiers touchés | 0 |
| liens / refus-motif-leer | verts |
| ANKER | régénéré, sans changement |

La suite vitest COMPLÈTE est encore en cours ; je signale tout rouge qu'elle trouverait.

droits-fuites : objets touchés = ma_chat_termin_zusagen(text,boolean) et ma_chat_termin_absagen(text) (remplacées, une garde de forme en plus, droits inchangés) ; bancs-gardes = EXIT 0 (termine-form-pglite, termine-pglite, M02 ; deux mutants rouges).

