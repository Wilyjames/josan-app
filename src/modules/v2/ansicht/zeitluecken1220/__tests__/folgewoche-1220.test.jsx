// ============================================================
//  COMPTE 3 · 20.12.2026 · lot concept:v2_vergleich_folgewoche_1220 (concept §13.6 l. 984 « 13-40 / 13-41 ») — la carte « Folgewoche ».
//  ① clé AUS (absente, « aus », « AN », « true », lecteur qui lève) ou monde fiktiv : v2ZeitDazu = le rendu d'hier, à l'OCTET ;
//  ② AN : la carte est montée (mêmes octets que l'hôte), aucune requête ; ③ le modèle : gelesen / pas de lecture / dernière
//  lecture complète datée / verwendbar / abgelaufen / Gültigkeitsdauer nicht festgelegt / kein Zugriff / pas de semaine ;
//  ④ la mémoire de session ; ⑤ texte visible : 0 id, 0 px, 0 select, 0 Kopie, dates TT.MM.JJJJ ; ⑥ graphe d'import : 0 paie ET
//  aucun fichier du module v2/vergleich (clé vergleich : intacte). Données INVENTÉES, seulement dans ce banc. UTC et Berlin.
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
import { folgewocheDazu } from "../dazu.js";
import { FolgewocheAnsicht, FolgewocheHost } from "../Folgewoche.jsx";
import { folgewocheModell, lesungMerken, letzteLesungen, _folgewocheLeeren, V2_FOLGEWOCHE } from "../folgewoche.js";

const PAIE_NAME = /(^|\/)lohn[^/]*$|(^|\/)lohnsaetze[^/]*$|^src\/modules\/lohn\/|^src\/lib\/lohn|^src\/__tests__\/(?:[^/]+\/)*[^/]*lohn[^/]*\/|(^|\/)(AbwesenheitenView\.jsx|woche\.js|vertretungQuelle\.js|lohnPruefung\.js|maLohnSicht\.js)$/i;
const ECHT = "concept:v2_echte_daten_1217";
const ZEIT = { [V2_ECRAN_ZEIT]: "an", [ZEIT_GENAU_SCHLUESSEL]: "an" };
const JETZT = new Date("2026-12-20T11:00:00Z");   // = 12:00 Berlin
const EL = h("div", { "data-host": "" }, "Wochenplan");
const html = (x) => renderToStaticMarkup(h(Fragment, null, x));
const alsProfil = (drole) => akteurLeserSetzen(() => ({ name: "", rolle: drole, drole }));
afterEach(() => { schalterLeserSetzen(null); _appTorLeeren(); akteurLeserSetzen(null); _folgewocheLeeren(); vi.useRealTimers(); });

/** La référence, calculée dans CE processus à chaque appel : v2ZeitDazu(EL) avec la MÊME carte de clés, mais SANS aucune clé des
 *  lots Zeit 1220 (clé absente = la prod). Jamais une copie du rendu ni une empreinte figée. Le lecteur de clés est remis ensuite. */
const ZEIT_LOTS_1220 = ["concept:v2_wissen_am_1220", "concept:v2_vergleich_folgewoche_1220", "concept:v2_gesamt_frisch_1220"];
function referenz(karte) {
  const ohne = Object.fromEntries(Object.entries(karte).filter(([s]) => !ZEIT_LOTS_1220.includes(s)));
  schalterLeserSetzen(() => ohne);
  try { return html(v2ZeitDazu(EL)); } finally { schalterLeserSetzen(() => karte); }
}

const bm = (tag, uhr = "12:00") => berlinMinuten(tag, uhr);
const JETZT_MIN = bm("2026-12-20", "12:00");
const LESER = { gelesen: true, darf: { plan: true } };
const WOCHEN = (...montage) => montage.map((m) => ({ monday: m }));
const standMit = (...montage) => ({ weeks: WOCHEN(...montage), week: WOCHEN(...montage)[0] });

describe("① clé AUS ou monde fiktiv : l'écran Zeit d'hier, à l'octet", () => {
  const varianten = [{}, { [V2_FOLGEWOCHE]: "aus" }, { [V2_FOLGEWOCHE]: "AN" }, { [V2_FOLGEWOCHE]: "true" }];
  for (const welt of [{ [ECHT]: "an" }, {}]) {
    for (const v of varianten) {
      it(`${welt[ECHT] ? "echt" : "fiktiv"} · ${JSON.stringify(v)}`, () => {
        vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT); alsProfil("chefin");
        const k = { ...ZEIT, ...welt, ...v, [V2_ZEIT_SCHNITT]: "an", "concept:v2_zeit_audit13_1219": "an" };
        schalterLeserSetzen(() => k);
        let tor = 0; appTorSetzen({ supabase: () => { tor += 1; return {}; } });
        expect(html(v2ZeitDazu(EL))).toBe(referenz(k));
        expect(tor).toBe(0);
      });
    }
  }
  it("fiktiv, clé AN : rien de plus", () => {
    const k = { ...ZEIT, [V2_FOLGEWOCHE]: "an" }; schalterLeserSetzen(() => k);
    const x = html(v2ZeitDazu(EL));
    expect(x).toBe(referenz(k)); expect(x).not.toContain("data-v2-folgewoche");
  });
  it("lecteur de clés qui lève, ou clé fausse : dazu = null ; écran Zeit AUS : l'élément de l'hôte, même objet", () => {
    schalterLeserSetzen(() => { throw new Error("karte"); });
    expect(v2ZeitDazu(EL)).toBe(EL);
    expect(folgewocheDazu({ an: () => { throw new Error("x"); } })).toBe(null);
    expect(folgewocheDazu({ an: () => false })).toBe(null);
    schalterLeserSetzen(() => ({ [ECHT]: "an", [V2_FOLGEWOCHE]: "an" }));
    expect(v2ZeitDazu(EL)).toBe(EL);
  });
});

describe("② AN : la carte est montée", () => {
  it("mêmes octets que l'hôte, sans requête", () => {
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT); alsProfil("chefin");
    const k = { ...ZEIT, [ECHT]: "an", [V2_FOLGEWOCHE]: "an" }; schalterLeserSetzen(() => k);
    let tor = 0; appTorSetzen({ supabase: () => { tor += 1; return {}; } });
    const x = html(v2ZeitDazu(EL));
    const zeit = renderToStaticMarkup(h(ZeitAnsicht, { jetzt: Math.floor(JETZT.getTime() / MS_JE_MINUTE), kopie: false }));
    expect(x).toBe(zeit + renderToStaticMarkup(h(FolgewocheHost)) + renderToStaticMarkup(EL));
    expect(x).not.toBe(referenz(k));
    expect(x).toContain("data-v2-folgewoche"); expect(x).toContain("nicht gelesen");
    expect(x).not.toMatch(/Kopie/);
    expect(tor).toBe(0);
  });
});

describe("③ le modèle (13.6 : dernière lecture complète, usage, relecture, variante)", () => {
  const stand = standMit("2026-12-14", "2026-12-21");
  const heute = "2026-12-14";
  it("Folgewoche déposée : gelesen, Stand daté, variante anwendbar, pas de relecture", () => {
    const m = folgewocheModell({ stand, L: LESER, zeiten: { weeks: bm("2026-12-18", "10:00") }, jetzt: JETZT_MIN, heute });
    expect(m.stand).toBe("gelesen"); expect(m.verwendbar).toBe(true); expect(m.variante).toBe("anwendbar");
    expect(m.text).toBe("Folgewoche 21.12.2026–27.12.2026: gelesen · Stand 18.12.2026 10:00");
    expect(m.relesen).toBeNull(); expect(m.gueltigkeit).toBeNull();
    expect(m.letzte).toMatchObject({ zeitpunkt: bm("2026-12-18", "10:00"), umfang: "Woche 21.12.2026–27.12.2026" });
    expect(m.variantenText).toMatch(/anwendbar/);
  });
  it("heure de dépôt absente : « Lesezeit nicht gemessen », jamais une heure inventée", () => {
    const m = folgewocheModell({ stand, L: LESER, zeiten: {}, jetzt: JETZT_MIN, heute });
    expect(m.text).toContain("Lesezeit nicht gemessen"); expect(m.letzte.zeitpunkt).toBeNull();
  });
  const nurDiese = standMit("2026-12-14");
  it("Folgewoche absente, aucune lecture en mémoire : « Keine vollständige Lesung in dieser Sitzung », hypothèse, relecture", () => {
    const m = folgewocheModell({ stand: nurDiese, L: LESER, zeiten: {}, jetzt: JETZT_MIN, heute });
    expect(m.stand).toBeNull(); expect(m.verwendbar).toBe(false); expect(m.variante).toBe("hypothese");
    expect(m.text).toBe("Folgewoche 21.12.2026–27.12.2026: nicht gelesen · Grund: nicht gelesen · Keine vollständige Lesung in dieser Sitzung");
    expect(m.relesen).toMatch(/^Relesen vorgeschlagen/); expect(m.gueltigkeit).toBeNull(); expect(m.letzte).toBeNull();
    expect(m.variantenText).toBe("Variante nur als Annahme ansehbar, Anwendung wartet");
  });
  const letzte = { "2026-12-21": { zeitpunkt: bm("2026-12-19", "09:30"), umfang: "Woche 21.12.2026–27.12.2026" } };
  it("avec une lecture complète en mémoire : datée, périmètre ; Gültigkeitsdauer nicht festgelegt sans table", () => {
    const m = folgewocheModell({ stand: nurDiese, L: LESER, zeiten: {}, jetzt: JETZT_MIN, heute, letzte });
    expect(m.text).toContain("Letzte vollständige Lesung 19.12.2026 09:30 · Woche 21.12.2026–27.12.2026");
    expect(m.gueltigkeit).toBe("Gültigkeitsdauer für den Wochenplan nicht festgelegt");
  });
  it("avec une durée de validité décidée (maxAlter) : noch verwendbar bis … / abgelaufen seit …", () => {
    const ok = folgewocheModell({ stand: nurDiese, L: LESER, zeiten: {}, jetzt: JETZT_MIN, heute, letzte, maxAlter: { Wochenplan: 3 * 1440 } });
    expect(ok.gueltigkeit).toBe("noch verwendbar bis 22.12.2026 09:30");
    const alt = folgewocheModell({ stand: nurDiese, L: LESER, zeiten: {}, jetzt: JETZT_MIN, heute, letzte, maxAlter: { Wochenplan: 60 } });
    expect(alt.gueltigkeit).toBe("abgelaufen seit 19.12.2026 10:30");
  });
  it("heure de la dernière lecture inconnue : « Verwendbarkeit nicht gemessen »", () => {
    const m = folgewocheModell({ stand: nurDiese, L: LESER, zeiten: {}, jetzt: JETZT_MIN, heute, letzte: { "2026-12-21": { zeitpunkt: null, umfang: "Woche 21.12.2026–27.12.2026" } } });
    expect(m.gueltigkeit).toBe("Verwendbarkeit nicht gemessen"); expect(m.text).toContain("Lesezeit nicht gemessen");
  });
  it("dernier essai de « Neu lesen » repris tel quel", () => {
    const m = folgewocheModell({ stand: nurDiese, L: LESER, zeiten: {}, jetzt: JETZT_MIN, heute, versuch: bm("2026-12-20", "11:30") * 60000 });
    expect(m.text).toContain("letzter Versuch 20.12.2026 11:30");
  });
  it("sans droit plan : kein Zugriff, aucune date, aucun périmètre ; droits non lus : « nicht gelesen »", () => {
    const k = folgewocheModell({ stand, L: { gelesen: true, darf: { plan: false } }, zeiten: { weeks: 1 }, jetzt: JETZT_MIN, heute });
    expect(k.stand).toBe("kein_zugriff"); expect(k.von).toBeNull(); expect(k.text).not.toMatch(/\d{2}\.\d{2}\.\d{4}/);
    expect(k.text).toMatch(/kein Zugriff/);
    const n = folgewocheModell({ stand, L: { gelesen: false, darf: {} }, zeiten: {}, jetzt: JETZT_MIN, heute });
    expect(n.text).toBe("Folgewoche: nicht gelesen · Rechte nicht gelesen");
  });
  it("aucune semaine montrée : « keine Woche gezeigt » ; sans heure de jugement : null", () => {
    expect(folgewocheModell({ stand: null, L: LESER, zeiten: {}, jetzt: JETZT_MIN, heute }).text).toBe("Folgewoche: nicht gelesen · keine Woche gezeigt");
    expect(folgewocheModell({ stand, L: LESER, zeiten: {}, heute })).toBeNull();
    expect(folgewocheModell({ stand, L: LESER, zeiten: {}, jetzt: "x", heute })).toBeNull();
  });
});

describe("④ la mémoire de la session", () => {
  it("ne retient que ce qu'on lui donne ; même contenu → rien ; vidée par _folgewocheLeeren", () => {
    expect(letzteLesungen()).toEqual({});
    expect(lesungMerken("2026-12-21", 100, "Woche A")).toBe(true);
    expect(lesungMerken("2026-12-21", 100, "Woche A")).toBe(false);
    expect(letzteLesungen()["2026-12-21"]).toEqual({ zeitpunkt: 100, umfang: "Woche A" });
    _folgewocheLeeren(); expect(letzteLesungen()).toEqual({});
    const m = folgewocheModell({ stand: standMit("2026-12-14"), L: LESER, zeiten: {}, jetzt: JETZT_MIN, heute: "2026-12-14" });
    expect(m.text).toContain("Keine vollständige Lesung");
  });
  it("la mémoire par défaut est celle de la session (même Folgewoche)", () => {
    lesungMerken("2026-12-21", bm("2026-12-19", "09:30"), "Woche 21.12.2026–27.12.2026");
    const m = folgewocheModell({ stand: standMit("2026-12-14"), L: LESER, zeiten: {}, jetzt: JETZT_MIN, heute: "2026-12-14" });
    expect(m.text).toContain("Letzte vollständige Lesung 19.12.2026 09:30");
  });
});

describe("⑤ le texte visible", () => {
  it("0 id, 0 px, 0 select, 0 Kopie, 0 date ISO ; 4 phrases de la carte", () => {
    const m = folgewocheModell({ stand: standMit("2026-12-14"), L: LESER, zeiten: {}, jetzt: JETZT_MIN, heute: "2026-12-14", maxAlter: { Wochenplan: 1440 },
      letzte: { "2026-12-21": { zeitpunkt: bm("2026-12-19", "09:30"), umfang: "Woche 21.12.2026–27.12.2026" } } });
    const x = renderToStaticMarkup(h(FolgewocheAnsicht, { m })).replace(/<style[\s\S]*?<\/style>/g, "");
    expect(x).toContain("nicht gelesen"); expect(x).toContain("abgelaufen seit"); expect(x).toContain("Relesen vorgeschlagen"); expect(x).toContain("Anwendung wartet");
    expect(x).not.toMatch(/\d+px|<select|Kopie|uuid|[0-9a-f]{8}-[0-9a-f]{4}-|\d{4}-\d{2}-\d{2}/i);
    expect(renderToStaticMarkup(h(FolgewocheAnsicht, { m: null }))).toBe("");
  });
});

describe("⑥ graphe d'import : 0 paie, 0 fichier du module v2/vergleich", () => {
  it("depuis dazu.js et V2ZeitBand.jsx", () => {
    const racine = process.cwd(), rel = (f) => path.relative(racine, f).split(path.sep).join("/");
    const ext = (b) => [b, `${b}.js`, `${b}.jsx`, `${b}.mjs`, path.join(b, "index.js"), path.join(b, "index.jsx")].find((c) => fs.existsSync(c) && fs.statSync(c).isFile());
    const gesehen = new Set(), paie = [];
    const offen = ["src/modules/v2/ansicht/zeit/V2ZeitBand.jsx", "src/modules/v2/ansicht/zeitluecken1220/dazu.js"].map((f) => path.join(racine, f));
    while (offen.length) {
      const f = offen.pop();
      if (gesehen.has(f)) continue;
      gesehen.add(f);
      if (PAIE_NAME.test(rel(f)) || /lohn/i.test(rel(f))) { paie.push(rel(f)); continue; }   // écarté par le NOM, avant toute lecture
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
    const eigene = [...gesehen].map(rel).filter((x) => x.startsWith("src/modules/v2/ansicht/zeitluecken1220/") && !x.includes("__tests__"));
    const D = "src/modules/v2/ansicht/zeitluecken1220/";   // liste EXACTE des fichiers du dossier atteints (tout fichier en trop ou en moins rend le banc rouge)
    expect([...eigene].sort()).toEqual(["WissenAm.jsx", "WissenAmHost.jsx", "wissenAm.js", "dazu.js", "folgewoche.js", "Folgewoche.jsx", "gesamtFrisch.js", "GesamtFrisch.jsx", "naechste24.js", "Naechste24.jsx", "planStaende.js", "PlanStaende.jsx", "horizont90.js", "Horizont90.jsx", "variante.js", "Variante.jsx", "vierDaten.js", "VierDaten.jsx"].map((f) => D + f).sort());   // + variante.js, Variante.jsx : lot 5 n°105 (concept:v2_variante_neu_1220)   // + vierDaten.js, VierDaten.jsx : lot 16 n°105 (concept:v2_vier_daten_basis_1220)
    expect([...gesehen].map(rel).filter((x) => /src\/modules\/v2\/vergleich\//.test(x) || /(^|\/)supabase\.js$|backendFlag\.js$/.test(x))).toEqual([]);
  });
});
