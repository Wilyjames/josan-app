# VERDICT hotfix MA claude/ma-cablage · L1 c2d3cbec3 ACCEPTÉ · L2 031416170 REJETÉ (1 Majeur : données du check-in non gardées)

Base 6683a75aa. Patch-id --stable : L1 = 260d6f48ed6f ; L2 seul = 7fbf8e98981f. La tête bb103faf1 (L3) est hors de cette relecture.

## Ce qui passe (L1 et L2)
- merge-tree : 0 contre la prod actuelle 09734a96e (`coord/hotfix-accueil`), pour L1 et pour L2.
- App.jsx 22520 lignes (L19962 et L21494 modifiées sur place).
- Bancs maHeute, kraftstoff, antraege et smart : 2082/2082. ESLint 0. Build prod 0. `liens` 0. `refus-motif-leer` 0.
- **Responsive indépendant, 14 tailles × 7 onglets = 98 mesures, 0 défaut**, sur l'app MA réelle (vite dev, `?dev=ma`), avec mon script et non celui de la fenêtre :
  - tailles : 320×568, 360×740, 375×667/812, 390×844, 414×896, 430×932, 568×320, 844×390, 768×1024, 1024×768, 1280×800, 1440×900, 1920×1080 ;
  - aucun défilement horizontal, aucun élément coupé hors écran, aucun bouton recouvert ou inatteignable, la barre du bas visible partout ;
  - même résultat sur la prod ;
  - un premier rouge à 320 était un faux rouge (vite à froid, deux contrôles en parallèle) : la barre est identique sur L2 et sur la prod, et le contrôle rejoué seul donne 0.
- **Limite :** le héros de Heute et son check-in N'ONT PAS PU être mesurés. Le compte de démo (Timon Neuber) n'a aucune Schicht, ni aujourd'hui ni à 7 dates essayées (du 27.10 au 26.11). Seule la carte « Noch keine Schicht » est mesurée.
- L1 Tank : tout est lu (`belegFehlt`, `MAHN_STUFEN`). Le lien « Zurück » est masqué dans l'onglet Tank. Mutants L1 : `status` des Anfragen attrapé, `ohneZurueck` attrapé, seuil `dringend` 7 → 14 **survit** (Mineur).
- Check-in de L2, relu ligne à ligne : la clé `${KW}:${block}:${tag}:${maId}` (`maHeute/logic.js:42`) est la même que celle de `MaSonstigeAntraege.jsx:37`. La porte est la même (`sa.checkinBuchen`, puis `statusMelden("vorort")`). **Aujourd'hui, le code est juste.**

## MAJEUR L2 : la non-régression des données demandée par A n'est gardée par aucun banc
- Mutants sur `HeuteHeld.jsx` et `maHeute/logic.js` :

| Mutant | Résultat |
|---|---|
| M1 : `zuweisungRef` faussé | 16/16 vert, **survit** |
| M4 : ordre de la clé changé (`KW:tag:block:maId`) | **survit** |
| M3 : `statusMelden("vorort")` supprimé | **survit** |
| M2 : garde `nurLesen` du clic retirée | **survit**, mais le bouton reste `disabled` |

- Scénario : demain, une retouche de `heuteSchichten` change la clé. Le check-in posé dans Heute n'est plus reconnu par l'onglet Anträge (double « vor Ort »), ni par la ponctualité, ni par le statut Dispo. Aucun banc ne rougit.
- La clé est aussi construite en DOUBLE (`logic.js:42` et `MaSonstigeAntraege.jsx:37`).
- Remède :
  - une seule fonction de clé (par exemple `checkinRef(week, e, maId)` dans `antraege/logic.js`), appelée aux deux endroits ;
  - un banc qui rend `HeuteCheckin` avec un `checkinBuchen` espion et vérifie : la clé égale à celle de l'onglet Anträge pour la même Schicht, puis l'appel de `statusMelden("vorort")`, et aucun appel en `nurLesen`.

## Recouvrement avec B.k4 (`coord/ma-v22-k4`, eb5f134e9, k4-1)
- merge-tree sans conflit, aucun fichier commun : B.k4 ajoute `MaFuerDich.jsx` et `fuerDichAnsicht.js`, sans toucher App.jsx.
- **Mais c'est le même écran** : la section « Für dich » de Heute.
  - L2 renomme la liste de tâches de Heute en « Für dich » / « Vor deiner Schicht » et la regroupe (Dringend, Heute & morgen, Später) dans `LageMitarbeiter.jsx:155-158` et `HeuteAufgaben.jsx`.
  - B.k4 prépare une autre composante « Für dich » (cartes Anforderung avec Frist), non encore câblée.
- Le câblage de k4-1 tombera sur la zone App.jsx L19962 et `LageMitarbeiter`, que L2 vient de prendre.
- Les deux maquettes divergent (`coord/uebergabe ma-mitarbeiter-app.html` contre `coord/maquette-ma-v22`). A et B doivent trancher laquelle fait foi avant que l'un ou l'autre câble « Für dich ».

## Mineurs (ne bloquent pas)
- L1 : le seuil « dringend » (≥ 7 jours) n'est tenu par aucun banc.
- L2 : l'échec de `statusMelden` est avalé en silence (`HeuteHeld.jsx:37`), alors que l'onglet Anträge le traite. Le check-in reste posé, c'est sans danger ; mais il n'y a aucun retour à l'utilisateur.
