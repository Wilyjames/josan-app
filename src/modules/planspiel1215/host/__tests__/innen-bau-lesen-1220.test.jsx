// P-INNEN-BAU-LESEN · 20.12.2026 (ordre COORD2 n°99) — banc des trois clés :
//  A. fix:planspiel_innen_bau_tagesberichte_1220   B. fix:planspiel_innen_bau_ln_1220   C. fix:planspiel_innen_ablaeufe_zahl_1220
// DONNÉES INVENTÉES. Les dépôts sont des doublures sans aucune écriture ; aucune requête réseau. Clés AUS : rendu identique à l'octet à la
// référence (clé absente) dans le même processus ; clés AN : lu et vide → « Keine Einträge. », source absente → « nicht gelesen », objet montré.
import "../../../../__tests__/c2-vsk-1219/_ohnePaie.js";   // EN PREMIER — la paie remplacée par des attrappes, jamais lue
import { describe, it, expect, vi, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const D = vi.hoisted(() => ({ team: null, konten: null, kontenFehler: null, ln: null, aufrufe: [] }));
vi.mock("../../../tagesbericht/repository.js", () => ({
  istFehler: (r) => !!r && typeof r === "object" && !Array.isArray(r) && typeof r.fehler === "string",
  tagesberichtRepository: { team: async () => { D.aufrufe.push("team"); return D.team; } },
}));
vi.mock("../../../../supabase.js", () => ({
  supabase: { functions: { invoke: async (name, { body } = {}) => { D.aufrufe.push(`${name}:${body && body.action}`); return { data: D.konten == null ? null : { profiles: D.konten }, error: D.kontenFehler }; } } },
}));
vi.mock("../../../fuhrpark/repository.js", () => ({ FUHRPARK_KEY: "state:fuhrpark", fuhrparkRepository: { uebersicht: async () => { D.aufrufe.push("fuhrpark"); return null; } } }));
vi.mock("../../../../lib/storage.js", async (orig) => ({ ...(await orig()), sGet: async (k, d) => { D.aufrufe.push(`sGet:${k}`); return k === "state:ln" ? D.ln : d; } }));

import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { innenQuellenJe, INNEN_QUELLEN_SCHALTER } from "../innenQuellenJe.js";
import { JE_QUELLEN_1220, QUELLEN_1220_SCHALTER } from "../innenQuellen1220.js";
import { jeBau1220, bauTbAn, bauLnAn, BAU_TB_SCHALTER, BAU_LN_SCHALTER, LN_KEY, tagesberichteBaustelleFlach, lnBaustelleFlach, JE_BAU_TB_1220, JE_BAU_LN_1220 } from "../innenBauLesen1220.js";
import { kontoZuMa } from "../innenQuellen1220.js";
import { leseFehlerMelden, leseFehlerFrei } from "../../../../lib/leseFehler.js";
import { lesenInnenBaustelle } from "../../lesen/innen/baustelle.js";
import { kwGrenzen } from "../../lesen/innen/kw.js";
import { ABLAEUFE_ZAHL_1220_SCHALTER, ablaeufeZahl1220 } from "../../../../lib/fixPlanspielAblaeufeZahl1220.js";
import { INNEN_QUELLEN_1220_SCHALTER, INNEN_OBJEKTQUELLEN_1220_SCHALTER } from "../../../../lib/fixPlanspielInnenQuellen1220.js";
import BaustelleAnsicht from "../../lesen/innen/ansicht/baustelle.jsx";
import { LISTEN_SCHALTER } from "../../lesen/innen/ansicht/listen1220.jsx";
import { leerText } from "../../lesen/innen/ansicht/univers/universModell.js";
import { universHuelle } from "../../lesen/innen/ansicht/univers/UniversAnsicht.jsx";
import InnenAnsicht from "../../lesen/innen/ansicht/InnenAnsicht.jsx";

const HEUTE = "2026-12-16";
const G = kwGrenzen(HEUTE);   // KW 51 : lundi 2026-12-14
const FICHES = [{ id: "m1", name: "Person A (erfunden)" }, { id: "m2", name: "Person B (erfunden)" }, { id: "m3", name: "Person C (erfunden)" }];
const BAUSTELLEN = [{ id: "b1", name: "Baustelle Nord (erfunden)", adresse: "" }, { id: "b2", name: "Baustelle Süd (erfunden)", adresse: "" }];
const WEEKS = [{ tag: "KW51-2026", monday: G.von, blocks: [] }];
const SCHICHTEN = [
  { baustelle: "b1", datum: G.tage[1], von: "07:00", bis: null, kasten: 0, ma: "m1", abwesend: false },
  { baustelle: "b1", datum: G.tage[2], von: "07:00", bis: null, kasten: 0, ma: "m1", abwesend: false },
  { baustelle: "b2", datum: G.tage[1], von: "07:00", bis: null, kasten: 1, ma: "m2", abwesend: false },
  { baustelle: "b1", datum: G.tage[3], von: "07:00", bis: null, kasten: 0, ma: "m3", abwesend: false },   // m3 : deux Baustellen le même jour
  { baustelle: "b2", datum: G.tage[3], von: "07:00", bis: null, kasten: 1, ma: "m3", abwesend: false },
  { baustelle: "b2", datum: G.tage[4], von: "07:00", bis: null, kasten: 1, ma: "m2", abwesend: true },    // absent : ne relie rien
];
const KONTEN = [{ id: "p1", mitarbeiter_id: "m1", email: "a@josan-test.invalid" }, { id: "p2", mitarbeiter_id: "m2" }, { id: "p3", mitarbeiter_id: "m3" }];
const TEAM = { personen: [
  { profil_id: "p1", email: "a@josan-test.invalid", funktionen: [{ funktion_id: "f" }], tage: [{ datum: G.tage[1], status: "erfasst", n_erledigt: 3 }, { datum: G.tage[2], status: "offen" }, { datum: G.tage[5], status: "erfasst" }] },
  { profil_id: "p2", tage: [{ datum: G.tage[1], status: "erfasst" }, { datum: G.tage[4], status: "erfasst" }] },
  { profil_id: "p3", tage: [{ datum: G.tage[3], status: "erfasst" }] },
  { profil_id: "p9", tage: [{ datum: G.tage[1], status: "erfasst" }] },
] };
const LN = {
  "KW51-2026|0|1": { st: "hochgeladen", wer: "Wer-Geheim", baustelle: "Nordtext-Geheim", fileId: "f1", fname: "x.pdf", motiv: "geheim" },
  "KW51-2026|1|1": { st: "geprueft", wer: "Wer-Geheim" },
  "KW51-2026|0|6": { st: "hochgeladen" },          // Kasten 0 dimanche : aucune Schicht → ne sort pas
  "KW51-2026|0|3": { st: "abgelehnt", motiv: "unleserlich" },   // Kasten 0 jeudi : b1 seule (m3 y est aussi, mais Kasten 0 = b1)
  "KW50-2026|0|1": { st: "hochgeladen" },          // semaine inconnue de l'hôte
  kaputt: { st: "x" },
};
const nur = (...an) => (k) => an.includes(k);
const BASIS_AN = [INNEN_QUELLEN_SCHALTER, QUELLEN_1220_SCHALTER];
const RECHTE = ["berichte", "stamm", "ln", "fzliste"];
const basis = () => ({ karte: {}, mitarbeiter: FICHES, baustellen: BAUSTELLEN, weeks: WEEKS, schichten: SCHICHTEN, unterkunft: [] });
const karte = (k) => schalterLeserSetzen(() => k);
const text = (html) => html.replace(/<style[^>]*>[\s\S]*?<\/style>/g, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const malen = (q, ziel = "b1") => renderToStaticMarkup(h(BaustelleAnsicht, { innen: lesenInnenBaustelle(q, { profil: "chefin", heute: HEUTE, ziel }), pfad: [], onZiel() {}, onZurueck() {} }));
afterEach(() => { D.team = D.konten = D.kontenFehler = D.ln = null; D.aufrufe.length = 0; leseFehlerFrei(LN_KEY); schalterLeserSetzen(null); });

describe("A/B : les clés AUS = le point d'accroche de 9d60604025", () => {
  it("clé absente, « aus », illisible : jeBau1220 rend l'objet reçu lui-même", () => {
    for (const an of [nur(...BASIS_AN), (k) => (k === BAU_TB_SCHALTER || k === BAU_LN_SCHALTER ? "aus" : false), () => { throw new Error("x"); }]) {
      expect(bauTbAn(an)).toBe(false); expect(bauLnAn(an)).toBe(false);
      expect(jeBau1220(JE_QUELLEN_1220, an)).toBe(JE_QUELLEN_1220);
    }
    expect(Object.keys(JE_QUELLEN_1220.baustelle)).toEqual(["fahrzeuge"]);
  });

  it("AUS : innenQuellenJe(baustelle) ne lit ni team, ni admin-accounts, ni state:ln ; même objet de sources, même rendu à l'octet", async () => {
    D.team = TEAM; D.konten = KONTEN; D.ln = LN;
    const ref = await innenQuellenJe("baustelle", basis(), { rechte: RECHTE, an: nur(...BASIS_AN), jetzt: () => "T" });
    const refAufrufe = [...D.aufrufe]; D.aufrufe.length = 0;
    expect(refAufrufe).toEqual(["fuhrpark"]);
    for (const an of [(k) => (k === BAU_TB_SCHALTER || k === BAU_LN_SCHALTER ? "aus" : BASIS_AN.includes(k)), (k) => { if (k === BAU_TB_SCHALTER || k === BAU_LN_SCHALTER) throw new Error("x"); return BASIS_AN.includes(k); }]) {
      const q = await innenQuellenJe("baustelle", basis(), { rechte: RECHTE, an, jetzt: () => "T" });
      expect(D.aufrufe).toEqual(refAufrufe); D.aufrufe.length = 0;
      expect(q).toEqual(ref);
      for (const k of [{}, { [INNEN_QUELLEN_1220_SCHALTER]: "an", [INNEN_OBJEKTQUELLEN_1220_SCHALTER]: "an" }]) { karte(k); expect(malen(q)).toBe(malen(ref)); }
    }
    expect(ref.tagesberichte).toBeUndefined(); expect(ref.ln).toBeUndefined();
  });
});

describe("A : fix:planspiel_innen_bau_tagesberichte_1220", () => {
  const AN = nur(...BASIS_AN, BAU_TB_SCHALTER);
  it("à plat : seulement Baustelle, jour, état ; un MA sur deux Baustellen, absent, sans Schicht ou sans fiche ne sort pas", () => {
    const l = tagesberichteBaustelleFlach(TEAM, kontoZuMa(KONTEN, FICHES), SCHICHTEN);
    expect(l).toEqual([
      { baustelle: "b1", datum: G.tage[1], status: "erfasst" }, { baustelle: "b1", datum: G.tage[2], status: "offen" },
      { baustelle: "b2", datum: G.tage[1], status: "erfasst" },
    ]);
    for (const z of l) expect(Object.keys(z)).toEqual(["baustelle", "datum", "status"]);
    expect(tagesberichteBaustelleFlach(null, new Map(), [])).toBe(null);
    expect(tagesberichteBaustelleFlach(TEAM, null, [])).toBe(null);
    expect(tagesberichteBaustelleFlach(TEAM, new Map(), null)).toBe(null);
  });

  it("AN : objet présent → montré (deux Tagesberichte pour b1, un pour b2), aucun nom, aucune adresse", async () => {
    D.team = TEAM; D.konten = KONTEN;
    const q = await innenQuellenJe("baustelle", basis(), { rechte: RECHTE, an: AN, jetzt: () => "T" });
    expect(D.aufrufe.sort()).toEqual(["admin-accounts:list", "fuhrpark", "team"]);
    expect(q.ln).toBeUndefined();
    const I = lesenInnenBaustelle(q, { profil: "chefin", heute: HEUTE, ziel: "b1" });
    expect(I.objekte.tagesberichte).toEqual([{ datum: G.tage[1], status: "erfasst" }, { datum: G.tage[2], status: "offen" }]);
    expect(lesenInnenBaustelle(q, { profil: "chefin", heute: HEUTE, ziel: "b2" }).objekte.tagesberichte).toEqual([{ datum: G.tage[1], status: "erfasst" }]);
    karte({ [INNEN_QUELLEN_1220_SCHALTER]: "an", [INNEN_OBJEKTQUELLEN_1220_SCHALTER]: "an", [LISTEN_SCHALTER]: "an" });
    const html = malen(q);
    expect(html).not.toMatch(/josan-test|n_erledigt/);
    expect(text(html)).toContain("Tagesberichte 15.12.2026 16.12.2026 · offen");
    expect(I.nichtGelesen.map((x) => x.id)).not.toContain("tagesberichte");
  });

  it("AN : lu et vide → « Keine Einträge. » (Baustelle sans Schicht ni Unterkunft, ln lue vide) ; source absente → « nicht gelesen »", async () => {
    const AN2 = nur(...BASIS_AN, BAU_TB_SCHALTER, BAU_LN_SCHALTER);
    karte({ [INNEN_QUELLEN_1220_SCHALTER]: "an", [INNEN_OBJEKTQUELLEN_1220_SCHALTER]: "an" });
    D.team = { personen: [] }; D.konten = KONTEN; D.ln = {};
    const leer = await innenQuellenJe("baustelle", basis(), { rechte: RECHTE, an: AN2, jetzt: () => "T" });
    expect(leer.tagesberichte).toEqual([]); expect(leer.ln).toEqual([]);
    const Ileer = lesenInnenBaustelle(leer, { profil: "chefin", heute: HEUTE, ziel: "b9" });   // b9 : aucune Schicht, aucune Unterkunft
    expect(leerText(Ileer, "baustelle")).toBe("Keine Einträge.");                          // Bild (univers)
    karte({ [INNEN_QUELLEN_1220_SCHALTER]: "an", [INNEN_OBJEKTQUELLEN_1220_SCHALTER]: "an", [LISTEN_SCHALTER]: "an" });
    const tLeer = text(malen(leer, "b9"));                                                  // Liste (listen1220)
    expect(tLeer).toContain("Tagesberichte keine in KW 51");
    expect(tLeer).toContain("Leistungsnachweise keine in KW 51");
    D.kontenFehler = { message: "nein" };
    const weg = await innenQuellenJe("baustelle", basis(), { rechte: RECHTE, an: AN2, jetzt: () => "T" });
    expect(weg.tagesberichte).toBeUndefined();
    expect(leerText(lesenInnenBaustelle(weg, { profil: "chefin", heute: HEUTE, ziel: "b9" }), "baustelle")).toBe("Objekte: nicht gelesen.");
    const tWeg = text(malen(weg, "b9"));
    expect(tWeg).toContain("Tagesberichte nicht gelesen");
    expect(tWeg).toContain("Leistungsnachweise keine in KW 51");
    expect(lesenInnenBaustelle(weg, { profil: "chefin", heute: HEUTE, ziel: "b9" }).objekte.tagesberichte).toBe("nicht gelesen");
  });

  it("AN sans les vues « berichte » + « stamm » : rien n'est lu (nicht gelesen)", async () => {
    D.team = TEAM; D.konten = KONTEN;
    const q = await innenQuellenJe("baustelle", basis(), { rechte: ["berichte", "fzliste"], an: AN, jetzt: () => "T" });
    expect(q.tagesberichte).toBeUndefined();
    expect(D.aufrufe).not.toContain("team");
  });
});

describe("B : fix:planspiel_innen_bau_ln_1220", () => {
  const AN = nur(...BASIS_AN, BAU_LN_SCHALTER);
  it("à plat : la clé de la fiche (woche|bi|tag) × la Schicht du Kasten → l'id de la Baustelle ; ni nom, ni motif, ni fichier", () => {
    const l = lnBaustelleFlach(LN, WEEKS, SCHICHTEN);
    expect(l).toEqual([
      { baustelle: "b1", datum: G.tage[1], status: "hochgeladen" }, { baustelle: "b1", datum: G.tage[3], status: "abgelehnt" },
      { baustelle: "b2", datum: G.tage[1], status: "geprueft" },
    ]);
    expect(JSON.stringify(l)).not.toMatch(/Wer|Nordtext|unleserlich|geheim|Geheim|pdf|f1/);
    expect(lnBaustelleFlach(null, WEEKS, SCHICHTEN)).toBe(null);
    expect(lnBaustelleFlach([], WEEKS, SCHICHTEN)).toBe(null);
    expect(lnBaustelleFlach(LN, null, SCHICHTEN)).toBe(null);
  });

  it("AN : objet présent → montré ; lecture tombée de state:ln → « nicht gelesen » ; sans la vue « ln » → rien n'est lu", async () => {
    D.ln = LN;
    const q = await innenQuellenJe("baustelle", basis(), { rechte: RECHTE, an: AN, jetzt: () => "T" });
    expect(D.aufrufe.sort()).toEqual(["fuhrpark", "sGet:state:ln"]);
    expect(q.tagesberichte).toBeUndefined();
    const I = lesenInnenBaustelle(q, { profil: "chefin", heute: HEUTE, ziel: "b1" });
    expect(I.objekte.ln).toEqual([{ datum: G.tage[1], status: "hochgeladen" }, { datum: G.tage[3], status: "abgelehnt" }]);
    karte({ [INNEN_QUELLEN_1220_SCHALTER]: "an", [INNEN_OBJEKTQUELLEN_1220_SCHALTER]: "an", [LISTEN_SCHALTER]: "an" });
    const tq = text(malen(q));
    expect(tq).not.toMatch(/Wer-Geheim|Nordtext|unleserlich|geheim|x\.pdf/);
    expect(tq).toContain("Leistungsnachweise 15.12.2026 17.12.2026 · abgelehnt");
    leseFehlerMelden(LN_KEY, new Error("weg"));
    const weg = await innenQuellenJe("baustelle", basis(), { rechte: RECHTE, an: AN, jetzt: () => "T" });
    expect(weg.ln).toBeUndefined();
    expect(lesenInnenBaustelle(weg, { profil: "chefin", heute: HEUTE, ziel: "b1" }).objekte.ln).toBe("nicht gelesen");
    leseFehlerFrei(LN_KEY); D.aufrufe.length = 0;
    const ohne = await innenQuellenJe("baustelle", basis(), { rechte: ["fzliste"], an: AN, jetzt: () => "T" });
    expect(ohne.ln).toBeUndefined();
    expect(D.aufrufe).not.toContain("sGet:state:ln");
  });

  it("le fichier : aucune écriture, aucune paie, ln/repository.js non importé, LN_KEY = celle de l'écran", () => {
    const src = fs.readFileSync(path.join(__dirname, "../innenBauLesen1220.js"), "utf8");
    const code = src.replace(/\/\*[\s\S]*?\*\//g, "").split("\n").map((l) => l.replace(/\/\/.*$/, "")).join("\n");
    expect(code).not.toMatch(/sSet|\.rpc\(|insert|update\(|upsert|delete\(|setTimeout|setInterval/);
    expect(code).not.toMatch(/lohn|ln\/repository/i);
    expect([...code.matchAll(/import\(["']([^"']+)["']\)/g)].map((m) => m[1]).sort()).toEqual(["../../../lib/leseFehler.js", "../../../lib/storage.js", "../../../supabase.js", "../../tagesbericht/repository.js"]);
    expect(fs.readFileSync(path.join(__dirname, "../../../ln/repository.js"), "utf8")).toContain('export const LN_KEY = "state:ln";');
    expect(Object.keys(JE_BAU_TB_1220)).toEqual(["tagesberichte"]);
    expect(Object.keys(JE_BAU_LN_1220)).toEqual(["ln"]);
  });
});

describe("C : fix:planspiel_innen_ablaeufe_zahl_1220", () => {
  const I = { domaene: "test", titel: "Test", stand: { heute: HEUTE, kw: "2026-W51", quellen: {} }, objekte: [], links: [], signale: [], gesten: [], nichtGelesen: [],
    ablaeufe: [{ ablaufId: "a", name: "Ablauf A", laufend: 0, objekte: [] }, { ablaufId: "b", name: "Ablauf B", laufend: 0, objekte: [] }] };
  const kopf = (t) => (t.match(/(\S+) Abläufe laufen/) || [])[1];
  const zeile = (html) => (html.match(/<summary>Abläufe<span class="pi-anz">([^<]*)<\/span>/) || [])[1];
  it("AUS (absente, « aus », illisible) : le nombre tel quel, rendu identique à l'octet", () => {
    karte({}); const ref = renderToStaticMarkup(h(InnenAnsicht, { innen: I, pfad: [] }));
    expect(zeile(ref)).toBe("2"); expect(kopf(text(ref))).toBe("0");
    for (const k of [{ [ABLAEUFE_ZAHL_1220_SCHALTER]: "aus" }, { [ABLAEUFE_ZAHL_1220_SCHALTER]: "AN" }]) { karte(k); expect(renderToStaticMarkup(h(InnenAnsicht, { innen: I, pfad: [] }))).toBe(ref); }
    expect(ablaeufeZahl1220(2, "0", { schalter: () => { throw new Error("x"); } })).toBe(2);
  });
  it("AN : l'en-tête « 0 Abläufe laufen » inchangé, la ligne dit « 0 laufen · 2 im Katalog »", () => {
    karte({}); const ref = text(renderToStaticMarkup(h(InnenAnsicht, { innen: I, pfad: [] })));
    karte({ [ABLAEUFE_ZAHL_1220_SCHALTER]: "an" });
    const html = renderToStaticMarkup(h(InnenAnsicht, { innen: I, pfad: [] }));
    expect(zeile(html)).toBe("0 laufen · 2 im Katalog");
    expect(kopf(text(html))).toBe(kopf(ref));
    const eins = { ...I, ablaeufe: [{ ...I.ablaeufe[0], laufend: 3 }, I.ablaeufe[1]] };
    expect(zeile(renderToStaticMarkup(h(InnenAnsicht, { innen: eins, pfad: [] })))).toBe("1 laufen · 2 im Katalog");
    expect(zeile(renderToStaticMarkup(h(InnenAnsicht, { innen: { ...I, ablaeufe: [] }, pfad: [] })))).toBe("0");
    expect(ablaeufeZahl1220(2, "nicht gelesen", { schalter: () => true })).toBe("laufen: nicht gelesen · 2 im Katalog");
  });
});

describe("PIÈGE (COORD3 11:01Z / 12:24Z) : champs chiffrés, motifs et noms d'un rec ln et d'un Tagesbericht ne sortent jamais", () => {
  const F = { betrag: "FALLE-BETRAG-777", stunden: "FALLE-STUNDEN-777", summe: "FALLE-SUMME-777", grund: "FALLE-GRUND-777", motiv: "FALLE-MOTIV-777", name: "FALLE-NAME-777", wer: "FALLE-WER-777" };
  const LN_FALLE = { "KW51-2026|0|1": { st: "eingereicht", ...F, baustelle: "FALLE-BAUTEXT-777", fname: "FALLE-DATEI-777.pdf", zeitraum: { von: G.tage[0], bis: G.tage[2] } } };
  const TEAM_FALLE = { personen: [{ profil_id: "p1", email: "FALLE-MAIL-777", name: "FALLE-NAME-777", person: { name: "FALLE-NAME-777" },
    tage: [{ datum: G.tage[1], status: "erledigt", stunden: "FALLE-STUNDEN-777", name: "FALLE-NAME-777", n_erledigt: 777 }] }] };
  const AN = nur(...BASIS_AN, BAU_TB_SCHALTER, BAU_LN_SCHALTER);
  const UNIVERS = "concept:planspiel_innen_univers_1220";
  it("AN : Liste et Bild, HTML et attributs — aucune valeur FALLE, l'objet est montré", async () => {
    D.ln = LN_FALLE; D.team = TEAM_FALLE; D.konten = KONTEN;
    const q = await innenQuellenJe("baustelle", basis(), { rechte: RECHTE, an: AN, jetzt: () => "T" });
    expect(q.ln).toEqual([{ baustelle: "b1", datum: G.tage[1], status: "eingereicht" }]);
    expect(q.tagesberichte).toEqual([{ baustelle: "b1", datum: G.tage[1], status: "erledigt" }]);
    expect(JSON.stringify([q.ln, q.tagesberichte])).not.toMatch(/FALLE|777/);
    const I = lesenInnenBaustelle(q, { profil: "chefin", heute: HEUTE, ziel: "b1" });
    karte({ [INNEN_QUELLEN_1220_SCHALTER]: "an", [INNEN_OBJEKTQUELLEN_1220_SCHALTER]: "an", [LISTEN_SCHALTER]: "an", [UNIVERS]: "an" });
    const liste = renderToStaticMarkup(h(BaustelleAnsicht, { innen: I, pfad: [], onZiel() {}, onZurueck() {} }));
    const W = universHuelle(BaustelleAnsicht, "baustelle", { start: "bild" });
    const bild = renderToStaticMarkup(h(W, { innen: I, pfad: [], onZiel() {}, onZurueck() {} }));
    expect(bild).toContain("Tagesbericht");   // l'objet est bien dessiné dans le Bild
    expect(text(liste)).toContain("Tagesberichte 15.12.2026 · erledigt");
    expect(text(liste)).toContain("Leistungsnachweise 15.12.2026 · eingereicht");
    for (const html of [liste, bild]) expect(html).not.toMatch(/FALLE|777/);   // HTML entier : texte ET attributs (title, aria-label, data-*)
  });
});

