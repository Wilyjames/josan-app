# Tagesbericht · A12 — le complément du câblage pour « Tagesbericht · Stand » (lot 5, patch à poser par le porteur du jeton)

**Ordre direct du propriétaire (24.11.2026)** : le Qualitätsmanager voit qui n'est pas à jour de son Tagesbericht et lui
envoie un rappel par le Team. **Pourquoi un patch :** `src/legacy/App.jsx` se prend par jeton
(`.claude/skills/lauf4-lot/SKILL.md`) ; A12 n'en a pas. App.jsx n'est PAS édité sur `tb-a12`.

**Ce complément se pose APRÈS `docs/tagesbericht/A10-APP-PATCH.md`** : chaque « avant » ci-dessous est l'« après »
d'A10 pour la même ligne, mot pour mot ; on REMPLACE la ligne entière, sans insertion (le fichier garde son nombre de
lignes). La ligne 4041 d'A10 ne change pas : `tagesberichtNav` (schalter.js) range lui-même l'entrée
« Tagesbericht · Stand » dans le groupe TAGESBERICHT quand la vue est dans `allow` et que les deux clés sont "an".
`src/lib/roles.js` et `src/styles.js` : aucun changement (la vue n'entre pas dans `DISPO_ALLOW`).

Dépendances (toutes sur `tb-a12`) : `src/modules/tagesbericht/schalter.js` exporte `darfTagesberichtStand(drole)`
(sonder.vollzugriff via `istAdmin`, sinon `rechtOderStandard("sonder.tagesbericht_stand", drole, ["master","chefin","qm"])`) et
`tagesberichtMenue(menu, drole, { istHauptprofil, istLeitung, darfStand })` (une clé absente : LE MÊME tableau) ;
`src/modules/tagesbericht/components/ErfassungsStand.jsx` (export par défaut ; `konto` = l'expéditeur du message Team).

Contrôle : `TZ=Europe/Berlin npx vitest run src/modules/tagesbericht/__tests__/erfassungs-stand.test.jsx` (⑤ : chaque
« avant » = l'« après » d'A10, et rien d'autre ne change sur la ligne).

## Ligne 717

Les imports : `darfTagesberichtStand` (nommé `tagesberichtStandDarf`) ; l'écran Stand à la demande, dans son propre morceau (il n'entre pas dans index.js, qui est à A10) ; la carte locale de démo (DEV seulement) pose aussi `tagesbericht:erinnerung`.

#### avant

~~~~text
const SonstigeAntraegeBereich=faul(()=>import("../modules/antraege/components/SonstigeAntraegeBereich.jsx"));import{tagesberichtMenue,tagesberichtNav,istHauptprofil as tagesberichtHauptprofil,useTagesberichtSchalter}from"../modules/tagesbericht/schalter.js";import{_readFromFuerBank as tagesberichtDemoKarte}from"../data/backendFlag.js";const MeinTagesbericht=faul(()=>import("../modules/tagesbericht/index.js").then((m)=>({default:m.MeinTagesbericht})));const TagesberichteTeam=faul(()=>import("../modules/tagesbericht/index.js").then((m)=>({default:m.TagesberichteTeam})));if(import.meta.env.DEV&&typeof location!=="undefined"&&/[?&](dev|demo)=dispo(&|$)/.test(location.search)&&/[?&]tagesbericht=an(&|$)/.test(location.search))tagesberichtDemoKarte({"tagesbericht:modul":"an"});   /* Tagesbericht A10 (24.11.2026, SUIVI 1065n) : clé tagesbericht:modul ; les deux écrans dans UN morceau (index.js) ; en DEV seulement, ?demo=dispo&tagesbericht=an pose la carte de CE navigateur pour les captures (jamais au build : import.meta.env.DEV) */
~~~~

#### après

~~~~text
const SonstigeAntraegeBereich=faul(()=>import("../modules/antraege/components/SonstigeAntraegeBereich.jsx"));import{tagesberichtMenue,tagesberichtNav,istHauptprofil as tagesberichtHauptprofil,useTagesberichtSchalter,darfTagesberichtStand as tagesberichtStandDarf}from"../modules/tagesbericht/schalter.js";import{_readFromFuerBank as tagesberichtDemoKarte}from"../data/backendFlag.js";const MeinTagesbericht=faul(()=>import("../modules/tagesbericht/index.js").then((m)=>({default:m.MeinTagesbericht})));const TagesberichteTeam=faul(()=>import("../modules/tagesbericht/index.js").then((m)=>({default:m.TagesberichteTeam})));const TagesberichtStand=faul(()=>import("../modules/tagesbericht/components/ErfassungsStand.jsx"));if(import.meta.env.DEV&&typeof location!=="undefined"&&/[?&](dev|demo)=dispo(&|$)/.test(location.search)&&/[?&]tagesbericht=an(&|$)/.test(location.search))tagesberichtDemoKarte({"tagesbericht:modul":"an","tagesbericht:erinnerung":"an"});   /* Tagesbericht A10 (24.11.2026, SUIVI 1065n) : clé tagesbericht:modul ; les deux écrans dans UN morceau (index.js) ; en DEV seulement, ?demo=dispo&tagesbericht=an pose la carte de CE navigateur pour les captures (jamais au build : import.meta.env.DEV) ; A12 (lot 5) : darfTagesberichtStand, l écran Stand dans son morceau, et la clé tagesbericht:erinnerung de la même carte locale */
~~~~

## Ligne 4037

Le menu du profil gagne « tagesbericht_stand » pour le QM et la leitung, seulement sous les deux clés (schalter.js). Le reste de la ligne d'A10 est mot pour mot.

#### avant

~~~~text
  useTagesberichtSchalter();useProjektierungSchalter();const sitzung=dispoSitzung({drole,droleList:props.droleList,ansicht:gewaehlteAnsicht});{const tbM=tagesberichtMenue(sitzung.menu,sitzung.drole,{istHauptprofil:tagesberichtHauptprofil(props.account,sitzung.drole),istLeitung:istAdmin(sitzung.drole)});if(tbM!==sitzung.menu){sitzung.menu=tbM;if(tbM.includes(gewaehlteAnsicht))sitzung.ansicht=gewaehlteAnsicht;}}   /* Tagesbericht A10 : AUS → tagesberichtMenue rend LE MÊME tableau, la session reste celle de dispoSitzung ; AN → « tagesbericht » au profil principal du compte (istHauptprofil d A3 : account.drole, sinon le premier de la liste), « tagesberichte_team » pour sonder.vollzugriff (istAdmin) ; l écran choisi reste s il est dans le menu */
~~~~

#### après

~~~~text
  useTagesberichtSchalter();useProjektierungSchalter();const sitzung=dispoSitzung({drole,droleList:props.droleList,ansicht:gewaehlteAnsicht});{const tbM=tagesberichtMenue(sitzung.menu,sitzung.drole,{istHauptprofil:tagesberichtHauptprofil(props.account,sitzung.drole),istLeitung:istAdmin(sitzung.drole),darfStand:tagesberichtStandDarf(sitzung.drole)});if(tbM!==sitzung.menu){sitzung.menu=tbM;if(tbM.includes(gewaehlteAnsicht))sitzung.ansicht=gewaehlteAnsicht;}}   /* Tagesbericht A10 : AUS → tagesberichtMenue rend LE MÊME tableau, la session reste celle de dispoSitzung ; AN → « tagesbericht » au profil principal du compte (istHauptprofil d A3 : account.drole, sinon le premier de la liste), « tagesberichte_team » pour sonder.vollzugriff (istAdmin) ; l écran choisi reste s il est dans le menu ; A12 (lot 5) : « tagesbericht_stand » pour sonder.tagesbericht_stand (QM, GF) et sonder.vollzugriff, sous tagesbericht:modul ET tagesbericht:erinnerung — l une absente : le même tableau */
~~~~

## Ligne 6127

La vue, juste après les deux vues d'A10. AUS : la vue n'est jamais dans le menu, donc jamais rendue.

#### avant

~~~~text
          week={week} lnState={props.lnState} mitarbeiter={data.stammdaten.mitarbeiter}/>}{view==="tagesbericht"&&<MeinTagesbericht profil={null} nurLesen={false}/>}{view==="tagesberichte_team"&&<TagesberichteTeam/>}
~~~~

#### après

~~~~text
          week={week} lnState={props.lnState} mitarbeiter={data.stammdaten.mitarbeiter}/>}{view==="tagesbericht"&&<MeinTagesbericht profil={null} nurLesen={false}/>}{view==="tagesberichte_team"&&<TagesberichteTeam/>}{view==="tagesbericht_stand"&&<TagesberichtStand konto={props.account}/>}
~~~~

# Seconde pièce — la bande du Ressort : `src/modules/gemeinsam/enteteModell.js`

La vue s'annonce à la bande par `useModulBandMelden("tagesbericht_stand", …)` (titre « Tagesbericht · Stand », Ressort de
repli `tagesbericht`) ; elle entre dans la même liste qu'A10, **`ENTETE_ALLE_VIEWS`** (clé `ui:entete_alle_1123`).
Tant que 1058 n'est pas allumée, l'écran montre sa ligne de titre de repli. Banc à mettre à jour par son porteur :
`src/modules/gemeinsam/__tests__/entete-alle-1058.test.jsx:27` — la liste attendue gagne `"tagesbericht_stand"` après
`"tagesberichte_team"`.

## enteteModell.js · ligne 25

Remplacement d'UNE ligne (l'« après » d'A10).

#### avant

~~~~text
export const ENTETE_ALLE_VIEWS = Object.freeze(["material", "matverfolgung", "fahrgemeinschaft", "msgs", "ln", "projektierung", "lage", "tagesbericht", "tagesberichte_team"]);
~~~~

#### après

~~~~text
export const ENTETE_ALLE_VIEWS = Object.freeze(["material", "matverfolgung", "fahrgemeinschaft", "msgs", "ln", "projektierung", "lage", "tagesbericht", "tagesberichte_team", "tagesbericht_stand"]);
~~~~

# Pour A7 (TagesberichteTeam.jsx, à lui seul) — l'onglet « Stand » de la leitung (optionnel)

A12 ne touche pas ce fichier. Si la Geschäftsführung doit aussi trouver le stand dans ses onglets, A7 pose :

~~~~text
import ErfassungsStand from "./ErfassungsStand.jsx";
  { key: "stand", label: "Stand" },                                          // dans REITER, après « lesen »
  { id: "stand", icon: "doc", titel: "Stand", unter: "Wer ist mit dem Tagesbericht nicht auf dem Laufenden?", segs: ["stand"] },   // dans TB_BEREICHE
        {reiter === "stand" && <ErfassungsStand heute={heute} bandMelden={false} />}
~~~~

(la dernière ligne dans le `tabpanel`, après `reiter === "lesen"` ; la période de l'onglet est celle de l'écran Stand :
Woche · Monat · 30 Tage — la `nav.tb-navi` d'A7 se masque pour cet onglet comme pour « stamm » : `reiter !== "stamm" && reiter !== "stand"`).
Le serveur juge de toute façon : sans les deux clés, l'onglet affiche le refus 42501.
