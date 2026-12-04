# M10-V5 — porte visuelle de l'intégration 5 (clé AN, clés de PROD) — rapport

Branche : `m10/a-visuel-5-1204` (base `origin/m10/a-integration-5-1204` @98020ad431), worktree /home/user/wt/visuel-5. Tête : voir §6.
Présentation seulement : aucun calcul, aucune donnée, aucun droit, aucun texte métier changé ; sous AUS, aucun nœud ni attribut ne change
(les styles neufs ne s'appliquent que sur les chemins AN ; quand un helper est partagé avec AUS, le paramètre neuf vaut `undefined` sous
AUS → aucun attribut). Intouchables respectés : App.jsx, styles.js, roles.js, AuthGate.jsx, CSS commun, Istzeit : non touchés ; aucun
fichier CSS neuf (pas d'asset en plus) ; LinienIcon non modifié (icônes existantes : pause, chevron, check, kreuz, zurueck, clock, schloss, hut).

## 1. Écrans de la branche (liste exacte)
`git diff --stat origin/m3/hotfix-pjband-1204...origin/m10/a-integration-5-1204 -- 'src/**/*.jsx' 'src/**/*.css'` liste 66 fichiers, mais
les écrans Projekte / LN (BoxKarte, LnVersandSchirm, ProjekteBereich, Tracker*, …) et App.jsx y figurent parce que la prod train16
(b0470d0c47, travaux M11/M12/M13 déjà posés) a été fusionnée dans l'intégration ; contre la base prod réelle (`git diff b0470d0c47`), les
lots M10 ne touchent que :

| fichier | lot | écran sous clé AN | verdict |
|---|---|---|---|
| tagesbericht/components/EskalationKetteTeil.jsx (neuf) | G2 `zwilling:eskalation_1204` | partie « Eskalationskette » de la carte « Einstellung testen » (Steuerung) | **PASSE** |
| tagesbericht/components/NetzRegelTest.jsx (monte G2) | G2 | carte « Einstellung testen » qui porte la partie G2 : en-tête, Beleg, libellé « Was ändern? » | **PASSE** (décision 66 : en-tête premium quand la carte porte la partie G2 ; sinon / AUS : celui d'hier) |
| tagesbericht/components/NetzCockpitLesen.jsx (neuf) | T11 `netz:cockpit_alle_1204` | « Cockpit · Mein Teil des Netzes » (Mein Tagesbericht, Einsatzleitung) | **PASSE** |
| tagesbericht/components/NetzPauseFragtKarte.jsx (neuf) | T11 `netz:pause_fragt_1204` | carte « Automatik pausieren – das Netz fragt vorher » (pausable / en pause) | **PASSE** |
| tagesbericht/components/LernKarte.jsx (LernInhaltKomplett) | T10 `zwilling:lernen_komplett_1204` | « Das Netz lernt » complet | **PASSE** |
| tagesbericht/components/EntlastungKarte.jsx | T10 | « Entlastung Einsatzleitung », repliée et résultat | **PASSE** (décision 65) |
| tagesbericht/components/NetzCockpit.jsx (WasWaereKarte) | T9 `zwilling:was_waere_komplett_1204` | « Was wäre, wenn? » complet : formulaire ouvert + résultat | **PASSE (formulaire + résultat)** ; en-tête et 4 boutons de scénario bloqués (§5) |
| tagesbericht/components/MeineAblaufSchritte.jsx | T11 | monte NetzCockpitLesen (aucun rendu propre) | — |
| fuhrpark/FuhrparkWaechter.jsx, FuehrerscheinWaechter.jsx, material/MaterialWaechter.jsx | T4+T5 | aucun rendu (sentinelles de cloches) | sans écran |
| T2, T0, T13, T1, G2-plafond | — | serveur / calcul, aucun .jsx | sans écran |

## 2. Défaut → corrigé, capture X (j'ai regardé chaque image ; 390 et 1280, clair et sombre)
Captures : `/home/user/bus/travail/M10/captures-visuel-1204/<lot>/<écran>-<vorher|nachher>-<390|1280>-<hell|dunkel>.png` (44 avant, 44 après ; + entlastung-zu, décision 65).
Protocoles du banc (défauts mesurés) : `.../protokoll-visuel-5-vorher.json`, `.../protokoll-visuel-5-nachher.json`.

### G2 — Eskalationskette (`G2/kette-entwurf|kette-simuliert|kette-versionen-*`)
| défaut (avant) | corrigé (après) | capture |
|---|---|---|
| 4 graisses dans la partie : 400 / 650 (libellés) / 700 (phrase du résultat, « Versionen… ») / 800 (`<b>`) | 2 graisses : 400 et `--fw-text` (libellés, légende, « Grund », phrase, valeur « Gilt jetzt », n° de version) | kette-simuliert-*-1280-hell |
| boutons-pilules géants 52 px pleine largeur (« ▶ Simulieren », « ✔ Übernehmen » / « ✖ Verwerfen » 50/50) | primaire / secondaire à la hauteur des champs (`--tap`), largeur du contenu, rayon `--r-s` ; « Zurücksetzen » en variante discrète | kette-*-390-dunkel |
| emoji ▶ ✔ ✖ ↩ ⏳ 🔒 de tailles diverses | icônes au trait LinienIcon (chevron, check, kreuz, zurueck, clock, schloss), alignées | kette-versionen-*-390-dunkel |
| paliers : en 390 « nach [ ] Werktagen » sur une ligne à part, sans séparation ; en 1280 « nach » rejeté loin à droite ; case 24 px + marge 10 px en dur | rangées régulières séparées (`--bd-soft`), libellé en colonne fixe (13rem) → les cases et les champs « nach » forment deux colonnes alignées (banc ④), case DANS son libellé sur la même ligne (banc ③), case aux couleurs de l'accent, chiffres alignés à droite | kette-entwurf-*-1280-hell / -390-hell |
| px en dur (24px, 10px, 44px, 52px, 140px, 160px, 200px, 220px, 1px) | jetons `--sp-*`, `--tap`, `--bd`, `--bd-soft`, `--r-*` ; aucun px | — |
| résultat sur la même surface que la carte | encadré `--flaeche-hoch` + `--bd-soft`, rayon `--r-m` | kette-simuliert-* |

### T11 — Cockpit en lecture (`T11/cockpit-lesen-*`)
| défaut | corrigé | capture |
|---|---|---|
| 5 graisses : 400 / 600 / 650 (titre) / 700 (phrase) / 900 (nombres) | 2 graisses : 400 et `--fw-text` | cockpit-lesen-*-390-dunkel |
| trois nombres en `auto-fit minmax(72px)` : colonnes inégales, « Wartet auf dich » cassé sur deux lignes sans cadre | 3 colonnes égales en tuiles, chiffres tabulaires, tops alignés (banc ④ rangée) | cockpit-lesen-*-390-* |
| bandeau d'état bord 8 px en dur sur fond blanc | pastille de la teinte de l'état (fond `--st-*-fl`, bord `--sp-1`, point de couleur) | cockpit-lesen-*-1280-hell |
| intertitres « Probleme (2) » en `tb-ablauf-name` 12 px gris pâle ; avancement en gras 600 ; barre 6 px vert sur beige | intertitres `--t-klein` `--fw-text` ; avancement `--t-klein` muted ; barre `--sp-1`, piste `--linie-stark`, remplissage `--akzent-tx` | cockpit-lesen-* |

### T11 — Pause « fragt vorher » (`T11/pause-pausierbar-*`, `T11/pause-aktiv-*`)
| défaut | corrigé | capture |
|---|---|---|
| emoji ⏸️ / ▶️ (glyphes couleur) dans le bouton | LinienIcon pause / chevron | pause-*-1280-dunkel |
| carte plus serrée que ses voisines du Cockpit (marge `--sp-3`, sans ombre), titre 14 px 700 | coque des cartes du Cockpit (`--sp-4`, `--sh-1`), en-tête icône + titre `--t-kopf` `--fw-text` | pause-pausierbar-* |
| état « Pausiert … (seit …) » en simple phrase grasse | encadré d'état `--st-info-fl` + bord, « (seit …) » en méta `--t-klein` | pause-aktiv-*-1280-hell |

### T10 — Das Netz lernt, complet (`T10/lernen-komplett-*`)
| défaut | corrigé | capture |
|---|---|---|
| chaque ligne suivie d'un bouton sur sa propre ligne → liste très haute, boutons-pilules | rangée = texte + bouton à droite (bouton dessous en 390), séparateurs réguliers | lernen-komplett-*-1280-dunkel |
| emoji 🎓 et 🔒 | LinienIcon hut (en-tête) et schloss (marques Lohn/Geld, « Nur Erinnerung ») | lernen-komplett-* |
| `<b>` (≥700) + titres 800 + boutons 600 | 400 / `--fw-text` (lieu de la ligne en `--fw-text`, même texte) | lernen-komplett-*-390-hell |
| « Weitere anzeigen » bouton secondaire isolé sous « 5 von 8 » | pied « 5 von 8 · Weitere anzeigen (3) » sur une ligne, variante discrète | lernen-komplett-*-1280-* |

### T10 — Entlastung, résultat (`T10/entlastung-komplett-*`)
| défaut | corrigé | capture |
|---|---|---|
| phrase 700, dt 700, bord de ligne 6 px en dur | `--fw-text`, `--sp-1`, encadrés `--flaeche-hoch`/`--bd-soft` (résultat seulement, sous AN) | entlastung-komplett-* |
Remarque : les données de la scène (lot L + Einstufung) donnent « Kein Schritt … darf nach der Einstufung wandern » : pas de ligne-candidat visible ; le style des lignes est vérifié par les bancs, pas par l'image.

### T9 — Was wäre, wenn? complet (`T9/was-waere-ausfall-*`, `T9/was-waere-kombi-*`)
| défaut | corrigé | capture |
|---|---|---|
| « ▶ Durchspielen » pilule pleine largeur 52 px | primaire à la hauteur des champs, LinienIcon chevron | was-waere-kombi-*-390-hell |
| champs nombres pleine largeur pour 2 chiffres, à côté de listes à la largeur du contenu | 8rem, chiffres à droite (largeur selon le contenu) | was-waere-kombi-* |
| résultat : phrase 700, intertitres 800, puces de liste | 400 / `--fw-text`, intertitres `--t-klein`, lignes régulières séparées | was-waere-ausfall-* |

### Décisions M10 65–68 (après la 1re remise) — en-tête R, T9 fermée, T10 repliée
| défaut (avant) | corrigé (après) | capture |
|---|---|---|
| T9 : titre « 🔮 » 800 ; 3+1 boutons de scénario emoji (😷 ⚡ 🧩 📈), pilules 52 px, 650/600 | en-tête icône au trait (ziel) + titre `--t-kopf` `--fw-text` ; scénarios à la hauteur des champs, rayon `--r-s`, LinienIcon person / alert / sync / plus, sélection = primaire (aria-pressed inchangé) ; carte entière 2 graisses, 0 emoji | T9/was-waere-*-nachher-* |
| T10 Entlastung repliée : « 🪶 » + titre 800, « Durchspielen » pilule | icône users + titre `--t-kopf` `--fw-text`, texte `--t-text`, primaire `--r-s` ; « Schließen » discret ; carte entière 2 graisses | T10/entlastung-zu-*, T10/entlastung-komplett-* |
| R « 🧪 Einstellung testen » : bouton-pilule 52 px, 800, flèche ▸/▾, Beleg en `<b>` | sous G2 AN (carte qui porte la chaîne) : rangée de titre sans pilule à `--tap`, icône einstellungen, chevron au trait tourné, `--fw-text` ; Beleg en `--fw-text` | G2/kette-*-nachher-* |
Bancs des lots (décision 65, seul changement d'assertion) : `zwilling-was-waere-komplett-1204-aus` — l'attente « AN = carte d'hier + le seul bloc
kombi » est remplacée par l'empreinte AN explicite `{ md5: 4f102d6c78b7561fe2dff0e0ad56cbe5, laenge: 26224 }` (Cockpit, T9 « an ») + « le
Cockpit sans la carte Was wäre = celui d'hier à l'octet » ; `zwilling-lernen-komplett-1204-aus` — « Entlastung repliée sous an = la base »
remplacée par l'empreinte AN explicite `{ md5: 398b81f98d7de6a9d749d3d76b82c477, laenge: 1622 }` (+ « ≠ la base »), et la contre-épreuve
« reste du Cockpit à l'octet » retire aussi la carte Entlastung (qui a désormais sa propre empreinte). Toutes les assertions AUS restent
telles quelles (mêmes fixtures de la base). G2 : l'assertion « an : carte R sans brouillon = la base » reste intacte → l'en-tête premium ne
s'applique que quand la carte porte la chaîne G2. (67) « 44px » gardé. (68) surcharges locales à `--fw-text` gardées.

## 3. Bancs
- **Banc neuf** `src/__tests__/m10-visuel-5/visuel-5-browser.test.js` (+ scènes `browser/v5-*.html|jsx`, carte des clés de PROD par-dessus
  les scènes des lots, cadre `.app-bg`, police Inter de la maison) : ① défilement horizontal / débordement, ② ≤ 2 graisses, ③ case et
  libellé même ligne + libellé cliquable, ④ colonnes / rangées alignées, ⑤ aucun emoji, ⑥ cibles ≥ 44 px et contraste AA.
  AVANT (base, capture seule) : défauts consignés dans protokoll-visuel-5-vorher.json (G2 4 graisses + emoji ; T9 3 graisses + emoji ; T10 emoji ;
  T11 5 graisses + emoji). APRÈS : voir tableau ci-dessous.
- `design.schrift-einheitlich` : vert.

| banc | UTC | Europe/Berlin |
|---|---|---|
| visuel-5-browser (porte) | 4/4 vert (cartes entières, 0 défaut sur 56 mesures ; 1er passage rouge : libellé « Grund » 650 → corrigé b115ef8668) | 4/4 vert |
| zwilling-eskalation-1204-browser (① AUS md5 Chromium + ② AN) | 2/2 vert | 2/2 vert |
| zwilling-was-waere-komplett-1204-browser + was-waere-1203-browser | 2/2 vert | 2/2 vert |
| zwilling-lernen-komplett-1204-browser + jumeau-1204-e2e-browser | 4/4 vert | 4/4 vert |
| 19 légers : AUS md5 G2 / R / S / QV-2 / L / T10 / T9 (+aus-klick) / T11 / steuerung-tempo (+aus-klick), leitstand, cartes AN G2 / T10 / T9 / T11, t45-schirm-rendu, t45-client-aus-an, design.schrift-einheitlich | 156/156 vert | 156/156 vert |
| zwilling-lernen-komplett-1204 ⑦ « < 50 ms » (mesure de temps) | rouge sous charge (274 ms, banc.sh partagé) → **vert sous `banc.sh --seul`** 20/20 | rouge sous charge (243 ms) → **vert `--seul`** 20/20 |
| audit-schirm-rendu | 572/573 — ⑨ rouge : `projekte/TrackerRegister` ne peint rien | idem |
| `npx vite build` | 140 assets (MAX_ASSETS 140) | — |
| eslint (fichiers touchés + banc) | vert | — |

**audit-schirm-rendu ⑨ : rouge DÉJÀ sur la base** `m10/a-integration-5-1204` @98020ad431 sans mes changements (rejoué sous verrou dans
/home/user/wt/visuel-5-vorher : même rouge, même écran `projekte/TrackerRegister`) — il vient de la prod train16 (Projekte, M11), pas
d'un lot M10 ni de cette passe. Non corrigé (hors périmètre ; ne pas toucher Projekte). À signaler à M3/M11.

## 4. Questions (1re remise) — tranchées par M10 (DECISIONS-M10-1204.md pt 65–68)
65 et 66 faits (ci-dessus) ; 67 « 44px » gardé ; 68 surcharges locales gardées, question à M3 sur le CSS commun (tb-knopf-prim / tb-feld-label à 650).
Les tailles d'icône (`size={16|18|20}`) restent des attributs SVG de LinienIcon (API du design system).

## 5. Bus
Captures et protocoles : /home/user/bus/travail/M10/captures-visuel-1204/{G2,T9,T10,T11}/ (commit auteur M10-V5 sur coord/bus-1111).

## 6. État
Branche `m10/a-visuel-5-1204` poussée @95bcb12168 (5 commits M10-V5 au-dessus de 98020ad431). À fusionner par A1b dans l'intégration
(conflits attendus : aucun — A1b touche le moteur SQL de G2 ; je n'ai touché que des .jsx de présentation, un dossier de banc neuf et, par la décision 65, les deux bancs zwilling-was-waere-komplett-1204-aus / zwilling-lernen-komplett-1204-aus).
Bancs UTC et Europe/Berlin : verts, sauf audit-schirm-rendu ⑨ (rouge hérité de la base, Projekte/TrackerRegister, §3). Build 140 assets.
Worktrees : /home/user/wt/visuel-5 (branche), /home/user/wt/visuel-5-vorher (recréé pour la capture avant de l'Entlastung repliée : à
retirer par `git worktree remove --force /home/user/wt/visuel-5-vorher`) ; temporaires /home/user/wt/v5-* (journaux, dist, images).

Bancs de la tête @95bcb12168 (après décisions 65–66) : UTC et Europe/Berlin identiques au tableau §3 (porte 4/4, Chromium 2+2+4, légers 156/156, audit ⑨ hérité) ; build 140 assets. Bus : 3608c298c5.
