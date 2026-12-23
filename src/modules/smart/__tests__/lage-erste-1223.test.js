// S5-LAGE · 23.12.2026 — la première lecture de la Lage : une seule, chaque part au bon endroit, et l'ancien chemin dès qu'il manque quelque chose.
import { afterEach, describe, it, expect, vi } from "vitest";
import { bueroLautGeraet, lageErste, LAGE_ERSTE, ERSTE_MS } from "../lageErste.js";
import { kontoEinmal } from "../kontoEinmal.js";
import { lageQuelle } from "../lageQuelle.js";
import { vergessen, ALT_MS } from "../../zwillingNeu/kern/faelle.js";
const warten = () => new Promise((r) => setTimeout(r, 5));
const vor = (ms) => new Date(Date.now() - ms).toISOString();
const teile = (mehr = {}) => ({ fakten: { fakten: [{ id: "x" }], ich: ["lnb"], gelesen_am: "z" }, konto: { auftraege: { wert: [1], version: 3 } }, direkt: { inhalt: { FAELLE: { faelle: [] }, DRAN: { vorgaenge: [] } }, gelesen: vor(1000) }, ...mehr });
function bank({ antwort = { teile: teile() }, an = true, stand = null } = {}) {
  const b = { id: "k1", zeit: 0, lesen: vi.fn(async () => (typeof antwort === "function" ? antwort() : antwort)), datei: { an: () => true, stand: () => stand, setzen: vi.fn() } };
  b.e = lageErste({ lesen: b.lesen, konto: async () => b.id, an: () => an, datei: b.datei, uhr: () => b.zeit }); return b;
}
afterEach(vergessen);
describe("lageErste", () => {
  it("une lecture pour les trois parts ; les listes du compte servent une seule fois", async () => {
    const b = bank(); const [k, d] = await Promise.all([b.e.konto("k1"), b.e.direkt("lnb")]);
    expect(b.lesen).toHaveBeenCalledTimes(1); expect(k.auftraege.version).toBe(3); expect(d.wert.FAELLE).toEqual({ faelle: [] });
    expect(b.datei.setzen).toHaveBeenCalledWith({ fakten: [{ id: "x" }], ich: ["lnb"], gelesenAm: "z" });
    expect(await b.e.konto("k1")).toBe(null); expect(b.lesen).toHaveBeenCalledTimes(1);
  });
  it("la lecture habituelle a déjà répondu : sa file n'est pas remplacée", async () => { const b = bank({ stand: { fakten: [] } }); await b.e.direkt("lnb"); expect(b.datei.setzen).not.toHaveBeenCalled(); });
  it("clé éteinte ou pas de compte : rien ne part", async () => { const b = bank({ an: false }); expect(await b.e.konto("k1")).toBe(null); expect(await b.e.direkt("lnb")).toBe(null); expect(await bank().e.konto(null)).toBe(null); expect(b.lesen).not.toHaveBeenCalled(); });
  it("migration absente, refus ou panne : null, demandé une seule fois", async () => {
    for (const antwort of [{ fehler: true, code: "PGRST202" }, { fehler: true, code: "42501" }, () => { throw new Error("netz"); }]) { const b = bank({ antwort }); expect(await b.e.konto("k1")).toBe(null); expect(await b.e.direkt("lnb")).toBe(null); expect(b.lesen).toHaveBeenCalledTimes(1); expect(b.datei.setzen).not.toHaveBeenCalled(); }
  });
  it("une part vide n'est pas une réponse ; rien de rangé en est une", async () => {
    const b = bank({ antwort: { teile: teile({ fakten: null, konto: null, direkt: null }) } }); expect(await b.e.konto("k1")).toBe(null); expect(await b.e.direkt("lnb")).toBe(null); expect(b.datei.setzen).not.toHaveBeenCalled();
    expect(await bank({ antwort: { teile: teile({ direkt: { inhalt: null, gelesen: null } }) } }).e.direkt("lnb")).toEqual({ wert: null });
  });
  it("le compte change pendant la lecture : rien n'est donné ni posé ; l'autre compte lit la sienne", async () => {
    let los; const b = bank({ antwort: () => new Promise((r) => { los = () => r({ teile: teile() }); }) });
    const p = b.e.konto("k1"); await warten(); b.id = "k2"; los(); expect(await p).toBe(null); expect(b.datei.setzen).not.toHaveBeenCalled();
    const q = b.e.konto("k2"); await warten(); los(); expect(await q).toBeTruthy(); expect(b.lesen).toHaveBeenCalledTimes(2);
  });
  it("un autre profil, ou plus d'une minute après : l'ancien chemin", async () => { const b = bank(); expect(await b.e.direkt("lnb")).toBeTruthy(); expect(await b.e.direkt("chefin")).toBe(null); b.zeit = ERSTE_MS + 1; expect(await b.e.direkt("lnb")).toBe(null); expect(b.lesen).toHaveBeenCalledTimes(1); });
  it("partie d'avance : la même réponse sert ensuite, sans deuxième lecture ; une panne ne casse rien", async () => {
    const b = bank(); await b.e.frueh(); expect(b.datei.setzen).toHaveBeenCalledTimes(1); expect(await b.e.konto("k1")).toBeTruthy(); expect(await b.e.direkt("lnb")).toBeTruthy(); expect(b.lesen).toHaveBeenCalledTimes(1);
    await lageErste({ lesen: vi.fn(), konto: async () => { throw new Error("weg"); }, an: () => true }).frueh();
  });
  it("ce que l'appareil sait du compte : le bureau oui ; Mitarbeiter, autre compte, rien de rangé : non", () => {
    const g = (uid, profil) => () => JSON.stringify({ uid, profil });
    expect(bueroLautGeraet("k1", g("k1", { role: "disposition", drole: "einsatzleiter" }))).toBe(true); expect(bueroLautGeraet("k1", g("k1", { role: "disposition", drole: "x", droles: ["chefin"] }))).toBe(true);
    expect(bueroLautGeraet("k1", g("k1", { role: "mitarbeiter", drole: "chefin" }))).toBe(false); expect(bueroLautGeraet("k2", g("k1", { role: "disposition", drole: "chefin" }))).toBe(false);
    for (const l of [() => null, () => "{", () => { throw new Error("zu"); }]) expect(bueroLautGeraet("k1", l)).toBe(false);
  });
  it("dans l'app, sans les clés : rien", async () => { expect(await LAGE_ERSTE.konto("k1")).toBe(null); });
});
describe("les deux preneurs", () => {
  it("kontoEinmal : la réponse déjà venue remplace josan_konto_lesen, une relecture repart au serveur, sans elle le chemin d'avant", async () => {
    const wert = { auftraege: { wert: [1] } }, rpc = vi.fn(async () => ({ auftraege: { wert: [2] } })); const vorab = vi.fn().mockResolvedValueOnce(wert).mockResolvedValue(null);
    const t = kontoEinmal({ rpc, konto: async () => "k", an: () => true, vorab }); const a = { p_art: "auftraege" };
    expect((await t("smart_konto_lesen", a)).wert).toEqual([1]); expect(rpc).not.toHaveBeenCalled();
    expect((await t("smart_konto_lesen", a)).wert).toEqual([2]); expect(rpc).toHaveBeenCalledWith("josan_konto_lesen", {});
  });
  const quelle = (direkt, { holen = vi.fn(async () => null), kaputt = false } = {}) => {
    const rufe = []; const porten = async () => { if (kaputt) throw new Error("weg"); await warten(); return { wer: "k|lnb", ablage: { holen, ablegen: vi.fn() }, laden: async () => ({ teile: [] }), ruhe: () => () => {}, lauf: () => ({ start: async () => {}, geaendert() {}, halt() {} }) }; };
    const q = lageQuelle("lnb", { porten, speicher: () => null, takt: 1e6, erste: { direkt }, liste: (o) => { rufe.push(o.dazu); return { gelesen: true, zahlen: {}, nichtGelesen: [], vertagt: [], danach: [], eintraege: o.dazu.FAELLE ? [{ id: "fall", spaeter: [] }] : [] }; } });
    return { q, rufe, holen };
  };
  const w = (alt) => ({ wert: { FAELLE: { faelle: [] }, DRAN: {}, gelesen: Date.now() - alt } });
  it("les cas gardés sont montrés avant le moteur, avec leur heure, et restent quand il arrive sans rien ; pas de deuxième lecture", async () => {
    const d = w(1000), b = quelle(async () => d), weg = b.q.abonnieren(() => {}); await Promise.resolve(); await new Promise((r) => setTimeout(r, 1));
    expect(b.q.stand().eintraege.map((e) => e.id)).toEqual(["fall"]); expect(b.rufe.at(-1).BERECHNET).toEqual({ gelesen: d.wert.gelesen, frisch: false, rechnet: true });
    await new Promise((r) => setTimeout(r, 30)); expect(b.q.stand().eintraege).toHaveLength(1); expect(b.rufe.at(-1).BERECHNET.gelesen).toBe(d.wert.gelesen); expect(b.holen).not.toHaveBeenCalled(); weg();
  });
  it("trop vieux : pas montré ; pas lu : la garde du serveur est demandée comme avant ; moteur tombé : les cas gardés restent", async () => {
    let b = quelle(async () => w(ALT_MS + 1)), weg = b.q.abonnieren(() => {}); await new Promise((r) => setTimeout(r, 30)); expect(b.q.stand().eintraege).toHaveLength(0); weg(); vergessen();
    b = quelle(async () => null); weg = b.q.abonnieren(() => {}); await new Promise((r) => setTimeout(r, 30)); expect(b.holen).toHaveBeenCalledTimes(1); weg(); vergessen();
    vi.spyOn(console, "warn").mockImplementation(() => {}); b = quelle(async () => w(1000), { kaputt: true }); weg = b.q.abonnieren(() => {}); await new Promise((r) => setTimeout(r, 30)); expect(b.q.stand().eintraege).toHaveLength(1); expect(b.rufe.at(-1).BERECHNET.rechnet).toBe(false); weg();
  });
});
