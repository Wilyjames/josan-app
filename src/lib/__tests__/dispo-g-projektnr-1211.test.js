// ============================================================
//  11.12.2026 · dispo:g_projektnr_1211 (AUS) — ordre de la propriétaire :
//  dans le titre du Kasten « Infrago G011513011 », « Infrago » est le Kunde et
//  « G011513011 » la PROJEKT-NR (à la place de l'A-Nummer). AN : le jeton G va
//  dans `days[d].pnr`, le reste dans `kunde`. AUS : l'import d'hier, à l'octet.
//  Fiche : docs/schalter/dispo-g-projektnr-1211.md
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import * as XLSX from "xlsx";
import { kundeAnrTeilen, dispoLesen, DISPO_G_PROJEKTNR_1211 } from "../dispoImport.js";
import { gProjektnrAusReadFrom, READ_FROM_SQL, DISPO_G_PROJEKTNR_KEY } from "../dispo/wocheErsetzenPlan.js";
import { schalterLeserSetzen } from "../schalterKarte.js";
import { weekEinsaetze } from "../woche.js";
import { einsatzProjektLos } from "../../modules/projekte/einsatzProjekt.js";
import { gehoertZuProjekt } from "../../modules/projekte/logic.js";

afterEach(() => schalterLeserSetzen(null));

describe("kundeAnrTeilen : la découpe Kunde / Projekt-Nr", () => {
  const AN = { gProjektnr: true };
  it("« Infrago G011513011 » → Kunde Infrago, pnr G011513011, règle nommée, sans perte", () => {
    expect(kundeAnrTeilen("Infrago G011513011", AN)).toEqual({ kunde: "Infrago", anr: "", pnr: "G011513011",
      regel: "G-Projektnr", verlustfrei: true, roh: "Infrago G011513011" });
  });
  it("« Infrago G.016181911 » : le jeton garde son point, tel qu'écrit", () => {
    const t = kundeAnrTeilen("Infrago  G.016181911", AN);
    expect(t).toMatchObject({ kunde: "Infrago", anr: "", pnr: "G.016181911", regel: "G-Projektnr", verlustfrei: true });
    expect(t.roh).toBe("Infrago  G.016181911");
  });
  it("une A-Nummer présente : rien ne change (l'A-Nr reste la règle)", () => {
    expect(kundeAnrTeilen("Infrago A719293", AN)).toEqual(kundeAnrTeilen("Infrago A719293"));
    expect(kundeAnrTeilen("Infrago A719293", AN)).toEqual({ kunde: "Infrago", anr: "A719293", regel: "A-Nummer", verlustfrei: true, roh: "Infrago A719293" });
  });
  it("sans jeton G (ou g minuscule, ou 8 chiffres) : inchangé", () => {
    for (const s of ["Arge Stölting", "Infrago Projekt FSG", "FWD  ", "Infrago g011513011", "Infrago G01151301", "Infrago G0115130111"]) {
      expect(kundeAnrTeilen(s, AN)).toEqual(kundeAnrTeilen(s));
      expect(kundeAnrTeilen(s, AN).pnr).toBeUndefined();
    }
  });
  it("AUS (sans option, ou false) : le résultat d'hier, à l'octet", () => {
    const hier = { kunde: "Infrago G011513011", anr: "", regel: "kein Aktenzeichen", verlustfrei: true, roh: "Infrago G011513011" };
    expect(JSON.stringify(kundeAnrTeilen("Infrago G011513011"))).toBe(JSON.stringify(hier));
    expect(JSON.stringify(kundeAnrTeilen("Infrago G011513011", { gProjektnr: false }))).toBe(JSON.stringify(hier));
  });
});

// ---- un onglet synthétique : sept blocs de six colonnes, titre + LN/LO/RE + heure + Kunde
const SP = (tag) => 1 + tag * 6;
function blatt({ projektNrZeile = false } = {}) {
  const z = {};
  const setze = (c, r, v) => { z[XLSX.utils.encode_cell({ r: r - 1, c: c - 1 })] = { t: "s", v }; };
  const titel = (tag, r, name, zeit, kunde) => {
    const b = SP(tag);
    setze(b, r, name); setze(b + 1, r, "LN"); setze(b + 2, r, "LO"); setze(b + 3, r, "RE");
    if (zeit) setze(b + 4, r, zeit);
    if (kunde) setze(b + 5, r, kunde);
  };
  const person = (tag, r, fn, name) => { const b = SP(tag); setze(b, r, fn); setze(b + 4, r, name); setze(b + 5, r, name); };
  z.A1 = { t: "d", v: new Date(2026, 11, 7) };
  setze(3, 1, "MO"); setze(5, 1, "Gemeldet als"); setze(6, 1, "Abgerechnet als");
  titel(0, 9, "Bf Lambrecht", "21:30 - 05:30", "Infrago G011513011");
  person(0, 10, "SIPO", "Erika Muster");
  if (projektNrZeile) setze(SP(0), 11, "Projekt Nr: G099999999");
  titel(1, 15, "Bf Einsiedlerhof", "22:00-06:00", "Infrago A748651");
  person(1, 16, "SIPO", "Max Muster");
  titel(2, 21, "Bf Kandel", "06:00-14:00", "Arge Stölting");
  person(2, 22, "SIPO", "Hans Muster");
  z["!ref"] = "A1:AP30";
  return z;
}
const WB = (o) => ({ SheetNames: ["07.12.26-13.12.26"], Sheets: { "07.12.26-13.12.26": blatt(o) } });
const FENSTER = { von: "2026-12-07", bis: "2026-12-13" };
// les `sid` des jours sont tirées au hasard à chaque lecture : elles seules sont masquées
const fest = (o) => JSON.stringify(o).replace(/"sid":"[^"]*"/g, '"sid":"·"');
const lambrecht = (w) => w.week.blocks.find((b) => (b.titles || []).includes("Bf Lambrecht"));

describe("dispoLesen : la Projekt-Nr du titre entre dans le jour", () => {
  it("AN : kunde Infrago, pnr G011513011 ; le journal des cellules nomme la règle ; les autres Kästen inchangés", () => {
    const an = dispoLesen(WB(), { ...FENSTER, gProjektnr: true }).wochen[0];
    const aus = dispoLesen(WB(), FENSTER).wochen[0];
    const tag = lambrecht(an).days[0];
    expect(tag.kunde).toBe("Infrago");
    expect(tag.pnr).toBe("G011513011");
    expect(tag.anr).toBe("");
    const zelle = an.zellen.find((z) => z.wert === "Infrago G011513011");
    expect(zelle).toMatchObject({ feld: "kunde + pnr", regel: "kunde-pnr:G-Projektnr", ziel: "tag" });
    // le texte d'origine se reconstruit des deux champs (verlustfrei) : pas de copie en remarque
    expect(((tag.z || {}).bemerkungen || []).length).toBe(0);
    // A-Nummer et Kunde sans numéro : identiques sous AN et AUS
    const andere = (w) => w.week.blocks.filter((b) => !(b.titles || []).includes("Bf Lambrecht"));
    expect(fest(andere(an))).toBe(fest(andere(aus)));
  });
  it("AUS (option absente, sans lecteur ; ou false) : sortie identique à l'octet, kunde = texte entier, pnr vide", () => {
    const ohne = dispoLesen(WB(), FENSTER);
    const falsch = dispoLesen(WB(), { ...FENSTER, gProjektnr: false });
    expect(fest(falsch)).toBe(fest(ohne));
    const tag = lambrecht(ohne.wochen[0]).days[0];
    expect(tag.kunde).toBe("Infrago G011513011");
    expect(tag.pnr).toBe("");
    expect(ohne.wochen[0].zellen.find((z) => z.wert === "Infrago G011513011")).toMatchObject({ feld: "kunde", regel: "kunde-anr:kein Aktenzeichen" });
    // la fenêtre rendue ne porte pas l'option
    expect(Object.keys(ohne.fenster)).toEqual(["von", "bis", "fehlt"]);
  });
  it("sans option, la carte des interrupteurs de l'app décide (schalterAn) ; « aus » = AUS", () => {
    const aus = fest(dispoLesen(WB(), FENSTER));
    schalterLeserSetzen(() => ({ [DISPO_G_PROJEKTNR_1211]: "aus" }));
    expect(fest(dispoLesen(WB(), FENSTER))).toBe(aus);
    schalterLeserSetzen(() => ({ [DISPO_G_PROJEKTNR_1211]: "an" }));
    expect(lambrecht(dispoLesen(WB(), FENSTER).wochen[0]).days[0].pnr).toBe("G011513011");
    // l'option explicite l'emporte sur la carte
    expect(fest(dispoLesen(WB(), { ...FENSTER, gProjektnr: false }))).toBe(aus);
  });
  it("un pnr déjà posé par une AUTRE valeur ne s'écrase pas ; le jeton du titre reste en remarque", () => {
    // la ligne « Projekt Nr: … » vient APRÈS le titre : c'est elle qui trouve le champ rempli
    const w = dispoLesen(WB({ projektNrZeile: true }), { ...FENSTER, gProjektnr: true }).wochen[0];
    const tag = lambrecht(w).days[0];
    expect(tag.pnr).toBe("G011513011");
    expect((tag.z.hinweise || []).map((h) => h.text)).toContain("Projekt Nr: G099999999");
  });
});

describe("einsatzProjektLos : l'Einsatz importé retrouve son projet", () => {
  const projekte = [
    { id: "p1", name: "Lambrecht", pnr: "G011513011", anrs: [], baustellen: [] },
    { id: "p2", name: "Anderes", pnr: "G000000001", anrs: [], baustellen: [] },
  ];
  it("AN : le projet de pnr G011513011", () => {
    const w = dispoLesen(WB(), { ...FENSTER, gProjektnr: true }).wochen[0];
    const e = weekEinsaetze({ ...w.week, tag: "07.12-13.12.26" }).find((x) => x.name === "Erika Muster");
    expect(e.pnr).toBe("G011513011");
    expect(gehoertZuProjekt(projekte[0], e)).toBe(true);
    const r = einsatzProjektLos(e, projekte);
    expect(r.art).toBe("ohne_los");
    expect(r.projekt.id).toBe("p1");
  });
  it("AUS : aucun projet (le cas d'aujourd'hui)", () => {
    const w = dispoLesen(WB(), FENSTER).wochen[0];
    const e = weekEinsaetze({ ...w.week, tag: "07.12-13.12.26" }).find((x) => x.name === "Erika Muster");
    expect(einsatzProjektLos(e, projekte).art).toBe("kein_projekt");
  });
});

describe("woche-ersetzen-tabellen : l'interrupteur lu dans read_from du monde visé", () => {
  it("lecture seule, une seule ligne de app_config", () => {
    expect(READ_FROM_SQL).toBe("select value from public.app_config where key = 'read_from'");
    expect(DISPO_G_PROJEKTNR_KEY).toBe(DISPO_G_PROJEKTNR_1211);
    expect(DISPO_G_PROJEKTNR_KEY).toBe("dispo:g_projektnr_1211");
  });
  it("« an » (objet ou texte JSON) = AN ; tout le reste = AUS", () => {
    expect(gProjektnrAusReadFrom([{ value: { "dispo:g_projektnr_1211": "an" } }])).toBe(true);
    expect(gProjektnrAusReadFrom([{ value: JSON.stringify({ "dispo:g_projektnr_1211": "an" }) }])).toBe(true);
    for (const z of [[], null, [{ value: null }], [{ value: "pas du json" }], [{ value: { "dispo:g_projektnr_1211": "aus" } }],
      [{ value: { "dispo:g_projektnr_1211": true } }], [{ value: ["an"] }]]) expect(gProjektnrAusReadFrom(z)).toBe(false);
  });
  it("le script passe la valeur lue à dispoLesen", async () => {
    const { readFileSync } = await import("node:fs");
    const src = readFileSync(new URL("../../../scripts/dispo/woche-ersetzen-tabellen.mjs", import.meta.url), "utf8");
    expect(src).toContain("const gProjektnr = gProjektnrAusReadFrom(await sql(welt, READ_FROM_SQL));");
    expect(src).toContain("dispoLesen(wb, { von: montagIso, bis: sonntag, gProjektnr })");
  });
});
