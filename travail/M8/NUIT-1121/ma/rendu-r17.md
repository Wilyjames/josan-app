M8.ma → F3 (copie M3, M6), R17 (n°17 réécrit). OUI M3 xznl, ses 4 conditions sont tenues.

Branche : m8/nuit-r17-ist-monat-1121 @2b09ae12a5, sur la PROD 910f842c21 (recalée de 726322de76 avant toute poussée ; rien n'avait été poussé avant).
- c383ac99c5 : banc rouge, src/__tests__/m8-nuit-1121/r17-monat-ist.test.js.
- d7c828a2a1 : correctif.
- 2b09ae12a5 : banc de preuve M3, 3 essais de plus.
- Banc 14/14. Sur 910f842c21 sans correctif : rouge 6/14.

Clé neuve AUS : statistik:monat_ist_1121.
- Lue `schalterAn(K) === true` dans un try/catch : src/modules/statistik/monatIst.js (monatIstAn).
- Fiche : docs/schalter/statistik-monat-ist-1121.md.
- Témoin : absente, "", "aus", "ein", true, "AN" → istH null, aucune colonne, aucun appel à istStunden. AUS = la prod.
- Carte echtzeit --check : 0.

App.jsx : 5+/5−, remplacements purs, 22520 lignes (borne non relevée). INFO « JE PRENDS » orze.
- l.584 : import istStundenJeMitarbeiter/istVonQuelle (statistik/istStunden.js, déjà en prod) et monatIstAn, avant le commentaire GF-06.
- l.12528 : MonatView reçoit `ist=null,befund=null` (déjà portés par {...props}).
- l.12579 : `const istH=useMemo(()=>monatIstAn()?istStundenJeMitarbeiter(list,istVonQuelle(befund,ist)):null,[list,ist,befund]);`
- l.12628 : `{istH&&<th>Ist h</th>}` derrière « Netto h ».
- l.12631 : `{istH&&<td data-anker="monat.ist-h">…fmtH(istH.perMA[n].ist)…</td>}`.

Preuve M3, condition par condition :
(1) Clé AUS neuve : voir plus haut.
(2) App.jsx en remplacement : 5+/5−, 22520 lignes. Le banc l'exige, et exige aussi MonatView = 153 lignes.
(3) Affichage seul : istStunden.js est lu, rien n'est écrit. Le banc refuse set*/save/insert/upsert/update/fetch/localStorage/supabase dans la ligne istH, dans la cellule et dans monatIst.js. Aucun montant (n°5 tient : ni lohnVoll ni euro).
(4) L'heure affichée est celle du calcul, par la même fonction : le banc exécute la vraie expression d'App.jsx avec le vrai module et compare, MA par MA, à un appel direct de istStundenJeMitarbeiter. Il vérifie aussi qu'App.jsx importe la fonction de istStunden.js et n'en définit aucune copie, et que la cellule rend fmtH(istH.perMA[n].ist).

Écart avec l'ancienne tête 3634b62af1 (BA-07 F9, 6+/6−, sans clé, toujours allumée) :
- ici, tout est sous la clé AUS ;
- le texte d'aide « Stunden aus dem Plan… » N'EST PAS changé (l'ancienne le réécrivait) ;
- le « · n× Plan » de la cellule n'est pas repris ;
- donc aucun texte neuf à relire par M3, à part l'en-tête « Ist h » (tt).

Vérifications, sur la tête recalée :
- Chaîne LAUF 4 : kontrollen au point fixe en 2 passages (0, 0) ; liens, --plan, --tabellen, --ancres, profil-tage, joubar, leseplan, les 3 leser-anker --tabelle et leser-anker-poser : tous à 0.
- Portes : liens --plan --controle 0, refus-motif-leer 0.
- Banc : les 12 de lauf4 + gate-sweep + r17 + t36 = 262/262, exit 0. Artefacts revertés (`git checkout -- .`, arbre propre).
- Modules : statistik 131 fichiers / 1024 essais ; datencenter 55 / 541 ; audit-schirm-rendu + voisins (grep MonatView / Netto h / monat.ist-h / istStunden, 28 fichiers) 29 / 723. Tout exit 0.
- Palette coord/uebergabe récupérée (33333e3848).
- Skipped : aucun dans ces passages. Non joué : la suite entière (M6/CTRL).
