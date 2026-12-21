// ============================================================
//  COMPTE 3 · 20.12.2026 · lot concept:v2_wissen_am_1220 (concept §13.1 l. 930 « 13-01 », §13.2 l. 941 « 13-13 ») — la carte
//  « Passé: damals gewusst, heute bekannt » de l'écran Zeit (ansicht/zeitluecken1220/*, zeit/zeitachse.js zweiLesungen).
//  ① clé AUS (absente, « aus », « AN », « true », lecteur qui lève) ou monde fiktiv : v2ZeitDazu = le rendu d'hier, à l'OCTET ;
//  ② AN : la carte, « nicht gelesen » avant la lecture, aucune requête au rendu ; ③ zweiLesungen (pur) : damals ne dépend
//  d'aucun fait reçu après ; ④ le modèle : damals = heute / « nicht gelesen » / Eingang ; ⑤ la lecture : client simulé, échec,
//  Mitarbeiter sans requête, AUCUNE écriture appelée ; ⑥ texte visible : 0 id, 0 montant, 0 px ; ⑦ graphe d'import sans paie.
//  Données INVENTÉES, seulement dans ce banc. TZ=UTC et TZ=Europe/Berlin : même sortie.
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
import { fakt, wissenAm } from "../../../zeit/zeitachse.js";
import { zweiLesungen } from "../../../zeit/lesungen1220.js";
import { wissenAmDazu } from "../dazu.js";
import { WissenAm } from "../WissenAm.jsx";
import { wissenAmModell, wissenLesen, zeilenAusAntwort, NOCH_NICHT, V2_WISSEN_AM, KEIN_RECHT } from "../wissenAm.js";

const PAIE_NAME = /(^|\/)lohn[^/]*$|(^|\/)lohnsaetze[^/]*$|^src\/modules\/lohn\/|^src\/lib\/lohn|^src\/__tests__\/(?:[^/]+\/)*[^/]*lohn[^/]*\/|(^|\/)(AbwesenheitenView\.jsx|woche\.js|vertretungQuelle\.js|lohnPruefung\.js|maLohnSicht\.js)$/i;
const ECHT = "concept:v2_echte_daten_1217";
const ZEIT = { [V2_ECRAN_ZEIT]: "an", [ZEIT_GENAU_SCHLUESSEL]: "an" };
const JETZT = new Date("2026-12-20T11:00:00Z");   // = 12:00 Berlin
const EL = h("div", { "data-host": "" }, "Wochenplan");
const html = (x) => renderToStaticMarkup(h(Fragment, null, x));
const alsProfil = (drole) => akteurLeserSetzen(() => ({ name: "", rolle: drole, drole }));
afterEach(() => { schalterLeserSetzen(null); _appTorLeeren(); akteurLeserSetzen(null); vi.useRealTimers(); });

/** La référence, calculée dans CE processus à chaque appel : v2ZeitDazu(EL) avec la MÊME carte de clés, mais SANS aucune clé des
 *  lots Zeit 1220 (clé absente = la prod). Jamais une copie du rendu ni une empreinte figée. Le lecteur de clés est remis ensuite. */
const ZEIT_LOTS_1220 = ["concept:v2_wissen_am_1220", "concept:v2_vergleich_folgewoche_1220", "concept:v2_gesamt_frisch_1220"];
function referenz(karte) {
  const ohne = Object.fromEntries(Object.entries(karte).filter(([s]) => !ZEIT_LOTS_1220.includes(s)));
  schalterLeserSetzen(() => ohne);
  try { return html(v2ZeitDazu(EL)); } finally { schalterLeserSetzen(() => karte); }
}

const JETZT_MIN = Math.floor(JETZT.getTime() / MS_JE_MINUTE);
const bm = (tag, uhr = "12:00") => berlinMinuten(tag, uhr);
// Bezugszeit « vor 7 Tagen » = 13.12.2026 12:00 Berlin
const DATEN = { zeilen: [
  { montag: "2026-12-07", glied: 2, stunden: 40, geschrieben_am: "2026-12-05T10:00:00Z" },     // avant la Bezugszeit → damals = heute
  { montag: "2026-12-07", glied: 3, stunden: 36, geschrieben_am: "2026-12-15T09:00:00Z" },     // après → damals: nicht gelesen
  { montag: "2026-12-14", glied: 2, stunden: null, geschrieben_am: "2026-12-10T08:00:00Z" },   // écrit avant, jamais mesuré
  { montag: "2026-12-14", glied: 4, stunden: 8.5, geschrieben_am: null },                      // Eingang inconnu
], montag_heute: "2026-12-14" };
function client(antwort = DATEN) {
  const c = { aufrufe: [] };
  c.rpc = async (name) => { c.aufrufe.push(name); if (antwort === "wurf") throw new Error("Netz"); if (antwort === "fehler") return { data: null, error: { message: "nein" } }; return { data: antwort, error: null }; };
  c.from = () => { c.aufrufe.push("from"); throw new Error("keine Tabelle"); };
  return c;
}

describe("① clé AUS ou monde fiktiv : l'écran Zeit d'hier, à l'octet", () => {
  const varianten = [{}, { [V2_WISSEN_AM]: "aus" }, { [V2_WISSEN_AM]: "AN" }, { [V2_WISSEN_AM]: "true" }];
  for (const welt of [{ [ECHT]: "an" }, {}]) {
    for (const v of varianten) {
      it(`${welt[ECHT] ? "echt" : "fiktiv"} · ${JSON.stringify(v)}`, () => {
        vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT); alsProfil("chefin");
        const k = { ...ZEIT, ...welt, ...v, [V2_ZEIT_SCHNITT]: "an", "concept:v2_zeit_audit13_1219": "an" };
        schalterLeserSetzen(() => k);
        let tor = 0; appTorSetzen({ supabase: () => { tor += 1; return client(); } });
        expect(html(v2ZeitDazu(EL))).toBe(referenz(k));
        expect(tor).toBe(0);
      });
    }
  }
  it("fiktiv, clé AN : rien de plus", () => {
    const k = { ...ZEIT, [V2_WISSEN_AM]: "an" }; schalterLeserSetzen(() => k);
    const x = html(v2ZeitDazu(EL));
    expect(x).toBe(referenz(k)); expect(x).not.toContain("data-v2-wissen-am");
  });
  it("lecteur de clés qui lève : rien de plus ; mont de dazu : null", () => {
    schalterLeserSetzen(() => { throw new Error("karte"); });
    expect(v2ZeitDazu(EL)).toBe(EL);
    expect(wissenAmDazu({ an: () => { throw new Error("x"); } })).toBe(null);
    expect(wissenAmDazu({ an: () => false })).toBe(null);
  });
  it("écran Zeit AUS : l'élément de l'hôte, même objet", () => {
    schalterLeserSetzen(() => ({ [ECHT]: "an", [V2_WISSEN_AM]: "an" }));
    expect(v2ZeitDazu(EL)).toBe(EL);
  });
});

describe("② AN + vraies données : la carte, « nicht gelesen » avant la lecture, aucune requête au rendu", () => {
  it("la carte sous la Bezugszeit", () => {
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT); alsProfil("chefin");
    const k = { ...ZEIT, [ECHT]: "an", [V2_WISSEN_AM]: "an" }; schalterLeserSetzen(() => k);
    let tor = 0; appTorSetzen({ supabase: () => { tor += 1; return client(); } });
    const x = html(v2ZeitDazu(EL));
    const zeit = renderToStaticMarkup(h(ZeitAnsicht, { jetzt: JETZT_MIN, kopie: false }));
    const karte = renderToStaticMarkup(h(WissenAm, { r: NOCH_NICHT, jetzt: 0, tage: 7 }));
    expect(x).toBe(zeit + karte + renderToStaticMarkup(EL));
    expect(x).not.toBe(referenz(k));
    expect(x).toContain("Wochenwerte: nicht gelesen");
    expect(x).not.toMatch(/data-v2-kopie|Kopie/);
    expect(tor).toBe(0);
  });
});

describe("③ zweiLesungen (13.1 / 13.2) : ce que l'on savait lundi matin ne change pas", () => {
  const lundi = bm("2026-12-14", "00:00");
  const f1 = fakt({ id: "a", wert: 40, wirkung: lundi, eingang: bm("2026-12-11", "10:00") });
  const f2 = fakt({ id: "b", wert: 36, wirkung: lundi, eingang: bm("2026-12-16", "09:00"), ersetzt: "a" });
  const matin = bm("2026-12-14", "08:00");
  it("damals = 40, heute = 36, la correction reçue après est à part", () => {
    const l = zweiLesungen([f1, f2], matin);
    expect(l.damals.map((f) => f.wert)).toEqual([40]);
    expect(l.heute.map((f) => f.wert)).toEqual([36]);
    expect(l.spaeter.map((f) => f.id)).toEqual(["b"]);
    expect(l.nurHeute.map((f) => f.id)).toEqual(["b"]);
    expect(l.geaendert).toBe(true);
    expect(l.damalsUnveraendert).toBe(true);
  });
  it("sans la correction : damals = avec la correction (la lecture d'alors ne bouge pas)", () => {
    expect(zweiLesungen([f1, f2], matin).damals).toEqual(zweiLesungen([f1], matin).damals);
    expect(wissenAm([f1, f2], matin)).toEqual(wissenAm([f1], matin));
  });
  it("avant toute réception : damals vide ; après la correction : les deux lectures concordent", () => {
    expect(zweiLesungen([f1, f2], bm("2026-12-01")).damals).toEqual([]);
    const apres = zweiLesungen([f1, f2], bm("2026-12-17"));
    expect(apres.geaendert).toBe(false); expect(apres.spaeter).toEqual([]);
  });
  it("Zeitpunkt non entier → TypeError ; liste absente → vide", () => {
    expect(() => zweiLesungen([f1], "x")).toThrow(TypeError);
    expect(zweiLesungen(undefined, 5)).toMatchObject({ damals: [], heute: [], geaendert: false });
  });
});

describe("④ le modèle : damals = heute, « nicht gelesen », Eingang inconnu", () => {
  const z = zeilenAusAntwort(DATEN);
  it("la lecture de la réponse : 4 lignes, geschrieben null gardé", () => {
    expect(z).toHaveLength(4); expect(z[3].geschrieben).toBeNull();
    expect(zeilenAusAntwort(null)).toBeNull(); expect(zeilenAusAntwort({ fehler: "x" })).toBeNull(); expect(zeilenAusAntwort({ zeilen: "x" })).toBeNull();
  });
  const m = wissenAmModell(z, bm("2026-12-20", "12:00"), 7);
  it("comptes exacts", () => {
    expect(m.bezug).toBe(bm("2026-12-13", "12:00"));
    expect([m.gesamt, m.gleich, m.spaeter, m.eingangUnbekannt]).toEqual([4, 2, 1, 1]);
    expect(m.text).toContain("Stand vor 7 Tagen (13.12.2026 12:00)");
  });
  it("valeurs : jamais 0 inventé", () => {
    const j = (mo, g) => m.zeilen.find((x) => x.montag === mo && x.glied === g);
    expect(j("2026-12-07", 2)).toMatchObject({ art: "gleich", damals: "40 Std.", heute: "40 Std." });
    expect(j("2026-12-07", 3)).toMatchObject({ art: "spaeter", damals: "nicht gelesen", heute: "36 Std." });
    expect(j("2026-12-14", 2)).toMatchObject({ art: "gleich", damals: "nicht gemessen", heute: "nicht gemessen" });
    expect(j("2026-12-14", 4)).toMatchObject({ art: "eingang", damals: "nicht gelesen", heute: "8,5 Std." });
  });
  it("sans ligne : phrase honnête ; réponse non lue : null", () => {
    expect(wissenAmModell([], bm("2026-12-20"), 14).text).toContain("keine Wochenwerte gespeichert");
    expect(wissenAmModell(null, 0, 7)).toBeNull();
  });
  it("résultat identique en 14 et 28 jours pour une ligne écrite avant les deux", () => {
    for (const t of [14, 28]) expect(wissenAmModell(z, bm("2026-12-20"), t).zeilen.find((x) => x.glied === 2 && x.montag === "2026-12-07").art).toBe(t === 28 ? "spaeter" : "gleich");
  });
});

describe("⑤ la lecture : client simulé, échec, Mitarbeiter, aucune écriture", () => {
  it("client simulé → lignes ; un seul appel, la RPC de lecture", async () => {
    const c = client(); const r = await wissenLesen({ client: c, profil: "chefin" });
    expect(r.gelesen).toBe(true); expect(r.zeilen).toHaveLength(4); expect(c.aufrufe).toEqual(["zwilling_kette_woche_lesen"]);
  });
  for (const d of ["fehler", "wurf", { zeilen: "x" }, null]) {
    it(`lecture ${JSON.stringify(d)} → « nicht gelesen »`, async () => {
      const r = await wissenLesen({ client: d === null ? null : client(d), profil: "chefin" });
      expect(r.gelesen).toBe(false);
      expect(renderToStaticMarkup(h(WissenAm, { r, jetzt: 0, tage: 7 }))).toContain("Wochenwerte: nicht gelesen");
    });
  }
  it("Mitarbeiter et sans profil : « Keine Berechtigung », aucune requête", async () => {
    for (const p of ["mitarbeiter", "", "  "]) {
      const c = client(); const r = await wissenLesen({ client: c, profil: p });
      expect(c.aufrufe).toEqual([]); expect(r.text).toBe(KEIN_RECHT);
      expect(renderToStaticMarkup(h(WissenAm, { r, jetzt: 0, tage: 7 }))).not.toMatch(/Std\.|Woche ab/);
    }
  });
  it("aucune écriture : seule la RPC de lecture est appelée (pas de from, pas d'autre rpc)", async () => {
    const c = client(); await wissenLesen({ client: c, profil: "master" });
    expect(c.aufrufe.every((n) => n === "zwilling_kette_woche_lesen")).toBe(true);
  });
});

describe("⑥ le texte visible", () => {
  it("lignes réelles : Std., TT.MM.JJJJ, 0 id, 0 px, 0 select, 0 Kopie, Korrekturverlauf « nicht gelesen »", async () => {
    const r = await wissenLesen({ client: client(), profil: "chefin" });
    const x = renderToStaticMarkup(h(WissenAm, { r, jetzt: bm("2026-12-20", "12:00"), tage: 7 }));
    expect(x).toContain("Bestätigt");
    expect(x).toContain("damals nicht gelesen");
    expect(x).toContain("heute 36 Std.");
    expect(x).toContain("Woche ab 07.12.2026");
    expect(x).toContain("Frühere Werte vor einer Korrektur");
    expect(x).toMatch(/aria-pressed="true"[^>]*data-tage="7"/);
    const sichtbar = x.replace(/<style[\s\S]*?<\/style>/g, "");   // la feuille partagée V2Stil n'est pas ce lot
    expect(sichtbar).not.toMatch(/\d+px|<select|Kopie|uuid|durch_profil|[0-9a-f]{8}-[0-9a-f]{4}-/i);
    expect(sichtbar).not.toMatch(/\d{4}-\d{2}-\d{2}/);
    expect(sichtbar).toContain("Std.");
  });
});

describe("⑦ graphe d'import sans paie (noms seulement, la paie n'est jamais ouverte)", () => {
  it("0 fichier de paie atteint depuis dazu.js et V2ZeitBand.jsx", () => {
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
    expect([...gesehen].map(rel).filter((x) => /(^|\/)supabase\.js$|backendFlag\.js$/.test(x))).toEqual([]);
  });
});
