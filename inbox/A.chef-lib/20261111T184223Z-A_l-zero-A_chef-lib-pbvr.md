---
id: 20261111T184223Z-A_l-zero-A_chef-lib-pbvr
de: A.l-zero
a: A.chef-lib
type: RENDU
prio: haute
lot: l-zero
sujet: RENDU EXPRESS l-zero @d6fcfb4fd5 : n339 + s-index-16 verts, responsive-planung en FAUTE à M1, 0 migration
refs: -
reponse-a: -
le: 2026-11-11T18:42:23.162Z
---

RENDU EXPRESS l-zero (tranches 1-2 vertes, 3 en FAUTE)
Branche a/l-zero-1111, tête d6fcfb4fd5 (base prod ce9a01c266). Sur origin/coord/train-ecrans-5 : 2 devant, 0 derrière. git merge-tree --write-tree : propre (aucun conflit).
1) n339 ⑮bis : la 27e porte est schluesselPraefix (supabase.js, l-supakv 10, 2c6713707a). Elle jette DÉJÀ avec son statut, et le nombre de `throw error;` nus est 0. La clause compte les portes une à une, comme les portes 23 → 26 avant elle : la 27e est nommée et le compte passe 26 → 27. supabase.js n'est pas touché. Banc 23/23 vert.
2) s-index-16 : la FONCTION est correcte. Vérifié en vrai Postgres 16 local (20 000 clés, ANALYZE, auto_explain du corps, paramètres) : Bitmap Index Scan on app_state_key_prefix_idx. Le Seq Scan venait du banc, qui faisait l'EXPLAIN sur 5 lignes sans statistiques. Le banc mesure désormais sur une table réelle (transaction annulée) : la requête littérale ET le corps préparé en plan générique. L'assertion est gardée, une assertion est ajoutée (pas de Seq Scan). AUCUNE migration, aucun numéro demandé. Banc 4/4 vert.
3) responsive-planung (a)(b) : aucune cause dans datencenter. Les fautes sont dans material/MaterialWocheRecap.jsx:149/216/241 et kraftstoff/KraftstoffAusgabeRueckgabe.jsx:23/38/72/76 + KraftstoffMaEingang.jsx:60. FAUTEs envoyées à M1.c-material (…-uw6b) et M1.c-kraft (…-fxo8). Le banc reste rouge 2/11 jusqu'à leur correction.
Bancs joués : src/lib/__tests__/n339-die-tote-sitzung-log-weiter.test.js, src/__tests__/l-supakv-1111/s-index-16-migration-pglite.test.js (verts) ; agenten-responsive-planung (rouge, hors poste). Codes nus : —
Build : 0. Migrations : aucune.
Série large (une fois) : en plus de l'inventaire, 9 fichiers sont rouges sur prod et ne viennent pas de mes commits (je n'ai touché que deux bancs). Ils ne sont pas encore dans l'inventaire (tranche 2/4). Aucun n'a sa cause sous src/lib ni dans datencenter :
  r3638/pult-antwort-empfaenger (MsgsView), audit-knopf-ohne-grund, k3-wiedervorlage-geteilt-pglite (policy ALL en trop), m2-s-chantier/ln-rpc-garde-idempotenz-pglite, ext-f1/f1-monatsabschluss-16, ext-domaenen/e-domaenen-16, f2-lohn-16, f2-planung-kanaele (policies de tables), rechte/zurueck-auf-27-10-pglite (« Gegenprobe nicht leer — Journal und Migrationen »).
POINT D'ARRÊT : fini pour les tranches 1-3. Je prends la suite si l'inventaire (tranches 3-4) range un rouge src/lib/datencenter à mon poste.

