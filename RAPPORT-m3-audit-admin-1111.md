# RAPPORT — M3.audit-admin · audit CSS COMPLET du profil Admin (Administrator)

Branche : `m3/audit-admin-1111`, neuve depuis `origin/coord/train-ecrans-5` @8ccb1e3112.
Poste : MESURE SEULE — aucune correction de source n'est produite ici.
Sortie attendue : `docs/audit-css-1111/admin.json`, `docs/audit-css-1111/admin-RESUME.md`, ce rapport.

## 1. Base d'audit

`bash scripts/m3-css/audit-base.sh <worktree>` (outil partagé, pris sur `origin/m3/css-balayage-1111`) :
worktree détaché sur prod 33 @8ccb1e3112 + fusion LOCALE, jamais poussée, des neuf têtes déjà livrées
(W1 8af49d0499, W2 9e75e80e2f, W3 db0d002a68, W4b bb9e1ef710, W5c 5605cc3ba9, W7 8ea60c1142,
W6 deb3c00c12, m3/has-invalidation 18f7bcfb60, ma-gold 7bbb5a99e1) + `PATCH-App.jsx-has-invalidation.diff`
appliqué dans l'arbre, non commité. Depuis le feu vert A …dtsn, la GARDE NAVIGATEUR
`a/garde-navigateur-1111` @6dfaaf9adb est fusionnée en tête de liste et le script le PROUVE
(`git merge-base --is-ancestor`, ligne « GARDE-OK ») : sans elle il s'arrête.

**Base d'audit obtenue : `14d830855b` + PATCH-App.jsx (arbre) ; `src/legacy/App.jsx` = 22 520 lignes,
GARDE-OK (6dfaaf9adb est bien un ancêtre).** Aucun conflit à la fusion. (La base valait `0b8175ce32`
avant que la garde n'entre : l'arbre a été remonté de zéro, pas rafistolé.) Les quatre outils (`sonde.mjs`, `messen.js`, `audit-json.mjs`, `foto.mjs`)
sont copiés dans `scripts/m3-css/` du worktree, non commités, et `node_modules` y est un lien
symbolique vers celui du clone.

## 2. Matrice de l'audit

| | |
|---|---|
| Largeurs | 320, 360, 390, 412, 768, 820, 1180, 1280, 1440, 1920 |
| Thèmes | hell, dunkel (`localStorage "josan:anzeige" = {"theme":"dunkel"}`, posé par la sonde) |
| Pointeur | tactile simulé (`hasTouch`, `pointer:coarse`) ≤ 1180 px, souris au-delà |
| Écrans | 67 entrées du menu latéral du profil Administrator |
| Onglets | tous les `[role="tab"]` internes de chaque écran (`--onglets`), case « écran›onglet » |
| Modales | les voiles principaux, case « écran⧉modale » (pilote dédié, § 5) |
| Profil | Administrator, choisi sur `/?dev=dispo&welt=komm` |

Les 67 écrans, relevés **dans le code** (`NAVG`, `src/legacy/App.jsx` l. 3426 sq.) et confirmés par le
menu latéral à l'écran, par groupe de menu :

- **SMART** — lage, assistent, entscheidungen
- **GESCHÄFTSFÜHRUNG** — gfcockpit, berichte
- **KOORDINATION** — koord, todosall, ziele, ueberwachung
- **STEUERUNG** — cockpit, monat, finanzen
- **STATISTIK** — rentab, statzuord, statkosten, defizit
- **PLANUNG** — plan, quartal, bilanz, postfach, datencenter, ln, notation
- **MATERIAL** — material, matverfolgung · **KRAFTSTOFF** — fuel
- **KOMMUNIKATION** — showroom, wa, unbest, durchfuehrung, antr, abwesenheiten
- **MEINE AUFGABEN** — todos
- **UNTERKUNFT & FAHRTEN** — unterkunft, fahrgemeinschaft
- **FUHRPARK** — fzliste, fzzuord, fzprotokoll, fzpostfach, fzfuehrerschein, fzadac, fzwartung,
  fzereignis, fzfahrten, fzversicherung, fzkosten
- **PERSONAL & KOSTEN** — dokumente, schulungen, urlaubverw, bestaetigungen, kosten, psakleidung, medizinisch
- **LOHN** — lohnauto, lohn, lohnmonat, loehne
- **VERWALTUNG** — speicher, stamm · **PROJEKTMANAGEMENT** — projekte
- **QUALITÄT** — qmcockpit, abweichungen, auditmappe
- **PROTOKOLL** — dokumentation, verlauf · **SYSTEM** — diagnose · **TEAM** — konto

## 3. Règle de confinement du navigateur (DEMANDE M3 …1k45 + ordre A …bg3j)

Trois points, posés ici à la demande du chef de lot :

1. **Clés Supabase bidon avant vite.** La machine porte les VRAIES clés dans son environnement
   (`VITE_SUPABASE_URL_PRODUKTION`, `VITE_SUPABASE_URL_STAGING`, `VITE_SUPABASE_KEY_PRODUKTION`,
   `VITE_SUPABASE_KEY_STAGING`, `SUPABASE_ACCESS_TOKEN` — noms seuls, jamais les valeurs), et
   `src/supabase.js` retombe sur une adresse de prod cuite quand seule `VITE_SUPABASE_URL` est posée.
   Les sept variables sont donc forcées à `http://127.0.0.1:9` / `bidon` AVANT `createServer`, le
   jeton d'accès est retiré, et le processus s'arrête (code 3) si vite a lu une vraie adresse.
   Première ligne attendue de tout instrument : « clés bidon vérifiées ».
2. **Un seul endroit : `scripts/m3-css/abri.mjs`.** Il pose les clés à l'import, `pruefe(server)`
   contrôle après `listen()`, `abriter(ctx, fremd)` coupe HTTP **et** WebSocket hors
   `127.0.0.1`/`localhost` sur tout le contexte, avant `newPage` — `page.route` ne voit PAS les
   WebSocket, c'est par là qu'un realtime de prod s'était ouvert. Depuis @ee0b24ae22 il sort du
   monde « produktion » PAR CONSTRUCTION (`VITE_UMGEBUNG=staging`) : en vite dev,
   `src/lib/umgebung.js` choisit « produktion » par défaut, et seul ce monde-là garde un repli CUIT
   vers la prod (`src/supabase.js`) ; le monde staging n'en a aucun et LÈVE si son adresse manque.
   Et `weltPruefen(page)`, appelé **après chaque `goto`**, arrête tout (code 3) si
   `window.__JOSAN_WELT__` n'est pas `{ umgebung: "staging", projekt: "http://127.0.0.1:9" }` —
   la page elle-même doit prouver à quel monde elle parle. `sonde.mjs`,
   `foto.mjs` et `explore.mjs` l'importent ; **mon pilote de modales et mon `lister.mjs` aussi**
   (recâblés, plus aucune garde recopiée à la main). Tout processus lancé hors de ces outils
   (vitest, build) passe par l'enveloppe équivalente :
   `env -u SUPABASE_ACCESS_TOKEN VITE_SUPABASE_URL_PRODUKTION=http://127.0.0.1:9
   VITE_SUPABASE_URL_STAGING=http://127.0.0.1:9 VITE_SUPABASE_URL=http://127.0.0.1:9
   VITE_SUPABASE_KEY_PRODUKTION=bidon VITE_SUPABASE_KEY_STAGING=bidon VITE_SUPABASE_KEY=bidon
   VITE_SUPABASE_ANON_KEY=bidon <commande>`.
3. **Jamais de `dist/` servi** (`vite preview` interdit), jamais un domaine de prod ou de staging.
   Local seulement, vite DEV sur 127.0.0.1, port éphémère, HMR coupé.

Le dernier décompte de chaque instrument (« requêtes hors 127.0.0.1 : N (dont WebSocket : N) ») doit
valoir **0 (dont WebSocket : 0)** et figurera dans le RENDU.

## 4. Ce qui a tourné, et l'arrêt

| Quand (UTC) | Quoi | Issue |
|---|---|---|
| 06:22:22Z → 06:23:00Z | `lister.mjs` (recensement des écrans du menu, 1 page, 1440 px, thème clair) | sorti seul |
| 06:23:00Z → 06:23:51Z | sonde @65da4a581d, passe complète lancée | **tuée** (DEMANDE M3 …1k45) |
| 06:25:15Z → 06:29:55Z | sonde @444a8ce680, passe complète relancée sous enveloppe de clés bidon | **tuée** (ordre A …bg3j) |

Les deux premiers lancements n'assainissaient pas l'environnement : vite y a lu les vraies variables.
Le blindage réseau du navigateur (`page.route` + `ctx.routeWebSocket`) était en place dans les deux,
et aucune requête ni aucun WebSocket n'a pu sortir vers autre chose que 127.0.0.1 côté navigateur ;
ce que je ne peux pas affirmer, c'est que le process vite lui-même (hors Playwright) n'ait rien ouvert.
Signalé au chef à 06:24Z, heures et commandes comprises, sans aucune clé.

Le troisième lancement tournait, lui, sous clés bidon : le journal vite répétait
`[realtime] app_state_rt : Kanal abgewiesen (TIMED_OUT)` — la preuve que le realtime tapait sur
`127.0.0.1:9` (port fermé) et non sur la prod.

**Arrêt complet à 2026-11-12T06:29:55Z.** `ps -eo pid,args | grep -E "vitest|chrom|vite|playwright"`
rend une sortie VIDE, vérifiée deux fois. `pkill` est refusé par le classifieur du bac à sable de
cette session ; l'arbre de processus a été tué par l'outil de tâche de fond du harnais (TaskStop),
ce que le `ps` vide confirme.

## 5. Modales et tiroirs principaux du profil Admin (relevés dans le CODE)

Liste de travail, établie sans navigateur par lecture des sources de la base d'audit. Chaque voile
sera mesuré aux 10 largeurs × 2 thèmes et écrit dans le même `.jsonl` sous `view = "<écran>⧉<modale>"`.

| # | Écran | Voile | Source |
|---|---|---|---|
| 1 | plan | Schicht-Detail (`plan.schicht-detail`) | `src/legacy/App.jsx` l. 12237 |
| 2 | plan | Tag duplizieren (`wochenplan.duplizieren-bogen`) | `src/legacy/App.jsx` l. 12096 |
| 3 | plan | Sollbesetzung (`wochenplan.soll-bogen`) | `src/legacy/App.jsx` l. 11960 |
| 4 | plan | Änderungen übertragen (`kasten.uebertragen-bogen`) | `src/legacy/App.jsx` l. 12028 |
| 5 | fzliste | Fahrzeug-Bereich (détail / création) | `src/modules/fuhrpark/components/FuhrparkBereich.jsx` |
| 6 | fzprotokoll | Übergabe-Protokoll | `src/modules/fuhrpark/components/FahrzeugProtokollSheet.jsx` |
| 7 | material | Material-Aktion | `src/modules/material/components/MaterialAktionSheet.jsx` |
| 8 | datencenter | Dokument-Ansicht + Prüf-Dialog | `src/modules/datencenter/components/{DatencenterView,DokumentPruefDialog}.jsx` |
| 9 | postfach | Datei-Vorschau du Baustellen-Postfach | `src/modules/dateien/components/BaustellenPostfach.jsx` |
| 10 | showroom | Team-Gruppen | `src/modules/chat/components/TeamGruppen.jsx` |
| 11 | konto | Passwort ändern | `src/legacy/App.jsx` l. 3607 |
| 12 | (tous) | Recherche globale · Bestätigen (confirmation) | `src/components/{GlobalSearch,Bestaetigen}.jsx` |

### Onglets internes

Relevés pendant la passe partielle (47 des 67 écrans balayés avant l'arrêt) : **25 onglets sur
8 écrans**. Liste provisoire, à confirmer au feu vert :

| Écran | Onglets |
|---|---|
| lage | Heute · Diese Woche · Dieser Monat · Später · Ohne Datum · KW 46 |
| postfach | Zu tun · Nach Zeitraum · Deckung · Eingang |
| datencenter | Dokumente · Dossiers · Zu klären |
| dokumente | 100 SI · 150 SA · 175 SA W · 200 HELFER |
| abwesenheiten | Übersicht · Zeiterfassung |
| durchfuehrung | Durchführungs-Board · Zeiterfassung |
| fuel | Ausgabe · Rückgabe · Anfragen |
| fzzuord | Bedarf · Wochenrückblick |

(Les compteurs collés aux libellés — « Dossiers18 », « Anfragen3 » — sont la cause du bug du § 6.)

Les 20 écrans non encore balayés vont de `schulungen` à `konto`. Les sources disent que des onglets
y restent à trouver, au moins dans `src/modules/lohn/components/{PruefassistentPanel,BueroTab}.jsx`
(écrans LOHN), `src/modules/verwaltung/components/PlansperreJeFunktion.jsx` et
`src/modules/mitteilungen/components/MitteilungenZentrale.jsx`.

### Le pilote et la règle de calque

**Règle de calque** (M3.audit-ma, reprise par le chef) : un voile ne compte pour OUVERT que s'il est
peint ET haut de plus de **80 px** — sans quoi un calque replié ou un voile à zéro hauteur fait
croire à une modale ouverte. Appliquée au pilote, dans les trois endroits qui jugent l'ouverture
(détection, fermeture, nommage du voile découvert).

**Sélecteur commun aux 5 pilotes**, arrêté par le chef après ma réserve sur `.on` :

```
.mx-sheet.on, .modal-bg, [role="dialog"]:not([aria-hidden="true"]),
[aria-modal="true"]:not([aria-hidden="true"]), .datei-vorschau-bg, .phc-voile,
.kmo-voile, .k2-modal, .pa2-schleier, .tut-schleier
```

La réserve portait sur `.on` seul : dans `src/styles.js`, `.on` marque un CHOIX, pas l'ouverture
d'un calque — `.daychip.on`, `.chip-pick.on`, `.vw-ma-zeile.on`, `.tchip.on`, `.pruef-tab.on`,
`.tabbar button.on`, `.side-nav button.on`… ; une seule règle de toute la feuille le porte seul, et
aucune règle `.on` ne fait d'ouverture. Le retenir aurait fait voir une modale ouverte sur presque
chaque écran de l'Admin, où un onglet ou une puce est toujours sélectionné. La règle visait en fait
`.mx-sheet.on`, le Blatt du Mitarbeiter (`src/modules/maB3/Blatt.jsx:43`) : c'est lui qui est retenu.
Mes six voiles maison — `.datei-vorschau-bg`, `.phc-voile`, `.kmo-voile`, `.k2-modal`,
`.pa2-schleier`, `.tut-schleier` — sont repris pour les cinq profils : ils ne portent pas tous
`aria-modal`, et sans eux la prévisualisation de fichier du Baustellen-Postfach et le Datencenter
seraient manqués. `[role="dialog"]` et `[aria-modal="true"]` ne comptent que hors `aria-hidden`.

Le pilote (`pilote-modales.mjs`, non commité, code donné au § 7) a deux modes : `--decouvrir`, qui
clique les ouvreurs visibles d'un écran et retient ceux qui font apparaître un voile
(`.modal-bg,[role="dialog"],[aria-modal="true"],.k2-modal,.datei-vorschau-bg,.phc-voile,.kmo-voile,
.pa2-schleier,.tut-schleier` — la barre latérale mobile `.side-ov` n'en est pas un), et `--mesurer`,
qui rouvre chaque cible et appelle la MÊME fonction `messen` que la sonde, au même format de ligne.

## 6. Correction de sonde : repli par RANG (à greffer sur la clef stable)

**Symptôme** : 20 cases perdues sur ma passe partielle, toutes `lage›Ohne Datum14` →
`onglet introuvable` (10 largeurs × 2 thèmes).
**Cause** : la sonde recense les onglets par leur TEXTE, puis revient sur l'écran et cherche ce texte
à l'identique. Le libellé porte un COMPTEUR, qui a changé entre-temps : plus aucun onglet ne
correspond. Tout onglet à compteur est perdu, sur n'importe quel profil — « Dossiers18 »,
« Zu klären23 », « Anfragen3 », « Heute24 » sont tous dans ce cas.
**Ce qui est retenu** : M3.audit-dispo a trouvé le même défaut et le corrige par une CLEF STABLE
(`data-anker` / `data-testid` et attributs de données, texte sans puces à défaut). C'est cette
correction que le chef intègre dans la sonde partagée ; la mienne ne la remplace pas.
**Ce que j'ajoute** : un REPLI PAR RANG en dernier recours, pour l'onglet qui n'a ni clef stable ni
libellé reconnaissable — on retient le rang de l'onglet au recensement, et la reprise essaie le
libellé exact, puis le libellé privé de ses chiffres de fin, puis le rang. Le nom de la case reste
le libellé d'origine : la sortie ne change pas de forme. `node --check` passe.

```diff
@@ scripts/m3-css/sonde.mjs @@
-      if (ONGLETS) onglets = await page.evaluate((sel) => [...new Set([...document.querySelectorAll(sel)].filter((e) => e.getClientRects().length).map((e) => (e.textContent || "").replace(/\s+/g, " ").trim().slice(0, 30)).filter(Boolean))], ONGLETS_SEL);
+      // un onglet dont le libelle porte un compteur (« Ohne Datum14 ») change de texte entre le
+      // recensement et la reprise de l'ecran — on garde AUSSI son rang, et la reprise y retombe.
+      if (ONGLETS) onglets = await page.evaluate((sel) => { const vus = new Set(); const r = []; const tous = [...document.querySelectorAll(sel)].filter((e) => e.getClientRects().length); tous.forEach((e, i) => { const o = (e.textContent || "").replace(/\s+/g, " ").trim().slice(0, 30); if (!o || vus.has(o)) return; vus.add(o); r.push({ o, i }); }); return r; }, ONGLETS_SEL);
       await messeAlle(view, fait);
     } catch (e) { fehlt(view, fait, e); await neu(); }
-    for (const o of onglets) {
+    for (const { o, i: rang } of onglets) {
       const name = `${view}\u203a${o}`;
       const f2 = new Set();
       try {
         await page.setViewportSize({ width: basisB, height: 900 });
         if (!(await gehe(page, profil, view))) throw new Error("écran introuvable");
-        const ok = await page.evaluate(([sel, o]) => { const el = [...document.querySelectorAll(sel)].find((e) => e.getClientRects().length && (e.textContent || "").replace(/\s+/g, " ").trim().slice(0, 30) === o); if (!el) return false; el.click(); return true; }, [ONGLETS_SEL, o]);
+        const ok = await page.evaluate(([sel, o, rang]) => { const tous = [...document.querySelectorAll(sel)].filter((e) => e.getClientRects().length); const txt = (e) => (e.textContent || "").replace(/\s+/g, " ").trim().slice(0, 30); const nu = (t) => t.replace(/\d+$/, "").trim(); const el = tous.find((e) => txt(e) === o) || tous.find((e) => nu(txt(e)) === nu(o)) || tous[rang]; if (!el) return false; el.click(); return true; }, [ONGLETS_SEL, o, rang]);
         if (!ok) throw new Error("onglet introuvable");
```

## 7. POINT D'ARRÊT (à jour — passation M2)

### 7.0 POINT D'ARRÊT FINAL — 12.11, repris par M2 (compte M3 arrêté) : **FINI, RENDU fait**

* **Tête** `m3/audit-admin-1111` @34c1b21510 (+ ce commit), 26 devant / 138 derrière prod @41e9dfc9f7,
  merge-tree propre. Branche de MESURE : elle ne part pas en prod.
* **Fait** (commits après le point ci-dessous, qui est gardé pour la trace) : audit complet
  **4200/4200** cases (210 écrans/onglets/modales × 10 largeurs × 2 thèmes), 0 erreur, 0 manquante,
  75 voiles mesurés, 4 écartés pour une raison mesurée (`bc72d333e4`) ; refonte du masqueur et de la
  porte, 11 témoins (`5d449a41c9`) ; porte sur ses propres outils dans la chaîne (`e013181a10`) ;
  remasquage final de `ma.json` et `gf.json` (`34c1b21510`). Les étapes 1 à 3 de « Prochaine étape »
  ci-dessous sont faites ; l'étape 4 (RENDU) est faite par M2.
* **Rejeu de reprise, sans navigateur** : `porte-deux-regimes.mjs` (la porte des JSON) code **0** sur
  `admin.json`, `ma.json`, `gf.json` ; `porte.mjs --texte` code **0** sur ce RAPPORT et sur
  `admin-RESUME.md` ; `porte.mjs --texte` code 0 sur chaque outil `scripts/m3-css/*.mjs` ;
  `temoins-porte.mjs` : tous verts. (`porte.mjs` simple, régime TEXTE, refuse `admin.json` et `ma.json` :
  c'est attendu, il n'exempte pas le vocabulaire des sélecteurs ; la porte des JSON est celle à deux régimes.)
* **Reste, hors de ce poste** : `gf.json` garde 735 moignons et 156 sélecteurs abîmés (un fichier
  déjà masqué ne se répare pas) : seule une remesure de `gf` en navigateur, donc par chef-preuves,
  les ramène à 0. Les défauts de l'app relevés ici vont aux wagons de correction, pas à ce poste.

**Branche** `m3/audit-admin-1111`, tête **48bf6c8bf8**, poussée.
**Arbre d'audit** : worktree hors dépôt, tête **14d830855b** = `0b8175ce32 + PATCH-App.jsx`, qui
contient la garde navigateur **@6dfaaf9adb** (GARDE-OK à chaque lancement).
**Base inscrite dans le JSON** : `14d830855b + PATCH-App.jsx (arbre)`.

### Fait (commits sur la branche)

| Commit | Ce qu'il porte |
|---|---|
| `ce01941401` | `docs/audit-css-1111/admin.json` + `admin-RESUME.md` + `scripts/m3-css/noms.mjs` |
| `48bf6c8bf8` | vérification à l'œil des 10 défauts de tête, verdicts dans le résumé (§ 11) |

**Codes nus.** Couverture **2700/2700**, erreurs **0**, manquantes **0**, écrans/onglets **135**.
Cases avec au moins un défaut 1768, sans défaut 932. Par critère : `cible<44` 11929,
`var-non-definie` 2160, `contraste` 1388, `texte-deborde` 1218, `chevauchement` 60,
`sombre-casse` 17, `sticky-transparent` 8. Onglets de contrôle demandés par le chef :
`ln›` 9, `assistent›` 5, `plan›` 4. Porte : **code 0** sur le JSON (porte à deux régimes) et sur les
deux fichiers de prose (`porte.mjs --texte`). Tentatives sortantes : **0** à chaque lancement.

### Les voiles : 75 mesurés, 4 écartés pour une raison mesurée

**Deux passes, toutes deux complètes.**

| Passe | Cases | Erreurs | Manquantes | Piège |
|---|---|---|---|---|
| carte d'aide de page, 66 écrans | 1 320 / 1 320 | 0 | 0 | 0 |
| 9 voiles par chemin nommé | 180 / 180 | 0 | 0 | 0 |

**Le relevé par le CODE (§ 5) annonçait 12 voiles. La mesure en confirme 9, en écarte 3, et en
trouve un que le code n'avait pas vu** — la carte d'aide, présente sur 66 écrans avec un contenu
propre à chacun. Un relevé de sources dit ce qui existe ; il ne dit pas ce qui s'ouvre.

**Les chemins ont dû être corrigés trois fois, et chaque correction vient d'une mesure.**

1. Sur `plan`, les ancres rendues sont `wochenplan.*`, pas `kasten.*`. Les deux familles existent
   dans `App.jsx` ; seule la première est dans le DOM.
2. Le pas `texte` exige une égalité EXACTE. La tuile « Journal & Artikel » porte aussi sa
   description, donc l'égalité échouait. Remplacé par son ancre, `material-qr.bereich-archiv`.
3. Les commandes vivent **dans une ligne ou derrière une tuile de module**, absentes du DOM au
   chargement. `matverfolgung⧉Material-Aktion` demande trois pas enchaînés.

**Une erreur de ma part, que la passe a corrigée.** Mon premier sondage lisait
« `wochenplan.karte` → modal ». C'était faux : un voile resté ouvert de l'essai précédent faussait
la lecture, mon `fermer()` n'ayant pas abouti. J'avais noté le risque sans en tirer la conséquence.
Le second sondage remet l'écran à neuf entre chaque candidat et affiche `avant=aucun` — et alors
aucun des quatre candidats n'ouvre quoi que ce soit. **C'est la mesure qui m'a repris, pas moi.**

**Les 4 voiles non mesurés, et pourquoi.**

| Voile | Raison, mesurée |
|---|---|
| `plan⧉Schicht-Detail` | `wochenplan.schichten` est **vide** : la semaine de démonstration ne porte aucune vacation. L'atteindre demanderait d'en **créer** une. |
| `(tous)⧉Bestätigen` | ne paraît qu'après une action **destructrice** ; les garde-fous l'écartent exprès. |
| `fzliste⧉Fahrzeug-Bereich` | **n'est pas un voile** : le clic réussit sur la ligne comme sur le bouton, rien ne s'ouvre — c'est un panneau en ligne. |
| `showroom⧉Team-Gruppen` | **n'appartient pas à ce profil** : rendu par l'app Mitarbeiter, à mesurer dans MA. |

Les deux premiers se ressemblent et c'est le point qui compte : **ils ne s'atteignent qu'en agissant
sur les données.** La consigne de ce poste est de mesurer et de ne rien corriger. Je ne crée pas une
vacation, et je ne déclenche pas une suppression, pour ouvrir une modale. Les deux autres ne sont
pas des manques : l'un n'est pas une modale, l'autre est dans un autre profil.

### Un constat hors de mon lot : des noms de personne dans des SÉLECTEURS

Sur `showroom`, des ancres portent un nom de collègue en slug :
`data-anker="team.zeile.ma:<prénom>-<nom>"`. Vérifié sur le fichier livré : **0 slug
« ma:&lt;mot&gt;-&lt;mot&gt; » en clair**, le masquage les prend. Mais la forme est dans un
**sélecteur**, donc soumise au régime à exemptions — et si un prénom se trouvait être aussi un mot
d'ancre de l'app, l'exemption le laisserait passer là. Le chef a tranché : un segment qui suit
`ma:` n'est **jamais** couvert par l'exemption du vocabulaire de l'app, et la refonte portera un
témoin pour ce cas.

### Remasquage de ma.json et gf.json — et pourquoi gf ne peut PAS être réparé ici

Poste court demandé par le chef : rejouer le masquage final (outils @62a25082af) sur deux profils
dont les fenêtres sont arrêtées. **Rien n'a été poussé sur leurs branches.** Les deux fichiers
re-masqués sont versés ICI, dans `docs/audit-css-1111/`, et ils viennent de :

| Fichier | Origine |
|---|---|
| `ma.json` | `origin/m3/audit-ma-1111` @a608311bd3, fichier COMMITÉ |
| `gf.json` | `origin/m3/audit-gf-1111` @19cfa7d3f5, fichier COMMITÉ (son `.jsonl` brut est perdu) |

**Les quatre chiffres, avant et après.**

| | moignons | masqués en entier | contacts restants | sélecteurs abîmés |
|---|---|---|---|---|
| `ma` avant | 0 | 0 | 0 | 0 / 632 |
| `ma` après | 0 | 0 | 0 | 0 / 632 |
| `gf` avant | **771** | 767 | 0 | **156** / 17 989 |
| `gf` après | **735** | 1 755 | 0 | **156** / 17 989 |

Portes : code 0 sur les deux. `ma` était déjà net ; il n'y avait rien à y reprendre.

**LE POINT QUI COMPTE : un fichier déjà masqué ne se répare pas.** Sur `gf`, les moignons passent
de 771 à 735 — 36 seulement — et les 156 sélecteurs abîmés ne bougent pas d'un. La raison est dans
la nature du défaut : **un moignon ne contient plus de nom.** Il est le résidu d'un masquage
réussi, pas raté. Aucune règle ne peut le détecter, quelle que soit sa liste, et aucune ne peut
rendre à un sélecteur le mot qu'on lui a déjà retiré. Les 36 réparés sont ceux qui portaient encore
une SECONDE forme de nom à côté du moignon.

Ce que les dégâts de `gf` montrent, c'est précisément ce que la refonte a corrigé **en amont** :

```
« AnträgeAnträge der Mit[masqué]. »                  ← « Arbeiter » a mangé « Mitarbeiter »
tr[data-anker="lnb-[masqué]-qualitaet"] > td.r > b   ← un intitulé de métier pris pour un nom
button[data-anker="assistent.[masqué]"].ja-chip      ← un mot d'ancre de l'app
```

Vérifié : `Arbeiter`, `Sakra`, `Helfer`, `Posten` ne sont plus dans la liste (99 noms), et
l'exemption de vocabulaire protège les ancres. **Une remesure de `gf` avec les outils finaux
donnerait 0 moignon et 0 sélecteur abîmé.** Mais son `.jsonl` brut est perdu : cela demande de
repasser la sonde, donc un navigateur. Ce n'est pas de ce poste-ci, et je ne le maquille pas en
réparation.

**Troisième confirmation du cas connu de la sonde.** Le témoin « en clair » lève sur `gf` les
DEUX MÊMES formes que sur `admin` et sur `dispo`, aux mêmes chiffres. Trois profils indépendants,
trois jeux de données différents, même résultat : c'est l'instrument qui recolle deux libellés
voisins, et la question est close.

### La porte tourne sur ses propres outils — étape de la chaîne

J'ai écrit au chef qu'« une porte ne doit jamais épeler ce qu'elle surveille, même pour
l'expliquer ». Une heure plus tard, en rédigeant la règle qui condamne cette faute, je l'ai refaite :
le numéro de démonstration et une adresse mail en clair dans un témoin, le numéro dans un
commentaire de la porte, et deux valeurs de la liste épelées par mon filtre à gares. Les trois ont
été attrapés — **par la porte elle-même**, parce que je la passais sur mes propres fichiers.

La leçon n'est pas qu'il faut mieux s'en souvenir. C'est qu'une consigne qu'on se répète finit par
être oubliée, et qu'un contrôle qui tourne ne l'est pas. Le chef l'a adoptée comme étape commune.
Elle est dans la chaîne, avant tout push d'outil :

```
for f in scripts/m3-css/*.mjs scripts/m3-css/*.js; do
  node <worktree>/scripts/m3-css/porte.mjs --texte "$f" <worktree>
done
node scripts/m3-css/temoins-porte.mjs <worktree>     # 11 témoins, 4 points, positif ET négatif
```

Les valeurs que les témoins doivent contenir — un numéro, une adresse — sont **assemblées à
l'exécution** (`["0170", "5551212"].join(" ")`), jamais écrites d'un seul tenant : aucun motif ne
les trouve dans la source, et le témoin cesse d'être la fuite qu'il prétend empêcher.

### Masqueur et porte versés (@7cd03ad8d6)

`scripts/m3-css/porte-deux-regimes.mjs` et `noms.mjs`, à l'octet près ce qui a masqué `admin.json`.
En les versant, la porte **s'est refusée à elle-même** : la moitié générique du compte de
démonstration mettait un mot courant sous surveillance jusque dans le code de la porte. J'ai donc
écarté les mots **génériques** — ceux du compte de démonstration, de l'essai et du gabarit — et je
l'ai fait sur les **deux chemins d'entrée** de la liste (moitié d'un nom composé, et civilité suivie
d'un mot) : sans cela, la liste traitait le même mot différemment selon la façon dont elle l'avait
trouvé. Un nom composé reste surveillé en entier, formes collées comprises ; personne ne s'appelle
« essai », donc aucune protection n'est perdue. Trois témoins repassés après coup (nom de famille
seul → FERMÉE ; forme collée → masquée ; JSON livré → code 0).

La liste des mots génériques est dans `noms.mjs` et ne contient **pas un seul nom propre** : une
porte dont le code porterait une liste de noms serait sa propre fuite.

**`masquer.mjs` n'a PAS été versé, et c'est voulu** : ma copie de travail est plus ancienne que
celle du chef et porte des noms de collègues dans un commentaire et dans un exemple. La version
déjà versée les a retirés. Qui rejoue la chaîne depuis une copie de scratchpad risque de les
remettre dans le dépôt.

### Prochaine étape, dans l'ordre

1. les trois garde-fous ci-dessus dans le pilote, puis `--decouvrir`, puis `--mesurer` ;
2. refonte du JSON + résumé, porte, commit ;
3. refonte commune de la porte sur `c606b2fa47` (M3.audit-dispo) avec les 5 décisions de 07:38Z,
   éprouvée sur buero, dispo et admin → « 0 vrai nom restant, 0 sélecteur abîmé » ;
4. RENDU.

### Ce qui reste hors dépôt, et pourquoi

`admin.jsonl` (3,0 Mo) et `admin-avant-masquage.json` (4,7 Mo) sont les mesures **brutes** : elles
portent des noms de collègues en clair et ne passent pas la porte. Le chef autorise les `.jsonl`
dans la branche « porte des noms passée d'abord ; sinon ne pousse que le JSON masqué » — c'est donc
le JSON masqué seul qui part, et c'est la règle permanente qui tranche, pas la commodité d'une
reprise. Les photos de vérification portent des noms peints : elles restent aussi hors dépôt.

### Messages bus en attente

Aucun. Les quatre messages reçus (07:43Z leçons de pilote, 07:52Z passation, 07:56Z cadence de
push, 07:57Z rappel de M3) sont traités dans ce point d'arrêt.

## 8. Masquage avant commit, et LA PORTE (règle permanente)

Aucun nom de personne, aucune donnée de paie dans le dépôt. Le `.json` ne garde que sélecteurs et
mesures chiffrées ; les TEXTES relevés par la sonde passent par deux outils, non commités :

**`masquer.mjs`** remplace par « [masqué] » :
- sur les écrans de paie `lohn`, `lohnauto`, `lohnmonat`, `loehne` et leurs onglets (`›`) et
  modales (`⧉`) : **tout** texte entre « … » d'une mesure, sans exception ;
- partout ailleurs : civilités « Hr./Fr. <nom> », adresses e-mail, IBAN, numéros de téléphone
  (dans cet ordre, pour ne pas laisser un « Hr. » orphelin), puis les noms de personnes ;
- un nom d'écran ou d'onglet qui porterait un nom de personne est renommé de la même façon.

**`porte.mjs`** est la PORTE : lancée après le masquage et avant tout `git add`, elle relit le JSON
et sort en erreur en nommant la ligne fautive (jamais le nom lui-même : elle donne le rang du
motif). Rien ne part au dépôt tant qu'elle n'est pas franchie.

**`porte.mjs --texte <fichier>`** garde de la même façon un TEXTE écrit à la main — rapport, rendu,
message. Un rapport n'est pas un JSON, mais il part au dépôt pareillement : c'est par là que j'ai
laissé passer deux noms (§ 11). Deux différences avec le mode JSON, et elles comptent :
- **mot entier** : la prose ne colle pas les mots. Sans cela, la moitié d'un libellé de FONCTION du
  métier (que la clef générique `name:` ramasse au même titre qu'une personne) se déclenche à
  l'intérieur d'un mot courant du domaine, et la porte devient du bruit qu'on apprend à ignorer —
  ce qui est pire que pas de porte ;
- **casse respectée pour un nom d'un seul mot** : un nom de personne s'écrit capitalisé ; « josan »
  dans une clef de stockage ou « JOSAN » dans un identifiant ne sont pas quelqu'un.
Un nom COMPOSÉ garde la casse libre et la tolérance de séparateur : il ne peut pas être fortuit.
Le mode JSON, lui, reste en sous-chaîne et casse ignorée — c'est là que la sonde colle les textes.

Essayé : le présent rapport franchit la porte ; un texte ne contenant qu'un nom de famille la ferme.

**La liste des noms est RELUE dans les sources mesurées** (`noms.mjs`, partagé par les deux outils,
`--racine` = le worktree d'audit), jamais écrite à la main. C'est le constat de M3.audit-gf : les
noms de `src/lib/demoData.js` sont de VRAIS collègues. Ma première liste, écrite à la main, en
oubliait deux — **deux collègues** (noms tus ici : règle permanente) — et la porte les a attrapés. Le masqueur
et la porte lisant la même fonction, ils ne peuvent pas diverger : ce que la porte garde, le
masqueur l'a déjà remplacé. L'extraction ne retient que la valeur d'une clef qui nomme une personne
(`name`, `anzeigename`, `vorname`, `nachname`, `mitarbeiterName`, `erstellerName`, `fahrer`) et la
forme « Prénom Nom », plus chaque moitié : un nom de famille seul tombe comme le nom complet. 128
noms sur la base d'audit. Elle est volontairement un peu large — masquer un nom de lieu ne coûte
qu'un peu de lisibilité dans un texte de 40 caractères, laisser passer un nom de personne coûte une
règle permanente. Si la liste ne peut pas être relue, la porte se ferme au lieu de laisser passer.

**Recherche en SOUS-CHAÎNE, casse ignorée, formes collées** (constat buero, devenu règle commune) :
la sonde colle les textes voisins, un nom ressort sous la forme « PrénomNom2 » ou « prénom_nom ».
Chaque nom donne donc aussi ses formes `a b`, `a_b`, `a-b`, `a.b`, `ab`, et `motifDe(nom)` les
attrape sans `\b` — sans quoi un chiffre collé au nom le ferait passer.

Essayé hors navigateur sur un JSON fabriqué **à partir d'un nom relu dans les sources, jamais écrit
dans l'essai** : les quatre formes (simple, collée + chiffre, minuscule_souligné, tiret +
MAJUSCULES) sont refusées par la porte avant masquage, puis franchies après, sélecteurs et chiffres
intacts. Aucun nom en dur nulle part, ni dans les outils ni dans l'essai.

> Le chef m'a demandé de verser la porte pour en faire l'outil commun : les trois fichiers sont donc
> sur cette branche, `scripts/m3-css/{noms.mjs,masquer.mjs,porte.mjs}`. C'est la SEULE entorse à la
> règle « cette branche ne porte que le JSON, le résumé et ce rapport », et elle est sur sa demande.

### Le masquage n'a rien abîmé — mesuré sur le fichier livré

Un masquage qui ronge les sélecteurs rend la mesure invérifiable : on sait qu'il y a un défaut, on ne
retrouve plus l'élément. `M3.audit-dispo` l'a constaté chez lui (3 sélecteurs distincts, 70 défauts
sur 6 448). J'ai donc compté chez moi plutôt que de supposer :

| | |
|---|---|
| sélecteurs | 16 780 · **abîmés par un `[masqué]` : 0** |
| porteurs abîmés | **0** |
| textes peints `«…»` | 14 655 · masqués en entier : 1 827 (12,5 %) |
| moignons (`<mot>[masqué]en`) | **0** |

Trois choix expliquent ces zéros, et ils valent pour la refonte commune :

1. la liste des mots de marque est **lue** dans `src/lib/export/brand.js`, jamais écrite à la main —
   une liste de non-personnes écrite à la main vieillit et en oublie ;
2. un `«…»` dont le texte porte un nom part **en entier**, au lieu d'être masqué en place : masquer
   en place laisse des moignons qui ne disent plus rien et que la porte ré-accuse ensuite ;
3. le porteur n'est comparé qu'aux formes **composées** — un chemin de fichier n'est jamais nommé
   d'après une syllabe. Sans cela je sortais `…Ein[masqué]tellungen.jsx`.

### Les deux témoins de la porte

Une porte qui ouvre toujours ne prouve rien. Les deux sens sont éprouvés :

- **témoin positif** — un vrai nom composé de la liste, une fois **collé** derrière une lettre dans
  un `«…»` et une fois isolé : les deux attrapés, par la frontière de bosse de `RE_TEXTE` ;
- **témoin négatif** — la porte ferme bien (code 1) quand un nom survit.

`porte.mjs` ferme sur ce même JSON (526 restes) là où la porte à deux régimes ouvre. J'ai vérifié
laquelle a raison au lieu de prendre la plus commode : **11 formes distinctes**, toutes des noms de
chantier (la liste masque les lieux à dessein), des mots de marque, ou des collisions dans un
sélecteur. Aucune n'est une personne. `porte.mjs` seul n'est donc pas le bon juge d'un JSON — son
régime sous-chaîne sans exemptions ré-accuse marque, fonction et capitales.


## 9. Deux décisions communes aux 5 profils, câblées dans le résumé

Reçues du chef de lot, appliquées dans le générateur de `admin-RESUME.md` (essayées sur un JSON
fabriqué, hors navigateur) :

1. **« cible<44 »** — la MESURE reste à 44 px aux deux pointeurs (Wortlaut 185) ; seul le COMPTAGE du
   résumé se sépare en « cible<44 tactile (≤ 1180) » et « cible<44 souris (> 1180) ». Les deux
   lignes apparaissent dans « Défauts par critère » et, groupe par groupe, dans les 15 défauts les
   plus répandus ; une phrase sous le tableau rappelle que le seuil mesuré, lui, n'a pas bougé.
2. **`--slate`, `--t-basis`, `--line-soft`, `--st-err`** — déjà corrigées par `m3/css-styles-1111`
   @e2e8eaedbb, branche NON FONDUE donc absente de la base d'audit : elles ressortiront forcément
   ici. Elles portent la note « corrigé par m3/css-styles-1111 (non fondu) » et ont leur propre
   petit tableau ; elles ne sont pas à rouvrir. **Les autres `var(--x)` sans définition restent
   ouvertes** et suivent la règle ordinaire.

### Vérification à l'œil : ce qui est écrit, et quand

Le résumé n'écrit JAMAIS « vérifié » avant que ça le soit. Les verdicts vivent dans un fichier à
part (`{"critère|sélecteur": "défaut réel"}` ou `{"…": "faux positif : <raison>"}`) ; tant qu'une
entrée manque, la ligne porte **« À VÉRIFIER à l'œil »**. Les dix défauts les plus répandus seront
photographiés au feu vert, et chaque faux positif sera nommé avec sa raison.


## 10. Deux mesures jetées, et pourquoi

### 10.1 — Passe du 06:25Z : environnement non assaini

Voir le § 4. Jetée : vite avait lu les vraies variables.

### 10.2 — Passe du 06:48Z : le bandeau « STAGING · TEST »

`abri.mjs` pose `VITE_UMGEBUNG=staging` pour sortir du monde « produktion » et de son repli cuit
vers la prod. Mais `src/main.jsx` (l. 37 sq.) ajoute alors un badge FIXE à chaque écran :

```
⚠ STAGING · TEST   —  position:fixed; right:8px; bottom:8px; z-index:30;
                      background:rgba(138,110,46,.88); color:#fff;
                      font:700 10px/16px; padding:2px 7px; opacity:.78
```

Mesuré sur les 232 cases faites avant l'arrêt, le dégât est précis :

| Critère | Cases touchées | Détail |
|---|---|---|
| contraste | **116 / 116 en thème clair** | `div` « ⚠ STAGING · TEST », **3,64:1** pour un seuil de 4,5 — blanc sur `rgb(138,110,46)` |
| contraste | **0 / 116 en thème sombre** | sous le fond sombre, le badge passe le seuil |
| sticky-transparent | **0** | le badge fait ~20 px de haut, sous le plancher de 24 px de la sonde |
| sombre-cassé | **0** | ~1 900 px², sous le plancher de 2 000 px² |
| chevauchement | **0** | `position:fixed` → la sonde ne l'oppose pas à un texte non flottant |
| cible<44 | **0** | `pointer-events:none`, et ce n'est pas une cible |

Donc **un faux contraste sur CHAQUE case du thème clair**, et rien d'autre. Les 232 lignes sont
jetées ; la passe repart de zéro avec le nouvel abri. (Le badge change aussi `document.title` en
« [TEST] … », sans effet sur le CSS.)


## 11. Vérification à l'œil des dix défauts de tête

Les quatre lignes `var-non-definie` (rangs 3 à 6) n'ont pas d'apparence à photographier : une
variable sans repli s'établit dans la source, et elles sont déjà corrigées par `m3/css-styles-1111`
@e2e8eaedbb, branche non fondue, donc absente de la base d'audit. Restent **six** lignes à juger.

Les verdicts ne sont pas écrits à la main dans le résumé : ils vivent dans un fichier à part que le
générateur lit. Tant qu'une entrée manque, le résumé écrit « À VÉRIFIER à l'œil » — il ne peut pas
dire « vérifié » avant que ça le soit.

**La mesure qui tranche quatre lignes sur six.** Le seuil de 44 px est le plancher du POUCE. J'ai
donc mesuré les boîtes réelles du fil d'Ariane à 360, 768, 820, 1180 (tactile) puis 1280 et 1440
(souris), sous le même lanceur que le balayage — tentatives sortantes : 0.

```
— 768px tactile · pointer:coarse=true     — 1280px souris · pointer:coarse=false
    faden-gruppe    60x44                     faden-gruppe    60x18
    favorit         44x44                     favorit         28x18
    link-kopieren   97x44                     link-kopieren   97x18
```

Au pouce, la feuille relève les trois à 44 : le balayage ne sort **aucun** cas tactile sur ces
sélecteurs, et c'est juste. Les 2 040 cas sont souris. Contre le plancher qui s'applique à une
souris — 24 × 24 px, WCAG 2.5.8 — **700 cas tombent** et 1 340 restent.

Ma lecture de `styles.js` avait d'abord conclu l'inverse pour `.nav-faden-link` : le bloc que j'avais
lu ne le relève qu'à ≤ 640 px. La mesure dit 97x44 dès 768. Une autre règle `pointer:coarse` couvre
le cas ; j'ai gardé la mesure contre ma lecture.

| Rang | Sélecteur | Verdict | Cases qui tombent |
|---|---|---|---|
| 1 | `nav.faden-gruppe` | réel — 18 px de haut, sous 24 autant que sous 44 | 0 / 804 |
| 2 | `nav.favorit` | partiel — 28x57 et 28x36 passent 24×24 ; 28x18 à 1280 reste | 536 / 804 |
| 7 | `.wp > button` « ‹ » | faux positif — boîte du glyphe, pas son encre | 468 / 468 |
| 8 | `nav.link-kopieren` | partiel — 132x36 et 144x36 passent ; 97x18 à 1280 reste | 164 / 432 |
| 9 | `.fsearch-bar > input` | faux positif — 34 px de haut, 865 à 1485 de large, 0 cas tactile | 338 / 338 |
| 10 | `tr > td.r > span` | réel, confirmé en source | 0 / 255 |

**1 506 cas sur les 3 101 que portent ces six lignes tombent.** Aucun ne tombe par jugement : chacun tombe sur une
mesure ou sur une ligne de source nommée.

Le rang 7 est le seul que j'ai tranché sur une image. La règle de la sonde est déjà prudente — elle
n'accuse que si un ancêtre coupe vraiment, sans ellipse. Mais elle mesure `getClientRects` du nœud
de texte, approche et chasse comprises, et l'encre d'un chevron occupe le tiers de sa chasse. Photo
`bilanz/1440/hell` agrandie 4× : « ‹ » et « › » sont entiers.

Le rang 10 est l'inverse, et c'est la trouvaille la plus nette de la vérification :
`src/modules/dateien/components/BaustellenPostfach.jsx:1330-1331` pose la couleur en **style en
ligne**, depuis `C.green` / `C.red` / `C.amber` — les teintes de la palette CLAIRE. Le thème sombre
en hérite tel quel : 2,34:1 au pire pour un seuil de 4,5. Et le « ✓ » / « — » porte seul
l'information des colonnes LN et RE, sans libellé à côté. Aucune variable de thème n'est en cause,
donc aucune correction de `styles.js` ne l'atteindra.

**Un correctif de générateur, en passant.** Le résumé classait un verdict en faux positif sur un
`/faux/i` non ancré : mes deux verdicts partiels, qui contiennent les mots « 536 faux positifs »,
sortaient étiquetés « faux positif » en entier — le résumé disait le contraire de la mesure. Test
ancré en `/^faux positif/i`.

```diff
-  const note = f ? (/faux/i.test(f) ? "**faux positif** — " + …
+  const note = f ? (/^faux positif/i.test(f) ? "**faux positif** — " + …
```

Les photos de vérification portent des noms de collègues peints par les données de démonstration.
Elles restent dans le dossier de travail, hors dépôt, et ne sont citées ni ici ni dans le rendu.


## 12. Un manquement de ma part, déclaré

En écrivant le § 8 j'ai cité, dans ce rapport puis dans deux commentaires d'outil, **les noms de
deux collègues** que ma première liste manquait — pour montrer que la liste écrite à la main était
fausse. C'était une infraction à la règle permanente « aucun nom de personne dans le dépôt », et
elle est partie au dépôt.

Trois commits poussés de cette branche la portent : **b9958696ac**, **acf9e89aa2**, **a422a7a001**
(`RAPPORT-m3-audit-admin-1111.md`, et pour le dernier aussi `scripts/m3-css/noms.mjs` et
`scripts/m3-css/masquer.mjs`). Déclarés au chef de lot ; **je ne réécris rien** — ni rebase, ni
force-push, ni amend : la décision appartient à A.

L'arbre courant est nettoyé : plus aucun nom de personne dans le rapport ni dans les outils, les
exemples passent par « <nom d'une personne> » ou par un nom relu à l'exécution. L'essai des outils
fabrique ses cas depuis les sources, pour n'avoir jamais à écrire un nom.
