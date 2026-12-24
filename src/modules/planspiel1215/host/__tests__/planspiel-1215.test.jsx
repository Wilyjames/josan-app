// ============================================================
//  PLANSPIEL 1215 — clé concept:planspiel_1215 (le Planspiel du Zwilling dans « Mein Zwilling »).
//   ① AUS (absente / « aus » / « AN » / vide) : « Mein Zwilling » d'hier, au caractère près ;
//   ② AN, profil du bureau : deux onglets ; « Mein Zwilling » ouvert d'abord, l'écran d'hier dessous ;
//   ③ AN sans profil du bureau (Mitarbeiter, compte inconnu) et AN « eingebettet » (Lage) : l'écran d'hier ;
//   ④ à l'import du module généré, RIEN ne s'exécute (aucune variable globale posée) ; la ville ne démarre que par
//      planspielStarten ;
//   ⑤ le module généré : aucun eval, aucune fonction construite, aucun appel réseau dans l'app (fichiers embarqués),
//      aucun import du moteur de faisabilité ; ses styles sont tous sous .ps1215 ;
//   ⑥ les profils : les 15 du bureau (roles.js DROLE_ORDER + master) ; régler : chefin et master seulement ;
//   ⑦ les valeurs de la Zwilling-Steuerung (Soll, Fristen du Betrieb, Selbstständigkeit) → les clés de la ville ; une
//      lecture en échec n'invente rien.
//   (MONTAGES 1218 : la Zentrale E6 et les Quartiere E5 sont lus à l'OUVERTURE de leur vue, hors de app.lesen — accord
//    PLANSPIEL-2 21:47Z ; les six lectures de app.lesen restent celles-ci. Bancs : host/__tests__/montagen-1218.test.jsx.)
//  Aucune donnée réelle, aucun nom, aucun montant.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

vi.setConfig({ testTimeout: 120000 });
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });
const HIER = path.dirname(fileURLToPath(import.meta.url));
const KEY = "concept:planspiel_1215";

const Gestern = (p) => h("div", { "data-anker": "mein-zwilling", "data-e": p && p.eingebettet ? "ja" : "nein" }, "Mein digitaler Zwilling");
async function tor(karte, drole) {
  vi.resetModules();
  (await import("../../../../data/backendFlag.js"))._readFromFuerBank(karte);
  (await import("../../../../lib/schalterKarte.js")).schalterLeserSetzen(() => karte);
  const { mitPlanspiel } = await import("../PlanspielTor.jsx");
  return mitPlanspiel(Gestern, { akteur: () => (drole ? { name: "Person A", drole } : null), starten: () => {} });
}

describe("① AUS : Mein Zwilling d'hier", () => {
  it("clé absente, « aus », « AN », vide : même HTML que le composant seul", async () => {
    const gestern = r(h(Gestern, {}));
    for (const k of [{}, { [KEY]: "aus" }, { [KEY]: "AN" }, { [KEY]: "" }]) {
      const T = await tor(k, "einsatzleiter");
      expect(r(h(T, {}))).toBe(gestern);
    }
  });
});

describe("② AN, profil du bureau : deux onglets", () => {
  it("« Mein Zwilling » ouvert d'abord, l'écran d'hier dessous ; « Planspiel » à côté", async () => {
    for (const p of ["chefin", "master", "einsatzleiter", "kraftstoff", "lohn", "statistiker"]) {
      const T = await tor({ [KEY]: "an" }, p);
      const html = r(h(T, {}));
      expect(html).toContain('data-anker="planspiel-1215.tor"');
      expect(html).toContain('data-geste="planspiel-reiter-planspiel"');
      expect(html).toMatch(/aria-selected="true"[^>]*data-geste="planspiel-reiter-zwilling"[^>]*>Mein Überblick</);
      expect(html).toContain('data-anker="mein-zwilling"');
      expect(html).not.toContain('data-anker="planspiel-1215"');
      expect(html).not.toMatch(/<select|type="date"|type="time"|undefined|NaN|\[object/);
    }
  });
});

describe("③ AN sans profil du bureau, ou dans la Lage : l'écran d'hier", () => {
  it("Mitarbeiter, sans acteur, profil inconnu, eingebettet", async () => {
    for (const p of ["mitarbeiter", null, "xyz"]) {
      const T = await tor({ [KEY]: "an" }, p);
      expect(r(h(T, {}))).toBe(r(h(Gestern, {})));
    }
    const T = await tor({ [KEY]: "an" }, "chefin");
    expect(r(h(T, { eingebettet: true }))).toBe(r(h(Gestern, { eingebettet: true })));
  });
});

describe("④ à l'import, rien ne s'exécute", () => {
  it("aucune variable globale de la ville après l'import du module généré", async () => {
    vi.resetModules();
    const m = await import("../planspiel.gen.js");
    expect(typeof m.planspielStarten).toBe("function");
    expect(typeof m.PS_CSS).toBe("string");
    for (const g of ["PL", "PL_BEREIT", "PL_LAEUFT", "PL_DATEI", "PL_GEN", "ZS", "PlanspielAdapter"]) expect(globalThis[g]).toBeUndefined();
  });
});

describe("⑤ le module généré", () => {
  const src = fs.readFileSync(path.join(HIER, "../planspiel.gen.js"), "utf8");
  it("aucun eval, aucune fonction construite, aucun import, aucun appel au moteur de faisabilité", () => {
    expect(src).not.toMatch(/\beval\s*\(|new Function\s*\(|^\s*import\s/m);
    expect(src).not.toMatch(/import\s*\(\s*["'][^"']*machbarkeit/);
  });
  it("les fichiers sont embarqués : chaque fetch de la page passe d'abord par PL_DATEI", () => {
    expect(src).toContain("window.PL_DATEI = {");
    for (const f of ["daten.json", "element-motor.json", "stadt.json", "zahlen-register.json", "katalog-1213.json"]) expect(src).toContain(JSON.stringify(f) + ":");
  });
  it("tous les styles sont sous .ps1215 (rien ne déborde sur l'app)", async () => {
    const { PS_CSS } = await import("../planspiel.gen.js");
    const regeln = PS_CSS.replace(/@(media|supports)[^{]*\{/g, "").split("}").map((x) => x.split("{")[0].trim()).filter((x) => x && !/^(from|to|\d+%)/.test(x) && !/^@/.test(x));
    expect(regeln.length).toBeGreaterThan(200);
    for (const s of regeln) for (const t of s.split(/,(?![^(]*\))/)) expect(t.trim().startsWith(".ps1215")).toBe(true);
  });
});

describe("⑥ profils et droits", () => {
  it("15 profils du bureau ; régler : chefin et master", async () => {
    const S = await import("../schalter.js");
    const { DROLE_ORDER } = await import("../../../../lib/roles.js");
    expect([...S.PLANSPIEL_PROFILE].sort()).toEqual([...DROLE_ORDER, "master"].sort());
    expect([...S.PLANSPIEL_LEITUNG]).toEqual(["chefin", "master"]);
    expect(S.PLANSPIEL_SCHALTER).toBe(KEY);
  });
});

describe("⑦ les valeurs de la Zwilling-Steuerung", () => {
  it("Soll en %, Fristen du Betrieb, Selbstständigkeit ; rien d'inventé", async () => {
    const { werteAus, werteLesen } = await import("../werte.js");
    const w = werteAus({
      soll: { soll: [{ ziel: "gesamt", wert: 0.92, einheit: "anteil" }, { ziel: "glied:3", wert: 0.97, einheit: "anteil" }, { ziel: "bedingung:fahrt", wert: 6, einheit: "stunden" }, { ziel: "glied:9", wert: 1 }, { ziel: "gesamt", wert: null }] },
      regler: { fristen: [{ art: "objektiv", element: "ln_3t", portee: "firma", wert: 4, aktiv: true }, { art: "objektiv", element: "ln_3t", portee: "profil", wert: 9 }, { art: "relance", element: "netz:leitung", portee: "firma", wert: 2 }, { art: "veraltet", element: "messung", wert: "x" }] },
      selbst: { global: 3, bereiche: [{ bereich: "planung", stufe: 4 }, { bereich: "geld", stufe: null }] },
    });
    expect(w).toEqual({ "soll.gesamt": 92, "soll.glied.3": 97, "soll.bedingung.fahrt": 6, "frist.objektiv.ln_3t": 4, "frist.relance.netz:leitung": 2, "selbst.global": 3, "selbst.bereich.planung": 4 });
    expect(werteAus({})).toEqual({});
    // le Soll de paie (Glied 6) ne passe jamais vers la ville
    expect(werteAus({ soll: { soll: [{ ziel: "glied:6", wert: 0.95, einheit: "anteil" }, { ziel: "glied:5", wert: 0.9, einheit: "anteil" }] } })).toEqual({ "soll.glied.5": 90 });
    expect(werteAus({ selbst: { fehler: true, global: 5 } })).toEqual({});
    const fehl = () => Promise.reject(new Error("aus"));
    expect(await werteLesen({ soll: fehl, regler: async () => ({ fehler: true }), selbst: async () => null })).toEqual({});
    expect(await werteLesen({ soll: async () => ({ soll: [{ ziel: "gesamt", wert: 0.9, einheit: "anteil" }] }), regler: fehl, selbst: fehl })).toEqual({ "soll.gesamt": 90 });
  });
});

describe("⑧ l'hôte : lectures existantes → ville, lecteurs, droits, gestes", () => {
  it("appDatenLaden : valeurs, « Du bist dran », droits du serveur ; lecture en échec = rien d'inventé", async () => {
    const { appDatenLaden } = await import("../PlanspielTor.jsx");
    const app = {};
    await appDatenLaden(app, "chefin", async () => ({ soll: { soll: [{ ziel: "gesamt", wert: 0.9, einheit: "anteil" }], darf_regeln: true }, regler: null, selbst: { global: 2, darf: true }, meinZwilling: { schritte: [{ name: "A", nr: 1, anzahl: 3, titel: "T", frist: null }] } }));
    expect(app.werte).toEqual({ "soll.gesamt": 90, "selbst.global": 2 });
    expect(app.meineSchritte).toEqual([{ name: "A", nr: 1, anzahl: 3, titel: "T", frist: null }]);
    expect(app.rechte).toEqual({ sollRegeln: true, reglerRegeln: false, selbstDarf: true, autonomieDarf: false, netzLeitung: true });
    expect(Object.keys(app.lesen).sort()).toEqual(["ablaeufe", "geschichten", "laeuft", "regelkreis", "signale", "wasWaere"]);
    const leer = {};
    await appDatenLaden(leer, "einsatzleiter", async () => { throw new Error("aus"); });
    expect(leer.werte).toBe(null); expect(leer.meineSchritte).toBe(null);
    expect(leer.rechte).toEqual({ sollRegeln: false, reglerRegeln: false, selbstDarf: false, autonomieDarf: false, netzLeitung: false });
  });
  it("quellenLesen : chaque lecture échoue seule (null), jamais une valeur inventée", async () => {
    const { quellenLesen } = await import("../quellen.js");
    const r = await quellenLesen({ profil: "einsatzleiter", leser: { a: async () => ({ x: 1 }), b: async () => { throw new Error("nein"); }, c: async () => ({ fehler: true }), p: async ({ profil }) => ({ profil }) }, schalter: ["k:an", "k:aus"], an: (k) => k === "k:an" });
    expect(r.a).toEqual({ x: 1 }); expect(r.b).toBe(null); expect(r.c).toBe(null); expect(r.p).toEqual({ profil: "einsatzleiter" });
    expect(r.schalter).toEqual({ "k:an": true, "k:aus": false }); expect(r.profilNamen.chefin).toBe("Geschäftsführung");
    // les modèles des Abläufe : Leitung seulement, jamais appelés pour un autre profil
    const { LESER } = await import("../quellen.js");
    expect(LESER.modelle({ profil: "einsatzleiter" })).toBe(null);
    // REPRISE 16.12. : la Stufe des lignes du catalogue (zwilling_autonomie_lesen) : Leitung seulement
    for (const p of ["einsatzleiter", "teamleiter", "lohn", null]) expect(LESER.autonomie({ profil: p })).toBe(null);
  });
  it("REPRISE 16.12. : autonomie lue → rechte.autonomieDarf ; la ligne d'un signal suit la lecture (relue après « Ja »)", async () => {
    const { appDatenLaden } = await import("../PlanspielTor.jsx");
    const { REGEL_ANKER } = await import("../../../zwillingRegler/anker.js");
    const kid = REGEL_ANKER.schicht_problem.id;
    let stufe = 2;
    const laden = async () => ({ autonomie: { darf_autonomie: true, zeilen: [{ id: kid, d: "planung", m: "einsatz", art: "aktion", stufe, grenze: 4, verlauf: { erlaubt: 2 } }] } });
    const app = {};
    await appDatenLaden(app, "chefin", laden);
    expect(app.rechte.autonomieDarf).toBe(true);
    const [z] = app.einstellenZusatz("sig.schicht_problem");
    expect(z).toMatchObject({ key: `autonomie.${kid}`, name: "Wie selbstständig bei diesem Signal", heute: 2 });
    expect(app.einstellenZusatz("org.haende")).toEqual([]);
    expect(app.einstellenZusatz(`kat.${kid}`)[0].name).toBe("Wie selbstständig bei dieser Zeile");
    stufe = 1; await appDatenLaden(app, "chefin", laden);   // = nachher après un « Ja »
    expect(app.einstellenZusatz("sig.schicht_problem")[0].heute).toBe(1);
    const tl = {}; await appDatenLaden(tl, "teamleiter", async () => ({}));
    expect(tl.rechte.autonomieDarf).toBe(false);
    expect(tl.einstellenZusatz("sig.schicht_problem")[0]).toMatchObject({ key: `autonomie.${kid}`, heute: null });   // pas lue : « nicht gelesen »
  });
  it("les lecteurs : interface { stand, eintraege, nichtGemessen } ; un lecteur qui jette = nicht gemessen", async () => {
    const { alleLesen } = await import("../leser.js");
    const r = alleLesen({ meinZwilling: null }, { profil: "chefin", heute: "2026-12-15" }, { ok: () => ({ stand: "x", eintraege: [1], nichtGemessen: [] }), kaputt: () => { throw new Error("x"); } });
    expect(r.ok.eintraege).toEqual([1]); expect(r.kaputt).toEqual({ stand: "fehler", eintraege: [], nichtGemessen: ["kaputt"] });
    const f = alleLesen({ meinZwilling: null }, { profil: "chefin", heute: "2026-12-15" });
    expect(f.ablaeufe.nichtGemessen.map((x) => x.id || x)).toContain("dran"); for (const n of ["signale", "regelkreis", "wasWaere"]) { expect(Array.isArray(f[n].eintraege)).toBe(true); expect(f[n].stand).not.toBe("fehler"); }   // O2–O4 fusionnés : de vrais lecteurs, sans lecture → ce qu'ils savent du code, le reste « nicht gemessen »
    // O1 : « Du bist dran » d'abord des dossiers ; sinon la lecture de « Mein Zwilling » ; sinon null
    const { schritteAusLesen } = await import("../appDaten.jsx");
    expect(schritteAusLesen({ eintraege: [{ art: "dran", name: "Ablauf X", nr: 2, von: 5, schritt: "Schritt Y", frist: "2026-12-16" }, { art: "ablauf", name: "Z" }], nichtGemessen: [] })).toEqual([{ name: "Ablauf X", nr: 2, anzahl: 5, titel: "Schritt Y", frist: "2026-12-16" }]);
    expect(schritteAusLesen({ eintraege: [], nichtGemessen: [{ id: "dran" }] }, { schritte: [{ name: "A", nr: 1, anzahl: 2, titel: "T" }] })).toEqual([{ name: "A", nr: 1, anzahl: 2, titel: "T", frist: null }]);
    expect(schritteAusLesen({ eintraege: [], nichtGemessen: [{ id: "dran" }] }, null)).toBe(null);
  });
  it("einstellen : clé → geste existant ; seuls GF/Admin avec le droit du serveur ; Lohn et Machbarkeit gris", async () => {
    const { eingabeAus, einstellenBauen } = await import("../gestenBruecke.js");
    expect(eingabeAus("soll.glied.3", 97)).toEqual({ id: "soll", eingabe: { ziel: "glied:3", geste: "ersetzen", wert: 0.97, abgeleitet: null } });
    expect(eingabeAus("selbst.bereich.planung", 3)).toEqual({ id: "selbst", eingabe: { stufe: 3, bereich: "planung" } });
    expect(eingabeAus("frist.objektiv.ln_3t", 4, { regler: { fristen: [{ art: "objektiv", element: "ln_3t", portee: "firma", einheit: "tage" }] } }).eingabe).toEqual({ art: "objektiv", element: "ln_3t", portee: "firma", wert: 4, einheit: "tage" });
    expect(eingabeAus("profil.disponent.vertretung", "einsatzleiter").id).toBe("vertretung");
    expect(eingabeAus("planung.irgendwas", 1)).toBe(null);
    const rechte = { sollRegeln: true, reglerRegeln: true, selbstDarf: true, netzLeitung: true };
    const gf = einstellenBauen({ profil: "chefin", quellen: {}, rechte });
    expect(gf.art("soll.gesamt")).toBe("geste"); expect(gf.darf("soll.gesamt")).toBe(true); expect(gf.darf("selbst.global")).toBe(true);
    expect(gf.art("soll.glied.6")).toBe("grau"); expect(gf.art("machbarkeit.irgendwas")).toBe("grau"); expect(gf.art("lohn.satz")).toBe("grau");
    expect(gf.darf("soll.glied.6")).toBe(false);
    for (const k of ["frist.objektiv.vorschuss_2t", "profil.lohn.vertretung", "soll.glied.6"]) { expect(gf.art(k)).toBe("grau"); expect(gf.darf(k)).toBe(false); } expect(eingabeAus("soll.glied.6", 95)).toBe(null);
    const admin = einstellenBauen({ profil: "master", quellen: {}, rechte: { ...rechte, selbstDarf: false } });
    expect(admin.darf("soll.gesamt")).toBe(true); expect(admin.darf("selbst.global")).toBe(false);
    for (const p of ["einsatzleiter", "disponent", "projektmanager"]) expect(einstellenBauen({ profil: p, quellen: {}, rechte }).darf("soll.gesamt")).toBe(false);
    expect(einstellenBauen({ profil: "chefin", quellen: {}, rechte: { ...rechte, sollRegeln: false } }).darf("soll.gesamt")).toBe(false);
    expect(gf.probe("soll.gesamt", 90).satz).toMatch(/^Probe · nichts wird gespeichert/);
    // Ja : le geste reçoit l'entrée et le profil ; un refus du serveur donne son texte ; après un oui, l'hôte relit
    let relu = 0, recu = null;
    const faux = { darf: () => true, probe: () => ({ ok: true, satz: "p" }), ja: async (e, o) => { recu = { e, p: o.profil }; return e.wert > 0.95 ? { fehler: true, code: "42501" } : { ok: true }; }, neinText: () => "Nein vom Server." };
    const t = einstellenBauen({ profil: "chefin", quellen: {}, rechte, nachher: async () => { relu += 1; }, gesten: () => faux });
    expect(await t.ja("soll.gesamt", 90)).toEqual({ ok: true, satz: "In der App gespeichert." });
    expect(recu).toEqual({ e: { ziel: "gesamt", geste: "ersetzen", wert: 0.9, abgeleitet: null }, p: "chefin" }); expect(relu).toBe(1);
    expect(await t.ja("soll.gesamt", 99)).toEqual({ ok: false, satz: "Nein vom Server." }); expect(relu).toBe(1);
  });
});
