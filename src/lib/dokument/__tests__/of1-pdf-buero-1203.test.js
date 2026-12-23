// ============================================================
//  OF-1 · Offenbach (M9, 03.12) — LE MOTEUR PDF DE LA VARIANTE « INFRAGO BÜRO ».
//  Spec : bus travail/M3/OFFENBACH-LN-MAIL-1203.md, lot OF-1. Clé ln:projekt_buero_1203.
//
//  ① AUS (et un Infrago standard même sous AN) = la pièce d'aujourd'hui, À L'OCTET : md5 épinglé,
//    calculé sur le code AVANT ce lot (ec1f3b4648), horloge figée (CreationDate/ModDate de pdf-lib).
//  ② La variante Büro : la zone `ln_management` est apposée dans le rectangle d'infragoBueroFeld()
//    (la case Sakra : 546/479/126/23), la Blockschrift porte la fonction (+ le nom que la signature
//    porte déjà) ; 03.12 (correction propriétaire) : la case du Bauüberwacher (`auftraggeber`) reste celle
//    d'Infrago, À L'IDENTIQUE (vide tant qu'il n'a pas signé ; sa signature s'appose comme aujourd'hui).
//  Fixtures inventées (préfixe P-), aucune donnée réelle.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { PAUSE_DEF, setPausenregel } from "../../lohn.js";
import { LNW_INFRAGO, AUSFALL_NACH_STATUS, normKunde } from "../../kunden.js";
import { lnwVorbereiten } from "../../lnw.js";
import { neuesDokument, normDokument, entscheidungEintrag, D_FREIGABE } from "../objekt.js";
import { dokumentPdfAusgabe } from "../pdf.js";
import { gabaritFuerDokument } from "../gabarite.js";
import { unterschreiben } from "../unterschrift.js";
import { lnwGabarit, INFRAGO_UNTERSCHRIFTEN } from "../../lnwVordruck.js";
import {
  INFRAGO_BUERO_UNTERSCHRIFTEN, infragoBueroFeld, BUERO_ZONE_ID, BUERO_FUNKTION,
  LNW_VARIANTE_INFRAGO_BUERO, lnwGabaritVariante, istInfragoBueroGabarit, bueroBlockschrift,
} from "../../lnwInfragoBuero.js";
import { LNW_FWD } from "../../kunden.js";
import { BUERO_VORDRUCK } from "../original/lnw.js";
import { vollstaendigkeit, postfachLesen } from "../../../modules/ln/postfach.js";
import {
  lnProjektBueroSetzen, lnwVarianteFuer, LN_MODUS_INFRAGO_BUERO, bueroFreigabeRefus,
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

  it("le gabarit choisi porte la variante : ln_management à la place de la Sakra, auftraggeber gardé", () => {
    lnProjektBueroSetzen(true);
    const { dok } = lnw();
    const G = gabaritFuerDokument(dok, { variante: lnwVarianteFuer(P_BUERO) });
    expect(G.id).toBe("LNW-INFRAGO");
    expect(G.variante).toBe(LNW_VARIANTE_INFRAGO_BUERO);
    expect(istInfragoBueroGabarit(G)).toBe(true);
    expect(G.unterschriften).toBe(INFRAGO_BUERO_UNTERSCHRIFTEN);
    const zonen = G.unterschriften.filter((u) => u.art === "zone").map((u) => u.id);
    expect(zonen).toEqual([BUERO_ZONE_ID, "auftraggeber"]);
    expect(bueroBlockschrift(G)).toEqual({ firma: expect.any(String), funktion: BUERO_FUNKTION });
    expect(infragoBueroFeld(BUERO_ZONE_ID)).toEqual({ x: 546, y: 479, w: 126, h: 23 });
  });

  it("ln_management apposée à 546/479 (126×23), Blockschrift = fonction + nom du signataire ; la case du Bauüberwacher reste VIDE ; une Sakra égarée n'est pas apposée", async () => {
    lnProjektBueroSetzen(true);
    const { dok } = lnw([STRICH_BUERO, sig("sakra", "P-Sakra Muster")]);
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

  it("le Bauüberwacher signé plus tard : sa signature s'appose EXACTEMENT comme sur l'Infrago standard (683/479, date, Blockschrift)", async () => {
    lnProjektBueroSetzen(true);
    const { dok } = lnw([STRICH_BUERO, sig("auftraggeber", "P-Bauer Max")]);
    const G = gabaritFuerDokument(dok, { variante: lnwVarianteFuer(P_BUERO) });
    const a = await ausgabe(G, dok);
    const std = await ausgabe(lnw().gabarit, lnw([sig("auftraggeber", "P-Bauer Max")]).dok);
    const ag = (x) => Object.fromEntries(Object.entries(orte(x)).filter(([k]) => k.startsWith("unterschrift.auftraggeber")));
    expect(Object.keys(ag(a)).length).toBe(3);
    expect(ag(a)).toEqual(ag(std));
    const basis = await bilderMitOrt((await ausgabe(G, lnw([]).dok)).bytes);
    const bilder = (await bilderMitOrt(a.bytes)).slice(basis.length);
    expect(bilder).toHaveLength(2);
    expect(bilder[1].slice(4)).toEqual([683, 479]);
    const leer = lnw([]).dok;
    const b = await ausgabe(gabaritFuerDokument(leer, { variante: LNW_VARIANTE_INFRAGO_BUERO }), leer);
    expect(md5(b.bytes)).not.toBe(MD5_INFRAGO_LEER);
    expect(orte(b)["buero.vordruck.kopf"]).toBe("Für die Richtigkeit: LN-Management");
  }, 90000);

  it("la porte du pad : `sakra` est inconnue de la variante ; `auftraggeber` garde son mécanisme (le client, jamais un profil de la maison)", () => {
    const { dok } = lnw();
    const G = gabaritFuerDokument(dok, { variante: LNW_VARIANTE_INFRAGO_BUERO });
    const zonen = G.unterschriften.filter((u) => u.art === "zone");
    const r = unterschreiben(dok, zonen, { zone: "sakra", person: { name: "P-X", drole: "chefin" }, bild: STRICH, zeit: "2026-06-18T05:10:00.000Z" });
    expect(r.refus && r.refus.code).toBe("zone_unbekannt");
    const agZone = zonen.find((z) => z.id === "auftraggeber");
    const stdZone = lnw().gabarit.unterschriften.find((z) => z.id === "auftraggeber");
    expect(agZone).toBe(stdZone);
  });
});

describe("OF-1 PDF · ③ le vierge de la variante (clé AN, variante Büro seulement)", () => {
  it("les libellés SAKRA recouverts et réécrits ; la case du Bauüberwacher INTACTE (aucun « entfällt ») ; relu par pdf.js", async () => {
    const { dok } = lnw([sig(BUERO_ZONE_ID, "P-Buero Muster")]);
    const a = await ausgabe(gabaritFuerDokument(dok, { variante: LNW_VARIANTE_INFRAGO_BUERO }), dok);
    const o = orte(a);
    expect(o["buero.vordruck.kopf"]).toBe("Für die Richtigkeit: LN-Management");
    expect(o["buero.vordruck.block"]).toBe("Firma und Funktion in Blockschrift:");
    expect(Object.keys(o).filter((k) => k.startsWith("buero.vordruck."))).toEqual(["buero.vordruck.kopf", "buero.vordruck.block"]);
    const doc = await pdfjs.getDocument({ data: new Uint8Array(a.bytes), useWorkerFetch: false, isEvalSupported: false, disableFontFace: true }).promise;
    const text = (await (await doc.getPage(1)).getTextContent()).items.map((x) => x.str).join(" ");
    for (const t of ["Für die Richtigkeit: LN-Management", "Firma und Funktion in Blockschrift:", "LN-Management · P-Buero Muster",
      "Sachlich richtig durch Auftraggeber:", "Firma und Name des Auftraggebers in Blockschrift:"]) expect(text).toContain(t);
    expect(text).not.toContain("entfällt");
    // (« Sachlich richtig durch SAKRA » reste dans le flux du vierge, RECOUVERT de blanc : la capture le montre)
    // Les couvertures restent DANS le cadre (546/479 et les traits du vierge ne sont pas touchés : 513,2 / 470 / 441,7).
    expect(Object.keys(BUERO_VORDRUCK)).toEqual(["kopf", "block"]);
    for (const k of ["kopf", "block"]) {
      const d = BUERO_VORDRUCK[k].decke;
      expect(d.y, k).toBeGreaterThan(442.5);
      expect(d.y + d.h, k).toBeLessThan(512.8);
      expect(d.y > 470.6 || d.y + d.h < 469.6, k).toBe(true);
    }
  }, 90000);

  it("hors variante (AUS, ou Infrago standard sous AN) : aucun libellé du vierge n'est touché", async () => {
    lnProjektBueroSetzen(true);
    const { gabarit, dok } = lnw(SIGNIERT);
    const o = orte(await ausgabe(gabarit, dok));
    expect(Object.keys(o).filter((k) => k.startsWith("buero."))).toEqual([]);
  }, 90000);
});

describe("OF-1 · ④ la variante FIGÉE à la signature bureau (normDokument, unterschreiben, gabaritFuerDokument)", () => {
  // md5 du JSON de normDokument épinglé sur ec1f3b4648 (AVANT `variante`), même fixture.
  const FIX = { id: "dok-1", vorlage: "LNW-INFRAGO", vorlageVersion: "x", anr: "A-1", baustelle: "B", zeitraum: { von: "2026-06-15", bis: "2026-06-17" },
    felder: { b1_monat: { wert: "06" } }, tabellen: { blatt1: [] }, zustand: "entwurf", erstelltAm: "2026-06-18T06:00:00.000Z",
    unterschriften: [{ zone: "sakra", name: "P-S", zeit: "2026-06-18T05:10:00.000Z", bild: "data:image/png;base64,AA" }], verlauf: [] };
  const MD5_NORM_ALT = "358019c9c7a50686bf0fbdf677278a7c";

  it("sans variante : normDokument rend l'objet d'avant, au JSON près ; posée, elle est gardée", () => {
    for (const d of [FIX, { ...FIX, variante: "" }, { ...FIX, variante: null }, { ...FIX, variante: "  " }]) {
      const n = normDokument(d);
      expect(md5(JSON.stringify(n))).toBe(MD5_NORM_ALT);
      expect(Object.prototype.hasOwnProperty.call(n, "variante")).toBe(false);
    }
    const n = normDokument({ ...FIX, variante: LNW_VARIANTE_INFRAGO_BUERO });
    expect(n.variante).toBe(LNW_VARIANTE_INFRAGO_BUERO);
    expect(normDokument(n).variante).toBe(LNW_VARIANTE_INFRAGO_BUERO);
    const { variante, ...rest } = n;
    expect(variante).toBeTruthy();
    expect(md5(JSON.stringify(rest))).toBe(MD5_NORM_ALT);
  });

  const freigegeben = (dok) => ({ ...dok, entscheidungen: [...(dok.entscheidungen || []),
    entscheidungEintrag({ art: D_FREIGABE, am: "2026-06-18T06:30:00.000Z", von: "P-Manager", version: dok.version, grund: "" })] });

  it("la signature `ln_management` fige `variante` ; une autre zone ne pose rien", () => {
    const { dok } = lnw();
    const d0 = freigegeben(dok);
    const G = gabaritFuerDokument(d0, { variante: LNW_VARIANTE_INFRAGO_BUERO });
    const r = unterschreiben(d0, G.unterschriften.filter((u) => u.art === "zone"),
      { zone: BUERO_ZONE_ID, person: { name: "P-Buero Muster", drole: "chefin" }, bild: STRICH, zeit: "2026-06-18T07:00:00.000Z" });
    expect(r.refus).toBeUndefined();
    expect(r.dokument.variante).toBe(LNW_VARIANTE_INFRAGO_BUERO);
    // Figée : le recalcul (projet repassé en standard → variante null) ne la change plus.
    const G2 = gabaritFuerDokument(r.dokument, { variante: null });
    expect(G2.variante).toBe(LNW_VARIANTE_INFRAGO_BUERO);
    expect(G2.unterschriften).toBe(INFRAGO_BUERO_UNTERSCHRIFTEN);
    // Standard : la Sakra signe, aucune variante n'apparaît.
    const Gs = gabaritFuerDokument(d0);
    const rs = unterschreiben(d0, Gs.unterschriften.filter((u) => u.art === "zone"),
      { zone: "sakra", person: { name: "P-Sakra Muster" }, bild: STRICH, zeit: "2026-06-18T07:00:00.000Z",
        einsaetze: dreiTage() });
    expect(rs.refus).toBeUndefined();
    expect(Object.prototype.hasOwnProperty.call(rs.dokument, "variante")).toBe(false);
  });

  it("non signé : la variante se recalcule (entrée), rien n'est figé", () => {
    const { dok } = lnw();
    expect(gabaritFuerDokument(dok, { variante: lnwVarianteFuer(P_BUERO, { an: true }) }).variante).toBe(LNW_VARIANTE_INFRAGO_BUERO);
    expect(gabaritFuerDokument(dok, { variante: lnwVarianteFuer(P_BUERO, { an: false }) }).variante).toBeUndefined();
  });
});

describe("OF-1 · ⑤ le Postfach : complétude finale = ln_management + auftraggeber ; deux états", () => {
  it("vollstaendigkeit : figée sur le document ou passée par l'appelant ; standard inchangé", () => {
    const offen = lnw().dok;
    const signiert = { ...lnw([sig(BUERO_ZONE_ID, "P-Buero Muster")]).dok, variante: LNW_VARIANTE_INFRAGO_BUERO };
    const v0 = vollstaendigkeit(offen, LNW_INFRAGO, { variante: LNW_VARIANTE_INFRAGO_BUERO });
    expect(v0.gemessen).toBe(true);
    expect(v0.offenImApp).toEqual([BUERO_ZONE_ID, "auftraggeber"]);
    expect(v0.vollstaendigImApp).toBe(false);
    const v1 = vollstaendigkeit(signiert, LNW_INFRAGO);
    expect(v1.offenImApp).toEqual(["auftraggeber"]);
    expect(v1.vollstaendigImApp).toBe(false);
    expect(v1.imApp).toBe(2);
    const beide = { ...signiert, unterschriften: [...signiert.unterschriften, sig("auftraggeber", "P-Bauer Max")] };
    expect(vollstaendigkeit(beide, LNW_INFRAGO).vollstaendigImApp).toBe(true);
    // Standard : sakra + auftraggeber, comme aujourd'hui ; une signature `ln_management` n'y compte pas.
    const vs = vollstaendigkeit({ ...signiert, variante: undefined }, LNW_INFRAGO);
    expect(vs.offenImApp).toEqual(["sakra", "auftraggeber"]);
    expect(vs.vollstaendigImApp).toBe(false);
    expect(vollstaendigkeit(normDokument(lnw(SIGNIERT).dok), LNW_INFRAGO).vollstaendigImApp).toBe(true);
    // Un FWD ne prend jamais la variante.
    expect(vollstaendigkeit(offen, LNW_FWD, { variante: LNW_VARIANTE_INFRAGO_BUERO }).offenImApp).not.toContain(BUERO_ZONE_ID);
  });

  it("postfachLesen : la variante figée, ou `varianteFuer` (recalcul) ; sans rien, le dossier d'aujourd'hui", () => {
    const signiert = { ...lnw([sig(BUERO_ZONE_ID, "P-Buero Muster")]).dok, variante: LNW_VARIANTE_INFRAGO_BUERO };
    const offen = { ...lnw().dok, id: "dok-of1-offen", wurzel: "dok-of1-offen" };
    const voll = (r, id) => r.dossiers.find((d) => d.dokumentId === id || d.id === id || (d.nachweise && d.wurzel === id)) || r.dossiers.find((d) => JSON.stringify(d).includes(id));
    const r1 = postfachLesen({ dokumente: [signiert] });
    expect(r1.dossiers[0].nachweise.vollstaendigkeit.offenImApp).toEqual(["auftraggeber"]);
    const r2 = postfachLesen({ dokumente: [offen], varianteFuer: () => LNW_VARIANTE_INFRAGO_BUERO });
    expect(voll(r2, "dok-of1-offen").nachweise.vollstaendigkeit.offenImApp).toEqual([BUERO_ZONE_ID, "auftraggeber"]);
    expect(voll(r2, "dok-of1-offen").bueroStand).toBeNull();
    const r3 = postfachLesen({ dokumente: [offen] });
    expect(voll(r3, "dok-of1-offen").nachweise.vollstaendigkeit.offenImApp).toEqual(["sakra", "auftraggeber"]);
    expect("bueroStand" in voll(r3, "dok-of1-offen")).toBe(false);
  });

  it("les deux états : « versendet · wartet auf Unterschrift Bauüberwacher » puis « vollständig » (signature dans l'app, ou retour confirmé)", () => {
    const signiert = { ...lnw([sig(BUERO_ZONE_ID, "P-Buero Muster")]).dok, variante: LNW_VARIANTE_INFRAGO_BUERO };
    // P4-LN-AUTO (23.12.2026) : signé par le bureau n'est pas « versendet » ; le mot attend l'envoi réel (détail : ln-buero-postfach-stand-1223).
    const d1 = postfachLesen({ dokumente: [{ ...signiert, zustand: "gesendet" }] }).dossiers[0];
    expect(d1.bueroStand).toEqual({ code: "buero_wartet_bauueberwacher", text: "versendet · wartet auf Unterschrift Bauüberwacher" });
    expect(d1.lageTeile.map((t) => t.text)).toContain("versendet · wartet auf Unterschrift Bauüberwacher");
    const beide = { ...signiert, unterschriften: [...signiert.unterschriften, sig("auftraggeber", "P-Bauer Max")] };
    const d2 = postfachLesen({ dokumente: [beide] }).dossiers[0];
    expect(d2.bueroStand).toEqual({ code: "buero_vollstaendig", text: "vollständig" });
    expect(d2.lageTeile.map((t) => t.text)).toContain("vollständig");
    // le retour papier existant (rueckgabe), reconnu par le LN-Manager (« Als unterschrieben anerkennen » → unterschrieben)
    const papier = { ...signiert, zustand: "unterschrieben", rueckgabe: { dateiId: "dokr-1", name: "ln.pdf", version: 1 } };
    expect(postfachLesen({ dokumente: [papier] }).dossiers[0].bueroStand.code).toBe("buero_vollstaendig");
    // déposé (« zurück erhalten ») mais pas reconnu : on attend toujours
    const nurPapier = { ...signiert, zustand: "zurück erhalten", rueckgabe: { dateiId: "dokr-1", name: "ln.pdf", version: 1 } };
    expect(postfachLesen({ dokumente: [nurPapier] }).dossiers[0].bueroStand.code).toBe("buero_wartet_bauueberwacher");
  });

  it("la Freigabe ne demande QUE ln_management (jamais le Bauüberwacher), même « Unterschrift vor Freigabe » = ja", () => {
    const G = { id: "LNW-INFRAGO", variante: LNW_VARIANTE_INFRAGO_BUERO };
    const nurBuero = { unterschriften: [{ zone: BUERO_ZONE_ID }] };
    expect(bueroFreigabeRefus({ dokument: nurBuero, gabarit: G, projekt: { ...P_BUERO, unterschrift_vor_freigabe: true } }, { an: true })).toBeNull();
    expect(bueroFreigabeRefus({ dokument: { unterschriften: [{ zone: "auftraggeber" }] }, gabarit: G }, { an: true }).code).toBe("unterschrift_vor_freigabe");
  });
});
