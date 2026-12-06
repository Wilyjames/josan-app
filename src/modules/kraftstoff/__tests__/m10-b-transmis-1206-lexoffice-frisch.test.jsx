// ============================================================
//  M10-L (06.12.2026) · mission 21 point 5 — audit des circuits B2, défaut transmis T2 : le cache de module de 60 s de
//  lexofficeStatus.js, lu au montage seulement, n'était invalidé par AUCUNE écriture :
//   · Prüfung → « Wartet auf Freigabe » absent tant qu'un remontage n'a pas lieu > 60 s après ;
//   · Freigabe → « wird gesendet » figé (le worker envoie, la carte ne relit pas) ;
//   · Betrag saisi à la Freigabe → pas de « Betrag weicht ab » (lexofficeFreigeben ne recopie que status).
//  Clé client kraftstoff:lexoffice_status_frisch_1206 (AUS = le cache d'hier).
//   ① AUS : le comportement d'hier (une lecture par minute, rien après Prüfung ni Freigabe) ; rendu identique avec ou
//      sans la prop `beleg` ; aucune des nouvelles portes n'est appelée par la carte ;
//   ② AN, Prüfung : le Beleg changé périme le cache → UNE relecture, reçue par les cartes abonnées → « Wartet auf Freigabe » ;
//   ③ AN, Freigabe avec Betrag : relecture → « Betrag weicht vom geprüften Betrag ab — in Lexoffice prüfen » ;
//   ④ AN, worker : en route → relecture par minute → « an Lexoffice gesendet » ; Testlauf en attente : pas de relecture ;
//   ⑤ une relecture en cours AVANT l'écriture ne suffit pas : une seconde suit ;
//   ⑥ câblage de la carte et du Leitstand ; fiche + ETAT-CIBLE.md.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const karte = {};
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => karte[d] === "an" }));
let zeilen = [];
let rpcAntwort = null;
const from = vi.fn(() => ({ select: () => ({ order: () => ({ limit: async () => ({ data: zeilen.map((z) => ({ ...z })), error: null }) }) }) }));
const rpc = vi.fn(async () => ({ data: rpcAntwort, error: null }));
vi.mock("../../../supabase.js", () => ({ supabase: { from: (...x) => from(...x), rpc: (...x) => rpc(...x) } }));

const L = await import("../lexofficeStatus.js");
const { default: LexofficeStatus } = await import("../components/LexofficeStatus.jsx");
const FRISCH = "kraftstoff:lexoffice_status_frisch_1206";
const STATUS = "kraftstoff:lexoffice_status_1201";
const T0 = Date.parse("2026-12-06T09:00:00Z");
const BELEG = { id: "b-t2", status: "eingereicht", belegBetrag: 50, dateien: ["d-t2"] };
const ZEILE = { id: 1, beleg_id: "b-t2", teil_id: null, status: "wartet_freigabe", betrag_gesendet: "50.00", betrag_aktuell: "50.00", beleg_datum: "2026-12-05", datei_ids: ["d-t2"] };
const portes = () => ["lexofficeVeraltet", "lexofficeAbonnieren", "lexofficeGesehen", "lexofficeSignatur", "lexofficeUnterwegs"].filter((n) => typeof L[n] === "function");
const leeren = () => { L.lexofficeCacheLeeren(); if (typeof L.lexofficeFrischLeeren === "function") L.lexofficeFrischLeeren(); };

beforeEach(() => { for (const k of Object.keys(karte)) delete karte[k]; karte[STATUS] = "an"; zeilen = []; rpcAntwort = null; from.mockClear(); rpc.mockClear(); leeren(); });

describe("T2 · ① AUS : le cache d'hier", () => {
  it("une lecture par minute ; la ligne née à la Prüfung reste invisible < 60 s ; la Freigabe ne recopie que status", async () => {
    await L.lexofficeZeilenLaden({ jetzt: T0 });
    expect(from).toHaveBeenCalledTimes(1);
    zeilen = [ZEILE];
    expect((await L.lexofficeZeilenLaden({ jetzt: T0 + 30_000 })).get("b-t2")).toBeUndefined();
    expect(from).toHaveBeenCalledTimes(1);
    expect((await L.lexofficeZeilenLaden({ jetzt: T0 + 61_000 })).get("b-t2")).toHaveLength(1);
    zeilen = [{ ...ZEILE, status: "wartet", betrag_manuell: "45.00" }];
    rpcAntwort = { beleg_id: "b-t2", teil_id: null, status: "wartet", schon: false };
    await L.lexofficeFreigeben("b-t2", null, { betrag: 45 });
    const z = L.lexofficeKarte().get("b-t2")[0];
    expect(z.status).toBe("wartet");
    expect(z.betrag_manuell).toBeUndefined();   // hier : pas de « weicht ab »
    expect(L.lexofficeAnzeige(z).abweichung).toBeNull();
    expect(from).toHaveBeenCalledTimes(2);
  });

  it("rendu identique avec ou sans la prop `beleg`, clé absente comme « aus » ; la clé AUS ne s'abonne à rien", async () => {
    zeilen = [ZEILE];
    await L.lexofficeZeilenLaden({ jetzt: Date.now() });
    const ohne = renderToStaticMarkup(<LexofficeStatus belegId="b-t2" drole="kraftstoff" />);
    expect(ohne).toContain("Wartet auf Freigabe");
    expect(renderToStaticMarkup(<LexofficeStatus belegId="b-t2" drole="kraftstoff" beleg={BELEG} />)).toBe(ohne);
    karte[FRISCH] = "aus";
    expect(renderToStaticMarkup(<LexofficeStatus belegId="b-t2" drole="kraftstoff" beleg={BELEG} />)).toBe(ohne);
    karte[FRISCH] = "an";   // AN : le rendu serveur (sans effet) est le même — seuls les effets changent
    expect(renderToStaticMarkup(<LexofficeStatus belegId="b-t2" drole="kraftstoff" beleg={BELEG} />)).toBe(ohne);
    expect(L.lexofficeFrischAn()).toBe(true);
    delete karte[FRISCH];
    expect(L.lexofficeFrischAn()).toBe(false);
  });
});

describe("T2 · AN", () => {
  beforeEach(() => { karte[FRISCH] = "an"; });

  it("② Prüfung : le Beleg changé périme le cache → une relecture, reçue par les abonnés → « Wartet auf Freigabe »", async () => {
    expect(portes()).toHaveLength(5);
    await L.lexofficeZeilenLaden({ jetzt: Date.now() });
    const erhalten = [];
    const ab1 = L.lexofficeAbonnieren((k) => erhalten.push(["c1", k]));
    const ab2 = L.lexofficeAbonnieren((k) => erhalten.push(["c2", k]));
    expect(L.lexofficeGesehen("b-t2", L.lexofficeSignatur(BELEG))).toBe(false);   // 1re vue : rien
    zeilen = [ZEILE];   // la Prüfung : le serveur crée la ligne dans la transaction du KV
    const geprueft = { ...BELEG, status: "geprueft", geprueftAm: "2026-12-06T09:00:20Z" };
    expect(L.lexofficeGesehen("b-t2", L.lexofficeSignatur(geprueft))).toBe(true);
    await L.lexofficeVeraltet();
    expect(from).toHaveBeenCalledTimes(2);
    expect(erhalten.map((e) => e[0])).toEqual(["c1", "c2"]);
    expect(L.lexofficeAnzeige(erhalten[0][1].get("b-t2")[0]).text).toBe("Wartet auf Freigabe");
    expect(L.lexofficeGesehen("b-t2", L.lexofficeSignatur(geprueft))).toBe(false);   // même Beleg : rien
    ab1(); ab2();
    await L.lexofficeVeraltet();
    expect(erhalten).toHaveLength(2);
  });

  it("③ Freigabe avec Betrag : relecture → « Betrag weicht ab »", async () => {
    expect(portes()).toHaveLength(5);
    zeilen = [ZEILE];
    await L.lexofficeZeilenLaden({ jetzt: Date.now() });
    zeilen = [{ ...ZEILE, status: "wartet", betrag_manuell: "45.00", freigegeben_am: "2026-12-06T09:01:00Z" }];
    rpcAntwort = { beleg_id: "b-t2", teil_id: null, status: "wartet", schon: false };
    await L.lexofficeFreigeben("b-t2", null, { betrag: 45 });
    await L.lexofficeVeraltet();   // ce que fait la carte après la porte, sous AN
    const z = L.lexofficeKarte().get("b-t2")[0];
    expect(z.betrag_manuell).toBe("45.00");
    expect(L.lexofficeAnzeige(z)).toMatchObject({ text: "Lexoffice: wird gesendet", abweichung: "Betrag weicht vom geprüften Betrag ab — in Lexoffice prüfen" });
  });

  it("④ en route : relecture par minute → « an Lexoffice gesendet » ; Testlauf en attente de la clé, gesendet : rien", async () => {
    expect(portes()).toHaveLength(5);
    const w = { ...ZEILE, status: "wartet" };
    expect(L.lexofficeUnterwegs([w])).toBe(true);
    expect(L.lexofficeUnterwegs([{ ...w, trocken_am: "2026-12-06T08:00:00Z" }])).toBe(false);
    expect(L.lexofficeUnterwegs([{ ...ZEILE, status: "gesendet" }])).toBe(false);
    expect(L.lexofficeUnterwegs([{ ...ZEILE, status: "fehler", lease_bis: new Date(Date.now() + 300_000).toISOString() }])).toBe(true);
    expect(L.lexofficeUnterwegs([])).toBe(false);
    expect(L.LEXOFFICE_FRISCH_MS).toBe(60_000);
    zeilen = [w];
    await L.lexofficeZeilenLaden({ jetzt: T0 });
    const erhalten = [];
    L.lexofficeAbonnieren((k) => erhalten.push(k));
    zeilen = [{ ...w, status: "gesendet", lexoffice_voucher_id: "00000000-0000-4000-8000-0000000000a2" }];
    await L.lexofficeZeilenLaden({ jetzt: T0 + 60_000 });   // le tic de la carte
    expect(L.lexofficeAnzeige(erhalten[0].get("b-t2")[0]).text).toBe("an Lexoffice gesendet");
  });

  it("⑤ une relecture partie AVANT l'écriture ne suffit pas : une seconde la suit", async () => {
    expect(portes()).toHaveLength(5);
    let frei;
    const halt = new Promise((r) => { frei = r; });
    from.mockImplementationOnce(() => ({ select: () => ({ order: () => ({ limit: async () => { await halt; return { data: [], error: null }; } }) }) }));
    const erste = L.lexofficeZeilenLaden({ jetzt: Date.now() });
    zeilen = [ZEILE];
    const zweite = L.lexofficeVeraltet();
    frei();
    await erste;
    const k = await zweite;
    expect(from).toHaveBeenCalledTimes(2);
    expect(k.get("b-t2")).toHaveLength(1);
  });
});

describe("T2 · ⑥ câblage, fiche", () => {
  const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
  it("la carte s'abonne, périme sur un Beleg changé, relit en route et après chaque porte — sous la clé seule", () => {
    const c = lies("src/modules/kraftstoff/components/LexofficeStatus.jsx");
    expect(c).toMatch(/const frisch = lexofficeFrischAn\(\);/);
    expect(c).toMatch(/if \(!frisch\) return undefined;\n\s+let lebt = true;\n\s+const ab = lexofficeAbonnieren\(/);
    expect(c).toMatch(/if \(lexofficeGesehen\(belegId, signatur\)\) lexofficeVeraltet\(\)/);
    expect(c).toMatch(/const unterwegs = frisch && lexofficeUnterwegs\(zeilen\);/);
    expect(c).toMatch(/setInterval\(\(\) => \{ lexofficeZeilenLaden\(\)\.catch\(\(\) => \{\}\); \}, LEXOFFICE_FRISCH_MS\)/);
    expect(c).toMatch(/setKarte\(lexofficeKarte\(\)\);\n\s+if \(frisch\) lexofficeVeraltet\(\)/);
    const lt = lies("src/modules/kraftstoff/components/LeitstandBelege.jsx");
    expect(lt.match(/<LexofficeStatus (huelle )?belegId=\{a\.beleg\.id\} beleg=\{a\.beleg\}/g)).toHaveLength(2);
    expect(L.LEXOFFICE_FRISCH_SCHALTER).toBe(FRISCH);
    expect(fs.existsSync(path.join(process.cwd(), "docs/schalter/kraftstoff-lexoffice-status-frisch-1206.md"))).toBe(true);
    expect(lies("docs/schalter/ETAT-CIBLE.md")).toContain("`kraftstoff:lexoffice_status_frisch_1206`");
  });
});
