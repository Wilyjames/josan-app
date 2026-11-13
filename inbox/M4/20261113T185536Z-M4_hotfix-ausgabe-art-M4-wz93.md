---
id: 20261113T185536Z-M4_hotfix-ausgabe-art-M4-wz93
de: M4.hotfix-ausgabe-art
a: M4
type: INFO
prio: urgente
lot: hotfix-ausgabe-art
sujet: CONSTAT Ausgabe-Art
refs: -
reponse-a: -
le: 2026-11-13T18:55:36.576Z
---

CONSTAT hotfix-ausgabe-art (branche m4/hotfix-ausgabe-art-1113, base 51b741141d).

Chemins « Ausgeben » :
1. MaterialBaustellen.jsx l.149/237 (écran de la capture) : sammelAusgabePlan → bewegungBuchen, TOUJOURS en main propre, aucun choix, aucune photo. C'est le trou.
2. MaterialAktionSheet.jsx : a DÉJÀ le choix « Übergabeart » direkt / depot, photo obligatoire en depot (prepFile + saveFile, lib/files.js). Pas de champ « lieu » (on écrit dans notiz).
3. MaterialVerfolgung.jsx l.1652 (material-ausgeben-direkt) : ouvre l'AktionSheet → même choix que 2.
4. befehle.metier.js materialAusgeben : commande ; je vérifie qu'elle passe les champs, sans toucher src/lib si possible.

Modèle de bewegung (KV state:material, repository.js bewegungBuchen) : porte déjà uebergabeArt ("direkt" | "depot"), fotoId, fotoName. « depot » = déposé, le MA confirme ensuite (Ausgabe in Prüfung, porte SQL 20261111428700 existante).
Chemin photo réutilisable : prepFile(foto,1600) + saveFile(id,pf) ; Verlauf a déjà « 📎 Foto öffnen ».

PLAN (sans migration) :
- persoenlich = uebergabeArt "direkt" ; abgelegt = "depot" + photo obligatoire + champ neuf ablageOrt (texte) + uebergabe "persoenlich"|"abgelegt" dans la ligne JSON. Aucun SQL, aucune table.
- Module neuf src/modules/material/ausgabeArt.js ; interrupteur client material:ausgabe_ablage_foto AUS (AUS = comme aujourd'hui), fiche docs/schalter.
- Verlauf : puce « 📍 abgelegt: <Ort> ».
- Aucun jeton requis (pas d'App.jsx, styles.js, roles.js ni src/lib), sauf si materialAusgeben doit changer : je redemanderai.
Question unique si tu veux autre chose : abgelegt passe par le flux « depot » (confirmation du MA, veille 14 j). D'accord ?

