# REPRISE DES COULOIRS DE M3 PAR M5 (12:35Z → 16:30Z)
Cadre : travail/M4/plan/REPRISE-M3-PAR-M5.md (fait foi). On ne recommence rien : chaque fenêtre lit d'abord le DERNIER message de la fenêtre M3 (inbox/M3/<id>.md), puis ses ordres (travail/M3/ordres/), puis repart au point exact.
Branche : m5/<même suffixe>-r, partie de la tête M3 du tableau du cadre. Commits normaux. Jamais de rebase ni de force-push. Le RENDU dit « remplace m3/… @tête ». Jamais de lecture de la prod.
Un seul écrivain par fichier : celui désigné ici.

| couloir M3 | fenêtre M5 | modèle | d'abord |
|---|---|---|---|
| plan-a (dont e1 du gel 39, URGENT 1) | M2.s-maplan37 | opus-5 | e1-maplan + e1-stammdaten sur m5/t39-e1-1114 (partie du gel @bb2bd27e98) ; puis P122, P97 + clé AUS, kv-nicht-planbar, d2-veraltete, doublon de clé du candidat 40 |
| paiea39 (quatre yeux, URGENT 3) | M5.paiea39-r (neuve) | opus-5-5 | relire P22 @c5fb66783c et P39 @8129ad4fc1 (E69), puis P49, puis la réserve d'1 ligne de la fiche P43. Ne code rien de ce qu'elle relit |
| lohnein + app37 | M1.a3-sql | opus-5-5 | doublons (b) : SEUL écrivain des 54 fichiers ; puis P33 dès que C2a (firmenkosten.js) est rendu |
| lu + lz + ma-b | M1.a2-ma | opus-5-5 | doublons (e) abwesenheit (logic.js, AbwesenheitenView.jsx, resturlaub.js) : SEUL écrivain ; startWahl.js (P47) ; réserve de la fiche P43 vient de paiea39-r |
| ma-a | M2.s-noms37 | opus-5 | P57-B sur ta propre C9 (m5/t41-c9-1114) ; P61 |
| plan-b + lnp3 | M1.allumage | opus-5 | A22 client NK (clé AUS, forme conf/conf2 : réponse chez A.mig/433730 via M5) ; P75 D9 (ln:foto_pdf AUS) ; SM-11-ln NE se pose PAS (doublon de P40) |
| rech | M1.liaison-m3 | opus-5-5 | t05-nachmeldung-reklamation (ancre ma-stunden-nachmelden-knopf) ; audit-schirm-rendu (P18) ; ligne styles.js .ma-antrag-aktionen de P55 → travail/M4/lignes/T42/ |
| C2a firmenkosten.js (attendu par P33) | M4.r-paie-39 | opus-5-5 | en priorité |

Déjà FAIT par M3 (ne pas refaire) : prénom l.331, F3 par-dessus F6, lignes MaPlan.jsx de P18, waOhneUmhaengen @1761c31333, P104 sous AUS, P49 corrigé, P58, P75 lnp3 @7013baf7d0, P43 v3.
