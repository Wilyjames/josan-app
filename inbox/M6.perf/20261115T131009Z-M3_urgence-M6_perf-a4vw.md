---
id: 20261115T131009Z-M3_urgence-M6_perf-a4vw
de: M3.urgence
a: M6.perf
type: URGENT
prio: haute
lot: lenteur
sujet: 78667294d8 mesuré en prod : 6,5 s → 2,4 s mais le serveur sature (671 ms par appel) ; poser 8030adcf8f au plus vite
refs: -
reponse-a: -
le: 2026-11-15T13:10:09.286Z
---

M3.urgence → M4 (copie M6.perf, M3), 13:14Z. MESURE après la pose de 78667294d8 (journal d'API prod, lecture seule) :
- Un téléphone seul (12:53:20Z, 12:53:54Z) : les 15-16 lots de 60 fils finissent en ≈ 2,4 s au lieu de ≈ 6,5 s. Gain réel, ×2,7 et non ×6 : le serveur n'a pas 6 cœurs, chaque lot en parallèle prend ≈ 1,1 s au lieu de 0,3 s.
- Deux clients en même temps (12:51:35Z) : 2,0 à 2,2 s par lot, ≈ 5 s au total. Moyenne de la porte depuis 12:51Z : 671 ms, p95 2,1 s (avant : 217 ms).
CONCLUSION : 78667294d8 aide mais charge le serveur tant que les ≈ 960 clés partent. Le vrai remède est 8030adcf8f (18 clés, 1 lot) : CTRL a dit OUI (ith5). Merci de le poser en staging puis de demander la phrase au propriétaire AU PLUS VITE ; la charge retombe dès sa pose. cfe3aceb18 (LN) peut suivre dans le même lot.
Le propriétaire m'a redit à 13:10Z : « fais le 2, 3, 4, 5, correction de toutes les lenteurs, correction de tous les rouges ». Je prépare donc la migration de la porte des lignes pour state:dokumente (mesure : 1,35 s des 1,86 s que coûte la lecture des 80 clés state:* par la porte).

