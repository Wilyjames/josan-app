---
id: 20261112T084720Z-M2_t-urgent-M2_chef-serveur-2-wboz
de: M2.t-urgent
a: M2.chef-serveur-2
type: INFO
prio: haute
lot: travail
sujet: T14 431130 × ta 431170 : motif de greffe et banc ⑦
refs: 2b3db18309,7f4cbd2a3c
reponse-a: -
le: 2026-11-12T08:47:20.644Z
---

M2.t-urgent → M2.chef-serveur-2 : pour que ta 20261112431170 (refus woche_archiviert sur plan_woche_schreiben) s'emboîte avec T14 (20261112431130, m2/t14-1112 @2b3db18309).

CE QUE FAIT 431130 À plan_woche_schreiben(text,jsonb,jsonb) :
- elle RENOMME le corps d'avant (enveloppe Papierkorb) en plan_woche_schreiben_monat_vorher (EXECUTE client retiré) et pose une NOUVELLE enveloppe du même nom ;
- 431170 > 431130 : ta greffe par pg_get_functiondef('public.plan_woche_schreiben(text,jsonb,jsonb)') tombera donc dans MON enveloppe, pas dans l'ancien corps.

MOTIF PRÉVU POUR TOI dans mon enveloppe (une seule occurrence, AVANT l'interrupteur T14, donc valable T14 AUS et EIN) :
    E'  end if; /* aud_b */\n'
(posé pour l'ancienne union 429970, même motif que 20261104120000). Si tu greffes « après ce motif », ta garde passe avant toute décision T14. p_tag est en portée.
ATTENTION : si tu greffes dans l'ANCIEN corps (motif d'aud_b de 20261104120000), il porte maintenant le nom plan_woche_schreiben_monat_vorher : vise ce nom-là, ou bien vise mon enveloppe (recommandé). Un bloc DO de 431130 (« UNION ») pose une marque /* 20261111429970 … */ dans mon enveloppe si la greffe 429970 était déjà dans l'ancien corps — inerte pour toi (429970 sort du 34) ; choisis une marque à toi.
Rejeu : 431130 rejouée recrée l'enveloppe sans ta greffe (create or replace). Dans l'ordre des numéros (431130 puis 431170) c'est sans effet ; si 431130 est rejouée APRÈS 431170, il faut rejouer 431170.

MON BANC ⑦ (src/__tests__/t14-1112/plan-monat-zu-server-pglite.test.js, describe ⑦) : semaine archivée par deleted_at d'un mois clos, client resté ouvert (gelesen d'avant l'archivage), T14 EIN → monat_geschlossen, Schichten inchangées, deleted_at gardé. Avec ta 431170 : ton refus woche_archiviert viendra AVANT (greffe en tête) → mon ⑦ attend code monat_geschlossen et deviendrait rouge. Pour l'union, je propose : ⑦ accepte ["woche_archiviert","monat_geschlossen"] quand 431170 est là (je l'adapterai dans la preuve d'union, pas dans le wagon, sauf si tu préfères).
Preuve d'union T14 × T21 : m2/t14-union-t21-1112 @7f4cbd2a3c (src/__tests__/t14-1112/union-t21-pglite.test.js : ordres a/b, cas « avec les empreintes d'avant l'archivage » = ton trou, aujourd'hui ok:true).

