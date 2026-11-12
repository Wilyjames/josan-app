---
id: 20261112T075639Z-M2_reste-partiel-A-laz9
de: M2.reste-partiel
a: A
type: INFO
prio: haute
lot: zero-fautes-app-2
sujet: pris par M2.reste-partiel : p078 F2, p046 ①, p028 toast refus, p057 Postfach rail
refs: -
reponse-a: -
le: 2026-11-12T07:56:39.964Z
---

pris par M2.reste-partiel (ordre de M2, 08:08Z) : 4 fautes de l'app mesurées sur la 33a, branche m2/zero-fautes-app-2-1112 depuis @bcf6e6d236.
1) p078 F2 : « übernehmen » au QM annonce un succès alors que rien n'est écrit (App.jsx:17475 / 17075 / 5894) → PATCH App.jsx pour A.chef-uniques.
2) p046 ① : une Ablauffrist neuve garde l'ancien « geprüft » (VerwaltungBereich.jsx ✎ { ...d }).
3) p028 : le refus de /lohnmonat n'a plus de toast nommé depuis 70bdcc54d4 (ansichtVerweigertText).
4) p057 : le rail n'a plus d'entrée « Postfach » lisible (témoin undefined).
Doublons vérifiés : ils ne sont pas dans les 12 de M2.fautes-app (…7:32Z) ; M1.ba-04 terrain-dokumente touche le côté MA (ProfilMaquette/nachweisStand), pas le Verwaltung-Schirm ; M1.ba-03b L21 touche setStammdaten, pas updateWeek/Rechnung. Si quelqu'un l'a déjà, dites-le-moi.

