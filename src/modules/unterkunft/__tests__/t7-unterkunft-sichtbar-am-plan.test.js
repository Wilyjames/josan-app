// ============================================================
//  23.10.2026 · TRAIN 7 · lot unterkunft-sichtbar — LA 🏠 POSÉE NE SE
//  VOYAIT PAS SUR LE PLAN.
//
//  ORDRE DE WILFRID, 23.10, avec une capture d'écran du Wochenplan mobile,
//  mot pour mot :
//    « Sur le planning ça doit être mieux visible quand on setzen le
//      unterkunft à un mitarbeiter... j'ai l'impression que le niveau
//      unterkunft ne fonctionne toujours pas... ça doit être bien visuel. »
//
//  MESURÉ sur l'arbre fondu des trains 5+6 (65c3c0ad6), lecture seule :
//   ① la teinte d'état `HAUS_FARBE[stufe]` (App.jsx:7503, stufe par
//     `hausStufeVon` :7516) est posée en `style` sur l'ENVELOPPE
//     `<div class="jw k2-in …">` (JosanWahl.jsx:224, « style reste sur
//     l'ENVELOPPE »), alors que le cadre que l'œil voit est le bouton
//     intérieur `.jw-knopf` (styles.js:19382, :19391). Aucune règle ne
//     porte l'état jusqu'au bouton : il reste gris, logé ou non.
//   ② la cellule 🏠 du Kasten (App.jsx:10913-10928) n'écrit l'état NULLE
//     PART en clair : le nom du logement vit dans le select (ellipsé au
//     téléphone), « il manque un lit » dans le seul `title` — qui n'existe
//     pas pour un doigt.
//   ③ la mosaïque (`WochenboardGrid`, App.jsx:6506) ne reçoit NI les
//     Unterkünfte NI la règle : la ligne d'équipe (:6744) dit le nom et le
//     🚗, et rien du logement. Sur le Wochenplan mobile, poser une 🏠 ne
//     change donc RIEN à ce que l'on voit.
//   ④ le mot neuf (« Unterkunft fehlt ») doit se dire dans les cinq langues.
//   ⑤ la mise en mot est une logique pure, testée ici sans écran.
//
//  Ce banc lit App.jsx et styles.js par regex (comme n149) et mesure la
//  cascade avec le résolveur de la maison (`_kaskade.js`).
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { css } from "../../../styles.js";
import { resolveur } from "../../../__tests__/_kaskade.js";
import { ttFor } from "../../../i18n.js";

const SRC = path.resolve(process.cwd(), "src");
const lire = (rel) => fs.readFileSync(path.join(SRC, rel), "utf8");
const APP = lire("legacy/App.jsx");
const STYLES = lire("styles.js");
const I18N_AUTO = lire("i18n.auto.js");
const R = resolveur(css);

const LANGUES = ["fr", "en", "tr", "pl", "ro"];
const NEUE_WORTE = ["Unterkunft fehlt"];

/** Le corps de la cellule 🏠 du Kasten, de son commentaire à la puce n°149. */
const ZELLE = (() => {
  const a = APP.indexOf("Wortlaut 45bis : LA COLONNE UNTERKUNFT");
  const b = APP.indexOf("⚠ {uh2.unterkunft.baustelle}", a);
  return a > -1 && b > a ? APP.slice(a, b) : "";
})();
/** Le corps de la mosaïque. */
const GRID = (() => {
  const a = APP.indexOf("function WochenboardGrid(");
  const b = APP.indexOf("\nfunction PlanEdit(", a);
  return a > -1 && b > a ? APP.slice(a, b) : "";
})();
/** Le site d'appel de la mosaïque, jusqu'à la fermeture de la balise. */
const AUFRUF = (() => {
  const a = APP.indexOf("<WochenboardGrid week={week}");
  const b = APP.indexOf("/>", APP.indexOf("onVerschieben=", a));
  return a > -1 && b > a ? APP.slice(a, b) : "";
})();

/** Le bouton intérieur d'une liste 🏠 portant la classe d'état donnée. */
const knopf = (zustand, thema = "hell") => {
  const racine = { tag: "html", classes: [], attrs: thema === "dunkel" ? { "data-theme": "dark" } : {} };
  const pile = [racine, { tag: "main", classes: ["content"], attrs: {} },
    { tag: "table", classes: ["k2-team"], attrs: {} }, { tag: "td", classes: ["c"], attrs: {} },
    { tag: "div", classes: ["jw", "k2-in", "cell", "k2-in-uk", ...(zustand ? [zustand] : [])], attrs: {} },
    { tag: "button", classes: ["jw-knopf"], attrs: {} }];
  return R.rechnen(pile, { thema, breite: 375 });
};
const wert = (m, k) => (m.get(k) && m.get(k).wert) || "";

describe("T7 · la 🏠 posée se voit sur le plan (ordre de Wilfrid, 23.10)", () => {
  it("① la couleur d'état atteint le CADRE VISIBLE — le bouton .jw-knopf", () => {
    expect(STYLES).toMatch(/\.jw\.k2-in-uk\.k2-uk-vorhanden \.jw-knopf\{[^}]*border-color:var\(--st-ok\)/);
    expect(STYLES).toMatch(/\.jw\.k2-in-uk\.k2-uk-andere \.jw-knopf\{[^}]*border-color:var\(--st-warn\)/);
    expect(STYLES).toMatch(/\.jw\.k2-in-uk\.k2-uk-fehlt \.jw-knopf\{[^}]*border-color:var\(--st-gefahr\)[^}]*box-shadow:/);
    for (const thema of ["hell", "dunkel"]) {
      expect(wert(knopf("k2-uk-vorhanden", thema), "border-color"), "logé, " + thema).toBe("var(--st-ok)");
      expect(wert(knopf("k2-uk-andere", thema), "border-color"), "ailleurs / à vérifier, " + thema).toBe("var(--st-warn)");
      const f = knopf("k2-uk-fehlt", thema);
      expect(wert(f, "border-color"), "il manque un lit, " + thema).toBe("var(--st-gefahr)");
      expect(wert(f, "box-shadow"), "le rouge s'épaissit, " + thema).toMatch(/var\(--st-gefahr\)/);
    }
    // Témoin : sans classe d'état, le bouton garde son cadre neutre.
    expect(wert(knopf(null), "border-color")).toBe("");
  });

  it("② la cellule 🏠 du Kasten pose la classe d'état et écrit la puce en clair", () => {
    expect(ZELLE, "cellule 🏠 introuvable").not.toBe("");
    // La signature figée par n149 reste intacte.
    expect(ZELLE).toMatch(/const stufe=nmw\?hausStufeVon\(nmw,uh,b\.addr,title\):null;/);
    // RE-VISEE 24.10 (ordre de Wilfrid, capture) : le menu de choix manuel quitte la colonne —
    // la classe d'état vit sur un <span> en lecture, même calcul ukPlanAnzeige.
    expect(ZELLE).toMatch(/const ua=ukPlanAnzeige\(stufe,uh\);return\(<><span className=\{"k2-in cell k2-in-uk"\+\(ua\.klasse\?" "\+ua\.klasse:""\)\}/);
    expect(ZELLE).not.toMatch(/<JosanWahl/); // le menu ne revient pas
    // La puce : 🏠 <nom court> ou « Unterkunft fehlt », colorée par stufe.
    expect(ZELLE).toMatch(/\{ua\.chip&&<span className=\{"wchip uk-chip "\+ua\.chip\.ton\} title=\{ua\.chip\.title\}>\{ua\.chip\.text\}<\/span>\}<\/>\);\}\)\(\)\}/);
    // Les classes neuves existent dans la feuille (design.klassen-existieren).
    for (const k of ["uk-chip", "wm-uk", "wm-zusatz"]) expect(STYLES, "." + k).toMatch(new RegExp("\\." + k + "[.{ ,]"));
    for (const ton of ["ok", "warn", "gefahr"]) {
      expect(STYLES).toMatch(new RegExp("\\.uk-chip\\." + ton + "\\{[^}]*background:var\\(--st-"));
      expect(STYLES).toMatch(new RegExp("\\.wm-uk\\." + ton + "\\{[^}]*var\\(--st-"));
    }
    // L'import arrive sans ligne neuve.
    expect(APP).toMatch(/import \{ ukPlanAnzeige \} from "\.\.\/modules\/unterkunft\/planAnzeige\.js";/);
  });

  it("③ la mosaïque reçoit l'aide 🏠 et la ligne d'équipe rend le jeton", () => {
    expect(GRID, "WochenboardGrid introuvable").not.toBe("");
    expect(APP).toMatch(/function WochenboardGrid\(\{[^}]*\bukVon=null\}\)\{/);
    // Chaque membre porte son jeton, calculé au jour de la carte.
    expect(GRID).toMatch(/uk:ukVon&&effektiveZelle\(pd\)\.name\?ukVon\(effektiveZelle\(pd\)\.name,dayDate\(week\.monday,d\),b\.addr,clean\(b\.titles&&b\.titles\[d\]\)\):null/);
    // La ligne le peint, à côté du 🚗, compact.
    expect(GRID).toMatch(/\{\(t\.auto\|\|t\.uk\)&&<span className="wm-zusatz">/);
    expect(GRID).toMatch(/\{t\.uk&&<span className=\{"wm-uk "\+t\.uk\.ton\}/);
    expect(GRID).toMatch(/className="wm-car" title=\{tt\("mit Fahrzeug"\)\}>🚗<\/span>/);
    // Le parent nourrit l'aide avec la règle unique (maUnterkunftAm + hausStufeVon).
    expect(AUFRUF).toMatch(/ukVon=\{\(nm,dd,bAdr,bName\)=>\{const uh=maUnterkunftAm\(unterkuenfte,nm,dd\);return ukPlanAnzeige\(hausStufeVon\(nm,uh,bAdr,bName\),uh\)\.jeton;\}\}/);
  });

  it("④ le mot neuf se dit dans les cinq langues, DANS chaque bloc", () => {
    const kopf = (l) => I18N_AUTO.indexOf(`\n  "${l}": {`);
    const starts = LANGUES.map(kopf);
    for (const s of starts) expect(s).toBeGreaterThan(-1);
    for (const wort of NEUE_WORTE) {
      LANGUES.forEach((l, i) => {
        const ende = i + 1 < starts.length ? starts[i + 1] : I18N_AUTO.length;
        const bloc = I18N_AUTO.slice(starts[i], ende);
        expect(bloc, `« ${wort} » absent du bloc ${l}`).toContain(`    ${JSON.stringify(wort)}: `);
        expect(ttFor(l, wort), `« ${wort} » non traduit en ${l}`).not.toBe(wort);
      });
    }
  });

  it("⑤ la mise en mot pure : stufe → classe, puce, jeton", async () => {
    const mod = await import("../planAnzeige.js").catch(() => null);
    expect(mod, "src/modules/unterkunft/planAnzeige.js manque").not.toBe(null);
    const { ukPlanAnzeige, ukKurzName } = mod;
    const t = (s) => "«" + s + "»";
    const uh = { unterkunft: { name: "Pension Rheinblick Speyer", baustelle: "T12-C" } };

    const v = ukPlanAnzeige("vorhanden", uh, t);
    expect(v.klasse).toBe("k2-uk-vorhanden");
    expect(v.chip).toEqual({ ton: "ok", text: "🏠 " + ukKurzName("Pension Rheinblick Speyer"), title: "🏠 Pension Rheinblick Speyer" });
    expect(v.jeton).toEqual({ ton: "ok", zeichen: "🏠", title: "🏠 Pension Rheinblick Speyer" });

    const a = ukPlanAnzeige("andere_baustelle", uh, t);
    expect(a.klasse).toBe("k2-uk-andere");
    expect(a.chip.ton).toBe("warn");
    expect(a.jeton).toEqual({ ton: "warn", zeichen: "🏠",
      title: "🏠 Pension Rheinblick Speyer · «Unterkunft gehört zu einer anderen Baustelle»" });

    // ============================================================
    //  24.10.2026 · Wilfrid, capture de la PRODUCTION (KW 44 fraîchement
    //  posée, une maison rouge sur chaque nom planifié) : « le signal là ne
    //  doit être là que si le unterkunft a été attribué manuellement à un
    //  mitarbeiter par le einsatzleiter... déjà le signe des maisons là n'a
    //  pas sa place là-bas. » Les états DÉRIVÉS — fehlt, pruefung : aucun
    //  logement posé — ne peignent plus RIEN sur le plan. Seul un fait posé
    //  parle (vorhanden, andere_baustelle). L'attribution manuelle « comme
    //  les voitures » est le chantier d'une autre fenêtre.
    // ============================================================
    for (const leer of [ukPlanAnzeige("pruefung", null, t), ukPlanAnzeige("fehlt", null, t),
      ukPlanAnzeige("nicht_notwendig", null, t), ukPlanAnzeige(null, null, t), ukPlanAnzeige(undefined, null, t),
      //  Même une stufe dérivée accompagnée d'un `uh` incohérent reste muette :
      //  le jeton ne parle que d'une attribution réelle, jamais d'un calcul.
      ukPlanAnzeige("fehlt", uh, t), ukPlanAnzeige("pruefung", uh, t)])
      expect(leer).toEqual({ klasse: "", chip: null, jeton: null });

    // Le nom court tient dans une cellule de téléphone ; le court reste entier.
    expect(ukKurzName("Pension Rheinblick Speyer")).toBe("Pension Rhein…");
    expect(ukKurzName("Haus 3")).toBe("Haus 3");
    expect(ukKurzName("Pension Rheinblick Speyer").length).toBeLessThanOrEqual(14);
    // Par défaut le traducteur est celui de la maison (l'allemand est la clef).
    expect(ukPlanAnzeige("vorhanden", uh).chip.text).toBe("🏠 " + ukKurzName("Pension Rheinblick Speyer"));
  });
});
