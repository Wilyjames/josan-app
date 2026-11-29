# NK : le rang calculé sur la part du Mitarbeiter se double (options de correctif, non codées)

Branche du banc : `m9/nk-rang-mitarbeiter`, base `e877f44923`.
Banc : `src/lib/audit/__tests__/nk-rang-mitarbeiter-kollision-pglite.test.js` (12 CONSTAT, 1 `it.fails` ATTENDU). Le banc joue le vrai client sur PGlite, avec toutes les migrations.

## Le défaut, tel que le banc le mesure

- Le calcul, `nichtkonformitaeten.js:536` et `:590` : `alt.length + 1`, où `alt` vient de `sGet(NK_KEY)`.
- Pour une session Mitarbeiter, `sGet` rend SA part :
  - `kvEigen.js:46` met `state:nichtkonformitaeten` dans EIGEN_SCHLUESSEL ;
  - `supabase.js:211-228` lit la part ;
  - `app_state_eigen_lesen` appelle `app_state_ma_kvd_nk_sicht`, posée en `20261108100300:102` et redéfinie en `20261113432270:244`.
  - Le rang vaut donc « SON compte + 1 ». Deux MA qui ont le même nombre de NK, et qui signalent le même jour de Berlin, tirent le même id. La collision vaut aussi contre un dossier de la Dispo (même jour, même rang).
- Le serveur ne fusionne PAS les deux dossiers en deux entrées. Voici ce qu'il fait :
  - `app_state_eigen_schreiben` (`20261029180600:852`) appelle `app_state_ma_einblenden` (greffe S-PAIE-06, `20261111420100:85` : « caché mais renvoyé avec la même id → la valeur renvoyée »). La fiche neuve de B prend donc la PLACE du dossier caché de A.
  - Puis trg_15 (`20261027035900:496` et la règle de `20261027050000:661`) répond 42501 : `Eintrag NK-…: ziel: dieser Teil wird hier nicht verändert`.
  - La Meldung de B n'entre pas au registre. Côté client, d'après le code (non mesuré au banc), elle reste dans la file comme `verweigert`, retenue (`storage.js:16` et `:20`). Elle se refusera à chaque nouvel essai.
- Sous le levier documenté `app_state_ma_schalter.scharf = false` (`20261027035900:49`), la naissance de B ÉCRASE le dossier de A. La cloche de B, `nk:<id>:<profil>`, remplace aussi celle de A (`notifications/repository.js:991`).
- Si un doublon entre quand même au registre (restauration `sicherung`, écriture de service, levier) :
  - `aendern` touche toujours le premier (`nichtkonformitaeten.js:1073`, `find` par id) ;
  - l'écran passe `n.id` (`NkRegister.jsx:593`) et utilise `key={n.id}` (`:287`), avec un panneau commun (`:288`) ;
  - le miroir `qm_kv_eintraege` garde une seule ligne (`kv_spiegel_teile`, `distinct on (x.i)`, `20261103176500:153`).
- Le commentaire de `nichtkonformitaeten.js:590` (« le rang est global […] : aucune collision ») est FAUX pour une session MA.

Aucun parse du format `NK-AAAAMMJJ-NNNN` n'a été trouvé :
- le grep de src (hors tests) ne trouve que le producteur, l.590 ;
- le grep de supabase/migrations : rien ;
- la regex de `auditMappe.js:414` ne lit que les `AM-`.

Les ids dérivés composent l'id NK comme une chaîne opaque :
- `${n.id}-M01` (l.706) et `${n.id}-E01` (l.924) ;
- les cloches `nk:${n.id}…` (l.511, 605, 651, 681, 733, 837, 890) ;
- le Verlauf `ref`.

---

## (A) Front seul : un suffixe qui ne peut pas collisionner entre sessions

**Geste.** À la l.590, quand la session ne voit pas le registre entier, on accroche à l'id un fragment de la `sid` déjà née sur la même ligne (`neueElementSid()`, uuid). Le précédent de la maison est `elementSid.js:185` (`idsEntkollidieren`) : `${id}~${kern.slice(0, 8)}`, soit `NK-20261129-0001~1a2b3c4d`. Le rang local reste devant, et le suffixe tranche.

Deux façons de détecter « ne voit pas tout » :
- (A1) la porte du magasin le sait déjà : la clé a été « lue en part » pour ce compte (`supabase.js:224`, `alsTeilGelesen(key)`) ;
- (A2) l'acteur n'est pas un profil Dispo (`!istProfil(rolle)`, `roles.js`, comme `torwache.js:77`).

A1 est plus exacte, parce qu'elle suit la lecture réelle. A2 ne dépend pas du magasin, mais un MA sans `drole` y échappe.

Variante (A3) : le suffixe pour TOUS les nouveaux ids. Le format est uniforme et aucune détection n'est nécessaire, mais tous les ids neufs de la Dispo changent de forme sans besoin.

**Avantages**
- Aucune migration, aucun droit, aucune table.
- Fonctionne hors ligne : la `sid` naît sur l'appareil, et la file rejoue la même fiche.
- Ne touche ni `einblenden` (fonction partagée par des clés de paie : hors champ) ni trg_15.
- Une ligne et un commentaire de fin de ligne (convention maison). L'import, s'il en faut un (`istProfil` est déjà importable via `../roles.js`, et `darfSchreiben` est déjà importé l.58), se met en fin de ligne d'import.
- Le banc existant bascule : `it.fails` ATTENDU devient `it`.

**Risques**
- Le numéro visible n'est plus une suite : deux `-0001` le même jour, distingués par le suffixe. Un auditeur DB qui lit « NK-20261129-0001~1a2b3c4d » et « NK-20261129-0001~9f8e7d6c » voit deux dossiers distincts, mais pas une numérotation continue.
- Les PWA en cache gardent l'ancien calcul jusqu'à leur mise à jour. Le filet reste le refus 42501 de trg_15 (pas de perte sous `scharf = true`, mais la Meldung est retenue dans la file).
- Le séparateur `~` doit rester hors de `:`, qui sépare les ids de cloche (`nk-massnahme:${n.id}:${m.id}`). `~` convient.
- Un id plus long dans l'écran (`NkRegister.jsx:324`, `data-nk`) et dans `AuditParcours.jsx:572` (`· ${nk.id}`) : vérifier le retour à la ligne (capture Chromium si l'affichage change).

**Fichiers touchés**
- `src/lib/audit/nichtkonformitaeten.js:590` ;
- le banc de cette branche (ATTENDU devient vert) ;
- pour A1, une lecture de `window.storage.alsTeilGelesen`, tolérante si absente : en démo ou en local, l'ancien format.

**Ids existants** : aucun n'est réécrit. Seules les naissances suivantes portent le suffixe.

---

## (B) Numéro donné par le serveur (`nummer_ziehen`, sur le modèle de l'AM)

**Ce qui existe**
- `20261111107000` pose `nummern_domaenen`, `nummern_zaehler`, `nummern_vergaben` et `nummer_ziehen(domaine, zone, plancher, demande)` : SECURITY DEFINER, `search_path = public, pg_temp`, interrupteur `read_from["nummern_server"] = "ein"`.
- Les domaines admis sont `lohnklaerung`, `nachtrag`, `auditmappe` (l.81-85), plus `akte` et `dokumentation` (`20261111107100:19-22`). **Pas de domaine `nichtkonformitaet`** (banc ④bis : `{ok:false, grund:"unbekannt"}`).
- Le client est `serverNummer.js:69` (`nummerZiehen`, ne jette jamais, `null` → repli local). L'AM l'appelle par `auditMappe.js:415-419` (`mappeLaufVergeben`, plancher = `mappeLaufBoden` = max(compte, suffixe vu)) et `:189`.

**L'obstacle, mesuré (banc ④bis)** : `nummer_ziehen` exige `app_state_schreibbar(schluessel)` (`20261111107000:128`). Pour la session Mitarbeiter, `app_state_schreibbar('state:nichtkonformitaeten')` est FAUX : il écrit par sa part, jugé par trg_15, pas par la matrice. Inscrire le seul domaine donnerait donc 42501 au MA, `nummerZiehen` rendrait `null`, et le MA retomberait sur le calcul local. Le défaut resterait entier pour exactement les sessions concernées.

**La migration qu'il faudrait (DÉCRITE, NON ÉCRITE)**
- Nom : `2026113xxxxxxx_nk_nummer_ziehen.sql`. Rejouable, sans DELETE ni DROP.
1. `insert into public.nummern_domaenen (domaene, schluessel, bereich_form) values ('nichtkonformitaet', 'state:nichtkonformitaeten', '^$') on conflict (domaene) do nothing;` (une suite unique : le jour reste dans le préfixe, et le numéro est global, comme le rang d'aujourd'hui).
2. Une fonction NEUVE `public.nk_nummer_ziehen(p_anfrage text) returns jsonb` :
   - `language plpgsql security definer set search_path = public, pg_temp` ;
   - elle admet la session si `app_state_schreibbar('state:nichtkonformitaeten')` OU si (`app_state_ma_sitzung()` et une ligne `app_state_ma_schreibregel` `scharf` pour la clé). C'est le droit de SIGNALER que le MA a déjà (règle `neu: name:erfasstVon`), pas un droit sur le contenu ;
   - elle calcule le PLANCHER côté serveur, sur la valeur ENTIÈRE de `app_state` : max(longueur, suffixe `^NK-\d{8}-(\d{1,7})`). Le plancher envoyé par un MA ne vaut rien, puisqu'il ne voit que sa part ;
   - elle prend le verrou du compteur et écrit dans le journal, comme `nummer_ziehen`. Elle ne peut pas lui déléguer : sous SECURITY DEFINER, `auth.uid()` reste celui de l'appelant, et `app_state_schreibbar` le refuserait encore ;
   - elle rend seulement `{ok, nummer}` ;
   - un sous-interrupteur `read_from["nummern_server.nichtkonformitaet"] = "ein"`, AUS par défaut, en plus de `nummern_server`. Si `nummern_server` est déjà EIN en prod pour l'AM, le domaine NK ne doit pas s'allumer au déploiement ;
   - `revoke all … from public, anon; grant execute … to authenticated, service_role;` : c'est un **droit d'exécution neuf**, qui laisse une session MA consommer un numéro. À faire trancher par le propriétaire.
3. L'inverse `supabase/rollback/2026113xxxxxxx_nk_nummer_ziehen_inverse.sql`, sans DELETE ni DROP :
   - `update public.app_config set value = value - 'nummern_server.nichtkonformitaet' where key = 'read_from';`
   - `revoke execute on function public.nk_nummer_ziehen(text) from authenticated;`
   - la ligne de domaine et les compteurs RESTENT (inertes, référencés par la FK `nummern_zaehler`).
- Variante B' : redéfinir `nummer_ziehen` pour admettre les sessions MA sur certains domaines. Elle touche une fonction commune à `lohnklaerung` (paie) : **à écarter**.

**Client (B)**
- `nichtkonformitaeten.js:590` attend `nkLaufVergeben(alle)`, modelée sur `mappeLaufVergeben` et posée en fin de fichier ;
- `serverNummer.js` : un nom de RPC paramétrable, ou une porte dédiée ;
- repli local = l'ancien calcul. **Le défaut reste hors ligne, sur une PWA ancienne, et pendant que l'interrupteur est AUS.**

**Avantages** : une suite continue et lisible (`NK-AAAAMMJJ-NNNN`, format inchangé), unique en ligne quel que soit le profil.

**Risques**
- Une migration, une fonction SECURITY DEFINER qui lit la valeur entière, et un droit d'exécution neuf pour le MA.
- **Oracle** : le numéro rendu révèle au MA le volume global des NK. Deux Meldungen successives montrent l'activité des autres. Sous G20 AN, « neuf » et « complété » consomment pareil un numéro, mais le saut trahit des dossiers invisibles. C'est contraire à la ligne « PAS D'ORACLE » tenue en 20261113432270, et à faire trancher.
- Des trous si la fiche n'est jamais écrite (docs/schalter/nummern-server.md:14).

**Fichiers touchés** : la migration, l'inverse, `nichtkonformitaeten.js` (l.590 et la fin du fichier), `serverNummer.js`, `docs/schalter/…`, un banc PGlite.

**Ids existants** : aucun n'est réécrit. Le plancher serveur part après le plus haut existant.

---

## (C) Autres pistes examinées

- **(C1) Fusion serveur par `sid`** : faire distinguer à `app_state_ma_einblenden` et au juge trg_15 (`distinct on` par id, `20261027035900:502-509`) deux éléments de même id et de `sid` différentes. Ces fonctions sont communes à toutes les clés « à part », dont des clés de paie (S-PAIE-06). **Écartée** : hors champ (paie) et trop large. En plus, elle ferait ENTRER des doublons d'id au registre, avec les défauts de lecture du banc ④.
- **(C2) Déclencheur NK dédié avant trg_15**, sur le modèle de trg_14 G20. Il repère « même id, `sid` différente, entrée ancienne invisible pour ce MA », remet le dossier de A et ajoute celui de B sous un id renommé (`~sid8` ou rang global).
  - Il faut une migration.
  - L'id du serveur diverge de celui que le client a déjà utilisé pour sa cloche (`nk:<id>:…`, qui remplace la cloche de A) et pour son Verlauf.
  - Le renommage est lui-même un oracle (« un autre dossier porte ce rang aujourd'hui »).
  - Il ne vaut qu'en filet, derrière (A).

---

## Recommandation

**(A1) maintenant** : le suffixe `~<8 hex de la sid>`, posé par le client à la l.590 seulement quand la clé a été lue en part, et dans le même geste le commentaire faux de la l.590 corrigé.
- C'est sans migration, sans droit neuf et sans oracle, et cela tient hors ligne.
- C'est la convention que `idsEntkollidieren` (LOT C) applique déjà aux naissances en double.
- Les ids existants restent tels quels, et la Dispo garde `NK-AAAAMMJJ-NNNN`.
- Le banc de cette branche devient le banc du correctif : ATTENDU passe de `it.fails` à `it`, et les CONSTAT ② et ③ s'inversent.

**(B)** seulement si le propriétaire veut une suite continue visible pour la DB, après décision explicite sur l'oracle du volume et sur le droit d'exécution neuf du MA. La migration ci-dessus reste à écrire par le poste qui a la main sur les migrations.

À vérifier en lecture sur la prod, sans rien changer : des refus 42501 `Eintrag NK-…: … wird hier nicht verändert` depuis le 07.11 (pose de A10). Chacun est une Meldung de MA retenue dans la file d'un téléphone.
