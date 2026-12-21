// ============================================================
//  n°297 — LE MOT DISAIT « ABMELDEN » ET NE DÉCONNECTAIT PERSONNE.
//
//  MESURÉ EN PRODUCTION le 20.08 (chunk `index-CC1A6IK4.js`), profil
//  `chefin`, groupe de navigation « Mitarbeiter-Ansicht › » → sujet
//  `T4-MA-STORNO`. Ce n'est pas une lecture de code : le geste a été joué.
//
//   AVANT  · en-tête = `T4-MA-STORNO`, aucune sidebar Dispo (`.mvs-grp`
//            absent), `josan_drole` = `chefin`, `sb-…-auth-token` présent
//            (1921 caractères) ;
//          · l'en-tête ne porte que QUATRE boutons — `Suchen`,
//            `Hell / Dunkel`, `Benachrichtigungen`, et un seul bouton de
//            sortie : `title="Abmelden"`, texte VIDE (icône seule), dont
//            le SVG est la porte + la flèche sortante
//              `M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4`
//              `M16 17l5-5-5-5M21 12H9`
//            — le mot ET le dessin annoncent tous deux une déconnexion ;
//   GESTE  · un clic sur ce bouton, et rien d'autre ;
//   APRÈS  · en-tête = `Zahlen-Cockpit`, sidebar Dispo REVENUE,
//            `josan_drole` toujours `chefin`, `sb-…-auth-token` toujours
//            là et de la MÊME longueur (1921), aucun champ mot de passe,
//            aucun toast.
//
//  Personne n'a été déconnecté. Le bouton a rendu la main à la
//  Disposition — ce qui est le bon ACTE ; c'est son NOM qui était faux.
//
//  LA CAUSE — famille (ii), UNE VALEUR QUE PERSONNE NE RELIT.
//  Le composant `MA` sert deux écrans et un seul drapeau les sépare :
//    · `screen==="ma"`      → `onHome` = déconnexion réelle (App l. 1048) ;
//    · `screen==="dispo"` + `viewAsMa` → `onHome` = `setViewAsMa(null)`,
//      un RETOUR (App l. 1036), et le drapeau `viewAs` est passé (l. 1035).
//  Ce drapeau était bien LU ailleurs — `MaProfil` s'en sert pour masquer
//  « BENACHRICHTIGUNGEN » et « Passwort ändern » (App l. 9600/9603). Il
//  n'était pas lu au seul endroit où il change le SENS d'une commande :
//  l'unique porte de sortie de l'écran.
//
//  CONSÉQUENCE MESURABLE, DANS LES DEUX SENS. Celui qui veut vraiment se
//  déconnecter depuis cette vue presse un bouton qui ne le fait pas ; et
//  celui qui veut seulement revenir hésite devant un bouton qui annonce
//  qu'il va perdre sa session. Un seul bouton, deux malentendus.
//
//  LE SOLL N'EST PAS TIRÉ DU CODE CORRIGÉ. Il vient :
//   · de la mesure ci-dessus — l'acte réel est un RETOUR ;
//   · de la CONVENTION DE L'APPLICATION pour nommer cette destination :
//     « Disposition » est le mot de l'app elle-même (onglet de connexion
//     App l. 1112, section du tiroir l. 1244) ;
//   · de la convention de l'app pour un retour : `tt("Zurück zur Liste")`
//     existe déjà (App l. 5337) — même tournure, même verbe.
//  AUCUNE RÈGLE MÉTIER N'EST INVENTÉE : ni droit, ni euro, ni statut ne
//  bouge. `onHome` n'est pas touché — seul le nom de l'acte devient vrai.
//
//  BALAYAGE DE FAMILLE — le motif structurel : un libellé FIXE sur une
//  commande dont l'acte DÉPEND du mode. Quatre commandes portent
//  `I.logout` + « Abmelden » (App l. 1232 `ProfilWahl`, l. 1544 tiroir
//  Dispo, l. 1578 en-tête Dispo, l. 8575 en-tête `MA`). Les trois
//  premières sont montées dans des composants dont `onHome` est TOUJOURS
//  la déconnexion réelle (App l. 1038, 1046) : leur mot est juste. La
//  quatrième est la seule à double sens. Une occurrence, et elle est ici.
//
//  DEUX ÉTAGES + l'étage ÉCRAN, là où le défaut vit :
//   UNIT  — la règle par la surface exportée de `lib/roles.js`.
//   ÉCRAN — le dépôt n'a NI jsdom NI testing-library : l'en-tête ne se
//           rend pas au banc. Le manque est donc prouvé sur la SOURCE,
//           comme `n°291`, `n°288` et `n°261` — un banc qui ne testerait
//           que la règle laisserait le défaut revenir intact, puisque
//           l'acte, lui, était déjà juste.
//   KETTE — les vrais modules voisins, dans les DEUX sens :
//           · AMONT `legacy/App.jsx` → `lib/roles.js` : l'écran appelle
//             vraiment la règle, et les deux montages lui tendent
//             vraiment le drapeau et l'acte mesurés ;
//           · AVAL  `lib/roles.js` → `i18n.js` : le mot produit par la
//             règle traverse le vrai traducteur et revient traduit dans
//             les cinq langues — et dans AUCUNE il ne se confond avec
//             le mot de la déconnexion.
// ============================================================
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { bisElementende } from "../../__tests__/_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { ttFor } from "../../i18n.js";
import { maAnsichtAustritt } from "../roles.js";

const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
const LANGUES = ["fr", "en", "tr", "pl", "ro"];

/** Le pictogramme mesuré à l'écran le 20.08 — la porte et la flèche qui SORT. */
const SVG_LOGOUT = 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4';

// ============================================================
//  UNIT — la règle, par la surface exportée
// ============================================================
describe("n297 UNIT — la sortie de la vue Mitarbeiter nomme l'acte qu'elle accomplit", () => {
  it("① en `viewAs`, l'acte est un RETOUR — et le mot le dit", () => {
    const a = maAnsichtAustritt(true);
    expect(a.art).toBe("zurueck");
    expect(a.titel).toBe("Zurück zur Disposition");
    expect(a.ikone).toBe("zurueck");
  });

  it("② hors `viewAs`, c'est sa propre session — le mot reste « Abmelden »", () => {
    const a = maAnsichtAustritt(false);
    expect(a.art).toBe("abmelden");
    expect(a.titel).toBe("Abmelden");
    expect(a.ikone).toBe("logout");
  });

  it("③ DIFFÉRENTIEL — le mot ET le dessin changent avec le drapeau, pas seulement l'un des deux", () => {
    const vue = maAnsichtAustritt(true);
    const soi = maAnsichtAustritt(false);
    expect(vue.titel).not.toBe(soi.titel);
    expect(vue.ikone).not.toBe(soi.ikone);
    expect(vue.art).not.toBe(soi.art);
  });

  it("④ le mot du retour ne contient JAMAIS celui de la déconnexion — c'est là qu'était le défaut", () => {
    expect(maAnsichtAustritt(true).titel).not.toMatch(/Abmelden/i);
    expect(maAnsichtAustritt(true).titel).toMatch(/Disposition/);
  });

  it("⑤ un drapeau absent/indéfini vaut « c'est sa propre session » — le repli ne ment pas non plus", () => {
    for (const rien of [undefined, null, false, 0, ""]) {
      expect(maAnsichtAustritt(rien).art).toBe("abmelden");
    }
  });
});

// ============================================================
//  ÉCRAN — sur la source : le défaut vivait là, pas dans la règle
// ============================================================
describe("n297 ÉCRAN — l'en-tête de `MA` lit le drapeau qui décide de son acte", () => {
  /** L'en-tête de `MA` : de l'avatar du salarié à la fermeture du `<header>`. */
  const enTeteMA = (() => {
    const i = APP.indexOf('<Avatar id={me?.id} name={name} size={36}/>');
    expect(i).toBeGreaterThan(0);
    return APP.slice(i, APP.indexOf("</header>", i));
  })();

  it("⑥ la sortie de cet en-tête passe par la règle — plus aucun mot en dur", () => {
    expect(enTeteMA).toMatch(/maAnsichtAustritt\(viewAs\)/);
    expect(enTeteMA).toMatch(/title=\{tt\(a\.titel\)\}/);
    expect(enTeteMA).toMatch(/\{I\[a\.ikone\]\}/);
    // AVANT : `title={tt("Abmelden")}` + `{I.logout}` en dur, quel que soit le mode.
    expect(enTeteMA).not.toMatch(/title=\{tt\("Abmelden"\)\}/);
    expect(enTeteMA).not.toMatch(/\{I\.logout\}/);
  });

  it("⑦ c'est bien la SEULE sortie de l'écran — le reste de l'en-tête ne sort de rien", () => {
    expect((enTeteMA.match(/onClick=\{onHome\}/g) || []).length).toBe(1);
  });

  it("⑧ l'écran importe vraiment la règle depuis `lib/roles.js`", () => {
    expect(APP).toMatch(/import \{[^}]*maAnsichtAustritt[^}]*\} from "\.\.\/lib\/roles\.js"/);
  });

  it("⑨ le pictogramme du retour existe, et ce n'est pas celui de la porte", () => {
    expect(APP).toMatch(/\szurueck:<Ic /);
    const zurueck = APP.slice(APP.indexOf(" zurueck:<Ic "), APP.indexOf(" zurueck:<Ic ") + 120);
    expect(zurueck).not.toContain(SVG_LOGOUT);
    expect(zurueck).toMatch(/M19 12H5M12 19l-7-7 7-7/);   // la flèche qui REVIENT
  });
});

// ============================================================
//  KETTE — AMONT : les deux montages tendent vraiment le drapeau et l'acte
// ============================================================
describe("n297 KETTE amont — `legacy/App.jsx` → `lib/roles.js`", () => {
  it("⑩ le montage `viewAs` passe le drapeau ET rend la main à la Disposition (l'acte mesuré)", () => {
    expect(APP).toMatch(/screen==="dispo"&&viewAsMa&&data&&<MA \{\.\.\.shared\} name=\{viewAsMa\} viewAs/);
    expect(APP).toMatch(/onHome=\{\(\)=>setViewAsMa\(null\)\}/);
  });

  it("⑪ le montage réel du Mitarbeiter, lui, déconnecte pour de bon — et NE passe PAS le drapeau", () => {
    const i = APP.indexOf('{screen==="ma"&&data&&<MA {...shared} name={');   // M3 train-1208c : konto-fix G2 (l.3292) nomme la fiche ACTUELLE de session.maId avant le repli session.name — ancre sans le nom
    expect(i).toBeGreaterThan(0);
    const montage = bisElementende(APP, i);
    expect(montage).toMatch(/onHome=\{\(\)=>\{if\(onSignOut\)onSignOut\(\);else\{setScreen\("landing"\);setSession\(null\);\}\}\}/);
    expect(montage).not.toMatch(/\bviewAs\b/);
  });

  it("⑫ BALAYAGE DE FAMILLE — les trois autres « Abmelden » déconnectent vraiment, et restent intacts", () => {
    // Le motif : un libellé fixe sur une commande dont l'acte dépend du mode.
    // Après correctif, `I.logout` ne subsiste QUE là où l'acte est toujours
    // la déconnexion réelle : `ProfilWahl`, tiroir Dispo, en-tête Dispo.
    const restants = (APP.match(/\{I\.logout\}/g) || []).length;
    expect(restants).toBe(3);
    expect(APP).toMatch(/className="pw-out" onClick=\{onHome\}>\{I\.logout\}/);      // ProfilWahl
    // 04.09.2026 (ronde 6, file hors ligne visible) : le tiroir passe par `abmelden`, qui previent
    // si des changements attendent, puis appelle onHome — la deconnexion reste reelle (banc ci-dessous).
    expect(APP).toMatch(/className="side-out" onClick=\{(?:onHome|abmelden)\}>\{I\.logout\}/);    // tiroir Dispo
    expect(APP).toMatch(/const abmelden=async\(\)=>\{[\s\S]{0,900}?onHome&&onHome\(\);\s*\};/);
    expect(APP).toMatch(/className="mbt" data-anker="schale-abmelden" title=\{tt\("Abmelden"\)\} onClick=\{(?:tranche1Fix\(\)\?\(\)=>abmeldenGefragt\(onHome\):)?onHome\}>\{I\.logout\}/); // en-tête Dispo — M3 08.12 (app:fix_tranche1_1208) : sous AN la barre passe par abmeldenGefragt (même question que le tiroir), puis onHome
    // …et leurs deux montages n'ont qu'un seul acte possible : la déconnexion.
    expect((APP.match(/onHome=\{\(\)=>\{if\(onSignOut\)onSignOut\(\);else\{setScreen\("landing"\);setSession\(null\);\}\}\}/g) || []).length).toBe(3);
  });
});

// ============================================================
//  KETTE — AVAL : le mot produit traverse le vrai traducteur
// ============================================================
describe("n297 KETTE aval — `lib/roles.js` → `i18n.js`", () => {
  const retour = maAnsichtAustritt(true).titel;
  const deconnexion = maAnsichtAustritt(false).titel;

  
  it("⑭ et dans AUCUNE langue les deux actes ne partagent un nom", () => {
    for (const langue of ["de", ...LANGUES]) {
      expect(ttFor(langue, retour), langue).not.toBe(ttFor(langue, deconnexion));
    }
  });

  it("⑮ en allemand, la règle parle déjà la langue de l'app — rien à traduire", () => {
    expect(ttFor("de", retour)).toBe("Zurück zur Disposition");
    expect(ttFor("de", deconnexion)).toBe("Abmelden");
  });
});
