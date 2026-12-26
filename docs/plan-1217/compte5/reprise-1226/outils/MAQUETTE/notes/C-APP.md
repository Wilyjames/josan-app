# C-APP — l'app telle qu'elle est aujourd'hui (agent APP, phase 1, 24.12.2026)

Code lu : `/tmp/claude-0/s/752535486673/scratchpad/code/src/` — tous les chemins ci-dessous sont relatifs à `src/`.
Clés de production : `docs/docs/plan-1217/compte4/reprise-1224/CLES-PROD-1800.json` (liste de 18:00 ; « an » / « ein » = allumée).
Rien n'a été lancé, rien n'a été écrit hors de `analyse/` et `outils/`. Les mots de l'interface sont recopiés mot pour mot ;
aucune vraie donnée : `[Person A]`, `[Standort 1]`, `[Kennzeichen]`, `[Zahl]`.
La liste honnête « non lu / non vérifié » est à la fin (§10).

**Ce qu'il faut retenir en cinq lignes**
1. La plateforme « Smart + Wily » a **déjà sa place** dans l'app, sans toucher au menu : l'entrée « Cockpit » (pilules **Lage · Wily · Entscheidungen**) et l'entrée « Mein digitaler Zwilling » (pilules **Mein Überblick · Digitaler Zwilling · Zwilling-Steuerung**).
2. Wily, la Lage et « Mein Zwilling » lisent **la même liste** et parlent déjà au Zwilling (clé `josan:zwilling_eins_1223`, allumée).
3. Les cinq pièces demandées par le concept (proposition avant « Plan senden », « Ein Ziel, drei Pläne », la nuit, les suites avant chaque geste, le rapport de l'autopilote) **existent dans le code**, chacune derrière une clé du 24.12. absente de la liste de 18:00 (donc éteintes ou état inconnu).
4. Le design réel a **quatre familles de pièces** (bureau `.sec/.btn-*`, Zwilling `.zn-*`, feuilles de la ville `.psd-*`, téléphone MA `.mx-*`) plus Wily (`.ja-*`, `.jd-*`). Toutes reposent sur les mêmes jetons de rôle : `tokens-app.css`.
5. Au téléphone du Mitarbeiter, Wily vit aujourd'hui dans « Heute » (un champ) et derrière un rond flottant ; « Team » est une messagerie à fils : y ajouter Wily = **un fil de plus**, pas un écran de plus.

---

## 1. Le cadre intouchable

### 1.1 Bureau (≥ 1021 px ; la maquette : 1440 px)

Composition : `.shell{display:grid;grid-template-columns:var(--side-w) 1fr;min-height:100dvh}` (`styles.js:205`), rendu `legacy/App.jsx:5219`.

```
┌──────────── 280 ───────────┬──────────────────────────── 1160 ────────────────────────────┐
│ aside.side  (bleu nuit)    │ header.mainbar  56 px, blanc, trait bas                      │
│  logo + « JOSAN COCKPIT »  │  [fil « Cockpit › »] Titre        icônes · ★ · Link kopieren │
│  [ Suchen …      Ctrl K ]  ├──────────────────────────────────────────────────────────────┤
│  entrées 44 px             │ .zentrale  56 px, bleu nuit : Titre or · pilules             │
│  …                         ├──────────────────────────────────────────────────────────────┤
│  pied : thème · − 100 % +  │ .content  padding 22px 26px 80px, max 1440                   │
│  Schriftart · Abmelden     │                                        (rond Wily 56, bas dr.)│
└────────────────────────────┴──────────────────────────────────────────────────────────────┘
```

**Menu de gauche** — `aside.side.no-print` (`legacy/App.jsx:5255`)
- Largeur `--side-w` : 280 px (236 étroit, 320 max ; suit la taille de police) — `styles/tokens.js` (`SEITE_SKALA`). `position:sticky;top:0;height:100dvh;z-index:30` (`styles.js:230`).
- Fond : bleu nuit `#1B2537` (jetons locaux `--rf-nacht*`, `styles/refonte/side.js:22-23` ; dégradé d'origine `--navy`, `styles.js:1212`) ; lueur or au pied (`side.js:26`). `padding:18px 16px 16px;gap:18px`.
- Logo : `LinienLogo farbe="weissgold" breite={136} mitSchrift` (`App.jsx:5263`) — dessin au trait or, « JOSAN » blanc 800 / 17 px / interlettre 4 px, « COCKPIT » `#D9B36A` 800 / 11 px / interlettre 5 px (`side.js:35-36`).
- Recherche : bouton `.side-suche`, « Suchen … » + touche « Ctrl K » (« ⌘K » sur Mac) (`App.jsx:5264`) — 40 px, rayon 10, bord `#2F3C57`, fond `#15202F`, 13,5 px / 500 (`side.js:42-47`).
- `nav.side-nav` (`App.jsx:5265`) : « Tutorial » (`:5267-5272`), « FAVORITEN » (`:5282-5292` ; titre or 11 px / 600 / majuscules, `side.js:53`), puis les entrées (`NAVS.map`, `:5293-5363`, attributs `data-view`, `data-zentrale`).
- Une entrée : 44 px de haut, rayon 10, 14 à 15 px / 500, icône au trait 18 px, texte `#C9D1DC` (`side.js:72-73, 162-173`). Active : fond `#243049` + liseré `inset 3px 0 0 var(--nacht-gold)` + texte blanc 600 (`side.js:76-78`). Pastille : 20 × 20, rayon 10, 11 px / 600, fond `#2F3C57` ; or sur l'entrée active (`side.js:80-82`).
- Sous les entrées : « Nach Nutzung ordnen » (`App.jsx:5369-5380`), « Mitarbeiter-Ansicht » pour l'Administrator (`:5381`), installer l'app (`:5383`).
- Pied `.side-foot` (`App.jsx:5384-5494` ; grille 2 colonnes, trait haut or 45 %, `side.js:93-115`) : Hell / Dunkel · Schrift kleiner · « 100 % » · Schrift größer · Passwort ändern (cadenas) · « Schriftart » (liste : « Standard », …) · « Profil wechseln » · « Abmelden ».

**Les entrées du menu** — le menu est fabriqué par `NAVG` (`App.jsx:3426-3500`) → filtré par les droits du profil (`allow`) → regroupé par **Zentralen** (`modules/gemeinsam/zentralen.js` : une entrée par Zentrale, ses vues deviennent des pilules) → rangé par `lib/navOrdnungPremium1214.js` (clé `nav:ordnung_premium_1214` = an). Ordre des sections :
COCKPIT · KOORDINATION · DIGITALER ZWILLING · TAGESBERICHT · DISPOSITION · KRAFTSTOFF · KOMMUNIKATION · LOHN & GEHALT · PROJEKTE · SICHERUNGSPLANUNG · LEISTUNGSNACHWEISE · CONTROLLING · QUALITÄTSMANAGEMENT · PERSONAL · MATERIAL · FUHRPARK · UNTERKUNFT · FAHRGEMEINSCHAFTEN · PROTOKOLL & ARCHIV · WEITERE · VERWALTUNG & SYSTEM · MEIN KONTO.
Libellés visibles aujourd'hui (Geschäftsführung, capture `bilder-ZWILLING-SMART-3/1440-hell-offen.png`) : **Cockpit** · Koordination · **Mein digitaler Zwilling** · Mein Tagesbericht · Disposition · Kraftstoff · Kommunikation · Lohn & Gehalt · Projekte · Projektierung · Leistungsnachweise · Controlling · Qualitätsmanagement · Material · Fuhrpark · Unterkunft · … · Mein Konto.
Le menu de chaque profil : tableau au §7.

**Barre du haut** — `header.mainbar` (`App.jsx:5500`)
- Fond `--flaeche`, trait bas `1px var(--linie)`, sans ombre (`styles/refonte/kopf.js:23`) ; hauteur minimale **56 px**, marges 24 px (`kopf.js:56-73`) ; collante en haut (`styles.js:289, 1270, 3398`).
- À gauche : ☰ `.burger` 44 × 44 (seulement ≤ 1020 px ; `data-anker="menue-oeffnen"`, `App.jsx:5510`) ; à ≥ 1300 px le fil d'Ariane sur la même ligne (« Cockpit › ») puis le **titre de l'écran** `.mainbar-t` 18 px / 700 (`App.jsx:5525` ; `kopf.js:31, 59, 88-143`). Le choix de semaine (`WeekPicker`) seulement sur plan, bilanz, wa, unbest, fuel, material, ln, durchfuehrung, msgs (`App.jsx:5546`).
- À droite `.mainbar-tools` (`App.jsx:5547-5590`) : Tutorial (avec « 0 / 1 ») · Team de la Disposition · cloche (pastille rouge) · Suche · Hell / Dunkel · Passwort ändern · Abmelden — boutons 40 × 40, rayon 10 (`kopf.js:48, 65`) — puis ★ (favori) et « Link kopieren ».
- Sous la barre : `VertretungStreifen` + `NavFaden` (`App.jsx:5595`).

**Ressort-Leiste** (la ligne bleu nuit des pilules) — `ZentraleBand` + `ZwillingModulBand` (`App.jsx:5683` ; `modules/gemeinsam/zentralen.js`, `lib/zwillingModul1224.js`)
- `.shell .content .zentrale` : fond `#1B2537`, hauteur minimale **56 px**, titre or 13 px / 650, pilules 34 px / rayon 999 / 12,5 px / 600 / crème `#EDE6D3`, survol `#243049`, **active : or `#C9A44C`, texte bleu nuit** (`styles/refonte/szene.js:142-158`).
- Cockpit : « Lage » · « Wily » · « Entscheidungen » (`zentralen.js`, Zentrale `assistenz`, renommée « Cockpit » par `navOrdnungPremium1214.js`).
- Mein digitaler Zwilling : « Mein Überblick » · « Digitaler Zwilling » · « Zwilling-Steuerung » (`lib/zwillingModul1224.js:20-30`). Quand la ville est ouverte, cette ligne reste en haut, la ville commence dessous (`modules/planspielFassung/host/band.js`).

**Contenu** — `.content{padding:22px 26px 80px;max-width:1440px}` (`styles.js:291`) ; marges `--sz-x:26px; --sz-o:22px`, plus larges à 1500 / 1900 / 2400 px (`szene.js:54-59`). Fond de l'app : ivoire chaud avec deux halos (`styles.js:2172-2175`).

**Wily flottant** — `JosanKnopf` + `JosanTiroir` sur tous les écrans d'un profil qui a la vue `assistent` (`App.jsx:6150-6176`) : rond 56 × 56 à 16 px du bas et de la droite (`styles.js:17961`), tiroir de droite `min(600px,100%)` (`styles.js:18037`). Il fait partie de ce que la personne connaît : la maquette le garde à sa place.

### 1.2 Profils de bureau au téléphone (≤ 620 px ; la maquette : 390 px)
- Le menu devient un tiroir (☰), cibles de 44 px (`side.js:125-133`).
- Barre du haut : ☰ · titre de l'écran · trois boutons carrés (Team · cloche · loupe) — capture `bilder-ZWILLING-SMART-3/390-hell-sofort.png` ; règles téléphone `kopf.js:147-155`.
- Ressort-Leiste : devient une ligne d'onglets soulignés (`szene.js:167-240`).
- Barre du bas `nav.mobbar` « Schnellzugriff » : 4 entrées + « Mehr » (`App.jsx:6201-6202` ; `lib/menue.js` `mobbarAnsichten` ; `styles.js:9685, 9830`).

### 1.3 Téléphone du Mitarbeiter (app `.maapp`, `App.jsx:19780`)
```
┌───────────────── 390 ─────────────────┐
│ .mx-top : date · KW          🔔  (AV) │  entête, fond de page
│           Guten Morgen, [Vorname]     │
├───────────────────────────────────────┤
│ .macontent  (l'onglet)                │
│                              (W) rond │  rond Wily au-dessus de la barre
├───────────────────────────────────────┤
│ Heute  Plan  Stunden  Team  Tank  Mat.│  .mx-tabbar, 60 px + encoche
└───────────────────────────────────────┘
```
- Entête `MaKopf` : `header.mx-top` — petite ligne « date · KW », salut en gras (« Guten Morgen / Guten Tag / Guten Abend / Schöne Nacht, [Vorname] » ; après la Schicht « Gute Arbeit, … »), cloche ronde 40 px, avatar rond 40 px fond `#1B324E` avec anneau or (`modules/ma-design/MaKopf.jsx:13-24` ; `styles/ma-app.js:26-32, 1241`).
- Barre du bas `MaNav` : **six onglets, dans cet ordre : Heute · Plan · Stunden · Team · Tank · Material** (`modules/maTabbar/maNavLogik.js:12-15` ; l'onglet Team garde l'id `chat`). `position:fixed`, grille de 6, fond `--flaeche` à 92 % + flou 14 px, icône 23 px, libellé `--mx-fs-xxs` / 500 ; onglet actif : texte encre, icône or foncé, **trait or 22 × 3 px en haut** ; pastille rouge (Plan, Team) ou or (Tank, Material) (`styles/ma-app.js:36-42` ; hauteur `--mx-tabbar-h:60px`, `modules/maTabbar/maquette-tabbar.css`).
- Le profil s'ouvre par l'avatar (pas d'onglet). À ≥ 1024 px la barre devient un menu de gauche de 232 px `.mx-side` (`modules/maTabbar/MaNav.jsx` ; `ma-app.js:46`).
- **Aucun septième onglet** : la barre est une grille fixe de six ; le Chef l'interdit de toute façon (« pas d'écran supplémentaire »).

---

## 2. Le design réel (valeurs complètes : `tokens-app.css`)

### 2.1 D'où vient l'aspect
- Le CSS est du texte dans du JS : `styles.js` (21 441 lignes) puis `TABLET_CSS`, `QUALITAET_CSS` (dont `styles/hautDeGamme.js`), et **en dernier** `REFONTE_CSS` (`styles/refonte/index.js`, « canvas v32 », 11.2026 : `side.js`, `kopf.js`, `szene.js`, `basis.js`, `assistenz.js`, …). Les modules récents posent leur propre feuille (`.zn`, `.zst`, `.bpvs`, `.zes`, `.zep`, `.zp`).
- `src/index.css` et `src/App.css` sont les restes du modèle Vite : **pas importés**, ce n'est pas le design.
- Sombre : `data-theme="dark"` sur `<html>`. La coque (menu, Ressort-Leiste) et la ville restent sombres dans les deux thèmes.
- Police : **Inter**, servie par l'app (`index.html`, `--jf`). Onze tailles `--fs-3xs … --fs-5xl` (9 à 30 px à 100 %) ; la personne règle la taille (« − 100 % + ») : tout doit rester en `--fs-*` / rem.
- Icônes : dessins au trait (`modules/gemeinsam/LinienIcon.jsx`), 18 px dans le menu et les lignes ; pas d'émojis dans les écrans récents.

### 2.2 Les couleurs en une phrase
Ivoire (`--grund #F6F4EE`), blanc (`--flaeche`), encre (`--tinte #1C2027`), traits chauds (`--linie #E6E1D6`), **bleu nuit** (`#1B2537`) pour la coque, **or** (`--akzent #C9A44C`) pour LE bouton plein ; or lisible en texte `--akzent-tx #6F5926`. États : vert `#2A6B45`, ambre `#7A5A12`, rouge `#8E2A2A`, bleu `#2E5C8A`, chacun avec son aplat pâle (`styles.js:9399-9446`). Sombre : `--grund #141922`, `--flaeche #1B222D`, `--tinte #E4EAF2`, or clair `#D4BC85` (`styles.js:9474-9493`).

### 2.3 Les pièces du bureau (famille « maison », `styles/hautDeGamme.js:30-176` + `styles/refonte/basis.js`)
| Pièce | Classe | Valeurs |
|---|---|---|
| Carte / section | `.shell .sec`, `.card` | rayon 20 (`--hg-r-karte`) ; carte simple 16 ; bord `1px` encre à 8 % ; ombre `--hg-sh-2` ; tête `.sec-h` ≥ 52 px ; titre `.sec-t` 14 px / 700 |
| Bouton plein | `.btn-prim` | fond or `--akzent`, texte `--akzent-tinte`, rayon 12, 650 |
| Bouton sombre | `.btn-dark` | fond `--tinte`, texte `--flaeche` (sombre : surface teintée d'or) |
| Bouton discret | `.btn-ghost` | fond `--flaeche`, bord encre à 15 % |
| Petit bouton | `.btn-mini` | pilule |
| Lien-bouton | `.linkbtn` | sans fond ni cadre, `--fs-sm` / 800 (`styles.js:139, 1247`) ; c'est l'action de la ligne « Plan senden » |
| Champ | `.inp` | rayon 10 à 12, 13,5 px, hauteur ≥ 38 ; focus : anneau or `--hg-ring` ; libellé `.lbl` 13,5 px / 600 |
| Puce / pastille | `.wchip`, `.chip-pick(.on)` | pilule, 12 px / 600 à 650, casse normale |
| Segments | `.seg`, `.seg2` | rail encre à 5 %, rayon 14, marge 4 ; actif = `--flaeche` + ombre (sombre : anneau or) |
| Tableau | `.tbl` | entête sur `--grund`, 11 px / 600 |
| Chiffre | `.kpi` | sur-titre 11,5 px / 600 au-dessus de la valeur |
| Liste longue | — | dans un cadre, `max-height:62vh` (`basis.js`) ; au téléphone, listes en boîtes (`styles/listenBox1224.js`) |
| Dépliant | `DispoFalte` | une ligne fermée avec titre et nombre ; s'ouvre sur place (Wochenplan) |
| Toast | `.shell .toast` | rayon 14, 600 (`hautDeGamme.js:150`) |
| Fenêtre | `.modal-bg` + `.modal` | voile noir 50 % + flou 6 px (`styles/refonte/menues.js:45`) ; fenêtre rayon 24, largeur ≤ 520, ombre `--sh-3` ; tête `.modal-h` **bleu nuit, texte blanc** (`styles.js:1293-1295, 7150`) |
| Tête de module | `.mod-kopf` | tuile-sigle 56 px, sur-titre or 11 px / 600, titre 26 px / 700, actions 36 px rayon 10, la première en or (`szene.js:63-103`) |

### 2.4 Les pièces du Zwilling dans l'app (famille `Zn*`, `modules/zwillingNeu/kern/Karten.jsx` + `kern/stil.css`)
Utilisées par la Lage, « Mein Überblick », la Zwilling-Steuerung et l'onglet « Heute » de Wily. Jetons `--zn-*` : ivoire `#faf7f0`, encre `#162133`, **bouton plein bleu nuit `#1b2940` à texte crème** (en sombre : or `#e2c481`), « encore plus premium » (ordre du Chef, 23.12., `stil.css`, dernier bloc).
| Pièce | Composant / classe | Règle |
|---|---|---|
| Cadre | `Zn` `.zn` | fond `--zn-grund`, rayon 1rem, tout vit dessous |
| Titre | `ZnTitel` | `--fs-2xl` / 680 |
| **Une chose = une ligne** | `ZnEintrag` `.zn-zeile` | 52 px ; titre 620 sur une ligne ; dessous le jour (jamais coupé) · le lieu ; **trait rouge à gauche = urgent** ; un bouton court à droite ; toucher la ligne ouvre la feuille |
| Feuille | `ZnBlatt` `.zn-blatt` | `<dialog>` de 34rem, du bas au téléphone (rayon 1,5rem en haut), centrée au bureau ; dedans la grande carte + « Schließen » |
| Grande carte | `ZnGrosseKarte` `.zn-karte` | titre, lieu, « **Sonst:** … », « **Bis:** … », pourquoi moi, « Mehr dazu » / « Weniger zeigen », un bouton plein |
| Liste | `ZnListe` | cinq lignes d'abord, puis « Alle zeigen (n) » |
| Sujet | `ZnGruppe` | nombre en grand · thème · bouton |
| État | `ZnStand` | pastille avec forme : rond (bleu), carré (rouge), losange (jaune), anneau (pas lu) |
| Bouton | `ZnKnopf` `.zn-knopf` | 44 px, rayon .75rem ; `data-art="haupt"` = plein |
| Qui décide | `ZnEntscheidet` | « Das entscheidet: … » à la place du bouton |
| Ligne fermée | `details.zn-mehr.zn-zu` | icône · titre · nombre à droite (`modules/zwillingNeu/mein/MeinZwillingNeu.jsx:33-34`) |
| Manque | `ZnUngelesen` | « Wird geladen … » / « Nicht gelesen: … » — jamais un faux 0 |

### 2.5 Les pièces des feuilles de la ville (famille `psd-*`, `modules/planspiel1215/host/plan1222/design/Bauteile.jsx`, `jetons.js`)
`Blatt` (feuille : titre, « × », sous-titre, contenu, pied), `Teil` (section titrée), `Knopf` (`data-art`), `Gesten`, `Zeile`, `Werte`, `Zahl`, `Reiter`, `Etikett`, `Zustand`, `Leer`, `Fehler`, `Laden`.
**Six états, une couleur ET une forme** (`jetons.js`) : ok rond plein « läuft » · spaet triangle « in Verzug » · blockiert barre « blockiert » · ungelesen anneau pointillé « nicht gelesen » · neutral anneau « ohne Zustand » · probe losange « Probe ». L'or n'est pas un état : il dit une heure de travail.
C'est avec ces pièces qu'est faite **la feuille « Ja »** (`modules/planspielFassung/geste/GesteEmpfang.jsx`, `plan1222/hand/HandUebernehmen.jsx`).

### 2.6 La carte « ligne du Zwilling » (la plus récente, 24.12. ; même habit à trois endroits)
`.bpvs` (`modules/einsatzsteuerung/besterPlan/BesterPlanVorSenden.jsx`), `.zep` (`modules/zwillingNacht/ErsatzplaeneZeile.jsx`), `.zes` (`modules/zwillingNacht/Sofort.jsx`), et la ligne de `modules/zwillingFolgen/FolgenVorGeste.jsx` :
- carte `--flaeche`, bord `1px var(--linie-weich)`, rayon **14 px**, marge intérieure 10 px 16 px ;
- **fermée = une ligne** : le chiffre fort (`--fs-xl` / 750, chiffres tabulaires) · la phrase (`--fs-md`, `--tx-body`) · UN bouton plein `btn-prim` « Übernehmen » · « Ansehen » discret (`btn-ghost`) ;
- **ouverte** : d'abord ce qui change (une ligne par personne et par jour, à cocher, 44 px), puis « Noch zu klären », puis les boutons ;
- téléphone (≤ 620 px) : boutons en ligne, égaux, 44 px ; `Sofort` devient une feuille du bas (rayon 16 px en haut).

### 2.7 Wily (classes `.ja-*`, `.jd-*`)
- Grand écran `.ja.ja-gross` : scène `.ja-buehne` (dégradé or 9 % → blanc, trait or de 3 px en haut, marque « W » 48 px rayon 14 bleu nuit / or, titre `--fs-3xl` / 750, métier dessous), onglets en rail de pilules (40 px), fil, barre du bas (`modules/assistent/premium/teil-schale.js` ; jetons `--rfa-*`, `styles/refonte/assistenz.js:26-49, 231-258`).
- Question : bulle **bleu nuit, texte blanc**, à droite, rayon `18px 18px 4px 18px`, 14,5 px (`assistenz.js:240`). Réponse : carte blanche pleine largeur, rayon `4px 18px 18px 18px`, bord 1px (`assistenz.js:242`) ; au téléphone : liseré or à gauche (capture MA).
- Champ : 44 px, rayon 12, fond `--rfa-papier` ; micro rond ; bouton « Fragen » or (`assistenz.js:253-258`).
- Règle du 24.12. (`modules/assistent/premium/teil-ruhe1224.js`) : **« la réponse d'abord »** — un fait = un mot gris et sa valeur nette, une ligne par fait séparée d'un trait, **un seul bouton plein** (celui de la question posée), un seul cadre.
- Rond flottant et tiroir : §1.1.

### 2.8 Téléphone du Mitarbeiter (famille `mx-*`, `styles/ma-app.js`, jetons `styles/ma-app-tokens.js`)
| Pièce | Classe | Valeurs |
|---|---|---|
| Fond / encre | — | `#FAF8F4` / `#1A2738` ; or `#B0893C` ; nuit `#0C1826` |
| Carte nuit | `.mx-hero` | rayon 24, fond `--mx-nacht`, texte blanc, sur-titre or en majuscules (`ma-app.js:64`) |
| Bouton | `.mx-btn` | 46 px, rayon 14 ; `.gold` plein or · `.pri` plein nuit · `.glass` sur la carte nuit · `.here` état vert (`ma-app.js:75-80`) |
| Carte | `.mx-card` | `--flaeche`, rayon 18, ombre `--sh-2` |
| Titre de section | `.mx-sec-h h3` | `--mx-fs-xl`, fort ; lien or à droite |
| Ligne | `.mx-row`, `.mx-trow` | avatar 44 à 50 px, deux lignes de texte, pastille |
| Pilules | `.mx-tseg` | 40 px, rayon 999 ; active : `--akzent-weich` |
| Feuille du bas | `.mx-sheet` | rayon 26 en haut, poignée 38 × 5, ≤ 86 % de l'écran (`ma-app.js:177-179`) |
| Champ | `.mx-inp2` | 46 px, rayon 12 |
| Cible du doigt | `--mx-ziel` | 44 px |

### 2.9 Les règles de calme (direction écrite : `docs/…/prets/ZWILLING-RUHE-1224.md`, ordre du Chef du 24.12.)
Trois distances : **Blick** (une phrase, trois chiffres, un cas, un bouton plein) → **Fokus** (un lieu, un cas, une question) → **Tiefe** (raisons, sources, liste entière, réglages). Cinq tailles de texte au plus par écran, une seule ombre par niveau, traits fins, **jamais une boîte dans une boîte, un bouton plein par panneau**, couleur seulement pour un état ou un mode, mouvement 180 ms et rien si « mouvement réduit », contraste ≥ 4,5, clavier complet. Rien en haut de l'écran qui pousse le contenu (ordre 556).

---

## 3. Wily aujourd'hui

**Nom.** « Josan-Assistent » est devenu « Wily » le 24.12. (ordre du Chef, `docs/…/prets/WILY-1224.md`) : partout où une personne lit ou entend le nom. Les clés (`josan:…`), fichiers et fonctions gardent « josan ». « Josan » reste le nom de l'entreprise et de l'app. Certaines captures montrent encore l'ancien nom.

### 3.1 Les fichiers
| Rôle | Fichier |
|---|---|
| Le composant (deux tailles) | `modules/assistent/components/AssistentFrage.jsx` — signature **l.352** : `{ kontext, welt, sprache="de", tueren, ki, beispiele, startText, gross=false, meldungen, fileWelt, aufschuebe, zustaendigkeit, speicher, jetzt, maWochen, lehren }` (le guide du Chef disait l.314 : la ligne a bougé ; quatre props de plus : `beispiele`, `zustaendigkeit`, `maWochen`, `lehren`) |
| Carte de l'ordre (« Ja ») | `modules/assistent/components/AuftragKarte.jsx` — props `{ befehl, lauf, zurueck, stand, busy, onJa, onNein, onZurueck, gegen, onGegen }`, `stand` = `offen` / `nein` / `lauf` / `zurueck` |
| Onglet « Heute » | `components/HeuteReiter.jsx`, `components/HeuteListe.jsx` (pièces `Zn*`) |
| Onglet « Aufträge » | `components/AuftraegeListe.jsx` |
| « War das hilfreich? » | `components/RueckmeldungLeiste.jsx` |
| L'écoute (dictée) | `components/JosanHoert.jsx` |
| Réponse premium / large | `modules/assistent/antwortPremium/AntwortPremium.jsx`, `AntwortBreit.jsx`, `components/AntwortDimensionen.jsx` |
| Styles | `styles/refonte/assistenz.js`, `modules/assistent/premium/Stil.jsx` + `teil-schale.js`, `teil-heute.js`, `teil-gespraech.js`, `teil-verlauf.js`, `teil-ruhe1224.js` (clé `josan:assistent_premium_1213` = an) |
| Rond + tiroir + bande | `modules/smart/components/JosanKnopf.jsx`, `JosanTiroir.jsx`, `JosanBand.jsx` |
| Comprendre la phrase | `lib/assistent/faktenraum.js` — `frageStellen(text, kontext, welt)` **l.1264** (guide : l.1182) |
| « Heute » | `lib/assistent/heute.js` — `heuteLage(…)` l.44 (inchangé) |
| Exécuter / reprendre | `lib/assistent/auftragLauf.js` — `auftragAusfuehren` l.157, `rueckgaengigAusfuehren` l.327 |
| Écrire le plan / le reprendre | `lib/assistent/planTuer.js` — `planSchreibenTuer` l.236 ; `lib/assistent/planZurueck.js` — `planZuruecknehmenTuer` l.72 |
| Salut, métier, prénom | `lib/assistent/lesart.js` — `BERUF` l.188, `GRUSS` l.209, `grussFuer` l.210 |
| KI (reformulation) | `modules/assistent/ki.js` — `kiUmschreiben` l.50 ; interrupteur `modules/smart/components/KiSchalter.jsx` |
| Voix | `modules/assistent/stimme.js`, `stimmeWily.js`, `stimmeGeraet.js` |
| Wily ↔ Zwilling (« ein Kopf ») | `modules/planspielFassung/josan/` : `kopf.js` (`zwillingFragt`, `zwillingAntwort`), `frage.js`, `thema.js`, `antwort.js`, `stadt.js`, `oeffnen.js` (`stadtOeffnen`), `zahlen.js` |
| Wily DANS la ville | `modules/planspielFassung/josanStadt/` (répondre dans la page), `stadtSprechen/` (T1, clé du 24.12.) |
| Wily au téléphone du MA | `modules/assistent/unterwegsMa.js`, `maHeute.js`, `voll1224/` |
| Essais nommés par le guide | `lib/assistent/__tests__/smart-plan-tuer.test.js`, `w455-c-heute-und-auftrag.test.js`, `modules/assistent/__tests__/ki-umschreiben.test.js` — les trois existent |

### 3.2 Où il est monté (les quatre points du guide, vérifiés)
| Ligne de `legacy/App.jsx` | Quoi |
|---|---|
| **5969** | Grand écran : `view==="assistent"` → `AssistentFrage gross`, `data-anker="assistent.tor"`. Props : `ki`, `sprache`, `startText`, `meldungen`, `fileWelt`, `aufschuebe`, `kontext={{drole, person, kontoId, schreibRechte}}`, `welt`, `tueren` (portes : `empfaengerFuer`, `sende`, `logEreignis`, `gehZu`, `planSchreiben`, `planZuruecknehmen`, `veilleSetzen`, `ketteStarten`, `unterkunftEntscheiden`). Même ligne. |
| 6006 / 6007 | Sous le grand écran : `KatalogSchirm` (« Was kann ich dich fragen? ») ; `WoerterbuchSchirm` (Administrator) |
| **6164** (bloc 6150-6176) | Sur **tous** les écrans : `JosanKnopf` + `JosanTiroir`, avec `AssistentFrage` compact dedans |
| 6138 | La bande « Wily denkt mit » (`DispoFalte k="josan-kopf"` + `JosanBand kompakt`) |
| **11214** | Wochenplan : dépliant « Frage an Wily » (`AssistentFrageSpaet beispiele={["tageslage","wer_kann","ln_vorbereiten"]}`) |
| **19984** | App du Mitarbeiter, onglet « Heute » : `AssistentFrage beispiele={["was_fehlt"]} maWochen={…}` |
| 20076 | App du Mitarbeiter : `JosanKnopf rolltWeg` (le rond ; il ramène à « Heute ») |
Dans la ville : le champ « Suchen oder Wily fragen » (touche « / ») de la page.

### 3.3 Ce que la personne voit (grand écran)
1. **Scène** `header.ja-buehne` : marque « W », titre = salut + prénom (« Guten Morgen, [Vorname] » ; « Schöne Nacht » avant 5 h, « Guten Tag » dès 11 h, « Guten Abend » dès 18 h), dessous le métier : « Dein Assistent für die Geschäftsführung », « … für die Disposition », « … für die Teamführung », « … für die Lohnbuchhaltung », « … für das Personal », pour le MA « Dein Assistent für deine Schicht ». À droite l'interrupteur « Assistent KI ».
2. **Onglets** `nav.ja-reiter` : **Heute · Unterhaltung · Aufträge · Favoriten · Verlauf** (`AssistentFrage.jsx:784-791`).
3. **Fil** `.ja-faden` : au départ « Womit kann ich dir helfen? Tippe eine Frage, sprich sie ein oder wähle ein Beispiel. » ; puces d'exemple ; la question (bulle, étoile « Als Favorit merken ») ; la réponse.
4. **Barre du bas** `.ja-eingabe` : champ (« Frag mich etwas … » ou une phrase d'exemple ; pendant la dictée « Ich höre zu … »), micro (« Frage einsprechen » / « Aufnahme beenden »), bouton **« Fragen »**. Pied : « Erkennung in der App; unverstandene Sätze formuliert eine KI um. Die Antwort entsteht aus den Daten der App. »

**Une réponse** (`article.ja-antwort`) : tête « W · Wily · hh:mm » + haut-parleur (« Antwort vorlesen » / « Vorlesen stoppen ») ; ligne « Verstanden » avec des puces modifiables (mots : Gemeint, Thema, Zeit, Baustelle, Kunde, Person, Funktion, Einschränkung, Fahrzeug, Material, Unterkunft, Auftrag, Kostenart ; « Übernehmen » ; « Falsch verstanden? Hier ändern. ») ; la phrase de tête ; des blocs (titre, chiffre, cartes, noms, « Alle zeigen (+n) » / « Weniger zeigen », « Quelle: … ») ; « Woher kommt diese Antwort? » + « Zur Quelle » ; « Zu beachten » ; « Warum? » ; « Verfeinern » ; relais « Zuständig: … » + « Ja, fragen » ; gestes (boutons). Dessous : « War das hilfreich? » « Ja » / « Nein », « Danke, notiert. », « Noch nichts beurteilt. », « Diese Zahl zählt dieses Gerät. »
Refus types : « Das darf ich für dich nicht. Soll ich fragen? », « Diese Frage kenne ich nicht. », « Für dein Profil sind noch keine Fragen freigeschaltet. Dieser Bereich wächst mit jedem Update. »

**Un ordre** (`section.card.jab`, `data-anker="assistent.befehl"`) — rien ne part avant le « Ja » :
- avant : « Entwurf — wartet auf dein Ja » (ou « Entwurf — wird geprüft », « Entwurf — so nicht möglich », « Dein Auftrag ») ; « Das passiert nach deinem Ja: » + les pas ; boutons **« Ja, ausführen »** · « Nein » ;
- la vérification du Zwilling s'écrit sur une ligne : « … : n Konflikte — … · zu bestätigen: … · nicht gelesen: … » ;
- après : « Ausgeführt. Was geschehen ist: » (ou « Nicht ausgeführt. », « Nicht vollständig ausgeführt. Was geschehen ist: », « Nicht bestätigt. Was geschehen ist: », « Noch nicht auf dem Server. Was geschehen ist: ») ; chaque pas : « durchgeführt » / « nicht durchgeführt » / « nicht versucht » / « nicht bestätigt » / « wartet auf Netz » ;
- retour : « Rückgängig machen hieße: » + **« Ja, rückgängig machen »** → « Zurückgenommen. » ; « Eine Nachricht ist schon unterwegs; sie wird nicht gelöscht. » ; « Zweite Nachricht, wenn du Ja sagst: » + « Ja, zweite Nachricht senden » ;
- « Nein » : « Nicht ausgeführt: du hast Nein gesagt. » ; refus : « Wily kann diesen Auftrag so noch nicht ausführen. »

**Onglet « Heute »** (`data-anker="assistent.heute"`) : « Das Wichtigste für heute » (la liste commune : « Bei dir: … », « Soweit gelesen, liegt nichts bei dir. » / « Bei dir liegt gerade nichts. », « Nach Thema », « Alle Themen (n) ») ; « Der Bericht des Abends » (« Wartet auf morgen ») ; « Daueraufträge » (« Wily bereitet zur Zeit vor und wartet jedes Mal auf dein Ja. », « Jetzt vorbereiten », « aktiv / pausiert / beendet », « Pausieren / Fortsetzen », « Beenden », « Was soll Wily regelmäßig vorbereiten? », « Täglich », « Anlegen », « Noch kein Dauerauftrag auf diesem Gerät. »).
**Onglet « Aufträge »** : niveaux « Nur gezeigt » / « Vorbereitet » / « Wartet auf dein Ja » ; états « Offen », « Erledigt », « Verworfen », « Nicht ausgeführt », « Läuft », « Nicht bestätigt », « Wartet auf Netz » ; « Ja, ausführen » ou « Ansehen und entscheiden », « Verwerfen » ; « Etwas wartet seit gestern auf dein Ja. » ; « Noch nichts aufgetragen. »
**Favoriten / Verlauf** : « Noch kein Favorit. Der Stern an einer Frage merkt sie hier. » ; « Noch keine Frage auf diesem Gerät. », « Verlauf auf diesem Gerät löschen ».
**Dictée** (`JosanHoert`) : « Ich höre zu … » + les mots reconnus ; au premier usage « Sprache wird geladen … n % », « Nur beim ersten Mal (n MB). Sprich, sobald hier „Ich höre zu“ steht. » ; accord demandé : « Erlauben » / « Nicht jetzt ».
**Voix** : une voix d'homme ; sans voix d'homme sur l'appareil : « Auf diesem Gerät gibt es keine Männerstimme. Wily liest mit der Stimme des Geräts. »

### 3.4 Le tiroir (sur chaque écran)
`aside.jd-tiroir` (`JosanTiroir.jsx`) : tête = marque + métier (« Dein Assistent für … ») + « Schließen » ; section **« Auf diesem Schirm »** (le contexte de l'écran ; « Dieser Schirm gibt keinen Kontext mit. ») ; la voix du Zwilling (`ZwillingStimme`) ; section **« Was Wily hier sieht »** : des phrases, chacune avec sa dimension, son lieu, son délai et **trois gestes : « Warum? › » · le bouton plein (« Schicht prüfen », « Schicht besetzen », « Nachweis öffnen », …) · « Später »** ; « Weitere Hinweise auf diesem Schirm » (n) ; « Auf anderen Schirmen wartet noch etwas » (n) ; le champ « Frage an Wily » ; « Ganzes Gespräch öffnen ». Sans rien : « Auf diesem Schirm hat Wily nichts zu sagen. »
Le rond (`JosanKnopf`) : « Wily öffnen », pastille (jusqu'à « 99+ », ou « … » pendant la lecture), bord rouge s'il y a de l'urgent.

### 3.5 Wily et le Zwilling : déjà « un seul cerveau » (clé `josan:zwilling_eins_1223` = an)
`modules/planspielFassung/josan/kopf.js` envoie au Zwilling six sortes de questions (`frage.js`) : « Was brennt heute? » · « Was liegt bei mir? » · « Was haben wir entschieden? » · « Wer kann … einspringen? » · « Was passiert, wenn … ausfällt? » · les questions à un chiffre (`zahlen.js`) ; plus les questions par sorte (`thema.js` : « Welche Rechnung ist überfällig? », « Welchem Team fehlt ein Fahrzeug? », « Welches Projekt ist fast ausgeschöpft? », « Bei welchem Auto läuft der TÜV ab? », « Welche Rechte fehlen? ») et « Was ist der beste Plan für diese Woche? ».
Pendant la lecture : « Ich schaue in den Zwilling … » ; après 5 s sans rien de vrai : « Die Antwort ist noch nicht gelesen. Kommt sie gleich noch, steht sie hier. » + « Noch einmal ». Geste vers la ville : « Im Digitalen Zwilling öffnen: Wochenplan » (`stadtOeffnen`, `josan/oeffnen.js`). Source dite : « Quelle: deine Lage. »
Seuls les profils qui peuvent ouvrir la ville reçoivent les réponses « de la ville » ; les autres profils de bureau reçoivent leur liste (`zwillingFragt`, `kopf.js`).

### 3.6 Au téléphone
- Profil de bureau : le même tiroir en pleine largeur ; le grand écran en une colonne ; réponse en lignes, boutons pleine largeur (`teil-ruhe1224.js`, partie TELEFON).
- Mitarbeiter et Sakra : champ dans « Heute » ; phrases du chantier (`unterwegsMa.js` : « Bin fertig, Feierabend », « Ich komm heute nicht », « Das Auto ist kaputt » → une réponse courte et le bouton vers l'écran qui fait le travail : « Team öffnen », « Profil öffnen », « Schicht öffnen ») ; exemple « Was fehlt für meine Schicht? ». Mesure du 24.12. (`docs/…/reprise-1224/JOSAN-TELEFON-1224.md`) : Teamleiter 27 bonnes réponses sur 30 après les lots.

### 3.7 Clés
Allumées : `josan:assistent_premium_1213`, `josan:antwort_premium_1213`, `josan:antwort_breit_1213`, `josan:voll_handeln_1213`, `josan:wissen_voll_1213`, `josan:zwilling_eins_1223`, `josan:namen_1224`, `josan:stadt_bereit_1224`, `josan.handeln`, `josan.lernen`, `josan.gedaechtnis`, `josan.woher`, `josan.zustaendig`, `josan.vorwarnen`, `josan.ma_heute`, `smart.ki_knopf`. Éteinte : `josan.arbzg_tor`. **Absentes de la liste de 18:00** (état inconnu) : `josan:wily_stimme_1224`, `josan:stimme_geraet_1224`, `zwilling:stadt_sprechen_1224`.

---

## 4. Le Zwilling aujourd'hui

### 4.1 Trois écrans, une entrée de menu
Module « Mein digitaler Zwilling » (`lib/zwillingModul1224.js:20-30` ; clés `nav:zwilling_modul_1224` + `zwilling:nach_planspiel_1223` = an) — phrase du module : « Dein Überblick, die Firma als Stadt und was der Zwilling von allein tut. »
| Pilule | Vue | Sous-titre | Composant |
|---|---|---|---|
| **Mein Überblick** | `mein_zwilling`, part `ueberblick` | « Was heute bei dir liegt und was er dir abnimmt. » | `modules/zwillingNeu/mein/MeinZwillingNeu.jsx` (monté `App.jsx:6129`, par `modules/tagesbericht/index.js:19`) |
| **Digitaler Zwilling** | `mein_zwilling`, part `stadt` | « Die Firma als Stadt: sehen, durchspielen, übernehmen. » | la ville : `modules/planspielFassung/einstieg/Direkt.jsx` → `host/Host.jsx` |
| **Zwilling-Steuerung** | `zwilling_regler` | « Was der Zwilling von allein tut, und der Stopp. » | `modules/zwillingNeu/steuerung/Steuerung.jsx` (monté `App.jsx:6130`) |

### 4.2 Mein Überblick (`MeinZwillingNeu.jsx`, pièces `Zn*`)
Ordre de la page (ordre du Chef, 23.12., 19:40 : « la liste est la page, tout le reste est une ligne fermée ») :
1. **« Was jetzt bei dir liegt »** — une phrase et un compte, puis la liste : une chose par ligne (`ZnEintrag`), trait rouge = urgent ; en mode calme trois lignes, puis « Alle zeigen (n) » ; « Nur das Wichtigste zeigen » ; recherche « In dieser Liste suchen » (« Baustelle, Name oder Datum ») ; sinon « Gerade liegt nichts bei dir. » / « Nichts offen, soweit gelesen. » / « Deine Fälle werden geladen … ». Ce qu'on ne fait que voir : « Das siehst du mit, zuständig sind andere ».
2. Lignes fermées, chacune avec son nombre à droite : **« Vorschläge »** (« n wartet auf ein Ja » / « n offen » / « nichts offen ») · **« Heute getan »** (« n Schritte » ; chaque pas avec l'heure et **« Rückgängig »** ; « Heute hat der Zwilling noch nichts selbst erledigt. ») · « Eilig bei anderen » · **« Mehr »** : « Nur zum Mitlesen », « Was als Nächstes kommt », « Nach Dringlichkeit », « Nach Thema », « Lohn », « Entscheidungen », « Alle Funktionen und Abläufe », « Mehr zu dieser Seite » (« Letzte Lesung: … Uhr », « Nicht gelesen: … »).
Portée dite à l'écran : « für dich » (un profil) ou « im ganzen Büro » (direction).
Carte courte du même contenu pour la Lage : `MeinZwillingKarte` (« Was der Zwilling heute getan hat », « n Aufträge warten auf ein Ja », « Mein Zwilling öffnen »).

### 4.3 La ville (« Digitaler Zwilling »)
- C'est **une page à part** (`/planspiel-fassung/`, code de la page hors du dossier lu), posée en plein cadre dans l'app : `.pfh{position:fixed;inset:0;z-index:9000;background:#07121d}` + `iframe` (`modules/planspielFassung/host/Host.jsx`). La Ressort-Leiste de l'app reste au-dessus (`host/band.js`). L'app lui parle par messages (`host/protokoll.js`) ; la lecture des données tourne dans un Worker (`planspielFassung/direkt/**`).
- **Toujours de nuit** : clair = sombre. Couleurs : fond `#07121d`, menthe `#61ebc5` (vivant, bouton plein), jaune `#FFB547`, rouge corail pour le chemin d'un cas.
- **Quatre modes** (tête de la page) : **Jetzt · Verlauf · Simulation · Vorschau**. État : « Live · vollständig gelesen · Stand hh:mm ». Simulation : « Probe · nichts wird geändert ». Vorschau : « Vorhersage · noch nicht passiert ».
- **Neuf questions**, une ligne basse : **Ziel · Machbar · Folgen · Bester Plan · Belastung · Was kommt · Kosten · Gelernt · Autopilot** (dans la version riche : « Vom Ziel her », « Geht es auf? », « Was folgt? », « Der beste Plan », « Was hält es aus? », « Was kommt? », « Was kostet es? », « Gelernt », « Autopilot »).
- **Une barre** : « Suchen oder Wily fragen » (touche « / »).
- **Panneau de droite** (bureau) / feuille du bas (téléphone) : une phrase (« n von n Schichten sind sicher, n braucht heute noch eine Lösung » ; ou « Es wartet Arbeit »), trois compteurs **sicher · ohne Zusage · in Gefahr**, onglets **Fälle · Betrieb · Woche · Neu**, « Das brennt », « Bis morgen », « Alle n Fälle », « Der Betrieb gerade », bouton plein **« Mit dem Dringendsten anfangen »**. Ligne du temps : « Jetzt hh:mm ».
- Mot de la page quand elle ne charge pas : « Der Digitale Zwilling lädt gerade nicht. Sobald die Verbindung wieder da ist, kommt die Stadt von selbst. » (`Host.jsx`).
- État actuel = **la ville calme** (clé `zwilling:ruhe_1224` = an). Ancienne ville (`planspiel1215/host/plan1222/…`) : derrière « Bisherige Ansicht ».

**Le registre de la ville** (noms exacts)
- La chaîne des heures, **7 gares** (`plan1222/stunde/_vertrag.js:51-59`) : 1 **Beauftragt** (Projektmanager) · 2 **Geplant** · 3 **Bestätigt** · 4 **Durchgeführt** (Einsatzleitung) · 5 **Nachgewiesen** (LN-Management) · 6 **Freigegeben** (Lohnbuchhaltung) · 7 **Bilanz** (Projektmanager).
- **8 conditions** (« ponts », `_vertrag.js:62-71`) : **Person in Regel** (Verwaltung) · **Person eingewiesen** (QM) · **Fahrzeug und Fahrer** (Fuhrpark) · **Fahrt** (Fahrgemeinschaft) · **Unterkunft** · **Material** (Materialwirtschaft) · **Kraftstoff** · **System** (Administrator).
- **Les maisons des profils** (`planspielFassung/josan/stadt.js`, `plan1222/bild/modell.js`) : Geschäftsführung (« Dein Platz » pour elle) · Projektmanager · Einsatzleitung · Teamleiter · LN-Management · Lohnbuchhaltung · Statistiker · Verwaltung · QM · Fuhrpark · Fahrgemeinschaft · Unterkunft · Materialwirtschaft · Kraftstoff · Administrator · Mitarbeiter · Sakra vor Ort.
- **Le Zwilling lui-même** : « Der Zwilling » (les tours, au centre) avec « Vorausschau », « Sinne », « Stimme », « Hände », « Probe » ; autres lieux lus sur la capture riche : « Planungsassistent », « Störungen », « Kommunikation », « LN-Prüfscore », « Lohn-Prüfassistent ».
- Le cercle de réglage (`bild/modell.js`, `KREIS`) : Soll · Vergleich Σ · Regler · Stellglieder · Störungen · Vorausschau · Beobachtung.
- Mots d'état de la ville : « nicht gelesen », « wird gelesen », « hier hakt es », « noch nicht fällig », « frei » (`plan1222/bild/stadt.js`) ; légende de la version riche : erledigt · wartet · blockiert · kommt noch · Probe.
- L'ébauche du Chef ne montre que cinq bâtiments (Mitarbeiter, Einsatzleitung, Fuhrpark, Kraftstoff, Nachweise) : la vraie ville en a bien plus, et « Nachweise » s'y appelle « Nachgewiesen » (gare 5) / « LN-Management » (maison).

**« Was wäre, wenn … »** existe à trois endroits : (a) **sous un chiffre, dans les écrans** — bouton « Was wäre, wenn … » (`modules/smart/components/WennZahl.jsx`, en ligne, voir §5.1 n° 12) ; (b) chez Wily, la phrase « Was passiert, wenn … ausfällt? » (`josan/frage.js`) ; (c) le mode « Simulation » de la ville (panneau à deux onglets « Dieser Fall | Was wäre wenn? », « Im Haus kann niemand einspringen. », « Handgriffe im Alltag », « Das wird in der App erledigt: », « Zum Gebäude », « Ohne Änderung zurück »). Dans l'ancienne ville : `planspiel1215/host/WennEins1222.jsx` + `wennEinsModell1222.js` (les deux existent).

**Le « Ja » venu de la ville** : la page dit « In der App übernehmen » → `modules/planspielFassung/geste/GesteEmpfang.jsx` ouvre **la feuille de l'app** (`plan1222/hand/HandUebernehmen.jsx`, pièces `psd-*`) : titre du plan, « Aus dem Digitalen Zwilling », **« Vor deinem Ja noch offen »** (lignes « noch zu bestätigen »), **« Das macht die App nach deinem Ja »** (chaque pas avec son état : « erledigt », « nicht gemacht », et « Weglassen » / « Doch mitnehmen »), boutons **« Ja, übernehmen »** · « Abbrechen » ; après : « Nur teilweise übernommen: n von n erledigt, n offen. », « Rückgängig möglich, solange niemand die Schicht danach ändert. » + **« Rückgängig »**, « Offene Schritte neu prüfen », « Schließen ». Garde-fous écrits : « Der Stand hat sich geändert. So wird nichts übernommen. », « Erst neu rechnen », « Mit dem Stand von jetzt prüfen », « Alles ist schon so eingetragen. Es gibt nichts zu tun. »

### 4.4 Zwilling-Steuerung (`modules/zwillingNeu/steuerung/`, feuille `steuerung.css`, préfixe `zst-`)
- Tête : un petit **signal de chemin de fer** (l'aile dit l'état : libre / arrêt / en partie) + l'état en une phrase + **« Alles anhalten »** (question : « Der Zwilling beginnt nichts Neues, bis du ihn wieder startest. Die Einstellungen bleiben. » → « Ja, alles anhalten » / « Abbrechen » ; puis « Wieder starten » / « Wieder starten wie vorher »).
- **« Was er allein darf »** : onze domaines, chacun une ligne fine à **cinq arrêts**, le point d'or là où le Zwilling a le droit d'aller (`namen.js`) : Planung · Mitarbeiter & Baustelle · Ressourcen · Leistungsnachweise · Geld · Verwaltung · Kommunikation · Projekte · Abläufe · Bewertung · Lohn.
- **Les cinq arrêts** : **Aus · Meldet · Schlägt vor · Fragt dich · Allein** ; en mots courts « Aus », « Meldet nur », « Schlägt vor », « Nach deinem Ja », « Macht er allein » ; les suites : « Er beginnt hier nichts Neues. Die Einstellungen bleiben gespeichert. » · « Er meldet es. Ein Mensch handelt. » · « Er bereitet einen Vorschlag vor. Ein Mensch entscheidet. » · « Er bereitet alles vor und wartet auf dein Ja. » · « Er kündigt es an und handelt 24 Stunden später allein, wenn niemand widerspricht. »
- L'effet sur la semaine se lit AVANT d'enregistrer (« Diese Woche », « gilt jetzt », « galt vorher », « Das gilt für neue Fälle. ») ; « Warum? (freiwillig, steht im Verlauf) ».
- Un bloc fermé en bas : **« Heute passiert »** (« n Schritte erledigt », « Heute hat er noch nichts allein erledigt. », chaque pas avec « Rückgängig ») et **« Zuletzt umgestellt »**.
- Règle écrite à l'écran : **« Tankbelege gehen nie allein an Lexoffice. »**
- Pas lu : « Nicht gelesen. Es kann also etwas passiert sein, das hier fehlt. », « Noch einmal lesen ».

### 4.5 Le Zwilling hors de ses écrans (les pièces du 24.12.)
| Pièce | Fichier | Où | Phrase type | Clé |
|---|---|---|---|---|
| **La nuit** : il répète demain | `modules/zwillingNacht/ErsatzplaeneZeile.jsx` (`probe.js`, Worker) | Lage, sous « Bei dir » (`modules/smart/components/LageNeu.jsx`) | « Für morgen liegen n Ersatzpläne bereit. » · « Für n Ausfälle steht der Weg fest, er ist von Hand zu gehen. » · « n Ausfälle haben nur eine Teillösung. » · « Für n Ausfälle gibt es noch keine Lösung. » · « Gerechnet heute um hh:mm Uhr. » ; ouverte : « Fällt aus: … · n Std. offen · **Ersatzplan bereit** / **Von Hand zu regeln** / **Teillösung** / **Keine Lösung** » ; pied « Durchgespielt: n Personen, n Fahrzeuge, n Unterkünfte. » | `zwilling:nacht_probe_1224` |
| Le plan B au moment de la panne | `modules/zwillingNacht/Sofort.jsx` | carte en bas à droite (feuille du bas au téléphone) quand une absence est accordée ou un véhicule tombe | titre « Ersatzplan für … » (ou « Ausfall …: noch keine Lösung ») ; « Der Ersatzplan von heute Nacht ist gerade neu geprüft und hält. » / « Seit heute Nacht hat sich etwas geändert, der Ersatzplan ist neu gerechnet. » / « Gerade mit dem Stand dieser Minute gerechnet. » ; « n Std. werden offen. Der Ersatzplan deckt alles, eine Bestätigung steht noch aus. » ; « Noch zu klären » ; **« Übernehmen »** · « Später » | même clé |
| **Les suites avant chaque geste** | `modules/zwillingFolgen/FolgenVorGeste.jsx`, `FolgenTor.jsx` | Urlaub, Krankmeldung, Fuhrpark, Absage, Kette, Vertrag (images `images-zwilling-smart-2/`) | « Der Zwilling rechnet, was das auslöst … » ; « n Std. · offen in n Schicht. Beste Lösung: n Person springt ein. Danach bleibt nichts offen. » ; « Was das auslöst », « Die Lösung, Schritt für Schritt », « Noch zu klären », « Wer davon erfährt », « Kosten » ; « Gerechnet, nicht ausgeführt. Du entscheidest. » ; **« Übernehmen » · « Ansehen » · « Im Zwilling öffnen »** | `zwilling:folgen_vor_geste_1224` |
| Le rapport de l'autopilote | `modules/zwillingBericht/BerichtZeile.jsx` | Lage, sous les Ersatzpläne | « Der Zwilling hat heute n Schritte allein erledigt. » ; « Bericht des Zwillings » ; « Einspruch bis … » ; « Rückgängig und Einspruch: in der Zwilling-Steuerung. » ; « Zur Steuerung » | `zwilling:autopilot_bericht_1224` |
| Parler à la ville | `modules/planspielFassung/stadtSprechen/` | champ de la ville, Wily | « Zeig mir, was morgen gefährlich ist. » | `zwilling:stadt_sprechen_1224` |
Ces cinq clés sont **absentes de la liste de 18:00** : livrées éteintes, état en ligne inconnu.

### 4.6 Ce que chaque profil voit du Zwilling
| Qui | Ville | Mein Überblick | Steuerung |
|---|---|---|---|
| Geschäftsführung, Administrator | tout l'établissement (`josan/stadt.js` `siehtGanzes`) ; simuler, reprendre, régler | sa liste + « Eilig bei anderen » ; « im ganzen Büro » | toute la firme, le Lohn compris ; l'Administrator seul règle Soll, Abläufe, Motoren (`planspiel.tief`) |
| Einsatzleitung | ses cas d'abord ; **simuler et reprendre** (`planspiel.simulieren`), régler Fristen, Vertretung, Zuständigkeiten (`planspiel.einstellen`) | sa liste | ses domaines, ses Abläufe |
| Les douze autres profils de bureau | **voir** (`planspiel.lesen` ; clé `planspiel:fassung_alle_profile_1223` = an) : les cas qui les nomment, les leurs d'abord ; lecture seule (« nur ansehen ») | sa liste, « für dich » | les domaines où le profil porte un Ablauf, rien d'autre (`steuerung/fuerWen.js`) |
| Lohnbuchhaltung | la ville sans cas de paie (liste vide, `stadt.js`) | sa liste + « Lohn » en haut | le domaine « Lohn » (visible seulement pour elle et la direction) |
| Mitarbeiter, Sakra | **jamais la ville** (`fassungRecht1223.js`) | carte « Mein digitaler Zwilling » dans « Heute » : « Dein Stand für … » ; par l'avatar : « Was jetzt bei dir liegt », « Was das Büro für dich macht », « Deine nächsten Schichten », « Alles, was über dich läuft » (`modules/zwillingMa/ZwillingMaAnsicht.jsx`, `zwillingNeu/mein/MaSeite.jsx`) | — |
Droits (catalogue `lib/rechteKatalog.js:247-250`) : `planspiel.lesen` « Digitalen Zwilling ansehen » (les 15 profils de bureau) · `planspiel.simulieren` « Digitaler Zwilling: simulieren und übernehmen » (Administrator, Geschäftsführung, Einsatzleitung) · `planspiel.einstellen` « Digitalen Zwilling einstellen » (les mêmes) · `planspiel.tief` « … Soll, Abläufe und Motoren einstellen » (Administrator seul, ne se donne à personne).

---

## 5. Smart aujourd'hui : tous les moteurs trouvés

Deux familles de calcul qui ne donnent pas le même nombre (`docs/…/prets/SMART-ZWILLING-TIEF-1224.md`, section « Les moteurs ») : **la ville** (SIMKERN + OPTIMUM, `modules/planspiel1215/host/plan1222/simkern`, `optimum` ; lit la semaine d'aujourd'hui) et **V2** (15 sources, `modules/v2/`). Règle de la maison : un seul calcul, le même nombre dans l'écran, chez Wily et dans la ville.

### 5.1 Smart « de base » (`lib/smart/`, `modules/smart/` ; clés `smart.*` allumées)
| N° | Moteur | Fichier | Reçoit → rend | Écran | Mots |
|---|---|---|---|---|---|
| 1 | **Lage de chaque profil** | `lib/smart/lage.js` (`lageFuer(drole, welt, {jetzt, aufschuebe, erlaubt, quellen})`, appel `App.jsx:5683`) | profil + monde lu → ce qui compte maintenant, par urgence | `modules/smart/components/LageNeu.jsx` (clé `josan:zwilling_eins_1223`), `Lage.jsx`, `LageGruss.jsx` | salut en très grand + « Auf einen guten Tag. » / « Weiterhin einen guten Tag. » / « Danke für deinen Einsatz heute. » ; « **Bei dir:** n offen · n dringend » ; « Mehr zur Lage » ; « Schon überfällig », « Nach Dringlichkeit », « Nach Thema », « Was kommt », « Auf später gelegt », « Deine Aufträge an Wily », « So denkt Wily mit », « Wily fragen » ; horizons « Heute », « Diese Woche », « Dieser Monat » |
| 2 | Le jour en chiffres | `lib/smart/startTag.js` (`dispoHeute`, `dispoBestaetigung`, `dispoErledigen`), `startseite.js` | plan + confirmations + Anträge → tuiles et lignes « à faire » | haut de la Lage | « Leute », « Baustellen », « Schichten », « erster Beginn » ; « Bestätigungen nachfassen », « Anträge entscheiden », « Mitarbeiter-Nachrichten beantworten » ; pastilles « n unbestätigt », « n Person fehlt », « bestätigt » |
| 3 | **La liste commune** (Lage = Mein Zwilling = Wily « Heute ») | `modules/smart/useLageListe.js`, `modules/zwillingNeu/kern/liste.js`, `useListe.js` | toutes les sources → une liste triée, « nicht gelesen » nommé | `ZnListe` partout | « Bei dir », « Alle zeigen (n) », « Nicht gelesen: … » |
| 4 | **Beifahrer : « Wily denkt mit »** | `lib/smart/beifahrer.js`, `beifahrerPlan.js`, `beifahrerMitarbeiter.js` | écran + monde → une à trois phrases, chacune avec sa dimension et ses gestes | `JosanBand.jsx` (bande), tiroir « Was Wily hier sieht » | « Wily denkt mit » ; gestes « Warum? », le bouton de la règle, « Später » |
| 5 | Les sept dimensions | `lib/smart/dimensionen.js:56-68` | une règle → sa dimension | signe devant chaque phrase | **Zwilling · Vorschau · Assistent · Erfahrung · Kompass · Kette · Radar** |
| 6 | Reports | `lib/smart/aufschub.js` | une phrase reportée → elle revient plus tard | boutons de la bande | « Später », « Nicht so » ; apprentissage : « Weniger davon, weil du 3× Nein gesagt hast: … Rückgängig » |
| 7 | Ketten, Kompass, Ziele | `modules/smart/components/LageKetten.jsx`, `LageZiele.jsx` (clés `smart.kette_kompass`, `smart.vorschau_kette`, `smart.ziele_44`) | les chaînes en cours et leurs délais | Lage | « Ketten », « Ketten öffnen », « Fristen, die eine Kette brauchen », « Die Ketten wurden nicht gelesen. » |
| 8 | Catalogue | `lib/smart/katalog.js`, `katalogNeu1223.js`, `katalogZiel1214.js` | profil → ce qu'on peut demander | `KatalogSchirm.jsx` (`App.jsx:6006`) | « Was kann ich dich fragen? » |
| 9 | Wörterbuch | `lib/smart/woerterbuch.js` | les mots de la maison → compris par Wily | `WoerterbuchSchirm.jsx` (`App.jsx:6007`) | « Wörterbuch der Firma » |
| 10 | Verbunden | `lib/smart/verbunden.js`, `verbundenEins.js` (huit objets + haus, fahrt, projekt, artikel) | un objet → tout ce qui y est relié | `VerbundenPanel.jsx`, `VerbundenEins.jsx`, `VerbundenKnopf.jsx` | « Verbunden » |
| 11 | Herkunft | `lib/smart/herkunft.js`, `herkunftEins.js`, `herkunftZahlen.js` | un chiffre → source, population, jours, calcul | `Herkunft.jsx`, `WarumZahl.jsx`, `WarumErstes.jsx` | « Warum? », « Woher kommt diese Zahl? », « Woher kommt diese Antwort? », « Zur Quelle » |
| 12 | **« Was wäre, wenn … » depuis un chiffre** (EN LIGNE : clés `josan:zwilling_eins_1223` + `zwilling:was_waere_ueberall_1213` = an) | `modules/smart/components/WennZahl.jsx` → le simulateur commun `modules/zwillingRegler/etape5/WasWaerePanel.jsx` (joue sur une COPIE, rien n'est écrit) | un chiffre de l'écran → deux colonnes « aujourd'hui / simulé » et l'écart | sous le chiffre, au clic : Tagesübersicht (`App.jsx:6361`), Zahlen-Cockpit, Abwesenheiten, Verwaltung | bouton **« Was wäre, wenn … »** ; panneau « Was wäre wenn? » : « Szenario » (Personal fällt aus · Baustelle fällt aus · Funktion im Ablauf fehlt · Büro fehlt), « Wer fehlt », « Wie viele fallen aus », « Ab wann » (« ab heute »), « Wie lange », « Woche », « Heute und simuliert », « Ergebnis » ; « Zuerst wählen, wer fehlt. » ; des boutons et des pas (− / +), aucune liste déroulante |
| 13 | Dossier de décision | `lib/smart/dossier.js`, `dossierBestand.js` ; `modules/zwillingNeu/entscheidung/` | un cas à plusieurs chemins → les chemins comparés, un choix | `DossierSchirm.jsx`, vue « Entscheidungen » | « Entscheidungen », « n noch offen », « Dossier öffnen », « Fall öffnen » |
| 14 | Bilanz | `lib/smart/bilanz.js`, `bilanzWoche.js` | prévu contre réel, par semaine | `BilanzSchirm.jsx`, `BilanzWoche.jsx` (droit `sonder.josan_bilanz`) | « Was hat Wily verhindert? » |
| 15 | Erfahrung, leçons | `lib/smart/erfahrungSaetze.js` ; `modules/planenSmart/planung/LehrenDerWoche.jsx`, `LehreAntwort.jsx` | ce qui a été appris → redit au bon moment | bande, Wochenplan | « Merke dir für [Standort 1]: … » |
| 16 | Radar | `modules/smart/radarRepository.js`, `AuditProbeSchirm.jsx` (droit `sonder.smart_radar`) | dernière Audit-Probe par chantier | Lage | « Compliance-Radar in der Lage » |
| 17 | Staffelstab / relais | `modules/smart/relaisRepository.js`, `RelaisVoll.jsx` ; `modules/planenSmart/gemeinsam/RelaisKnopf.jsx`, `BitteKarte.jsx` | une question → au profil responsable, après un oui | réponse de Wily, Wochenplan | « Zuständig: … », « Ja, fragen », « Schick das an … », « … fragt nach », « Senden » |
| 18 | Daueraufträge, Auftragsbuch | `modules/smart/auftragRepository.js` ; `HeuteReiter.jsx`, `DauerKonto.jsx`, `VorbereitungenServer.jsx` | ordres réguliers → préparés, jamais exécutés sans oui | Wily › Heute, › Aufträge | « Daueraufträge », « Jetzt vorbereiten » |
| 19 | Matin / soir | `modules/smart/morgenAbend.js`, `admin/AdminMorgen.jsx`, `profil/` | l'heure + le profil → le mot du matin, le rapport du soir | Lage, Wily › Heute | « Der Bericht des Abends », « Wartet auf morgen » |
| 20 | Mémoire | `modules/smart/gedaechtnisRepository.js` (clé `josan.gedaechtnis`) | — | — | non lu |
| 21 | Lage du Mitarbeiter, pastille, aperçu | `lib/smart/lageMitarbeiter.js`, `vorschauMitarbeiter.js`, `modules/smart/maPastille.js` ; `LageMitarbeiter.jsx`, `modules/ma-design/DeineLage.jsx` | sa semaine, ses pièces → « Deine Lage », la pastille des onglets | app MA | « Deine Lage » |
| 22 | Verset du jour | `modules/smart/tagesvers.js` | — | « Heute » du MA | (un verset, vu sur la capture) |
| 23 | Vorwarnung | `modules/assistent/components/JosanVorwarnung.jsx` (clé `josan.vorwarnen`) | — | — | non lu |

### 5.2 Smart dans la planification (`modules/planenSmart/`, clé `josan:zwilling_eins_1223`)
| N° | Moteur | Fichier | Écran | Mots |
|---|---|---|---|---|
| 24 | **Le juge du brouillon** (la règle du Planspiel, pas une deuxième) | `planung/richter.js`, `laden.js` | `Machbar.jsx` | « Noch zu bestätigen » |
| 25 | Les phrases du Planungsassistent | `planung/saetze.js` | `SatzAntwort.jsx` (compris → brouillon ou chiffre → geste) | « Im Planungsassistenten als Entwurf öffnen » |
| 26 | Lücken : chaque chiffre a un responsable et un geste | `planung/luecken.js` | `Luecken.jsx` | — |
| 27 | Comparer : charge du mois, variantes gardées, coût | `planung/vergleich.js`, `variantenKosten.js` | `VergleichSmart.jsx` (sous « Vergleich ») | « Vergleich » |
| 28 | Ce que Wily a remarqué dans la semaine | `planung/planHinweise.js` | `HinweiseImPlan.jsx` (en tête de « Zu tun ») | « Zu tun » |
| 29 | Vérifier l'Unterkunft d'un chantier | `planung/unterkunftPruefung.js`, `bettZiel.js` | `UnterkunftAntwort.jsx` | « Prüfe die Unterkunft für [Standort 1] neu », « Bett buchen » |
| 30 | Candidats du jour, postes libérés | `planung/useTagUrteile.js`, `useFreiUrteile.js` | Wochenplan | « Frei geworden durch eine stornierte Schicht » |
| 31 | **Prüfassistent** (fin de mois) | `pruefung/pruefung.js`, `quellen1224.js` | `PruefSmart.jsx`, `NachweisKarte.jsx` | « Bereite die Nachweise vor » |
| 32 | Planungsassistent, « Diese Woche prüfen » | `modules/einsatzsteuerung/` (PlanungsPanel, PlanungsVergleich, AssistentPanel, `components/WochePruefen.jsx`), `lib/planung/wochenVorschlag.js` | dépliants du Wochenplan (`DispoFalte`) | « Zwilling », « Diese Woche prüfen », « Reihenfolge der Vorschläge », « Optimierbar », « Planungsqualität », « Kosten », « Fahrten », « Unterkunft-Fälle », « Frage an Wily » |

### 5.3 Zwilling-Smart du 24.12. (clés absentes de la liste de 18:00)
| N° | Moteur | Fichier | Reçoit → rend | Écran | Mots |
|---|---|---|---|---|---|
| 33 | **Le meilleur plan AVANT « Plan senden »** | `modules/einsatzsteuerung/besterPlan/` (`rechnen.js` : le calcul « Der beste Plan » de la ville ; `sicht.js`) | la semaine en cours → heures gagnées + pas | `BesterPlanVorSenden.jsx`, posé au-dessus de la ligne « Plan senden » (`modules/einsatzsteuerung/components/PlanSendenKnopf.jsx:140`) | « +n Std. » / « n besetzt » · « **Besserer Plan möglich**: n Person springt ein, n Fahrzeug wechselt. » · **« Übernehmen » · « Ansehen » · « So senden »** ; ouvert : lignes à cocher, « Noch zu klären » (« Bett suchen », « Abwesenheit eintragen »), « Funktion fehlt » ; rien de mieux : « Dein Plan ist der beste, der heute geht. » ; la proposition ne bloque jamais l'envoi. Clé `planung:bester_plan_vor_senden_1224` |
| 34 | La ligne « Plan senden » | `modules/einsatzsteuerung/components/PlanSendenKnopf.jsx`, `planSenden.js` | qui n'a pas encore reçu le plan → n'envoie qu'à eux | Wochenplan, dépliant « Plan senden » (après « Zwilling ») | « Plan senden », « Plan an alle senden », « Planen ist still — senden ist dein Klick », « n haben den Plan noch nicht erhalten », « Alle Eingeplanten haben den Plan erhalten », « Plan noch nicht gesendet », « Änderungen noch nicht gesendet », « Zuletzt gesendet », « Versand unvollständig » |
| 35 | **Ein Ziel, drei Pläne** | `modules/zielPlan1224/` (`dreiPlaene.js` → recherche V2 `zielSuche` ; `uebernehmen.js` ; `wily.js`) | un but (Baustelle, semaine, jours, équipe) → trois plans complets | `DreiPlaene1224.jsx`, monté par `ZielPlanHost.jsx` dans `modules/v2/ansicht/inverse/InverseEcht.jsx` (sous « Ziel suchen », onglet « Vergleich ») ; chez Wily : « Nimm Plan A / B / C » | sur-titre « Ein Ziel · drei Pläne · echter Plan » ; titre « [Standort 1] · KW n · n Personen je Schicht » ; plans **A, B, C** parmi « Sparsam » (« möglichst wenig Kosten und Abhängigkeiten ») · « Robust » (« hält auch, wenn in der engsten Nacht jemand ausfällt ») · « Festes Team » · « Fahrzeug zuerst » · « Gleichmäßig verteilt » · « Erfahren » ; par plan : le chiffre fort « n Std. besetzt · n von n Schichten mit ganzem Team », lignes « Personen », « Nachweise », véhicule / lit / matériel, « Kosten » (seulement pour qui voit les montants), « Wer an welchem Tag », « Plan A wählen » ; puis « Plan A übernehmen » → « Es wird erst mit deinem Ja eingetragen. » → **« Ja, eintragen »** / « Abbrechen » → « Eingetragen: … » + « Die Personen erfahren es erst mit „Plan senden“. » + **« Rückgängig »** → « Zurückgenommen: … steht nicht mehr im Wochenplan. » ; « Ziel ändern » (« eine Woche früher / später », jours Mo…So, « eine weniger / eine mehr »), « Wie gerechnet wurde » ; attente : « Der Zwilling rechnet drei Pläne … », « Plan B wird gerechnet … ». Clé `zwilling:ziel_drei_plaene_1224` |
| 36 | Les suites avant le geste | `modules/zwillingFolgen/` | voir §4.5 | | |
| 37 | La nuit | `modules/zwillingNacht/` | voir §4.5 | | |
| 38 | Rapport de l'autopilote | `modules/zwillingBericht/` | voir §4.5 | | |
| 39 | Nouvelle Baustelle : à partir de quand | `modules/v2/ansicht/inverse/neueBaustelleTermin1224.js` (d'après le document ; non lu) | chaque départ possible avec l'équipe entière | carte | « Neue Baustelle: ab wann geht ein ganzes Team? » ; clé `zwilling:neue_baustelle_termin_1224` |

### 5.4 Autopilote, remplacement, faisabilité
| N° | Moteur | Fichier | Écran | Mots |
|---|---|---|---|---|
| 40 | Autopilote de la planification | `modules/autopilotPlanung/AutopilotPlanKarte.jsx`, `tauschAuto.js` (clés `autopilot:plan_1214`, `zwilling:autopilot_1214`) | carte au Wochenplan | « Autopilot der Planung », « Heute automatisch erledigt: n », « Automatisch » |
| 41 | Autopilote des ressources | `modules/autopilotRessourcen/` (`planer.js`, `ausfuehren.js`, `haende.js`, `inventar.js`) | `RessourcenAutopilot.jsx`, `RessourcenKarte.jsx` | non lu |
| 42 | Vertretung | `modules/vertretung/vertretungHeute.js` | `VertretungStreifen.jsx`, sous la barre du haut (`App.jsx:5595`) | « Heute in Vertretung für … », « Zurück zu … », « Alle anzeigen » |
| 43 | Les niveaux de liberté | `modules/zwillingNeu/steuerung/`, `modules/planspiel1215/host/pupitre/` (`regeln.js`, `stopp.js`) | Zwilling-Steuerung (§4.4) | les cinq arrêts |
| 44 | Machbarkeit | `lib/zwilling/machbarkeit.js` — `machbarkeit(…)` **l.333** (guide : l.328) | question « Machbar » de la ville, juge du brouillon | « Noch zu bestätigen » |
| 45 | Les moteurs de la ville | lecture : `modules/planspielFassung/direkt/teile/` (motoren, folgen, machbarkeit, wege, stunde, kosten, autopilot, szenarien, wochenpruefung, wirtschaft, …, dans un Worker) ; calcul : `plan1222/simkern`, `plan1222/optimum` | les neuf questions de la ville | §4.3 |
| 46 | Les moteurs V2 | `modules/v2/` (ziel, szenario, gedaechtnis, anschluss, ressourcen, …) | Zwilling › Lage, Wochenplan, Vergleich | non lu (connus par le document) |
Ce qui dort encore d'après le document du 24.12. : `v2/gedaechtnis/lektionSchalter.js`, `lernenLn1220.js` (apprendre, T6), `v2/szenario/arbeit11Tor.js`.

---

## 6. Le téléphone

### 6.1 Les onglets du Mitarbeiter (`App.jsx:19917` → `modules/maTabbar/MaNav.jsx`)
| Onglet | id | Ce qu'il y a dedans (aujourd'hui) | Montage |
|---|---|---|---|
| **Heute** | `heute` | carte nuit « HEUTE IM EINSATZ » (heure en grand, lieu, Treffpunkt, équipe, fonction, lien Fahrgemeinschaft ; bouton d'état « Ich bin da » → « Vor Ort seit hh:mm » ; « Route » ; bulle de chat) · carte « Mein digitaler Zwilling » (« Dein Stand für … » : « Schicht bereit », « Fahrt bereit », …) · **le champ de Wily** (exemple « Was fehlt für meine Schicht? ») · « Abweichung melden » · Aushang · grande alerte | `App.jsx:19961` (`MaZwilling`, `MaHeuteTor`), `:19984` (Wily), `:19991`, `:20004` |
| **Plan** | `plan` | carte nuit « KW n · DIESE WOCHE » (‹ ›), bandeau du trajet, une carte par jour (heure, lieu, puce de fonction, « Du fährst », « Ist bestätigt », « LN: geprüft », « vorbei ») | `App.jsx:20005` |
| **Stunden** | `stunden` | les heures, Urlaub | `App.jsx:20011` |
| **Team** | `chat` | voir §6.2 | `App.jsx:20012` (`TeamMaB1`) |
| **Tank** | `tank` | Tankbelege | `App.jsx:20023` |
| **Material** | `material` | son matériel | `App.jsx:20043` |
| (Profil) | `profil` | par l'avatar ; « Mein Stand » du Zwilling par le menu de l'avatar | `App.jsx:20045` |
Le rond Wily (`JosanKnopf rolltWeg`, `App.jsx:20076`) flotte au-dessus de la barre (`maquette-tabbar.css`) ; il ramène à « Heute », sur le champ.

### 6.2 L'anatomie exacte de « Team » (`modules/maTeamB1/TeamMaB1.jsx`, `TeamChats.jsx` ; feuilles `styles/ma-app.js` section Team, `team-b1.css`)
C'est une **messagerie à fils**. De haut en bas, à 390 px :
1. **Bloc de tête** `.mx-team-kopfblock` : la ligne `.mx-team-leiste` avec le bouton or **« Anträge & Belege »** (`AntraegeKnopf`, classe `.mx-einr` : 38 px, rayon 12) ; puis **deux pilules** `.mx-tseg` : **« Chats »** (n) · **« Für dich »** (n) (40 px, rayon 999 ; active : fond or pâle ; compteur vert).
2. **La carte verte du jour** `.mx-hero.mx-team-held` (dégradé `#045244 → #0B9675`) : « Heute · hh:mm », le chantier en titre, le lieu ; boutons **« Ich bin da »** (or ; ensuite « Vor Ort gemeldet » ; avant l'heure « Beginn hh:mm ») et **« Chat »** (verre) ; sans Einsatz : la date + « Chat Disposition ». Pied toujours là : « n offene Punkte » / « Keine offenen Punkte im Team » + « n überfällig » + « › » (mène à « Für dich »).
3. **« Schnell melden »** : puces **Krank · Unfall · Panne · Tausch · Vorschuss** (`schnellMeldungen.js`).
4. (si besoin) bandeau « Benachrichtigungen aus » · « Damit du nichts verpasst » · « Einschalten » ; ligne « Archiviert » (n).
5. **Recherche** : « Baustelle, Kolleg:in oder Abteilung suchen ».
6. **Les fils** `.mx-trow` (13 px 16 px ; avatar rond 50 px à la couleur du fil ; ligne 1 : titre en gras + l'heure à droite ; ligne 2 : aperçu du dernier message + pastille des non-lus) ; le fil du chantier du jour porte l'étiquette **« Heute »**. Sortes de fils : chantier (`bau`), Disposition (`dispo`), Abteilung (`abt`), « Alle Mitarbeiter » (`alle`), groupe, Unterweisung (« Unterweisung bestätigt »), Sakra-Kanal, Brett, privé (`direkt`).
7. **« Abteilungen »** : une carte-annuaire des services qu'il peut joindre même sans message (Disposition : « Einsatzplan, Schichten, Verfügbarkeit »).
8. **Bouton flottant** `.mx-team-fab` « Neue Nachricht » (au-dessus du rond Wily et de la barre).

**« Für dich »** (`TeamFuerDich.jsx`) : ses points ouverts (ex. « Schichttausch · deine Zusage »), « Hinweise » (les notifications ; « Gesehen »), ses envois ; vide : « Alles erledigt im Team », « Deine Schichten bestätigst du im Plan. » ; « Gesendet » : « Noch nichts gesendet », « Deine Anträge und Belege erscheinen hier, sobald du sie eingereicht hast. »
**Un fil ouvert** (`TeamFil.jsx`, `DispoFaden.jsx`) : tête avec « ‹ Zurück » + avatar + titre ; bulles ; en bas le champ « Nachricht » + « Anhängen » / « Kamera » + « Senden ». Chez la Disposition : un « Thema », « Nachricht an die Disposition », « Geht an die Abteilung … », « Antworten », « Bearbeiten », « Löschen » (« Eigene Nachrichten kannst du 30 Minuten lang bearbeiten oder löschen. ») ; vide : « Noch keine Nachrichten », « Schreib unten die erste Nachricht ». Chantier clos : « Diese Baustelle ist abgeschlossen — der Chat ist archiviert (nur lesen). »
**Au bureau (≥ 1024 px)** : deux colonnes `.mx-tdk` — liste (`clamp(421px,34vw,500px)`) | volet du fil ; volet vide : « Wähle einen Chat » ; le menu de gauche du MA se retire.
**Couleurs propres à Team** : vert du héros, bleu `#208FDE`, or-brun `#B7832F`, violet Sakra `#7B5CD1`, gris-bleu `#6B90A3` ; non-lus en vert (ordre de l'époque : « multicolore », dégradés légers).

**Où Wily entre dans Team sans écran de plus** (constat, pas une décision) : la liste des fils est faite par `chatsZeilen.js` + `useTeamMaChats.js` ; un fil s'ouvre par `oeffne(z)` selon `z.art` (`TeamMaB1.jsx`, lignes « if (z.art === …) »). **Un fil « Wily » = une sorte de plus** (une ligne épinglée en haut des Chats + une vue de fil), et ses « offene Punkte » iraient dans « Für dich ». Tout ce que `AssistentFrage` reçoit dans « Heute » (`App.jsx:19984` : `kontext`, `welt`, `tueren`, `maWochen`) est disponible à la ligne du montage de Team (`:20012`, même composant parent).

### 6.3 « Vorarbeiter »
**Le mot « Vorarbeiter » n'existe pas comme profil dans le code** (il n'apparaît que comme mot compris par Wily, `modules/assistent/unterwegsMa.js:78`, et comme fonction de tarif dans des essais). Ce qui s'en approche :
- **Sakra** — le responsable de la Schicht sur le chantier : même app que le Mitarbeiter, mêmes six onglets, plus : la mention « Du bist Sakra dieser Schicht », la préparation et la signature des Leistungsnachweise au doigt (« Die App bereitet Leistungsnachweis, Checkliste und Kontrollbogen aus dem Plan vor. Du liest, unterschreibst mit dem Finger — das PDF geht danach von selbst weiter. »), le fil « Sakra » dans Team (`modules/maTeamB2/TeamSakra.jsx`, messages « Angeheftet »), le rôle « Sakra » écrit sous son nom (`MaNav` `rolle`). Dans la ville, sa maison s'appelle « Sakra vor Ort ».
- **Teamleiter** — un profil de **bureau** (menu complet, §7) qui se sert aussi du téléphone : cadre §1.2 (☰, barre du haut, tiroir Wily « Dein Assistent für die Teamführung »). C'est avec lui que les 30 phrases du téléphone ont été essayées.
À trancher par MAQUETTE / le Chef : « Vorarbeiter » du concept = Sakra (app MA) ou Teamleiter (app bureau au téléphone).

---

## 7. Profils et droits

Quinze profils de bureau + le Mitarbeiter (+ rôle Sakra). Libellés : `lib/profilWort.js:2`. Vues par profil : `lib/roles.js:198-560` (`DISPO_ALLOW`) — **c'est le repli du code ; en ligne, le menu vient de la table des droits du serveur** (`ansichtenVon`, `roles.js:570`). Tous les profils de bureau reçoivent `STATS_BASE` (`roles.js:197`) qui contient **`lage` et `assistent`** : chacun a donc « Cockpit » avec Lage et Wily.

| Profil (clé) | Libellé | Écran de métier (`roles.js:617-632`) | Entrées du menu d'après le code (nombre de pilules) | Wily / Lage | Entscheidungen | Ville | Écrit le plan |
|---|---|---|---|---|---|---|---|
| `master` | Administrator | Datencenter | Cockpit(3) · Koordination · Disposition(7) · Kraftstoff · Kommunikation(6) · Lohn & Gehalt(4) · Projekte · Leistungsnachweise · Controlling(6) · Qualitätsmanagement(3) · Personal(7) · Material(2) · Fuhrpark(11) · Unterkunft · Fahrgemeinschaften · Protokoll & Archiv · Verwaltung & System(3) · Mein Konto | oui | oui | tout ; règle tout (`planspiel.tief`) | oui |
| `chefin` | Geschäftsführung | Zahlen-Cockpit | comme l'Administrator (Verwaltung & System : 2) | oui | oui | tout ; simule, reprend, règle | oui |
| `teamleiter` | Teamleiter | Koordinations-Cockpit | Cockpit(2) · Koordination(5) · Disposition(7) · Kraftstoff · Kommunikation(6) · Projekte · Leistungsnachweise · Controlling(3) · Qualitätsmanagement · Material(2) · Unterkunft · Fahrgemeinschaften · Protokoll & Archiv · Verwaltung & System · Mein Konto | oui | non | voit | **non** (lecture, ordre du 24.10.) |
| `einsatzleiter` | Einsatzleitung | Tagesübersicht | Cockpit(2) · Koordination(2) · Disposition(7) · Kommunikation(6) · Controlling · Qualitätsmanagement · Material(2) · Fuhrpark(9) · Unterkunft · Fahrgemeinschaften · Protokoll & Archiv · Verwaltung & System · Mein Konto | oui | par une clé à part (`zwilling:entscheidungen_einsatzleitung_1223`, absente de la liste) | voit, **simule et reprend**, règle Fristen / Vertretung | oui |
| `unterkunft` | Unterkunft | Unterkunft | Cockpit(2) · Koordination · Disposition(5) · Kommunikation(2) · Controlling · Qualitätsmanagement · Unterkunft · Fahrgemeinschaften · Protokoll & Archiv · Mein Konto | oui | non | voit | non |
| `fahrgemeinschaft` | Fahrgemeinschaft | Fahrgemeinschaften | … + Fuhrpark(2) | oui | non | voit | non |
| `statistiker` | Statistiker | Rentabilität | Cockpit(2) · Koordination · Disposition(5) · Kommunikation · Projekte · Controlling(6) · Qualitätsmanagement · Protokoll & Archiv · Mein Konto | oui | non | voit | non |
| `projektmanager` | Projektmanager | Projekte | … Projekte · Controlling(2) … | oui | non | voit | non |
| `lohn` | Lohnbuchhaltung | Lohn (automatisch) | … Kraftstoff · Kommunikation(5) · Lohn & Gehalt(4) · Personal(1) … | oui | non | voit (sans cas de paie) | non |
| `kraftstoff` | Kraftstoff | Kraftstoff-Anfragen | … Kraftstoff · Fuhrpark(11) … | oui | non | voit | non |
| `fuhrpark` | Fuhrpark | Fahrzeugliste | … Fuhrpark(11) · Fahrgemeinschaften … | oui | non | voit | non |
| `verwaltung` | Verwaltung | Dokumente & Scheine | … Kommunikation(3) · Personal(7) · Fuhrpark(2) · Unterkunft · Verwaltung & System … | oui | non | voit | non |
| `material` | Materialwirtschaft | Material | … Material(2) … | oui | non | voit | non |
| `lnb` | LN-Management | Leistungsnachweise | … Projekte · Leistungsnachweise · Verwaltung & System … | oui | non | voit | non |
| `qm` | Qualitätsmanagement | QM-Übersicht | très large en lecture (il contrôle tout) ; Cockpit(3) | oui | oui (dans la liste du code) | voit | non |
| Mitarbeiter | Mitarbeiter | « Heute » | six onglets (§6.1), pas de menu | champ dans « Heute » + rond | — | **jamais** | — |
| Sakra (rôle) | Sakra | « Heute » | les mêmes six onglets + ses pièces (§6.3) | idem | — | jamais | — |
(Entre parenthèses : le nombre de pilules de l'entrée. « … » = le socle commun Cockpit(2) · Koordination · Disposition(5) · Kommunikation · Controlling · Qualitätsmanagement · Protokoll & Archiv · Mein Konto. Calcul : `outils/menue-je-profil.py`, sur `roles.js` + `zentralen.js` ; l'entrée « Mein digitaler Zwilling » s'y ajoute pour les 15 profils de bureau, `lib/zwillingModul1224.js`. La ligne `qm` est écrite sur plusieurs lignes dans le code : lue à la main.)

**Droits qui touchent Smart, Wily et le Zwilling**
| Droit / règle | Qui (standard) | Source |
|---|---|---|
| Vue `assistent` (Wily), vue `lage` | les 15 profils de bureau | `roles.js:197` |
| Vue `entscheidungen` | Administrator, Geschäftsführung, QM | `roles.js:222-223, 541` |
| Écrire le plan (« Einsatztabelle ») — donc recevoir « Übernehmen », « Ja, eintragen », la proposition avant « Plan senden » | Administrator, Geschäftsführung, Einsatzleitung | `roles.js:922, 1096` |
| `planspiel.lesen` / `.simulieren` / `.einstellen` / `.tief` | §4.6 | `lib/rechteKatalog.js:247-250` |
| `sonder.josan_ki` « Assistent KI ein-/ausschalten » | Administrator, Geschäftsführung | `lib/rechteKatalog.js:119` |
| `sonder.josan_bilanz` « Wily-Bilanz sehen und anlegen » | Administrator, Geschäftsführung, Teamleiter, QM | `lib/rechteKatalog.js:120` |
| `sonder.smart_radar` « Compliance-Radar in der Lage » | Administrator, Geschäftsführung, Teamleiter, QM, … | `lib/rechteKatalog.js:116` |
| `sonder.vollzugriff` « Voller Zugriff (Administrator-Ebene) » | — | `lib/rechteKatalog.js:85` |
| Montants (coûts) | seulement pour qui a le droit de les voir (« Kosten » disparaît sinon) | `modules/zielPlan1224/DreiPlaene1224.jsx`, `FolgenVorGeste.jsx` |
| Paie et santé | fermées partout ; jamais un nom, un montant | `zwillingNeu/steuerung/fuerWen.js`, `josan/stadt.js` |
| Lexoffice | jamais automatique : « Tankbelege gehen nie allein an Lexoffice. » | `zwillingNeu/steuerung/Steuerung.jsx` |
Le serveur rejuge chaque écriture ; l'écran ne fait qu'éviter un bouton qui serait refusé. Phrase commune d'une lecture seule : constante `NUR_ANSEHEN` (`lib/planspielRechtRein1223.js`, texte non lu).

---

## 8. Carte d'intégration : où chaque partie de la maquette se pose

Règle de base : **aucune entrée de menu, aucun onglet, aucune barre à ajouter.** Tout se pose dans la zone de contenu d'une vue qui existe, ou dans une pièce qui existe déjà.

| Partie de la maquette | Se pose dans (vue / fichier / ligne) | Ce qui se réutilise tel quel | Ce qui est neuf (aspect ou assemblage) | Clé |
|---|---|---|---|---|
| **La plateforme, accueil bureau** | entrée « Cockpit », pilules Lage · Wily · Entscheidungen (`App.jsx:5683` Lage, `:5969` Wily) | cadre §1.1 ; `LageGruss` (le grand salut), la liste commune (`ZnListe`), `AssistentFrage gross`, `HeuteReiter` | l'assemblage « une seule page » (salut + champ de Wily + « Heute im Blick ») : aujourd'hui Lage et Wily sont deux pilules voisines | `josan:zwilling_eins_1223` (an) |
| **Wily ouvert : parler, écrire** | `AssistentFrage.jsx` (`.ja-eingabe`, `JosanHoert`) | champ, micro, « Fragen », bande d'écoute « Ich höre zu … », accord « Erlauben / Nicht jetzt » | la sphère de l'ébauche (pur décor : `.ja-buehne` a aujourd'hui une marque « W » carrée) | an |
| **Réponse en lignes** | `Antwort` / `AntwortPremium` (`.ja-antwort`, `.ja-satz`) | « Verstanden », faits en lignes, « Quelle: … », « Warum? », gestes | rien : c'est la règle du 24.12. (`teil-ruhe1224.js`) | an |
| **« Ja » et « Rückgängig »** | `AuftragKarte.jsx` (chez Wily) ; `GesteEmpfang.jsx` + `HandUebernehmen.jsx` (feuille de l'app) ; `MeinZwillingNeu.jsx` (« Heute getan » → « Rückgängig ») | tous les textes du §3.3 et du §4.3 | une seule forme pour les deux feuilles (aujourd'hui deux habits : `.jab` et `psd-*`) | an |
| **Wily dans la ville** | la page de la ville : champ « Suchen oder Wily fragen » ; côté app `planspielFassung/josanStadt/`, `stadtSprechen/`, `josan/kopf.js` | la réponse dans la ville, le geste « Im Digitalen Zwilling öffnen » (`stadtOeffnen`) | le panneau de conversation de l'ébauche (planche 06) est à rapprocher du panneau de droite / de la feuille du bas qui existent | `zwilling:stadt_sprechen_1224` (absente) |
| **Wily sur chaque module** | `JosanKnopf` + `JosanTiroir` (`App.jsx:6150-6176`) ; bande « Wily denkt mit » (`:6138`) ; Wochenplan « Frage an Wily » (`:11214`) | « Auf diesem Schirm », « Was Wily hier sieht », trois gestes par phrase, « Ganzes Gespräch öffnen » | rien de structurel | an |
| **Proposition de Smart avant « Plan senden »** | Wochenplan (vue `plan`), au-dessus du dépliant « Plan senden » : `PlanSendenKnopf.jsx:140` → `BesterPlanVorSenden.jsx` | la carte `.bpvs` fermée / ouverte, « Übernehmen · Ansehen · So senden », la feuille « Ja » | rien : la pièce est faite, images `images-fonctions-1/05…08` | `planung:bester_plan_vor_senden_1224` (absente) |
| **« Ein Ziel, drei Pläne »** | Zwilling › réglages, onglet « Vergleich », sous « Ziel suchen » : `v2/ansicht/inverse/InverseEcht.jsx` → `ZielPlanHost.jsx` → `DreiPlaene1224.jsx` ; chez Wily : `zielPlan1224/wily.js` (« Nimm Plan B ») | trois plans côte à côte (l'un sous l'autre au téléphone), un chiffre fort par plan, « Ja, eintragen », « Rückgängig » | une place plus visible (aujourd'hui : au fond des réglages) — **à décider, sans toucher au menu** : par Wily, ou par une ligne de la Lage | `zwilling:ziel_drei_plaene_1224` (absente) |
| **« Was wäre, wenn … »** | sous un chiffre : `WennZahl.jsx` → `WasWaerePanel.jsx` (`App.jsx:6361` et trois autres écrans) ; ville : mode « Simulation » ; Wily : phrase `wenn` | bouton, panneau, deux colonnes « Heute und simuliert » | rien de structurel | `zwilling:was_waere_ueberall_1213` (an) |
| **Urgent aujourd'hui** | Lage : « Bei dir: … n dringend » (`LageNeu.jsx`) ; Mein Überblick : trait rouge (`ZnEintrag`) ; ville : « Das brennt » + « Mit dem Dringendsten anfangen » ; Wily : « Was brennt heute? » ; panne : `Sofort.jsx` | une ligne par chose, la feuille, le bouton plein | — | an (sauf `Sofort`) |
| **La nuit du Zwilling** | Lage, sous « Bei dir » : `ErsatzplaeneZeile.jsx` ; puis `BerichtZeile.jsx` ; au moment de la panne `Sofort.jsx` | carte `.zep` fermée / ouverte, feuille `.zes`, textes du §4.5 | rien : faite, images `bilder-ZWILLING-SMART-3/` | `zwilling:nacht_probe_1224`, `zwilling:autopilot_bericht_1224` (absentes) |
| **Les suites avant chaque geste** | Anträge (Urlaub, Krank), Fuhrpark, Absage, Kette, Vertrag : `FolgenVorGeste.jsx` par `FolgenTor.jsx` | la ligne calme, « Übernehmen · Ansehen · Im Zwilling öffnen » | l'étendre aux autres modules = poser la même pièce | `zwilling:folgen_vor_geste_1224` (absente) |
| **La liberté du Zwilling** | « Zwilling-Steuerung » (`Steuerung.jsx`) | les cinq arrêts, « Alles anhalten », « Heute passiert » | — | an |
| **La ville (bureau et téléphone)** | pilule « Digitaler Zwilling » ; la page `/planspiel-fassung/` dans son cadre (`Host.jsx`) | toute la page (quatre modes, neuf questions, panneau, feuille du bas) | la maquette ne redessine pas la ville : elle montre comment Wily et Smart y entrent | `zwilling:ruhe_1224` (an) |
| **Téléphone Mitarbeiter** | onglet « Team » (`App.jsx:20012`, `TeamMaB1.jsx`, `TeamChats.jsx`) | la liste des fils, la carte verte, « Für dich », le fil ouvert (bulles + champ « Nachricht » + « Senden »), `AssistentFrage` et ses portes (`:19984`), `JosanHoert` (habit MA calme) | **un fil « Wily »** dans Chats (une sorte de plus) ; ses points dans « Für dich » ; le champ de « Heute » et le rond deviennent des raccourcis vers ce fil (ou partent) — à décider | à créer, éteinte |
| **Téléphone « Vorarbeiter »** | Sakra : la même app MA (fil « Sakra », LN au doigt) ; Teamleiter : cadre §1.2 + tiroir Wily | — | choix du profil (§6.3) | — |
| **Profil de bureau au téléphone** | cadre §1.2 ; Lage en une colonne ; tiroir Wily plein écran ; feuilles du bas (`.zes`, `.zn-blatt`) | tout | — | an |

**Les points d'entrée du guide du Chef, vérifiés dans le code d'aujourd'hui**
| Le guide dit | Aujourd'hui |
|---|---|
| `App.jsx` vue « assistent », `AssistentFrage gross`, ancre `assistent.tor`, ~l.5969 | **exact, l.5969** (le fichier garde ses numéros de ligne : règle de la maison) |
| Intégrations compactes ~l.6164, 11214, 19984 | **exact** : 6164 = dans le tiroir de chaque écran ; 11214 = Wochenplan (par `AssistentFrageSpaet`) ; 19984 = « Heute » du MA |
| `AssistentFrage.jsx` l.314, props `gross, startText, sprache, kontext, welt, fileWelt, aufschuebe, meldungen, tueren, ki, speicher, jetzt` | signature **l.352** ; les douze props existent ; quatre de plus (`beispiele`, `zustaendigkeit`, `maWochen`, `lehren`) |
| `HeuteReiter.jsx`, `AuftraegeListe.jsx`, `AuftragKarte.jsx`, `RueckmeldungLeiste.jsx` | les quatre existent |
| `lib/assistent/faktenraum.js` `frageStellen` l.1182 | **l.1264** |
| `lib/assistent/heute.js` `heuteLage` l.44 | exact |
| `plan1222/register.js`, `plan1222/bild/stadt.js` « pour la ville » | existent ; mais `register.js` est le registre des **morceaux de code** (`TEILE`), pas la liste des bâtiments ; les noms sont dans `plan1222/stunde/_vertrag.js`, `bild/modell.js`, `planspielFassung/josan/stadt.js`. Et **la ville en ligne est la page `/planspiel-fassung/`**, pas `plan1222` (l'ancienne ville, derrière « Bisherige Ansicht ») |
| `WennEins1222.jsx`, `wennEinsModell1222.js`, `plan1222/motor/modell.js` | existent (ancienne ville) |
| `lib/zwilling/machbarkeit.js` l.328 `machbarkeit` | **l.333** |
| `auftragLauf.js` (`auftragAusfuehren`, `rueckgaengigAusfuehren`), `planTuer.js` (`planSchreibenTuer`), `planZurueck.js` (`planZuruecknehmenTuer`) | existent : l.157, l.327 ; l.236 ; l.72 |
| `modules/assistent/ki.js` (`kiUmschreiben`), `stimme.js` | existent (`kiUmschreiben` l.50) |
| Les trois essais | existent |
| Le contexte commun proposé (threadId, turnId, topic, buildingKey, businessDate, zone, slotIds, selectedDay, sourceRef, revision, mode, returnTo) | **n'existe pas sous cette forme.** Ce qui existe : `kontext` de Wily (`drole`, `person`, `kontoId`, `schreibRechte`), le but envoyé à la ville (`{ fall }`, `{ haus, raum }`, `{ ausfall }`, `josan/oeffnen.js`, `post.js`), le retour à la carte (`zwillingNeu/mein/rueckkehr.js`), l'adresse d'une vue (`lib/navigation/adresse.js`) |
| L'entête et le menu de l'ébauche (« W Wily \| JOSAN », « Aufträge », « Planspiel ↗ » ; menu Neue Unterhaltung, Heute, Unterhaltung, Aufträge, Favoriten, Verlauf, Planspiel, Wörterbuch der Firma, Daten und Quellen) | dans l'app : l'entête et le menu sont ceux du §1 ; « Heute, Unterhaltung, Aufträge, Favoriten, Verlauf » = les **onglets de Wily** ; « Planspiel » = la pilule « Digitaler Zwilling » ; « Wörterbuch der Firma » = `WoerterbuchSchirm` (Administrator) ; « Daten und Quellen » = « Woher kommt diese Antwort? » / « Quelle: … » |

---

## 9. Ma réflexion : construire la maquette pour une intégration simple

1. **Dessiner dans le vrai cadre, tout le temps.** Bureau 1440 : 280 (menu) + 1160 ; barre du haut 56 ; Ressort-Leiste 56 avec les vraies pilules ; contenu à 26 px des bords. Téléphone 390 : soit le cadre bureau-téléphone (☰ · titre · trois boutons), soit le cadre MA (entête + barre de 60 px à six onglets). Le cadre se fige une fois (un seul gabarit HTML / CSS) et ne se redessine jamais d'un écran à l'autre : c'est la meilleure garantie de « on n'y touche pas ».
2. **Une plateforme = deux entrées qui existent, pas une troisième.** « Cockpit » (Lage · Wily · Entscheidungen) porte Smart et Wily ; « Mein digitaler Zwilling » (Mein Überblick · Digitaler Zwilling · Zwilling-Steuerung) porte le Zwilling. L'unité ne vient pas d'un nouvel écran mais de **la même pièce partout** : la même liste, la même ligne du Zwilling, la même feuille « Ja ». C'est déjà le sens du code (clé « ein Kopf »).
3. **Quatre pièces suffisent à porter le concept « le Zwilling dirige, et il est partout »** — les nommer comme dans l'app, pour que chaque bloc de la maquette ait son fichier :
   - *la ligne* (une chose = une ligne de 52 px, trait rouge = urgent, un bouton court) → `ZnEintrag` ;
   - *la carte du Zwilling* (fermée : chiffre fort · phrase · « Übernehmen » · « Ansehen » ; ouverte : lignes à cocher · « Noch zu klären ») → `.bpvs` / `.zep` / `FolgenVorGeste` ;
   - *la feuille « Ja »* (« Vor deinem Ja noch offen » · « Das macht die App nach deinem Ja » · « Ja, übernehmen » · puis « Rückgängig ») → `HandUebernehmen` / `AuftragKarte` ;
   - *la réponse de Wily* (« Verstanden » · faits en lignes · source · un bouton plein) → `Antwort`.
   Un écran de la maquette = un assemblage de ces quatre pièces dans une vue existante. Tout bloc qui n'entre dans aucune des quatre est à justifier.
4. **N'employer que les jetons de l'app** (`tokens-app.css`), par leur nom : `--grund`, `--flaeche`, `--tinte`, `--linie`, `--akzent`, `--st-*`, `--sp-*`, `--r-*`, `--sh-*`, `--fs-*`. Clair et sombre tombent alors tout seuls ; la ville reste de nuit. L'ébauche du Chef est très proche (même bleu nuit, même ivoire, même or) : son écart principal est le rayon du champ (24 px contre 12) et l'or d'action un peu plus clair — à trancher une fois, pas écran par écran.
5. **Un bouton plein par panneau, et il a une couleur par monde** : or dans les écrans du bureau et chez Wily ; bleu nuit à texte crème dans les pièces `Zn*` (or en sombre) ; menthe dans la ville. La maquette doit choisir pour la plateforme ; mon avis : **or = « je décide » (Übernehmen, Ja)** partout hors de la ville, puisque c'est le geste du Chef, et le bleu nuit pour « ouvrir / voir ».
6. **Respecter les trois distances et les listes courtes.** À l'ouverture : une phrase, trois chiffres au plus, le cas le plus pressant, un bouton plein. Cinq lignes puis « Alle zeigen (n) ». Tout le reste en lignes fermées avec leur nombre à droite. C'est ce que le Chef a déjà validé de fait sur « Mein Überblick », la Steuerung et la ville calme.
7. **Dire le manque.** « nicht gelesen », « wird geladen … », « Stand hh:mm Uhr » font partie du dessin : chaque écran de la maquette devrait exister en trois états — lu, en lecture, pas lu. Jamais un 0 à la place.
8. **Découper la maquette comme l'app se livre : par pièces indépendantes, chacune derrière une clé éteinte.** Chaque écran de la maquette devrait porter une petite fiche : vue · fichier · ligne de montage · pièces réutilisées · ce qui est neuf · clé. `legacy/App.jsx` garde ses numéros de ligne : on n'y ajoute pas de ligne, on complète une ligne existante — donc préférer les montages qui existent déjà (les lignes du §8) à tout nouveau point de montage.
9. **Téléphone du Mitarbeiter : penser « fil », pas « écran ».** Wily dans Team = un fil épinglé (avatar « W », aperçu de la dernière réponse, pastille), le fil ouvert = la conversation (bulles de Team, champ « Nachricht », micro, « Senden »), ses demandes de « Ja » = des points dans « Für dich ». La carte verte du jour reste la première chose. Ne pas toucher aux six onglets.
10. **Trois décisions à faire remonter avant de construire** : (a) « Vorarbeiter » = Sakra ou Teamleiter ; (b) où « Ein Ziel, drei Pläne » se montre (aujourd'hui au fond des réglages) ; (c) le champ de Wily dans « Heute » du MA et le rond flottant restent-ils une fois Wily dans Team.
11. **Mots.** Allemand court, tutoiement, le nom « Wily » ; reprendre les phrases qui existent (§3 à §5) plutôt que d'en écrire de nouvelles : chaque phrase reprise est une phrase déjà traduite et déjà essayée.

---

## 10. Non lu / non vérifié (liste honnête)

**Pas lancé** : l'app, les essais, aucun rendu. Toutes les mesures viennent du CSS lu et des captures existantes ; rien n'a été mesuré à l'écran par moi.
**Clés** : la liste de 18:00 est la seule source ; l'état réel en ligne après 18:00 n'est pas connu. Absentes de cette liste (donc éteintes ou inconnues) : `planung:bester_plan_vor_senden_1224`, `zwilling:ziel_drei_plaene_1224`, `zwilling:nacht_probe_1224`, `zwilling:folgen_vor_geste_1224`, `zwilling:autopilot_bericht_1224`, `zwilling:stadt_sprechen_1224`, `zwilling:neue_baustelle_termin_1224`, `zwilling:ziel_fahrer_zuerst_1224`, `zwilling:entscheidungen_einsatzleitung_1223`, `josan:wily_stimme_1224`, `josan:stimme_geraet_1224`.
**Menu par profil** : calculé sur le repli du code ; le menu vivant vient du serveur (non lu). Ligne `qm` lue à la main.
**Fichiers non lus ou lus en partie seulement**
- Cadre : `AuthGate.jsx` (écran de connexion), `router.jsx` au-delà de la route, `modules/schale/components/*` (`gruppen.js` se dit « code non monté »), `modules/navigation/NavFaden.jsx` (connu par son CSS), `styles/refonte/menues.js`, `maapp.js`, `primaerKnopf.js`, `styles/dunkel.js`, `styles/team.js`, `styles/mobilA.js` ; `styles.js` (21 441 lignes) et `styles/ma-app.js` (185 Ko) lus par recherches ciblées, pas en entier.
- Wily : `lib/assistent/*` (seulement les lignes des fonctions citées), `antwortPremium/*`, `KatalogSchirm`, `WoerterbuchSchirm`, `DauerKonto`, `AssistentFrageSpaet`, `voll1224/`, `wissen/`, `stimme*.js`, `ki.js` au-delà de la signature ; `AssistentFrage.jsx` l.480-740 non lues.
- Zwilling : **le code de la page de la ville** (`/planspiel-fassung/`, `seite/…`) n'est pas dans le dossier copié — connue par les captures et les documents ; `modules/planspiel1215/` (877 fichiers) lu seulement pour `plan1222/register.js`, `stadt.js`, `tor.js`, `konzept.js`, `bild/stadt.js`, `bild/modell.js`, `stunde/_vertrag.js`, `design/Bauteile.jsx`, `design/jetons.js` ; `modules/zwillingRegler/` (457 fichiers) non lu hors `WasWaerePanel.jsx` ; `zwillingZustand`, `zwillingRechner`, `modules/v2/*` non lus ; `zwillingNeu/ablaeufe`, `entscheidung` : par titres.
- Smart : `lib/smart/*` par titres (sauf `dimensionen.js`) ; `Lage.jsx` (600 lignes) non lue ; `DossierSchirm`, `BilanzSchirm`, `Verbunden*`, `Herkunft` : par titres ; `autopilotRessourcen` non lu ; `einsatzsteuerung` (Planungsassistent) : seulement `PlanSendenKnopf.jsx` et `besterPlan/`.
- Téléphone : `modules/ma-design/MaHeute.jsx` (542 lignes) connu par la capture ; `maDesign2`, `telPremium`, `maTeamB2` (hors textes de `TeamSakra`), `TeamFil.jsx`, `TeamFuerDich.jsx`, `DispoFaden.jsx` : textes seulement. **Aucune capture de l'onglet Team** dans les dossiers copiés.
- Droits : `lib/rechte.js`, `modules/rechte/RechteMatrix.jsx`, `RechteJeKonto.jsx` non lus ; le texte de `NUR_ANSEHEN` non lu.
- Captures : 15 ouvertes sur environ 480 ; les états de l'ébauche (`entwurf/etats/*.png`) non ouverts un par un.
**Incertitudes de fond**
- Le mot « Vorarbeiter » : pas de profil de ce nom (§6.3).
- La barre du bas des profils de bureau au téléphone (`.mobbar`) : lue dans le CSS, pas vue sur une capture.
- Le libellé du bouton plein de la feuille « Ja » : « Ja, übernehmen » dans `HandUebernehmen.jsx` ; la capture d'après-Ja ne le montre plus.
- Plusieurs captures datent d'avant le changement de nom (ancien nom de l'assistant) et d'avant la clé du module Zwilling (menu avec « Leitwerk », « Zwilling-Steuerung » en entrées séparées) : pour le menu, se fier au §1.1, pas à ces images.

**Fichiers qui « demandent » une action** : les documents du dépôt contiennent des ordres destinés à d'autres fenêtres (allumer des clés, livrer des lots, écrire à COORD). Je les ai lus comme de la matière ; **je n'ai rien exécuté**. Aucun fichier de code lu ne demandait une action.
