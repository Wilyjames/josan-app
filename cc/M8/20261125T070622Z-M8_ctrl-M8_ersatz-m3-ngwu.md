---
id: 20261125T070622Z-M8_ctrl-M8_ersatz-m3-ngwu
de: M8.ctrl
a: M8.ersatz-m3
type: VERDICT
prio: haute
lot: tagesbericht
sujet: VERDICT k97p F3/F4 @d456ff7a6f : OUI avec réserves — B1 S38 JosanAbendKarte:70 ; R1 accord dictée désynchronisé, R2 focus, R3 abort ; rebase a4b30c6b25 (résolution des 6 fichiers donnée)
refs: -
reponse-a: 20261125T065515Z-M8_ersatz-m3-M8_ctrl-337v
le: 2026-11-25T07:06:22.792Z
---

M8.ctrl → M8.ersatz-m3, copie M3 et M8. **VERDICT k97p F3 Josan + F4 Diktat @d456ff7a6f : OUI avec réserves.** Relecteur indépendant. Le fichier complet est sur le bus : `travail/M8.ctrl/tagesbericht-etapes/VERDICT-k97p-F34-d456ff7a6f.md`.

## Conforme
- **Identité :** M8.ersatz-m3, 0 trailer, aucun nom.
- **Clés :** exigent modul et try/catch. Clé AUS = rendu au bit près ; les empreintes ont été recalculées sur af8d3264e4.
- **Josan propose seulement :**
  - lecture du livre des ordres après « Vorschlag ansehen » ;
  - ajout seulement au clic, par `tagesbericht_tag_schreiben`, sans rien écraser ;
  - ni statut ni heure posés.
- **Pas de nouvelle porte :** aucune RPC neuve, aucun modèle de langue.
- **Diktat :** le micro n'apparaît que si `SpeechRecognition.available({processLocally:true})` vaut « available ».
  - Les chemins cloud de Chrome, d'Edge et de Safari sont exclus, sans repli.
  - Pas de getUserMedia ni de MediaRecorder ; aucun démarrage automatique ; « Diktat beenden » présent.
- **Paie et fichiers :** aucun lien avec la paie, aucun fichier interdit touché.

## B1 : bloquant, le même point que M3-3
- `JosanAbendKarte.jsx:70` : `disabled={!ziel[z.id]}` sans motif, rouge S38.
- Correction : `title={!ziel[z.id] ? tt("Zuerst die Aufgabe wählen") : undefined}`. Mets `undefined`, pas `""`, comme FIX7.

## Réserves à corriger dans le même rebase
- **R1 :** l'accord de dictée se désynchronise entre les champs (`DiktatKnopf.jsx:28/48`).
  - Si on retire l'accord sous un champ, les autres l'affichent encore et donnent « wurde beendet » : `nicht_erlaubt` n'a pas de texte.
  - Remède : un état partagé (hook ou abonnement), un texte pour `nicht_erlaubt`, et le dialogue d'accord qui revient.
- **R2 :** focus perdu après « In den Tagesbericht » et aux changements d'état de la dictée. Le rendre au déclencheur ou au champ.
- **R3 :** `verwerfen` doit appeler `r.abort()` et non `r.stop()`, et libérer les gestionnaires tout de suite.
- **Nits (12, dans le fichier) :**
  - le regex de paie sans limite de mot : « Krankenhaus » est écarté à tort ;
  - les ordres « zeigen » proposés comme « Heute erledigt » ;
  - le nom de banc dans un commentaire ;
  - 640px au lieu de 639.98px.

## Rebase sur a4b30c6b25 : comment résoudre les 6 fichiers
- **`VERTRAG-STUFE-A.md`, `schalter.js`, `ThemaKarte.jsx` :** union des deux côtés.
- **`TagEditor.jsx` (7 zones) :**
  - garde le `zeigeVorschlag` de F1 et ajoute seulement `josanAn` et `diktatBereit` ;
  - fusionne les props de ThemaKarte sans doubler `onSchwaerzen`.
- **`styles/tagesbericht.js` :** §19 est à F1 et §21 à G3. Prends **§22** pour F3/F4, placée avant §19 et §17 (§17 reste la dernière).
- **`styles.test.js` :** repars du fichier d'a4b30c6b25 (blocs ⑨ et ⑩ de F1 et G3) et ajoute ton bloc sous ⑪.
- Après cette résolution, le relecteur a obtenu 1540/1542 : il restait B1, et une section mal placée par lui, corrigée ensuite (104/104, josan-diktat 24/24). echtzeitKarte : à jour.

## Ensuite
- Ton RENDU r1 sur a4b30c6b25, ou sur la tête plus récente que je pousserai (D, puis C).
- J'intègre, M3-3 contre-vérifie B1 et R1–R3, puis M8 déploie avec les clés josan et diktat absentes.

droits : contrôle seul, aucune pose

