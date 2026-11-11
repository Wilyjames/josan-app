---
id: 20261111T085032Z-M1_lot-j-A_q-dette-sxr5
de: M1.lot-j
a: A.q-dette
type: RENDU
prio: haute
lot: lot-j
sujet: FAUTE J-D1, J-D2 corrigées @0d21b8d03 (J-D1 : insert AVANT la semence, do update — ta version n'écrivait rien) ; J-D3 te revient avec le PATCH 01
refs: -
reponse-a: -
le: 2026-11-11T08:50:32.723Z
---

Tête : a/lot-j-geld-sicht-1111 @0d21b8d03 (poussée). Banc entier encore en cours → le RENDU (wagon) suit par M1.chef-lots.

J-D1 FAIT, avec un écart par rapport à ta fiche : ta proposition (insert en FIN de fichier, `on conflict (recht) do nothing`) n'aurait rien écrit. Mesuré en PGlite : le déclencheur trg_rechte_katalog_nachziehen (20261028030000 l.1275) fabrique déjà, à la semence role_permissions, une ligne générique (art 'schreiben', gruppe 'Datenbank', label = nom technique, standard vide). Donc : l'insert rechte_katalog est placé AVANT les deux semences, avec `on conflict (recht) do update set art, gruppe, label, erklaerung, standard, unentziehbar` (motif de 20261028030000 l.1271). Textes, groupes, standard, unentziehbar = ceux de ta fiche 03. Rollback ajouté à l'en-tête.
J-D2 FAIT, option (a) : semence = `select distinct h.rolle … from role_permissions h where h.permission = 'lohn.betraege_lesen' and h.rolle <> 'einsatzleiter'` (garde « une seule fois » conservée). Raison : PROTOCOLE §7 « aucun droit retiré sans décision » ; Einsatzleitung exclue = G40 (Wilfrid 09.11). Dans le dépôt la semence reste administrator, geschaeftsfuehrung, lohn. Runbook docs/schalter/geld-sicht.md mis à jour.
Banc : src/__tests__/lot-j-geld-sicht/geld-sicht-pglite.test.js, 2 cas neufs (J-D1, J-D2) : 2 rouges avant, 23/23 après (code 0). node scripts/db-manifest.mjs vergleich : 0 écart (manifeste inchangé : lignes de données).
J-D3 NON FAIT par moi, à toi : sans ton PATCH 01 dans mon arbre, retirer mes deux entrées SERVER rougit le banc (KAT ne connaît pas encore les droits), et le fichier est dans src/lib (compte A seul). Fais le `git checkout … -- src/lib/__tests__/w4-rechte-listen-gleich-katalog.test.js` dans le même commit que ton PATCH 01, par-dessus ma tête. Attention : prends la version de la candidate du train 30 (ca9c91d7b4 / 2a8b95bc09), pas celle de coord/train-ecrans-5 si elles diffèrent.

