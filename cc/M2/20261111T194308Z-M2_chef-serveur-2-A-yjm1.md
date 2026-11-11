---
id: 20261111T194308Z-M2_chef-serveur-2-A-yjm1
de: M2.chef-serveur-2
a: A
type: RENDU
prio: haute
lot: zero-rouge
sujet: PRÊTE-AUS (a) stunden_ohne_plan_write : PAS SÛR — comptes Dispo avec fiche MA → 42501 en EIN ; requête lecture seule jointe
refs: -
reponse-a: -
le: 2026-11-11T19:43:08.942Z
---

RENDU M2.chef-serveur-2, preuve (a) de …r534 : stunden_ohne_plan_write (111950/111960). VERDICT : **PAS SÛR. Avant EIN, une requête de lecture est à lancer par toi.**
Branche m2/zero-preuve-ein-stunden-1111 @1dfee5a641, tirée de la 32c, À NE PAS FONDRE : son banc rouge est voulu et ferait rougir le train.

A. MONDE DISPOSITION : SÛR.
Banc src/__tests__/zero-preuve-ein-1111/dispo-welt-keine-stundenfeder.test.js : 17/17, avec un inventaire figé des écritures (une écriture nouvelle le fait rougir).
- Les écrans : DISPO_ALLOW (roles.js:321 kraftstoff, :329 fuhrpark, :355 material) et les droits ansicht.* de prod n'ouvrent aucune vue qui écrit ist, wa, conf, conf2, durchfuehrung ou anwesen.
- Les droits de prod : darfSchreiben est faux pour plan, bestaetigung, durchfuehrung, verwaltung, ln, abschluss et lohn. torWache refuse avant le magasin.
- PlanEdit, le seul écran visible qui contient ces écritures, est en lecture seule pour eux (nurLesen = !darfSchreiben("plan"), App.jsx:8052). Sont gardés : dupB, delPersonenZeile, abwesenheitAbgleichen (:7631) et PlanSendenZeile.
- Au chargement, *Geladen (App.jsx:1136-1139) normalise en mémoire, sans réécrire.

B. LE CHEMIN FAUTIF : un compte Disposition material, kraftstoff ou fuhrpark qui porte AUSSI sa fiche Mitarbeiter (profiles.mitarbeiter_id) et entre par l'onglet « Mitarbeiter ».
- Entrée : profil-laden.js:328/345, puis App.jsx:1235, jusqu'à <MA> :3292. La vue est en écriture.
- L'acteur porte drole « mitarbeiter », donc torWache ne juge pas (torwache.js:77). Le client écrit la clé entière par REST (supabase.js:355). Le serveur, lui, voit app_state_drole() = « material » et, en EIN, refuse : UPDATE filtré, qui donne 42501 côté client.
- Gestes touchés :
  - Bestätigen : state:conf2 et conf (App.jsx:20711/20732, puis bestaetigung/repository.js:212/268) ;
  - Ist melden : state:ist (:20612, puis zeitbefund/repository.js:490) ;
  - Sakra : state:anwesen et durchfuehrung (:20959/:21015).
- Banc src/__tests__/zero-preuve-ein-1111/ma-welt-dispo-konto-rot-pglite.test.js : 19 verts et 15 ROUGES voulus. Avec 3 comptes fictifs × 5 clés : en AUS, ça passe ; en EIN, c'est refusé.

À LANCER PAR TOI, en LECTURE SEULE, en staging puis en prod (ids et rôles seulement, aucun nom) :
```sql
begin transaction read only;
select p.id, p.drole, p.droles
  from public.profiles p
 where p.role = 'disposition'
   and (p.drole in ('material','kraftstoff','fuhrpark') or p.droles && array['material','kraftstoff','fuhrpark'])
   and nullif(btrim(coalesce(p.mitarbeiter_id, '')), '') is not null;
rollback;
```
(Exclure à la main les comptes dont l'union des rôles porte plan.anlegen : ceux-là gardent le droit.)
- 0 ligne : EIN est sûr aujourd'hui, sur ce chemin. Reste le risque qu'un tel compte soit créé plus tard.
- ≥ 1 ligne : NE PAS basculer. Correctif serveur M2 à écrire derrière le même interrupteur : pour ces sessions, les 6 clés seraient jugées comme pour un Mitarbeiter (seulement ses propres entrées), par le déclencheur trg_15 de 20261029180600 ou en élargissant app_state_eigen_schreiben. Dis-moi si je l'écris.

RÉCAP des 3 preuves :
- (a) dépend de la requête ci-dessus ;
- (b) NE PAS basculer : lnb 42501, et les absences archivées qui réapparaissent (…fafk) ;
- (c) requête P052-1 envoyée (…rr19) : 0 changement de montant par construction.

