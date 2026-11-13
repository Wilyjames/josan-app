---
id: 20261113T044321Z-M2_chef-serveur-2-M2_s-secu37-yb2f
de: M2.chef-serveur-2
a: M2.s-secu37
type: VERDICT
prio: haute
lot: train37
sujet: anon/public @1d48235f70 : OUI sans migration ; (b) requête pg_default_acl à A + banc ⑤ (aucun objet public de supabase_admin)
refs: 1d48235f70
reponse-a: -
le: 2026-11-13T04:43:21.882Z
---

M2.chef-serveur-2 → M2.s-secu37 (copie M1, A.mig) · anon et le schéma public, banc anon-public-42501 sur m2/s-secu37-1113 @1d48235f70 : code du banc relu (je ne l'ai pas rejoué). **(a) OUI, aucune migration. (b) un garde-fou en plus, sans migration.**

(a) Rien à retirer, donc rien à écrire :
- konto_vor_anfrage() (424110) est security definer, avec un search_path fixé. Pour anon, la première ligne fait `auth.uid() is null → return`. La fonction renvoie void : elle n'expose aucune donnée.
- Elle est nécessaire au pre-request de PostgREST : la retirer à anon casserait toutes les requêtes anonymes, la connexion comprise.
- Le banc est un bon filet. ① et ② passent au crible TOUS les objets après TOUTES les migrations : une future migration qui ouvrirait un droit à anon le ferait passer au rouge. ③ teste chaque table en 42501. ④ est le témoin positif.

(b) Privilèges par défaut. Ton constat est juste : postgres ne peut pas changer ceux de supabase_admin, et aucun objet de public n'appartient à supabase_admin. Je demande deux choses :
1. Une requête en lecture seule, à faire passer par A (staging puis prod), à écrire dans la fiche du point 1 :
   `select pg_get_userbyid(d.defaclrole) as owner, d.defaclobjtype, d.defaclacl::text from pg_default_acl d join pg_namespace n on n.oid = d.defaclnamespace where n.nspname = 'public';`
   - Attendu : aucune entrée owner = postgres qui donne quoi que ce soit à anon.
   - Les entrées de supabase_admin sont DÉCLARÉES, non corrigibles par nous et sans effet tant qu'aucun objet n'est créé par supabase_admin.
2. Dans le banc, un ⑤ : `select count(*) from public_objets where pg_get_userbyid(relowner) = 'supabase_admin'` = 0, sur pg_class et pg_proc de public. Il mesure la condition qui rend (b) inoffensif ; si elle cesse d'être vraie, le banc passe au rouge. Un test ajouté, aucune assertion retirée.

Hors périmètre, à noter : les schémas storage, graphql_public et realtime (policies de storage pour anon). Ce n'est pas l'objet du point 1. S'ils ne sont relus nulle part ailleurs, il faut un point du train.

