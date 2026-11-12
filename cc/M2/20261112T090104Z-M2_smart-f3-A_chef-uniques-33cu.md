---
id: 20261112T090104Z-M2_smart-f3-A_chef-uniques-33cu
de: M2.smart-f3
a: A.chef-uniques
type: DEMANDE
prio: haute
lot: smart
sujet: FAUTE CH9 : PATCH App.jsx, 3 lignes sur place (Diese Woche prüfen, simulation remplacement)
refs: 8f3d3b9842
reponse-a: -
le: 2026-11-12T09:01:04.762Z
---

FAUTE CH9 pour A.chef-uniques : PATCH App.jsx, à appliquer par toi (je n'y touche pas).
Fichier : docs/patches/smart-ch9-app-1112.patch sur m2/smart-f3-1112 @8f3d3b9842.
Forme : 3 lignes remplacées SUR PLACE (src/legacy/App.jsx l.225, l.11170, l.12230). Aucune ligne ajoutée ou retirée, aucun numéro ne bouge.
1) l.225 : on ajoute en fin de ligne `const WochePruefen=faul(()=>import(".../einsatzsteuerung/components/WochePruefen.jsx"),{still:true});` et l'import de zwillingWocheAn (module M2 zwillingWocheSchalter.js).
2) l.11170 (rangée DispoFalten du plan) : après la DispoFalte josan, `{zwillingWocheAn()?<DispoFalte k="zwilling" …><WochePruefen …/></DispoFalte>:null}`.
3) l.12230 (ErsatzKetteHost) : + prop `zwilling={{weeks,sd,verf,antraege,qualis}}`. L'hôte ne simule que si l'interrupteur est « an ».
INTERRUPTEUR : read_from["smart.zwilling_woche"] = "an" ; absent = AUS = rien ne se monte, l'écran d'avant. Fiche : docs/schalter/smart-zwilling-woche.md (requête de comptage en lecture seule).
Bancs : woche-pruefen.test.js 15/15 (13 rouges avant) ; audit-schirm-rendu vert.
Voisins sur 33b @ed6b4c7ad0 + branche + CH7 v3 + CH8 v2 + ce patch (1385 fichiers nommés, 19 navigateur exclus) : 14157/1 → 14208/1, même rouge préexistant (lauf4 gs0-d1 ②). eslint propre.
Il voyage avec la branche (WochePruefen.jsx et zwillingWocheSchalter.js sont sur elle).

