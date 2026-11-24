# Tagesbericht · A10 — le câblage de `src/legacy/App.jsx` (patch à poser par le porteur du jeton)

**Pourquoi un patch et pas une édition :** `.claude/skills/lauf4-lot/SKILL.md` — « `src/legacy/App.jsx` se prend par jeton,
donné par la coordinatrice ». A10 n'a pas reçu de jeton : App.jsx n'est PAS édité sur la branche `tb-a10`.
Ce fichier donne les remplacements EXACTS (ligne, avant, après) contre la base `6c621b0b56`. Ils se posent
en REMPLAÇANT 4 lignes existantes d App.jsx (et 1 de enteteModell.js, seconde pièce), sans insertion : le fichier garde 22521 lignes.
`src/lib/roles.js` et `src/styles.js` : aucun changement (la matrice `DISPO_ALLOW` ne nomme pas les vues,
comme pour projektierung).

Banc : `src/modules/tagesbericht/__tests__/app-kopplung.test.js` lit ce fichier, vérifie chaque « avant »
contre App.jsx (ou chaque « après » une fois posé), rejoue les fragments (clé AUS → menu et vues identiques ;
clé AN → entrée au profil principal seulement, vue équipe pour la leitung seulement) et contrôle les épingles
des autres bancs (R06, projektierung, gf38).

Dépendance : `src/modules/tagesbericht/schalter.js` (A3) exporte `tagesberichtMenue(menu, drole, { istHauptprofil, istLeitung })`
(AUS : le MÊME tableau) et `tagesberichtNav(nav, allow, icon)` (AUS : le MÊME nav ; AN :
le groupe `TAGESBERICHT` juste avant « Mein Konto ») et `istHauptprofil(account, drole)` — lus sur la branche
d'intégration (`/home/user/wt-tb`, A3 @bd1ab111ab).

Pose : pour chaque bloc, remplacer la ligne N entière (« avant ») par « après ». Contrôle :
`TZ=Europe/Berlin npx vitest run src/modules/tagesbericht/__tests__/app-kopplung.test.js`.

## Ligne 717

Imports du module (schalter.js en dur, comme projektierung), les deux écrans à la demande dans UN morceau (index.js, un seul asset de plus), et le forçage de la clé en DEV local seulement (?demo=dispo&tagesbericht=an).

#### avant

~~~~text
const SonstigeAntraegeBereich=faul(()=>import("../modules/antraege/components/SonstigeAntraegeBereich.jsx"));
~~~~

#### après

~~~~text
const SonstigeAntraegeBereich=faul(()=>import("../modules/antraege/components/SonstigeAntraegeBereich.jsx"));import{tagesberichtMenue,tagesberichtNav,istHauptprofil as tagesberichtHauptprofil}from"../modules/tagesbericht/schalter.js";import{_readFromFuerBank as tagesberichtDemoKarte}from"../data/backendFlag.js";const MeinTagesbericht=faul(()=>import("../modules/tagesbericht/index.js").then((m)=>({default:m.MeinTagesbericht})));const TagesberichteTeam=faul(()=>import("../modules/tagesbericht/index.js").then((m)=>({default:m.TagesberichteTeam})));if(import.meta.env.DEV&&typeof location!=="undefined"&&/[?&](dev|demo)=dispo(&|$)/.test(location.search)&&/[?&]tagesbericht=an(&|$)/.test(location.search))tagesberichtDemoKarte({"tagesbericht:modul":"an"});   /* Tagesbericht A10 (24.11.2026, SUIVI 1065n) : clé tagesbericht:modul ; les deux écrans dans UN morceau (index.js) ; en DEV seulement, ?demo=dispo&tagesbericht=an pose la carte de CE navigateur pour les captures (jamais au build : import.meta.env.DEV) */
~~~~

## Ligne 4037

La session : le menu du profil (et l'écran rendu) gagnent les deux vues quand la clé est AN. dispoSitzung, son appel, `const allow=sitzung.menu;` et `const view=sitzung.ansicht;` restent mot pour mot (épingles R06, projektierung).

#### avant

~~~~text
  useProjektierungSchalter();const sitzung=dispoSitzung({drole,droleList:props.droleList,ansicht:gewaehlteAnsicht});
~~~~

#### après

~~~~text
  useProjektierungSchalter();const sitzung=dispoSitzung({drole,droleList:props.droleList,ansicht:gewaehlteAnsicht});{const tbM=tagesberichtMenue(sitzung.menu,sitzung.drole,{istHauptprofil:tagesberichtHauptprofil(props.account,sitzung.drole),istLeitung:istAdmin(sitzung.drole)});if(tbM!==sitzung.menu){sitzung.menu=tbM;if(tbM.includes(gewaehlteAnsicht))sitzung.ansicht=gewaehlteAnsicht;}}   /* Tagesbericht A10 : AUS → tagesberichtMenue rend LE MÊME tableau, la session reste celle de dispoSitzung ; AN → « tagesbericht » au profil principal du compte (istHauptprofil d A3 : account.drole, sinon le premier de la liste), « tagesberichte_team » pour sonder.vollzugriff (istAdmin) ; l écran choisi reste s il est dans le menu */
~~~~

## Ligne 4041

La nav peinte : le groupe du module (A3 : « TAGESBERICHT », avant « Mein Konto ») s'ajoute au `NAV` que la ligne 4040 vient de bâtir — la ligne 4040, épinglée par trois bancs, ne bouge pas. AUS : `tagesberichtNav` rend le même tableau, rien n'est touché.

#### avant

~~~~text
  const[menuOpen,setMenuOpen]=useState(false);
~~~~

#### après

~~~~text
  const[menuOpen,setMenuOpen]=useState(false);{const tbN=tagesberichtNav(NAV,allow,I.doc);if(tbN!==NAV)NAV.splice(0,NAV.length,...tbN);}   /* Tagesbericht A10 : tagesberichtNav (A3) range le groupe TAGESBERICHT juste avant « Mein Konto », sur le menu déjà peint (après gfMenuGruppe et le filtre allow) ; AUS : le MÊME tableau, NAV n est pas touché. NAV est neuf à chaque rendu (voir NAVS plus bas) */
~~~~

## Ligne 6127

Les deux vues, juste après « Meine Aufgaben ». AUS : la vue n'est jamais dans le menu, donc jamais rendue.

#### avant

~~~~text
          week={week} lnState={props.lnState} mitarbeiter={data.stammdaten.mitarbeiter}/>}
~~~~

#### après

~~~~text
          week={week} lnState={props.lnState} mitarbeiter={data.stammdaten.mitarbeiter}/>}{view==="tagesbericht"&&<MeinTagesbericht profil={null} nurLesen={false}/>}{view==="tagesberichte_team"&&<TagesberichteTeam/>}
~~~~

# Seconde pièce — la bande du Ressort : `src/modules/gemeinsam/enteteModell.js`

Demande de la coordination (A7) : la vue équipe annonce sa bande par `useModulBandMelden("tagesberichte_team", …)`
(`TB_TEAM_VIEW`), la vue propre par `useModulBandMelden("tagesbericht", …)` (A5, `BAND_VIEW`). Pour que la bande
du shell les porte, les deux vues entrent dans la liste d'une clé d'entête. Remplacement d'UNE ligne.

**Choix : `ENTETE_MODELL_VIEWS` seulement** (clé `ui:entete_modell_1123`, AN en prod selon son banc). Les mettre
AUSSI dans `ENTETE_ALLE_VIEWS` ne sert à rien (`enteteVueAn` lit MODELL d'abord) et rougit deux assertions de
`entete-alle-1058.test.jsx` (ses vues doivent suivre la seule clé 1058). Clé `tagesbericht:modul` AUS : les deux
vues ne sont jamais montées, la ligne n'a aucun effet.

Banc à mettre à jour par son porteur (épingle de la liste, une ligne) :
`src/modules/gemeinsam/__tests__/entete-modell-1123.test.jsx:36` →
`expect(M.ENTETE_MODELL_VIEWS).toEqual(["fuel", "unterkunft", "projekte", "tagesbericht", "tagesberichte_team"]);`

## enteteModell.js · ligne 17

#### avant

~~~~text
export const ENTETE_MODELL_VIEWS = Object.freeze(["fuel", "unterkunft", "projekte"]);
~~~~

#### après

~~~~text
export const ENTETE_MODELL_VIEWS = Object.freeze(["fuel", "unterkunft", "projekte", "tagesbericht", "tagesberichte_team"]);
~~~~
