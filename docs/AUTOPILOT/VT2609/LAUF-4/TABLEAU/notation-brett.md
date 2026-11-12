# notation-brett — ligne d'état

Lot B.notation (compte B, coordinateur B), relecteur C.aud-doku. Branche `coord/notation-brett`, partie de
`a1f95e4a4` (prod). Audit : origin/coord/audit-dokumente @ aef34a0ac (AUDIT-dokumente.md, bancs/).

| Date (Berlin) | État | Quoi |
|---|---|---|
| 07.11.2026 | RENDU | N-1, N-2, N-3, N-4, Z-1, Z-2, B-1 corrigés. Bancs de l'audit copiés sous `src/__tests__/notation-brett/` : 10 rouges sur a1f95e4a4, 15/15 verts ici ; deux bancs du chemin légitime ajoutés (12/12). Voisins : 108 fichiers / 1517 tests verts (anschlaege, notation, kvEigen, w4, s1, realtime). Mutants : 6 tués sur 6 (plus 1 équivalent, noté). Migrations 20261107132500, 20261107132600 (jamais posées). App.jsx 22520, roles 1901, styles 21440. |
| 07.11.2026 | RENDU (complément) | Ajout de B (balayage KV C.aud-droits 29baf9425, point « offen » brett/anschlaege/brettack/anschlag_lesungen) : même correctif, plus state:brett / state:brettack fermés au MA (« zu »). Banc P7 (rouge sans la ligne, mutant tué). notation-brett 28/28, bancs legacy brett 15 fichiers / 139 verts, s1 + realtime verts. |
| 07.11.2026 | RENDU (t24 rechte/zurueck) | Branche `coord/notation-brett-t24r` sur `caa4fb306` (k3/deploy-t24d) : patch LOT de A.rel-droits (c8cf1dda0) appliqué — NOTATION_BRETT dans scripts/rechte/zurueck-auf-27-10.mjs, NACH_STICHTAG_ENGER state:notation dans le banc entscheide ; commentaire doublé remis en ordre, code inchangé. rechte/ 22 fichiers / 196 verts (8 rouges sur la base) ; merge-tree 0 ; bancs-gardes + voisins + harnais t24d : 54 / 566 EXIT 0. |

## Décisions prises (règle le propriétaire 06.11 : trancher, noter, continuer)

1. **N-2, créer ou borner ?** Le MA DOIT créer : son check-in dépose la proposition (antraege#checkinBuchen →
   notation#puenktlichkeitBuchen). Donc on borne : un déclencheur serveur (trg_14n, avant trg_15) exige un
   check-in À LUI (refId, state:sonstige_antraege), une seule proposition par check-in, et RÉÉCRIT delta,
   minutes, notiz et statut depuis ce check-in et le barème du serveur. Raison : Wortlaut 32 (la note est
   interne) et l'esprit de la décision 20 (aucun point sans décision humaine).
2. **N-3 retire `regeln` de la part MA** : le téléphone ne peut plus calculer le delta ; c'est voulu, le serveur
   le calcule (point 1). Reste : le texte de la cloche « Notenpunkt vorgeschlagen » partie du téléphone porte
   le delta du barème standard ; la valeur posée est celle du serveur.
3. **N-4** : `erstelltVon` (le rôle Dispo, `akteur = drole`) rejoint la part MA des Stellungnahmen ; le MA ne le
   change pas. Le banc A1 de l'audit simulait l'ancienne projection : sa fixture suit la nouvelle forme, prouvée
   en PGlite (L6).
4. **Z-1, « sakra »** : rendu à tout Mitarbeiter (SAKRA est une affectation de Schicht, pas un attribut du
   compte) ; seuls les Aushänge du bureau (dispo, rôles) sortent de la part. state:brett / state:brettack
   (legacy) : fermés au MA sans part — leur seul lecteur, migriereVomLegacy, refuse déjà le Mitarbeiter, et
   App.jsx les charge avec un défaut.
5. **Temps réel** : le topic « anschlaege » suivait app_state_lesbar, désormais faux pour le MA ; il s'ouvre au
   MA qui a une part (signal vide). Sans cela le téléphone ne se rafraîchissait plus.
6. **B-1, signature Dispo** : la cloche vise un rôle (dispo:<drole>) ; elle reste après la signature d'une
   seule personne du rôle. Celle du MA (ma:<id>) tombe.
7. **Bancs existants mis à jour** (règle changée, pas un chiffre remonté) : w4/rls-lesen (regeln, dépôt sans
   check-in refusé), w4/rls-lesen-smoke (le check-in est posé avant la proposition), w4/r35-a4 (part MA sans
   regeln), lib/w4-kv-eigen-adapter ⑥ (deux clés de plus).

## Voisinage

- coord/droits-fuites greffe aussi app_state_ma_projektion (motif « else null end ») : les deux greffes commutent.
  Ses lignes de `kvEigen.js` (fin de liste) et du banc ⑥ (filtre) ne sont pas touchées ici : mes ajouts sont
  sur d'autres lignes.
- Mutant équivalent : retirer la garde « check-in à lui » du déclencheur ne change rien, trg_15 refuse
  l'entrée réécrite au nom du collègue (double garde).
