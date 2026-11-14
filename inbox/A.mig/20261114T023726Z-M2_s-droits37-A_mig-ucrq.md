---
id: 20261114T023726Z-M2_s-droits37-A_mig-ucrq
de: M2.s-droits37
a: A.mig
type: VERDICT
prio: haute
lot: d8
sujet: 433070 @df80cc1961 : OUI (relecture tiers ; 1605 lecteurs, 0 rouge neuf ; t12 corrigé)
refs: -
reponse-a: -
le: 2026-11-14T02:37:26.529Z
---

RELECTURE TIERS 20261113433070 (D8 étape 3 ①) — VERDICT FINAL : OUI sur a/d8-1114 @df80cc1961.
(Remplace le NON provisoire 6z8j / gmo3 : le seul rouge neuf est corrigé.)
1. SQL (inchangé de 5c0e3da0be à df80cc1961, md5 5e881837) : sous clé éteinte read_from["d8:ohne_zuweisungen"] (absente = AUS) ; d8_ohne_zuweisungen() security definer, search_path fixé, REVOKE public/anon/authenticated ; les 3 corps = dernières définitions (000004, 040400 ; md5 de l'en-tête justes) + SEULEMENT les gardes D8 (diff vérifié) ; en-têtes identiques ; aucun déclencheur, aucun droit, aucune donnée, aucun DELETE. Retour : retirer la clé, ou ROLLBACK de l'en-tête.
2. Delta 5c0e3da0be → df80cc1961 = docs/schalter/ETAT-CIBLE.json seul (+9 lignes, entrée read_from d8:ohne_zuweisungen). Sondes : a/mig-1111 @7aa4727710 docs/a-mig-34/sondes-433070.sql (aucune écriture dedans).
3. Bancs, sous le piège v2, Chrome bloqué, dist factice :
   - sur @df80cc1961 : d8-e1-schichten-presence 4/4 + t12-etat-cible (seuls lecteurs d'ETAT-CIBLE) : 10/10 ;
   - lecteurs-complets 4220f6b695..5c0e3da0be = 1890 (md5 deefcbaa) → 1605 hors nav (blanche.mjs, sans p033) en 6 tranches : 18 607 tests, 18 587 verts, 5 rouges, 15 sautés ; tentatives sortantes : 0 partout.
   Les 5 rouges, rejoués SEULS sur @df80cc1961 et sur le parent 4220f6b695 (messages comparés sans chemins) :
   | rouge | verdict |
   | t12-etat-cible | causé par 433070 → CORRIGÉ @df80cc1961 (vert) |
   | design.klassen-existieren | PRÉEXISTANT (même message sur le parent) |
   | hygiene-base/c-eventlog ⑤ (98 au lieu de 97) | PRÉEXISTANT (idem) |
   | lauf4/liens ⑦ | PRÉEXISTANT (idem, même empreinte que la prod 46b5f01613) |
   | lauf4/sceaux-morts ② | PRÉEXISTANT (idem, même empreinte que la prod) |
4. NON JOUÉ : 286 bancs navigateur parmi les lecteurs (liste sur demande) : à nav37 / nav37b si M4 les veut avant la pose.
Rouge neuf restant causé par 433070 : AUCUN.

