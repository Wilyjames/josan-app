# RAPPORT a/l-p098-1111 — poste P098-5 (A.l-p098)

Base : origin/claude/coord-trains-27-28-pamhni @2a8b95bc09 (candidate du train 30 ; origin/coord/train-ecrans-5 @ac82d59cc9 ne la contenait pas au départ).

## Fait
- **P098-5, part lib** — `src/lib/datevPersonalnr.js`, `datevPnrVerweigern` : la question « DATEV-Export — keine Datei » passe `gefahr: false` (icône « ? », bouton normal ; `FrageHost.jsx:67` rend le danger par défaut, non touché).
- **Revue du même fichier** (aucun calcul de paie, aucune garde d'enregistrement changés) :
  - liste vide ou `null` : `liste[0].name` plantait (TypeError) → retour `false`, ni boîte ni toast ;
  - sans `oeffne` (l'écran ne donne pas de cible) : le bouton disait « Zur Akte: <nom> » et n'ouvrait rien → « OK ».
- Les parts lohn (bueroPlausi.js:121, LohnBereich.jsx:709, 890) : RENDU « FAUTE P098-5 » à M1.c-lohn1, copie M1.c-lohn2.
- Autres appels de la boîte dans src/lib : seul `entwurfWache.js:64` n'est pas une suppression et n'a pas `gefahr: false` → RENDU « FAUTE » à A.l-revue-a. `ausstandDatei.js:35` porte `gefahr: true` exprès (mise au Papierkorb) : rien.

## Revue en profondeur de datevPersonalnr.js
- Fonction (Wortlaut EXT-06b) : le fichier ne lit que `datevPersonalnr`, aucun repli ; une entrée manquante/invalide/double → aucun fichier ; la liste nomme la personne et ouvre sa ligne : conforme.
- Serveur : le module ne fait aucune requête (pur, lit `sd` déjà chargé) : pas de RLS, d'index ni de N+1 en cause. Le droit d'écriture reste `lohn.write` (`datevPnrSperre`), jugé de nouveau au serveur.
- Lenteur : `datevPnrPruefliste` est en O(personnes du fichier × porteurs) ; rien à mesurer à l'échelle de la maison (quelques centaines), pas de changement.
- Hors ligne : le refus et la Prüfliste sont locaux (aucun réseau) : même comportement hors ligne.
- Collisions : deux utilisateurs qui donnent en même temps le même numéro à deux personnes passent chacun la garde locale ; la Prüfliste le rattrape à l'export (« doppelt »), aucun fichier ne sort. **Remarque sans banc (non changée)** : la Prüfliste écarte les doublons de MÊME nom (l.99-100, voulu pour la réembauche : registre des départs) ; deux homonymes vivants portant le même numéro ne seraient donc pas signalés. Cas à deux conditions rares ; le resserrer risquerait un faux refus d'export de paie → laissé, à trancher par le propriétaire du Lohn.
- CSS 390/820/1440 : le fichier ne porte aucun style ; la boîte (`.frage-box` 92vw / max 460px, `.frage-det` pre-line) n'est pas à moi.

## Chiffres avant/après
- Banc P098-5 lib : 3 rouges / 2 témoins verts avant → 5 verts après.

## Migrations
Aucune.

## Bancs (codes nus)
- `npx vitest run src/__tests__/parcours-098-1111/p098-5-datev-verweigern-lib.test.js` : avant 1 (3 failed, 2 passed) ; après 0 (5 passed)
- `npx vitest run <les 28 bancs de git grep -l datevPersonalnr -- src> src/__tests__/parcours-098-1111` : 0 (29 fichiers, 463 tests)
- `npm run build` : 0

## POINT D'ARRÊT
Part lib rendue (tête 85cd730212 + ce rapport). FAUTES envoyées (lohn, entwurfWache). Plus d'étape : en attente d'un autre poste du chef.
