// ============================================================
//  HOTFIX n°137 (21.12.2026, compte 3) — fix:wochenplan_assistent_oben_1220. Fiche : docs/schalter/fix-wochenplan-assistent-oben-1220.md.
//  Rendu calculé (react-dom/server, pas de DOM dans ce dépôt) :
//  ① AUS = octet : le rendu du Planungsassistent (bureau et téléphone) est le même, clé absente, « aus », autre valeur ou lecteur
//    qui lève ; la carte Tausch reste DANS la section, titre d'hier.
//  ② AN : au premier rendu (avant le portail) la ligne est à sa place ; la carte Tausch sort de la section (sœur, après elle),
//    titre « Tausch-Anträge » sur une ligne, plus de jargon.
//  ③ la pose du conteneur (`nachDerLeiste`) : juste après la barre des jours, avant les Baustellen ; rien sans barre ; ne lève jamais.
//  Le portail dans l'app réelle (ordre mesuré, 390 et 1280, UTC et Berlin) : scripts/wochenplan-oben-1220/captures.mjs.
//  Exécuté en UTC et en Europe/Berlin. DONNÉES INVENTÉES, aucun nom.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import PlanungsPanel from "../components/PlanungsPanel.jsx";
import { assistentObenAn, ASSISTENT_OBEN_SCHALTER, nachDerLeiste, tageLeiste } from "../assistentOben1220.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { akteurLeserSetzen } from "../../../lib/akteurKarte.js";
import { appStandMelden, _appStandLeeren } from "../../v2/anschluss/appStand.js";

const TAUSCH = { "concept:v2_tausch_verlauf_1220": "an", "concept:v2_tausch_echt_1219": "an", "concept:v2_echte_daten_1217": "an" };
const ANTRAEGE = [{ id: "t1", typ: "tausch", status: "genehmigt", schichtRef: { datum: "2026-12-16" } }];
const leer7 = () => Array.from({ length: 7 }, () => ({}));
const week = { tag: "KWt", monday: new Date(2026, 11, 14), blocks: [{ addr: "", rechnr: "", titles: ["Baustelle Nord", "", "", "", "", "", ""], days: leer7(), pers: [{ perDay: leer7() }] }] };
const karte = (k) => schalterLeserSetzen(() => ({ ...TAUSCH, ...k }));
const rendu = (telefon) => renderToStaticMarkup(h("div", { id: "rangee" }, h(PlanungsPanel, { week, telefon })));
const AUS_FORMEN = [{}, { [ASSISTENT_OBEN_SCHALTER]: "aus" }, { [ASSISTENT_OBEN_SCHALTER]: "ja" }];

/** Un mini-DOM (nœuds frères) : assez pour `insertBefore` et `nextSibling`. */
function knoten(name) {
  const n = { name, parentNode: null, kinder: null };
  Object.defineProperty(n, "nextSibling", { get() { const k = n.parentNode && n.parentNode.kinder; return k ? k[k.indexOf(n) + 1] || null : null; } });
  return n;
}
function eltern(...kinder) {
  const p = { kinder: [], insertBefore(x, vor) { if (x.parentNode) x.parentNode.kinder.splice(x.parentNode.kinder.indexOf(x), 1); const i = vor ? this.kinder.indexOf(vor) : -1; if (i < 0) this.kinder.push(x); else this.kinder.splice(i, 0, x); x.parentNode = this; } };
  for (const k of kinder) p.insertBefore(k, null);
  return p;
}

for (const tz of ["UTC", "Europe/Berlin"]) {
  describe(`fix:wochenplan_assistent_oben_1220 (${tz})`, () => {
    beforeEach(() => { process.env.TZ = tz; akteurLeserSetzen(() => ({ drole: "einsatzleiter" })); appStandMelden({ antraege: ANTRAEGE }, { an: () => true }); });
    afterEach(() => { schalterLeserSetzen(null); akteurLeserSetzen(null); _appStandLeeren(); });

    it("la clé : AUS par défaut (absente, « aus », autre valeur, lecteur qui lève), AN seulement « an »", () => {
      expect(ASSISTENT_OBEN_SCHALTER).toBe("fix:wochenplan_assistent_oben_1220");
      schalterLeserSetzen(null); expect(assistentObenAn()).toBe(false);
      karte({ [ASSISTENT_OBEN_SCHALTER]: "aus" }); expect(assistentObenAn()).toBe(false);
      karte({ [ASSISTENT_OBEN_SCHALTER]: "ja" }); expect(assistentObenAn()).toBe(false);
      schalterLeserSetzen(() => { throw new Error("x"); }); expect(assistentObenAn()).toBe(false);
      karte({ [ASSISTENT_OBEN_SCHALTER]: "an" }); expect(assistentObenAn()).toBe(true);
    });

    for (const telefon of [true, false]) {
      it(`AUS = octet (${telefon ? "téléphone" : "bureau"}) : même rendu pour chaque forme d'AUS ; Tausch dans la section, titre d'hier`, () => {
        const rendus = AUS_FORMEN.map((k) => { karte(k); return rendu(telefon); });
        schalterLeserSetzen(() => { throw new Error("x"); }); const ohneKarte = rendu(telefon);
        expect(new Set(rendus).size).toBe(1);
        expect(ohneKarte).not.toContain("wochenplan.assistent-oben");
        const html = rendus[0];
        expect(html).toContain("Tausch · vier Stände · echte Daten · nur lesen");
        expect(html.indexOf("data-v2-tausch-verlauf")).toBeLessThan(html.lastIndexOf("</section>"));
        expect(html.endsWith("</section></section></div>")).toBe(true);   // la carte (section) est la dernière enfant du panneau
        expect(html).not.toContain("wochenplan.assistent-oben");
      });

      it(`AN (${telefon ? "téléphone" : "bureau"}) : Tausch hors de la ligne, après elle ; titre « Tausch-Anträge » sur une ligne ; plus de jargon`, () => {
        karte({ [ASSISTENT_OBEN_SCHALTER]: "an" });
        const html = rendu(telefon);
        const panelEnde = html.indexOf("</section>", html.lastIndexOf('data-anker="planung.panel"'));
        const tausch = html.indexOf("data-v2-tausch-verlauf");
        expect(tausch).toBeGreaterThan(-1);
        // la carte est une sœur, après le panneau (le panneau ne la contient plus)
        karte({ [ASSISTENT_OBEN_SCHALTER]: "an", "concept:v2_tausch_verlauf_1220": "aus" });
        const ohneTausch = rendu(telefon);
        expect(html.startsWith(ohneTausch.slice(0, -"</div>".length))).toBe(true);
        expect(tausch).toBeGreaterThan(panelEnde);
        expect(html).toContain("Tausch-Anträge");
        expect(html).toMatch(/class="v2e-ueber" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis"/);
        expect(html).not.toMatch(/echte Daten|nur lesen|vier Stände/);
        // le panneau lui-même : même rendu qu'AUS, carte Tausch exceptée (rien d'autre ne change dans la ligne)
        karte({ "concept:v2_tausch_verlauf_1220": "aus" });
        expect(ohneTausch).toBe(rendu(telefon));
      });
    }

    it("la pose : juste après la barre des jours, avant les Baustellen ; idempotente ; rien sans barre ; ne lève jamais", () => {
      const kopf = knoten("kopf"), leiste = knoten("tage"), scroll = knoten("baustellen");
      const wm = eltern(kopf, leiste, scroll);
      const doc = { querySelector: (s) => (s === '[data-anker="plan"] .wm-tage-leiste' ? leiste : null) };
      const host = knoten("oben");
      expect(tageLeiste(doc)).toBe(leiste);
      expect(nachDerLeiste(host, doc)).toBe(true);
      expect(wm.kinder.map((k) => k.name)).toEqual(["kopf", "tage", "oben", "baustellen"]);
      expect(nachDerLeiste(host, doc)).toBe(true);
      expect(wm.kinder.map((k) => k.name)).toEqual(["kopf", "tage", "oben", "baustellen"]);
      expect(nachDerLeiste(knoten("x"), { querySelector: () => null })).toBe(false);
      expect(nachDerLeiste(knoten("x"), { querySelector: () => { throw new Error("x"); } })).toBe(false);
      expect(nachDerLeiste(knoten("x"), null)).toBe(false);
    });
  });
}
