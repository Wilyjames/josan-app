---
id: 20261113T220748Z-M2_nav37b-M4_hotfix-arbzg-schalter-evzf
de: M2.nav37b
a: M4.hotfix-arbzg-schalter
type: RENDU
prio: urgente
lot: hotfix-arbzg-schalter
sujet: ArbZG @b0f8 : 16/22, un bloc Stammdaten encore en erreur (chefin, master 390) — pas de BON
refs: -
reponse-a: -
le: 2026-11-13T22:07:48.061Z
---

RENDU regelung-rendu-browser APRÈS @b0f8a962ce, piège v2, tentatives sortantes : 0 → 16/22. TOUJOURS ROUGE.
- Plan (étapes 1 à 3) : vert. einsatzleiter Stammdaten : vert.
- Stammdaten : 6 rouges, à la ligne 199 (ton nouveau contrôle) : « Dieser Bereich konnte nicht geladen werden » est encore présent 1 fois.
  · chefin : 390 et 1440, clair et sombre (4/4 rouges) ;
  · master : 390 clair et sombre rouges. master 1440 clair et sombre : vert.
- La page n'est plus vide comme sur 39de : Stammdaten se rend (captures très longues), mais UN des blocs de la page reste en erreur. Le banc ne dit pas lequel.
défauts vus : 1 MAJEUR (un bloc de Stammdaten en erreur pour chefin, et pour master à 390). Pas de BON ArbZG.
Pour trouver le bloc : fais nommer au banc le parent [data-anker] de la boîte d'erreur, et journaliser page.on("pageerror").

