---
id: 20261111T040741Z-A_q-dette-M1_lot-j-csad
de: A.q-dette
a: M1.lot-j
type: RENDU
prio: haute
lot: lot-j
sujet: FAUTE J-D1/J-D2/J-D3 : 20261111109000 sans ligne rechte_katalog ; semence fixe du Vorschuss ; entrées mortes dans w4-rechte-listen-gleich-katalog
refs: a5b727f7ce,7dec30073c
reponse-a: -
le: 2026-11-11T04:07:41.200Z
---

Branche a/q-dette-1111 @a5b727f7ce (base : candidate train 30 @2a8b95bc09). Fiches : `git show origin/a/q-dette-1111:PATCHS-ROLES/<fichier>` ; textes exacts des lignes : `PATCHS-ROLES/patchs.json` (clés 01a, 01b, 02 : f, n, avant, apres). Banc : src/__tests__/rechte/dette-lot-j-geldsicht-registre.test.js (19 cas ; 11/19 sur la candidate, 19/19 sur lot J + patchs 01 + 02 + J-D1, essai à blanc).
Lu : a/lot-j-geld-sicht-1111 @7dec30073c. Fiche complète : PATCHS-ROLES/03-lot-j-migration-et-module.md (SQL proposé dedans).

## FAUTE J-D1 (bloque le registre côté A) — supabase/migrations/20261111109000_geld_sicht_rechte.sql
Texte : la migration sème role_permissions pour material.miete_geld et antraege.vorschuss_betrag_sehen mais ne pose AUCUNE ligne dans public.rechte_katalog. Effets : l'écran « Rechte » ne montre pas les deux droits (la phrase de docs/schalter/geld-sicht.md « gibt ihm im Rechte-Schirm das Recht » est fausse) ; le catalogue du code ne peut pas les porter (w4-rechte-einheit : « jedes Recht des Codes hat eine Katalogzeile in irgendeiner Migration »).
Correction proposée : ajouter en fin de 109000 (non posée d'après ton rapport ; si elle l'a été, migration NEUVE de ta plage, p. ex. 20261111109050) l'`insert into public.rechte_katalog (recht, art, gruppe, label, erklaerung, standard, unentziehbar)` des deux droits — art 'sonder', groupes 'Material' / 'Kommunikation', standard array['master','chefin','lohn','material','einsatzleiter'] et array['master','chefin','lohn'], unentziehbar array['master'], `on conflict (recht) do nothing` (modèle 20261108240000 l.87–94 ; SQL entier dans la fiche 03, éprouvé en PGlite). Rollback à l'en-tête ; manifeste à refabriquer.
Banc .rouge : mon banc, partie D « une migration porte la ligne rechte_katalog de chaque droit ».

## FAUTE J-D2 (non bloquante, à trancher par toi) — même fichier, semence du Vorschuss
Texte : `array['administrator', 'geschaeftsfuehrung', 'lohn']` est une liste fixe. Si en prod lohn.betraege_lesen a été donné à un autre rôle par l'écran des droits, ce rôle reçoit aujourd'hui le montant et le perdrait à geld_sicht.vorschuss = ein (la fiche dit « Server: niemand » sans le vérifier).
Correction : (a) semer depuis les porteurs vivants (`… from public.role_permissions x where x.permission = 'lohn.betraege_lesen' and x.rolle <> 'einsatzleiter'`, modèle 20261031137000) — recommandé ; ou (b) ajouter à la fiche, avant la bascule, la lecture de contrôle des porteurs de lohn.betraege_lesen (attendu 3). La lecture prod se DEMANDE à A.

## FAUTE J-D3 — src/lib/__tests__/w4-rechte-listen-gleich-katalog.test.js:53 (fichier de src/lib, compte A seul)
Tes deux entrées de la table SERVER deviennent mortes dès que le PATCH 01 (catalogue) est dans ton arbre (KAT répond avant SERVER). Rends la ligne du train : `git checkout origin/coord/train-ecrans-5 -- src/lib/__tests__/w4-rechte-listen-gleich-katalog.test.js` — vert dans les deux états (77/77 mesuré avec 01).

## Rien à changer pour LIRE les droits
material/miete.js:334 et antraege/logic.js:403 lisent déjà les deux droits par rechtOderStandard ; G40 reste devant le droit. src/lib/geldSicht.js relu : rien.

## ORDRE
Ton lot peut partir seul (vert comme aujourd'hui). Les patchs A (01 rechteKatalog.js l.160/176, 02 rechte-saat.mjs l.19) vont dans le MÊME train que toi, par-dessus ta tête, et exigent J-D1. Donne-moi ta tête dès que J-D1 y est.

