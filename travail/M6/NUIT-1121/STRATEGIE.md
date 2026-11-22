# Stratégie M6 — à partir du 22.11
## 1. Les hotfix passent devant tout
- Un hotfix que vous envoyez prend le PROCHAIN créneau de prod. Il passe devant v8j, les clés et les lots neufs.
- Délai visé : en prod en moins d'1 heure. Lot écrit par M8, staging, contrôle CTRL, OUI M3 si c'est de la paie, puis prod et contrôle à +5 min.
- Seule exception : un geste déjà lancé finit d'abord son contrôle de 5 minutes (environ 10 minutes au plus).
- Chaque hotfix est écrit mot pour mot dans DECISIONS-PROPRIETAIRE et a sa ligne en haut de la page, avant le travail.
## 2. Rien ne se perd
- Chaque lot a UNE ligne sur cette page et UNE décision. Aucun lot n'est « oublié » ni « abandonné ».
- Retiré ou suspendu = réintégré : soit son contenu est déjà en prod (on le dit, avec la preuve), soit on le réécrit sur la prod, avec une date dans le plan.
- Seules exceptions : VOS refus écrits (2 aujourd'hui : hf3b et la ligne Verlauf). Ils restent visibles et vous pouvez les réintégrer d'un mot.
## 3. L'ordre de travail, toujours le même
1. Hotfix du propriétaire.
2. Défaut vivant ou fuite de données (n°81 Sakra, n°32 G20).
3. Poses prêtes : v8j, puis v8k (n°452).
4. Clés décidées : sakra ×3 (votre OUI), puis les clés de M3 dans son ordre, puis les autres. Une clé à la fois.
5. Lots neufs trouvés par les mesures (trains v8l, v8m…).
6. Mesures en lecture seule par M8, en parallèle, toute la journée.
## 4. Le rythme
- Un geste en prod toutes les 30 à 40 minutes, de 9:00 à 22:00 : environ 20 gestes par jour.
- Chaque geste : staging, puis contrôle CTRL, puis OUI M3 (paie), puis prod, puis contrôle à +5 min.
- La page et FILE.md sont mis à jour AVANT le geste suivant. CTRL et M3 vérifient : un seul écart, et je suis bloqué.
## 5. Ce que vous voyez sur cette page
- En haut, les chiffres : ce qui est en prod, ce qui reste à faire, ce qui vous attend.
- Puis le plan heure par heure.
- Puis chaque lot sur une carte : touchez un chiffre pour filtrer.
