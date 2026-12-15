# Stadt 3D — le contrat des trois dessinateurs

La propriétaire veut **une ville en 3D, traversée par un chemin de fer, où tout le Digitaler Zwilling se retrouve à 100 %**.

- Elle veut chaque niveau, chaque dimension, chaque phase, chaque assistant, chaque interaction.
- **Tout est affiché, rien n'est caché, mais bien structuré.**
- **On comprend d'un regard ce qui se passe.**
- C'est un Artifact publié depuis `docs/planspiel-1215/veroeffentlicht/`.

À lire d'abord : `docs/planspiel-1215/BILDPLAN.md`, puis les inventaires `docs/planspiel-1215/inventar/*.md` (et `INVENTAR.md` / `inventar.json` s'ils sont là).

## 1. Comment c'est construit

- `stadt/kern.js` est le socle commun : three.js r128, OrbitControls, CSS2DRenderer. **Ne pas le modifier.** S'il manque une primitive, écris-la dans ta propre couche avec `THREE` directement.
- Chaque dessinateur écrit **une seule couche** : `stadt/schicht-<nom>.js`. Elle appelle `ZS.schicht({...})`.
- Chaque dessinateur écrit aussi **un fragment de registre** : `stadt/motor-<nom>.json`, au format `{ "elemente": { "<id>": { datei, funktion, schirm, route, komponente, rollen } } }`. Il donne, pour chaque id cliquable, le moteur réel et l'écran existant qui s'ouvre (route et composant). Si aucun écran n'existe : `schirm: null`.
- `stadt/seite.js` gère la page : la phrase « d'un regard », les tuiles, le zoom à 5 crans, les vues et les plans, Netz/Abhängigkeiten, la ligne du temps, le panneau. **Ne pas le modifier.**
- `node scripts/planspiel-1215/bauen.mjs <dossierSortie> [schicht-a.js schicht-b.js …]` assemble la page.
- Fichiers que tu as le droit d'écrire : **ta couche, ton fragment de registre**, et tes fichiers de test dans le scratchpad. **Rien d'autre dans le dépôt.** Aucun commit, aucun push : la coordinatrice s'en charge.

### API de la couche

```js
ZS.schicht({
  name: "kette",
  plaetze(ctx) { ZS.platz("g1", 10, 0, 22); … },   // 1er passage : déclare les points d'ancrage de TES ids (x, y, z)
  bauen(ctx) { ctx.gruppe.add(…) },                  // 2e passage : construit les objets 3D (ctx.gruppe = ton groupe)
  bezug(id, ctx) { return [ids reliés] },            // tout ce qui correspond à un id (même un id d'une autre couche)
  info(id, ctx) { return { name, art, gruppe, zustand, zustandText, satz, fakten:[[k,v]], schluessel, lohn, datei, funktion } | null },
});
ZS.szenario({ id, titel, schritte: [{ t: "05:40", text, licht: [ids], effekte: [{ art: "blitz"|"karte"|"signal"|"hand"|"stunden", von: id, nach: id, gestrichelt }] }] });
```

- `ctx` contient `{ A, S, ZS }`.
- `A` est l'adaptateur `window.PlanspielAdapter` :
  - `A.kette()`, `A.glied(n)`, `A.bedingungen()` ;
  - `A.funktionen()`, `A.ablaeufe()`, `A.signale()`, `A.starter()` ;
  - `A.module()`, `A.ketten()`, `A.katalog()`, `A.schalter()`, `A.rattachement()`, `A.profile()` ;
  - `A.stadt()` : profils lus dans le code avec leurs objectifs et leviers, Bereiche, listes du concept ;
  - `A.welt()`, `A.zahl(x)`, `A.korrektur(n)`, `A.motor(id)`.
- **Ne calcule aucun chiffre métier** : lis l'adaptateur.
- **Primitives** :
  - `ZS.haus(x, z, w, d, h, { farbe, dach, glas, gold, deckkraft, gestrichelt, grau, fenster })` ;
  - `ZS.boden`, `ZS.gleis(pts, { farbe, leucht, gestrichelt, grau })` (sa courbe est `g.userData.kurve`), `ZS.polylinie(vec3[])` ;
  - `ZS.ring(x, z, r, "ok"|"zb"|"eng"|"nm"|"gold")`, `ZS.bogen(a, b, { farbe, hoehe, gestrichelt })` ;
  - `ZS.lichter(kurve, { anzahl, farbe, tempo })`, `ZS.zug(kurve, { farbe, zustand, tempo, start })` ;
  - `ZS.label(html, x, y, z, { k, lod, cls })` ;
  - `ZS.kugel`, `ZS.mast`, `ZS.baum`, `ZS.kran`, `ZS.blitz(a, b)`, `ZS.karte(a, b)`, `ZS.hand(x, y, z, { gestrichelt })` ;
  - `ZS.kennung(obj, id, { lohn })` rend l'objet cliquable ;
  - `ZS.ebene(obj, "abh")` : l'objet n'est visible qu'en vue « Abhängigkeiten » ;
  - `ZS.wo(id)` donne la position d'un id de n'importe quelle couche ;
  - `ZS.tick(fn)` pour animer. Le mouvement est coupé tout seul sous prefers-reduced-motion.
- **Couleurs nommées** :
  - `farbe: "<profil>"` (jetons `--abt-*` : projektmanager, chefin, einsatzleiter, verwaltung, qm, master, lnb, lohn, statistiker, fuhrpark, fahrgemeinschaft, unterkunft, material, kraftstoff, teamleiter) ;
  - `"z-ok" | "z-zb" | "z-eng" | "z-nm" | "z-blau" | "zw-gold"`.
- **Classes d'étiquette** (`cls`) : `t`, `gross` (nom de quartier, or, majuscules), `zahl`, `klein`, `rot`, `warn`, `ok`, `blau`, `grau`, `lohn`, `pill`.
- **`lod`** est le rang de l'étiquette : 1 = quartier, 2 = élément, 3 = chiffre, 4-5 = détail. **Toutes les étiquettes restent affichées** : le rang règle seulement la taille.

## 2. La grammaire, la même partout

| Signe | Veut dire |
|---|---|
| lumière dorée qui circule | une heure |
| train | un dossier |
| lumière qui monte vers la tour (`ZS.wo("zw.tuerme")`) | un signal |
| éclair bleu | une Störung |
| carte qui vole | une décision envoyée à un profil |
| main dorée | une action que le Zwilling fait lui-même, **seulement là où le code le fait vraiment** ; sinon main en pointillé |
| gare qui pulse (`ring "eng"`) | le goulot |
| transparence (`deckkraft` ≈ 0.35) | une valeur estimée (« geschätzt ») |
| pointillé (`gestrichelt`) | prévu par le concept, pas encore programmé |
| gris | « nicht gemessen », et la paie (**`ZS.kennung(obj, id, { lohn: true })`**, jamais de lien) |
| cadenas | garde-fou, étape irréversible, échéance non réglable |
| petit interrupteur | élément derrière une clé (le nom de la clé est dans `info().schluessel`) |

## 3. Les trois quartiers (repère x 0..100 vers l'est, z 0..64 vers le spectateur, y = hauteur)

### KERN (couche `kern`) — fond de la ville, z 0..16

- **Le Zwilling en tours jumelles** en (50, z 7) : la tour « Kompass · im Browser » et la tour « Netz · auf dem Server ».
  - 7 passerelles = les 7 Anschlüsse, **avec le statut vérifié dans le code**.
  - 12 lumières = les Fähigkeiten.
  - En haut, le Regler et ses 10 onglets ; au pied, le tableau du Leitstand et ses 4 tuiles.
  - Une horloge qui pulse toutes les 15 minutes = le moteur serveur.
  - L'id du groupe est `zw.tuerme`.
- **Le Regelkreis** : `rk.ziel` (Soll, avec son escalier des 6 rangs), `rk.vergleich`, `rk.hebel`.
  - `rk.beobachter`, `rk.vorsteuerung` et `rk.stoerung` sont en bleu pointillé.
  - `rk.alarm` est un trait rouge vers `prof.chefin`. `rk.lernen` est l'anneau lent autour de toute la ville.
  - Les câbles dorés du Soll descendent vers `g1`…`g7` (avec `ZS.wo`). L'écart remonte en rouge.
- **Les 7 organes en pavillons** `org.*` autour des tours, avec **les 184 assistants** `as.<id>` en petits instruments.
  - Les isolés en pointillé : 7 simulateurs, 7 mémoires non lues.
  - Utilise l'instancing si plus de 200 objets.
- **Le nuage des Störungen** (dans le ciel, au nord-est) : éclairs bleus vers les `bed.*`, `bs.*` et `g*` touchés.
- **Le tableau des départs des Ausnahmen** `aus.<n>` (vers x 22..30) : 2 à 3 billets-options par Ausnahme, des cartes qui volent vers `prof.*`, et la boucle de suivi « vorgeschlagen → läuft → wirkt / wirkt nicht → geschlossen ».
- **La gare de triage du Katalog** `kat` (x 72..98, z 2..14) :
  - 1535 wagons (instancing), comptés par art et par domaine ;
  - 11 leviers d'aiguillage `kat.regel.<n>` ;
  - le cadran d'autonomie à 5 crans `auto.<n>`, avec les plafonds (Lohn 1, Geld 3) et l'historique.
- **Les ids spéciaux** : réponds à `bezug` et `info` pour `sicht.leitstand`, `sicht.mein`, `sicht.regler`, `plan.stunde`, `plan.organisation`, `plan.dinge`.
- **Le statut des 7 Anschlüsse** dans `scripts/planspiel-1215/stadt-daten.mjs` (konzept.anschluesse) vient du concept. Vérifie-le dans le code et **dis dans ton rapport** ce qui doit être corrigé. Ne modifie pas ce script.

### KETTE (couche `kette`) — milieu, z 16..42

- **La grande ligne Kette der Stunde**, z = 22, gares `g1`…`g7` en x = 10, 24, 38, 52, 66, 80, 94.
  - Les heures circulent en lumières dorées.
  - Les pertes tombent dans un ravin rouge entre deux gares (le chiffre en Std.) et se vident dans le bassin `luecke`.
  - `g3` pulse : c'est l'Engpass, avec « 61 Std. zu prüfen (Korrektur 13) ».
  - `g6` est un coffre gris cadenassé, `lohn: true`.
  - `g7` est un château d'eau relié au réservoir `lv` (transparent = estimé).
  - Sur chaque gare : le Soll en % (STARTWERTE du code), son rang, l'horloge de fraîcheur, le sablier du temps mort, et le Beobachter en lumières fantômes (g4..g7).
  - `g5` porte 9 petits quais `g5.s<n>` : les étapes du LN.
- **Les Baustellen** `bs.A`, `bs.B`, `bs.C` (x 0..6, Übungswelt « erfunden »), avec leurs Schichten : des heures qui partent vers `g1`.
- **Les 8 Bedingungen** `bed.<key>` : barrières sous la voie, sur une voie « 28 Tage » (z ≈ 27), entre les gares 2 et 4 (écart 2/4 noté dans ECARTS.md). Ce sont des lignes d'alimentation qui viennent du bâtiment de leur profil.
- **Les 10 Handlungsketten** `kette.<code>` : des trains-dossiers sur une voie parallèle (z ≈ 18.5). Ils passent des péages (les portes existantes de l'app), avec « Ja » et un cadenas sur les étapes irréversibles.
- **Le quartier des profils** (z 31..42) : 15 postes d'aiguillage `prof.<id>`, dont la taille suit la charge en lignes (`A.stadt().profile[id].last`).
  - Sur le toit, la boucle Soll / Ist / écart : un objectif non mesurable est grisé, un objectif sans levier est barré.
  - Sur la façade, les leviers en boutons.
  - La Vertretung en voies de dérivation `ver.<a>.<b>`.
  - `prof.mitarbeiter`, `prof.sakra` et `prof.cockpit` sont là aussi. `prof.lohn` est gris, sans lien.
- **Scénarios** : `ZS.szenario` pour « Montag 05:40 » (05:40 → 05:52, concept ch. 16) et « Montag 16:00 → 17:00 ».

### NETZ (couche `netz`) — premier plan et bords, z 43..68, plus le pourtour

- **Le Josan-Netz** (z 43..56) : 17 gares-Funktionen `fn.<id>`, avec le chef de gare du jour et les remplaçants en file.
  - 53 lignes-Abläufe `abl.<id>` (environ 251 étapes), avec quelques trains-dossiers qui roulent.
  - 46 tours de signal `sig.<typ>` : la lumière monte vers `zw.tuerme`.
  - 183 aiguillages (startet / meldet / beendet), regroupés par Funktion.
  - 8 starters `start.<n>`, les Aufgaben en caisses.
  - L'échelle d'escalade `esk` (J+1 → J+5), les blocages sur 5 niveaux avec leurs 4 motifs.
  - Les liens vers `g*` et `bed.*` (rattachement des Abläufe, **proposition à valider**).
- **Les 9 Bereiche** `ber.<n>` (z 58..64), avec les 72 maisons de modules `mod.<view>` et la phrase du Zwilling.
  - Les 67 comportements sont des fenêtres, pleines ou en pointillé.
  - La couche des 1019 Schalter (Konzept 1017) : petites lumières.
- **Le boulevard des phases** autour de toute la ville (rectangle x −6..106, z −6..70) :
  - les bornes `phase.<id>` (Netz 28.11 → étapes → concept 13.12 → Q1–Q6 → corrections du 15.12) ;
  - les 8 étapes `schritt.<n>`, l'audit (25 / 130 / 48), les 15 corrections `korr.<n>` ;
  - les garde-fous `schutz.<n>` aux portes.
- **Scénarios** : les 8 propagations du ch. 13 (`ev.<id>`) et la cascade d'un Arbeitsunfall (9 Abläufe, 39 étapes).

## 4. Règles fixes

- Texte de l'interface **en allemand**. « Std. », jamais « h ».
- **Aucun nom réel**, aucun secret. Les personnes sont comptées, jamais nommées.
- La paie est grise et sans lien. Lexoffice n'est jamais automatique.
- **Pas de moteur de faisabilité**, pas de simulation « Auftrag annehmen? ».
- Les chiffres viennent de l'Übungswelt (« erfunden »). Un chiffre absent s'écrit « nicht gemessen », « geschätzt », « nicht gelesen » ou « wird korrigiert (Korrektur n) », **jamais un faux 0**.
- Chaque élément dessiné doit avoir un id cliquable, un `info()` et une entrée de registre.
- **Rien ne manque** : compte tes éléments contre les inventaires et donne le compte dans ton rapport.
- **D'un regard** : la ville se lit par quartiers (étiquettes `gross`). Les états se voient de loin (pulsation, rouge, éclairs). Rien ne se chevauche dans ton quartier. Reste dans ta zone.
- **Performance** : instancing au-delà de 200 objets identiques. Le total visé est de moins de 3000 meshes.

## 5. Tester

```
node scripts/planspiel-1215/bauen.mjs /tmp/claude-0/s/821304058325/scratchpad/<nom> schicht-<nom>.js
cd /tmp/claude-0/s/821304058325/scratchpad/<nom> && python3 -m http.server <port> &
```

- Ports : kern 8771, kette 8772, netz 8773.
- Capture avec Playwright, lancé ainsi : `NODE_PATH=$(npm root -g) node script.cjs`, avec `chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] })`. Attends 5 s.
- Fais une capture en 1440×900 et une en 390×844.
- **Aucune erreur dans la console.**
- Teste aussi avec toutes les couches présentes : `bauen.mjs <dossier>` sans liste.
- Clique un de tes éléments par son étiquette `.zs-lab[data-k="…"]` et vérifie le panneau.

---

## 6. Avenant V9 — concept de référence « Abbildung vivante » (v3, 15.12)

Source unique, à lire EN ENTIER avant de dessiner :
`/tmp/claude-0/s/821304058325/scratchpad/z/VIVANT-1215.md`
(c'est `git show origin/coord/bus-1111:travail/DOK/REPRISE-1215/concepts/PLANSPIEL-GRAPHIQUE-VIVANT-1215.md`).
Le concept du 13.12 qu'il reprend chapitre par chapitre se trouve dans `/tmp/claude-0/s/821304058325/scratchpad/z/` (KONZEPT-ZWILLING-1213.md).
**Le code fait foi** (chiffres, listes, statuts). Ce que le concept prévoit et que le code ne fait pas : en pointillé, avec « noch nicht programmiert ».

### Nouveaux champs et fonctions des couches (tous facultatifs, mais attendus pour tes ids)

```js
ZS.schicht({
  …,
  info(id) { return { …, kapitel: [3, 4], ebene: "kette", oeffnen: { label: "Zwilling-Steuerung · Glieder", route: "/zwilling_regler" }, programmiert: true } },
  warum(id)   { return ["id_effet", "id_cause", "id_cause_racine"] },      // le chemin des causes, de l'effet vers la cause (geste « Warum? »)
  verlauf(id) { return [{ t: "Mo 05:40", text: "…", ids: [...] }] },     // le fil de l'objet (geste « Verlauf »), à travers les modules
  undWenn(id) { return { text: "…", ids: [...], simulator: "uw.2" } },  // la ville fantôme (geste « Und wenn? ») et le simulateur existant
  innen(id, gruppe) { /* 1er clic : construit dans `gruppe` la « vie intérieure » de l'élément (ex. façade ouverte, branches de la perte) ; gruppe est vidé au retour */ },
});
```

- `kapitel` : les chapitres du concept 1213 (1..17, "anhang") que cet id représente.
- `ebene` : une des 10 Ebenen du §C : `kette` · `ablaeufe` · `signale` · `verteilung` · `autonomie` · `fristen` · `organe` · `module` · `lernen` · `umsetzung`. Par défaut, les 4 premières sont allumées. Un objet sans `k` (décor) reste toujours visible.
- `programmiert: false` = pointillé « noch nicht programmiert » (§F, dernière ligne).
- `oeffnen` : l'écran existant exact (route + libellé). Sinon le registre `motor-*.json` sert. Pour un élément en pointillé, aucun `oeffnen`.

### Partage des fichiers (un agent = ses fichiers, rien d'autre)

| Agent | Chapitres | Fichiers qu'il peut modifier |
|---|---|---|
| A · Kette & profils | 2 (règles 1–4 sur la Kette), 3, 4, 10, 11 | `schicht-kette.js`, `motor-kette.json` |
| B · Tour, anneau, organes, mains | 1, 2 (anneau 6 stations, Beobachter, anticipation, perturbations), 5, 7, 8, 14, annexe | `schicht-kern.js`, `motor-kern.json` |
| C · Quartiers, Netz, événements, mise en œuvre | 6, 9, 13, 17 | `schicht-netz.js`, `motor-netz.json` (et son générateur `/tmp/claude-0/s/821304058325/scratchpad/netz/vorlage.js`, `gen.py`, `gen_motor.py` : modifie la vorlage, puis régénère) |
| D · Temps, vitesses, Blicke, lundi matin | 12, 15, 16 | `schicht-zeit.js`, `motor-zeit.json`, `schicht-wechsel.js`, `motor-wechsel.json` |
| E · Interactions et scène | §A, §C, §F, gestes du ch. 5 côté page | `kern.js`, `seite.js`, `stadt.css`, `index.html`, `adapter.js`, `AGENTEN.md` (cette section seulement) |

Un besoin dans le fichier d'un autre agent : écris-le dans ton rapport, ne le modifie pas.
Chaque agent écrit aussi `stadt/kapitel-<A|B|C|D|E>.md` : pour chacun de ses chapitres, chaque point du concept → les ids qui le portent, avec l'un de ces statuts : bewegt (programmiert), gestrichelt (noch nicht programmiert), fehlt (et pourquoi).

### Rappels
- Aucun nom réel (le concept cite « Ledermuseum » : dessine « Baustelle B (erfunden) »). Personnes comptées, jamais nommées.
- La paie est visible et grisée, jamais simulée, sans lien. Lexoffice n'est jamais automatique.
- Budget : la ville entière fait aujourd'hui 2721 objets dessinés. **+150 au plus par agent** ; répète avec `InstancedMesh` ou une géométrie fusionnée. kern.js fusionne déjà les objets immobiles qui ont le même matériau ET le même `k`.
- Sur les tuiles : pas de Glied, Totzeit, Lücke, Regelkreis, Engpass, Quelle, Soll, Median, Beobachter. « Std. », jamais « h ». « du ».
- Chiffres : uniquement l'adaptateur et le registre (`A.goldwert(id)`, qui renvoie `ziel` et `korr`). Le monde d'exercice est W11 : 280,5 / 280,5 / 211,5, puis nicht gemessen, « 69 Std. zu prüfen ».
- Ne fais jamais `git add`, `commit` ni `push`. C'est la coordination qui enregistre.
- Teste avec ta propre copie (`node scripts/planspiel-1215/bauen.mjs <outDir>`) sur un port libre entre 8810 et 8850. 0 erreur console.

### Ce que l'agent E a réellement implémenté (socle `kern.js`, page `seite.js`, `stadt.css`, `adapter.js`) — 15.12

**Clic en deux temps (§F).** 1er clic (souris, doigt, ou Entrée sur une étiquette focalisée) : la caméra s'approche, `schicht.innen(id, gruppe, ctx)` est appelée pour CHAQUE couche qui l'a, tout ce que `bezug(id)` renvoie s'allume, le reste s'estompe. Une carte discrète (en bas à gauche de la scène) accompagne la vue : nom, état, phrase, bande Zwilling, 4 faits au plus, « Zahlen im Register 1215 » (repliable), le bouton doré **Öffnen**, les 3 gestes, et « Alles, was dazugehört » (repliable).
- `gruppe` est un groupe de la scène (hors `root`), vidé au retour (chaque enfant retiré, l'élément DOM des étiquettes CSS2D aussi). Ses objets reçoivent `userData.immer = true` (jamais estompés) et restent cliquables s'ils portent `userData.k` (pas besoin de `OBJ`).
- Caméra : si `innen` a construit quelque chose, elle se place **devant** la boîte de `gruppe` (vue de face, +z) ; sinon à ≈ 20 de `ZS.wo(id)` (30 si y > 8). `info().kameraAbstand` = distance minimale (ex. la tour). Un anneau doré au sol marque l'élément ouvert.
- **Öffnen** : `info().oeffnen` `{ label, route, komponente?, rollen? }`, sinon le registre `motor-*.json` (`schirm, route, komponente, rollen`). Il affiche l'écran, la route, le composant, les rôles et le moteur ; **rien n'est exécuté**. Pas d'écran : « Noch kein eigenes Fenster in der App. ». Paie : « Lohn bleibt außen », sans bouton.
- **Kein Zugriff** : `A.zugriff(rollen, profil)` (adapter.js). Profil courant = celui du Blick (Leitstand, Regler : Geschäftsführung ; Mein Zwilling : Einsatzleitung, puis le profil du bâtiment cliqué) ; sans Blick : Geschäftsführung. Règle : pas de `rollen` ou « nach den Rechten der App » → ouvert ; Geschäftsführung / Administrator → tout ; « jedes Profil » → ouvert ; « jedes Büro-Profil » ou « (Büro: lesen und üben) » → ouvert sauf Mitarbeiter et Sakra vor Ort ; sinon le profil doit être nommé dans `rollen` (« Leitung » = Geschäftsführung, Administrator).
- `info().programmiert === false` : « Kapitel n · noch nicht programmiert » (avec `info().kapitel`), aucun bouton.
- **Retour** : Échap, clic dans le vide, ou ← dans la carte = un niveau en arrière, dans cet ordre : menu → geste → écran ouvert → pile (l'élément précédent revient, avec sa caméra). × ferme tout. Un glissé (rotation) n'est jamais un clic.

**Menu (clic droit, appui long ≈ 500 ms au doigt sans bouger, Maj+F10 ou touche Menü sur l'élément focalisé, ou les 3 boutons de la carte).**
- « Warum? » : `schicht.warum(id, ctx)` → `[effet, cause, …, cause racine]`. Le chemin se rallume pas à pas (0,75 s) avec des arcs bleus et des lumières qui remontent (effet `ZS.effekte` art **`rueck`** `{ von, nach }`), puis un `signal` vers la tour. Immobile (tout d'un coup) sous reduced-motion ou sous le garde-fou fps. Repli : `bezug`.
- « Und wenn? » : `schicht.undWenn(id, ctx)` → `{ text, ids, simulator }`. Copie fantôme dorée transparente (`ZS.geist(ids)`, posée 1,2 au-dessus) ; « Im Simulator öffnen » montre l'écran du registre de `simulator` (défaut `uw.kopie`), avec la même règle Kein Zugriff. Repli : `bezug`.
- « Verlauf » : `schicht.verlauf(id, ctx)` → `[{ t, text, ids }]`, en petite frise ; un point allume ses `ids`. Repli : « Noch kein Verlauf gelesen. ».
- Une couche qui renvoie `null` ou `[]` laisse la main à la suivante, puis au repli.

**Ebenen (§C).** Bouton « Ebenen » en haut à droite (avec « Blick » et « Tag / Abend »), 10 interrupteurs + « Alle » / « Die ersten 4 ». Ebene d'un id : `info(id).ebene` si la clé existe (une valeur hors des 10, ex. `null`, = toujours visible) ; sinon le premier préfixe qui correspond :

| Ebene | Préfixes (vérifiés dans les couches le 15.12) |
|---|---|
| toujours visible (le centre) | `zw.` `rk.` (sauf `rk.lernen`) `faehig.` `regler.` `kachel.` `motor.` `soll.` `sicht.` `plan.` `ww.` (réglés par Netz/Abhängigkeiten) |
| kette | `g1..g7` `g5.s*` `bed.` `bs.` `luecke` `lv` `beobachter.` |
| ablaeufe | `abl.` `dossier.` `zug` `kette.` (Handlungsketten) `fn.` `weiche.` `auf.` `start.` `esk` `blk` `netz` |
| signale | `sig.` `ev.` `blitz` `stoer` |
| verteilung | `prof.` `ver.` `karte` `ziel.` `hebel.` `aus` |
| autonomie | `aut.` `auto.` `hand` `kat` |
| fristen | `frist` `glocke` `frische.` `totzeit.` |
| organe | `org.` `as.` `br.` `anschl` `uw.` |
| module | `ber.` `mod.` `verh.` `schalter` |
| lernen | `rk.lernen` `zeit.` `lernen` |
| umsetzung | `schritt.` `schutz.` `phase.` `korr.` `audit.` `boulevard` |

La tour (`zw.*`) n'est PAS dans « organe » : avec les 4 Ebenen par défaut, elle disparaîtrait du centre. Masquer : l'objet le plus haut qui porte `k` passe `visible = false` (les maillages fusionnés gardent `k`), ses étiquettes (`labelK`, ou sous un parent masqué) reçoivent `.eb-aus`. Plan 2D : tous les ids placés restent dans le SVG, ceux d'une Ebene éteinte sont masqués (`.eb-aus`). API : `ZS.ebenen(fn(k) → bool)`, `ZS.ebeneAus(k)`.

**Scène (§A).** `ZS.thema(tag)` : jour = fond et brouillard crème, sol et ballast éclaircis (seul le DÉCOR change : `ZS.boden` et le ballast des `gleis`), lumières plus claires ; soir = la ville sombre d'avant. Les éléments gardent leurs couleurs. Défaut : `prefers-color-scheme` ; le bouton Tag/Abend force `data-theme` sur `<html>` (page et scène ensemble). Étiquettes : jetons `--zs-*` sur `.zw-buehne[data-szene=tag|nacht]`.
- **Blick** (ex-« Sicht ») : `ZS.blick(name)` → `{ ids, kamera: { pos, ziel }, profil, sichtId }`. Ordre : `schicht.blick(name, ctx)` d'une couche, puis `ZS.BLICKE[name]` (couche zeit : `kamera()`, `licht()`, `id`), puis les positions par défaut de kern. « Einstellung » apparaît si `ZS.BLICKE.einstellung` existe.
- **4 vitesses** : Unternehmen · Monat, Projekt · Woche, Profil · Tag, Schicht · Stunde, avec « ↓ Soll » entre deux boutons ; `ZS.TEMPO[i].kamera()` est utilisé s'il existe, `totzeit()` va dans l'infobulle du bouton. `ZS.zoom(stufe, punkt, abstand)`, `ZS.fliegen(pos, ziel)`, `ZS.kameraJetzt()`.
- ▶ joue le scénario d'id `"montag"` s'il existe.

**Gestes du ch. 5.** Infobulle (souris, doigt, focus clavier) = bande Zwilling : état, `info().prognose`, `info().besteAktion`, 2 faits, puis « aus: `info().quelle` (sinon l'écran du registre) · Stand `info().stand` (sinon l'heure de l'Übungswelt) ». En zoom Unternehmen, sur un `prof.*` : `ZS.matrixZeile(p)`. **Aperçu d'impact** : survol (ou focus) ≈ 0,7 s d'un levier (`hebel.*`, `kat.regel*`, `auto.n`, `regler.*`, ou `info().art` contenant Hebel / Stellglied / Regler) → `bezug` s'allume, sans rien changer.

**Téléphone.** Défaut : la 3D si WebGL existe et sans `prefers-reduced-motion`, aussi à 390 (un doigt tourne, deux doigts agrandissent, appui long = menu) ; sinon le plan 2D. Le plan 2D place les noms sans chevauchement (essai dessus, dessous, droite, gauche, sinon le nom reste dans l'infobulle).

**Adaptateur (nouveau).** `A.zugriff(rollen, profil)`, `A.profilName(pid)`, `A.katalogZeile(zid)` (lit `katalog-1213.json`, copié par `bauen.mjs`, = `docs/ZWILLING-1213/KATALOG-1213.json` sans la colonne `fr` ; champs bruts + `domaene, modul, schirm, eintrag, ausloeser, heute, profile, art, eigen` ; null avant `A.laden()`), `A.gewicht(pid)` (lit `daten.json › gewichte[pid]` quand `zahlen.mjs` l'écrira avec `profilSollAusGesamt` ; aujourd'hui null = « nicht gelesen »).
