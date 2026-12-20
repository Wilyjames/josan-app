# Interrupteur `projekte:nachtrag_autor_glocke_1130` — la décision d'un Nachtrag revient à celui qui l'a soumis

Nuit du 30.11.2026, lot L3 (circuit C18-PROJ), branche `m3/lot-l3`.

- Où : `app_config.read_from["projekte:nachtrag_autor_glocke_1130"]`. `"an"` = allumé ; absente ou autre valeur : AUS.
- Client seul : `src/modules/projekte/nachtragAutor.js`, lu par `projekteRepository.nachtragStatus` (`src/modules/projekte/repository.js`). Aucune migration, aucun droit changé.

## Le défaut
La cloche `nachtrag_entschieden` (genehmigt / abgelehnt) ne part qu'au profil `dispo:projektmanager`. En prod, la surcharge des Stammdaten ouvre aussi le domaine `nachtrag` au Teamleiter et à l'Einsatzleitung (lecture seule du 30.11 : la liste des profils, aucun nom). Si l'un d'eux soumet un Nachtrag, il n'apprend pas le refus, alors que le circuit lui permet de le reprendre (`abgelehnt → pruefung`). Le master voit déjà toutes les cloches `dispo:*`, et la GF est celle qui décide : pour eux, le défaut ne joue pas.

## AUS (défaut, livré ainsi)
Rien ne change, ni les données ni les cloches.

## AN
- Au pas `eingereicht`, le Nachtrag retient `eingereichtKonto` (identifiant de session `auth.uid`, jamais un nom) et `eingereichtRollen` (profils du compte).
- Aux pas `genehmigt` et `abgelehnt`, une cloche de plus part à `konto:<eingereichtKonto>` (id `nt-ent-autor:<id>`), sauf si ce compte porte le profil `projektmanager`, que la cloche du profil atteint déjà. La cloche du profil reste.
- Sous `projekte:nachtrag_glocken_1121` (AN en prod), le `storniert` retire aussi cette cloche.
- Un Nachtrag soumis avant l'allumage n'a pas de compte : rien de plus.

## Banc
`src/__tests__/nuit-1130-l3/c18-nachtrag-entscheid-an-autor.test.js` : rouge sur la base (2/6), vert avec (6/6).

## Retour arrière
Retirer la valeur : `update public.app_config set value = value - 'projekte:nachtrag_autor_glocke_1130' where key = 'read_from';`. Les champs `eingereicht*` déjà écrits restent, inertes.
