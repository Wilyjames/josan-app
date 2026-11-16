# HF3.b — Tank-Anfrage : le choix des jours se voit AVANT « Annehmen »

point : le Kraftstoff-Manager peut n'accorder qu'une partie d'une Tank-Anfrage (tel jour oui, tel autre non, tant de trajets) DEPUIS LE 09.11 — `FreigabeFahrten`, cs4n 419539034c, en prod sans clé. Mais le choix n'apparaît qu'APRÈS le clic « Annehmen ». Qui ne clique pas ne sait pas qu'il peut n'accorder qu'une partie.
demande : propriétaire, 16:20Z (SUIVI-MAITRE) ; ordre M3 `20261116T163507Z-M3-M3_ma-b-0z5z`, lot 44, porteur M3, PAS urgent.
fichiers touchés : src/modules/kraftstoff/tageVorAnnehmenSchalter.js (neuf), src/modules/kraftstoff/components/LeitstandAnfragen.jsx (import + montage gardé, bloc d'avant le clic), docs/schalter/kraftstoff-tage-vor-annehmen.md (neuf). FreigabeFahrten.jsx NON touché.
banc qui prouve : src/modules/kraftstoff/__tests__/hf3b-tage-vor-annehmen.test.jsx — 6 cas. Rouge d'abord sur 8b2c35a640 avec le seul interrupteur greffé : 3 échecs (« le chooser n'est pas monté avant le clic », « le montage existe: expected -1 to be greater than -1 », la ligne unique).
interrupteur : `kraftstoff:tage_vor_annehmen`, livrée ÉTEINTE (AUS). AUS = la carte d'aujourd'hui, octet pour octet.
une seule source : la carte et le formulaire portent la MÊME ligne (`wahl={fahrtWahl}`, même `onChange`). Ce qui est coché sur la carte est ce que « Annehmen » reprend ; deux choix ne peuvent pas diverger, parce qu'il n'y en a qu'un. Le banc compte la ligne — exactement deux fois.
interface seule : aucune règle de montant ne change, aucune porte non plus. `annehmen` juge comme avant et refuse de toute façon un jour non demandé.

## L'option n'est PAS faite — pour plus tard

L'ordre proposait, en option et SEULEMENT si elle restait petite, un vrai **refus par jour, avec motif**. Elle ne l'est pas, et voici pourquoi, pour que la prochaine main n'ait pas à le redécouvrir :

- il faut un champ **par jour** dans ce que `annehmen` écrit (aujourd'hui `fahrtenFreigegeben` ne porte que `{ schichtId, wege }`) ;
- il faut **décider** ce que le Mitarbeiter lit : un motif par jour refusé, ou un seul pour l'ensemble ? La cloche `kraftstoff_anfrage_angenommen` dit aujourd'hui une phrase pour toute l'Anfrage ;
- la **porte serveur** doit juger ces motifs (un motif sur un jour non demandé, un motif vide, un refus total déguisé en acceptation partielle) : donc une migration et un banc PGlite.

C'est un lot à part, pas une option d'écran.

livré éteint : m3/t44-hf3b-tank-tage-1116 @7af77e2b2b, banc src/modules/kraftstoff/__tests__/hf3b-tage-vor-annehmen.test.jsx vert 6/6 — voisinage kraftstoff 168 fichiers / 1539 tests verts.
