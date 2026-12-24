// ============================================================
//  M3 (08.12.2026) HOTFIX — kraftstoff:beleg_zuschneiden_1208, côté Node (le navigateur : beleg-zuschnitt-1208-browser).
//   ① AUS (absente, "aus") : LeitstandBelege rendu à l'octet comme sans la clé, aucun ✂, aucune lecture de Zuschnitt ;
//      AN : le rendu AUS + les seuls groupes ✂ (retirés, il reste exactement AUS) ;
//   ② géométrie pure : poignées, déplacement, rotation (4 × 90° = identité), page ≤ A4, détection du ticket ;
//   ③ « déjà rogné ? » : métadonnées → en-tête → lecture ; une lecture tombée = MANQUANT (rien ne part sans preuve) ;
//   ④ le dépôt : id neuve `<id>-zuschnitt`, PDF, `quelle` = l'original ; l'original n'est ni lu ni réécrit ;
//   ⑤ le PDF : pdf-lib (déjà au paquet) écrit une page par image, au format du ticket ;
//   ⑥ edge (kern.js) : AUS → `laden` tel quel ; AN → la pièce rognée, sinon rien ne part (24.12) ; une erreur de lecture lève.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { PDFDocument } from "pdf-lib";

const karte = {};
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => karte[d] === "an" }));
vi.mock("../../../supabase.js", () => ({ supabase: { from: () => ({ select: () => ({ order: () => ({ limit: async () => ({ data: [], error: null }) }) }) }), rpc: vi.fn() } }));

const { default: LeitstandBelege } = await import("../components/LeitstandBelege.jsx");
const Z = await import("../belegZuschnitt.js");
const K = await import("../../../../supabase/functions/lexoffice-tankbeleg/kern.js");

const anfrage = (id, beleg) => ({ id: "an-" + id, maId: "ma-" + id, name: "Probe Fahrer " + id, status: beleg.status === "geprueft" ? "abgeschlossen" : "beleg_erhalten",
  createdAt: "2026-12-08T06:00:00Z", betragVorschlag: 80, betragFreigegeben: 80,
  transaktion: { id: "tx-" + id, anfrageId: "an-" + id, betrag: 80, gesendetAm: "2026-12-08T06:30:00Z" }, beleg: { transaktionId: "tx-" + id, ...beleg } });
const LT = { anfragen: [
  anfrage("a", { id: "bl-a", status: "eingereicht", betragGesendet: 80, belegBetrag: 74.12, dateien: ["d-1", "d-2"] }),
  anfrage("b", { id: "bl-b", status: "eingereicht", betragGesendet: 80, belegBetrag: 50, dateiId: "d-3" }),
  anfrage("c", { id: "bl-c", status: "eingereicht", betragGesendet: 80, belegBetrag: 50 }),
  anfrage("d", { id: "bl-d", status: "geprueft", betragGesendet: 80, belegBetrag: 71.2, geprueftAm: "2026-12-08T09:00:00Z", dateien: ["d-4"] }),
], bewegungen: [], konten: {}, chats: [], belegverluste: [], belegPruefen: () => {}, belegAblehnen: () => {}, pruefungWiederOeffnen: () => {} };
const html = () => renderToStaticMarkup(<LeitstandBelege lt={LT} drole="kraftstoff" wer="KM" toast={() => {}} />);
// un groupe ✂ rendu au serveur : <span class="no-print" data-anker="kraftstoff.zuschnitt" …>…</span> (sans span imbriqué fermant avant)
const GRUPPE = /<span class="no-print" data-anker="kraftstoff\.zuschnitt" data-wert="offen"[^>]*><button[^>]*data-anker="kraftstoff\.zuschnitt-oeffnen"[^>]*>[^<]*(<!-- -->[^<]*)*<\/button><span class="kf-chip orange" data-anker="kraftstoff\.zuschnitt-fehlt">[^<]*<\/span><\/span>/g;

beforeEach(() => { for (const k of Object.keys(karte)) delete karte[k]; Z.zuschnittVergessen(); });

describe("① AUS : l'écran d'hier ; AN : + les seuls groupes ✂", () => {
  it("AUS absente = \"aus\" ; aucun ✂ ; AN moins les groupes = AUS", () => {
    const aus = html();
    karte[Z.BELEG_ZUSCHNITT_SCHALTER] = "aus";
    expect(html()).toBe(aus);
    expect(aus).not.toMatch(/zuschnitt|Zuschneiden|zugeschnitten/i);
    karte[Z.BELEG_ZUSCHNITT_SCHALTER] = "an";
    const an = html();
    expect(an.match(GRUPPE)).toHaveLength(3);   // d-1, d-2, d-3 (Prüfung) ; le Beleg sans pièce : rien
    expect(an.replace(GRUPPE, "")).toBe(aus);
  });
  it("sans droit d'écrire « Kraftstoff » : la pièce dit « noch nicht zugeschnitten », sans bouton", () => {
    karte[Z.BELEG_ZUSCHNITT_SCHALTER] = "an";
    const h = renderToStaticMarkup(<LeitstandBelege lt={LT} drole="mitarbeiter" wer="X" toast={() => {}} />);
    expect(h).not.toMatch(/kraftstoff\.zuschnitt-oeffnen/);
  });
  it("belegZuschnittAn : seul « an » allume", () => {
    expect(Z.belegZuschnittAn()).toBe(false);
    karte[Z.BELEG_ZUSCHNITT_SCHALTER] = "true"; expect(Z.belegZuschnittAn()).toBe(false);
    karte[Z.BELEG_ZUSCHNITT_SCHALTER] = "an"; expect(Z.belegZuschnittAn()).toBe(true);
  });
});

describe("② géométrie", () => {
  it("poignées : le coin opposé reste, le cadre ne sort pas et garde son minimum", () => {
    const r = { x: 0.2, y: 0.2, w: 0.5, h: 0.5 };
    expect(Z.rahmenZiehen(r, "se", 0.1, 0.1)).toEqual({ x: 0.2, y: 0.2, w: 0.6, h: 0.6 });
    expect(Z.rahmenZiehen(r, "nw", -0.5, -0.5)).toEqual({ x: 0, y: 0, w: 0.7, h: 0.7 });
    expect(Z.rahmenZiehen(r, "ne", -0.9, 0)).toEqual({ x: 0.2, y: 0.2, w: Z.RAHMEN_MIN, h: 0.5 });
    expect(Z.rahmenZiehen(r, "mitte", 0.9, 0.9)).toEqual({ x: 0.5, y: 0.5, w: 0.5, h: 0.5 });
    expect(Z.rahmenNormal({ x: -1, y: 2, w: 3, h: 0 })).toEqual({ x: 0, y: 1 - Z.RAHMEN_MIN, w: 1, h: Z.RAHMEN_MIN });
  });
  it("rotation : le même morceau reste encadré ; quatre quarts de tour = identité", () => {
    const r = { x: 0.1, y: 0.2, w: 0.3, h: 0.4 };
    expect(Z.rahmenDrehen(r)).toEqual({ x: 0.4, y: 0.1, w: 0.4, h: 0.3 });
    expect(Z.rahmenDrehen(Z.rahmenDrehen(Z.rahmenDrehen(Z.rahmenDrehen(r))))).toEqual(r);
    expect([0, 90, 180, 270].map(Z.drehungWeiter)).toEqual([90, 180, 270, 0]);
  });
  it("pixels et page : entiers dans l'image ; page au format du ticket, jamais plus grande qu'A4", () => {
    expect(Z.pixelRahmen({ x: 0.25, y: 0.1, w: 0.5, h: 0.8 }, 1200, 1600)).toEqual({ x: 300, y: 160, w: 600, h: 1280 });
    expect(Z.seitenMass(600, 1200)).toEqual([288, 576]);   // 150 dpi
    const [w, h] = Z.seitenMass(3000, 9000);
    expect(w).toBeLessThanOrEqual(Z.A4_PT[0]); expect(h).toBeLessThanOrEqual(Z.A4_PT[1]); expect(h / w).toBeCloseTo(3, 1);
  });
  it("détection : un ticket clair sur fond sombre est encadré ; une image unie reste entière", () => {
    const B = 100, H = 160, g = new Uint8Array(B * H).fill(50);
    for (let y = 30; y < 130; y++) for (let x = 25; x < 75; x++) g[y * B + x] = 245;
    const r = Z.autoRahmen(g, B, H);
    expect(r.x).toBeGreaterThan(0.2); expect(r.x).toBeLessThan(0.25);
    expect(r.x + r.w).toBeGreaterThan(0.75); expect(r.x + r.w).toBeLessThan(0.8);
    expect(r.y).toBeGreaterThan(0.15); expect(r.y + r.h).toBeLessThan(0.85);
    expect(Z.autoRahmen(new Uint8Array(B * H).fill(200), B, H)).toEqual(Z.GANZ);
    expect(Z.autoRahmen(null, 0, 0)).toEqual(Z.GANZ);
  });
  it("noms et types", () => {
    expect(Z.zuschnittName("IMG_0042.HEIC")).toBe("IMG_0042-zugeschnitten.pdf");
    expect(Z.zuschnittName("")).toBe("Beleg-zugeschnitten.pdf");
    expect(Z.zuschnittId("d-1")).toBe("d-1-zuschnitt");
    expect(Z.ZUSCHNITT_SUFFIX).toBe(K.ZUSCHNITT_SUFFIX);   // client et edge : le même suffixe
    expect(Z.BELEG_ZUSCHNITT_SCHALTER).toBe(K.ZUSCHNITT_SCHALTER);
    expect(Z.istPdf({ type: "application/pdf" })).toBe(true);
    expect(Z.istPdf({ name: "a.PDF" })).toBe(true);
    expect(Z.istPdf({ type: "image/jpeg", data: "data:image/jpeg;base64,AA" })).toBe(false);
  });
});

describe("③ déjà rogné ?", () => {
  it("métadonnées d'abord, en une lecture ; puis l'en-tête ; puis la lecture entière", async () => {
    const meta = vi.fn(async () => ({ "file:d-1-zuschnitt": { name: "x.pdf" } }));
    const kopf = vi.fn(async (k) => (k === "file:d-2-zuschnitt" ? { da: true } : k === "file:d-3-zuschnitt" ? { da: false } : null));
    const lesen = vi.fn(async (id) => (id === "d-4-zuschnitt" ? { stand: "da", datei: { data: "data:application/pdf;base64,JVBERi0=" } } : { stand: "fehlt", datei: null }));
    const fehlt = await Z.zuschnittFehlend(["d-1", "d-2", "d-3", "d-4", "d-5", "d-1", "", null], { meta, kopf, lesen });
    expect(fehlt).toEqual(["d-3", "d-5"]);
    expect(meta).toHaveBeenCalledTimes(1);
    expect(lesen.mock.calls.map((c) => c[0])).toEqual(["d-4-zuschnitt", "d-5-zuschnitt"]);
    // retenu : plus aucune lecture pour d-1, d-2, d-4
    const meta2 = vi.fn(async () => null);
    expect(await Z.zuschnittFehlend(["d-1", "d-2", "d-4"], { meta: meta2, kopf, lesen })).toEqual([]);
    expect(meta2).not.toHaveBeenCalled();
  });
  it("une lecture tombée (réseau, refus) compte comme MANQUANT", async () => {
    const boom = async () => { throw new Error("netz"); };
    expect(await Z.zuschnittFehlend(["d-9"], { meta: boom, kopf: boom, lesen: boom })).toEqual(["d-9"]);
    expect(await Z.zuschnittFehlend(["d-9"], { meta: async () => null, kopf: async () => null, lesen: async () => ({ stand: "nicht_lesbar", datei: null }) })).toEqual(["d-9"]);
  });
  it("aucune pièce : rien à rogner", async () => {
    expect(await Z.zuschnittFehlend([])).toEqual([]);
    expect(await Z.zuschnittFehlend(undefined)).toEqual([]);
  });
});

describe("④ ⑤ le dépôt et le PDF", () => {
  // un JPEG 2 × 1 valide (blanc), écrit une fois par Chromium (canvas.toDataURL)
  const JPEG = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/4gHYSUNDX1BST0ZJTEUAAQEAAAHIAAAAAAQwAABtbnRyUkdCIFhZWiAH4AABAAEAAAAAAABhY3NwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAA9tYAAQAAAADTLQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlkZXNjAAAA8AAAACRyWFlaAAABFAAAABRnWFlaAAABKAAAABRiWFlaAAABPAAAABR3dHB0AAABUAAAABRyVFJDAAABZAAAAChnVFJDAAABZAAAAChiVFJDAAABZAAAAChjcHJ0AAABjAAAADxtbHVjAAAAAAAAAAEAAAAMZW5VUwAAAAgAAAAcAHMAUgBHAEJYWVogAAAAAAAAb6IAADj1AAADkFhZWiAAAAAAAABimQAAt4UAABjaWFlaIAAAAAAAACSgAAAPhAAAts9YWVogAAAAAAAA9tYAAQAAAADTLXBhcmEAAAAAAAQAAAACZmYAAPKnAAANWQAAE9AAAApbAAAAAAAAAABtbHVjAAAAAAAAAAEAAAAMZW5VUwAAACAAAAAcAEcAbwBvAGcAbABlACAASQBuAGMALgAgADIAMAAxADb/2wBDABALDA4MChAODQ4SERATGCgaGBYWGDEjJR0oOjM9PDkzODdASFxOQERXRTc4UG1RV19iZ2hnPk1xeXBkeFxlZ2P/2wBDARESEhgVGC8aGi9jQjhCY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2P/wAARCAABAAIDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAf/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFAEBAAAAAAAAAAAAAAAAAAAAAP/EABQRAQAAAAAAAAAAAAAAAAAAAAD/2gAMAwEAAhEDEQA/AKAAD//Z";
  it("pdfAusSeiten : une page par image, au format du ticket", async () => {
    const pdf = await Z.pdfAusSeiten([{ src: JPEG, breite: 600, hoehe: 1200 }, { src: JPEG, breite: 1200, hoehe: 600 }], await import("pdf-lib"));
    expect(pdf).toMatch(/^data:application\/pdf;base64,/);
    const doc = await PDFDocument.load(Buffer.from(pdf.split(",")[1], "base64"));
    expect(doc.getPageCount()).toBe(2);
    expect(doc.getPage(0).getSize()).toEqual({ width: 288, height: 576 });
    expect(doc.getPage(1).getSize()).toEqual({ width: 576, height: 288 });
  });
  it("zuschnittSpeichern : id neuve, PDF, l'original cité et jamais touché", async () => {
    const speichern = vi.fn(async (id) => id);
    const zid = await Z.zuschnittSpeichern("d-7", { name: "foto.jpg", pdf: "data:application/pdf;base64,JVBERi0=", seiten: 1, wer: "Probe KM",
      jetzt: new Date("2026-12-08T10:00:00Z") }, speichern);
    expect(zid).toBe("d-7-zuschnitt");
    expect(speichern).toHaveBeenCalledTimes(1);
    expect(speichern.mock.calls[0][0]).toBe("d-7-zuschnitt");
    expect(speichern.mock.calls[0][1]).toEqual({ name: "foto-zugeschnitten.pdf", type: "application/pdf", data: "data:application/pdf;base64,JVBERi0=",
      quelle: "d-7", zugeschnittenAm: "2026-12-08T10:00:00.000Z", zugeschnittenVon: "Probe KM", seiten: 1 });
    expect(Z.zuschnittBekannt("d-7")).toBe(true);
    await expect(Z.zuschnittSpeichern("d-7-zuschnitt", { pdf: "data:application/pdf;base64,JVBERi0=" }, speichern)).rejects.toThrow();
    await expect(Z.zuschnittSpeichern("d-8", { pdf: "data:image/jpeg;base64,AA" }, speichern)).rejects.toThrow();
    expect(speichern).toHaveBeenCalledTimes(1);
  });
});

describe("⑥ edge lexoffice-tankbeleg (kern.js)", () => {
  const ORIG = { name: "a.jpg", type: "image/jpeg", data: "data:image/jpeg;base64,/9j/" };
  const ROGNE = { name: "a-zugeschnitten.pdf", type: "application/pdf", data: "data:application/pdf;base64,JVBERi0=" };
  it("zuschnittAn : seul read_from[clé] = « an » (objet ou texte JSON)", () => {
    expect(K.zuschnittAn(null)).toBe(false);
    expect(K.zuschnittAn({})).toBe(false);
    expect(K.zuschnittAn({ "kraftstoff:beleg_zuschneiden_1208": "aus" })).toBe(false);
    expect(K.zuschnittAn({ "kraftstoff:beleg_zuschneiden_1208": "an" })).toBe(true);
    expect(K.zuschnittAn('{"kraftstoff:beleg_zuschneiden_1208":"an"}')).toBe(true);
    expect(K.zuschnittAn("pas du json")).toBe(false);
  });
  it("AUS : laden tel quel (la même fonction) ; AN : la pièce rognée, sinon le drapeau, jamais l'original", async () => {
    const laden = vi.fn(async (id) => ({ "d-1": ORIG, "d-1-zuschnitt": ROGNE, "d-2": ORIG }[id] || null));
    expect(K.mitZuschnitt(laden, false)).toBe(laden);
    const an = K.mitZuschnitt(laden, true);
    expect(await an("d-1")).toBe(ROGNE);
    expect(await an("d-2")).toEqual({ ohneZuschnitt: true });
    expect(laden.mock.calls.map((c) => c[0])).toEqual(["d-1-zuschnitt", "d-2-zuschnitt"]);
  });
  it("AN : une lecture du Zuschnitt qui lève lève (reprise « datei:nicht_lesbar »), jamais l'original à sa place", async () => {
    const laden = async (id) => { if (id.endsWith("-zuschnitt")) throw new Error("netz"); return ORIG; };
    await expect(K.mitZuschnitt(laden, true)("d-1")).rejects.toThrow("netz");
  });
  it("24.12, réponse du Chef : un ticket pas rogné n'atteint jamais Lexware, et la ligne le dit", async () => {
    const fetch = vi.fn(); const auftrag = { id: 1, voucher_nummer: "TB-PROBE0001", betrag: "50.00", beleg_datum: "2026-12-08", kontakt_name: "Probe Fahrer", datei_ids: ["d-1", "d-2"], hochgeladen: {}, versuche: 1 };
    const laden = async (id) => ({ "d-1": ORIG, "d-1-zuschnitt": ROGNE, "d-2": ORIG }[id] || null);
    const r = await K.verarbeiten({ env: { LEXOFFICE_API_KEY: "probe" }, fetch, auftrag, laden: K.mitZuschnitt(laden, true) });
    expect(r).toMatchObject({ ergebnis: "fehler", klasse: "dauerhaft", fehler: "datei:nicht_zugeschnitten" }); expect(fetch).not.toHaveBeenCalled();
    const { fehlerKlartext, erneutMoeglich } = await import("../lexofficeStatus.js"); expect(fehlerKlartext(r.fehler)).toMatch(/^Beleg ist noch nicht zugeschnitten/); expect(erneutMoeglich(r.fehler)).toBe(true);
  });
  it("24.12 : l'envoi réel attend si le rognage ou la recherche de doublon est éteint, ou si la carte est illisible ; TROCKEN : comme hier", async () => {
    const echt = { LEXOFFICE_API_KEY: "probe" }, z = "kraftstoff:beleg_zuschneiden_1208", d = "kraftstoff:lexoffice_schon_da_1208";
    expect(K.versandBereit({ [z]: "an", [d]: "an" }, echt)).toEqual({ bereit: true, fehlt: [] });
    expect(K.versandBereit({ [z]: "an" }, echt)).toEqual({ bereit: false, fehlt: ["schon_da"] });
    expect(K.versandBereit({ [d]: "an" }, echt)).toEqual({ bereit: false, fehlt: ["zuschnitt"] });
    expect(K.versandBereit(null, echt).bereit).toBe(false); expect(K.versandBereit(null, {}).bereit).toBe(true);
    const { readFileSync } = await import("node:fs"), src = readFileSync(new URL("../../../../supabase/functions/lexoffice-tankbeleg/index.ts", import.meta.url), "utf8");
    const tor = src.indexOf("versandBereit(karte, env)"); expect(tor).toBeGreaterThan(0); expect(tor).toBeLessThan(src.indexOf('sb.rpc("kraftstoff_lexoffice_holen"'));   // avant toute réclamation
  });
  it("index.ts : lit la clé, passe par mitZuschnitt, garde l'import d'hier", async () => {
    const { readFileSync } = await import("node:fs");
    const src = readFileSync(new URL("../../../../supabase/functions/lexoffice-tankbeleg/index.ts", import.meta.url), "utf8");
    expect(src).toContain('import { lauf, modus, schluesselAufloesen } from "./kern.js";');
    expect(src).toContain("laden: mitZuschnitt(ladenRoh, zAn)");
    expect(src).toContain('sb.from("app_config").select("value").eq("key", "read_from")');
  });
});
