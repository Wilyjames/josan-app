// ============================================================
//  26.10.2026 · W2 P02/P13 — LE CENTRE NE LIT QUE CE DONT IL A BESOIN.
//
//  Constat de l'audit : la Nachführung Kraftstoff lisait les seize sources
//  (dont `state:dokumente`) pour garder les pièces `tb`/`anf` ; le centre
//  ouvert relisait les seize pour UNE clé écrite. Ce banc tient :
//   ① `quellen({ nur })` ne touche QUE les sources demandées, et nomme les
//     autres « non lues » — ni vides, ni illisibles ;
//   ② une source demandée qui tombe reste nommée dans `fehlendeQuellen` ;
//   ③ le semis d'un domaine (`quellen: d.lesen`) rend EXACTEMENT le même
//     compte que le semis complet, en une lecture de source au lieu de seize ;
//   ④ `quellenVereinen` reporte une relecture partielle sans rien confondre ;
//   ⑤ la vue d'UNE catégorie lit ses sources — reclassements compris — et
//     rend les mêmes lignes que la lecture complète ;
//   ⑥ deux lectures simultanées de la même source n'en font qu'une.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { datencenterRepository } from "../repository.js";
import { registerSaen } from "../registerSaat.js";
import { K2_DOMAENEN } from "../domaenen.js";
import { quellenVereinen, quellenFuerKategorie, ALLE_QUELLEN, QUELLE_FELDER } from "../quellenTeil.js";
import { sammleDokumente, wendeOverlayAn, KATEGORIEN } from "../logic.js";
import { kraftstoffRepository } from "../../kraftstoff/repository.js";

/** Compte les lectures d'une clé du magasin de démonstration. */
function zaehleLesungen(key) {
  let wert = MEM[key];
  const z = { n: 0 };
  Object.defineProperty(MEM, key, { configurable: true, enumerable: true,
    get() { z.n += 1; return wert; }, set(v) { wert = v; } });
  return z;
}

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  setVerlaufAkteur(null);
});
afterEach(() => { Object.keys(MEM).forEach((k) => delete MEM[k]); });

describe("① ② quellen({ nur }) — lu, non lu, illisible : trois états", () => {
  it("seule la source demandée part ; les quinze autres sont NON LUES", async () => {
    await sSet("state:fuelreq", { belege: [{ id: "b1", dateiId: "f1", createdAt: "2026-10-01T08:00:00Z" }] });
    await sSet("state:dokumente", [{ id: "d1" }]);
    const dok = zaehleLesungen("state:dokumente");
    const q = await datencenterRepository.quellen({ nur: ["state:fuelreq"] });
    expect(dok.n, "state:dokumente a été lu").toBe(0);
    expect(q.fuelreq.belege.length).toBe(1);
    expect(q.ausgangsdokumente).toEqual([]);
    expect(q._stand.gelesen).toEqual(["state:fuelreq"]);
    expect(q._stand.nichtGelesen.length).toBe(15);
    expect(q._stand.nichtGelesen).toContain("state:dokumente");
    expect(q._stand.fehlendeQuellen, "non lu n'est pas illisible").toEqual([]);
  });

  it("sans `nur`, les seize sources sont lues, comme avant", async () => {
    const q = await datencenterRepository.quellen();
    expect(q._stand.nur).toBe(null);
    expect(q._stand.gelesen).toEqual([...ALLE_QUELLEN].sort());
    expect(q._stand.nichtGelesen).toEqual([]);
  });

  it("une source demandée qui tombe reste nommée — et seulement elle", async () => {
    Object.defineProperty(MEM, "state:fuelreq", { configurable: true, enumerable: true,
      get() { throw new Error("réseau"); }, set() {} });
    const q = await datencenterRepository.quellen({ nur: ["state:fuelreq", "state:ln"] });
    expect(q._stand.fehlendeQuellen).toEqual(["state:fuelreq"]);
    expect(q.fuelreq).toBe(null);
    expect(q._stand.nichtGelesen).not.toContain("state:fuelreq");
  });
});

describe("③ le semis Kraftstoff lit `state:fuelreq`, et compte la même chose", () => {
  it("le domaine allumé déclare ce qu'il lit", () => {
    const tb = K2_DOMAENEN.find((d) => d.id === "tankbelege");
    expect([...tb.lesen]).toEqual(["state:fuelreq"]);
  });

  it("même rapport que le semis complet, sans lire state:dokumente", async () => {
    await kraftstoffRepository.tankbelegDirektAnlegen({ dateiId: "f-tb-1", belegBetrag: 61.2, note: "Tankstelle Muster",
      akteur: "Verwaltung Muster", von: "2026-10-01", bis: "2026-10-01", tankstelle: "Tankstelle Muster" });
    await sSet("state:ln", { "x|0|1": { fileId: "f-ln", fname: "LN" } });
    await sSet("state:dokumente", []);
    const voll = await registerSaen({ dry: true, module: ["tb", "anf"], jetzt: "2026-10-26T10:00:00Z" });
    const dok = zaehleLesungen("state:dokumente");
    const teil = await registerSaen({ dry: true, module: ["tb", "anf"], quellen: ["state:fuelreq"], jetzt: "2026-10-26T10:00:00Z" });
    expect(dok.n).toBe(0);
    expect(teil.dokumente).toEqual(voll.dokumente);
    expect(teil.zeiger).toEqual(voll.zeiger);
    expect(teil.zuPruefen).toEqual(voll.zuPruefen);
    expect(teil.vollstaendig).toBe(voll.vollstaendig);
    expect(teil.quellen.fehlende).toEqual([]);
    expect(teil.quellen.nichtGelesen).toContain("state:dokumente");
  });

  it("sans `module`, `quellen` n'est pas écouté : le semis complet ne se restreint pas en silence", async () => {
    const dok = zaehleLesungen("state:dokumente");
    await registerSaen({ dry: true, quellen: ["state:fuelreq"] });
    expect(dok.n).toBe(1);
  });
});

describe("④ quellenVereinen", () => {
  it("la source relue remplace l'ancienne ; les autres gardent valeur ET état", () => {
    const alt = { fuelreq: { belege: [] }, lnState: { a: 1 }, qualis: [],
      _stand: { gelesenAm: "t0", nur: null, fehlendeQuellen: ["state:qualis", "state:fuelreq"], gelesen: [...ALLE_QUELLEN], nichtGelesen: [] } };
    const teil = { fuelreq: { belege: [{ id: "neu" }] }, lnState: {},
      _stand: { gelesenAm: "t1", nur: ["state:fuelreq"], fehlendeQuellen: [], gelesen: ["state:fuelreq"], nichtGelesen: ["state:ln"] } };
    const neu = quellenVereinen(alt, teil);
    expect(neu.fuelreq.belege[0].id).toBe("neu");
    expect(neu.lnState, "une source NON relue n'est pas vidée").toEqual({ a: 1 });
    expect(neu._stand.fehlendeQuellen, "relue avec succès : plus illisible ; l'autre le reste").toEqual(["state:qualis"]);
    expect(neu._stand.nur).toBe(null);
    expect(neu._stand.gelesenAm).toBe("t1");
  });
  it("chaque source a ses champs", () => {
    expect(Object.keys(QUELLE_FELDER).length).toBe(16);
  });
});

describe("⑤ une vue d'UNE catégorie lit ses sources, et rend les mêmes lignes", () => {
  const VOLL = {
    lnState: { "t|0|1": { fileId: "f-ln", fname: "LN 1" } },
    fuelreq: { belege: [{ id: "b1", dateiId: "f-tb" }], anfragen: [{ id: "a1", dateiId: "f-anf" }] },
    fuhrpark: { fahrzeuge: [{ id: "fz1", kennzeichen: "DO-X 1" }], dokumente: [{ id: "d1", fahrzeugId: "fz1", dateiId: "f-fz" }],
      protokolle: [{ id: "p1", dateiId: "f-pr", maName: "M" }] },
    verwaltung: { maDokumente: [{ id: "md1", mitarbeiterId: "m1", dateiId: "f-md" }] },
    antraege: [{ id: "au1", fileId: "f-au", art: "Krank" }], qualis: [{ id: "q1", fileId: "f-q", maId: "m1", name: "Schein" }],
    lohn: [{ id: "l1", fileId: "f-l", monat: "2026-09" }], fotos: { "t|0": [{ id: "fo1", fileId: "f-fo" }] },
    rechnungZuordnung: { "t|0": { nr: "R-1", dateiId: "f-re" } }, mitarbeiter: [{ id: "m1", name: "Muster" }],
    anschlaege: [{ id: "an1", dateiId: "f-an", titel: "Aushang" }],
    berichte: [{ id: "be1", titel: "B", anlagen: [{ id: "x", dateiId: "f-be" }] }],
    lohnExporte: [{ id: "le1", dateiId: "f-le", monat: "2026-09" }],
    archivierte: [{ id: "ar1", dokId: "entfallen:ar1", dateiId: "f-ar", kategorie: "ln", name: "LN alt" }],
    dokumentationen: [{ id: "do1", dateiId: "f-do", nummer: "1", version: 1 }],
    ausgangsdokumente: [],
  };
  const nurFelder = (quellen) => {
    const aus = {};
    for (const q of quellen) for (const f of QUELLE_FELDER[q]) aus[f] = VOLL[f];
    return aus;
  };
  const zeilen = (q, overlay, kat) => wendeOverlayAn(sammleDokumente({ weeks: [], ...q }), overlay, { papierkorb: false })
    .filter((d) => d.kategorie === kat).map((d) => d.id).sort();

  for (const k of KATEGORIEN) {
    it(`catégorie « ${k.id} »`, () => {
      const nur = quellenFuerKategorie(k.id, {});
      expect(nur, "une catégorie connue a ses sources").not.toBe(null);
      expect(zeilen(nurFelder(nur), {}, k.id)).toEqual(zeilen(VOLL, {}, k.id));
    });
  }

  it("le banc n'est pas vide : la plupart des catégories portent une ligne", () => {
    const voll = KATEGORIEN.filter((k) => zeilen(VOLL, {}, k.id).length > 0).map((k) => k.id);
    expect(voll.length).toBeGreaterThanOrEqual(13);
  });

  it("une pièce RECLASSÉE dans la catégorie fait lire sa source d'origine", () => {
    const overlay = { "tb:b1": { kategorie: "ln" } };
    const nur = quellenFuerKategorie("ln", overlay);
    expect(nur).toContain("state:fuelreq");
    expect(zeilen(nurFelder(nur), overlay, "ln")).toEqual(zeilen(VOLL, overlay, "ln"));
    expect(zeilen(VOLL, overlay, "ln")).toContain("tb:b1");
  });

  it("une origine inconnue rend `null` : on lit tout", () => {
    expect(quellenFuerKategorie("ln", { "inconnu:1": { kategorie: "ln" } })).toBe(null);
    expect(quellenFuerKategorie("pas-une-categorie", {})).toBe(null);
  });
});

describe("⑥ une lecture en vol par source", () => {
  it("deux passes simultanées lisent state:fuelreq une seule fois", async () => {
    await sSet("state:fuelreq", { belege: [] });
    const z = zaehleLesungen("state:fuelreq");
    await Promise.all([datencenterRepository.quellen({ nur: ["state:fuelreq"] }), datencenterRepository.quellen({ nur: ["state:fuelreq"] })]);
    expect(z.n).toBe(1);
  });
  it("une écriture locale fait oublier la lecture en vol", async () => {
    await sSet("state:fuelreq", { belege: [] });
    const z = zaehleLesungen("state:fuelreq");
    const a = datencenterRepository.quellen({ nur: ["state:fuelreq"] });
    await sSet("state:fuelreq", { belege: [{ id: "neu", dateiId: "f" }] });
    const b = await datencenterRepository.quellen({ nur: ["state:fuelreq"] });
    await a;
    expect(b.fuelreq.belege.map((x) => x.id)).toEqual(["neu"]);
    expect(z.n).toBeGreaterThanOrEqual(1);
    vi.restoreAllMocks();
  });
});
