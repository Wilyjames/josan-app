// T45.5 (19.11.2026, M6.a2-droits) — Geschäftsführung : outils de pilotage PAR Abteilung,
// SANS retirer les menus. Propriétaire 16.11 ~17:44Z (DECISIONS-PROPRIETAIRE l.1290) : « chaque menu
// de la Geschäftsführung donne des outils de pilotage par Abteilung, pour toutes les Abteilungen sauf
// Disposition et Kommunikation — PAS qu'on retire les menus ».
// Clé neuve gf:abteilung_steuerung_1119 (AUS). AUS : rien n'est monté. Le menu (NAVG, ligne NAV) ne bouge pas.
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import {
  GF_ABTEILUNG_SCHALTER, GF_STEUERUNG_GRUPPEN, GF_STEUERUNG_OHNE, gfSteuerungZiel, gruppeVon,
  gfAbteilungWerkzeuge, gfAbteilungSteuerungAn, GF_STEUERUNG_RECHT, darfGfSteuerung,
} from "../gfAbteilungSteuerung.js";
import { rechteKatalog, SONDERRECHTE, SONDERRECHTE_HINTER_SCHALTER, RECHT_HINTER_SCHALTER } from "../../../lib/rechteKatalog.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { NACH_W4 } from "../../../../scripts/w4/rechte-saat.mjs";
import GfAbteilungLeiste, { GfAbteilungLeisteSicht } from "../components/GfAbteilungLeiste.jsx";
import { gfAbteilungsKontrolle, NICHT_GEMESSEN } from "../gfKontrolle.js";
import { DISPO_ALLOW } from "../../../lib/roles.js";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
const block = APP.slice(APP.indexOf("const NAVG=["), APP.indexOf("\n];", APP.indexOf("const NAVG=[")));
// Le VRAI menu, lu dans la source : [[groupe, [[vue, …]…]]…] (plusieurs groupes peuvent partager une ligne).
const NAVG = (() => {
  const gs = [...block.matchAll(/\["([A-ZÄÖÜ][A-ZÄÖÜ &]+)",\[/g)];
  return gs.map((m, i) => {
    const seg = block.slice(m.index + m[0].length, i + 1 < gs.length ? gs[i + 1].index : block.length);
    return [m[1], [...seg.matchAll(/\["([a-z][a-z0-9_]*)","/g)].map((v) => [v[1], v[1], null])];
  });
})();
const GRUPPEN = NAVG.map((g) => g[0]);
const AN = () => true, AUS = () => false;
const PROFILE = Object.keys(DISPO_ALLOW);

describe("T45.5 · le menu ne change pas", () => {
  it("NAVG tel qu'à la base e27d61b295 (empreinte du bloc)", () => {
    expect(createHash("md5").update(block.replace('["assistent","Wily",', () => '["assistent","Josan-Assistent",')).digest("hex")   /* WILY-1224 (ordre du Chef, 24.12.) : seul ce mot a changé */).toBe("22e85e355cd146982eedb6e5f06938ac");
  });
  it("la ligne NAV d'App.jsx ne lit pas la clé T45.5 (aucun menu ajouté ni retiré)", () => {
    const nav = APP.slice(APP.indexOf("const NAV=projektierungNav("), APP.indexOf("\n", APP.indexOf("const NAV=projektierungNav(")));
    expect(nav.length).toBeGreaterThan(0);
    expect(nav).not.toMatch(/GfAbteilung|gfSteuerung|abteilung_steuerung/);
  });
  it("les groupes nommés existent dans NAVG (Abteilungen et exclusions)", () => {
    for (const g of [...Object.keys(GF_STEUERUNG_GRUPPEN), ...GF_STEUERUNG_OHNE]) expect(GRUPPEN, g).toContain(g);
    for (const g of Object.keys(GF_STEUERUNG_GRUPPEN)) expect(GF_STEUERUNG_OHNE).not.toContain(g);
  });
});

describe("T45.5 · AUS (défaut) : rien", () => {
  it("la clé est neuve, sans lecteur en dehors de son module ; absente → AUS", () => {
    expect(GF_ABTEILUNG_SCHALTER).toBe("gf:abteilung_steuerung_1119");
    expect(gfAbteilungSteuerungAn()).toBe(false);
  });
  it("aucune vue, aucun profil ne reçoit d'outil sous AUS", () => {
    for (const p of PROFILE) for (const [, items] of NAVG) for (const [v] of items) expect(gfSteuerungZiel(p, v, NAVG, AUS)).toBeNull();
    expect(gfSteuerungZiel("chefin", "lohnauto", NAVG)).toBeNull();   // le vrai interrupteur, absent du banc
  });
  it("le composant rend une chaîne vide sous AUS (aucun hook de lecture n'est appelé)", () => {
    for (const v of ["lohnauto", "fzliste", "qmcockpit", "rentab"]) {
      expect(renderToStaticMarkup(createElement(GfAbteilungLeiste, { drole: "chefin", view: v, nav: NAVG, an: AUS }))).toBe("");
    }
  });
  it("T45.5 ne lit AUCUNE autre clé gf: que la sienne (les clés GF refusées le 16.11 restent hors du lot)", () => {
    for (const f of ["../gfAbteilungSteuerung.js", "../components/GfAbteilungLeiste.jsx"]) {
      const src = readFileSync(new URL(f, import.meta.url), "utf8");
      const gfKeys = [...src.matchAll(/["'`](gf:[a-z0-9_]+)["'`]/g)].map((m) => m[1]);
      for (const k of gfKeys) expect(k, f).toBe("gf:abteilung_steuerung_1119");
      expect(src).not.toMatch(/gfProfilV2An|gfCockpitPeriodeAn|kachelNichtGemessenAn/);
    }
  });
});

describe("T45.5 · \"an\" : chaque menu d'Abteilung de la GF porte ses outils", () => {
  it("chefin : chaque vue d'un groupe d'Abteilung → l'Abteilung de ce groupe", () => {
    for (const [g, items] of NAVG) {
      for (const [v] of items) {
        if (gruppeVon(v, NAVG) !== g) continue;   // une vue présente dans deux groupes se range au premier
        const z = gfSteuerungZiel("chefin", v, NAVG, AN);
        if (GF_STEUERUNG_GRUPPEN[g]) expect(z, v).toEqual({ gruppe: g, rolle: GF_STEUERUNG_GRUPPEN[g] });
        else expect(z, v).toBeNull();
      }
    }
  });
  it("Disposition (PLANUNG, MATERIAL, KRAFTSTOFF, UNTERKUNFT & FAHRTEN) et Kommunikation : jamais", () => {
    for (const v of ["plan", "material", "matverfolgung", "fuel", "unterkunft", "fahrgemeinschaft", "showroom", "wa", "unbest", "antr"]) {
      expect(gfSteuerungZiel("chefin", v, NAVG, AN), v).toBeNull();
    }
  });
  it("les autres profils : jamais (les menus des Abteilungen elles-mêmes ne changent pas)", () => {
    for (const p of PROFILE.filter((x) => x !== "chefin")) expect(gfSteuerungZiel(p, "lohnauto", NAVG, AN), p).toBeNull();
  });
  it("les huit groupes : Koordination, Statistik, Fuhrpark, Personal & Kosten, Lohn, Verwaltung, Projektmanagement, Qualität", () => {
    expect(Object.keys(GF_STEUERUNG_GRUPPEN).sort()).toEqual(["FUHRPARK", "KOORDINATION", "LOHN", "PERSONAL & KOSTEN", "PROJEKTMANAGEMENT", "QUALITÄT", "STATISTIK", "VERWALTUNG"]);
  });
  it("les gestes mènent à des écrans que la GF a déjà (aucun droit neuf)", () => {
    const w = gfAbteilungWerkzeuge({ rolle: "lohn" });
    for (const [v] of w.gesten) expect(DISPO_ALLOW.chefin, v).toContain(v);
  });
});

describe("T45.5 · les outils d'une Abteilung (pur)", () => {
  const jetzt = new Date("2026-11-19T10:00:00Z");
  const todos = [
    { id: 1, besitzerRolle: "lohn", status: "offen", deadline: "2026-11-01" },
    { id: 2, besitzerRolle: "lohn", status: "blockiert" },
    { id: 3, besitzerRolle: "lohn", status: "erledigt" },
    { id: 4, besitzerRolle: "fuhrpark", status: "offen" },
  ];
  const ziele = [{ rolle: "lohn", status: "offen" }, { rolle: "lohn", status: "gemeldet" }, { rolle: "lohn", status: "erreicht" }, { rolle: "qm", status: "offen" }];
  const berichte = [{ abteilung: "lohn", status: "neu" }, { abteilung: "lohn", status: "erledigt" }, { abteilung: "fuhrpark", status: "neu" }];

  it("compte SA seule Abteilung", () => {
    const w = gfAbteilungWerkzeuge({ rolle: "lohn", todos, ziele, berichte, jetzt });
    expect(w.aufgaben).toEqual({ offen: 2, ueberfaellig: 1, blockiert: 1 });
    expect(w.ziele).toEqual({ offen: 2, zuPruefen: 1 });
    expect(w.berichte).toEqual({ neu: 1 });
  });
  it("non lu ≠ 0 : null partout, et l'écran dit « nicht gemessen »", () => {
    const w = gfAbteilungWerkzeuge({ rolle: "lohn" });
    expect(w.aufgaben).toEqual({ offen: null, ueberfaellig: null, blockiert: null });
    expect(w.ziele).toEqual({ offen: null, zuPruefen: null });
    expect(w.berichte).toEqual({ neu: null });
    expect(w.ampel).toBe("");
    expect(w.haupt).toBe(NICHT_GEMESSEN);
    const html = renderToStaticMarkup(createElement(GfAbteilungLeisteSicht, { w, gruppe: "LOHN" }));
    expect(html).toContain(NICHT_GEMESSEN);
    expect(html).not.toMatch(/offen <b>0<\/b>/);
  });
  it("la Lage = la tuile du Zahlen-Cockpit (mêmes calculs) ; alarme de tuile → beobachten", () => {
    const { kacheln } = gfAbteilungsKontrolle({ fuhrpark: { kfzKosten: 100, fahrzeuge: 4, tuevFaellig: 2 } }, null, null);
    const kachel = kacheln.find((k) => k.rolle === "fuhrpark");
    const w = gfAbteilungWerkzeuge({ rolle: "fuhrpark", kachel });
    expect(w.titel).toBe("Fuhrpark");
    expect(w.ampel).toBe("gelb");
    expect(w.metriken).toBe(kachel.metriken);
  });
  it("chaque Abteilung outillée a sa tuile dans le Zahlen-Cockpit (Projektmanagement : avec les LV-Lose)", () => {
    const { kacheln } = gfAbteilungsKontrolle({}, null, null);
    const rollen = new Set(kacheln.map((k) => k.rolle));
    for (const r of new Set(Object.values(GF_STEUERUNG_GRUPPEN))) if (r !== "projektmanager") expect(rollen, r).toContain(r);
  });
  it("l'écran : titre, gestes filtrés par l'allow, ancre", () => {
    const w = gfAbteilungWerkzeuge({ rolle: "lohn", todos, ziele, berichte, jetzt });
    const html = renderToStaticMarkup(createElement(GfAbteilungLeisteSicht, { w, gruppe: "LOHN", istErreichbar: (v) => v !== "berichte" }));
    expect(html).toContain('data-anker="t45-5.gf-abteilung-steuerung"');
    expect(html).toContain('data-rolle="lohn"');
    expect(html).toContain("Lohnbuchhaltung");
    expect(html).toContain('data-ziel="todosall"');
    expect(html).not.toContain('data-ziel="berichte"');
  });
});

describe("T45.5 · qui reçoit les outils : un DROIT, pas un nom de rôle", () => {
  it("sonder.gf_abteilung_steuerung est au catalogue sous la clé AN, standard la Geschäftsführung", () => {
    // Comme sonder.vertrag_kontingent_freigabe : AUS, le catalogue du code (et l'écran des droits) est celui d'hier.
    expect(rechteKatalog().find((x) => x.recht === GF_STEUERUNG_RECHT)).toBeUndefined();
    expect(SONDERRECHTE.some((x) => x.recht === GF_STEUERUNG_RECHT)).toBe(false);
    expect(RECHT_HINTER_SCHALTER[GF_STEUERUNG_RECHT]).toBe(GF_ABTEILUNG_SCHALTER);
    expect(NACH_W4.has(GF_STEUERUNG_RECHT)).toBe(true);
    schalterLeserSetzen(() => ({ [GF_ABTEILUNG_SCHALTER]: "an" }));
    try {
      const e = rechteKatalog().find((x) => x.recht === GF_STEUERUNG_RECHT);
      expect(e).toBeTruthy();
      expect(e.art).toBe("sonder");
      expect(e.standard).toEqual(["chefin"]);
      expect(e.unentziehbar).toEqual(["master"]);
    } finally { schalterLeserSetzen(null); }
  });
  it("la migration 20261119191000 sème le catalogue (texte du code) et la seule Geschäftsführung, au premier passage", () => {
    const sql = readFileSync(new URL("../../../../supabase/migrations/20261119191000_t45_5_gf_abteilung_steuerung_recht.sql", import.meta.url), "utf8");
    const [e] = SONDERRECHTE_HINTER_SCHALTER.filter((x) => x.recht === GF_STEUERUNG_RECHT);
    const lit = (x) => "'" + String(x).replace(/'/g, "''") + "'";
    for (const t of [e.label, e.erklaerung, e.gruppe]) expect(sql, t).toContain(lit(t));
    expect(sql).toContain("('" + GF_STEUERUNG_RECHT + "', 'sonder', ");
    expect(sql).toContain("array['chefin']::text[], array['master']::text[])");
    expect(sql).toMatch(/on conflict \(recht\) do nothing;/);
    const rp = sql.slice(sql.indexOf("insert into public.role_permissions"));
    expect(rp).toContain("('geschaeftsfuehrung', '" + GF_STEUERUNG_RECHT + "')");
    expect((rp.match(/\('[a-z_]+', 'sonder\.gf_abteilung_steuerung'\)/g) || []).length).toBe(1);
    expect(sql).toMatch(/if v_erster and to_regclass\('public\.role_permissions'\)/);
    const ohneKommentar = sql.split("\n").filter((z) => !z.trim().startsWith("--")).join("\n");
    expect(ohneKommentar).not.toMatch(/\b(delete|update|drop|alter|truncate)\b/i);
  });
  it("sans table lue : le standard du catalogue (comportement du premier rendu inchangé)", () => {
    expect(darfGfSteuerung("chefin")).toBe(true);
    for (const p of PROFILE.filter((x) => x !== "chefin")) expect(darfGfSteuerung(p), p).toBe(false);
  });
  it("le code ne compare plus de nom de rôle (rollen-inventar-wache)", () => {
    for (const f of ["../gfAbteilungSteuerung.js", "../components/GfAbteilungLeiste.jsx"]) {
      const src = readFileSync(new URL(f, import.meta.url), "utf8");
      expect(src).not.toMatch(/GF_STEUERUNG_PROFIL|\.rolle === "qm"|drole: "chefin"/);
    }
  });
});

describe("T45.5 · l'hôte (App.jsx)", () => {
  it("monté une fois, avec le menu MONTRÉ (NAV), le profil et le même jeu de données que le GF-Cockpit", () => {
    const m = APP.match(/<GfAbteilungLeiste [^\n]*?\/>/g) || [];
    expect(m.length).toBe(2);   // HF 22.11 (gf:abteilung_steuerung_unten_1122) : deux places EXCLUSIVES — en tête sous AUS, en bas sous AN ; une seule montée à l'exécution (banc m3-hf-gf-steuerung-unten-1122)
    expect(m[0]).toBe(m[1]);
    for (const p of ["view={view}", "drole={drole}", "nav={NAV}", "data={data}", "goto={go}", "istErreichbar={(v)=>allow.includes(v)}"]) expect(m[0], p).toContain(p);
    expect(APP).toMatch(/import GfAbteilungLeiste from "\.\.\/modules\/koordination\/components\/GfAbteilungLeiste\.jsx";/);
  });
});
