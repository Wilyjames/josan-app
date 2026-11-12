// ============================================================
//  V10 · LE STANDARD DE LA MAISON ATTEINT VRAIMENT TOUT LE MONDE.
//
//  13.09.2026, question de le propriétaire : « où est-ce que l'admin gère et fixe la
//  police et la taille d'écriture standard pour tout le monde ? les autres
//  utilisateurs peuvent-ils changer la taille et la police localement ? ils
//  doivent pouvoir le faire uniquement localement… seul le master peut
//  modifier. »
//
//  CE QU'ON A TROUVE EN ALLANT VOIR. L'écran existait (App.jsx, section
//  « ANZEIGE — STANDARD FÜR ALLE », réservée à `drole==="master"`), les
//  fonctions étaient justes prises une à une — et l'ASSEMBLAGE était faux.
//
//  ① LE STANDARD N'ATTEIGNAIT PERSONNE. Les deux lectures faisaient
//    `mitLokalerAnzeige(normUi(x))`. Or `normUi` reconstruit un objet de CINQ
//    champs (theme, lang, fs, fsProzent, schrift) et laisse tomber `standard`.
//    `hausStandard` cherchait donc `u.standard` dans un objet qui ne l'avait
//    plus. Le master posait son réglage, l'écran se recalculait aussitôt —
//    il VOYAIT donc son effet — et au rechargement suivant c'était effacé de
//    son propre écran, sans avoir jamais atteint quiconque.
//
//  ② N'IMPORTE QUI L'EFFACAIT. `setUi` écrivait la clé PARTAGEE à chaque
//    geste d'affichage de n'importe quel compte. Le filtre `ohneAnzeige`
//    faisait son travail, mais ce qui restait était `{ standard }` — et
//    `standard` valait {} puisque la lecture l'avait détruit. Une bascule
//    clair/sombre suffisait donc à effacer le réglage de la maison pour tous.
//
//  CE BANC TIENT LES DEUX BOUTS, sur les fonctions PURES : un standard posé
//  traverse la lecture, et un choix personnel ne peut pas voyager.
// ============================================================
import { describe, it, expect } from "vitest";
import { koerperAb } from "./_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { mitLokalerAnzeige, normUi, ohneAnzeige, hausStandard,
  UI_LOKALE_FELDER, UI_STANDARD_FELDER } from "../lib/ui-schrift.js";

const APP = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "legacy", "App.jsx"), "utf8");

/** Le standard tel que le master le pose, dans le magasin partagé. */
const POSE = { standard: { schrift: "elegant", fsProzent: 125, lang: "tr" } };

describe("① le standard posé par le master traverse la lecture", () => {
  it("arrive entier quand on lit le magasin partagé tel quel", () => {
    const u = mitLokalerAnzeige(POSE);
    expect(u.schrift).toBe("elegant");
    expect(u.fsProzent).toBe(125);
    expect(u.lang).toBe("tr");
    expect(u.standard).toEqual({ schrift: "elegant", fsProzent: 125, lang: "tr" });
  });

  it("le témoin de l'ancien défaut : normUi interposé le détruisait", () => {
    // Ce contrôle ne garde pas un comportement voulu — il NOMME la faute, pour
    // qu'on ne la réintroduise pas en croyant « normaliser » d'abord.
    const casse = mitLokalerAnzeige(normUi(POSE));
    expect(casse.schrift).toBe("standard");
    expect(casse.fsProzent).toBe(100);
    expect(casse.standard).toEqual({});
    expect(normUi(POSE), "normUi ne rend que les cinq champs d'affichage").not.toHaveProperty("standard");
  });

  it("les deux lectures de l'app ne passent plus par normUi", () => {
    expect(APP).toContain('mitLokalerAnzeige(await sGet("app:ui",null))');
    expect(APP).toContain('lade("app:ui",setUiS,mitLokalerAnzeige({})');
    expect(APP, "aucune lecture de app:ui ne doit interposer normUi")
      .not.toMatch(/mitLokalerAnzeige\(\s*normUi\(/);
  });
});

describe("② un choix personnel ne voyage pas", () => {
  it("setUi n'écrit plus dans le magasin partagé", () => {
    const i = APP.indexOf("const setUi=(v)=>{");
    expect(i, "la fonction setUi doit exister").toBeGreaterThan(0);
    const corps = koerperAb(APP, i);
    expect(corps).toContain("lokaleAnzeigeSchreiben(v)");
    expect(corps, "un geste d'affichage personnel ne touche pas app:ui")
      .not.toContain('spiegelSchreiben("app:ui"');
  });

  it("seul setUiStandard écrit la clé partagée", () => {
    const ecritures = [...APP.matchAll(/spiegelSchreiben\("app:ui"/g)].length;
    expect(ecritures, "une seule écriture de app:ui dans tout le fichier").toBe(1);
    const j = APP.indexOf("const setUiStandard=");
    expect(j).toBeGreaterThan(0);
    expect(koerperAb(APP, j)).toContain('spiegelSchreiben("app:ui"');
  });

  it("le filtre retire bien les cinq champs d'affichage, et garde le standard", () => {
    const perso = { theme: "dunkel", fs: "gross", fsProzent: 200, schrift: "notiz", lang: "pl",
      standard: { schrift: "elegant", fsProzent: 125, lang: "tr" } };
    const partant = ohneAnzeige(perso);
    for (const k of UI_LOKALE_FELDER) expect(partant, k).not.toHaveProperty(k);
    expect(partant.standard).toEqual(perso.standard);
  });
});

describe("③ les trois étages gardent leur ordre", () => {
  it("le choix personnel l'emporte sur le standard de la maison", () => {
    // On ne peut pas écrire localStorage ici sans DOM : on éprouve la règle
    // sur `hausStandard`, qui dit ce que le standard PEUT imposer.
    expect(UI_STANDARD_FELDER).toEqual(["fsProzent", "schrift", "lang"]);
    expect(UI_STANDARD_FELDER, "le thème ne se décide jamais pour autrui").not.toContain("theme");
    expect(hausStandard(POSE)).toEqual({ fsProzent: 125, schrift: "elegant", lang: "tr" });
    expect(hausStandard({}), "pas de standard posé = rien d'imposé").toEqual({});
  });

  it("le Mitarbeiter règle AUSSI sa police et sa taille, sur son appareil", () => {
    // 13.09.2026 : le profil le plus nombreux de la maison en était privé — non
    // par une garde, mais par une absence. Les deux contrôles ne vivaient que
    // dans la barre latérale de la coquille Disposition, qu'il n'a pas.
    // 24.09.2026, ordre de le propriétaire : « la barre d'en haut doit être enlevée,
    // et tous ces Einstellungen doivent aller dans le profil ». Les contrôles
    // ont DÉMÉNAGÉ, le droit n'a pas bougé : ce banc suit les contrôles là où
    // ils vivent, et il vérifie en plus qu'ils ont bien QUITTÉ l'en-tête —
    // sinon un retour en arrière passerait inaperçu.
    const i = APP.indexOf("function MaProfil(");
    expect(i, "le Profil du Mitarbeiter doit exister").toBeGreaterThan(0);
    const j = APP.indexOf("\nfunction ", i + 1);
    const profil = APP.slice(i, j > 0 ? j : i + 40000);
    expect(profil, "les boutons de taille").toContain('className="fs-grp ma-fs"');
    expect(profil, "le sélecteur de police").toContain('schrift-sel ma-schrift"');
    expect(profil, "le retour au standard de la maison").toContain('setUiWieImHaus("schrift")');
    expect(profil, "le thème aussi").toContain('theme:ui.theme==="dunkel"?"hell":"dunkel"');
    // Et il n'écrit que chez lui : le seul chemin est `setUi`, devenu local.
    expect(profil).not.toContain('spiegelSchreiben');
    // Le déménagement lui-même : l'en-tête ne porte plus aucun réglage d'affichage.
    const k = APP.indexOf('<header className="mahead">');
    expect(k, "l'en-tête du Mitarbeiter doit exister").toBeGreaterThan(0);
    const entete = APP.slice(k, APP.indexOf("</header>", k));
    expect(entete, "plus de taille dans l'en-tête").not.toContain("fs-grp");
    expect(entete, "plus de police dans l'en-tête").not.toContain("schrift-sel");
    expect(entete, "plus de thème dans l'en-tête").not.toContain('title={tt("Hell / Dunkel")}');
  });

  it("« Wie im Haus » est UN geste nommé, partagé par les deux écrans", () => {
    // Deux copies inline divergeraient ; et l'une des deux appelait `setUiS`,
    // que le composant du Mitarbeiter ne reçoit même pas.
    expect(APP).toContain("const setUiWieImHaus=(feld)=>{lokaleAnzeigeLoeschen(feld);");
    expect([...APP.matchAll(/setUiWieImHaus\("schrift"\)/g)].length,
      "les deux écrans appellent le même geste").toBe(2);
    const ma = APP.slice(APP.indexOf("function MA("));
    expect(ma, "MA ne reçoit ni setUiS ni applyUi : il ne doit pas les appeler").not.toContain("setUiS(");
    expect(ma).not.toContain("applyUi(");
  });

  it("l'écran du standard reste réservé au master, jamais à isAdmin", () => {
    const i = APP.indexOf('t="ANZEIGE — STANDARD FÜR ALLE"');
    expect(i, "la section du standard doit exister").toBeGreaterThan(0);
    // 29.10.2026 · Koordinator #36 6493013719 (Rechte-Regel ③ geht vor) : le droit `anzeige.write`
    //  (Prod : le seul Administrator), standard master — toujours jamais `isAdmin`.
    expect(APP.slice(Math.max(0, i - 120), i)).toContain('rechtOderStandard("anzeige.write",drole,["master"])');
    expect(APP.slice(Math.max(0, i - 120), i)).not.toContain("isAdmin");
  });
});
