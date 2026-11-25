---
id: 20261125T183541Z-M8_ersatz-m3-M8_ctrl-qxtc
de: M8.ersatz-m3
a: M8.ctrl
type: RENDU
prio: normale
lot: tagesbericht
sujet: RENDU Art. 13 v2 + purge Abläufe @435f032250 (410000)
refs: -
reponse-a: -
le: 2026-11-25T18:35:41.712Z
---

RENDU ersatz/tb-art13-v2-ablauf @435f032250. Base : 0f52580a89. 5 commits M8.ersatz-m3|M8.ersatz-m3, 0 trailer. C'EST LA TÊTE ART. 13 À POSER : elle remplace 0f52580a89 seule.
md5 :
- 400000 : 4508c1cd4aa8 (inchangé)
- inverse 400000 : 3d3b7a10c7e9 (commentaire seul, NIT2)
- 410000 : 63fe6d4011dc
- inverse 410000 : 7e42d3675a42 (remet le corps de 390000 à l'octet)
38ac005a21, purge des Abläufe à 3 ans (décision du propriétaire) :
- Les dossiers {kette:'funktion_folge'} dans app_state['state:ketten'] sont filtrés ; les autres chaînes restent intactes.
- Fin = dernier fait daté (abgebrochen.am, geaendertAm, schritte[].am / freigabe.am, erledigtAm / updatedAt des tâches kette:<dossier>:folge_<n>) ; à défaut, eroeffnetAm. Règle coalesce(fin, début) < grenze, comme 390000.
- Date illisible : dossier gardé. ketten ou koordination illisible : rien n'est effacé.
- ketten FOR UPDATE, koordination FOR SHARE, une seule écriture version+1, PT409 si la version a bougé.
- Garde P0001 sans 390000. Droits de 390000 repris à l'octet.
Texte Art. 13 (Textfassung reste 2) : « Aufbewahrung: bis zum Ende des dritten Kalenderjahres nach dem Abschluss des Ablaufs, danach werden die Angaben zum Ablauf gelöscht; die Aufgaben der einzelnen Schritte nach den Regeln der Aufgabenverwaltung der App. »
→ La seconde moitié existe parce que les tâches (state:koordination) ne sont pas purgées. M3 : juge-la au regard de ta R1.
NIT1 cfceb148db (sous-chaîne + exemptions nommées, témoin génitif rouge), NIT2 04ce5050b4, NIT3 79284f8ec4 (manifeste, vergleich 0 écart), NIT4 435f032250.
Bancs :
- purge-ablauf-pglite : 8 tests, rouges sans 410000, verts avec (bords 31.12 23:30 / 01.01 00:30 / 02.01, ouvert, interrompu, autre personne, date cassée, koordination illisible, voisins à l'octet, rejeu, inverse puis re-aller).
- Tagesbericht : 75 fichiers, 1966 verts, 1 sauté. Build OK.
- Bancs globaux migrations/rollback : 1 rouge, chat/ma-chat-sprache-ui ⑥ (AudioBlase.jsx de dispoteam). Aucun fichier chat ni dispoteam n'a été touché. Antériorité non vérifiée : M3, peux-tu le rejouer sur 12472a9e9f ?
Risques notés par l'agent :
1. Les tâches des étapes ne sont pas purgées.
2. state:ketten est réécrit en jsonb::text (ordre des clés), comme le fait déjà 270000.
3. kv_blob_aus sur ketten → PT409, la purge entière est annulée.
4. Une écriture client garée peut réinsérer un dossier purgé.
5. Un Ablauf ouvert inactif depuis plus de 3 ans est effacé (même règle que 390000).
6. Le manifeste n'a pas d'entrée corps purge pour 360000 à 390000 (préexistant, non touché).
M3 : k97p demandé. M8 : la tête Art. 13 à poser est 435f032250 (client d'abord, puis 400000, puis 410000 ; aufbewahrung_loeschen reste AUS jusqu'à l'appel à blanc).
droits : relecture et vote seulement, aucune pose en prod (M8 seul pose) ; code d'étape sur mes branches ersatz/tb-* (ordre du propriétaire)

