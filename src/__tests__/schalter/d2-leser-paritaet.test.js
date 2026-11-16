// Bank K3-SCHALTER-D2 (#20 6500331232) : JE ANSICHT, LA MÊME LECTURE SUR LES
// TÊTES QUE SUR LE CATALOGUE ENTIER. Le monde est celui de r34-ln-menue-koepfe
// (planFolger sur la démo, puis signatures, corrections, libérations, scan).
// Ce que chaque vue calcule de sa liste doit être identique ; LnwTab, qui lit
// le contenu, recharge ses pièces complètes (listenLeser.js#volleLaden).
import { describe, it, expect, beforeAll } from "vitest";

const { MEM, setDemo } = await import("../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { setSchreibRechteAktuell } = await import("../../lib/roles.js");
const { dokumentAblage, DOKUMENTE_KEY } = await import("../../lib/dokument/ablage.js");
const { planFolgen } = await import("../../lib/dokument/planFolger.js");
const { normDokument, offenePflicht } = await import("../../lib/dokument/objekt.js");
const { dokumentKopf } = await import("../../lib/dokument/koepfe.js");
const { volleLaden } = await import("../../lib/dokument/listenLeser.js");
const { postfachRechnen } = await import("../../modules/ln/postfachLage.js");
const { postfachLesen } = await import("../../modules/ln/postfach.js");
const { kaestenAusWochen } = await import("../../modules/ln/postfachAdapter.js");
const { postfachLn } = await import("../../modules/dateien/logic.js");
const { sucheAlles } = await import("../../lib/globalSuche.js");
const { abgelegteVorbereitung } = await import("../../lib/lnwStand.js");
const { demoData } = await import("../../lib/demoData.js");

const data = demoData();
const plain = (v) => JSON.parse(JSON.stringify(v));
let voll, koepfe;

beforeAll(async () => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  setSchreibRechteAktuell(null);
  setVerlaufAkteur({ name: "Test master", drole: "master" });
  await planFolgen(data, { ablage: dokumentAblage, von: "Test" });
  const roh = Array.isArray(MEM[DOKUMENTE_KEY]) ? MEM[DOKUMENTE_KEY] : JSON.parse(MEM[DOKUMENTE_KEY]);
  const sig = { maId: "ma-1", name: "Anna Muster", zeit: "2026-10-27T10:00:00Z", zone: "sakra", bild: "data:image/png;base64,AAAA" };
  MEM[DOKUMENTE_KEY] = roh.map((d, i) => {
    const x = plain(d);
    x.felder = { ...(x.felder || {}), anr: { wert: "A-" + (i % 4) }, lnNr: { wert: "LN-" + i }, baustelle: { wert: "BS " + (i % 5) }, bemerkung: { wert: "Inhalt " + i } };
    x.tabellen = { ...(x.tabellen || {}), blatt1: [{ menge: i }] };
    if (i % 5 === 1) { x.unterschriften = [sig]; x.zustand = "unterschrieben"; }
    if (i % 5 === 2) x.zuErgaenzen = [{ feld: "lnNr", label: "LN-Nummer", pflicht: true }];
    if (i % 5 === 3) x.entscheidungen = [{ art: "korrektur_angefordert", anfrageArt: "kunde", grund: "Menge falsch", version: x.version || 1, von: "Karl Kunde", am: "2026-10-26T09:00:00Z", zellen: [{ tabelle: "blatt1", zeile: 0, spalte: "menge" }] }];
    if (i % 5 === 4) { x.freigabe = { von: "LNM", am: "2026-10-26T08:00:00Z", empreinte: "abc" }; x.zustand = "freigegeben"; }
    if (i % 7 === 4) x.zustand = "archiviert";
    return x;
  });
  voll = await dokumentAblage.liste();
  koepfe = voll.map((d) => normDokument(dokumentKopf(d))).filter(Boolean);
  expect(voll.length).toBeGreaterThan(5);
}, 120000);

describe("D2 · Parität je Ansicht (Köpfe = Katalog)", () => {
  it("LnPostfach : postfachRechnen — lesung, kaesten, quellen", () => {
    for (const weeks of [data.weeks, ...data.weeks.map((w) => [w])]) {
      const a = postfachRechnen({ dokumente: voll, lnState: {}, weeks, stand: null, zeiger: [] });
      const b = postfachRechnen({ dokumente: koepfe, lnState: {}, weeks, stand: null, zeiger: [] });
      expect(plain(b)).toEqual(plain(a));
    }
    const d = postfachRechnen({ dokumente: voll, lnState: {}, weeks: data.weeks, stand: null, zeiger: [] }).lesung.dossiers;
    expect(d.length, "des dossiers lus").toBeGreaterThan(3);
    expect(d.some((x) => x.nachweise && x.nachweise.unterschriften.length), "dont un signé").toBe(true);
  });
  it("useLnDossiers : postfachLesen", () => {
    const kaesten = kaestenAusWochen(data.weeks);
    const a = postfachLesen({ dokumente: voll, klassisch: {}, kaesten, weeks: data.weeks });
    const b = postfachLesen({ dokumente: koepfe, klassisch: {}, kaesten, weeks: data.weeks });
    expect(plain(b)).toEqual(plain(a));
    expect(kaesten.length, "le banc lit des Kästen").toBeGreaterThan(0);
  });
  it("BaustellenPostfach : postfachLn de chaque Kasten", () => {
    let n = 0;
    for (const w of data.weeks) (w.blocks || []).forEach((_, bi) => {
      n += 1;
      expect(plain(postfachLn(w, bi, {}, koepfe))).toEqual(plain(postfachLn(w, bi, {}, voll)));
    });
    expect(n).toBeGreaterThan(0);
  });
  it("GlobalSearch : sucheAlles sur les documents", () => {
    const quellen = (dokumente) => ({ sd: data.stammdaten, weeks: data.weeks, allow: ["datencenter", "dokumente", "postfach"], dokumente });
    let treffer = 0;
    for (const q of ["LNW", "AKTE", "entwurf", "dok", "Test"]) {
      const a = sucheAlles(q, quellen(voll));
      treffer += a.length;
      expect(plain(sucheAlles(q, quellen(koepfe)))).toEqual(plain(a));
    }
    expect(treffer, "la recherche trouve des documents").toBeGreaterThan(0);
  });
  it("AkteAnsicht : les documents de l'Akte et leurs obligations ouvertes", () => {
    const sicht = (l) => l.map((d) => ({ id: d.id, vorlage: d.vorlage, zustand: d.zustand, version: d.version, erstelltAm: d.erstelltAm, akte: d.akte, baustelle: d.baustelle, pflicht: offenePflicht(d) }));
    expect(plain(sicht(koepfe))).toEqual(plain(sicht(voll)));
    expect(voll.some((d) => offenePflicht(d).length > 0)).toBe(true);
  });
  it("LnwTab : la Vorbereitung se trouve sur la tête, son contenu vient de la fiche complète", async () => {
    const ziel = voll.find((d) => d.zeitraum && d.baustelle);
    expect(ziel).toBeTruthy();
    const periode = { von: ziel.zeitraum.von, bis: ziel.zeitraum.bis };
    const a = abgelegteVorbereitung(voll, periode, ziel.baustelle);
    const b = abgelegteVorbereitung(koepfe, periode, ziel.baustelle);
    expect(b && b.id).toBe(a && a.id);
    const lesen = async (id) => { const d = voll.find((x) => x.id === id); return { da: !!d, dokument: d || null }; };
    const geladen = await volleLaden(koepfe, (d) => d.baustelle === ziel.baustelle, lesen);
    expect(plain(geladen.filter((d) => d.baustelle === ziel.baustelle))).toEqual(plain(voll.filter((d) => d.baustelle === ziel.baustelle)));
    expect(geladen.filter((d) => d.baustelle !== ziel.baustelle).every((d) => d.tabellen == null), "les autres restent des têtes").toBe(true);
    expect(a, "une Vorbereitung déposée est trouvée").toBeTruthy();
    expect(plain(abgelegteVorbereitung(geladen, periode, ziel.baustelle))).toEqual(plain(a));
  });
});
