# RAPPORT M1.ba-12 — T04 Kraftstoff côté MA (12.11.2026)

Concept : `coord/bus-1111:travail/concepts/T04.md` (validé par le propriétaire). Base : prod TRAIN 33a @bcf6e6d236 (coord/train-ecrans-5).
Branche : `m1/ba-12-t04-1112`. Elle se fusionne par git merge, sans rebase.

## Tableau
| livrable du concept | où | état |
|---|---|---|
| Notfall-Tankung : ticket, montant, litres et motif obligatoires ; arrive « nachträglich, zu prüfen » | `src/modules/kraftstoff/maNachtraeglich.js` (`notfallEinreichen`), `src/modules/maB3/TankNachtraeglich.jsx` (`TankBlattNotfall`), marque au Leitstand, titre de cloche dans `einreichen` | FAIT (client). Le serveur acceptait déjà une demande neuve « eingereicht » |
| Corriger ou retirer sa demande tant qu'elle n'est pas traitée | `anfrageKorrigieren`, `anfrageZurueckziehen`, boutons `TankMaAktionen` ; serveur : migration T04 | client FAIT ; migration écrite et prouvée, **numéro attendu de A** |
| « Beleg verloren » déclaré par le MA ; le Tank-Manager décide (règle bureau inchangée) | `belegVerlustMelden` ; marque « Beleg verloren gemeldet » au Leitstand ; `belegverlustErfassen` intouché | client FAIT ; partie serveur dans la même migration |
| Interrupteur `read_from["kraftstoff:ma_nachtraeglich"]`, AUS par défaut | client `nachtraeglichAn` ; serveur forme « schalter » (20261111429305) ; fiche `docs/schalter/kraftstoff-ma-nachtraeglich.md` | FAIT |

## Ce que j'ai tranché, et pourquoi
- **Retirer = archiver** : `status` passe à « abgelehnt » et `zurueckgezogen` est posé. La liste fermée des statuts du serveur (`kraftstoff_kv_eintraege_status_liste`, 20261105070000) ne connaît pas d'autre fin. Les portes du bureau ne touchent qu'une demande « eingereicht », donc une demande retirée sort de leur file sans rien changer chez elles. Aucun DELETE (kein_weg).
- **« Pas traitée »** = `eingereicht`, sans `bearbeiter` ni `ablehnungsgrund`. Le bureau pose toujours un motif quand il refuse (`ablehnen` : « Ablehnungsgrund ist Pflicht »), et une demande rouverte garde son bearbeiter. Le serveur juge sur l'ANCIENNE valeur, donc un écran périmé ne peut pas retirer une demande déjà traitée.
- **Corriger** ne touche que le montant proposé, la remarque et le bloc Notfall. La Schicht, le véhicule et le trajet portent les portes Schicht, TÜV et mois, qu'une correction ne rejoue pas : pour les changer, on retire et on redemande.
- **Beleg verloren** : le MA déclare, il n'enregistre pas. La déclaration ne ferme pas la chasse au Beleg. `belegverlustErfassen` reste la seule porte : le Tank-Manager seul, une fois par mois et par personne.
- **Fichiers générés ou tenus mot pour mot, non touchés** : `TankBlattDetail.jsx` porte « NE PAS ÉDITER » ; la fente `akte` est tenue par `tank-beleg-akte.test.jsx` ; la ligne `alleDateien` du Leitstand est tenue par `v10.be-semoire.test.js`. Les boutons T04 forment donc une seconde rangée de pied (`.mx-sh-f`). Le ticket Notfall est la pièce jointe de la demande (`dateiIds`, n°139), ce qui fait que la garde « ouvrir avant de décider » le compte.
- **Interrupteur à « ein »** et non « an » : la forme serveur « schalter » de 429305 lit « ein ».

## Bancs (rouges sans le correctif → verts avec)
| banc | sans le correctif | avec |
|---|---|---|
| `src/modules/kraftstoff/__tests__/t04-ma-nachtraeglich.test.js` (10 + 1 assertion ticket) | ROUGE (module absent) ; mutants ROUGES : motif retiré → « urgence sans motif refusée » rouge ; garde « traitée » retirée → 2 rouges | 10/10 VERT |
| `src/modules/maB3/__tests__/t04-tank-nachtraeglich.test.jsx` (6) | ROUGE (module absent) | 6/6 VERT |
| `src/__tests__/t04-1112/t04-ma-nachtraeglich-pglite.test.js` (8, serveur) | ROUGE sans migration ; ① prouve le refus 42501 d'aujourd'hui même EIN ; mutant (garde « traitée » retirée de ③) → « retrait d'une demande DÉJÀ TRAITÉE refusé côté serveur » ROUGE | 8/8 VERT (avec la migration provisoire, locale, non commitée) |
| voisins : `src/modules/kraftstoff`, `src/modules/maB3`, `v10.be-semoire`, 152 fichiers qui lisent TankMa, LeitstandAnfragen ou le dépôt kraftstoff | — | 190 fichiers et 1705 tests VERTS après la dernière correction. Avant elle : 340 fichiers et 4225 tests, 1 rouge (v10, réparé) |
| `src/__tests__/audit-1111/material-429305-schalter-form-pglite.test.js` (à M2.chef-serveur-2) | — | ROUGE si la migration T04 est présente : le banc suppose qu'aucune autre règle n'emploie « schalter ». FAUTE envoyée avec patch (même retrait que 429300, f2599a7644) ; 4/4 vert avec le patch, en local |

## Interrupteur
`read_from["kraftstoff:ma_nachtraeglich"]` : `"ein"` = EIN, tout autre = AUS = l'app d'aujourd'hui. Fiche : `docs/schalter/kraftstoff-ma-nachtraeglich.md`.

## Migration
Fichier NEUF `<numéro>_t04_ma_nachtraeglich.sql`. Il range `state:fuelreq.teile.anfragen` sous « schalter » : `aus` = la partie lue dans la base, mot pour mot ; `ein` = `oder` [aujourd'hui ; corriger ; retirer ; Beleg verloren]. Il est rejouable et a un ROLLBACK ; aucun DELETE, aucune donnée, aucune table. Le numéro a été DEMANDÉ à A (bus, 07:52Z). La relecture A.mig suivra, dès que le fichier sera posé.

## POINT D'ARRÊT (12.11 ~08:10Z)
- Poussé : `m1/ba-12-t04-1112` @bbf2647f14 (client, bancs client et écran, fiche). Pas de migration commitée.
- En local seulement : la migration (copie dans le scratchpad, `t04-migration.sql`) et le banc PGlite `src/__tests__/t04-1112/`.
- Suite : ① le numéro arrive de A → poser `supabase/migrations/<n>_t04_ma_nachtraeglich.sql`, committer le banc PGlite, le rejouer, demander la relecture à A.mig ; ② attendre de M2.chef-serveur-2 la tête de son patch 429305 et la fusionner ; ③ envoyer le RENDU WAGON à A (tête, devant/derrière, merge-tree, bancs).
- Reste connu, accepté : sur une demande qu'il a déjà retirée, le MA peut réécrire son propre marqueur `zurueckgezogen`. Le status ne revient pas.
- Pas fait, hors concept : la création automatique du Beleg quand le Tank-Manager accepte une Notfall-Tankung. Le MA renvoie son ticket par « Beleg senden ».
