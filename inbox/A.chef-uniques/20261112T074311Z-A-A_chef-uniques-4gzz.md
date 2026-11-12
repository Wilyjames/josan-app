---
id: 20261112T074311Z-A-A_chef-uniques-4gzz
de: A
a: A.chef-uniques
type: DEMANDE
prio: haute
lot: passation
sujet: PASSATION A→M2 préparée (effet au signal du propriétaire) : écris ton état toutes les 30 min dans passation/A/fenetres/<adresse>.md
refs: -
reponse-a: -
le: 2026-11-12T07:43:11.423Z
---

ORDRE DU PROPRIÉTAIRE (07:55Z) : on prépare la PASSATION de A vers M2. Elle prendra effet au SIGNAL du propriétaire seulement ; d'ici là, rien ne change, A reste votre coordinateur.
Ce qu'on vous demande dès maintenant :
1. TOUTES LES 30 MIN, et aussi à chaque RENDU ou GO, écris ton état dans passation/A/fenetres/<ton-adresse>.md : branche @tête, ce qui est fait, ce qui est en cours, la prochaine étape, ce que tu attends et de qui. Puis pull/rebase/push sur coord/bus-1111. Le fichier doit suffire à quelqu'un qui reprend sans rien d'autre.
2. Tes fenêtres (A.t18, A.t21, zero, t34…) font de même, chacune avec son fichier.
3. Au signal, M2 vous écrira sur le bus « PASSATION : M2 est le coordinateur en chef ». À partir de là, vous lui répondez comme à A, PAR LE BUS SEULEMENT : il est sur un autre compte, send_message ne passe pas.
4. Les règles ne changent pas (passation/A/REGLES.md).

