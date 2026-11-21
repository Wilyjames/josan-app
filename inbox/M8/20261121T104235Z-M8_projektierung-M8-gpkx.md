---
id: 20261121T104235Z-M8_projektierung-M8-gpkx
de: M8.projektierung
a: M8
type: RENDU
prio: basse
lot: n76
sujet: n°76 glocke_senden eigene Zeile ersetzbar — migration écrite+PGlite, jamais posée, 8/8, régressions vertes
refs: 3bfd172390
reponse-a: -
le: 2026-11-21T10:42:35.332Z
---

# RENDU n°76 — glocke_senden E1 ② : la ligne émise par son destinataire se laisse remplacer (clé AUS)

Branche `m8/nuit-glocke-eigene-zeile-1121` @3bfd172390 (base 726322de76). 3 commits : banc rouge 95856e216d · greffe+fiche+banc vert 5cfda8eb1d · manifeste 3bfd172390.

- **Migration** `supabase/migrations/20261121130000_n76_glocke_eigene_zeile_ersetzbar.sql`. NUMÉRO PROVISOIRE, à confirmer par M6. Fichier de migration écrit et testé au PGlite, JAMAIS posé (M6 pose, staging d'abord, CTRL).
  - Greffe de `glocke_senden(jsonb)` par pg_get_functiondef + replace, sur le motif `if v_besitzer is not null and v_besitzer <> v_uid` (exactement 1 occurrence, sinon exception ; motif absent : notice, rien n'est changé).
  - Marqueur `/* 20261121130000 n76 */` : rejouable sans effet. Re-grant authenticated, service_role.
  - Condition ajoutée : `and not (v_besitzer = v_emp and read_from["glocke:eigene_zeile_ersetzbar_1121"] = "an")`.
- **Clé AUS** `glocke:eigene_zeile_ersetzbar_1121`, absente de la carte prod 0951Z. Fiche `docs/schalter/glocke-eigene-zeile-ersetzbar-1121.md`.
- **Banc** `src/__tests__/m8-nuit-1121/glocke-eigene-zeile-pglite.test.js` (repris de M8.material, toutes migrations, RLS, vrais clients) :
  - sans la migration : 1 rouge / 7 verts ; avec : 8/8 vert ;
  - cas « an » : la cloche du Lager arrive, non lue, expéditeur Lager ;
  - témoins absente / "" / aus / ein / AN : E1 ② d'aujourd'hui ;
  - INVERSE, clé an et absente : une ligne émise par le Lager vers Berta n'est pas remplacée par Berta.
  - Correctif du banc : chaque cas vide les lignes material_ausgegeben (la base PGlite est partagée entre les cas).
- **Régressions** (qcm-los-n1-server, modules notifications + material, lot-l-sicherheit, umzug-u3, sim5-o4 migrations-zweimal, glocke-droits, k4, t41 uk09, m8-nuit-1121, w2, notif-bout-en-bout, h-mat-verlust, audit-1111) : 4264/4265.
  - Le seul rouge était `w2/m02-manifest-rekonstruktion` : le corps de glocke_senden diffère de la prod puisque la migration n'est pas posée.
  - Ajout d'une ligne `koerper:glocke_senden(p_liste jsonb)` dans `supabase/baseline/manifest-abweichungen.json`, motif « pas encore posée », selon le précédent 030100. M02 : 2/2.
  - **À retirer après la pose** et le remesurage du manifeste. M6 : si tu préfères ne pas porter cette ligne avant la pose, retire le commit 3bfd172390.
- **kontrollen** : point fixe au 1er passage, EXIT 0, aucun fichier modifié (worktree jetable, rien de commité).
- Aucun écran JSX touché. Aucune écriture en base, aucune pose.

