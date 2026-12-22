// C2-PLAN-QUELLEN 1222 : délai, nouvel essai, valeur gardée datée, motif, arrivée tardive, relecture en arrière-plan. Données inventées.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { _haltenBanc, haltenLesen, haltendeLeser, leitstandHalten, motiv, nachreichenSetzen, quellenStand, quellenHaltenAn, FRIST_MS, QUELLE_NAME, QUELLEN_HALTEN_SCHALTER } from "../halten.js";
import { quellenLesen, LESER } from "../../../quellen.js";

const O = { profil: "chefin", heute: "2026-12-22" };
const st = (n) => quellenStand().find((x) => x.quelle === n);
const netz = async () => ({ fehler: true, code: "" });
let konto, da, sichtbar;
beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date("2026-12-22T07:00:00Z")); konto = "k1"; da = true; sichtbar = true; _haltenBanc({ konto: () => konto, da: () => da, sichtbar: () => sichtbar }); });
afterEach(() => { _haltenBanc(null); vi.useRealTimers(); });
const lauf = async (p, ms = 700) => { await vi.advanceTimersByTimeAsync(ms); return p; };

describe("fix:planspiel_quellen_halten_1222", () => {
  it("clé : seul « an » allume", () => {
    expect(quellenHaltenAn((k) => k === QUELLEN_HALTEN_SCHALTER)).toBe(true);
    expect(quellenHaltenAn(() => false)).toBe(false);
    expect(quellenHaltenAn(() => { throw new Error("x"); })).toBe(false);
  });
  it("chaque lecteur de l'hôte a son nom allemand", () => { for (const n of Object.keys(LESER)) expect(QUELLE_NAME[n], n).toBeTruthy(); });

  it("un échec passager : relu aussitôt, l'écran a la valeur", async () => {
    let n = 0; const r = await lauf(haltenLesen("soll", async () => { n += 1; if (n === 1) throw new Error("Failed to fetch"); return { soll: [1] }; }, O));
    expect(r).toEqual({ soll: [1] }); expect(st("soll")).toMatchObject({ zustand: "gelesen", versuche: 2, gelesenAm: "2026-12-22T07:00:00.600Z" });
  });
  it("deux échecs : la valeur d'avant reste, avec SON heure ; sans valeur : null et « nicht gelesen »", async () => {
    await haltenLesen("soll", async () => ({ soll: [1] }), O);
    vi.setSystemTime(new Date("2026-12-22T08:00:00Z"));
    expect(await lauf(haltenLesen("soll", netz, O))).toEqual({ soll: [1] });
    expect(st("soll")).toMatchObject({ zustand: "gehalten", grund: "fehler", gelesenAm: "2026-12-22T07:00:00.000Z" });
    expect(await lauf(haltenLesen("regler", netz, O))).toBeNull(); expect(st("regler").zustand).toBe("nicht_gelesen");
  });
  it("refus de droit : un seul appel, rien de gardé, « kein_recht »", async () => {
    await haltenLesen("katalog", async () => ({ zeilen: [1] }), O);
    const f = vi.fn(async () => ({ fehler: true, code: "42501" }));
    expect(await lauf(haltenLesen("katalog", f, O), 400000)).toBeNull();
    expect(f).toHaveBeenCalledTimes(1); expect(st("katalog").zustand).toBe("kein_recht");
    expect(await lauf(haltenLesen("katalog", netz, O))).toBeNull();
  });
  it("lu et vide n'est pas « nicht gelesen »", async () => { await haltenLesen("dossiers", async () => ({ ketten: [] }), O); expect(st("dossiers").zustand).toBe("leer"); });
  it("une source lente ne retient pas les autres ; sa réponse tardive entre dans la ville", async () => {
    const neu = []; nachreichenSetzen((q) => { neu.push(q); });
    const p = haltenLesen("leitstand", () => new Promise((ok) => setTimeout(() => ok({ weeks: [{ tag: "KW52" }], soll: {}, historie: {}, fristen: [], lvMeldungen: [] }), 17000)), O);
    expect(await lauf(p, FRIST_MS)).toBeNull(); expect(st("leitstand")).toMatchObject({ zustand: "nicht_gelesen", grund: "langsam" });
    await vi.advanceTimersByTimeAsync(6000);
    expect(neu).toHaveLength(1); expect(neu[0].leitstand.weeks).toHaveLength(1); expect(st("leitstand").zustand).toBe("gelesen");
  });
  it("relecture en arrière-plan : seulement ville à l'écran, puis elle s'arrête", async () => {
    let ok = false; const f = vi.fn(async () => (ok ? { soll: [2] } : { fehler: true, code: "" })); const neu = []; nachreichenSetzen((q) => { neu.push(q); });
    await lauf(haltenLesen("soll", f, O)); expect(f).toHaveBeenCalledTimes(2);
    sichtbar = false; await vi.advanceTimersByTimeAsync(20000); expect(f).toHaveBeenCalledTimes(2);
    sichtbar = true; ok = true; await vi.advanceTimersByTimeAsync(6000); expect(f).toHaveBeenCalledTimes(3); expect(neu).toEqual([{ soll: { soll: [2] } }]);
    await vi.advanceTimersByTimeAsync(600000); expect(f).toHaveBeenCalledTimes(3);
  });
  it("panne durable : le nombre d'appels est borné", async () => {
    const f = vi.fn(netz); await lauf(haltenLesen("soll", f, O)); await vi.advanceTimersByTimeAsync(3600000);
    expect(f).toHaveBeenCalledTimes(6);   // 2 tout de suite, 4 en arrière-plan
  });
  it("ville quittée : plus aucune relecture", async () => { const f = vi.fn(netz); await lauf(haltenLesen("soll", f, O)); da = false; await vi.advanceTimersByTimeAsync(3600000); expect(f).toHaveBeenCalledTimes(2); });
  it("autre compte : rien du compte d'avant n'est montré, ni gardé, ni arrivé tard", async () => {
    await haltenLesen("soll", async () => ({ soll: [1] }), O);
    const spaet = haltenLesen("regler", () => new Promise((ok) => setTimeout(() => ok({ matrix: [] }), 3000)), O);
    konto = "k2"; expect(await lauf(haltenLesen("soll", netz, O), 5000)).toBeNull(); expect(await spaet).toBeNull(); expect(st("regler")).toBeUndefined();
  });
  it("autre profil ou autre jour : mémoire vide", async () => {
    await haltenLesen("soll", async () => ({ soll: [1] }), O);
    expect(await lauf(haltenLesen("soll", netz, { ...O, profil: "verwaltung" }))).toBeNull();
    await haltenLesen("soll", async () => ({ soll: [1] }), O);
    expect(await lauf(haltenLesen("soll", netz, { ...O, heute: "2026-12-23" }))).toBeNull();
  });
  it("null voulu (droit, clé) : dit comme tel, jamais réessayé", async () => {
    const f = vi.fn(async () => null); const L = haltendeLeser({ autonomie: f }, () => ({ zustand: "kein_recht", grund: "recht", nochmal: false }), () => true);
    expect(await L.autonomie({ profil: "verwaltung", heute: O.heute })).toBeNull(); await vi.advanceTimersByTimeAsync(600000);
    expect(f).toHaveBeenCalledTimes(1); expect(st("autonomie").zustand).toBe("kein_recht");
  });
  it("motifs", () => {
    expect(motiv({ code: "57014" }).grund).toBe("langsam"); expect(motiv({ code: "PGRST202" })).toMatchObject({ grund: "fehlt", nochmal: false });
    expect(motiv({ code: "55000" }).zustand).toBe("aus"); expect(motiv({ nichtFreigegeben: true }).zustand).toBe("kein_recht"); expect(motiv(null).grund).toBe("fehler");
  });
});

describe("leitstandHalten : partie par partie", () => {
  const ganz = { weeks: [{ tag: "a", monday: "2026-12-14" }, { tag: "b", monday: "2026-12-21" }], lnState: { x: 1 }, istState: {}, soll: { soll: [] }, historie: { zeilen: [] }, fristen: [], lvMeldungen: [], projekte: [{ id: "p" }] };
  const alt = { wert: ganz, am: "2026-12-22T07:00:00.000Z" };
  const ohne = () => false;
  it("tout lu : le même contenu, aucune partie signalée", () => { const r = leitstandHalten(ganz, null, { profil: "chefin", fehlerFuer: ohne }); expect(r.wert).toEqual(ganz); expect(r.teile).toEqual([]); });
  it("partie tombée : celle d'avant avec son heure ; les projets suivent leurs alertes", () => {
    const r = leitstandHalten({ ...ganz, soll: null, lvMeldungen: null, projekte: [] }, alt, { profil: "chefin", fehlerFuer: ohne });
    expect(r.wert.soll).toEqual({ soll: [] }); expect(r.wert.projekte).toHaveLength(1);
    expect(r.teile.map((x) => [x.teil, x.zustand, x.gelesenAm])).toEqual([["soll", "gehalten", alt.am], ["lvMeldungen", "gehalten", alt.am]]);
  });
  it("sans valeur d'avant : nicht_gelesen, jamais inventé", () => { const r = leitstandHalten({ ...ganz, weeks: null }, null, { profil: "chefin", fehlerFuer: ohne }); expect(r.wert.weeks).toBeNull(); expect(r.teile[0]).toMatchObject({ teil: "weeks", zustand: "nicht_gelesen" }); });
  it("ce que le profil ne lit jamais n'est pas un échec", () => { expect(leitstandHalten({ ...ganz, istState: null, lvMeldungen: null }, null, { profil: "verwaltung", fehlerFuer: ohne }).teile).toEqual([]); });
  it("clé lue et absente : rien d'écrit, pas un échec ; clé tombée : échec, et la copie de l'appareil n'est pas « fraîche »", () => {
    expect(leitstandHalten({ ...ganz, lnState: null }, null, { profil: "chefin", fehlerFuer: ohne }).teile).toEqual([]);
    const f = (k) => k.includes("state:ln");
    expect(leitstandHalten({ ...ganz, lnState: null }, null, { profil: "chefin", fehlerFuer: f }).teile[0].zustand).toBe("nicht_gelesen");
    expect(leitstandHalten(ganz, null, { profil: "chefin", fehlerFuer: f }).teile[0]).toMatchObject({ teil: "lnState", zustand: "gehalten", gelesenAm: null });
  });
  it("une semaine tombée garde celle d'avant ; une semaine effacée reste effacée", () => {
    const neu = { ...ganz, weeks: [ganz.weeks[0]] };
    expect(leitstandHalten(neu, alt, { profil: "chefin", fehlerFuer: (k) => k.includes("plan:week:b") }).wert.weeks.map((w) => w.tag)).toEqual(["a", "b"]);
    expect(leitstandHalten(neu, alt, { profil: "chefin", fehlerFuer: ohne }).wert.weeks.map((w) => w.tag)).toEqual(["a"]);
  });
});

describe("quellenLesen : la porte de l'hôte", () => {
  const roh = { soll: async () => ({ soll: [1] }), regler: netz };
  const lies = (an) => quellenLesen({ profil: "chefin", heute: O.heute, leser: haltendeLeser(roh, () => null, () => an), schalter: [], karte: () => ({}), an: () => false });
  it("AUS : comme hier, aucune trace", async () => { const q = await lies(false); expect([q.soll, q.regler]).toEqual([{ soll: [1] }, null]); expect(quellenStand()).toEqual([]); });
  it("AN : même forme, mêmes valeurs, et l'état de chaque source", async () => { const q = await lauf(lies(true)); expect([q.soll, q.regler]).toEqual([{ soll: [1] }, null]); expect(quellenStand().map((x) => x.zustand).sort()).toEqual(["gelesen", "nicht_gelesen"]); });
  it("la table réelle : gelée, les mêmes noms", () => { expect(Object.isFrozen(LESER)).toBe(true); expect(Object.keys(LESER)).toHaveLength(15); });
});

describe("cas vus dans l'app montée", () => {
  it("verteilungStand() rend l'objet d'avant quand la lecture tombe : « gehalten », pas « gelesen »", async () => {
    const v = { zeilen: [1] }; await haltenLesen("verteilung", async () => v, O);
    await lauf(haltenLesen("verteilung", async () => v, O)); expect(st("verteilung").zustand).toBe("gehalten");
  });
  it("constat (wahr) et parties secondaires : magasin par magasin", () => {
    const alt = { wert: { weeks: [], wahr: { durch: { a: 1 }, ist: {} }, ersatz: [1] }, am: "2026-12-22T07:00:00.000Z" };
    const r = leitstandHalten({ weeks: [], soll: {}, historie: {}, fristen: [], lvMeldungen: [], wahr: { durch: null, ist: { b: 1 } }, ersatz: null }, alt, { profil: "chefin", fehlerFuer: () => false });
    expect(r.wert.wahr).toEqual({ durch: { a: 1 }, ist: { b: 1 } }); expect(r.wert.ersatz).toEqual([1]); expect(r.teile.map((x) => x.name)).toEqual(["Ersatz für Ausfälle", "Durchführung"]);
  });
});
