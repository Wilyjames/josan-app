// 23.12.2026 · K11 — la saisie du Wochenplan faite pendant une coupure part au retour du réseau (fix:plan_funkloch_1223).
// La vraie file, la vraie fusion ; le serveur et le réseau sont joués ici. Données inventées.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
const karte = vi.hoisted(() => ({ an: true }));
vi.mock("../../data/backendFlag.js", async (echt) => ({ ...(await echt()), schalterAn: (k) => k === "fix:plan_funkloch_1223" && karte.an }));
import { schreibFile } from "../schreibfile.js";
import { funklochNachholen, funklochStreitText, gehalteneBasis, planFunklochAnschliessen } from "../planFunkloch.js";
import { planZusammenfuehren } from "../planMerge.js";
import { packWeek, unpackWeek, emptyBlock } from "../woche.js";

const TAG = "21.12-27.12.26", klon = (x) => JSON.parse(JSON.stringify(x));
const start = () => { const b = emptyBlock(); b.titles = Array(7).fill("Halle"); b.days = b.days.map((d, i) => ({ ...d, uhrzeit: "07:00-15:00", tp: "Tor Eins", sid: "s" + i })); return unpackWeek(packWeek({ tag: TAG, monday: "2026-12-20T23:00:00.000Z", blocks: [b] })); };
const mit = (w, f) => { const x = klon(w); f(x.blocks[0].days[3]); return x; };
let server, basis, netz, konto, fehler, konflikte, dateien;
/** La porte : relit, fusionne sur la base tenue (sinon la base courante), écrit — comme writeWeekZusammengefuehrt. */
const schreiben = async (tag, w) => {
  if (!netz) throw new TypeError("Failed to fetch");
  const b = gehalteneBasis(tag) || basis, f = planZusammenfuehren(b, w, server); server = klon(f.ergebnis); basis = klon(server); konflikte.push(...f.konflikte); return { woche: server };
};
const datei = () => { const d = schreibFile({ schreiben, belegen: () => () => {}, verzoegerung: 400, aufFehler: (e) => fehler.push(e.message), vormerken: (k, w) => dateien.push(w) }); return d; };
beforeEach(() => { vi.useFakeTimers(); karte.an = true; server = start(); basis = start(); netz = true; konto = "a"; fehler = []; konflikte = []; dateien = []; planFunklochAnschliessen({ basis: () => klon(basis), konto: () => konto }); });
afterEach(() => { vi.useRealTimers(); });

describe("Wochenplan : saisie pendant une coupure", () => {
  it("part toute seule au retour, et ce qu'un collègue a écrit entre-temps reste", async () => {
    const f = datei(); netz = false; f.plane(TAG, mit(start(), (d) => { d.uhrzeit = "09:00-17:00"; })); await vi.advanceTimersByTimeAsync(1000);
    server = mit(server, (d) => { d.tp = "Tor Zwei"; }); expect(f.schreibtGerade(TAG)).toBe(true);
    netz = true; basis = klon(server);   // une relecture de fond a déplacé la base avant l'essai suivant
    await vi.advanceTimersByTimeAsync(6000);
    expect(server.blocks[0].days[3]).toMatchObject({ uhrzeit: "09:00-17:00", tp: "Tor Zwei" }); expect(f.schreibtGerade(TAG)).toBe(false); expect(gehalteneBasis(TAG)).toBe(null);
  });
  it("même champ des deux côtés : un conflit est rendu, rien n'est tranché en silence", async () => {
    const f = datei(); netz = false; f.plane(TAG, mit(start(), (d) => { d.uhrzeit = "06:00-14:00"; })); await vi.advanceTimersByTimeAsync(1000);
    server = mit(server, (d) => { d.uhrzeit = "08:00-16:00"; }); basis = klon(server); netz = true; await vi.advanceTimersByTimeAsync(6000);
    expect(konflikte.map((k) => k.meins)).toEqual(["06:00-14:00"]);
  });
  it("une saisie plus récente attend derrière, et la page qui se ferme dépose ce qui attend", async () => {
    const f = datei(); netz = false; f.plane(TAG, mit(start(), (d) => { d.uhrzeit = "09:00-17:00"; })); await vi.advanceTimersByTimeAsync(1000);
    f.spuelen(null, { letzterAtem: true }); expect(dateien).toHaveLength(1); expect(dateien[0].blocks[0].days[3].uhrzeit).toBe("09:00-17:00");
    f.plane(TAG, mit(start(), (d) => { d.uhrzeit = "09:00-17:00"; d.kunde = "Kunde Neu"; })); await vi.advanceTimersByTimeAsync(1000); netz = true; await vi.advanceTimersByTimeAsync(12000);
    expect(server.blocks[0].days[3]).toMatchObject({ uhrzeit: "09:00-17:00", kunde: "Kunde Neu" });
  });
  it("un refus du serveur ou un autre compte : jamais rejoué", async () => {
    const nein = vi.fn(async () => { const e = new Error("Keine Berechtigung"); e.code = "42501"; throw e; }), f = schreibFile({ schreiben: nein, belegen: () => () => {}, aufFehler: (e) => fehler.push(e.message) });
    f.plane(TAG, start()); await vi.advanceTimersByTimeAsync(20000); expect(nein).toHaveBeenCalledTimes(1); expect(fehler).toEqual(["Keine Berechtigung"]);
    const g = datei(); netz = false; g.plane(TAG, mit(start(), (d) => { d.uhrzeit = "09:00-17:00"; })); await vi.advanceTimersByTimeAsync(1000); konto = "b"; netz = true; await vi.advanceTimersByTimeAsync(9000);
    expect(server.blocks[0].days[3].uhrzeit).toBe("07:00-15:00");
  });
  it("clé AUS : un seul essai, la file oublie, comme hier", async () => {
    karte.an = false; const f = datei(); netz = false; f.plane(TAG, mit(start(), (d) => { d.uhrzeit = "09:00-17:00"; })); await vi.advanceTimersByTimeAsync(1000); expect(f.schreibtGerade(TAG)).toBe(false); expect(fehler).toHaveLength(1);
    netz = true; await vi.advanceTimersByTimeAsync(20000); expect(server.blocks[0].days[3].uhrzeit).toBe("07:00-15:00");
  });
});

describe("Seite während der Unterbrechung neu geladen", () => {
  const stand = {}; beforeEach(() => { for (const k of Object.keys(stand)) delete stand[k]; globalThis.localStorage = { getItem: (k) => stand[k] ?? null, setItem: (k, v) => { stand[k] = v; }, removeItem: (k) => { delete stand[k]; } }; });
  it("la saisie et sa base restent sur l'appareil, un autre compte n'y touche pas, une seule fois", async () => {
    const geholt = [], anschluss = { basis: () => klon(basis), konto: () => konto, packen: packWeek, nachholen: async (t, b, m) => { geholt.push([t, unpackWeek(b).blocks[0].days[3].uhrzeit, unpackWeek(m).blocks[0].days[3].uhrzeit]); return "gesendet"; } }; planFunklochAnschliessen(anschluss);
    const f = datei(); netz = false; f.plane(TAG, mit(start(), (d) => { d.uhrzeit = "09:00-17:00"; })); await vi.advanceTimersByTimeAsync(1000); expect(stand["v2:planung:funkloch"]).toBeTruthy();
    expect(await funklochNachholen(TAG)).toBe(null);   // cette page attend encore elle-même
    vi.resetModules(); const neu = await import("../planFunkloch.js"); neu.planFunklochAnschliessen({ ...anschluss, konto: () => "fremd" }); expect(await neu.funklochNachholen(TAG)).toBe(null);
    neu.planFunklochAnschliessen(anschluss); expect(await neu.funklochNachholen(TAG)).toBe("gesendet"); expect(await neu.funklochNachholen(TAG)).toBe(null); expect(geholt).toEqual([[TAG, "07:00-15:00", "09:00-17:00"]]);
  });
  it("même champ des deux côtés : le bandeau nomme le lieu, ma valeur et celle qui est enregistrée", () => {
    const f = planZusammenfuehren(start(), mit(start(), (d) => { d.uhrzeit = "06:00-14:00"; }), mit(start(), (d) => { d.uhrzeit = "08:00-16:00"; }));
    expect(funklochStreitText(f.ergebnis, f.konflikte)).toBe("Während der Unterbrechung hat noch jemand dieselbe Stelle geändert. Halle, Do: deine Eingabe „06:00-14:00“ wurde nicht übernommen, gespeichert ist „08:00-16:00“. Bitte im Wochenplan prüfen.");
  });
});
