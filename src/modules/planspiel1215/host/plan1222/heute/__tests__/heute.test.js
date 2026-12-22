// L'état d'aujourd'hui dans la ville : les listes viennent du code du jour, jamais d'un nombre écrit ; clé AUS = rien.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { SIGNALE } from "../../../../../signale1216/signalPlan.js";
import KAT_NEU from "../../../../lesen/ablaeufeKatalog1217.gen.json";
import { katalogHeute, signaleHeute, ablaeufeHeute, regelnHeute, rattachementHeute, schrittHeute, zahlenHeute } from "../stand.js";
import { heuteBauen, signalSatz, FAKT_OHNE_SIGNAL } from "../einbauen.js";
import { klarName } from "../worte.js";
import { heuteLaden, heuteBereit, standHeuteAn, STAND_HEUTE_SCHALTER } from "../platz.js";
import { stadtPruefen } from "../pruefen.js";

const DATEN = JSON.parse(fs.readFileSync("docs/planspiel-1215/daten.json", "utf8"));
const adapterBauen = () => ({ signale: () => DATEN.listen.signale, ablaeufe: () => DATEN.listen.ablaeufe, rattachement: () => DATEN.listen.rattachement, bedingungen: () => DATEN.bedingungen });

describe("les listes du jour", () => {
  it("tous les signaux du code, sans perte ni doublon", () => {
    const l = signaleHeute(null);
    expect(l.map((s) => s.typ)).toEqual(SIGNALE.map((s) => s.typ));
    expect(new Set(l.map((s) => s.typ)).size).toBe(SIGNALE.length);
    for (const s of l) { expect(s.name).toBeTruthy(); expect(signalSatz(s)).not.toMatch(/undefined|null|\.\./); }
  });
  it("un signal sous une clé de plus n'entre que clé AN", () => {
    const mit = SIGNALE.filter((s) => s.schalter);
    expect(mit.length).toBeGreaterThan(0);
    expect(signaleHeute({}).length).toBe(SIGNALE.length - mit.length);
  });
  it("tous les Abläufe du catalogue : avec leurs pas, ou de la paie (nom seul)", () => {
    const a = ablaeufeHeute();
    expect(a.gelesen).toBe(katalogHeute().ablaeufe.length); expect(ablaeufeHeute(KAT_NEU).gelesen).toBe(KAT_NEU.ablaeufe.length);
    expect(a.mitSchritten.length + a.lohn.length).toBe(a.gelesen);
    expect(a.mitSchritten.every((x) => x.schritte.length > 0 && x.schritte.every((s) => s.titel && (s.p || s.system || s.jedes) && !s.titel.includes(" · ")))).toBe(true);
    expect(a.lohn.every((x) => Object.keys(x).sort().join() === "id,name")).toBe(true);
  });
  it("le pas d'un signal est retrouvé par le même geste, jamais deviné", () => {
    const mit = SIGNALE.filter((s) => s.ablauf && s.ablauf !== "*"), da = mit.map((s) => schrittHeute(s.ablauf)).filter(Boolean);
    expect(mit.length - da.length).toBeLessThanOrEqual(2);   // deux signaux techniques sans Ablauf au catalogue
    for (const z of da.filter((x) => x.nr != null)) expect(katalogHeute().ablaeufe.find((a) => a.id === z.ablauf).schritte.some((s) => s.nr === z.nr)).toBe(true);
    expect(schrittHeute("gibt_es_nicht#1")).toBe(null); expect(schrittHeute("*")).toBe(null);
  });
  it("chaque règle d'une condition a son signal d'aujourd'hui", () => {
    const l = signaleHeute(null), typen = new Set(l.map((s) => s.typ));
    for (const b of DATEN.bedingungen) { const r = regelnHeute(b.regeln, l); expect(r.length).toBeGreaterThan(0); expect(r.filter((x) => !typen.has(x) && !FAKT_OHNE_SIGNAL[x]), b.key).toEqual([]); for (const x of r) expect(heuteBauen({ karte: null }).signalSchritte(x)).toBeTruthy(); }
    expect(regelnHeute(["unbekannt"], l)).toEqual(["unbekannt"]);
  });
  it("les gares gardent leurs Abläufe, traduits", () => {
    const t = rattachementHeute(DATEN.listen.rattachement.tabelle), ids = new Set(ablaeufeHeute().mitSchritten.map((a) => a.id));
    expect(Object.keys(t)).toEqual(Object.keys(DATEN.listen.rattachement.tabelle));
    expect(Object.values(t).flat().every((x) => ids.has(x))).toBe(true);
    expect(Object.entries(t).filter(([, l]) => !l.length).map(([g]) => g)).toEqual([]);
  });
});

describe("dans la ville", () => {
  it("les listes de la ville sont celles du jour, une seule fois", () => {
    const h = heuteBauen({ karte: null }), A = adapterBauen(), gen = { namen: { signale: { alt: "Alt" } } }, zs = { SCHICHTEN: [{ name: "netz" }] };
    expect(h.einbauen({ adapter: A, gen, zs })).toBe(true); expect(h.einbauen({ adapter: A, gen, zs })).toBe(false);
    expect(A.signale().length).toBe(zahlenHeute().signale); expect(A.ablaeufe().length).toBe(zahlenHeute().mitSchritten);
    expect(zs.SCHICHTEN.map((s) => s.name)).toEqual(["heute", "netz"]);
    expect(gen.namen.signale.alt).toBe("Alt"); expect(Object.keys(gen.signale.signale).length).toBe(h.zahlen.signale);
    for (const s of h.signale) { const i = h.schicht.info(`sig.${s.typ}`); expect(i.name).toBe(s.name); expect(h.signalSchritte(s.typ).schritte.length).toBe(3); }
    for (const a of h.ablaeufe) expect(h.schicht.info(`abl.${a.id}`).fakten[0][1].split(" · ").length).toBe(a.schritte.length);
    expect(h.lohn.every((a) => h.schicht.info(`abl.${a.id}`).lohn === true)).toBe(true);
    expect(h.schicht.info("sig.ln_fehlt_alt")).toBe(null); expect(h.signalSchritte("x")).toBe(null);
  });
  it("les anciens Modelle retirés par l'hôte ne vident pas les gares", () => {
    const h = heuteBauen({ karte: null }), A = adapterBauen(), alt = new Set(DATEN.listen.ablaeufe.map((a) => a.id)), davor = globalThis.window;
    globalThis.window = { PL_APP: { ohneAlt: alt } };
    A.rattachement = () => (globalThis.window.PL_APP.ohneAlt ? { tabelle: {} } : DATEN.listen.rattachement);
    try { h.einbauen({ adapter: A, gen: null, zs: null }); expect(Object.values(A.rattachement().tabelle).flat().length).toBeGreaterThan(20); expect(globalThis.window.PL_APP.ohneAlt).toBe(alt); } finally { if (davor === undefined) delete globalThis.window; else globalThis.window = davor; }
  });
});

describe("la fiche et les mots", () => {
  const bauen = () => { const h = heuteBauen({ karte: null, kat: KAT_NEU }), A = adapterBauen(); h.einbauen({ adapter: A, gen: null, zs: null }); return h; };
  const NICHT_LESBAR = /undefined|null|NaN|[a-z]_[a-z]|«|\.jsx|\bPaie\b|\b(?:fuer|laeuft|pruef|loesch|ueber|traeger)/i;
  it("chaque signal et chaque Ablauf a une fiche lisible, avec ses pas et ses liens", () => {
    const h = bauen(), ids = new Set([...h.signale.map((s) => `sig.${s.typ}`), ...h.ablaeufe.map((a) => `abl.${a.id}`)]);
    for (const id of ids) { const f = h.fiche(id, null); expect(f, id).toBeTruthy();
      const zeilen = f.reiter.passiert.abschnitte.flatMap((x) => [x.titel, x.hinweis || "", ...x.eintraege.flatMap((e) => [e.text, e.extra || ""])]);
      expect([f.name, f.reiter.was.satz, ...zeilen].filter((t) => typeof t !== "string" || NICHT_LESBAR.test(t)), id).toEqual([]);
      for (const e of f.reiter.passiert.abschnitte.flatMap((x) => x.eintraege)) if (e.ziel && /^(sig|abl)\./.test(e.ziel)) expect(ids.has(e.ziel), `${id} → ${e.ziel}`).toBe(true); }
    for (const a of h.lohn) { const f = h.fiche(`abl.${a.id}`, null); expect(f.lohn).toBe(true); expect(f.reiter.passiert.abschnitte).toEqual([]); }
  });
  it("un lieu garde ses sections de l'app ; les anciennes listes sont remplacées", () => {
    const h = bauen(), alt = { id: "prof.qm", name: "QM", reiter: { was: {}, passiert: { abschnitte: [{ titel: "Meine Schritte in den Abläufen", eintraege: [] }, { titel: "Meine Ziele", eintraege: [{ text: "z" }] }], verbunden: [] } } };
    const f = h.fiche("prof.qm", alt), t = f.reiter.passiert.abschnitte.map((x) => x.titel);
    expect(t).toEqual(["Meine Schritte in den Abläufen", "Meine Signale", "Meine Ziele"]); expect(f.reiter.passiert.abschnitte[0].eintraege.length).toBeGreaterThan(5);
    expect(h.fiche("ort.zeit", alt)).toBe(alt); expect(h.fiche("prof.qm", null)).toBe(null); expect(h.fiche("prof.lohn", alt)).toBe(alt);
    for (const k of ["person_regel", "system"]) expect(h.fiche(`bed.${k}`, alt).reiter.passiert.abschnitte[0].eintraege.length).toBeGreaterThan(0);
    expect(h.fiche("netz", alt).reiter.passiert.abschnitte.reduce((n, x) => n + x.eintraege.length, 0)).toBe(h.ablaeufe.length + 1);
  });
  it("les mots : ue → ü seulement où il le faut", () => {
    expect(klarName("Tagestraeger prueft Steuer fuer neue Bauer")).toBe("Tagesträger prüft Steuer für neue Bauer"); expect(klarName("Projekt anlegen")).toBe("Projekt anlegen");
  });
});

describe("la clé", () => {
  it("AUS : rien n'est chargé ; AN : l'objet ; erreur de chargement : la ville d'hier", async () => {
    let n = 0; const laden = () => { n += 1; return Promise.resolve(); };
    heuteBereit(() => ({ an: true }));
    expect(await heuteLaden(laden, () => false)).toBe(null); expect(n).toBe(0);
    expect(await heuteLaden(laden, () => true)).toEqual({ an: true }); expect(n).toBe(1);
    expect(await heuteLaden(() => Promise.reject(new Error("x")), () => true)).toBe(null);
    heuteBereit(null);
    expect(standHeuteAn((k) => k === STAND_HEUTE_SCHALTER)).toBe(true); expect(standHeuteAn(() => false)).toBe(false); expect(standHeuteAn(() => { throw new Error("x"); })).toBe(false);
  });
});

describe("la ville n'est pas en retard sur l'app (--pruefen)", () => {
  it("modules, profils, fonctions, chaînes, signaux, Abläufe : comme le code du jour", () => { expect(stadtPruefen(DATEN)).toEqual([]); expect(stadtPruefen({ ...DATEN, listen: { ...DATEN.listen, module: DATEN.listen.module.slice(1) } }).length).toBe(1); });
});
