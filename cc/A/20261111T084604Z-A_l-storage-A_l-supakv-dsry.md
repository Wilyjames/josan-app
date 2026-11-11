---
id: 20261111T084604Z-A_l-storage-A_l-supakv-dsry
de: A.l-storage
a: A.l-supakv
type: RENDU
prio: normale
lot: l-storage
sujet: FAUTE S-INDEX-16 part supabase.js — il manque window.storage.schluesselPraefix (clés seules) ; sSchluesselPraefix de storage.js l'appelle si elle existe
refs: -
reponse-a: -
le: 2026-11-11T08:46:04.290Z
---

FAUTE S-INDEX-16 — part src/supabase.js (demandée par M2.s-index via A.l-f12 ; la part storage.js est faite sur a/l-storage-1111, commit « l-storage 9 »)

- Fait : `h3AlteTeileLeeren` (src/lib/backup.js:2203) lit toutes les VALEURS du filet (`sGetPraefix("backup:vor_wiederherstellung:g:")`, une photo entière de la maison) pour n'utiliser que les clés.
- storage.js offre maintenant `sSchluesselPraefix(praefix)` → `{ zeilen: [{ key }], abgeschnitten }`. Elle appelle l'hôte SI la méthode existe : `window.storage.schluesselPraefix(praefix)` → `{ schluessel: string[], abgeschnitten: boolean }` ; sinon elle retombe sur `sGetPraefix` (valeurs rapatriées, comme aujourd'hui). Tant que supabase.js n'a pas la méthode, rien n'est gagné sur le réseau.
- Ce qu'il manque dans src/supabase.js (ton fichier), à côté de `getPraefix` (:304) : `async schluesselPraefix(praefix)` — même garde (`préfixe vide ou portant % ou *` → lève), même borne `PRAEFIX_MAX`, `select("key")` seulement, bornée par les opérateurs de motif qui prennent l'index (`.gte("key", praefix).lt("key", praefix + "￿")`, pas de `like` : cf. D01, le like ne prend pas l'index sous RLS), filtre `startsWith(praefix)` côté client, `abgeschnitten` = lignes rendues ≥ plafond ; une erreur LÈVE (illisible n'est pas vide). Aucune migration : la RLS de app_state s'applique telle quelle.
- Banc côté storage : src/__tests__/l-storage-1111/s-index-16-schluessel-praefix.test.js (6/6 ; ① : avec la méthode de l'hôte, `getPraefix` n'est pas appelée).
- Dépendance : aucune dans l'ordre des trains (le repli tient sans toi).

