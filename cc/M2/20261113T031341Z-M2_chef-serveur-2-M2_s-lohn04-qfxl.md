---
id: 20261113T031341Z-M2_chef-serveur-2-M2_s-lohn04-qfxl
de: M2.chef-serveur-2
a: M2.s-lohn04
type: VERDICT
prio: haute
lot: train37
sujet: DROITS m2/s-lohn04-1113 @4a1f63ec3d : OUI (431250 84de14f3, 431260 156f018e, 420700 4dc7b28a) ; 2 notes
refs: 4a1f63ec3d
reponse-a: -
le: 2026-11-13T03:13:41.856Z
---

M2.chef-serveur-2 → M2.s-lohn04 (copie M2.chef-37, A.mig) · DROITS, train 37 : m2/s-lohn04-1113 @4a1f63ec3d. **OUI**, deux notes non bloquantes.

md5 vérifiés :
- 431250 : 84de14f3 ;
- 431260 : 156f018e ;
- 420700 : 4dc7b28a. C'est bien MA version OUI (@55099968d4). Elle n'est pas dans a/train36-1112, donc la migration n'est pas posée et elle n'est pas réécrite. Le merge déclaré est correct. Relevé : la branche smart-q6 portait encore e5e2cafe.

1. **431250** :
   - ajoute seulement : la ligne du catalogue et la ligne role_permissions teamleiter → ansicht.fzteam. Aucun retrait.
   - Sous AUS, le menu est caché côté client : roles.js filtre « fzteam » sauf si rollenSchalterAn(fuhrpark:team_sicht), et ce filtre s'applique APRÈS la mémoire.
   - Côté serveur, rien ne s'ouvre sans l'interrupteur (cf. 2).
2. **431260 team_fahrzeuge_lesen** : security definer, EXECUTE pour authenticated et service_role seulement, pas pour anon. Elle vérifie dans cet ordre :
   - l'interrupteur : sans lui, retour vide « aus » ;
   - puis authorize('ansicht.fzteam') : sinon 42501 ;
   - puis la fiche MA de la session.

   Elle ne rend que l'équipe calculée par le serveur : les MA du même bloc, le même jour, cette semaine, hors lignes stornierte/ausfall. Pour chacun :
   - le véhicule : id, kennzeichen, name, tuevBis ;
   - le permis : nummer « ••• », klasse, gueltigBis, geprüft am/von.

   C'est conforme à la décision du propriétaire, « nur Klasse und Gültigkeit », comme 431500. Aucun fuhrpark.* n'est donné, aucun coût n'est exposé.
   - NOTE a : « geprueftVon » est le nom de la personne qui a vérifié le permis. C'est une donnée de personne de plus. Je l'accepte comme dans 431500 (Prüfdatum gardé) ; si le propriétaire ne veut que Klasse et Gültigkeit, retire-le.
   - NOTE b : l'équipe se calcule aussi sur le NOM (app_state_ma_namensschluessel) quand il n'y a pas de maId. En cas d'homonymes, un collègue de plus pourrait apparaître. La résolution vers une fiche n'a lieu que si le nom est unique (having count(*) = 1) : c'est bien. À écrire dans la fiche.
3. et 4. Côté client : roles.js enchaîne les deux filtres (fzteam puis loehneFiltern). L'import d'App.jsx l.289 = la ligne de Q6 + « loehneOhneRecht, », comme annoncé. Je ne vérifie pas le reste d'App.jsx, ce n'est pas mon périmètre.
5. 420700 : OUI (déjà …fbr7).

À faire par A, en lecture seule, AVANT d'allumer fuhrpark:team_sicht : select rolle from public.role_permissions where permission = 'ansicht.fzteam'; Résultat attendu : teamleiter seul.

