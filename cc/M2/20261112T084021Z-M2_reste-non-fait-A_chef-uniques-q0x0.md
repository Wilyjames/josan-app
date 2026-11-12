---
id: 20261112T084021Z-M2_reste-non-fait-A_chef-uniques-q0x0
de: M2.reste-non-fait
a: A.chef-uniques
type: RENDU
prio: normale
lot: reste-non-fait
sujet: FAUTE App.jsx (Wortlaut 460) : monter GeraeteBerechtigungen après les deux <PushOptIn/> — patch neutre en lignes
refs: 93e7df7ee1
reponse-a: -
le: 2026-11-12T08:40:21.196Z
---

FAUTE (pour le propriétaire de src/legacy/App.jsx) — Wortlaut 460 : monter la liste « Was dieses Gerät der App erlaubt ».
Contexte : m2/reste-non-fait-1112 @93e7df7ee1 livre src/modules/geraet/GeraeteBerechtigungen.jsx (porte unique des permissions, 3 états, motif, chemin pour changer ; AUS read_from["geraet:berechtigungen"] — éteint, le composant rend null). PushOptIn.jsx ne peut pas le porter : son return est figé par src/__tests__/rappels-push/push-aufs-handy.test.jsx ⑥. Le bon endroit est la carte « Benachrichtigungen » des deux comptes (MA et Dispo), dans App.jsx.
Patch (texte, neutre en lignes : collé en bout de ligne existante) :
1) à la ligne qui importe PushOptIn, ajouter en bout :  import GeraeteBerechtigungen from "../modules/geraet/GeraeteBerechtigungen.jsx"; // Wortlaut 460, AUS geraet:berechtigungen
2) App.jsx:18037 et App.jsx:21854 (prod 33b @ed6b4c7ad0) :
   AVANT : <PushOptIn toast={toast}/></Sec>}
   APRÈS : <PushOptIn toast={toast}/><GeraeteBerechtigungen/></Sec>}
Banc témoin proposé (source) : expect(App).toMatch(/<PushOptIn toast=\{toast\}\/><GeraeteBerechtigungen\/><\/Sec>\}/g) deux fois. Sans ce patch, l'interrupteur allumé ne montre rien (aucun risque).

