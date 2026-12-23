# PRÊT : anciens lots « Projekte, Koordination, Controlling » (C4-ABNAHME-2, 24.12.2026)

**Branche** `c4/anciens-projekte-1223` @ `aa82f5fc6df`, sur `c4/h98-konto-1223` @ `568046df360`. Aucune migration. Entête et navigation inchangées.
Les 15 verdicts sont dans `registre/ANCIENS-LOTS-1223.tsv` : 3 branches REPRIS en partie, 12 REMPLACÉ (l'app d'aujourd'hui fait déjà la même chose).

| Clé neuve (éteinte) | Ce qu'elle apporte | Conseil |
|---|---|---|
| `projekte:plan_ab_morgen_1223` | « Ab morgen geplant: 42 Schichten · 315,0 Std. » sous les chiffres du projet | allumer |
| `projekte:nachtrag_spur_1223` | sur la carte d'un Nachtrag : le motif de la Stornierung, la dernière correction avant → après | allumer |
| `koordination:wiederkehr_melden_1223` | un même genre de problème vu trois jours en quatre semaines devient une Aufgabe du Teamleiter | à décider : des tâches neuves naîtront |

**Le trou trouvé** : `koordination:befund_wiederkehr` est allumée en production, mais aucun écran n'appelait sa porte. Elle ne faisait rien.

**Vu dans l'app montée** (données inventées, carte de production, clés du lot allumées puis éteintes) :
- Projektmanager, 1440 et 360 : les trois lignes, rien ne déborde ; éteint : aucune des trois.
- Geschäftsführung, 1440 : rien n'est écrit avant un geste ; après, trois genres de problèmes notés ; au troisième jour, une seule Aufgabe,
  « Organisatorisches Problem klären: LV-Wächter ». Éteint : rien n'est écrit. Les deux premiers jours ont été posés à la main dans la base d'essai.

**Essais** : modules koordination et projekte verts ; 347 fichiers voisins : 6 rouges, les mêmes 6 sur 568046df360 sans ce lot.
**Non fait** : le Nachtrag dans un projet au « modèle » (ligne montée sous « … », pas vue), la suite entière.

**Mode sombre** (24.12.) : les lignes des deux clés `projekte:` vues en 1440 et 360, lisibles, rien ne déborde. Thème posé sur la page, pas choisi dans les réglages.
