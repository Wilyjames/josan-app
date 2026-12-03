// ============================================================
//  OF-1 · Offenbach (M9, 03.12) — LE MOTEUR PDF DE LA VARIANTE « INFRAGO BÜRO ».
//  Spec : bus travail/M3/OFFENBACH-LN-MAIL-1203.md, lot OF-1. Clé ln:projekt_buero_1203.
//
//  ① AUS (et un Infrago standard même sous AN) = la pièce d'aujourd'hui, À L'OCTET : md5 épinglé,
//    calculé sur le code AVANT ce lot (ec1f3b4648), horloge figée (CreationDate/ModDate de pdf-lib).
//  ② La variante Büro : la zone `ln_management` est apposée dans le rectangle d'infragoBueroFeld()
//    (la case Sakra : 546/479/126/23), la Blockschrift porte la fonction (+ le nom que la signature
//    porte déjà), et AUCUNE trace du Bauüberwacher (`auftraggeber`), même si une signature traînait.
//  Fixtures inventées (préfixe P-), aucune donnée réelle.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { PAUSE_DEF, setPausenregel } from "../../lohn.js";
import { LNW_INFRAGO, AUSFALL_NACH_STATUS, normKunde } from "../../kunden.js";
import { lnwVorbereiten } from "../../lnw.js";
import { neuesDokument } from "../objekt.js";
import { dokumentPdfAusgabe } from "../pdf.js";
import { gabaritFuerDokument } from "../gabarite.js";
import { unterschreiben } from "../unterschrift.js";
import { lnwGabarit, INFRAGO_UNTERSCHRIFTEN } from "../../lnwVordruck.js";
import {
  INFRAGO_BUERO_UNTERSCHRIFTEN, infragoBueroFeld, BUERO_ZONE_ID, BUERO_FUNKTION,
  LNW_VARIANTE_INFRAGO_BUERO, lnwGabaritVariante, istInfragoBueroGabarit, bueroBlockschrift,
} from "../../lnwInfragoBuero.js";
import { LNW_FWD } from "../../kunden.js";
import {
  lnProjektBueroSetzen, lnwVarianteFuer, LN_MODUS_INFRAGO_BUERO,
} from "../../../modules/ln/projektBuero.js";

await import("jspdf");
const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");

const STRICH = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";
const VORLAGE = new Uint8Array(readFileSync("src/assets/vorlagen/lnw-infrago.pdf"));
const md5 = (b) => createHash("md5").update(b).digest("hex");
const orte = (a) => Object.fromEntries(a.protokoll.geschrieben.map((g) => [g.ort, g.text]));

const KOPF = { baustelle: "P-Musterhalt", anr: "A-999001", pnr: "P-2026-77", sapIh: "5201260922", interneNr: "4711", auftraggeber: "P-Muster Bahn GmbH" };
function dreiTage() {
  const out = [];
  for (const d of ["2026-06-15", "2026-06-16", "2026-06-17"]) {
    out.push({ id: `S-${d}`, sid: `s1-s-${d}`, datum: d, name: "P-Sakra Muster", funktion: "150 SA", von: "22:00", bis: "06:30", status: "" });
    out.push({ id: `A-${d}`, sid: `s1-a-${d}`, datum: d, name: "P-01 Muster", funktion: "100 SI", von: "22:00", bis: "06:30", status: "" });
  }
  return out;
}
const istAlle = (es) => Object.fromEntries(es.map((e) => [e.id, { st: "ok", von: e.von, bis: e.bis }]));
const sig = (zone, name) => ({ zone, name, zeit: "2026-06-18T05:10:00.000Z", bild: STRICH,
  angaben: zone === "auftraggeber" ? { organisation: "P-Auftraggeber AG" } : null });
function lnw(unterschriften = []) {
  const kunde = normKunde({ name: "P-Kunde", lnwTyp: LNW_INFRAGO, vorlageVersion: "erfunden", ausfallRegel: AUSFALL_NACH_STATUS });
  const es = dreiTage();
  const v = lnwVorbereiten({ kunde, einsaetze: es, ist: istAlle(es), kopf: KOPF, material: [], akte: "AKTE-2026-1203" }).vorbereitungen[0];
  const dok = { ...neuesDokument({ id: "dok-of1-1203", jetzt: "2026-06-18T06:00:00.000Z", ...v.entwurf }), unterschriften };
  return { gabarit: v.gabarit, dok };
}
const ausgabe = (gabarit, dok) => dokumentPdfAusgabe(gabarit, dok, { erstelltAm: "18.06.2026", vorlage: VORLAGE });

beforeEach(() => {
  setPausenregel(PAUSE_DEF());
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-03T10:00:00.000Z"));
});
afterEach(() => { vi.useRealTimers(); lnProjektBueroSetzen(null); });

/** Les images peintes et leur matrice (CTM) au moment de la peinture, relues par pdf.js. */
async function bilderMitOrt(bytes) {
  const doc = await pdfjs.getDocument({ data: new Uint8Array(bytes), useWorkerFetch: false, isEvalSupported: false, disableFontFace: true }).promise;
  const p = await doc.getPage(1);
  const ops = await p.getOperatorList();
  const mul = (m, n) => [m[0] * n[0] + m[1] * n[2], m[0] * n[1] + m[1] * n[3], m[2] * n[0] + m[3] * n[2],
    m[2] * n[1] + m[3] * n[3], m[4] * n[0] + m[5] * n[2] + n[4], m[4] * n[1] + m[5] * n[3] + n[5]];
  let ctm = [1, 0, 0, 1, 0, 0];
  const stapel = [];
  const out = [];
  ops.fnArray.forEach((f, i) => {
    if (f === pdfjs.OPS.save) stapel.push(ctm);
    else if (f === pdfjs.OPS.restore) ctm = stapel.pop() || [1, 0, 0, 1, 0, 0];
    else if (f === pdfjs.OPS.transform) ctm = mul(ops.argsArray[i], ctm);
    else if (f === pdfjs.OPS.paintImageXObject) out.push(ctm.map((v) => Math.round(v * 100) / 100));
  });
  return out;
}

const P_BUERO = { id: "p-of1", anrs: ["A-999001"], ln_modus: LN_MODUS_INFRAGO_BUERO };
const P_NORMAL = { id: "p-std", anrs: ["A-999001"] };
const SIGNIERT = [sig("sakra", "P-Sakra Muster"), sig("auftraggeber", "P-Bauer Max")];
// Épinglés sur ec1f3b4648 (AVANT ce lot), horloge figée au 2026-12-03T10:00Z, TZ=UTC et Europe/Berlin.
const MD5_INFRAGO_SIGNIERT = "5a4703603bea1f6fd660a4895df4e520";
const MD5_INFRAGO_LEER = "1d9c2c208e4815da2d3e96bc0a514402";

describe("OF-1 PDF · ① AUS (et Infrago standard sous AN) = la pièce d'aujourd'hui, à l'octet", () => {
  it("AUS : la variante n'est jamais choisie, le gabarit est celui d'aujourd'hui, md5 épinglés", async () => {
    lnProjektBueroSetzen(false);
    const { gabarit, dok } = lnw(SIGNIERT);
    const variante = lnwVarianteFuer(P_BUERO);
    expect(variante).toBeNull();
    const G = gabaritFuerDokument(dok, { variante });
    expect(G.variante).toBeUndefined();
    expect(G.unterschriften).toBe(INFRAGO_UNTERSCHRIFTEN);
    expect(md5((await ausgabe(gabarit, dok)).bytes)).toBe(MD5_INFRAGO_SIGNIERT);
    expect(md5((await ausgabe(G, dok)).bytes)).toBe(MD5_INFRAGO_SIGNIERT);
    expect(md5((await ausgabe(gabarit, lnw([]).dok)).bytes)).toBe(MD5_INFRAGO_LEER);
  }, 90000);

  it("AN, projet non ciblé : variante null, même octets", async () => {
    lnProjektBueroSetzen(true);
    const { dok } = lnw(SIGNIERT);
    const variante = lnwVarianteFuer(P_NORMAL);
    expect(variante).toBeNull();
    expect(md5((await ausgabe(gabaritFuerDokument(dok, { variante }), dok)).bytes)).toBe(MD5_INFRAGO_SIGNIERT);
    expect(md5((await ausgabe(gabaritFuerDokument(lnw([]).dok), lnw([]).dok)).bytes)).toBe(MD5_INFRAGO_LEER);
  }, 90000);

  it("le chooser : sans variante ou hors Infrago, le MÊME objet ; lnwGabarit inchangé", () => {
    const { gabarit } = lnw();
    expect(lnwGabaritVariante(gabarit, null)).toBe(gabarit);
    expect(lnwGabaritVariante(gabarit, "autre")).toBe(gabarit);
    const fwd = lnwGabarit(LNW_FWD, { blaetter: [{ datum: null, zeilen: [] }] }).gabarit;
    expect(lnwGabaritVariante(fwd, LNW_VARIANTE_INFRAGO_BUERO)).toBe(fwd);
    expect(istInfragoBueroGabarit(fwd)).toBe(false);
    expect(istInfragoBueroGabarit({ ...fwd, variante: LNW_VARIANTE_INFRAGO_BUERO })).toBe(false);
    expect(istInfragoBueroGabarit(gabarit)).toBe(false);
    expect(lnwGabarit(LNW_INFRAGO, { blaetter: [{ datum: null, zeilen: [] }] }).gabarit.variante).toBeUndefined();
  });

  it("une variante sans un gabarit Infrago n'imprime rien de la variante (FWD : variante ignorée)", () => {
    expect(lnwVarianteFuer(null, { an: true })).toBeNull();
    expect(lnwVarianteFuer({ ...P_BUERO, archiviert: true }, { an: true })).toBeNull();
    expect(LNW_VARIANTE_INFRAGO_BUERO).toBe(LN_MODUS_INFRAGO_BUERO);
  });
});

describe("OF-1 PDF · ② la variante Büro (AN + projet ciblé)", () => {
  const STRICH_BUERO = sig(BUERO_ZONE_ID, "P-Buero Muster");

  it("le gabarit choisi porte la variante et les zones bureau, sans `auftraggeber` ni `sakra`", () => {
    lnProjektBueroSetzen(true);
    const { dok } = lnw();
    const G = gabaritFuerDokument(dok, { variante: lnwVarianteFuer(P_BUERO) });
    expect(G.id).toBe("LNW-INFRAGO");
    expect(G.variante).toBe(LNW_VARIANTE_INFRAGO_BUERO);
    expect(istInfragoBueroGabarit(G)).toBe(true);
    expect(G.unterschriften).toBe(INFRAGO_BUERO_UNTERSCHRIFTEN);
    const zonen = G.unterschriften.filter((u) => u.art === "zone").map((u) => u.id);
    expect(zonen).toEqual([BUERO_ZONE_ID]);
    expect(bueroBlockschrift(G)).toEqual({ firma: expect.any(String), funktion: BUERO_FUNKTION });
    expect(infragoBueroFeld(BUERO_ZONE_ID)).toEqual({ x: 546, y: 479, w: 126, h: 23 });
  });

  it("ln_management apposée à 546/479 (126×23), Blockschrift = fonction + nom du signataire, aucune trace du Bauüberwacher ni de la Sakra", async () => {
    lnProjektBueroSetzen(true);
    const { dok } = lnw([STRICH_BUERO, ...SIGNIERT]);
    const G = gabaritFuerDokument(dok, { variante: lnwVarianteFuer(P_BUERO) });
    const a = await ausgabe(G, dok);
    const o = orte(a);
    expect(o[`unterschrift.${BUERO_ZONE_ID}.bild`]).toBe("(Unterschrift)");
    expect(o[`unterschrift.${BUERO_ZONE_ID}.name`]).toBe(`${BUERO_FUNKTION} · P-Buero Muster`);
    expect(o[`unterschrift.${BUERO_ZONE_ID}.datum`]).toBeTruthy();
    expect(Object.keys(o).filter((k) => k.startsWith("unterschrift.auftraggeber"))).toEqual([]);
    expect(Object.keys(o).filter((k) => k.startsWith("unterschrift.sakra"))).toEqual([]);
    // Le vierge porte déjà ses images (l'en-tête) : on compte ce qui S'AJOUTE à la feuille non signée.
    const basis = await bilderMitOrt((await ausgabe(G, lnw([]).dok)).bytes);
    const bilder = (await bilderMitOrt(a.bytes)).slice(basis.length);
    expect(bilder).toHaveLength(1);
    // Le trait d'un pixel, calé en bas à gauche de la case, à la hauteur de la case (23 pt).
    const F = infragoBueroFeld(BUERO_ZONE_ID);
    const [sx, , , sy, x, y] = bilder[0];
    expect([x, y]).toEqual([F.x, F.y]);
    expect(sx).toBeLessThanOrEqual(F.w);
    expect(sy).toBe(F.h);
    // La pièce standard signée, elle, porte DEUX traits (Sakra + Bauüberwacher).
    expect(await bilderMitOrt((await ausgabe(lnw(SIGNIERT).gabarit, lnw(SIGNIERT).dok)).bytes)).toHaveLength(basis.length + 2);
  }, 90000);

  it("Büro sans signature bureau : rien d'apposé (une signature `auftraggeber` égarée non plus) ; non signée = la feuille d'aujourd'hui", async () => {
    lnProjektBueroSetzen(true);
    const { dok } = lnw([sig("auftraggeber", "P-Bauer Max")]);
    const G = gabaritFuerDokument(dok, { variante: lnwVarianteFuer(P_BUERO) });
    const a = await ausgabe(G, dok);
    const basis = await bilderMitOrt((await ausgabe(G, lnw([]).dok)).bytes);
    expect(await bilderMitOrt(a.bytes)).toEqual(basis);
    expect(Object.keys(orte(a)).filter((k) => k.startsWith("unterschrift."))).toEqual([]);
    const leer = lnw([]).dok;
    expect(md5((await ausgabe(gabaritFuerDokument(leer, { variante: LNW_VARIANTE_INFRAGO_BUERO }), leer)).bytes)).toBe(MD5_INFRAGO_LEER);
  }, 90000);

  it("la porte du pad : `auftraggeber` et `sakra` sont des zones inconnues de la variante", () => {
    const { dok } = lnw();
    const G = gabaritFuerDokument(dok, { variante: LNW_VARIANTE_INFRAGO_BUERO });
    const zonen = G.unterschriften.filter((u) => u.art === "zone");
    for (const zone of ["auftraggeber", "sakra"]) {
      const r = unterschreiben(dok, zonen, { zone, person: { name: "P-X", drole: "chefin" }, bild: STRICH, zeit: "2026-06-18T05:10:00.000Z" });
      expect(r.refus && r.refus.code, zone).toBe("zone_unbekannt");
    }
  });
});
