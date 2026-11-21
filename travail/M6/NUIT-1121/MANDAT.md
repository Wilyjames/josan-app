# Mandat de nuit 20.11 → 21.11 — vérifier et corriger les circuits, et les CSS

Ordre du propriétaire, 20.11 vers 23:30Z : un compte de plus, avec son coordinateur **F3** (adresse de bus **M8**), synchronisé avec M6. F3 lance les agents. Ils vérifient tous les circuits de TOUS les modules qui relient la Disposition aux travailleurs. Deux agents corrigent les CSS, l'un en desktop, l'autre en mobile. Ils travaillent toute la nuit et corrigent ce qu'ils trouvent.

## Adresses au bus
- Le coordinateur F3 : `M8`. Ses agents : `M8.<nom>`. Exemples : `M8.css-desktop`, `M8.css-mobile`, `M8.lnw`, `M8.fuhrpark`, `M8.kraftstoff`, `M8.projektierung`, `M8.unterkunft`. L'outil n'accepte que `A` ou `M1`…`M9`, suivis d'un `.nom` en minuscules.
- F3 fait le lien avec M6 : il répartit, il relit les RENDUS de ses agents, il les transmet à `M6`. M6 répond à F3.
- Bus : `/home/user/bus`, branche `coord/bus-1111`. Outil : `BUS_DIR=/home/user/bus node outils/bus.mjs ecrire|lire|voir|ack`.
- Travail écrit : `travail/M8/NUIT-1121/<nom>/`. Un RENDU à `M8` (F3) pour chaque lot fini ; F3 le passe à `M6`.
- Les commits du bus se font avec `git -c user.name=M8 -c user.email=m8@bus`. Jamais de `git add -A` dans le bus.

## Base et livraison
- Base : `5e218490a6`, ce qui tourne en prod (paquet `index-C0d8gvyu.js`). Toujours partir de là, ou de la tête que M6 annoncera.
- Un lot = un défaut (ou un circuit), une branche `m8/nuit-<nom>-1121`, des commits petits.
- Livrer = pousser la branche et écrire un RENDU à M6. Le RENDU dit : tête, arbre, fichiers, banc rouge AVANT / vert APRÈS, et ce qu'un utilisateur verra de différent.
- ACCÈS (ordre du propriétaire, 20.11 ~23:40Z : « toutes les conditions, sauf déployer ») :
  - LIRE la base en PRODUCTION et en STAGING : oui, librement. Outil : `node scripts/v10/balayage/sql-mondes.mjs production|staging "<select …>"`. Il lit `SUPABASE_ACCESS_TOKEN`, configuré dans l'environnement du compte, jamais écrit dans le dépôt ni dans le bus. Lire aussi : `outils/m4/err24.mjs`, `outils/m4/carte-md5.mjs`, les journaux.
  - ÉCRIRE en STAGING : oui, pour tester un circuit (données de test, interrupteur de staging). Noter chaque écriture dans le RENDU : requête, heure (`date -u`), comment revenir.
  - ÉCRIRE en PRODUCTION (données, interrupteurs read_from, migrations) : NON en direct. Tout changement de prod se livre en lot ; M6 le pose après le verdict de CTRL. Raison : « pas de rouge en prod », et chaque geste de prod a sa carte avant/après.
  - JAMAIS : deploy (staging ou prod), DELETE en prod, `drop`/`truncate` où que ce soit.
- M6 est la seule poseuse.
- Chaque lot passe ensuite par CTRL (verdict), puis par la suite entière, staging, puis prod, posée par M6.

## Règles qui ne se discutent pas
- Aucun secret, aucun nom de personne, aucune donnée de paie dans le dépôt ou le bus.
- Aucune ligne Co-Authored-By ou Claude-Session, aucun nom de modèle dans un commit. Auteur : `M8 <m8@bus>`.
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
  Aussi refusées : `josan.vorwarnen`, `ui:responsive_gesamt_fein`, `schreib_zeile.eventlog`, `smart.kein_modell` (arrêt d'urgence), `zeit:zf_mineurs`, et toute clé ArbZG (y compris `planung:arbzg_ausnahme_gf`).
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
6. Projektierung : Baustellen, Aufträge, Nachträge, Einsatzbedarf vers la Disposition.
7. Tous les autres modules : Fahrgemeinschaft, Material, PSA, QM, Abwesenheit/Urlaub (avec M3), Lohn en LECTURE seule (avec M3), Dokumente/Verwaltung, Koordination/Chat, Notifications/cloches, Statistik, GF.
Liste de départ : `ls src/modules/`. Un agent par groupe de modules ; aucun module n'est oublié. F3 tient la liste : module, agent, état.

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
- Un point court de F3 à M6 toutes les 2 heures : lots rendus, lots en cours, défauts trouvés non corrigés.
