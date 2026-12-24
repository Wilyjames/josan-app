// S2-HANDELN (24.12.2026) — ce que Josan DIT après un Ja quand le serveur ne répond pas : quatre pannes, chaque famille de portes. Jamais « erledigt » avant le serveur.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { antwortSpurFetch, spurJetzt } from "../../lib/antwortSpur.js";
import { antwortFehlt, urteil, mitZweiterFrage, pannenUrteil, ANTWORT_FEHLT, WARTET_AUF_NETZ } from "../../lib/assistent/antwortFehlt.js";
import { auftragAusfuehren, rueckgaengigAusfuehren, laufOffen, SCHRITT_STAND } from "../../lib/assistent/auftragLauf.js";
import { gesteAusfuehren } from "../../lib/assistent/geste.js";
import { bittenSenden } from "../../modules/planenSmart/gemeinsam/bitte.js";
import { vorJaNeuLesen, GEAENDERT, NICHT_NEU_GELESEN } from "../../modules/assistent/handelnFrisch.js";
import { josanRelaisBeantworten, josanRelaisStellen, josanRelaisZurueckziehen } from "../../modules/smart/relaisRepository.js";
import { AUSGANG, ausgangVon } from "../../lib/assistent/auftragWahl.js";

const antwort = (status, body, text = typeof body === "string" ? body : JSON.stringify(body)) => ({ status, statusText: "Service Unavailable", clone: () => ({ text: async () => text }) });
const los = (tuer, mehr = {}) => auftragAusfuehren({ id: "x", titel: "X", schritte: [{ porte: "p", args: {}, text: "eins" }, { porte: "q", args: {}, text: "zwei" }] },
  { akteur: { name: "Vera Verwaltung" }, tueren: { p: tuer, q: mehr.q || vi.fn(async () => ({ ok: true })), ...(mehr.tueren || {}) }, ...mehr.opt });

describe("la trace des écritures sans réponse", () => {
  const url = "https://x.test/rest/v1/rpc/etwas_setzen";
  it.each([["503 sans jugement", antwort(503, { message: "Störung" }), 1], ["passerelle HTML", antwort(502, "<html>"), 1], ["le serveur juge avec un 500 (54000)", antwort(500, { code: "54000", message: "voll" }), 0],
    ["PostgREST sans base (PGRST002)", antwort(503, { code: "PGRST002" }), 1], ["refus 403", antwort(403, { code: "42501" }), 0], ["fait", antwort(200, {}), 0]])("%s", async (_n, r, plus) => {
    const ab = spurJetzt(); expect(await antwortSpurFetch(async () => r)(url, { method: "POST" })).toBe(r); expect(spurJetzt() - ab).toBe(plus);
  });
  it("coupé : compté et rejeté tel quel ; une lecture ne compte pas", async () => {
    const ab = spurJetzt(), f = antwortSpurFetch(async () => { throw new TypeError("Failed to fetch"); });
    await expect(f(url, { method: "PATCH" })).rejects.toThrow("Failed to fetch"); expect(spurJetzt() - ab).toBe(1);
    await expect(f(url)).rejects.toThrow(); await expect(f("https://x.test/rest/v1/rpc/josan_dauer_lage", { method: "POST" })).rejects.toThrow(); expect(spurJetzt() - ab).toBe(1);
  });
});

describe("le livre des ordres", () => {
  it.each([["réseau coupé", new TypeError("Failed to fetch")], ["503", Object.assign(new Error("Störung (Bank)"), { status: 503 })], ["délai", Object.assign(new Error("x"), { frist: true })], ["504 en HTML", new Error("<html><body>504 Gateway Time-out")]])("%s : nicht bestätigt, la suite ne part pas, rien ne se dit fait", async (_n, e) => {
    const q = vi.fn(), l = await los(async () => { throw e; }, { q });
    expect(l.ok).toBe(false); expect(laufOffen(l)).toBe(true); expect(l.bericht.map((b) => b.stand)).toEqual([SCHRITT_STAND.UNKLAR, SCHRITT_STAND.NICHT_VERSUCHT]);
    expect(l.bericht[0].refus).toBe(ANTWORT_FEHLT); expect(q).not.toHaveBeenCalled(); expect(ausgangVon(l.bericht)).toBe(AUSGANG.UNKLAR);
  });
  it.each([["droit", Object.assign(new Error("Keine Berechtigung"), { code: "42501" })], ["règle de l'app", new Error("Der Führerschein ist abgelaufen.")], ["base, 500 avec code", Object.assign(new Error("voll"), { code: "54000", status: 500 })]])("%s : un refus reste un refus, avec son motif", async (_n, e) => {
    const l = await los(async () => { throw e; }); expect(l.bericht[0]).toMatchObject({ stand: SCHRITT_STAND.GESCHEITERT, refus: { text: e.message } }); expect(laufOffen(l)).toBe(false);
  });
  it("le dépôt perd le statut : la trace du réseau le sait ; une règle de l'app garde son motif à côté", async () => {
    const netz = antwortSpurFetch(async () => antwort(503, { message: "Störung (Bank)" }));
    const tuer = (text) => async () => { await netz("https://x.test/rest/v1/fahrzeuge", { method: "POST" }); throw new Error(text); };
    expect((await los(tuer("fahrzeuge upsert: Störung (Bank)"))).bericht[0]).toMatchObject({ stand: "unklar", refus: ANTWORT_FEHLT });
    const b = (await los(tuer("Der Führerschein ist abgelaufen."))).bericht[0]; expect(b.stand).toBe("unklar"); expect(b.refus.text).toMatch(/^Der Führerschein ist abgelaufen\. Der Server hat nicht geantwortet/);
  });
  it("l'écriture reste dans la file de l'appareil : wartet auf Netz, jamais durchgeführt", async () => {
    let file = [{ key: "state:alt", ts: 1 }]; const ausstand = () => file;
    const l = await los(async () => { file = [...file, { key: "state:fuhrpark", ts: 2 }]; return { ok: true }; }, { opt: { ausstand, ausstandWarten: { maxMs: 60, takt: 20 } } });
    expect(l.ok).toBe(false); expect(l.bericht[0]).toMatchObject({ stand: SCHRITT_STAND.WARTET, refus: WARTET_AUF_NETZ });
    expect((await los(async () => ({ ok: true }), { opt: { ausstand } })).ok).toBe(true);   // ce qui attendait avant ne compte pas
    let lang = [{ key: "state:alt", ts: 1 }]; const l2 = await los(async () => { lang = [...lang, { key: "state:plan", ts: 3 }]; setTimeout(() => { lang = lang.slice(0, 1); }, 30); return { ok: true }; }, { opt: { ausstand: () => lang, ausstandWarten: { maxMs: 400, takt: 20 } } });
    expect(l2.ok).toBe(true);   // une écriture seulement en route, arrivée un instant plus tard : « durchgeführt », pas « wartet auf Netz »
  });
  it("une cloche gardée sur l'appareil part seule : on ne dit pas « noch einmal »", async () => {
    const e = Object.assign(new Error("glocke_senden: Failed to fetch"), { vorlaeufig: true });
    expect((await los(async () => { throw e; })).bericht[0]).toMatchObject({ stand: "wartet", refus: WARTET_AUF_NETZ });
    const g = await gesteAusfuehren({ art: "meldung", meldung: { id: "m" } }, { akteur: { name: "Vera" }, tueren: { sende: async () => { throw e; }, logEreignis: vi.fn() }, pannenUrteil }); expect(g).toMatchObject({ ok: false, refus: WARTET_AUF_NETZ });
  });
  it("le retour en arrière sans réponse : ni zurückgenommen ni « ging nicht » ; pas de mesure pour un ordre sans réponse", async () => {
    const jaMessen = vi.fn(); await los(async () => { throw new TypeError("Failed to fetch"); }, { tueren: { jaMessen } }); await Promise.resolve(); expect(jaMessen).not.toHaveBeenCalled();
    const r = await rueckgaengigAusfuehren({ rueckgaengig: [{ porte: "aufgabeAnlegen", args: {}, ergebnis: { id: 1 } }] }, { akteur: { name: "Vera" }, tueren: { aufgabeWeg: async () => { throw new TypeError("Failed to fetch"); } } });
    expect(r.ok).toBe(false); expect(r.bericht[0].stand).toBe("unklar");
  });
  it("une partie est sûre : elle se défait encore", async () => {
    const l = await los(async () => ({ ok: false, refus: { ...ANTWORT_FEHLT }, ids: ["a"], teil: true })); expect(l.bericht[0].stand).toBe("unklar"); expect(l.rueckgaengig).toHaveLength(1);
  });
});

describe("les demandes par personne", () => {
  const b = [{ name: "Alba", id: "1" }, { name: "Bruno", id: "2" }];
  it("réponse perdue : la même demande une fois de plus, jamais une neuve", async () => {
    const da = new Set(); let n = 0; const r = await bittenSenden(b, async (a) => { const neu = !da.has(a.id); da.add(a.id); n += 1; if (n === 1) throw new TypeError("Failed to fetch"); return { neu }; });
    expect(da.size).toBe(2); expect(r).toMatchObject({ schon: ["Alba"], gesendet: ["Bruno"], unklar: [], fehler: [] });
  });
  it("le serveur reste muet : unklar, pas « nicht gesendet »", async () => {
    const r = await bittenSenden(b.slice(0, 1), async () => { throw Object.assign(new Error("Störung"), { status: 503 }); }); expect(r).toMatchObject({ unklar: ["Alba"], fehler: [], gesendet: [] });
  });
  it("un refus ne se redemande pas", async () => { const f = vi.fn(async () => { throw Object.assign(new Error("Nein"), { code: "42501" }); }); await expect(mitZweiterFrage(f, { pause: 0 })).rejects.toThrow("Nein"); expect(f).toHaveBeenCalledTimes(1); });
});

describe("le relais", () => {
  const verloren = (f) => { let n = 0; return async (...a) => { const r = await f(...a); n += 1; if (n === 1) throw new TypeError("Failed to fetch"); return r; }; };
  it("ma réponse est arrivée, son accusé s'est perdu : gesendet ; quelqu'un d'autre a répondu : schon", async () => {
    const server = () => { let da = null; return async (_n, a) => (da ? { beantwortet: 0, schon: da } : ((da = a.p_antwort), { beantwortet: 1 })); };
    expect(await josanRelaisBeantworten("r", "Ja, alle da", { rpc: verloren(server()) })).toEqual({ gesendet: true, schon: null });
    const s = server(); await s("x", { p_antwort: "Nein, zwei fehlen" }); expect(await josanRelaisBeantworten("r", "Ja, alle da", { rpc: verloren(s) })).toEqual({ gesendet: false, schon: "Nein, zwei fehlen" });
  });
  it("muet : « vielleicht », jamais « wurde nicht gesendet »", async () => {
    const rpc = async () => { throw new TypeError("Failed to fetch"); };
    await expect(josanRelaisStellen({ id: "r", an: "dispo:lohn", text: "?" }, { rpc })).rejects.toMatchObject({ code: "antwort_fehlt" }); await expect(josanRelaisBeantworten("r", "x", { rpc })).rejects.toMatchObject({ code: "antwort_fehlt" });
    let n = 0; await expect(josanRelaisZurueckziehen("r", { rpc: async () => { n += 1; if (n === 1) throw new TypeError("Failed to fetch"); return { zurueckgezogen: 0 }; } })).rejects.toMatchObject({ code: "antwort_fehlt" });
  });
});

describe("le fait a changé pendant la question", () => {
  const karte = (ids, mehr = {}) => ({ buero: { id: "ist" }, auftrag: { id: "erinnern", schritte: [{ porte: "bittenStellen", args: { bitten: ids, ruf: `josan-${Date.now()}-${Math.random().toString(36).slice(2, 10)}` }, text: "x" }] }, pruefungen: [], blockiert: false, ...mehr });
  let alt; beforeEach(() => { alt = karte(["a", "b"]); });
  it("rien n'a bougé (seul le numéro tiré change) : l'ordre montré part", async () => { expect(await vorJaNeuLesen(alt, {}, { buero: async () => karte(["a", "b"]) })).toBeNull(); });
  it("quelqu'un a répondu : rien ne part, la carte neuve attend un nouveau Ja", async () => {
    const r = await vorJaNeuLesen(alt, {}, { buero: async () => karte(["a"]) }); expect(r.befehl.auftrag.schritte[0].args.bitten).toEqual(["a"]); expect(r.befehl.pruefungen[0]).toBe(GEAENDERT);
    expect((await vorJaNeuLesen(r.befehl, {}, { buero: async () => karte([]) })).befehl.pruefungen.filter((p) => p.art === "geaendert")).toHaveLength(1);
  });
  it("pas relu : rien ne part, la carte d'avant reste", async () => {
    expect(await vorJaNeuLesen(alt, {}, { buero: async () => { throw new Error("x"); } })).toEqual({ refus: NICHT_NEU_GELESEN });
    expect(await vorJaNeuLesen(alt, {}, { buero: async () => karte([], { blockiert: true, pruefungen: [{ art: "halt", stand: "verweigert", text: "Die Ist-Zeiten sind nicht gelesen. Es wird nichts gesendet." }] }) })).toEqual({ refus: NICHT_NEU_GELESEN });
  });
  it("un ordre sans liste (Erinnerung, Dauerauftrag) ne se relit pas", async () => { expect(await vorJaNeuLesen({ auftrag: { schritte: [] } })).toBeNull(); });
});
it("un refus de l'app n'est jamais « vielleicht »", () => { const e = Object.assign(new Error("Keine Verbindung zwischen den Schichten"), { name: "HandNein" }); expect(antwortFehlt(e)).toBe(false); expect(urteil(e, -1).art).toBe("nein"); });
