// ============================================================
//  TUTORIAL INTÉGRÉ · LE BANC DU LOT K16, PHASE 1. (Ordre de Wilfrid du
//  12.10.2026 ; concept docs/KONZEPT-TUTORIAL-INTEGRIERT-2026-10-12.md,
//  section 8 ; inventaire docs/AUTOPILOT/VT2609/LAUF-4/TUTORIAL-INVENTAR.json.)
//
//  QUATRE PROMESSES, chacune mesurée :
//   ① chaque chapitre du registre vise une vue EXISTANTE de l'inventaire
//     des vues. FAIT MESURÉ : src/diagnose/seiten-abdeckung.json range des
//     FONCTIONS (765 zeilen), pas des vues ; l'inventaire des vues que le
//     LAUF 4 en dérive avec le code est APP-STRUKTUR-LAUF-4.json (arten
//     « ansicht » et « ma-tab »). Le banc relit DONC LES DEUX CÔTÉS : le
//     vivant (la matrice src/lib/roles.js, la barre du Mitarbeiter dans
//     `src/legacy/App.jsx`) et l'inventaire dérivé, pour qu'un document en retard ne
//     fasse pas un faux vert, ni un faux rouge ;
//   ② aucun chapitre orphelin : le registre dérivé vue → chapitres couvre
//     les 82, et le registre module → chapitres aussi ;
//   ③ aucune clé i18n morte créée : l'amorce n'affiche que des textes que
//     tt() rend déjà dans les cinq langues, et sa clé de drapeau vit sous
//     le préfixe béni « josan:tutorial: » du schéma des clés ;
//   ④ drapeau fermé, rendu INCHANGÉ : l'amorce rend la chaîne vide au banc
//     de rendu (renderToStaticMarkup, la maison n'a pas de DOM au banc),
//     stockage absent, refusé ou muet compris. Ouvert, elle rend son ancre
//     et des classes DÉCLARÉES dans la feuille.
//
//  Et le garde-fou du banc des cinq langues tient : l'amorce vit HORS de
//  src/modules/tutorial (ses trois joueurs y sont figés), le banc le relit.
// ============================================================
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { alleKapitel, PROFILE } from "../kapitel/index.js";
import { PROFIL_MITARBEITER } from "../welt.js";
import { INTEGRIERT_KEY, integriertAktiv, sichtKapitel, sichtRegister, modulRegister } from "../sichtRegister.js";
import { FORTSCHRITT_KEY } from "../lauf.js";
import TutorialAnstoss from "../../../modules/tutorial-integriert/TutorialAnstoss.jsx";
import { ansichtenVon } from "../../roles.js";
import { ttFor, uebersetzungenEinmischen } from "../../../i18n.js";
import auto from "../../../i18n.auto.js";

const WURZEL = process.cwd();
const lesen = (rel) => fs.readFileSync(path.resolve(WURZEL, rel), "utf8");

/** Un stockage de poche ; `verweigert` refuse même la lecture (mode privé). */
function speicher({ verweigert = false, inhalt = {} } = {}) {
  const m = new Map(Object.entries(inhalt));
  return {
    getItem: (k) => { if (verweigert) throw new Error("SecurityError"); return m.has(k) ? m.get(k) : null; },
    setItem: (k, v) => { m.set(k, String(v)); },
    removeItem: (k) => { m.delete(k); },
  };
}

/** La barre du Mitarbeiter, mesurée dans `src/legacy/App.jsx` comme l'inventaire la mesure. */
function maTabsAusQuelle() {
  const app = lesen("src/legacy/App.jsx");
  const i = app.indexOf('data-anker={"ma-tab-"+id}');
  expect(i, "la barre du Mitarbeiter n'est plus là où le banc la lit").toBeGreaterThan(0);
  const tabs = [...app.slice(Math.max(0, i - 600), i).matchAll(/\["([a-z]+)",tt\(/g)].map((m) => m[1]);
  expect(tabs.length, "aucun onglet Mitarbeiter mesuré").toBeGreaterThan(3);
  return tabs;
}

const alle = alleKapitel();

describe("K16 ① · chaque chapitre vise une vue existante de l'inventaire des vues", () => {
  it("côté vivant : la vue de chaque chapitre est dans la matrice de son profil", () => {
    const maTabs = maTabsAusQuelle();
    const fehlend = [];
    for (const k of alle) {
      const da = k.profil === PROFIL_MITARBEITER ? maTabs.includes(k.sicht) : ansichtenVon(k.profil).includes(k.sicht);
      if (!da) fehlend.push(`${k.id} → ${k.profil}/${k.sicht}`);
    }
    expect(fehlend).toEqual([]);
  });
  it("côté inventaire dérivé (APP-STRUKTUR-LAUF-4, né de seiten-abdeckung et du code) : la vue y est", () => {
    const struktur = JSON.parse(lesen("docs/AUTOPILOT/VT2609/LAUF-4/APP-STRUKTUR-LAUF-4.json"));
    const pool = new Set(struktur.elemente.filter((e) => e.art === "ansicht" || e.art === "ma-tab").map((e) => e.id));
    expect(pool.size, "l'inventaire des vues du LAUF 4 est vide ou a changé de forme").toBeGreaterThan(50);
    const fehlend = alle.filter((k) => !pool.has(k.sicht)).map((k) => `${k.id} → ${k.sicht}`);
    expect(fehlend).toEqual([]);
  });
});

describe("K16 ② · aucun chapitre orphelin dans les registres dérivés", () => {
  it("vue → chapitres couvre les 82, sans doublon ni invention", () => {
    const reg = sichtRegister();
    const ids = Object.values(reg).flat();
    expect(ids.length).toBe(alle.length);
    expect(new Set(ids).size).toBe(alle.length);
    expect(ids.sort()).toEqual(alle.map((k) => k.id).sort());
    for (const s of Object.keys(reg)) expect(reg[s].length, s).toBeGreaterThan(0);
  });
  it("module → chapitres couvre les 82 aussi (l'unité d'organisation de Wilfrid)", () => {
    const ids = Object.values(modulRegister()).flat();
    expect(ids.sort()).toEqual(alle.map((k) => k.id).sort());
  });
  it("sichtKapitel rend les chapitres d'UN profil sur UNE vue, l'ordre du registre gardé", () => {
    for (const p of PROFILE) {
      const alleP = alle.filter((k) => k.profil === p);
      const zurueck = [...new Set(alleP.map((k) => k.sicht))].flatMap((s) => sichtKapitel(p, s));
      expect(zurueck.map((k) => k.id).sort()).toEqual(alleP.map((k) => k.id).sort());
    }
    expect(sichtKapitel("master", "")).toEqual([]);
    expect(sichtKapitel("es-gibt-mich-nicht", "stamm")).toEqual([]);
  });
});

describe("K16 ③ · aucune clé i18n morte créée", () => {
  it("l'amorce n'affiche que des textes que tt() rend déjà dans les cinq langues", () => {
    uebersetzungenEinmischen(auto);
    const quelle = lesen("src/modules/tutorial-integriert/TutorialAnstoss.jsx");
    const texte = [...quelle.matchAll(/\btt\("((?:[^"\\]|\\.)+)"\)/g)].map((m) => m[1]);
    expect(texte.length, "l'amorce ne traduit plus rien : le banc ne prouve plus rien").toBeGreaterThan(0);
    const fehlend = [];
    for (const t of [...new Set(texte)]) for (const lg of ["fr", "en", "tr", "pl", "ro"]) {
      if (ttFor(lg, t) === t) fehlend.push(`${lg} : ${t}`);
    }
    expect(fehlend, "textes neufs sans traduction (clé morte)").toEqual([]);
  });
  it("la clé du drapeau vit sous le préfixe béni du schéma des clés", () => {
    expect(INTEGRIERT_KEY.startsWith("josan:tutorial:")).toBe(true);
  });
  it("et l'amorce n'est PAS un quatrième écran de src/modules/tutorial (le banc des cinq langues y fige trois joueurs)", () => {
    const dossier = fs.readdirSync(path.resolve(WURZEL, "src/modules/tutorial")).filter((f) => f.endsWith(".jsx"));
    expect(dossier.sort()).toEqual(["TutorialHost.jsx", "TutorialSpieler.jsx", "TutorialStart.jsx"]);
    expect(fs.existsSync(path.resolve(WURZEL, "src/modules/tutorial-integriert/TutorialAnstoss.jsx"))).toBe(true);
  });
});

describe("K16 ④ · drapeau fermé, rendu inchangé ; ouvert, l'amorce rend son ancre", () => {
  const stammMaster = () => ({ profil: "master", sicht: "stamm", onOeffnen: () => {} });
  it("fermé par défaut : la chaîne vide, stockage absent, muet ou refusé compris", () => {
    expect(integriertAktiv(null)).toBe(false);
    expect(integriertAktiv(speicher())).toBe(false);
    expect(integriertAktiv(speicher({ verweigert: true }))).toBe(false);
    for (const lager of [null, speicher(), speicher({ verweigert: true })]) {
      expect(renderToStaticMarkup(createElement(TutorialAnstoss, { ...stammMaster(), speicher: lager }))).toBe("");
    }
  });
  it("ouvert : l'ancre tutorial.anstoss, la vue nommée, et le compte quand le progrès se lit", () => {
    const lager = speicher({ inhalt: { [INTEGRIERT_KEY]: "1" } });
    expect(integriertAktiv(lager)).toBe(true);
    const html = renderToStaticMarkup(createElement(TutorialAnstoss, { ...stammMaster(), speicher: lager }));
    expect(html).toContain('data-anker="tutorial.anstoss"');
    expect(html).toContain('data-sicht="stamm"');
    // Le progrès se lit (vide) : le compte « 0 / n » se montre, mesuré, pas inventé.
    expect(html).toContain("tut-anstoss-stand");
  });
  it("ouvert et TOUT VU : le compte disparaît, le bouton reste (décisions ③ et ④ du 12.10)", () => {
    // Un tutoriel fini ne décore pas ; mais il s'ouvre encore à tout moment.
    const ids = sichtKapitel("master", "stamm").map((k) => k.id);
    expect(ids.length, "la vue stamm du master n'a plus de chapitre").toBeGreaterThan(0);
    const fortschritt = Object.fromEntries(ids.map((id) => [id, { gesehen: 2, zuletzt: "2026-10-12T00:00:00.000Z" }]));
    const lager = speicher({ inhalt: { [INTEGRIERT_KEY]: "1", [FORTSCHRITT_KEY]: JSON.stringify(fortschritt) } });
    const html = renderToStaticMarkup(createElement(TutorialAnstoss, { ...stammMaster(), speicher: lager }));
    expect(html).toContain('data-anker="tutorial.anstoss"');
    expect(html, "le compte reste alors que tout est vu").not.toContain("tut-anstoss-stand");
  });
  it("ouvert sur une vue sans chapitre : rien (un déclencheur qui n'ouvre rien est mort)", () => {
    const lager = speicher({ inhalt: { [INTEGRIERT_KEY]: "1" } });
    expect(renderToStaticMarkup(createElement(TutorialAnstoss, { profil: "master", sicht: "es-gibt-mich-nicht", speicher: lager }))).toBe("");
  });
  it("les classes que l'amorce écrit sont déclarées dans la feuille, et cachées à l'impression", () => {
    const styles = lesen("src/styles.js");
    for (const kl of [".tut-anstoss{", ".tut-anstoss-stand{", ".tut-anstoss:focus-visible"]) expect(styles).toContain(kl);
    const druck = styles.match(/@media print\{[^}]*\.tut-anstoss[^}]*\}/);
    expect(druck, "l'amorce n'est pas cachée à l'impression").toBeTruthy();
  });
  it("les deux points de montage existent dans src/legacy/App.jsx (le bureau et l'app Mitarbeiter), sous le même composant", () => {
    const app = lesen("src/legacy/App.jsx");
    const montagen = [...app.matchAll(/<TutorialAnstoss /g)];
    expect(montagen.length).toBe(2);
    expect(app).toContain('import TutorialAnstoss from "../modules/tutorial-integriert/TutorialAnstoss.jsx"');
  });
});
