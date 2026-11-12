// ============================================================
//  15.08 · DÉFAUT n°156 — LE PROFIL S'OUVRAIT SUR L'ÉCRAN D'UN AUTRE MÉTIER.
//
//  TEST 3 (« profils et permissions »), les 14 profils Dispo joués un à un en
//  production. Les MENUS étaient exacts — 12/22/19/16/22/13/15/12/22/30/30/59
//  entrées, au point près de la matrice. C'est l'ÉCRAN D'ACCUEIL qui trahissait :
//
//      Kraftstoff      → Fahrzeugliste        Fuhrpark   → Fahrgemeinschaft
//      Verwaltung      → Unterkunft           Teamleiter → Unterkunft
//      Lohnbuchhaltung → Wochenplan           Material   → Wochenplan
//      LN-Management   → Wochenplan           Statistiker→ Wochenplan
//      Geschäftsführung→ Datencenter — alors que son propre commentaire dit
//                                      depuis P5 qu'elle « atterrit sur le
//                                      Zahlen-Cockpit ».
//
//  CAUSE, famille (ii) — une valeur que personne ne lit. Le métier d'un profil
//  est DÉCLARÉ (sa fiche, son module dédié) et rien ne le lisait pour choisir
//  où ouvrir l'app : `useState(allow[0])` prenait la première entrée d'une
//  liste, c'est-à-dire le hasard de sa rédaction (le spread `...STATS_BASE`
//  placé devant, ou un satellite ajouté en tête le 08.08). Trois profils
//  seulement avaient la bonne première place — dont le Projektmanager, le seul
//  à l'avoir ÉCRIT : « projekte en TÊTE : c'est sa vue d'atterrissage ».
//
//  Le voisin d'à côté faisait donc déjà bien (leçon 5) ; il n'était pas lu.
//
//  RÉFÉRENCE de ce banc : jamais `DROLE_START` (ce serait recopier
//  l'implémentation). On mesure contre ce que l'UTILISATEUR lit avant de
//  choisir son profil — la fiche `DROLE_DESC` — et contre le vrai App.jsx.
//  La règle gardée : **on entre par la porte que la fiche annonce en premier.**
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { DISPO_ALLOW, DROLE_DESC, DROLE_LABEL, startAnsicht, metierAnsicht, LAGE_ANSICHT } from "../lib/roles.js";
// 07.10.2026 · SMART v2 (clause 384, réponse 1 : « Écran d'arrivée ») — la
// Lage est l'écran par lequel CHAQUE profil entre désormais ; l'écran de
// MÉTIER, celui que la fiche annonce en premier, se lit par `metierAnsicht`
// et la Lage y mène. La règle du 15.08 (« on entre par la porte que la fiche
// annonce ») reste vraie pour le métier ; l'arrivée, elle, est la décision
// de le propriétaire du 07.10.
// vrai voisin, pas un mock : c'est lui qui décide où atterrit un clic de cloche
// dont la cible n'est pas permise — l'autre endroit où « allow[0] » servait de repli.
import { sicheresZiel } from "../modules/notifications/logic.js";

/** Le mot de métier que la fiche doit porter pour chaque écran d'accueil. */
const METIER = {
  gfcockpit: /Zugriff|Cockpit/i,
  koord: /Koordination/i,
  cockpit: /Cockpit/i,
  unterkunft: /Unterk(ü|u)n/i,
  fahrgemeinschaft: /Fahrgemeinschaft/i,
  rentab: /Rentabilit/i,
  projekte: /Projekt/i,
  lohnauto: /Lohn/i,
  fuel: /Kraftstoff/i,
  fzliste: /Fahrzeugliste/i,
  dokumente: /Dossier|Dokument/i,
  material: /Material/i,
  ln: /Leistungsnachweis/i,
  datencenter: /Datencenter/i,
  // 01.10.2026 · le quinzieme profil atterrit sur le Baustellen-Postfach
  // (Wortlaut 287, tranche par le §18 du concept). Le mot de metier de cet
  // ecran est le Postfach lui meme : c est la carte du chantier qui porte les
  // trois portes de son travail, l AKTE, la Checkliste et la Kontrolle.
  postfach: /Postfach/i,
  // 30.10.2026 · QCM C9 (Inhaber) : « écran QM comme écran métier » — la QM-Übersicht.
  qmcockpit: /QM-(Ü|U)bersicht/i,
};
const PROFILE = Object.keys(DISPO_ALLOW);
/** master n'a pas de fiche ; chefin en a une qui n'est pas une liste
 *  (« voller Zugriff ») — comme dans le banc n°107. */
const MIT_FICHE = PROFILE.filter((d) => d !== "master" && d !== "chefin");
/** Le premier segment de la fiche : ce qu'on lit en premier sur la carte. */
const ersterTeil = (desc) => String(desc || "").split("·")[0].trim();

// ------------------------------------------------------------
//  ÉTAGE 1 — UNIT : la règle de roles.js, seule, par sa surface exportée.
// ------------------------------------------------------------
describe("n°156 · UNIT — chaque profil déclare l'écran par lequel on entre", () => {
  it("① tout profil a un écran d'accueil, et il lui est autorisé", () => {
    for (const d of PROFILE) {
      const start = startAnsicht(d);
      expect(start, `${DROLE_LABEL[d] || d} sans accueil`).toBeTruthy();
      expect(DISPO_ALLOW[d], `${DROLE_LABEL[d] || d} atterrit sur « ${start} » sans y avoir droit`)
        .toContain(start);
    }
  });

  it("② la fiche COMMENCE par l'écran de MÉTIER, et chaque profil ARRIVE sur sa Lage (clause 384)", () => {
    const fautifs = [];
    for (const d of MIT_FICHE) {
      expect(startAnsicht(d), `${DROLE_LABEL[d]} n'arrive pas sur la Lage`).toBe(LAGE_ANSICHT);
      const start = metierAnsicht(d);
      const re = METIER[start];
      expect(re, `écran d'accueil « ${start} » sans mot de métier connu`).toBeTruthy();
      if (!re.test(ersterTeil(DROLE_DESC[d])))
        fautifs.push(`${DROLE_LABEL[d]} ouvre sur « ${start} » ; sa fiche annonce « ${ersterTeil(DROLE_DESC[d])} »`);
    }
    expect(fautifs, fautifs.join(" · ")).toEqual([]);
  });

  it("③ les huit atterrissages fautifs du 15.08 ne peuvent pas revenir", () => {
    // Le SOLL vient de la fiche, pas de la table : ce que la carte promet.
    const gemessen = {
      kraftstoff: "Fahrzeugliste", fuhrpark: "Fahrgemeinschaft", verwaltung: "Unterkunft",
      teamleiter: "Unterkunft", lohn: "Wochenplan", material: "Wochenplan",
      lnb: "Wochenplan", statistiker: "Wochenplan", chefin: "Datencenter",
    };
    for (const [d, falsch] of Object.entries(gemessen)) {
      const start = metierAnsicht(d);
      expect(METIER[start], `${DROLE_LABEL[d]} : accueil « ${start} » inconnu`).toBeTruthy();
      // l'écran d'alors ne doit plus être celui d'aujourd'hui
      expect(METIER[start].test(falsch), `${DROLE_LABEL[d]} ouvre encore sur ${falsch}`).toBe(false);
    }
  });

  it("④ un rôle inconnu ne casse rien : repli sur un écran réel, jamais vide", () => {
    const repli = startAnsicht("kein-solches-profil");
    expect(repli).toBeTruthy();
    expect(DISPO_ALLOW.master).toContain(repli);
  });
});

// ------------------------------------------------------------
//  ÉTAGE 2 — KETTE : les vrais voisins. On lit le VRAI App.jsx (convention de
//  la maison, cf. audit.menues) — COMMENTAIRES RETIRÉS d'abord, pour qu'un
//  banc ne punisse jamais le fait de documenter.
// ------------------------------------------------------------
const APP_ROH = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");
const APP = APP_ROH.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
/** Écrans réellement rendus par App.jsx. */
const gerendert = new Set([
  ...[...APP.matchAll(/view\s*===\s*"([a-z0-9]+)"/g)].map((m) => m[1]),
  ...[...APP.matchAll(/\[((?:"[a-z0-9]+"\s*,\s*)*"[a-z0-9]+")\]\.includes\(view\)/g)]
    .flatMap((m) => [...m[1].matchAll(/"([a-z0-9]+)"/g)].map((t) => t[1])),
]);
/** Points de menu déclarés dans NAVG : ["id","Label",I.icon]. */
const menuIds = new Set([...APP.matchAll(/\["([a-z0-9]+)"\s*,\s*"[^"]+"\s*,\s*I\./g)].map((m) => m[1]));

describe("n°156 · KETTE — la déclaration voyage jusqu'à l'écran", () => {
  it("garde-fou : la lecture d'App.jsx trouve bien des écrans et des menus", () => {
    expect(gerendert.size).toBeGreaterThan(30);
    expect(menuIds.size).toBeGreaterThan(30);
  });

  // 03.09 (18 h) : la règle est portée par `dispoSitzung` / `HAUS_STUFEN`, le
  // banc lit la forme d'aujourd'hui. R06 · A12 (17 h) a fait passer l'écran
  // RENDU par la fonction pure `dispoSitzung` : l'effet ne range plus que
  // l'ÉTAT, et il compare le CHOIX de l'onglet (`gewaehlteAnsicht`) au menu.
  // La règle gardée est intacte — l'accueil vient de `startAnsicht`, jamais du
  // hasard d'une liste : `dispoSitzung` le calcule une fois (`start`), et les
  // trois entrées (état initial, repli, groupe de menu) le lisent de là.
  it("⑤ appelant → module : App.jsx prend son accueil de startAnsicht, plus d'une liste", () => {
    expect(APP).toMatch(/import\s*\{[^}]*\bstartAnsicht\b[^}]*\}\s*from\s*"\.\.\/lib\/roles\.js"/);
    // l'état initial de la vue
    expect(APP).toMatch(/useState\(\(\)\s*=>\s*startAnsicht\(drole\)\)/);
    // l'accueil de la session : UN seul calcul, tenu par `startAnsicht`
    expect(APP).toMatch(/const start=startAnsicht\(wirksam\)/);
    // le repli quand le profil change et que la vue choisie n'est plus permise
    expect(APP).toMatch(/if\(!allow\.includes\(gewaehlteAnsicht\)\)\{const d=sitzung\.start;setView\(d\)/);
    // le menu contre lequel on compare vient de la même session
    expect(APP).toMatch(/const allow=sitzung\.menu/);
    // le groupe de menu ouvert au démarrage suit le même écran
    expect(APP).toMatch(/const v=startAnsicht\(drole\)/);
    // et plus aucune vue prise au hasard de la liste — ni à l'initialisation,
    // ni au repli.
    expect(APP, "App.jsx initialise encore une vue avec allow[0]").not.toMatch(/useState\([^)]*allow\[0\]/);
    expect(APP, "App.jsx replie encore une vue sur allow[0]").not.toMatch(/const d=allow\[0\]/);
  });

  it("⑥ module → écran : l'accueil de chaque profil est un écran RENDU et un point de MENU", () => {
    for (const d of PROFILE) {
      const start = startAnsicht(d);
      expect(gerendert.has(start), `${DROLE_LABEL[d] || d} : « ${start} » n'est rendu nulle part`).toBe(true);
      expect(menuIds.has(start), `${DROLE_LABEL[d] || d} : « ${start} » n'a aucun point de menu`).toBe(true);
    }
  });

  it("⑧ module → cloche : un clic vers un écran interdit atterrit chez SOI, jamais chez le voisin", () => {
    // BALAYAGE de la même famille : `sicheresZiel` repliait aussi sur allow[0].
    // On joue le vrai module, sans mock : cible médicale, profil Material.
    const ziel = sicheresZiel({ an: "dispo:material", ziel: { view: "medizinisch" } },
      { art: "dispo", drole: "material" });
    expect(ziel, "le clic devient un no-op").toBeTruthy();
    expect(ziel.view, "la cloche envoie Material sur un écran interdit")
      .not.toBe("medizinisch");
    expect(DISPO_ALLOW.material, `repli « ${ziel.view} » hors de son profil`).toContain(ziel.view);
    // et le repli ultime est bien l'accueil déclaré, plus une place dans la liste
    const logik = readFileSync(new URL("../modules/notifications/logic.js", import.meta.url), "utf8")
      .replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
    expect(logik, "le repli ultime de la cloche est encore allow[0]").not.toMatch(/\|\|\s*allow\[0\]/);
    expect(logik).toMatch(/startAnsicht\(who\.drole\)/);
  });

  it("⑦ module → sidebar : l'accueil appartient à un groupe de menu affiché à ce profil", () => {
    // NAVG groupe par groupe, tel qu'App.jsx le déclare : ["GROUPE",[ [id,…], … ]]
    const gruppen = [...APP.matchAll(/\["([A-ZÄÖÜ &]+)",\[(\[[^\]]*\](?:,\s*\[[^\]]*\])*)\]\]/g)]
      .map((m) => [m[1], [...m[2].matchAll(/\["([a-z0-9]+)"/g)].map((t) => t[1])]);
    expect(gruppen.length, "aucun groupe de menu lu dans App.jsx").toBeGreaterThan(5);
    for (const d of PROFILE) {
      const start = startAnsicht(d);
      const grp = gruppen.find((g) => g[1].includes(start));
      expect(grp, `${DROLE_LABEL[d] || d} : « ${start} » dans aucun groupe`).toBeTruthy();
      // le groupe doit contenir au moins un écran autorisé — sinon il est filtré
      // et le profil ouvre l'app sur une section invisible dans sa barre.
      const sichtbar = grp[1].some((id) => (DISPO_ALLOW[d] || []).includes(id));
      expect(sichtbar, `${DROLE_LABEL[d] || d} : groupe « ${grp[0] }» filtré alors qu'il y atterrit`).toBe(true);
    }
  });
});
