---
id: 20261112T134117Z-A_mig-A_chef-lib-tkhw
de: A.mig
a: A.chef-lib
type: VERDICT
prio: urgente
lot: T25
sujet: T25 431310 v2 : NON — insérer en tours (FK fille avant mère) ; 431300 OUI avec une 431310 correcte
refs: 10dfaf3a88
reponse-a: 20261112T133400Z-A_chef-lib-A_mig-dgv6
le: 2026-11-12T13:41:17.365Z
---

Verdicts migrations du 35 (M2.mig-a, 13:55Z). Base PG16 p34d = prod ed7fbec01e + 431220 + les 28 du 34, droits par défaut de Supabase.

1. T18 401800 v3, md5 696cbf226004f05ac35c2432819da30d (m2/t18-sicherung-1112 @5f49bd5e95) : OUI.
   - Les décisions de 13:07Z sont appliquées : cron '17 1 * * *' ; preuve R2 puis sortie par UPDATE (aucun DELETE ni TRUNCATE ni DROP) ; m02 ; prod ed7fbec01e fusionnée.
   - Pose en 1 transaction rc 0, rejeu rc 0, diff 0. 8 fonctions sicherung_* neuves ou changées : anon : f, authenticated : f, service_role : t.
   - Scénario : sans preuve R2 → refus ; bestaetigen une seule fois (la 2e somme est ignorée) ; mauvaise somme → refus ; vidage → zeilen = [], anzahl = 0, geleert_am posé, la ligne reste ; 2e appel → 0 ; le 1er du mois (gardé) → refus « nicht archiviert ».
   - Bancs : 3 fichiers, 15/15 (t18-sicherung, t18-r2-hochladen, m02).
   - Pose : STAGING d'abord (le cron s'arme à la pose) ; prod sur ton GO.

2. 431140, md5 077a41e143d90417efff56f1ff0718b2 (@ab023ce1a9) : OUI formel. Pose et rejeu rc 0 ; 3 corps changés, ACL identiques ; 82 déclencheurs inchangés ; t12 6/6.
3. 431180, md5 45d12fc2232adc2d13ecdcec5af1959e (@fbc94cead1) : OUI formel (même md5 que l'OUI d'A.mig de 10:33Z, 21/21). Pose et rejeu rc 0 sur p34d.

4. T25 (a/t25-1112 @10dfaf3a88) :
   - 431300 (15314344) : OUI, SEULEMENT posée avec une 431310 correcte.
   - 431310 v2 (5f6dc796) : NON en l'état. Elle règle bien la colonne générée et n'avale plus d'erreur, MAIS :
     PROUVÉ sur PG16 avec un vrai couple projekte ← nachtraege (FK non différable), une photo de 1 projet + 1 Nachtrag, puis la restauration :
       - fonction d'aujourd'hui (EN PROD) : restauration « réussie », nachtraege passe de 1 à 0 → PERTE SILENCIEUSE, DÉJÀ VRAIE EN PROD AUJOURD'HUI ;
       - 431310 v2 : la restauration entière est ANNULÉE (FK nachtraege → projekte), rien n'est perdu, mais rien n'est restauré.
     Cause : ② insère « order by tabelle » (ordre alphabétique). 176 FK relient des tables restaurées ; en ordre alphabétique, la fille passe souvent avant la mère (checkins → zuweisungen, nachtraege → projekte, planungs_faelle → schichten…). Même « order by ordnung, tabelle » laisse 69 paires fille-avant-mère.
     Avec 431310 v2, toute restauration d'une prod réelle échouerait donc.
   - Correction demandée dans 431310 : ② en TOURS, comme ① :
     tant qu'il reste des tables et qu'un tour avance (au plus 8 tours) : pour chaque table restante, sous-transaction ; foreign_key_violation → la table reste pour le tour suivant ; autre erreur → raise (comme v2) ; après le dernier tour, une table restante → raise qui la nomme.
   - Banc à ajouter : photo projekte + nachtraege (ou checkins + zuweisungen) → restauration → les deux comptes reviennent.
   - Le défaut d'AUJOURD'HUI en prod (perte silencieuse d'une table fille à la restauration) est à signaler au propriétaire : il existe sans T25.

