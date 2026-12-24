// Ordres du Chef, 24.12.2026 : 00:05 « ça doit avoir un module ressort … une ligne horizontale avec les 3 onglets … comme les autres modules »,
// 00:09 « tu adaptes les accès en fonction de chaque profil ». Clé nav:zwilling_modul_1224. Et l'ordre du 23.12., 19:20 : la barre du bas du
// téléphone et le reste du menu ne bougent pas.
import { afterEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { MODUL_1224, VOR_MODUL, vorModul1224 } from "./zwilling-modul-1224/_komplemente.js";
import { renderToStaticMarkup } from "react-dom/server";
import { ansichtenVon, istAdmin } from "../lib/roles.js";
import { _readFromFuerBank } from "../data/backendFlag.js";
import { tagesberichtMenue, tagesberichtNav, reglerMenueAn } from "../modules/tagesbericht/schalter.js";
import { menueZentrale, zentraleSicht, zentraleVon, zentraleZiel } from "../modules/gemeinsam/zentralen.js";
import { gruppenOrdnen, mobbarAnsichten } from "../lib/menue.js";
import { PLANSPIEL_PROFILE } from "../modules/planspiel1215/host/schalter.js";
import ZentraleBand from "../modules/gemeinsam/ZentraleBand.jsx";
import { modulGlieder, seiteHalten, STADT, teilLesen, teilSetzen, UEBERBLICK, ZWILLING_MODUL_SCHALTER } from "../lib/zwillingModul1224.js";

const app = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8"), von = app.indexOf("const NAVG=["), bis = app.indexOf("\n];", von);
const NAVG = new Function("I", `return ${app.slice(von + "const NAVG=".length, bis + 2)}`)(new Proxy({}, { get: (_, k) => String(k) }));
// les clés de la production qui décident du menu
const PROD = { "tagesbericht:modul": "an", "tagesbericht:erinnerung": "an", "tagesbericht:design": "an", "zwilling:mein_zwilling_1205": "an", "ui:ressort_zwilling_1205": "an", "zwilling:regler_1213": "an", "nav:ordnung_premium_1214": "an", "ui:zwilling_menue_oben_1206": "an", "zwilling:nach_planspiel_1223": "an", "concept:planspiel_1215": "an", "planspiel:rechte_1223": "an" };
const MIT = { ...PROD, [ZWILLING_MODUL_SCHALTER]: "an" };
/** Le menu peint d'un profil, comme App.jsx le construit. */
const menue = (d) => {
  const allow = tagesberichtMenue([...ansichtenVon(d)], d, { istHauptprofil: true, istLeitung: istAdmin(d), darfStand: istAdmin(d) || d === "qm" });
  return { allow, nav: tagesberichtNav(NAVG.map(([g, l]) => [g, l.filter((it) => allow.includes(it[0]))]).filter((g) => g[1].length), allow, "doc") };
};
const mit = (karte, f) => { _readFromFuerBank(karte); try { return f(); } finally { _readFromFuerBank({}); } };
/** Ce que l'œil voit dans la barre de gauche : les têtes de module et les entrées sans module, dans l'ordre. */
const sichtbar = (nav) => nav.flatMap(([, l]) => l.map((it) => { const m = menueZentrale(it[0], nav); return !m ? it[1] : m.kopf ? m.titel : null; })).filter(Boolean);
afterEach(() => { teilSetzen(UEBERBLICK); _readFromFuerBank({}); });

describe("le module « Mein digitaler Zwilling »", () => {
  it("clé absente : l'écran d'hier, aucun module, la Steuerung à la Geschäftsführung et à l'Administrator", () => {
    mit(PROD, () => {
      for (const d of PLANSPIEL_PROFILE) { const { nav } = menue(d); expect(zentraleVon("mein_zwilling", nav), d).toBe(null); expect(reglerMenueAn(d), d).toBe(d === "chefin" || d === "master"); }
    });
  });
  it("chaque profil du bureau a ses trois onglets, dans l'ordre, et le bon est ouvert", () => {
    mit(MIT, () => {
      for (const d of PLANSPIEL_PROFILE) {
        const { nav } = menue(d);
        for (const [view, teil, offen] of [["mein_zwilling", UEBERBLICK, "Mein Überblick"], ["mein_zwilling", STADT, "Digitaler Zwilling"], ["zwilling_regler", UEBERBLICK, "Zwilling-Steuerung"], ["zwilling_regler", STADT, "Zwilling-Steuerung"]]) {
          const z = zentraleSicht(view, nav); expect(z && z.titel, `${d} ${view}`).toBe("Mein digitaler Zwilling");
          const g = modulGlieder(z.glieder, teil, () => true);
          expect(g.map((x) => x.label), d).toEqual(["Mein Überblick", "Digitaler Zwilling", "Zwilling-Steuerung"]);
          expect(g.filter((x) => x.an).map((x) => x.label), `${d} ${view} ${teil}`).toEqual([offen]);
          expect(new Set(g.map((x) => x.schluessel || x.view)).size).toBe(3);
        }
      }
    });
  });
  it("un compte sans profil du bureau n'a pas la Steuerung", () => { mit(MIT, () => { for (const d of ["mitarbeiter", "", null, undefined, "subunternehmer"]) expect(reglerMenueAn(d)).toBe(false); }); });
  it("le menu de gauche : une seule entrée au nom du module, tout le reste à sa place", () => {
    for (const d of PLANSPIEL_PROFILE) {
      const vorher = mit(PROD, () => sichtbar(menue(d).nav)), nachher = mit(MIT, () => sichtbar(menue(d).nav));
      expect(nachher, d).toEqual(vorher.filter((x) => x !== "Zwilling-Steuerung"));
      expect(nachher.filter((x) => x === "Mein digitaler Zwilling"), d).toHaveLength(1);
    }
  });
  it("l'entrée du module ouvre toujours « Mein digitaler Zwilling »", () => {
    mit(MIT, () => { const { nav } = menue("chefin"), m = menueZentrale("mein_zwilling", nav); expect(m.kopf).toBe(true); expect(zentraleZiel(m.glieder, (v) => (v === "zwilling_regler" ? { zahl: 4 } : null), "mein_zwilling")).toBe("mein_zwilling"); });
  });
  it("la barre du bas du téléphone porte les mêmes boutons qu'avant, dans chaque profil, avec et sans usage mesuré", () => {
    const leiste = (karte, d, nutzung, aktuell, anzahl) => mit(karte, () => { const { nav } = menue(d); return mobbarAnsichten(gruppenOrdnen(nav, nutzung, { an: true }), nutzung, { aktuell, anzahl }).map((x) => x[0]); });
    for (const d of PLANSPIEL_PROFILE) for (const nutzung of [null, { gemessen: true, jeAnsicht: { plan: 9, fuel: 7, ln: 5, dokumente: 4, fzliste: 3, lohnauto: 3 }, jeGruppe: {} }]) for (const anzahl of [2, 3]) for (const aktuell of ["lage", "mein_zwilling", ansichtenVon(d)[0]])
      expect(leiste(MIT, d, nutzung, aktuell, anzahl), `${d} ${aktuell} ${anzahl}`).toEqual(leiste(PROD, d, nutzung, aktuell, anzahl));
    // l'onglet ouvert se montre, comme toute vue ouverte ; le reste de la barre ne change pas
    for (const d of PLANSPIEL_PROFILE) { const l = leiste(MIT, d, null, "zwilling_regler", 2); expect(l[0], d).toBe("zwilling_regler"); expect(l, d).toHaveLength(2); }
  });
  it("un clic : le même chemin que le menu, et le côté choisi", () => {
    mit(MIT, () => {
      const { nav } = menue("fuhrpark"), go = vi.fn(() => true), vorher = vi.fn(), g = modulGlieder(zentraleSicht("zwilling_regler", nav).glieder, teilLesen(), go, vorher);
      g[1].waehle(); expect(go).toHaveBeenLastCalledWith("mein_zwilling"); expect(teilLesen()).toBe(STADT); expect(vorher).toHaveBeenCalledTimes(1);
      const h = modulGlieder(zentraleSicht("mein_zwilling", nav).glieder, teilLesen(), go, vorher);
      h[1].waehle(); expect(go).toHaveBeenCalledTimes(1);   // déjà là : rien
      h[0].waehle(); expect(teilLesen()).toBe(UEBERBLICK); expect(go).toHaveBeenCalledTimes(1);   // le même écran : la ville se ferme, l'app ne change pas de vue
      const zu = modulGlieder(zentraleSicht("zwilling_regler", nav).glieder, teilLesen(), () => false); zu[1].waehle(); expect(teilLesen()).toBe(UEBERBLICK);   // refusé : rien ne reste choisi
    });
  });
  it("la page qui part remet « Mein Überblick », après ses enfants seulement", async () => {
    const zu = seiteHalten(); teilSetzen(STADT); zu(); expect(teilLesen()).toBe(STADT); await Promise.resolve(); expect(teilLesen()).toBe(UEBERBLICK);
    const a = seiteHalten(); teilSetzen(STADT); a(); const b = seiteHalten(); await Promise.resolve(); expect(teilLesen()).toBe(STADT); b(); await Promise.resolve();
  });
  it("la ligne du module est la ligne des autres modules : même élément, trois onglets, l'ouvert marqué", () => {
    mit(MIT, () => {
      const { nav } = menue("lohn"), html = renderToStaticMarkup(<ZentraleBand view="mein_zwilling" nav={nav} go={() => {}} />);
      expect(html).toMatch(/^<section class="zentrale no-print"/); expect(html).toContain('data-anker="zentrale.zwilling"');
      expect(html.match(/class="zentrale-glied/g)).not.toBe(null); expect(html.match(/<b class="zentrale-glied-t">/g)).toHaveLength(3);
      expect(html.match(/aria-current="page"/g)).toHaveLength(1); expect(html).toMatch(/aria-current="page"[^>]*zentrale\.zwilling\.mein_zwilling\.ueberblick/);
    });
    mit(PROD, () => expect(renderToStaticMarkup(<ZentraleBand view="mein_zwilling" nav={menue("lohn").nav} go={() => {}} />)).toBe(""));
  });
});

describe("la liste fermée des endroits changés (l'entête des autres modules ne bouge pas)", () => {
  const wurzel = fileURLToPath(new URL("../../", import.meta.url));
  for (const f of Object.keys(MODUL_1224)) it(`${f.split("/").pop()} : sans le module, le fichier de la production d'avant, à l'octet`, () => {
    try { execFileSync("git", ["cat-file", "-e", `${VOR_MODUL}^{commit}`], { cwd: wurzel, stdio: "ignore" }); } catch { return; }
    expect(vorModul1224(f, readFileSync(new URL(`../../${f}`, import.meta.url), "utf8"))).toBe(execFileSync("git", ["show", `${VOR_MODUL}:${f}`], { cwd: wurzel, encoding: "utf8", maxBuffer: 1 << 26 }));
  });
});
