// 23.12.2026 · K11 — la saisie du Wochenplan faite pendant une coupure part au retour du réseau (fix:plan_funkloch_1223).
// La vraie file, la vraie fusion ; le serveur et le réseau sont joués ici. Données inventées.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
const karte = vi.hoisted(() => ({ an: true }));
vi.mock("../../data/backendFlag.js", async (echt) => ({ ...(await echt()), schalterAn: (k) => k === "fix:plan_funkloch_1223" && karte.an }));
import { schreibFile } from "../schreibfile.js";
import { funklochBleibtText, funklochNachholen, funklochStreitText, gehalteneBasis, planFunklochAnschliessen } from "../planFunkloch.js";
import { planZusammenfuehren } from "../planMerge.js";
import { antwortUmbasieren, konflikteOffenHalten, umbasierteKonflikte, umbasierteKonflikteVerwerfen } from "../planAntwortUebernehmen.js";
import { planBestaetigungTuer, planSchreibGemeldet, tauschPlanWeiter } from "../../modules/assistent/planBestaetigt.js";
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
  it("DEUX saisies de suite, un collègue change un autre champ entre les deux : les trois restent (le chemin de l'app, antwortUmbasieren compris)", async () => {
    let f; const echt = async (tag, w) => { const r = await schreiben(tag, w); antwortUmbasieren(tag, w, r.woche, f); return r; };
    f = schreibFile({ schreiben: echt, belegen: () => () => {}, verzoegerung: 400, aufFehler: (e) => fehler.push(e.message) });
    netz = false; const eins = mit(start(), (d) => { d.uhrzeit = "09:00-17:00"; }); f.plane(TAG, eins); await vi.advanceTimersByTimeAsync(1000);
    f.plane(TAG, mit(eins, (d) => { d.kunde = "Kunde Neu"; })); await vi.advanceTimersByTimeAsync(1000);
    server = mit(server, (d) => { d.tp = "Tor Zwei"; }); netz = true; await vi.advanceTimersByTimeAsync(12000);
    expect(server.blocks[0].days[3]).toMatchObject({ uhrzeit: "09:00-17:00", kunde: "Kunde Neu", tp: "Tor Zwei" }); expect(konflikte).toEqual([]);
  });
  it("même champ des deux côtés PUIS une seconde saisie ailleurs : le choix reste ouvert, la 2e écriture sans conflit ne le referme pas", async () => {
    planFunklochAnschliessen({ basis: () => klon(basis), konto: () => konto, konflikte: konflikteOffenHalten }); umbasierteKonflikteVerwerfen(TAG); let f, panneau = [];
    f = schreibFile({ schreiben: async (tag, w) => { konflikte = []; const r = await schreiben(tag, w); antwortUmbasieren(tag, w, r.woche, f); panneau.push(umbasierteKonflikte(tag, konflikte).map((k) => k.meins)); return { ...r, konflikte }; }, belegen: () => () => {}, verzoegerung: 400 });
    netz = false; const eins = mit(start(), (d) => { d.uhrzeit = "06:00-14:00"; }); f.plane(TAG, eins); await vi.advanceTimersByTimeAsync(1000); f.plane(TAG, mit(eins, (d) => { d.kunde = "Kunde Neu"; })); await vi.advanceTimersByTimeAsync(1000);
    server = mit(server, (d) => { d.uhrzeit = "08:00-16:00"; }); netz = true; await vi.advanceTimersByTimeAsync(12000);
    expect(panneau).toEqual([["06:00-14:00"], ["06:00-14:00"]]); expect(server.blocks[0].days[3]).toMatchObject({ uhrzeit: "08:00-16:00", kunde: "Kunde Neu" }); umbasierteKonflikteVerwerfen(TAG);
  });
  it("réponse perdue après une écriture réussie : le nouvel essai ne trouve ni doublon ni conflit avec moi-même", async () => {
    let n = 0; const f = schreibFile({ schreiben: async (t, w) => { const r = await schreiben(t, w); n += 1; if (n === 1) throw new TypeError("Failed to fetch"); return r; }, belegen: () => () => {}, aufFehler: (e) => fehler.push(e.message) });
    f.plane(TAG, mit(start(), (d) => { d.uhrzeit = "09:00-17:00"; })); await vi.advanceTimersByTimeAsync(9000);
    expect(n).toBe(2); expect(konflikte).toEqual([]); expect(server.blocks).toHaveLength(1); expect(server.blocks[0].days[3].uhrzeit).toBe("09:00-17:00");
  });
  it("un bouton ou une carte qui attend la fin reprend la main dès que l'écriture n'attend plus que le réseau ; l'échange se confirme, comme hors ligne avant", async () => {
    const f = datei(), tuer = planBestaetigungTuer({ fertig: f.fertig, ausstehend: () => [] }), seit = tuer.marke(); netz = false; f.plane(TAG, mit(start(), (d) => { d.uhrzeit = "09:00-17:00"; }));
    let frei = null, karteFertig = null; f.fertig(TAG).then((x) => { frei = x; }); tuer.warten(TAG, seit).then((x) => { karteFertig = x; }); await vi.advanceTimersByTimeAsync(1500);
    expect(frei).toBe(true); expect(karteFertig.refus.code).toBe("wartet_auf_verbindung"); expect(tauschPlanWeiter(karteFertig, TAG, () => [])).toBe(true);
    netz = true; await vi.advanceTimersByTimeAsync(6000); planSchreibGemeldet(TAG, null, { gespeichert: true }); expect(await Promise.race([tuer.warten(TAG, seit), vi.advanceTimersByTimeAsync(2000).then(() => "hängt")])).toEqual({ ok: true });
  });
  it("au retour le serveur répond 503 : l'écriture attend encore ; aucune base de confiance : la saisie est déposée pour l'accord", async () => {
    let n = 0; const tuer = async (t, w) => { n += 1; if (n === 1) throw new TypeError("Failed to fetch"); if (n < 4) { const e = new Error("Service Unavailable"); e.status = 503; throw e; } return schreiben(t, w); };
    const deponiert = []; planFunklochAnschliessen({ basis: () => (basis ? klon(basis) : null), konto: () => konto, packen: packWeek, endgueltig: (e) => e.code === "42501", ohneBasis: (t, w) => deponiert.push(w.blocks[0].days[3].uhrzeit) });
    const f = schreibFile({ schreiben: tuer, belegen: () => () => {}, aufFehler: (e) => fehler.push(e.message) }); f.plane(TAG, mit(start(), (d) => { d.uhrzeit = "09:00-17:00"; })); await vi.advanceTimersByTimeAsync(60000);
    expect(server.blocks[0].days[3].uhrzeit).toBe("09:00-17:00"); basis = null; netz = false; const g = datei(); g.plane(TAG, mit(server, (d) => { d.uhrzeit = "10:00-18:00"; })); await vi.advanceTimersByTimeAsync(1000);
    expect(deponiert).toEqual(["10:00-18:00"]); expect(g.schreibtGerade(TAG)).toBe(false);
  });
  it("PANNE du serveur (5xx) dès le premier essai, réseau présent : la saisie attend, l'écran le dit, elle repart, le collègue reste", async () => {
    let krank = true; const bleibt = [], weg = [], tuer = async (t, w) => { if (krank) { const e = new Error("plan_woche_schreiben: Service Unavailable"); e.status = 503; throw e; } return schreiben(t, w); };
    planFunklochAnschliessen({ basis: () => klon(basis), konto: () => konto, packen: packWeek, endgueltig: () => false, sagen: (t, art, b, m) => bleibt.push([art, unpackWeek(m).blocks[0].days[3].uhrzeit]), erledigt: (t) => weg.push(t) });
    const f = schreibFile({ schreiben: tuer, belegen: () => () => {}, aufFehler: (e) => fehler.push(e.message) }); f.plane(TAG, mit(start(), (d) => { d.uhrzeit = "09:00-17:00"; })); await vi.advanceTimersByTimeAsync(1000);
    expect(bleibt).toEqual([["wartet", "09:00-17:00"]]); expect(f.schreibtGerade(TAG)).toBe(true); expect(fehler).toEqual([]);
    server = mit(server, (d) => { d.tp = "Tor Zwei"; }); krank = false; await vi.advanceTimersByTimeAsync(6000);
    expect(server.blocks[0].days[3]).toMatchObject({ uhrzeit: "09:00-17:00", tp: "Tor Zwei" }); expect(weg).toEqual([TAG]); expect(konflikte).toEqual([]);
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
    expect(funklochStreitText(f.ergebnis, f.konflikte)).toBe("Während der Unterbrechung hat noch jemand dieselbe Stelle geändert. Halle, Do, Uhrzeit: deine Eingabe „06:00-14:00“ wurde nicht übernommen, gespeichert ist „08:00-16:00“. Bitte im Wochenplan prüfen.");
  });
});

describe("A1 23.12 — le bandeau nomme la case et dit la croix en mots", () => {
  it("une croix RE : « RE: gesetzt », jamais « „X“ » ; retirée : « nicht gesetzt » ; une heure : « Uhrzeit »", () => {
    const b = start(), re = mit(b, (d) => { d.re = "X"; });
    expect(funklochBleibtText("wartet", b, re)).toContain("(Halle, Do, RE: gesetzt)");
    expect(funklochBleibtText("wartet", re, b)).toContain("(Halle, Do, RE: nicht gesetzt)");
    expect(funklochBleibtText("wartet", b, mit(b, (d) => { d.uhrzeit = "06:00-14:00"; }))).toContain("(Halle, Do, Uhrzeit: „06:00-14:00“)");
  });
});
