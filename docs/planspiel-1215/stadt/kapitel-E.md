# Kapitel E — Interactions et scène (§A, §C, §F, gestes du ch. 5 côté page)

Agent E, 15.12. Fichiers : `stadt/kern.js`, `stadt/seite.js`, `stadt/stadt.css`, `index.html`, `adapter.js` (et `bauen.mjs` copie `katalog-1213.json`, à la demande de l'agent B).
Statuts : **bewegt** = programmé et vérifié dans la maquette · **gestrichelt** = dessiné, mais il manque la donnée ou la couche · **fehlt** = absent (raison).

## §A — La scène

| Point du concept | Où (ids, API) | Statut |
|---|---|---|
| Ville vue d'en haut, crème et or, clair le jour | `ZS.thema(true)` : fond et brouillard crème, sol et ballast éclaircis, lumières claires ; étiquettes `--zs-*` lisibles (encre foncée, halo crème) | bewegt |
| Sombre le soir | `ZS.thema(false)` : la ville sombre d'avant | bewegt |
| Suit le thème + bouton jour / soir | `prefers-color-scheme` (écoute du changement) ; bouton « Abend / Tag » en coin, pose `data-theme` sur `<html>` | bewegt |
| Les éléments gardent leurs couleurs (demande de la propriétaire) | seul le décor change (`ZS.boden`, ballast des `gleis`) ; couleurs d'Abteilung intactes | bewegt |
| Au centre la tour, autour la ligne circulaire, plus loin les profils et les modules | disposition des couches A–D (pas E) | — (couches) |
| Tout en bas, la frise du temps | `#zs-zeit` (scénarios des couches) ; ▶ joue le scénario d'id `montag` | bewegt |
| Dans un coin, bouton discret **Ebenen** | `.zs-ecke [data-pop=ebenen]`, 10 interrupteurs | bewegt |
| Dans un coin, bouton discret **Blick** (Leitstand, Mein Zwilling, Regler) | `.zs-ecke [data-pop=blick]`, `ZS.blick(name)` ; caméra par `schicht.blick` → `ZS.BLICKE` (agent D) → défaut kern ; « Einstellung » si D la fournit | bewegt |
| 4 vitesses = 4 zooms, chacun affiche son rythme | Unternehmen · Monat, Projekt · Woche, Profil · Tag, Schicht · Stunde ; caméra `ZS.TEMPO[i].kamera()` si présente | bewegt |
| La flèche du Soll d'un zoom à l'autre | « ↓ Soll » entre deux boutons (masquée à 390 faute de place) | bewegt |
| Chaque zoom affiche son temps mort | `ZS.TEMPO[i].totzeit()` dans l'infobulle du bouton (« bis zur Messung ») ; pas sur le bouton (mot interdit sur les tuiles) | bewegt |
| Grammaire du mouvement | légende « Die Sprache der Stadt » (inchangée) ; nouvel effet `rueck` (arc bleu + lumières qui remontent) | bewegt |
| Téléphone : le même graphique, qu'on agrandit du doigt | 3D par défaut à 390 si WebGL et sans reduced-motion ; pinch testé (distance 50,8 → 28,3) ; appui long = menu | bewegt |
| Immobile si l'appareil le demande | reduced-motion → plan 2D par défaut, caméra sans vol, « Warum? » sans pas à pas ; garde-fou fps < 30 inchangé | bewegt |
| Plan 2D sans chevauchement à 390 | noms placés sans collision (dessus, dessous, droite, gauche) ; mesuré : 30 noms, 0 chevauchement | bewegt |

## §C — Les Ebenen

| Ebene | Préfixes (sans `info().ebene`) | Défaut | Statut |
|---|---|---|---|
| Kette & Bedingungen | `g1..g7` `g5.s*` `bed.` `bs.` `luecke` `lv` `beobachter.` | an | bewegt |
| Abläufe (trains) | `abl.` `dossier.` `zug` `kette.` `fn.` `weiche.` `auf.` `start.` `esk` `blk` `netz` | an | bewegt |
| Signale & Störungen | `sig.` `ev.` `blitz` `stoer` | an | bewegt |
| Verteilung | `prof.` `ver.` `karte` `ziel.` `hebel.` `aus` | an | bewegt |
| Autonomie | `aut.` `auto.` `hand` `kat` | aus | bewegt |
| Fristen | `frist` `glocke` `frische.` `totzeit.` | aus | bewegt |
| Organe & Anschlüsse | `org.` `as.` `br.` `anschl` `uw.` | aus | bewegt |
| Module | `ber.` `mod.` `verh.` `schalter` | aus | bewegt |
| Lernen | `rk.lernen` `zeit.` `lernen` | aus | bewegt |
| Umsetzung | `schritt.` `schutz.` `phase.` `korr.` `audit.` `boulevard` | aus | bewegt |
| toujours visible | `zw.` `rk.` `faehig.` `regler.` `kachel.` `motor.` `soll.` `sicht.` `plan.` `ww.` | — | bewegt (choix : la tour reste au centre) |

Mesuré (couches du 15.12, 07:30) : 192 étiquettes visibles avec les 4 Ebenen par défaut, 471 avec les 10, 408 sans « Kette », `g3` masquée quand « Kette » est éteinte. `info().ebene` d'une couche l'emporte sur le tableau.

## §F — Les clics

| Point | Où | Statut |
|---|---|---|
| 1er clic : la caméra s'approche | `ZS.zoom(3, wo, ≥20)`, ou cadrage devant `innen` (`ZS.innenRahmen`), `info().kameraAbstand` = minimum | bewegt |
| … l'élément montre sa vie intérieure | `schicht.innen(id, gruppe, ctx)` de chaque couche ; anneau doré au sol toujours | bewegt (le contenu vient des couches A–D) |
| … tout ce qui est relié s'allume, le reste s'estompe | `ZS.fokus(bezug(id))` | bewegt |
| … rien ne quitte le graphique | carte discrète dans la scène (plus de panneau plein écran) | bewegt |
| Bouton doré « Öffnen » → l'écran existant | `info().oeffnen` ou registre (`schirm, route, komponente`) ; affiché, rien d'exécuté | bewegt |
| Échap ou clic dans le vide : un niveau en arrière | pile `S.stapel` (avec la caméra de chaque niveau) ; menu → geste → écran → élément | bewegt |
| « Kein Zugriff » | `A.zugriff(rollen, profil du Blick)` — règle dans `adapter.js` ; testé : Blick Mein Zwilling (Einsatzleitung) sur `g3` → Kein Zugriff | bewegt |
| Le graphique ne montre à chacun que ses droits | le profil du Blick règle seulement « Öffnen » ; la ville entière reste visible | gestrichelt (il faudrait les droits réels de l'app) |
| Élément en pointillé : chapitre + « noch nicht programmiert », sans bouton | `info().programmiert === false` + `info().kapitel` | bewegt |
| Panneau « Zahlen im Register 1215 » (reprise) | gardé dans la carte, repliable | bewegt |
| Clavier : Entrée = 1er clic puis Öffnen, Échap = retour, Maj+F10 / Menü = menu | `tasten()` dans seite.js ; testé | bewegt |
| Ligne par ligne du tableau §F (bâtiment, gare, signal, tour, station, pavillon, train, lumière, carte, main, quartier, objet, employé, éclair, frise) | mécanique commune ici ; le contenu intérieur de chaque sorte est dans `innen()` des couches | voir kapitel-A…D |
| Point de la frise du temps → la ville montre ce moment | frise existante (scénarios), `ZS.ZEITPUNKTE` de D pas encore relié à des boutons | gestrichelt |

## Gestes du ch. 5 (côté page)

| Geste | Où | Statut |
|---|---|---|
| Bande Zwilling (état, prévision, meilleure action) | infobulle + carte : `info().zustand`, `prognose`, `besteAktion` | bewegt où la couche les donne ; sinon rien (pas de faux texte) |
| Au survol : le chiffre, sa source, son heure | infobulle : 2 faits + « aus: `quelle` (ou écran du registre) · Stand `stand` (ou heure de l'Übungswelt) » ; aussi au doigt et au focus | bewegt |
| Aperçu d'impact | survol / focus ≈ 0,7 s d'un levier → `bezug` s'allume | bewegt |
| Tri par effet | côté couches (quais) | — (couches A, D) |
| « Warum? » | `schicht.warum` → chemin à rebours, pas à pas, effet `rueck` + `signal` ; repli `bezug` | bewegt (repli tant qu'une couche ne répond pas) |
| « Und wenn? » | `schicht.undWenn` → ville fantôme `ZS.geist`, puis « Im Simulator öffnen » (registre, défaut `uw.kopie`) | bewegt |
| Fil de l'objet « Verlauf » | `schicht.verlauf` → petite frise ; repli « Noch kein Verlauf gelesen. » | bewegt |
| Menu au clic droit, appui long (≈ 500 ms), clavier | testé à 1440 (clic droit) et 390 (appui long CDP) | bewegt |
| Matrice du ch. 15 au survol d'un bâtiment en zoom Unternehmen | `ZS.matrixZeile(p)` (agent D) dans l'infobulle | bewegt |

## Fehlt / à faire ailleurs

- `A.gewicht(profil)` : prêt, mais `daten.json` n'a pas encore `gewichte` (il faut que `scripts/planspiel-1215/zahlen.mjs` appelle `profilSollAusGesamt` du code). Aujourd'hui `null` = « nicht gelesen ».
- Droits réels par utilisateur : la maquette prend le profil du Blick.
