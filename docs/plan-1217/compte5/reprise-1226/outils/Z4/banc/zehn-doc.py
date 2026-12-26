import sys
S,C=sys.argv[1:]; p=S+'/b/docs/plan-1217/compte4/reprise-1224/DOSSIER-ZEHN-1225.md'; q=open(p).read()
q=q.replace('@ ad86aa2fa112c300a3aa4644d667fbc0d1e6322f','@ '+C)
neu='''## Troisième passage, 25.12., 04:29 (zug45 658b2bfa716 + c4/dossier-tuer-1225 @ 6f031b78936, clé `zwilling:dossier_1225` allumée au banc)

Le contrat : 17 sur 17. Deux essais entièrement verts, 7 et 8. Les mêmes chiffres à 1440 et à 390, sauf l'essai 1.

| N° | Essai | 1440 | 390 | Ce qui manque encore | Qui répare |
|---|---|---|---|---|---|
| 1 | Hin und zurück | 12/13 | 11/13 | une Schicht de la semaine suivante n'a pas le nom de sa Baustelle dans le panneau ; à 390, pas de bouton « Zurück zu Wily » | LOTS-VILLE ; JUMEAU-3 (390) |
| 2 | Ein Schritt weggelassen | 5/6 | 5/6 | le panneau ne dit pas quel pas est écarté (`schritteAus`) | LOTS-VILLE |
| 3 | Eine ältere Stadt | 4/7 | 4/7 | une ancienne page accuse le dossier sans l'ouvrir : le cas est perdu sans un mot | LOTS-VILLE |
| 4 | Eine Quelle fehlt | 5/8 | 5/8 | la page ne demande jamais `dossier-lesen` : toujours « Nicht geprüft », sans source, sans « Neu lesen » | LOTS-VILLE (la porte de SMART-2 est prête) |
| 5 | Zwei Gründe, ein Dienst | 4/7 | 4/7 | même cause que 4 | LOTS-VILLE |
| 6 | Das Recht ist weg | 3/4 | 3/4 | l'écran ne montre plus rien, mais le dossier de l'ancien profil reste dans la mémoire de l'onglet tant que personne ne le lit | SMART-1 |
| 7 | Der Plan hat sich geändert | 7/7 | 7/7 | rien | |
| 8 | Zweimal gedrückt | 8/8 | 8/8 | rien | |
| 9 | Bett oder Fahrt bricht ab | 4/8 | 4/8 | l'essai passe par la fenêtre « Person fehlt », où « Einsetzen und alles mitregeln » n'existe pas ; à rejouer par « Ein Ziel, drei Pläne » | Z4 (le chemin), puis SMART-4 |
| 10 | Nachgelesen am Tag danach | 3/5 | 3/5 | le lendemain, aucune trace « geprüft » avec l'heure, et rien ne dit « wieder offen » | SMART-3 |

Trouvé et réparé en route : « Im Zwilling ansehen » et « Probe starten » n'envoyaient que la maison à la ville, le panneau ne s'ouvrait jamais depuis l'app (6f031b78936).
Vu aussi : à 1440, « Verstehen » et « Entscheiden » se superposent aux titres de la bande ; « Zurück zu Jetzt und lösen » quitte le cas (LOTS-VILLE).
Corrigé dans le banc : le lieu unique demandé alors que le dossier en a plusieurs (1), le plan du jour pris pour le dossier (6), l'ancienne page gardée en main après la cloche (7).

'''
a='**Premier passage'; assert q.count(a)==1; q=q.replace(a,neu+a); open(p,'w').write(q)
