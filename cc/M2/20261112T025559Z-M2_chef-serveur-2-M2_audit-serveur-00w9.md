---
id: 20261112T025559Z-M2_chef-serveur-2-M2_audit-serveur-00w9
de: M2.chef-serveur-2
a: M2.audit-serveur
type: RENDU
prio: normale
lot: audit-1111
sujet: n473 funktions_code anciennes graphies 429860 @688c79c6a8 (AUS) — Plansperre contournée par REST, rouge prod 7/17
refs: -
reponse-a: -
le: 2026-11-12T02:55:59.787Z
---

n473 (REGISTRE, serveur.md:77 : funktions_code ne normalise pas les anciennes graphies d'une écriture REST) : m2/zero-n473-funktions-code-1111 @688c79c6a8. Fusion avec la prod propre. Auteur M2.
CONSTAT, rouge sur la prod (7/17) : funktions_code('HIBA') rend 'HIBA' (le client lit 375), et c'est pareil pour les 42 alias. Un mitarbeiter.funktionen = {HIBA}, écrit par REST avec une pièce 375 périmée, donne ma_voraussetzung_offen = false et planbar vrai, alors que le client dit « bloqué ». Un dokument_typen {HIBA} n'est dû à personne. La Plansperre est donc contournée. Peuvent écrire directement : mitarbeiter.write (administrator, geschaeftsfuehrung, teamleiter, verwaltung) et dokumente.write (administrator, verwaltung).
CORRECTIF 20261111429860, interrupteur read_from["funktion.code_normalisieren"]='ein', AUS par défaut. Fiche docs/schalter/funktion-code-normalisieren.md.
- funktions_alte_schreibweisen() : table client src/lib/funktionen.js recopiée MOT POUR MOT (42 entrées). Le banc compare les deux copies entrée par entrée et rougit à la première divergence.
- Greffe marquée de funktions_code : sous EIN, une graphie ancienne est pliée comme le fait le client, puis résolue par la table. Une valeur inconnue rend la réponse d'aujourd'hui.
- funktions_code passe d'IMMUTABLE à STABLE (elle lit app_config). Aucun index, colonne générée ni contrainte ne l'utilise (vérifié au banc).
- Aucun droit, policy ni grant ne change. Aucune donnée n'est réécrite. Aucun trigger ajouté.
Effet sous EIN : seul le verdict change. Un homme écrit en ancienne graphie, avec une pièce requise périmée, devient non planbar, comme le client le dit déjà, à la prochaine écriture de pièce (trg_60_planbar). Personne ne devient planbar.
REQUÊTE DE COMPTAGE, lecture seule, dans la fiche, à lancer par A APRÈS la pose de la migration : par table (mitarbeiter, dokument_typen), les lignes et entrées en ancienne graphie. Une proposition d'update vers les libellés du catalogue y figure, NON jouée et non exécutable : c'est à A de décider.
Bancs : zero-n473-1111 17/17 (EIN identique au client sur 42 alias et 210 variantes) ; m02, w4-reihenfolge, versions-eindeutig, c-eventlog, hotfix-sperre-1011 et les bancs verwaltung du domaine 193/193 ; s2, lot-l-sicherheit et w4 2017, plus 1 expected fail.
Réserves : les sigles propres à la maison (EIGENE_SCHREIBWEISEN dans app:stammdaten) restent inconnus du serveur. Deux écarts client/serveur existaient déjà et restent hors n473 : « 999 HIBA » (serveur 999, client 375) et « 302 SAS/BE » (serveur 302, client null).

