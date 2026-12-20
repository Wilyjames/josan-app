// ============================================================
//  HOTFIX 14.12 — clé nav:ordnung_premium_1214 : la barre verticale rangée, « Cockpit » en tête, « Zwilling-Steuerung ».
//   AUS (absente, « aus », autre valeur, carte illisible) : tagesberichtNav, gruppenOrdnen, zentraleVon, menueZentrale,
//     zentraleSicht rendent le menu et les noms d'aujourd'hui (paires, même tableau).
//   AN : pour chaque profil, Cockpit premier, sections dans l'ordre de la fiche, aucune entrée ajoutée ni retirée,
//     id / icône / droits inchangés ; noms nouveaux dans la barre, la bande, le fil d'Ariane et la loupe.
//  Le menu de chaque profil est rejoué depuis NAVG (App.jsx, lu, jamais modifié) filtré par DISPO_ALLOW.
//  Données inventées, aucun nom de personne.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { tagesberichtNav, tagesberichtMenue, tagesberichtSchalterStand } from "../../modules/tagesbericht/schalter.js";
import { gruppenOrdnen, mobbarAnsichten } from "../../lib/menue.js";
import { zentraleVon, zentraleSicht, menueZentrale, ZENTRALEN } from "../../modules/gemeinsam/zentralen.js";
import { NAV_ORDNUNG_SCHALTER, SEKTIONEN, COCKPIT_GRUPPE, navOrdnen, navVorOrdnung } from "../../lib/navOrdnungPremium1214.js";
import { DISPO_ALLOW } from "../../lib/roles.js";
import { sucheAlles as suche } from "../../lib/globalSuche.js";
import { fadenBauen } from "../../lib/navigation/faden.js";
import { pjBereichKopf, pjSchirmTeil } from "../../modules/projekte/pjKopf.js";

afterEach(() => { schalterLeserSetzen(null); });
const K = NAV_ORDNUNG_SCHALTER;
const PROD = { "tagesbericht:modul": "an", "zwilling:mein_zwilling_1205": "an", "ui:ressort_zwilling_1205": "an", "zwilling:regler_1213": "an", "ui:zwilling_menue_oben_1206": "an" };
const karte = (k) => schalterLeserSetzen(k === null ? null : () => k);

const APP = readFileSync("src/legacy/App.jsx", "utf8");
const a = APP.indexOf("const NAVG=[");
const NAVG_CODE = APP.slice(a + "const NAVG=".length, APP.indexOf("]];", a) + 2);
const I = new Proxy({}, { get: (_, k) => "ic-" + String(k) });
const NAVG = new Function("I", "kastenKarte", `return ${NAVG_CODE};`)(I, () => ({}));

/** Le menu peint de la coque : NAVG filtré par la liste du profil, puis tagesberichtNav (comme App.jsx l.4040–4041). */
function menu(drole, { tb = true } = {}) {
  let allow = DISPO_ALLOW[drole];
  if (tb) allow = tagesberichtMenue(allow, drole, { istHauptprofil: true, istLeitung: drole === "chefin" || drole === "master" || drole === "teamleiter", darfStand: false });
  const nav = NAVG.map(([g, items]) => [g, items.filter((it) => allow.includes(it[0]))]).filter((g) => g[1].length);
  return { nav: tagesberichtNav(nav, allow, "ic-doc"), allow };
}
/** Ce que la barre plate MONTRE : une ligne par tête de Zentrale ou entrée isolée, dans l'ordre. */
function sichtbar(nav) {
  const out = [];
  for (const [, items] of nav) for (const [id, lbl] of items) {
    const m = menueZentrale(id, nav);
    if (!m) out.push(lbl); else if (m.kopf) out.push(m.titel);
  }
  return out;
}
const PROFILE = Object.keys(DISPO_ALLOW);
const flach = (nav) => nav.flatMap((g) => g[1]);

describe("AUS : la nav d'aujourd'hui (paires)", () => {
  for (const k of [null, {}, PROD, { ...PROD, [K]: "aus" }, { ...PROD, [K]: "AN" }, { ...PROD, [K]: true }]) {
    for (const p of PROFILE) {
      it(`${JSON.stringify(k && k[K])} · ${p}`, () => {
        karte(k && k[K] !== undefined ? { ...k, [K]: undefined } : k);
        const heute = menu(p);
        const s0 = JSON.stringify(heute.nav), v0 = JSON.stringify(sichtbar(heute.nav));
        const g0 = JSON.stringify(gruppenOrdnen(heute.nav, { gemessen: false, jeAnsicht: {} }, { an: true }));
        karte(k);
        const n = menu(p);
        expect(JSON.stringify(n.nav)).toBe(s0);
        expect(JSON.stringify(sichtbar(n.nav))).toBe(v0);
        expect(JSON.stringify(gruppenOrdnen(n.nav, { gemessen: false, jeAnsicht: {} }, { an: true }))).toBe(g0);
      });
    }
  }
  it("le tableau reçu, le même", () => {
    karte(PROD);
    const n = [["X", [["lage", "Lage", "i"]]]];
    expect(navOrdnen(n, () => "assistenz")).toBe(n);
    expect(navVorOrdnung(n)).toBe(null);
  });
  it("l'écran « Cockpit » de la Disposition garde son nom (barre, bande, fil, loupe)", () => {
    karte(PROD);
    const { nav, allow } = menu("chefin");
    expect(flach(nav).find((it) => it[0] === "cockpit")[1]).toBe("Cockpit");
    expect(zentraleSicht("cockpit", nav).glieder.find((g) => g.view === "cockpit").label).toBe("Cockpit");
    expect(fadenBauen({ navg: NAVG, view: "cockpit" })[1].text).toBe("Cockpit");
    expect(pjBereichKopf("cockpit", null)).toBe(null);   // la barre du haut : le libellé de NAVG, « Cockpit »
    const schirme = nav.flatMap(([grp, items]) => items.map(([id, lbl]) => ({ view: id, label: lbl, gruppe: grp })));
    expect(suche("tagesübersicht", { schirme, nav, allow }).some((x) => x.view === "cockpit")).toBe(false);
  });
  it("les noms d'aujourd'hui : Assistenz, Regler", () => {
    karte(PROD);
    expect(zentraleVon("lage").titel).toBe("Assistenz");
    const n = menu("chefin").nav;
    expect(sichtbar(n)).toContain("Assistenz");
    expect(sichtbar(n)).toContain("Regler");
    expect(sichtbar(n)).not.toContain("Cockpit");
    expect(tagesberichtSchalterStand() & 128).toBe(0);
  });
});

describe("AN : Cockpit en tête, sections, aucun accès changé", () => {
  const ORDNUNG = SEKTIONEN.map(([, name]) => name);
  for (const p of PROFILE) {
    it(p, () => {
      karte(PROD);
      const heute = menu(p).nav;
      karte({ ...PROD, [K]: "an" });
      const n = menu(p).nav;
      // mêmes entrées, mêmes ids et icônes ; seul le libellé de zwilling_regler change
      const ids = (x) => flach(x).map((it) => it[0]).sort();
      expect(ids(n)).toEqual(ids(heute));
      const parId = (x) => Object.fromEntries(flach(x).map((it) => [it[0], it]));
      const h = parId(heute);
      for (const it of flach(n)) {
        expect(it[2]).toBe(h[it[0]][2]);
        expect(it[1]).toBe(it[0] === "zwilling_regler" ? "Zwilling-Steuerung" : it[0] === "cockpit" ? "Tagesübersicht" : h[it[0]][1]);
      }
      // les groupes suivent l'ordre des sections, sans doublon
      const g = n.map((x) => x[0]);
      expect(new Set(g).size).toBe(g.length);
      const r = g.map((x) => ORDNUNG.indexOf(x));
      expect(r.every((x) => x >= 0)).toBe(true);
      expect(r).toEqual(r.slice().sort((x, y) => x - y));
      expect(g).not.toContain("WEITERE");
      const v = sichtbar(n);
      if (flach(n).some((it) => it[0] === "lage")) { expect(g[0]).toBe(COCKPIT_GRUPPE); expect(v[0]).toBe("Cockpit"); }
      expect(v).not.toContain("Assistenz");
      expect(v).not.toContain("Regler");
      if (v.includes("Mein Konto")) expect(v[v.length - 1]).toBe("Mein Konto");
      // la propriétaire : Kommunikation et Lohn & Gehalt dans les 10 premiers ; le Zwilling juste après Koordination
      for (const w of ["Kommunikation", "Lohn & Gehalt"]) if (v.includes(w)) expect(v.indexOf(w), `${p} : ${w}`).toBeLessThan(10);
      const zw = v.findIndex((x) => ["Digitaler Zwilling", "Mein digitaler Zwilling", "Zwilling-Steuerung", "Mein Tagesbericht"].includes(x));
      if (zw !== -1) expect(v[zw - 1], `${p} : avant le Zwilling`).toBe(v.includes("Koordination") ? "Koordination" : "Cockpit");
      // les têtes de Zentrale : les mêmes écrans repliés qu'aujourd'hui
      for (const it of flach(n)) {
        karte(PROD); const m0 = menueZentrale(it[0], heute);
        karte({ ...PROD, [K]: "an" }); const m1 = menueZentrale(it[0], n);
        expect(m1 && m1.glieder).toEqual(m0 && m0.glieder);
        expect(m1 && m1.kopf).toBe(m0 && m0.kopf);
      }
    });
  }
  it("chefin : l'ordre exact de la barre", () => {
    karte({ ...PROD, [K]: "an" });
    expect(sichtbar(menu("chefin").nav)).toEqual(["Cockpit", "Koordination", "Digitaler Zwilling", "Mein digitaler Zwilling", "Zwilling-Steuerung", "Mein Tagesbericht", "Disposition", "Kraftstoff", "Kommunikation", "Lohn & Gehalt", "Projekte", "Leistungsnachweise", "Controlling", "Qualitätsmanagement",
      "Personal", "Material", "Fuhrpark", "Unterkunft", "Fahrgemeinschaften",
      "Protokoll & Archiv", "Verwaltung & System", "Mein Konto"]);
    const v = sichtbar(menu("chefin").nav);
    expect(v[0]).toBe("Cockpit");
    expect(v.indexOf("Mein digitaler Zwilling")).toBe(v.indexOf("Digitaler Zwilling") + 1);
    expect(v.indexOf("Zwilling-Steuerung")).toBe(v.indexOf("Mein digitaler Zwilling") + 1);
  });
  it("Nach Nutzung ordnen : l'ordre de la maison tient (COCKPIT premier) ; la barre du bas du téléphone ne bouge pas", () => {
    for (const p of ["chefin", "master", "teamleiter", "verwaltung", "einsatzleiter"]) {
      karte(PROD);
      const heute = menu(p).nav;
      const nutz = { gemessen: true, jeAnsicht: { fzliste: 40, plan: 30, konto: 20 } };
      const mob0 = (nu) => JSON.stringify(mobbarAnsichten(gruppenOrdnen(heute, nu, { an: true }), nu, { aktuell: "plan" }).map((it) => it[0]));
      const m0 = [mob0(nutz), mob0({ gemessen: false, jeAnsicht: {} })];
      karte({ ...PROD, [K]: "an" });
      const n = menu(p).nav;
      const o = gruppenOrdnen(n, nutz, { an: true });
      expect(o[0][0]).toBe(COCKPIT_GRUPPE);
      expect(o.map((g) => g[0])).toEqual(n.map((g) => g[0]));   // l'ordre de la maison tient, usage ou non
      expect(gruppenOrdnen(n, nutz, { an: false }).map((g) => g[0])).toEqual(n.map((g) => g[0]));
      const mob1 = (nu) => JSON.stringify(mobbarAnsichten(gruppenOrdnen(n, nu, { an: true }), nu, { aktuell: "plan" }).map((it) => it[0]));
      expect([mob1(nutz), mob1({ gemessen: false, jeAnsicht: {} })]).toEqual(m0);
    }
  });
  it("bande, fil d'Ariane, loupe : le nouveau nom", () => {
    karte({ ...PROD, [K]: "an" });
    const { nav, allow } = menu("chefin");
    expect(zentraleVon("lage", nav).titel).toBe("Cockpit");
    expect(zentraleVon("lage", nav).id).toBe("assistenz");
    expect(zentraleSicht("lage", nav).titel).toBe("Cockpit");
    expect(ZENTRALEN.find((z) => z.id === "assistenz").titel).toBe("Assistenz");   // la table reste celle d'hier
    expect(tagesberichtSchalterStand() & 128).toBe(128);
    const faden = fadenBauen({ navg: NAVG, view: "lage" });
    expect(faden[0].art).toBe("gruppe");
    expect(zentraleVon(faden[1].wert, nav).titel).toBe("Cockpit");
    const schirme = nav.flatMap(([grp, items]) => items.map(([id, lbl]) => { const mz = menueZentrale(id, nav); return { view: id, label: lbl, gruppe: (mz && mz.titel) || grp }; }));
    const r = suche("cockpit", { schirme, nav, allow });
    expect(Array.isArray(r)).toBe(true);
    expect(r.some((x) => x.view === "lage")).toBe(true);
    // l'écran « Cockpit » de la Disposition : « Tagesübersicht » dans la bande, le fil d'Ariane et la loupe
    expect(zentraleSicht("cockpit", nav).glieder.find((g) => g.view === "cockpit").label).toBe("Tagesübersicht");
    expect(fadenBauen({ navg: NAVG, view: "cockpit" })[1].text).toBe("Tagesübersicht");
    expect(pjBereichKopf("cockpit", null)).toBe("Tagesübersicht");   // la barre du haut (App.jsx : pjKopfTitel||label)
    expect(fadenBauen({ navg: NAVG, view: "cockpit" }).map(pjSchirmTeil(pjBereichKopf("cockpit", null)))[1].text).toBe("Tagesübersicht");
    expect(pjBereichKopf("plan", null)).toBe(null);
    expect(suche("tagesübersicht", { schirme, nav, allow }).some((x) => x.view === "cockpit")).toBe(true);
    expect(suche("cockpit", { schirme, nav, allow }).filter((x) => x.view === "cockpit").every((x) => x.titel !== "Cockpit")).toBe(true);
    const s = suche("zwilling-steuerung", { schirme, nav, allow });
    expect(s.some((x) => x.view === "zwilling_regler")).toBe(true);
  });
});
