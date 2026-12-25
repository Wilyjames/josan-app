// ============================================================
//  SMART CH9 · 12.11.2026 — banc « Zwilling depuis le plan et Was wäre, wenn »
//  (docs/PLAN-SMART-1112.md, CH9 ; le calcul vit dans le module M2,
//  src/modules/einsatzsteuerung/wochePruefen.js, qui APPELLE machbarkeit()).
//
//  FIN (plan) : la machbarkeit d'une semaine du plan rend ses lignes ; une
//  chaîne de remplacement montre « simulé : n conflits » avant le oui.
//  AUS : read_from["smart.zwilling_woche"] absent = rien de neuf à l'écran.
//  Les modules neufs sont importés à la demande : avant le chantier, chaque
//  assertion EIN rougit pour elle-même ; les gardes AUS restent vertes.
// ============================================================
import * as WP from "../wochePruefen.js";
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { welt } from "../../../lib/zwilling/__tests__/_musterstadt-welt.js";
import { AUSNAHME } from "../../../lib/bedarfsprognose.js";
import { ansichtenVon } from "../../../lib/roles.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";

const SCHALTER = "smart.zwilling_woche";
const PROFILE = ["einsatzleiter", "projektmanager", "chefin", "teamleiter", "statistiker"];
const lade = async (p) => { try { return await import(p); } catch { return null; } };
const rechner = () => lade("../wochePruefen.js");
const quelle = (p) => { try { return readFileSync(new URL(p, import.meta.url), "utf8"); } catch { return ""; } };
afterEach(() => _readFromFuerBank({}));

/** La semaine Musterstadt, plus deux postes OUVERTS : 325 BÜP le mercredi à
 *  Beispielhausen (Frieda tient déjà l'autre poste 325 ce jour-là), et 100 SI
 *  le lundi à Beispieldorf. */
function weltMitOffenen() {
  const w = welt();
  const [bh, bd] = w.weeks[0].blocks;
  bh.pers.push({ perDay: Array(7).fill(null).map(() => ({})) });
  bh.pers[1].perDay[2] = { funktion: "325 BÜP" };
  bd.days[0] = { ...bd.days[0], uhrzeit: "06:00-14:00", kunde: "Beispielkunde" };
  bd.pers.push({ perDay: Array(7).fill(null).map(() => ({})) });
  bd.pers[1].perDay[0] = { funktion: "100 SI" };
  return w;
}
const quellen = (w) => ({ week: w.weeks[0], weeks: w.weeks, sd: w.sd, verf: w.verf, antraege: w.antraege, dokumente: w.dokumente, jetzt: w.jetzt });

describe("CH9 · AUS : rien de neuf", () => {
  it("le panneau « Diese Woche prüfen » ne se monte pas sans l'interrupteur", async () => {
    _readFromFuerBank({});
    const m = await lade("../components/WochePruefen.jsx");
    const h = m ? renderToStaticMarkup(createElement(m.default, {})) : "";
    expect(h).toBe("");
  });
  it("l'hôte du remplacement ne simule que si l'interrupteur est lu « an »", () => {
    const src = quelle("../../ketten/components/ErsatzKetteHost.jsx");
    // Garde de rendu : AUS ⇒ aucune simulation (rien n'est chargé ni rendu).
    expect(/zwillingWocheAn\(\)\s*\?\s*<ErsatzSimulation /.test(src) || !src.includes("ErsatzSimulation")).toBe(true);
  });
});

describe("CH9 · EIN : la semaine du plan passe au Zwilling", () => {
  it("le module du Zwilling de la semaine existe", async () => {
    expect(await rechner()).not.toBeNull();
  });

  it("« Diese Woche prüfen » rend une ligne par poste ouvert, et la lacune où elle est", async () => {
    const m = await rechner();
    const r = m ? m.wochePruefen(quellen(weltMitOffenen())) : null;
    expect(r && r.gelesen).toBe(true);
    expect(r && r.posten).toBe(2);
    expect(r && r.schreibt).toBe(false);
    const z = (iso, code) => ((r && r.zeilen) || []).find((x) => x.iso === iso && x.code === code) || null;
    // Le BÜP du mercredi : Frieda tient déjà l'autre poste, Gustav a un Schein échu → lacune.
    expect(z("2026-10-14", "325") && [z("2026-10-14", "325").status, z("2026-10-14", "325").fehlt]).toEqual(["luecke", 1]);
    // Le SI du lundi : Carla, Dirk, Hans peuvent le tenir → couvert.
    expect(z("2026-10-12", "100") && z("2026-10-12", "100").status).toBe("gedeckt");
    expect(r && r.luecken).toBe(1);
  });

  it("sans semaine ou sans effectif : « nicht beurteilbar », aucun chiffre", async () => {
    const m = await rechner();
    const w = weltMitOffenen();
    expect(m ? m.wochePruefen({ ...quellen(w), week: null }) : null).toEqual({ gelesen: false, posten: null, luecken: null, zeilen: null, schreibt: false });
    expect(m ? m.wochePruefen({ ...quellen(w), sd: null }).gelesen : null).toBe(false);
  });

  it("le panneau rend le résultat de la semaine", async () => {
    const m = await rechner();
    const c = await lade("../components/WochePruefen.jsx");
    const r = m ? m.wochePruefen(quellen(weltMitOffenen())) : null;
    const h = c && c.WochePruefenErgebnis ? renderToStaticMarkup(createElement(c.WochePruefenErgebnis, { ergebnis: r })) : "";
    expect(h).toContain('data-anker="zwilling.woche.summe"');
    expect(h).toContain('data-status="luecke"');
    expect(h).toContain("Beispielhausen · 14.10.2026 · 325");
  });

  it("chaque profil prévu atteint le Wochenplan où le panneau se monte, et le voit EIN", async () => {
    _readFromFuerBank({ [SCHALTER]: "an" });
    const c = await lade("../components/WochePruefen.jsx");
    for (const p of PROFILE) {
      expect([p, ansichtenVon(p).includes("plan")]).toEqual([p, true]);
      const h = c ? renderToStaticMarkup(createElement(c.default, { week: null })) : "";
      expect([p, h.includes('data-anker="zwilling.woche.pruefen"')]).toEqual([p, true]);
    }
  });
});

describe("CH9 · EIN : la chaîne de remplacement simulée avant son oui", () => {
  const k = (ersatz) => ({ datum: "2026-10-13", funktion: "100 SI", baustelle: "Musterstadt", uhrzeit: "22:00-06:00", ersatz });
  const sim = async (ersatz, extra = {}) => {
    const m = await rechner();
    const w = welt();
    return m ? m.ersatzSimulieren({ weeks: w.weeks, sd: w.sd, verf: w.verf, antraege: w.antraege, dokumente: w.dokumente, kontext: k(ersatz), ...extra }) : null;
  };

  it("un remplaçant déjà planifié ailleurs ce jour-là : 1 conflit, nommé", async () => {
    const s = await sim("Hans Beispiel");
    expect(s && [s.gelesen, s.anzahl, s.konflikte[0] && s.konflikte[0].grund]).toEqual([true, 1, AUSNAHME.ANDERWEITIG_EINGEPLANT]);
    expect(s && s.schreibt).toBe(false);
  });
  it("un remplaçant libre : 0 conflit", async () => {
    const s = await sim("Carla Muster");
    expect(s && [s.gelesen, s.anzahl]).toEqual([true, 0]);
  });
  it("un remplaçant qui a dit « nein » : 1 conflit (nicht verfügbar)", async () => {
    const s = await sim("Emil Beispiel");
    expect(s && s.konflikte.map((x) => x.grund)).toEqual([AUSNAHME.NICHT_VERFUEGBAR]);
  });
  it("une personne inconnue de l'effectif n'est jamais « 0 conflit »", async () => {
    const s = await sim("Zora Unbekannt");
    expect(s && s.anzahl).toBe(1);
  });
  it("plan non lu : non jugeable, pas de chiffre", async () => {
    const s = await sim("Carla Muster", { weeks: null });
    expect(s && [s.gelesen, s.anzahl]).toEqual([false, null]);
  });
  it("l'écran dit « Simuliert auf dem Zwilling : n Konflikte » avant le oui", async () => {
    const c = await lade("../../ketten/components/ErsatzSimulation.jsx");
    const s = await sim("Hans Beispiel");
    const h = c && c.ErsatzSimulationErgebnis ? renderToStaticMarkup(createElement(c.ErsatzSimulationErgebnis, { sim: s })) : "";
    expect(h).toContain('data-anker="kette.simulation"');
    expect(h).toContain('data-konflikte="1"');
    expect(h).toContain("anderweitig eingeplant");
  });
  it("le contexte de la simulation se tire du dossier et de la semaine (jour, heure du Kasten)", async () => {
    const m = await rechner();
    const w = welt();
    const ktx = m ? m.simulationsKontext({ block: 0, tag: 1, funktion: "325 BÜP", baustelle: "Beispielhausen", ersatz: "Gustav Beispiel" }, w.weeks[0]) : null;
    expect(ktx && [ktx.datum, ktx.uhrzeit]).toEqual(["2026-10-13", "22:00-06:00"]);
  });
});

describe("CH9 · EIN : « Was wäre, wenn … » depuis la Herkunft", () => {
  it("la Lage branche le geste de la Herkunft vers le Zwilling, EIN seulement", () => {
    const src = quelle("../../smart/components/Lage.jsx");
    expect(src).toMatch(/onSimulation=\{wasWaereWenn\(lage, onGehZu\)\}/);
    expect(src).toMatch(/if \(!onGehZu \|\| !zwillingWocheAn\(\)\) return null;/);
  });
});

// 25.12.2026 · zwilling:dossier_1225 : « Diese Woche prüfen » et le dossier donnent la même réponse, par la même fonction.
describe("zwilling:dossier_1225 AN : la fonction du dossier", () => {
  const wochePruefen = (q) => WP.wochePruefen(q), karte = (an) => ({ "fix:homonyme_1222": "an", "hotfix:abdeckung_1214": "an", "hotfix:machbarkeit_paar_1215": "an", "hotfix:ruhe_wochengrenze_1215": "an", ...(an ? { "zwilling:dossier_1225": "an" } : {}) });
  const mitKarte = async (an, f) => { const { schalterLeserSetzen } = await import("../../../lib/schalterKarte.js"); schalterLeserSetzen(() => karte(an)); try { return f(); } finally { schalterLeserSetzen(null); } };
  const lage = async () => {
    const [{ welt: musterstadt }, { emptyBlock }] = await Promise.all([import("../../../lib/zwilling/__tests__/_musterstadt-welt.js"), import("../../../lib/woche.js")]), w = musterstadt(), b = emptyBlock();
    b.titles = Array(7).fill("Musterstadt"); b.pers = [["325 BÜP", 1], ["150 SA", 3], ["100 SI", 0], ["", 4, "Anna Muster"]].map(([funktion, d, gemeldet = ""]) => ({ perDay: Array.from({ length: 7 }, (_, i) => (i === d ? { funktion, gemeldet } : {})) })); for (const d of [0, 1, 3, 4]) b.days[d] = { ...b.days[d], uhrzeit: "22:00-06:00", kunde: "Muster AG" };
    w.weeks[0].blocks.push(b); w.dokumente.maFunktionen = { "ma-anna": ["150"], "ma-bernd": ["150"], "ma-carla": ["100"], "ma-dirk": ["100"], "ma-frieda": ["325"], "ma-gustav": ["325"] }; return { week: w.weeks[0], ...w };
  };
  it("qui n'a ni la fonction ni un titre ne compte plus « zu bestätigen » ; le poste sans personne est une Lücke, comme dans le dossier", async () => {
    const q = await lage(), [gestern, heute] = [await mitKarte(false, () => wochePruefen(q)), await mitKarte(true, () => wochePruefen(q))], zeile = (r, c) => r.zeilen.find((z) => z.code === c);
    expect(zeile(gestern, "325").status).toBe("zu_bestaetigen"); expect(zeile(heute, "325")).toMatchObject({ status: "luecke", fehlt: 1, zuBestaetigen: 0 }); expect(zeile(heute, "150")).toMatchObject({ status: "gedeckt", fehlt: 0, mobilisierbar: 1 }); expect(heute).toMatchObject({ gelesen: true, posten: gestern.posten, luecken: 1, fehlen: 1, schreibt: false });
    expect(heute.zeilen.map((z) => [z.block, z.iso, z.code, z.label, z.benoetigt, z.offen])).toEqual(gestern.zeilen.map((z) => [z.block, z.iso, z.code, z.label, z.benoetigt, z.offen])); expect(heute.ohneFunktion).toEqual(gestern.ohneFunktion);
    const { dossierMachbarkeit } = await import("../../../lib/zwilling/dossierMachbarkeit1225.js"), d = await mitKarte(true, () => dossierMachbarkeit({ ...q, schichten: [{ id: "x", weekTag: q.week.tag, block: 2, tag: 1 }] })); expect(d.je.x.antwort).toBe("gesperrt");
  });
  it("une source pas lue : « nicht beurteilbar », et la source sous sa clé", async () => { const q = await lage(), r = await mitKarte(true, () => wochePruefen({ ...q, antraege: null })); expect(r.zeilen.find((z) => z.code === "150")).toMatchObject({ status: "nicht_beurteilbar", vorbehalt: ["antraege"] }); });
});
