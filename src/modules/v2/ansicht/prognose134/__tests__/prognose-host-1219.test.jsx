// ============================================================
//  V2-RACCORD · I166b (19.12.2026) — l'HÔTE du §13.4 réel (prognose134/PrognoseEchtHost.jsx, dazu.js, hostLesen.js), monté
//  dans l'écran Zeit (zeit/V2ZeitBand.jsx `v2ZeitDazu`, ligne existante complétée).
//  ① clé AUS (absente, « aus », « AN », « true », lecteur qui lève) ou monde fiktiv : v2ZeitDazu = le rendu d'hier, à l'octet ;
//  ② AN + vraies données : la carte « Prognosen » sous la Bezugszeit, « nicht gelesen » tant que rien n'est lu, 0 Kopie ;
//  ③ écran Zeit AUS : l'élément de l'hôte, même objet ; ④ le rendu n'appelle jamais la base (lecture dans l'effet) ;
//  ⑤ la lecture (hostLesen) : client simulé → valeur réelle ; échec, rejet, porte vide → « nicht gelesen » ; Mitarbeiter →
//     « Keine Berechtigung » sans requête ; ⑥ graphe d'import statique SANS paie : les fichiers de paie sont écartés par leur
//     NOM (PAIE_NAME, concordance d2-alt-spuren.mjs) AVANT toute lecture, jamais ouverts ni exécutés.
//  Données INVENTÉES au format de n3_prognose_ist. Lancé en TZ=UTC et TZ=Europe/Berlin : même sortie.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement as h, Fragment } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { akteurLeserSetzen } from "../../../../../lib/akteurKarte.js";   // le profil courant, sans la table des droits (rechteKatalog → roles.js tire la paie)
import { appTorSetzen, _appTorLeeren } from "../../../kern/appTor.js";
import { v2ZeitDazu, ZeitAnsicht, V2_ECRAN_ZEIT, V2_ZEIT_SCHNITT } from "../../zeit/V2ZeitBand.jsx";
import { ZEIT_KOPIE_JETZT } from "../../zeit/kopie.js";
import { ZEIT_GENAU_SCHLUESSEL } from "../../../zeit/genau.js";
import { MS_JE_MINUTE } from "../../../kern/zeit.js";
import { prognoseEchtDazu } from "../dazu.js";
import { prognoseHostLesen, NOCH_NICHT } from "../hostLesen.js";
import { PrognoseEcht } from "../PrognoseEcht.jsx";
import { V2_PROGNOSE_ECHT, KEIN_RECHT } from "../prognoseEcht.js";

const PAIE_NAME = /(^|\/)lohn[^/]*$|(^|\/)lohnsaetze[^/]*$|^src\/modules\/lohn\/|^src\/lib\/lohn|^src\/__tests__\/(?:[^/]+\/)*[^/]*lohn[^/]*\/|(^|\/)(AbwesenheitenView\.jsx|woche\.js|vertretungQuelle\.js|lohnPruefung\.js|maLohnSicht\.js)$/i;
const ECHT = "concept:v2_echte_daten_1217";
const ZEIT = { [V2_ECRAN_ZEIT]: "an", [ZEIT_GENAU_SCHLUESSEL]: "an" };
const JETZT = new Date("2026-12-19T10:00:00Z");
const EL = h("div", { "data-host": "" }, "Wochenplan");
const html = (x) => renderToStaticMarkup(h(Fragment, null, x));

const alsProfil = (drole) => akteurLeserSetzen(() => ({ name: "", rolle: drole, drole }));
afterEach(() => { schalterLeserSetzen(null); _appTorLeeren(); akteurLeserSetzen(null); vi.useRealTimers(); });

/** Le rendu d'hier (V2ZeitBand avant I166b), écrit tel quel. */
function gestern(karte) {
  const echt = karte[ECHT] === "an";
  const jetzt = echt ? Math.floor(Date.now() / MS_JE_MINUTE) : ZEIT_KOPIE_JETZT;
  const schnitt = karte[V2_ZEIT_SCHNITT] === "an" && karte["concept:v2_zeit_audit13_1219"] === "an";
  return h(Fragment, null, h(ZeitAnsicht, { jetzt, kopie: !echt, ...(schnitt ? { schnitt: true } : {}) }), EL);
}

const ZEILEN = [
  { iso_jahr: 2026, kw: 50, art: "abdeckung", genommen_am: "2026-11-30", montag: "2026-12-07", werte: { defizit: 4 } },
  { iso_jahr: 2026, kw: 50, art: "abdeckung", genommen_am: "2026-12-06", montag: "2026-12-07", werte: { defizit: 2 } },
  { iso_jahr: 2026, kw: 50, art: "abwesenheit", genommen_am: "2026-12-01", montag: "2026-12-07", werte: {} },
  { iso_jahr: 2026, kw: 51, art: "abdeckung", genommen_am: "2026-12-08", montag: "2026-12-14", werte: { defizit: 1 } },
  { iso_jahr: 2026, kw: 52, art: "abdeckung", genommen_am: "2026-12-10", montag: "2026-12-21", werte: { defizit: 3 } },
];
function client(daten = ZEILEN) {
  const c = { aufrufe: 0 };
  c.from = () => ({ select: () => ({ gte: () => ({ order: () => ({ limit: async () => {
    c.aufrufe += 1;
    if (daten === "wurf") throw new Error("Netz");
    if (daten === "fehler") return { data: null, error: { message: "nein" } };
    return { data: daten, error: null };
  } }) }) }) });
  return c;
}

describe("I166b · ① clé AUS ou monde fiktiv : l'écran Zeit d'hier, à l'octet", () => {
  const varianten = [{}, { [V2_PROGNOSE_ECHT]: "aus" }, { [V2_PROGNOSE_ECHT]: "AN" }, { [V2_PROGNOSE_ECHT]: "true" }];
  for (const welt of [{ [ECHT]: "an" }, {}]) {
    for (const v of varianten) {
      it(`${welt[ECHT] ? "echt" : "fiktiv"} · ${JSON.stringify(v)}`, () => {
        vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT); alsProfil("chefin");
        const k = { ...ZEIT, ...welt, ...v, [V2_ZEIT_SCHNITT]: "an", "concept:v2_zeit_audit13_1219": "an" };
        schalterLeserSetzen(() => k);
        let tor = 0; appTorSetzen({ supabase: () => { tor += 1; return client(); } });
        expect(html(v2ZeitDazu(EL))).toBe(html(gestern(k)));
        expect(tor).toBe(0);
      });
    }
  }
  it("fiktiv, clé AN : rien de plus (la Kopie garde sa forme d'hier)", () => {
    const k = { ...ZEIT, [V2_PROGNOSE_ECHT]: "an" }; schalterLeserSetzen(() => k);
    const x = html(v2ZeitDazu(EL));
    expect(x).toBe(html(gestern(k))); expect(x).not.toContain("data-v2-prognose-echt");
  });
  it("lecteur de clés qui lève : rien de plus", () => {
    schalterLeserSetzen(() => { throw new Error("karte"); });
    expect(v2ZeitDazu(EL)).toBe(EL);
    expect(prognoseEchtDazu({ an: () => { throw new Error("x"); } })).toBe(null);
  });
});

describe("I166b · ② ③ ④ AN + vraies données", () => {
  it("② la carte Prognosen sous la Bezugszeit, « nicht gelesen » avant la lecture, 0 Kopie ; ④ aucun appel à la base au rendu", () => {
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT); alsProfil("chefin");
    const k = { ...ZEIT, [ECHT]: "an", [V2_PROGNOSE_ECHT]: "an" }; schalterLeserSetzen(() => k);
    let tor = 0; appTorSetzen({ supabase: () => { tor += 1; return client(); } });
    const x = html(v2ZeitDazu(EL));
    const alt = html(gestern(k));
    const karte = renderToStaticMarkup(h(PrognoseEcht, { r: NOCH_NICHT }));
    const zeit = renderToStaticMarkup(h(ZeitAnsicht, { jetzt: Math.floor(JETZT.getTime() / MS_JE_MINUTE), kopie: false }));
    expect(x).toBe(zeit + karte + renderToStaticMarkup(EL));
    expect(x).not.toBe(alt);
    expect(x).toContain("Gespeicherte Prognosen: nicht gelesen");
    expect(x).not.toMatch(/data-v2-kopie|Kopie/);
    expect(tor).toBe(0);
  });
  it("③ écran Zeit AUS : l'élément de l'hôte, même objet", () => {
    schalterLeserSetzen(() => ({ [ECHT]: "an", [V2_PROGNOSE_ECHT]: "an" }));
    expect(v2ZeitDazu(EL)).toBe(EL);
  });
});

describe("I166b · ⑤ la lecture de l'hôte", () => {
  const AN = { [ECHT]: "an", [V2_PROGNOSE_ECHT]: "an" };
  it("client simulé → la valeur réelle, rendue", async () => {
    alsProfil("chefin"); schalterLeserSetzen(() => AN);
    const c = client();
    const r = await prognoseHostLesen({ client: c, profil: "chefin", jetzt: JETZT });
    expect(c.aufrufe).toBe(1);
    expect(r.gelesen).toBe(true);
    const t = renderToStaticMarkup(h(PrognoseEcht, { r }));
    expect(t).toContain("Prognosen gespeichert: 5 für 3 KW (Abdeckung 4, Abwesenheit 1)");
    expect(t).toContain("Defizit 4 → 2 Schichten");
    expect(t).not.toMatch(/Kopie/);
  });
  for (const d of ["fehler", "wurf", null]) {
    it(`lecture ${d} → « nicht gelesen »`, async () => {
      alsProfil("chefin"); schalterLeserSetzen(() => AN);
      const r = await prognoseHostLesen({ client: d === null ? null : client(d), profil: "chefin", jetzt: JETZT });
      expect(r.gelesen).toBe(false);
      expect(renderToStaticMarkup(h(PrognoseEcht, { r }))).toContain("Gespeicherte Prognosen: nicht gelesen");
    });
  }
  it("lecteur qui rejette → « nicht gelesen » (jamais de rejet)", async () => {
    const r = await prognoseHostLesen({ client: {}, lesen: async () => { throw new Error("x"); } });
    expect(r).toBe(NOCH_NICHT);
  });
  it("Mitarbeiter : « Keine Berechtigung », aucune requête", async () => {
    alsProfil("mitarbeiter"); schalterLeserSetzen(() => AN);
    const c = client();
    const r = await prognoseHostLesen({ client: c, profil: "mitarbeiter", jetzt: JETZT });
    expect(c.aufrufe).toBe(0);
    expect(r.text).toBe(KEIN_RECHT);
    const t = renderToStaticMarkup(h(PrognoseEcht, { r }));
    expect(t).not.toMatch(/KW \d|Prognosen gespeichert/);
  });
  it("clé AUS : { aus } → rien rendu, aucune requête", async () => {
    schalterLeserSetzen(() => ({ [ECHT]: "an" }));
    const c = client();
    const r = await prognoseHostLesen({ client: c, profil: "chefin", jetzt: JETZT });
    expect(r.aus).toBe(true); expect(c.aufrufe).toBe(0);
    expect(renderToStaticMarkup(h(PrognoseEcht, { r }))).toBe("");
  });
});

describe("I166b · ⑥ graphe d'import sans paie (noms seulement, la paie n'est jamais ouverte)", () => {
  it("V2ZeitBand + prognose134 : 0 fichier de paie atteint ; PAIE_NAME = celle de C", () => {
    const racine = process.cwd(), rel = (f) => path.relative(racine, f).split(path.sep).join("/");
    const ext = (b) => [b, `${b}.js`, `${b}.jsx`, `${b}.mjs`, path.join(b, "index.js"), path.join(b, "index.jsx")].find((c) => fs.existsSync(c) && fs.statSync(c).isFile());
    const gesehen = new Set(), paie = [];
    const offen = ["src/modules/v2/ansicht/zeit/V2ZeitBand.jsx", "src/modules/v2/ansicht/prognose134/dazu.js", "src/modules/v2/ansicht/prognose134/__tests__/prognose-host-1219.test.jsx"].map((f) => path.join(racine, f));
    while (offen.length) {
      const f = offen.pop();
      if (gesehen.has(f)) continue;
      gesehen.add(f);
      if (PAIE_NAME.test(rel(f))) { paie.push(rel(f)); continue; }   // écarté par le NOM, avant toute lecture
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
    expect(fs.readFileSync(path.join(racine, "docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs"), "utf8")).toContain(`export const PAIE_NAME = ${PAIE_NAME.toString()};`);
    expect([...gesehen].map(rel).filter((x) => /(^|\/)supabase\.js$|backendFlag\.js$/.test(x))).toEqual([]);
  });
});
