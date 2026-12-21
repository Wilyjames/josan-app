# Tagesbericht · A10 — le câblage de `src/legacy/App.jsx` (patch à poser par le porteur du jeton)

**Pourquoi un patch et pas une édition :** `.claude/skills/lauf4-lot/SKILL.md` — « `src/legacy/App.jsx` se prend par jeton,
donné par la coordinatrice ». A10 n'a pas reçu de jeton : App.jsx n'est PAS édité sur la branche `tb-a10`.
Ce fichier donne les remplacements EXACTS (ligne, avant, après) contre la base `6c621b0b56`. Ils se posent
en REMPLAÇANT 4 lignes existantes d App.jsx (et 1 de enteteModell.js, seconde pièce), sans insertion : le fichier garde 22520 lignes (wc -l / awk NR).
`src/lib/roles.js` et `src/styles.js` : aucun changement (la matrice `DISPO_ALLOW` ne nomme pas les vues,
comme pour projektierung).

Banc : `src/modules/tagesbericht/__tests__/app-kopplung.test.js` lit ce fichier, vérifie chaque « avant »
contre App.jsx (ou chaque « après » une fois posé), rejoue les fragments (clé AUS → menu et vues identiques ;
clé AN → entrée au profil principal seulement, vue équipe pour la leitung seulement) et contrôle les épingles
des autres bancs (R06, projektierung, gf38).

Dépendance : `src/modules/tagesbericht/schalter.js` (A3) exporte `tagesberichtMenue(menu, drole, { istHauptprofil, istLeitung })`
(AUS : le MÊME tableau), `useTagesberichtSchalter()` (à venir chez A3 : le patch ne se pose qu'APRÈS cet export, sinon l'appel tombe sur `undefined`) et `tagesberichtNav(nav, allow, icon)` (AUS : le MÊME nav ; AN :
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
const SonstigeAntraegeBereich=faul(()=>import("../modules/antraege/components/SonstigeAntraegeBereich.jsx"));import{tagesberichtMenue,tagesberichtNav,istHauptprofil as tagesberichtHauptprofil,useTagesberichtSchalter}from"../modules/tagesbericht/schalter.js";import{_readFromFuerBank as tagesberichtDemoKarte}from"../data/backendFlag.js";const MeinTagesbericht=faul(()=>import("../modules/tagesbericht/index.js").then((m)=>({default:m.MeinTagesbericht})));const TagesberichteTeam=faul(()=>import("../modules/tagesbericht/index.js").then((m)=>({default:m.TagesberichteTeam})));if(import.meta.env.DEV&&typeof location!=="undefined"&&/[?&](dev|demo)=dispo(&|$)/.test(location.search)&&/[?&]tagesbericht=an(&|$)/.test(location.search))tagesberichtDemoKarte({"tagesbericht:modul":"an"});   /* Tagesbericht A10 (24.11.2026, SUIVI 1065n) : clé tagesbericht:modul ; les deux écrans dans UN morceau (index.js) ; en DEV seulement, ?demo=dispo&tagesbericht=an pose la carte de CE navigateur pour les captures (jamais au build : import.meta.env.DEV) */
~~~~

## Ligne 4037

La session : `useTagesberichtSchalter()` (A3, abonnement à la clé, comme `useProjektierungSchalter()`) en tête de ligne, puis le menu du profil (et l'écran rendu) gagnent les deux vues quand la clé est AN. dispoSitzung, son appel, `const allow=sitzung.menu;` et `const view=sitzung.ansicht;` restent mot pour mot (épingles R06, projektierung).

#### avant

~~~~text
  useProjektierungSchalter();const sitzung=dispoSitzung({drole,droleList:props.droleList,ansicht:gewaehlteAnsicht});
~~~~

#### après

~~~~text
  useTagesberichtSchalter();useProjektierungSchalter();const sitzung=dispoSitzung({drole,droleList:props.droleList,ansicht:gewaehlteAnsicht});{const tbM=tagesberichtMenue(sitzung.menu,sitzung.drole,{istHauptprofil:tagesberichtHauptprofil(props.account,sitzung.drole),istLeitung:istAdmin(sitzung.drole)});if(tbM!==sitzung.menu){sitzung.menu=tbM;if(tbM.includes(gewaehlteAnsicht))sitzung.ansicht=gewaehlteAnsicht;}}   /* Tagesbericht A10 : AUS → tagesberichtMenue rend LE MÊME tableau, la session reste celle de dispoSitzung ; AN → « tagesbericht » au profil principal du compte (istHauptprofil d A3 : account.drole, sinon le premier de la liste), « tagesberichte_team » pour sonder.vollzugriff (istAdmin) ; l écran choisi reste s il est dans le menu */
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

Demande de la coordination (A7, relecture TB.2) : la vue équipe annonce sa bande par `useModulBandMelden("tagesberichte_team", …)`
(`TB_TEAM_VIEW`), la vue propre par `useModulBandMelden("tagesbericht", …)` (A5, `BAND_VIEW`), chacune avec son Ressort de
repli (`zentrale`). Pour que la bande du shell les porte, `enteteVueAn(view)` doit être vrai : les deux vues entrent dans
**`ENTETE_ALLE_VIEWS`** (clé `ui:entete_alle_1123`, n°1058, la famille « les autres écrans »). Remplacement d'UNE ligne.

**Tranché par banc** (`app-kopplung.test.js` ④bis, module posé dans une copie, cartes réelles par `_readFromFuerBank`) :

| carte | MODELL seul (patch d'avant) | **ALLE seul (ce patch)** | les deux listes |
|---|---|---|---|
| ni 1055 ni 1058 | faux | faux | faux |
| 1055 an, 1058 absente (prod d'aujourd'hui) | vrai | faux | vrai |
| 1055 absente, 1058 an | **faux** | vrai | faux |
| 1055 an, 1058 an | vrai | vrai | vrai |

TB.2 a raison : sous `ui:entete_alle_1123` = an, MODELL seul laisse `enteteVueAn` faux (l'écran garde son titre et ses
onglets). MODELL est la clé des trois vues de n°1055 (son banc et sa fiche les nomment) ; les deux listes à la fois
feraient suivre la clé 1055 (lue d'abord) et rougiraient les boucles de `entete-alle-1058` (l. 29 et 34). Conséquence
à la pose : tant que 1058 n'est pas allumée, les deux écrans montrent leur entête de repli (A5, A7) — l'écran
d'aujourd'hui de la famille 1058 ; ils passent à la bande avec 1058.

Banc à mettre à jour par son porteur (une assertion, la seule qui épingle la liste ; les boucles l. 29 et 34 restent
vraies telles quelles) : `src/modules/gemeinsam/__tests__/entete-alle-1058.test.jsx:27`

~~~~text
    expect(M.ENTETE_ALLE_VIEWS).toEqual(["material", "matverfolgung", "fahrgemeinschaft", "msgs", "ln", "projektierung", "lage"]);
~~~~

devient

~~~~text
    expect(M.ENTETE_ALLE_VIEWS).toEqual(["material", "matverfolgung", "fahrgemeinschaft", "msgs", "ln", "projektierung", "lage", "tagesbericht", "tagesberichte_team"]);
~~~~

`entete-modell-1123.test.jsx` ne change pas.

## enteteModell.js · ligne 25

#### avant

~~~~text
export const ENTETE_ALLE_VIEWS = Object.freeze(["material", "matverfolgung", "fahrgemeinschaft", "msgs", "ln", "projektierung", "lage"]);
~~~~

#### après

~~~~text
export const ENTETE_ALLE_VIEWS = Object.freeze(["material", "matverfolgung", "fahrgemeinschaft", "msgs", "ln", "projektierung", "lage", "tagesbericht", "tagesberichte_team"]);
~~~~

# Troisième pièce — le départ voulu : `src/AuthGate.jsx` (TB.2 N2 DSGVO, A4)

Décision TB.2 (N2) : SEUL un départ VOULU (clic sur « Abmelden ») efface les brouillons locaux du Tagesbericht
(`src/modules/tagesbericht/entwurfAblage.js`, clés `tagesbericht:entwurf:*`). Une session EXPIRÉE (SIGNED_OUT subi,
`josan:sitzung-tot` / 401) les GARDE : la personne ne perd pas ce qu elle a écrit. La purge à 14 jours et la règle
« jamais le brouillon d un autre profil » s appliquent toujours (entwurfAblage.js : `entwurfLesen`,
`entwuerfeAufraeumen` au montage du TagEditor et quand un autre compte se connecte). Le module ne sait pas si un
SIGNED_OUT est voulu ; AuthGate, si : `signOut()` ne court que sur un clic « Abmelden ». AuthGate appelle donc
`alleEntwuerfeLoeschen()` (efface les seuls brouillons du Tagesbericht, rien d autre) juste après `kopfBasisVergessen();`
dans `signOut()` (ligne 921), là où il oublie déjà le miroir et les valeurs du compte au départ voulu. La branche
`SIGNED_OUT` (ligne 423) et `beiSitzungTot` (ligne 450) NE CHANGENT PAS. Deux lignes REMPLACÉES, aucune insertion ;
le fichier garde 1247 lignes (wc -l / awk NR).

Hors patch, dit : la sortie de fin de changement de mot de passe (`setNewPassword`, ligne ~996, `signOut({ scope: "global" })`)
arme aussi `abmeldungGewollt` mais ne passe pas par `signOut()` : elle n efface pas les brouillons (la fiche TB.2
ne nomme que la ligne 921) ; ils restent soumis aux 14 jours et à la règle de l autre profil.

Bancs qui lisent ces lignes : `src/__tests__/hotfix-1115-wochenplan-schnell/s17-tetes-de-documents-base-sur-appareil.test.js:125`
compte `spiegelVergessen(); kontoWerteVergessen(); kopfBasisVergessen();` (4 fois) — l ajout vient APRÈS, le compte ne
bouge pas ; `src/__tests__/audit-business-0911/g32-spiegel-beim-erlittenen-abgang.test.js:49` lit le début de la ligne 921,
qui ne change pas.

## AuthGate.jsx · ligne 54

L import, collé en fin de la ligne d import de `kopfBasisVergessen` (aucune insertion).

#### avant

~~~~text
import { abmeldeGrundNehmen, abmeldeGrundSetzen } from "./lib/abmeldeGrund.js"; import { sitzungStartTor } from "./lib/sitzungStartTor.js"; import { kopfBasisVergessen } from "./lib/dokument/kopfBasisGeraet.js";
~~~~

#### après

~~~~text
import { abmeldeGrundNehmen, abmeldeGrundSetzen } from "./lib/abmeldeGrund.js"; import { sitzungStartTor } from "./lib/sitzungStartTor.js"; import { kopfBasisVergessen } from "./lib/dokument/kopfBasisGeraet.js"; import { alleEntwuerfeLoeschen } from "./modules/tagesbericht/entwurfAblage.js";   /* Tagesbericht A10 (TB.2 N2, A4) : les brouillons locaux du Tagesbericht partent au seul départ VOULU (signOut, clic sur Abmelden) ; une session expirée (SIGNED_OUT subi, 401) les garde */
~~~~

## AuthGate.jsx · ligne 921

`signOut()` (le clic « Abmelden », départ voulu) : la purge juste après `kopfBasisVergessen();`, sur la même ligne.

#### avant

~~~~text
    if (abmeldeFehler) absichtFallenLassen(abmeldungGewollt); spiegelVergessen(); kontoWerteVergessen(); kopfBasisVergessen();   // SIM5 X14 — le miroir du serveur part avec son lecteur, APRÈS la sortie d'authentification : la fenêtre du n°338 (683/700) ne bouge pas
~~~~

#### après

~~~~text
    if (abmeldeFehler) absichtFallenLassen(abmeldungGewollt); spiegelVergessen(); kontoWerteVergessen(); kopfBasisVergessen(); alleEntwuerfeLoeschen();   // SIM5 X14 — le miroir du serveur part avec son lecteur, APRÈS la sortie d'authentification : la fenêtre du n°338 (683/700) ne bouge pas
~~~~
