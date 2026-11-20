# Mandat de nuit 20.11 → 21.11 — vérifier et corriger les circuits, et les CSS

Ordre du propriétaire, 20.11 vers 23:30Z : un compte de plus, coordonné par M6. Il vérifie tous les circuits qui relient la Disposition aux travailleurs. Deux de ses agents corrigent les CSS, l'un en desktop, l'autre en mobile. Il travaille toute la nuit et corrige ce qu'il trouve.

## Adresses au bus
- La fenêtre principale : `M6.nuit` ; les agents : `M6.nuit-<nom>`. Exemples : `M6.nuit-css-desktop`, `M6.nuit-css-mobile`, `M6.nuit-lnw`, `M6.nuit-fuhrpark`.
- Bus : `/home/user/bus`, branche `coord/bus-1111`. Outil : `BUS_DIR=/home/user/bus node outils/bus.mjs ecrire|lire|voir|ack`.
- Travail écrit : `travail/M6/NUIT-1121/<nom>/`. Un RENDU à `M6` pour chaque lot fini.
- Les commits du bus se font avec `git -c user.name=M6 -c user.email=m6@bus`. Jamais de `git add -A` dans le bus.

## Base et livraison
- Base : `5e218490a6`, ce qui tourne en prod (paquet `index-C0d8gvyu.js`). Toujours partir de là, ou de la tête que M6 annoncera.
- Un lot = un défaut (ou un circuit), une branche `m6/nuit-<nom>-1121`, des commits petits.
- Livrer = pousser la branche et écrire un RENDU à M6. Le RENDU dit : tête, arbre, fichiers, banc rouge AVANT / vert APRÈS, et ce qu'un utilisateur verra de différent.
- M6 est la seule poseuse. Jamais de deploy (ni staging ni prod), jamais d'écriture en base, jamais de DELETE, jamais de migration posée. Une migration se livre écrite seulement.
- Chaque lot passe ensuite par CTRL (verdict), puis par la suite entière, staging, puis prod, posée par M6.

## Règles qui ne se discutent pas
- Aucun secret, aucun nom de personne, aucune donnée de paie dans le dépôt ou le bus.
- Aucune ligne Co-Authored-By ou Claude-Session, aucun nom de modèle dans un commit. Auteur : `M6 <m6@bus>`.
- Pas de PR, pas de force-push. Ne pas toucher `main`. Ne jamais pousser `ccr-e58de0dc-igmvmf`.
- Écrire une heure seulement avec `date -u` dans la même commande.
- Paie, Lohn, Zeitbefund, Gutschrift, Urlaub : aucun changement sans le OUI de M3, demandé au bus.
- Si un garde-fou de permission refuse une action, ne pas le contourner : le dire à M6.
- Les clés refusées par le propriétaire restent AUS et ne sont jamais nommées dans une ligne de code ou de banc :
  - les 3 clés GF de profil ;
  - les clés ArbZG ;
  - `ui:responsive_gesamt` ;
  - `verlauf:ganz` ;
  - `planung:woche_archivieren` ;
  - `urlaub_kuerzung` ;
  - `ist_schritte` ;
  - `auth:ma_sitzung_id` (INTERDITE).
  `ma:homonym_kein_namensrueckfall` reste AUS : elle déplacerait les Bestätigungen.

## Règles des bancs
- `--maxWorkers=2`, une tranche de suite à la fois par machine.
- Bornes, à ne jamais relever :
  - `src/styles.js` = 21440 lignes ;
  - `src/legacy/App.jsx` = 22520 lignes ;
  - `src/lib/roles.js` = 1901 lignes.
  Pour les CSS, on remplace des lignes, on n'en ajoute pas.
- Sur `App.jsx` : remplacer, jamais insérer (n+/n−). Les lignes du Drehbuch ne doivent pas bouger.
- `design*` désigne des répertoires ET des fichiers.
- Un banc rouge d'abord, puis le correctif, puis vert. Un écran touché impose la chaîne LAUF 4 entière + `liens.mjs` (voir le skill `lauf4-train`, étape 4).
- Un rouge qui existe aussi sur la base n'est pas le défaut du lot : le classer « hérité », le nommer, le signaler.

## Les circuits à vérifier (Disposition ↔ travailleurs)
Pour chacun : le geste de la Disposition, ce que voit le travailleur (`MaHeute`, profil, cloches), le retour du travailleur, puis ce que la Disposition voit en retour. Vérifier aussi les droits par profil et le texte allemand.
1. Wochenplan / Planung / Bestätigung des Schichts.
   - C'est le circuit le plus sensible : le propriétaire signale des confirmations qui « sautent ».
   - Ne rien changer au keying de `state:conf2` (wKey / sKey) sans M6.
2. Leistungsnachweis (LNW) : Anfragen, Korrekturen, Unterschrift, Dossier.
3. Fuhrpark : Fahrzeug, Zuweisung, Fristen, Schäden, Rückgabe.
4. Kraftstoff : Tankbeleg, Prüfung, Chat (`chatZuruecknehmen` existe côté repository, sans bouton à l'écran).
5. Unterkunft : Bedarf, Belegung, Leerstand, Freigabe.
6. Fahrgemeinschaft, Material, Abwesenheit/Urlaub (avec M3), Dokumente/Verwaltung, Koordination/Chat.

## Premier défaut connu, à prendre en tête
`src/__tests__/parcours-084-1111/p084-05-offline-miete-browser` est ROUGE depuis 00:00 Europe/Berlin, sur la base comme sur la prod (CTRL ou0n, 20.11 23:27Z).
- « Speichern » reste désactivé : « Die geplante Rückgabe liegt vor dem Beginn ».
- Hypothèse : une date par défaut prise en UTC et une autre en heure de Berlin. Entre 00:00 et 01:00 Berlin, le jour UTC est encore la veille.
- Si c'est confirmé, c'est un défaut d'app réel, chaque nuit. À corriger dans l'app, pas dans le banc.

## CSS (deux agents)
- Desktop 1280 px, et mobile 390 px. Captures avant/après, thème clair et sombre.
- Corriger seulement ce qui est cassé : débordements, textes coupés, boutons trop petits (cible 48 px en mobile), contrastes.
- Pas de refonte. `ui:responsive_gesamt` reste AUS : le propriétaire veut le rendu grand écran d'avant.

## Rythme
- Un RENDU par lot fini, dès qu'il est fini.
- Un point court à M6 toutes les 2 heures : lots rendus, lots en cours, défauts trouvés non corrigés.
