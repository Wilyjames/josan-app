// ============================================================
//  COMPTE 3 · 20.12.2026 · lot concept:v2_naechste_24_std_1220 (concept §13.1 l. 932 « 13-05 ») — la carte « Nächste 24 Std. »
//  de l'écran Zeit (zeit/naechste24.js, ansicht/zeitluecken1220/naechste24.js, Naechste24.jsx, dazu.js).
//  ① clé AUS (absente, « aus », « AN », « true », lecteur qui lève) ou monde fiktiv : v2ZeitDazu = la RÉFÉRENCE calculée dans ce
//     processus (même carte, clé du lot et clés des autres lots Zeit 1220 ABSENTES), à l'OCTET ; identité (toBe) ;
//  ② AN : la carte est montée (mêmes octets que l'hôte), « nicht gelesen » sans Wochenplan déposé, 0 requête ; avec la semaine
//     déposée : les Schichten des 24 Std., 0 requête ;
//  ③ calcul par intervalle (pur) ; ④ le modèle sur la semaine réelle (le même verdict que Lage / Wochenplan) ;
//  ⑤ texte visible : 0 id, 0 px, 0 select, 0 nom, 0 Baustelle, « Std. », TT.MM.JJJJ ; ⑥ graphe d'import sans paie.
//  Données INVENTÉES (_echtWelt.js). UTC et Europe/Berlin.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement as h, Fragment } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { akteurLeserSetzen } from "../../../../../lib/akteurKarte.js";
import { appTorSetzen, _appTorLeeren } from "../../../kern/appTor.js";
import { v2ZeitDazu, ZeitAnsicht, V2_ECRAN_ZEIT, V2_ZEIT_SCHNITT } from "../../zeit/V2ZeitBand.jsx";
import { ZEIT_GENAU_SCHLUESSEL } from "../../../zeit/genau.js";
import { MS_JE_MINUTE, berlinMinuten } from "../../../kern/zeit.js";
import { appStandMelden, _appStandLeeren } from "../../../anschluss/appStand.js";
import { lauf, echteVerdikte, _laufLeeren } from "../../../anschluss/echt.js";
import { echtStand } from "../../../anschluss/__tests__/_echtWelt.js";
import { alsProfil as mitRechten, rechteLeeren } from "../../../anschluss/__tests__/_rechte.js";
import { naechste24, FENSTER_24 } from "../../../zeit/naechste24.js";
import { naechste24Dazu } from "../dazu.js";
import { naechste24Modell, naechste24An, gelesenesIntervall, schichtenAus, V2_NAECHSTE_24, ABFAHRT_TEXT, VORLAUF_TEXT } from "../naechste24.js";
import { Naechste24Ansicht, Naechste24Host } from "../Naechste24.jsx";

const PAIE_NAME = /(^|\/)lohn[^/]*$|(^|\/)lohnsaetze[^/]*$|^src\/modules\/lohn\/|^src\/lib\/lohn|^src\/__tests__\/(?:[^/]+\/)*[^/]*lohn[^/]*\/|(^|\/)(AbwesenheitenView\.jsx|woche\.js|vertretungQuelle\.js|lohnPruefung\.js|maLohnSicht\.js)$/i;
const ECHT = "concept:v2_echte_daten_1217";
const ZEIT = { [V2_ECRAN_ZEIT]: "an", [ZEIT_GENAU_SCHLUESSEL]: "an" };
const JETZT = new Date("2026-12-15T11:00:00Z");   // = 15.12.2026 12:00 Berlin (dans la semaine inventée 14.–20.12.2026)
const EL = h("div", { "data-host": "" }, "Wochenplan");
const html = (x) => renderToStaticMarkup(h(Fragment, null, x));
const alsProfil = (drole) => akteurLeserSetzen(() => ({ name: "", rolle: drole, drole }));
afterEach(() => { schalterLeserSetzen(null); _appTorLeeren(); akteurLeserSetzen(null); rechteLeeren(); _appStandLeeren(); _laufLeeren(); vi.useRealTimers(); });

/** La référence, calculée dans CE processus à chaque appel : v2ZeitDazu(EL) avec la MÊME carte de clés, mais SANS la clé de ce
 *  lot ni celles des autres lots Zeit 1220 (clé absente = la prod). Jamais une copie du rendu ni une empreinte figée. */
const ZEIT_LOTS_1220 = ["concept:v2_wissen_am_1220", "concept:v2_vergleich_folgewoche_1220", "concept:v2_gesamt_frisch_1220", V2_NAECHSTE_24];
function referenz(karte) {
  const ohne = Object.fromEntries(Object.entries(karte).filter(([s]) => !ZEIT_LOTS_1220.includes(s)));
  schalterLeserSetzen(() => ohne);
  try { return html(v2ZeitDazu(EL)); } finally { schalterLeserSetzen(() => karte); }
}

describe("① clé AUS ou monde fiktiv : l'écran Zeit de la prod, à l'octet", () => {
  const varianten = [{}, { [V2_NAECHSTE_24]: "aus" }, { [V2_NAECHSTE_24]: "AN" }, { [V2_NAECHSTE_24]: "true" }];
  for (const welt of [{ [ECHT]: "an" }, {}]) {
    for (const v of varianten) {
      it(`${welt[ECHT] ? "echt" : "fiktiv"} · ${JSON.stringify(v)}`, () => {
        vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT); alsProfil("chefin");
        const k = { ...ZEIT, ...welt, ...v, [V2_ZEIT_SCHNITT]: "an", "concept:v2_zeit_audit13_1219": "an" };
        schalterLeserSetzen(() => k);
        let tor = 0; appTorSetzen({ supabase: () => { tor += 1; return {}; } });
        const x = html(v2ZeitDazu(EL));
        expect(x).toBe(referenz(k));
        expect(x).not.toContain("data-v2-naechste24");
        expect(tor).toBe(0);
      });
    }
  }
  it("AUS avec la semaine déposée : toujours la référence, à l'octet", () => {
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT); alsProfil("chefin");
    const k = { ...ZEIT, [ECHT]: "an" }; schalterLeserSetzen(() => k);
    appStandMelden(echtStand());
    expect(html(v2ZeitDazu(EL))).toBe(referenz(k));
  });
  it("fiktiv, clé AN : rien de plus", () => {
    const k = { ...ZEIT, [V2_NAECHSTE_24]: "an" }; schalterLeserSetzen(() => k);
    const x = html(v2ZeitDazu(EL));
    expect(x).toBe(referenz(k)); expect(x).not.toContain("data-v2-naechste24");
  });
  it("lecteur de clés qui lève, ou clé fausse : dazu = null ; écran Zeit AUS : l'élément de l'hôte, même objet", () => {
    schalterLeserSetzen(() => { throw new Error("karte"); });
    expect(v2ZeitDazu(EL)).toBe(EL); expect(naechste24An()).toBe(false);
    expect(naechste24Dazu({ an: () => { throw new Error("x"); } })).toBe(null);
    expect(naechste24Dazu({ an: () => false })).toBe(null);
    expect(naechste24Dazu({ an: () => "an" })).toBe(null);
    schalterLeserSetzen(() => ({ [ECHT]: "an", [V2_NAECHSTE_24]: "an" }));
    expect(v2ZeitDazu(EL)).toBe(EL);
  });
  it("clé seule, monde fiktiv : naechste24An() = false ; avec echte_daten : true", () => {
    schalterLeserSetzen(() => ({ [V2_NAECHSTE_24]: "an" })); expect(naechste24An()).toBe(false);
    schalterLeserSetzen(() => ({ [V2_NAECHSTE_24]: "an", [ECHT]: "an" })); expect(naechste24An()).toBe(true);
  });
});

describe("② AN : la carte est montée, aucune requête", () => {
  it("sans Wochenplan déposé : mêmes octets que l'hôte, « nicht gelesen »", () => {
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT); mitRechten("chefin");
    const k = { ...ZEIT, [ECHT]: "an", [V2_NAECHSTE_24]: "an" }; schalterLeserSetzen(() => k);
    let tor = 0; appTorSetzen({ supabase: () => { tor += 1; return {}; } });
    const x = html(v2ZeitDazu(EL));
    const zeit = renderToStaticMarkup(h(ZeitAnsicht, { jetzt: Math.floor(JETZT.getTime() / MS_JE_MINUTE), kopie: false }));
    expect(x).toBe(zeit + renderToStaticMarkup(h(Naechste24Host)) + renderToStaticMarkup(EL));
    expect(x).not.toBe(referenz(k));
    expect(x).toContain("data-v2-naechste24"); expect(x).toContain("Nächste 24 Std. (15.12.2026 12:00 – 16.12.2026 12:00): nicht gelesen");
    expect(x).toContain(ABFAHRT_TEXT); expect(x).toContain(VORLAUF_TEXT);
    expect(x).not.toMatch(/Kopie/);
    expect(tor).toBe(0);
  });
  it("table des droits non lue : « Rechte nicht gelesen », rien d'autre", () => {
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT); alsProfil("chefin");
    schalterLeserSetzen(() => ({ ...ZEIT, [ECHT]: "an", [V2_NAECHSTE_24]: "an" }));
    appStandMelden(echtStand());
    const x = renderToStaticMarkup(h(Naechste24Host));
    expect(x).toContain("Nächste 24 Std.: nicht gelesen · Rechte nicht gelesen"); expect(x).not.toContain("Posten besetzt");
  });
  it("Mitarbeiter (sans droit plan), semaine déposée : aucune Schicht, aucune date", () => {
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT); mitRechten("mitarbeiter");
    schalterLeserSetzen(() => ({ ...ZEIT, [ECHT]: "an", [V2_NAECHSTE_24]: "an" }));
    appStandMelden(echtStand());
    const x = renderToStaticMarkup(h(Naechste24Host)).replace(/<style[\s\S]*?<\/style>/g, "");
    expect(x).toContain("keine Berechtigung für den Wochenplan"); expect(x).not.toMatch(/Posten besetzt|\d{2}\.\d{2}\.\d{4}/);
  });
  it("avec la semaine déposée : les Schichten des 24 Std., aucune requête", () => {
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT); mitRechten("chefin");
    const k = { ...ZEIT, [ECHT]: "an", [V2_NAECHSTE_24]: "an" }; schalterLeserSetzen(() => k);
    let tor = 0; appTorSetzen({ supabase: () => { tor += 1; return {}; } });
    appStandMelden(echtStand());
    const x = renderToStaticMarkup(h(Naechste24Host));
    expect(x).toContain('data-abdeckung="ganz"');
    expect(x).toContain("15.12.2026 22:00 – 16.12.2026 06:00");
    expect(x).toContain("16.12.2026 06:00 – 16.12.2026 14:00");
    expect(x).toContain("beginnt in 10 Std.");
    expect(x).toContain("1 von 2 Posten besetzt");
    expect(tor).toBe(0);
  });
});

// -- ③ le calcul par intervalle ---------------------------------------------------------------------------------
const T0 = berlinMinuten("2026-12-15", "12:00");
const S = (von, dauer, o = {}) => ({ von: T0 + von, bis: T0 + von + dauer, posten: 2, besetzt: 2, zustand: "bereit", ...o });

describe("③ naechste24 : calcul par intervalle", () => {
  it("fenêtre de 24 Std. exactement, tout lu → « ganz », ordre du temps, Schicht en cours", () => {
    const n = naechste24({ schichten: [S(600, 480), S(-120, 480, { zustand: "zu_bestaetigen", besetzt: 1 }), S(1500, 60)], jetzt: T0, gelesen: { von: T0 - 5000, bis: T0 + 5000 } });
    expect(FENSTER_24).toBe(1440); expect(n.bis - n.von).toBe(1440);
    expect(n.abdeckung).toBe("ganz"); expect(n.luecken).toEqual([]);
    expect(n.zeilen.map((z) => z.von - T0)).toEqual([-120, 600]);
    expect(n.zeilen[0]).toEqual({ von: T0 - 120, bis: T0 + 360, laeuft: true, bisBeginn: 0, posten: 2, besetzt: 1, offen: 1, zustand: "zu_bestaetigen" });
    expect(n.zeilen[1].bisBeginn).toBe(600); expect(n.zeilen[1].laeuft).toBe(false);
    expect(n.summe).toEqual({ schichten: 2, bereit: 1, zuBestaetigen: 1, nichtMoeglich: 0, ohneVerdikt: 0, offenePosten: 1 });
  });
  it("lu en partie → « teilweise », la lacune nommée, aucune Schicht hors de la partie lue", () => {
    const n = naechste24({ schichten: [S(100, 60), S(900, 60)], jetzt: T0, gelesen: { von: T0 - 10, bis: T0 + 720 } });
    expect(n.abdeckung).toBe("teilweise"); expect(n.gelesenVon).toBe(T0); expect(n.gelesenBis).toBe(T0 + 720);
    expect(n.luecken).toEqual([{ von: T0 + 720, bis: T0 + 1440 }]);
    expect(n.zeilen.map((z) => z.von - T0)).toEqual([100]);
  });
  it("rien de lu → « nicht gelesen », toute la fenêtre est une lacune, 0 ligne (jamais un vide « lu »)", () => {
    for (const gelesen of [null, { von: T0 + 2000, bis: T0 + 3000 }, { von: T0, bis: T0 }, { von: "x", bis: 1 }]) {
      const n = naechste24({ schichten: [S(100, 60)], jetzt: T0, gelesen });
      expect(n.abdeckung).toBe("nicht_gelesen"); expect(n.zeilen).toEqual([]); expect(n.luecken).toEqual([{ von: T0, bis: T0 + 1440 }]);
    }
  });
  it("valeurs inconnues : jamais un 0 inventé", () => {
    const n = naechste24({ schichten: [S(10, 60, { posten: null, zustand: "?" })], jetzt: T0, gelesen: { von: T0, bis: T0 + 1440 } });
    expect(n.zeilen[0].offen).toBeNull(); expect(n.zeilen[0].zustand).toBeNull();
    expect(n.summe.offenePosten).toBeNull(); expect(n.summe.ohneVerdikt).toBe(1);
    expect(() => naechste24({ jetzt: undefined })).toThrow(TypeError);
  });
});

// -- ④ le modèle sur la semaine inventée (lauf réel) -----------------------------------------------------------------
const LESER = { gelesen: true, darf: { plan: true } };
const modell = (uhr, tag = "2026-12-15", stand = echtStand()) => {
  const jetzt = berlinMinuten(tag, uhr);
  return naechste24Modell({ stand, L: LESER, l: lauf(stand, { heute: tag }), jetzt });
};

describe("④ le modèle sur des données de semaine (même verdict que Lage / Wochenplan)", () => {
  it("15.12.2026 12:00 : deux Schichten, intervalle, Posten, verdict = echteVerdikte", () => {
    schalterLeserSetzen(() => ({ [ECHT]: "an" }));
    const stand = echtStand();
    const m = modell("12:00", "2026-12-15", stand);
    expect(m.abdeckung).toBe("ganz");
    expect(m.zeilen.map((z) => z.zeit)).toEqual(["15.12.2026 22:00 – 16.12.2026 06:00", "16.12.2026 06:00 – 16.12.2026 14:00"]);
    expect(m.zeilen[0].text).toMatch(/^beginnt in 10 Std\. · 2 von 2 Posten besetzt · /);
    expect(m.zeilen[1].text).toMatch(/^beginnt in 18 Std\. · 1 von 2 Posten besetzt · /);
    expect(m.zeilen[1].text).toContain("Zeit für Ersatz: 18 Std. bis Beginn");
    const v = echteVerdikte(stand, { heute: "2026-12-15" });
    const nachTag = (t) => v.find((x) => x.tag.startsWith(t)).zustand;
    expect(m.zeilen.map((z) => z.zustand)).toEqual([nachTag("Di 15.12., 22"), nachTag("Mi 16.12., 6")]);
    expect(m.text).toMatch(/^Nächste 24 Std\.: 2 Schichten · \d bereit · \d zu bestätigen · \d nicht möglich · 1 Posten offen · gelesen 15\.12\.2026 12:00 – 16\.12\.2026 12:00$/);
    expect(m.luecken).toEqual([]);
  });
  it("15.12.2026 01:00 : les nuits du lundi « laufen », aucune « Zeit für Ersatz »", () => {
    schalterLeserSetzen(() => ({ [ECHT]: "an" }));
    const m = modell("01:00");
    const laufend = m.zeilen.filter((z) => z.zeit.startsWith("14.12.2026 22:00"));
    expect(laufend).toHaveLength(2);
    for (const z of laufend) expect(z.text).toMatch(/^läuft · .* · Zeit für Ersatz: keine, die Schicht läuft$/);
  });
  it("20.12.2026 12:00 : la semaine suivante n'est pas déposée → « teilweise », la lacune nommée", () => {
    schalterLeserSetzen(() => ({ [ECHT]: "an" }));
    const m = modell("12:00", "2026-12-20");
    expect(m.abdeckung).toBe("teilweise");
    expect(m.luecken).toEqual(["21.12.2026 00:00 – 21.12.2026 12:00: nicht gelesen"]);
    expect(m.text).toBe("Nächste 24 Std.: 0 Schichten · 0 bereit · 0 zu bestätigen · 0 nicht möglich · 0 Posten offen · gelesen 20.12.2026 12:00 – 21.12.2026 00:00");
  });
  it("hors des semaines déposées → « nicht gelesen » ; sans droit plan ou sans lecteur : rien d'autre", () => {
    schalterLeserSetzen(() => ({ [ECHT]: "an" }));
    expect(modell("12:00", "2026-12-25").text).toBe("Nächste 24 Std. (25.12.2026 12:00 – 26.12.2026 12:00): nicht gelesen · keine gelesene Woche enthält dieses Zeitfenster");
    const stand = echtStand(); const l = lauf(stand, { heute: "2026-12-15" }); const jetzt = berlinMinuten("2026-12-15", "12:00");
    const ma = naechste24Modell({ stand, L: { gelesen: true, darf: { plan: false } }, l, jetzt });
    expect(ma.art).toBe("kein_zugriff"); expect(ma.zeilen).toEqual([]); expect(ma.text).not.toMatch(/\d{2}\.\d{2}\.\d{4}/);
    expect(naechste24Modell({ stand, L: null, l, jetzt }).text).toBe("Nächste 24 Std.: nicht gelesen · Rechte nicht gelesen");
    expect(naechste24Modell({ stand, L: LESER, l, jetzt: undefined })).toBeNull();
  });
  it("l'intervalle lu : la semaine montrée seule, ± 1 jour si la voisine est déposée", () => {
    schalterLeserSetzen(() => ({ [ECHT]: "an" }));
    const stand = echtStand(); const l = lauf(stand, { heute: "2026-12-15" });
    expect(gelesenesIntervall(l, stand.weeks)).toEqual({ von: berlinMinuten("2026-12-14", "00:00"), bis: berlinMinuten("2026-12-21", "00:00") });
    const mitFolge = [...stand.weeks, { monday: "2026-12-21T11:00:00.000Z" }];
    expect(gelesenesIntervall(l, mitFolge)).toEqual({ von: berlinMinuten("2026-12-14", "00:00"), bis: berlinMinuten("2026-12-22", "00:00") });
    expect(gelesenesIntervall(l, [])).toBeNull(); expect(gelesenesIntervall(null, stand.weeks)).toBeNull();
    expect(schichtenAus(null)).toEqual([]);
  });
});

describe("⑤ le texte visible", () => {
  it("0 id, 0 px, 0 select, 0 nom, 0 Baustelle, pas de date ISO, « Std. » jamais « h »", () => {
    schalterLeserSetzen(() => ({ [ECHT]: "an" }));
    for (const m of [modell("12:00"), modell("01:00"), modell("12:00", "2026-12-20"), modell("12:00", "2026-12-25"), null]) {
      const x = renderToStaticMarkup(h(Naechste24Ansicht, { m })).replace(/<style[\s\S]*?<\/style>/g, "");
      expect(x).toContain("data-v2-naechste24"); expect(x).toContain("Nächste 24 Std.");
      expect(x).not.toMatch(/\d+px|<select|uuid|[0-9a-f]{8}-[0-9a-f]{4}-|\d{4}-\d{2}-\d{2}|Kopie|\d\s?h\b/i);
      expect(x).not.toMatch(/\b(Nord|Süd|Ost|West)\b|MA-0|Person |\be0\d/);
    }
    expect(renderToStaticMarkup(h(Naechste24Ansicht, { m: null }))).toContain("Nächste 24 Std.: nicht gelesen");
  });
});

describe("⑥ graphe d'import sans paie (noms seulement, la paie n'est jamais ouverte)", () => {
  it("depuis dazu.js et V2ZeitBand.jsx : 0 fichier de paie, 0 fichier de v2/vergleich, la liste exacte du dossier", () => {
    const racine = process.cwd(), rel = (f) => path.relative(racine, f).split(path.sep).join("/");
    const ext = (b) => [b, `${b}.js`, `${b}.jsx`, `${b}.mjs`, path.join(b, "index.js"), path.join(b, "index.jsx")].find((c) => fs.existsSync(c) && fs.statSync(c).isFile());
    const gesehen = new Set(), paie = [];
    const offen = ["src/modules/v2/ansicht/zeit/V2ZeitBand.jsx", "src/modules/v2/ansicht/zeitluecken1220/dazu.js"].map((f) => path.join(racine, f));
    while (offen.length) {
      const f = offen.pop();
      if (gesehen.has(f)) continue;
      gesehen.add(f);
      if (PAIE_NAME.test(rel(f)) || /lohn/i.test(rel(f))) { paie.push(rel(f)); continue; }
      const src = fs.readFileSync(f, "utf8");
      for (const m of src.matchAll(/(?:import|export)\s[^"'`;]*?from\s*["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)/g)) {
        const s = m[1] || m[2];
        if (!s.startsWith(".")) continue;
        const z = ext(path.resolve(path.dirname(f), s));
        if (z) offen.push(z);
      }
    }
    expect(gesehen.size).toBeGreaterThan(20);
    expect(paie).toEqual([]);
    const D = "src/modules/v2/ansicht/zeitluecken1220/";
    expect([...gesehen].map(rel).filter((x) => x.startsWith(D) && !x.includes("__tests__")).sort()).toEqual(["WissenAm.jsx", "WissenAmHost.jsx", "wissenAm.js", "dazu.js", "folgewoche.js", "Folgewoche.jsx", "gesamtFrisch.js", "GesamtFrisch.jsx", "naechste24.js", "Naechste24.jsx", "planStaende.js", "PlanStaende.jsx", "horizont90.js", "Horizont90.jsx", "variante.js", "Variante.jsx", "vierDaten.js", "VierDaten.jsx"].map((f) => D + f).sort());   // + variante.js, Variante.jsx : lot 5 n°105 (concept:v2_variante_neu_1220)   // + vierDaten.js, VierDaten.jsx : lot 16 n°105 (concept:v2_vier_daten_basis_1220)
    expect([...gesehen].map(rel)).toContain("src/modules/v2/zeit/naechste24.js");
    expect([...gesehen].map(rel).filter((x) => /(^|\/)supabase\.js$|backendFlag\.js$|src\/modules\/v2\/vergleich\//.test(x))).toEqual([]);
  });
});
