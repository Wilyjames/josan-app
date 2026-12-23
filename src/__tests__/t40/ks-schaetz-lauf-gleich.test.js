// ============================================================
//  T40 · #6 — ÉGALITÉ ÉCRAN = SERVEUR (M2.t-serveur, 12.11.2026). DONNÉES INVENTÉES. Aucun navigateur.
//  Le VRAI composant VerbrauchAlarm (VerbrauchWoche.jsx) et le VRAI hook useVerbrauchsWochen (hooks.js) tournent
//  comme des fonctions : React est réduit à ses effets immédiats (useMemo / useState / useEffect), useQuery sert
//  les données du monde inventé. On capte le lot que l'écran envoie (notificationsRepository.sendeAlle) et les
//  balayages (raeumeAuf), puis on fait tourner schaetzLauf (kraftstoff/schaetzLauf.js) sur le MÊME monde :
//   ① dépassement : même lot de cloches (id, destinataire, titre, texte), mêmes semaines balayées, mêmes soll ;
//   ② sous le seuil : aucune cloche des deux côtés, mêmes semaines balayées (soll vide) ;
//   ③ semaines dans le désordre, jour hors de toute semaine, Unterkunft illisible, matrice vide, règles avec
//     seuil et Weg-Toleranz : égalité dans chaque cas ;
//   ④ une source illisible (règles) : l'écran n'émet RIEN, et schaetzLauf rend bereit:false sans lot ;
//   ⑤ schaetzLauf n'importe que verbrauchSchaetzung.js et wegToleranz.js (aucune règle recopiée).
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import fs from "node:fs";

const W = { daten: new Map(), fehler: new Set() };
vi.mock("react", async (orig) => {
  const r = await orig();
  const useMemo = (f) => f();
  const useState = (i) => [typeof i === "function" ? i() : i, () => {}];
  const useEffect = (f) => { f(); };
  const useSyncExternalStore = (_, lesen) => lesen();   // 23.12 : la porte des automates (lib/automatikTor.js)
  return { ...r, default: { ...r.default, useMemo, useState, useEffect, useSyncExternalStore }, useMemo, useState, useEffect, useSyncExternalStore };
});
vi.mock("@tanstack/react-query", async (orig) => {
  const r = await orig();
  return { ...r, useQuery: ({ queryKey, enabled = true }) => {
    const k = JSON.stringify(queryKey);
    if (!enabled) return { data: undefined, isSuccess: false, isError: false, isLoading: false };
    if (W.fehler.has(k)) return { data: undefined, isSuccess: false, isError: true, isLoading: false };
    return { data: W.daten.get(k), isSuccess: true, isError: false, isLoading: false };
  } };
});
const gesendet = [], geraeumt = [];
vi.mock("../../modules/notifications/repository.js", async (orig) => {
  const r = await orig();
  return { ...r, notificationsRepository: { ...r.notificationsRepository,
    sendeAlle: async (lot) => { gesendet.push(...lot); return lot.length; },
    raeumeAuf: async (a) => { geraeumt.push(a); return 0; } } };
});

const { VerbrauchAlarm } = await import("../../modules/kraftstoff/components/VerbrauchWoche.jsx");
const { schaetzLauf } = await import("../../modules/kraftstoff/schaetzLauf.js");
const { DISTANZ_QK } = await import("../../modules/einsatzsteuerung/repository.js");
const { UNTERKUNFT_QK } = await import("../../modules/unterkunft/repository.js");
const { VERBRAUCH_REGELN_QK } = await import("../../modules/kraftstoff/hooks.js");
const { matrixSchreiben, MATRIX_ART, LAGE } = await import("../../modules/einsatzsteuerung/logic.js");

const MA = [{ id: "ma-1", name: "Anna Fahrer", start: "Hauptstr. 1, 67346 Speyer" }, { id: "ma-2", name: "Bert Zwei", start: "Ringstr. 2, 68159 Mannheim" }];
const BAU = "Bahnhofstr. 5, 76131 Karlsruhe";
const tagX = (maId, name) => ({ gemeldet: name, maId, auto: "X", funktion: "SAKRA" });
const woche = (tag, monday) => ({ tag, monday, blocks: [{ titles: ["Karlsruhe Hbf", "", "", "", "", "", ""], addr: BAU,
  days: [{ uhrzeit: "06:00-14:00", status: "Erfolgreich" }, { uhrzeit: "06:00-14:00", status: "Erfolgreich" }, {}, {}, {}, {}, {}],
  pers: [{ perDay: [tagX("ma-1", "Anna Fahrer"), tagX("ma-1", "Anna Fahrer"), {}, {}, {}, {}, {}] }, { perDay: [tagX("ma-2", "Bert Zwei"), {}, {}, {}, {}, {}, {}] }] }] });
const WEEKS = [woche("KW46-2026", "2026-11-09"), woche("KW44-2026", "2026-10-26"), woche("KW45-2026", "2026-11-02")];   // dans le désordre
const MATRIX = matrixSchreiben(matrixSchreiben({}, { art: MATRIX_ART.MA_BAU, von: MA[0].start, nach: BAU }, { km: 50, lage: LAGE.BERECHNET || "berechnet", quelle: "test", am: "2026-10-01" }),
  { art: MATRIX_ART.MA_BAU, von: MA[1].start, nach: BAU }, { km: 70, lage: LAGE.BERECHNET || "berechnet", quelle: "test", am: "2026-10-01" });
const FZ = [{ id: "fz-1", kennzeichen: "SP-JS 1", mitarbeiterId: "ma-1", verbrauch: 6 }, { id: "fz-2", kennzeichen: "MA-JS 2", mitarbeiterId: "ma-2", verbrauch: 8 }];
const anfrage = (id, maId, name, schichtId, betrag) => ({ id, maId, name, status: "angenommen", schichtId, betragFreigegeben: betrag });

function welt({ anfragen, regeln = { schwelleProzent: 20, wegToleranzProzent: 5 }, matrix = MATRIX, uk = [], ukFehler = false, regelnFehler = false, weeks = WEEKS }) {
  const anwenden = () => {   // le monde de l'ÉCRAN, posé au moment de SON tour (jamais à la construction)
    W.daten.clear(); W.fehler.clear();
    W.daten.set(JSON.stringify(DISTANZ_QK), matrix);
    W.daten.set(JSON.stringify(UNTERKUNFT_QK), uk);
    W.daten.set(JSON.stringify(VERBRAUCH_REGELN_QK), regeln);
    W.daten.set(JSON.stringify(["kraftstoff", "fahrzeuge"]), FZ);
    if (ukFehler) W.fehler.add(JSON.stringify(UNTERKUNFT_QK));
    if (regelnFehler) W.fehler.add(JSON.stringify(VERBRAUCH_REGELN_QK));
  };
  const props = { lt: { anfragen }, weeks, mitarbeiter: MA, preisEurL: 2 };
  const quellen = {
    weeks: async () => weeks, mitarbeiter: async () => MA, preisEurL: async () => 2, anfragen: async () => anfragen,
    matrix: async () => matrix, fahrzeuge: async () => FZ,
    unterkuenfte: async () => { if (ukFehler) throw new Error("uk"); return uk; },
    regeln: async () => { if (regelnFehler) throw new Error("regeln"); return regeln; },
  };
  return { props, quellen, anwenden };
}
/** La porte de l'écran (waechterTor) tourne en asynchrone : attendre que plus rien n'arrive (400 ms de calme
 *  après le dernier envoi ou balayage) — sinon l'envoi d'un cas tomberait dans le suivant. */
async function ruhig() {
  let n = -1, stabil = 0;
  for (let i = 0; i < 200 && stabil < 40; i++) {
    await new Promise((r) => setTimeout(r, 10));
    const m = gesendet.length + geraeumt.length;
    stabil = m === n ? stabil + 1 : 0; n = m;
  }
}
async function beideSeiten(w, heute) {
  gesendet.length = 0; geraeumt.length = 0;
  vi.setSystemTime(new Date(`${heute}T10:00:00Z`));
  w.anwenden();
  VerbrauchAlarm(w.props);
  await ruhig();
  const server = await schaetzLauf({ quellen: w.quellen, heuteIsoTag: heute });
  return { ecran: { lot: [...gesendet], jeWoche: geraeumt.map((g) => ({ praefix: g.praefix, sollIds: g.sollIds })) }, server };
}
const vergleich = (e, s) => {
  expect(s.lot).toEqual(e.lot);
  expect(s.jeWoche.map((w) => ({ praefix: w.praefix, sollIds: w.sollIds }))).toEqual(e.jeWoche);
};

beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); });
afterEach(() => { vi.useRealTimers(); });

describe("T40 · schaetzLauf = VerbrauchAlarm", () => {
  it("① dépassement : même lot, mêmes semaines, mêmes soll", async () => {
    const w = welt({ anfragen: [anfrage("a1", "ma-1", "Anna Fahrer", "KW46-2026_0_0_0", 90), anfrage("a2", "ma-2", "Bert Zwei", "KW45-2026_0_1_0", 80)] });
    const { ecran, server } = await beideSeiten(w, "2026-11-10");
    expect(server.bereit).toBe(true);
    expect(server.wochen).toEqual(["KW45-2026", "KW46-2026"]);
    expect(ecran.lot.length).toBeGreaterThan(0);
    vergleich(ecran, server);
  });

  it("② sous le seuil : rien des deux côtés, mêmes semaines balayées", async () => {
    const w = welt({ anfragen: [anfrage("a1", "ma-1", "Anna Fahrer", "KW46-2026_0_0_0", 10)] });
    const { ecran, server } = await beideSeiten(w, "2026-11-10");
    expect(ecran.lot).toEqual([]);
    expect(ecran.jeWoche.length).toBe(2);
    vergleich(ecran, server);
  });

  it("③ cas de bord : jour hors semaines, Unterkunft illisible, matrice vide, autres règles", async () => {
    const A = [anfrage("a1", "ma-1", "Anna Fahrer", "KW46-2026_0_0_0", 90), anfrage("a3", "ma-1", "Anna Fahrer", "KW44-2026_0_0_0", 70)];
    let mitGlocke = 0;
    for (const [w, heute] of [
      [welt({ anfragen: A }), "2026-12-24"],                                             // hors de toute semaine
      [welt({ anfragen: A }), "2026-10-27"],                                             // première semaine : pas de précédente
      [welt({ anfragen: A, ukFehler: true }), "2026-11-10"],
      [welt({ anfragen: A, matrix: null }), "2026-11-10"],
      [welt({ anfragen: A, regeln: { schwelleProzent: 5, wegToleranzProzent: 0 } }), "2026-11-10"],
      [welt({ anfragen: A, regeln: {} }), "2026-11-03"],
    ]) {
      const { ecran, server } = await beideSeiten(w, heute);
      expect(server.bereit, heute).toBe(true);
      vergleich(ecran, server);
      mitGlocke += ecran.lot.length ? 1 : 0;
    }
    expect(mitGlocke).toBeGreaterThanOrEqual(4);   // des cas qui SONNENT, pas seulement des silences égaux
  });

  it("④ une source illisible : l'écran n'émet rien, schaetzLauf rend bereit:false sans lot", async () => {
    const w = welt({ anfragen: [anfrage("a1", "ma-1", "Anna Fahrer", "KW46-2026_0_0_0", 90)], regelnFehler: true });
    const { ecran, server } = await beideSeiten(w, "2026-11-10");
    expect(ecran).toEqual({ lot: [], jeWoche: [] });
    expect(server).toEqual({ bereit: false, fehlt: ["regeln"], lot: [], jeWoche: [], ohneId: 0 });
    const ohne = welt({ anfragen: null });
    expect(await schaetzLauf({ quellen: ohne.quellen, heuteIsoTag: "2026-11-10" })).toMatchObject({ bereit: false, fehlt: ["anfragen"], lot: [] });
  });

  it("⑤ aucune règle recopiée : schaetzLauf n'importe que verbrauchSchaetzung.js et wegToleranz.js", () => {
    const src = fs.readFileSync("src/modules/kraftstoff/schaetzLauf.js", "utf8");
    expect([...src.matchAll(/^import .* from "([^"]+)";$/gm)].map((m) => m[1])).toEqual(["./verbrauchSchaetzung.js", "./wegToleranz.js"]);
    expect(src).not.toMatch(/ueberSchwelle|abweichungPz|schwelle\s*\*/);
  });
});
