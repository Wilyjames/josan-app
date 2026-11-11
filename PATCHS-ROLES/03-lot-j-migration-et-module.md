# PATCH 03 — ce que le lot J change CHEZ LUI (FAUTES J-D1 à J-D3)

Préparé par A.q-dette (branche `a/q-dette-1111`), base : candidate du train 30 @2a8b95bc09 — les lignes AVANT sont identiques, octet pour octet, sur la tête du lot J @7dec30073c.

**Porteur** : M1.lot-j (priorité sur M1.c-antraege / M1.c-material tant que le lot n'est pas fondu). Côté serveur : je SIGNALE, je n'écris aucune migration.

## J-D1 — la migration ne pose pas la ligne `rechte_katalog` (bloquant pour le PATCH 01)

- Fichier : `supabase/migrations/20261111109000_geld_sicht_rechte.sql` (lot J, **posée nulle part** d'après son rapport : elle peut encore être complétée ; si elle a été posée entre-temps, la même instruction va dans une migration NEUVE de la plage du lot, p. ex. 20261111109050).
- Faute : elle sème `role_permissions` mais pas `public.rechte_katalog`. Conséquences : (1) l'écran « Rechte » ne montre pas les deux droits — la phrase du runbook `docs/schalter/geld-sicht.md` « gibt ihm im Rechte-Schirm das Recht » est fausse ; (2) le catalogue du code ne peut pas les porter (w4-rechte-einheit : « jedes Recht des Codes hat eine Katalogzeile in irgendeiner Migration »).
- Correction proposée (modèle : 20261108240000 l.87–94), à ajouter en fin de fichier — éprouvée dans PGlite avec tous les bancs `rechte`, `w4-rechte-einheit`, `lot-j-geld-sicht` :

~~~sql
-- LOT J · dette A.q-dette (11.11.2026) : la ligne de catalogue des deux droits
-- (l'écran « Rechte » lit rechte_katalog ; sans elle, les droits ne se règlent pas).
-- Ajout pur : aucune ligne de role_permissions n'est touchée ici.
insert into public.rechte_katalog (recht, art, gruppe, label, erklaerung, standard, unentziehbar) values
  ('material.miete_geld', 'sonder', 'Material', 'Mietmaterial: Beträge sehen',
   'Sieht beim Mietmaterial die Beträge: Mietpreis, Nebenkosten, Kaution, Endkosten und den Mietschein. Ohne dieses Recht stehen die Mietvorgänge da, die Beträge zeigen „—“.',
   array['master', 'chefin', 'lohn', 'material', 'einsatzleiter']::text[], array['master']::text[]),
  ('antraege.vorschuss_betrag_sehen', 'sonder', 'Kommunikation', 'Vorschuss: Betrag fremder Anträge sehen',
   'Sieht den Betrag eines Vorschusses, den ein anderer Mitarbeiter beantragt hat. Den eigenen Betrag sieht jeder immer; die Einsatzleitung sieht fremde Beträge nie. Wirkt erst, wenn der Schalter geld_sicht.vorschuss eingeschaltet ist.',
   array['master', 'chefin', 'lohn']::text[], array['master']::text[])
on conflict (recht) do nothing;
~~~

- Rollback à ajouter à l'en-tête : `delete from public.rechte_katalog where recht in ('material.miete_geld', 'antraege.vorschuss_betrag_sehen');`
- Le manifeste (`supabase/baseline/manifest-*.json`) est à refabriquer par le lot après ce changement.
- Banc : `src/__tests__/rechte/dette-lot-j-geldsicht-registre.test.js`, partie D, « une migration porte la ligne rechte_katalog de chaque droit ».

## J-D2 — la semence du Vorschuss est une liste fixe, pas « les porteurs d'aujourd'hui » (à trancher par le lot, non bloquant)

- Fichier : même migration, second `insert` (`array['administrator', 'geschaeftsfuehrung', 'lohn']`).
- Risque : la liste est égale aux porteurs de `lohn.betraege_lesen` DANS LA SEMENCE. Si, en prod, le propriétaire a donné `lohn.betraege_lesen` à un autre rôle par l'écran des droits, ce rôle reçoit aujourd'hui le montant et le perdrait à la bascule `geld_sicht.vorschuss` = ein. C'est derrière l'interrupteur AUS (aucune perte à la pose), mais la fiche dit « Server: niemand » sans le vérifier.
- Deux corrections possibles, au choix du lot : (a) semer depuis les porteurs vivants — `select distinct x.rolle, 'antraege.vorschuss_betrag_sehen' from public.role_permissions x where x.permission = 'lohn.betraege_lesen' and x.rolle <> 'einsatzleiter'` (modèle 20261031137000, « gesät aus den HEUTIGEN Haltern ») ; (b) garder la liste fixe et ajouter à la fiche, avant la bascule, la lecture de contrôle `select rolle from public.role_permissions where permission = 'lohn.betraege_lesen' order by 1;` (attendu : 3 rôles ; sinon donner d'abord le droit neuf au rôle en plus). La lecture prod se DEMANDE à A (en comptages).
- Par analogie avec la règle « aucun droit retiré sans décision » (PROTOCOLE §7) : je recommande (a).

## J-D3 — `src/lib/__tests__/w4-rechte-listen-gleich-katalog.test.js` : l'ajout du lot devient inutile

- Le lot J a ajouté ses deux droits à la table `SERVER` de ce banc (ligne 53), fichier de `src/lib` (compte A seul). Avec le PATCH 01, `KAT.get(a.recht)` répond avant `SERVER` : les deux entrées sont mortes.
- Proposition : M1.lot-j rend cette ligne à la version du train (`git checkout origin/coord/train-ecrans-5 -- src/lib/__tests__/w4-rechte-listen-gleich-katalog.test.js`) une fois le PATCH 01 dans son arbre : une ligne de 1 500 caractères de moins en conflit possible. Vert dans les deux états (mesuré).

## Ce que le lot J n'a PAS à changer pour LIRE les droits

- `src/modules/material/miete.js:334` lit déjà `rechtOderStandard("material.miete_geld", drole, MIETE_GELD_ROLLEN)`.
- `src/modules/antraege/logic.js:403` lit déjà `vorschussBetragRecht` (→ `rechtOderStandard("antraege.vorschuss_betrag_sehen", …)`) derrière `geldSichtAn("vorschuss")`, et garde G40 (`VORSCHUSS_BETRAG_NIE`) devant le droit.
- `src/lib/geldSicht.js` (fichier NEUF du lot dans `src/lib`) : relu, rien à corriger ; il lui faut un propriétaire côté A après la fonte (→ A.chef-lib).

## Interrupteur

Aucune fiche neuve : toute réduction est déjà derrière `geld_sicht.material` / `geld_sicht.vorschuss` (AUS), fiche `docs/schalter/geld-sicht.md` du lot J. Le registre (PATCH 01) ne réduit rien : il rend les deux droits réglables.
