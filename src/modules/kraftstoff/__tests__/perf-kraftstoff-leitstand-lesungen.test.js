// ============================================================
//  K4-PERF-KRAFTSTOFF · 30.10.2026 — « Die App ist immer noch sehr langsam:
//  Kraftstoff » (Inhaber, Koordinator #43). Bank für die LESUNGEN des
//  Kraftstoff-Leitstands, Team-Modus, Host-Doppel mit Laufzeit.
//
//  GEMESSENE URSACHEN (Basis r363 `ad11ace5f`) :
//   (a) `leitstand`, `fahrzeuge` und `lohnabzuege` sind REINE Lesungen, liefen
//       aber durch die SCHREIB-Warteschlange von `state:fuelreq`
//       (`seriellesRepository`, `nurLesen` ohne sie). Folge : beim Öffnen wartet
//       `fahrzeuge` auf die volle Lesung von `leitstand` (eine Welle mehr), und
//       jede Lesung des Leitstands wartet hinter einem laufenden Schreiben.
//   (b) Beim Öffnen fragen `leitstand`, `verbrauchRegeln` und `doppelVersuche`
//       im selben Takt je für sich die GANZE Clef `state:fuelreq` an (Staging :
//       131 844 B, 56 Anfragen) : drei volle Lesungen statt einer, und nach
//       jeder Invalidierung von ["kraftstoff"] drei Versionsköpfe statt einem.
//
//  Fälle :
//   ① kalt öffnen : genau 1 volle Lesung von `state:fuelreq` (ROT : 3) ;
//   ② kalt öffnen : `fahrzeuge` startet, bevor `state:fuelreq` zurück ist —
//      eine Welle (ROT : zwei Wellen, `fuhrpark` erst nach `fuelreq`) ;
//   ③ warm (nach der ersten Lesung, wie nach einer Invalidierung) : 1 Kopf
//      auf `state:fuelreq`, 0 volle Lesungen (ROT : 3 Köpfe) ;
//   ④ ein laufendes Schreiben hält die Lesung des Leitstands nicht auf
//      (ROT : `leitstand` wartet das Schreiben ab) ;
//   ⑤ Verhalten gleich : dieselben Daten wie die Einzellesung ; ist die
//      Lesung zurück, liest die nächste neu (geteilt wird nur IM FLUG) ;
//   ⑥ Schreibwege bleiben in der Schlange (die Reihenfolge der Schreibungen) ;
//   ⑦ (K4-ROT 30.10) Lesung → Schreiben → Lesung sieht das Schreiben, Team
//      und Poste seul ; ⑦c ein Schreiben, das während einer laufenden Lesung
//      BEGINNT, wird von ihr nicht verdeckt ;
//   ⑧ ein Schreibweg liest nie die geteilte Lesung (fängt die Mutation
//      « aufrechnungFreischalten liest über fuelreqGeteilt »).
//  Bewusster Rest : eine reine Lesung, die startet, während eine andere reine
//  Lesung fliegt, bekommt deren Stand — höchstens eine Rundreise alt, nie älter
//  als ein eigenes Schreiben ; fremde Schreibungen meldet ohnehin die Echtzeit.
//  Alle Daten erfunden ; Größe nach Staging (nur Zähler/Bytes gelesen).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const LATENZ_MS = 40;

// Erfundene Welt in der Größe von Staging (30.10.2026, nur Zähler gelesen) :
// 56 Anfragen, 36 Transaktionen, 58 Belege, 12 Bewegungen, 6 Lohnabzüge,
// 2 Belegverluste — ≈ 132 kB.
function fuelreqWelt(faktor = 1) {
  const anfragen = []; const transaktionen = []; const belege = []; const bewegungen = [];
  for (let i = 0; i < 56 * faktor; i++) {
    anfragen.push({ id: `a${i}`, maId: `ma${i % 14}`, name: `Person ${i % 14} (erfunden)`, status: i % 3 ? "angenommen" : "eingereicht",
      betragVorschlag: 40 + (i % 7), createdAt: `2026-10-${String(1 + (i % 28)).padStart(2, "0")}T08:00:00Z`,
      schichtId: `w2026-43_b${i % 4}_t${i % 5}_p0`, notiz: "x".repeat(400) });
    if (i % 3) transaktionen.push({ id: `t${i}`, anfrageId: `a${i}`, betrag: 40, createdAt: "2026-10-02T09:00:00Z" });
  }
  for (let i = 0; i < 58 * faktor; i++)
    belege.push({ id: `b${i}`, transaktionId: `t${i}`, status: i % 2 ? "eingereicht" : "fehlt", betrag: 39.5,
      ocrText: "OCR ".repeat(300), createdAt: "2026-10-03T10:00:00Z" });
  for (let i = 0; i < 12 * faktor; i++) bewegungen.push({ id: `bw${i}`, maId: `ma${i % 14}`, betrag: -2, createdAt: "2026-10-04T10:00:00Z" });
  return { anfragen, transaktionen, belege, bewegungen, chats: [], rueckzahlungen: [],
    lohnabzuege: [{ id: "l1", maId: "ma1", monat: "2026-10", createdAt: "2026-10-05" }], belegverluste: [], konten: { ma1: { aufrechnung: true } },
    verbrauchRegeln: { schwelleProzent: 25 } };
}
const fuhrparkWelt = () => ({ fahrzeuge: [{ id: "fz-1", kennzeichen: "X-1 (erfunden)", verbrauch: 8 }], einstellungen: {} });

function hostWelt() {
  const lager = new Map(); const versionen = new Map(); const spur = []; let uhr = 0;
  const neuAm = () => new Date(Date.UTC(2026, 9, 30, 12, 0, uhr++)).toISOString();
  const setzen = (k, v) => { lager.set(k, typeof v === "string" ? v : JSON.stringify(v)); versionen.set(k, { v: (versionen.get(k)?.v || 0) + 1, am: neuAm() }); };
  const warte = () => (welt && welt.sofort ? Promise.resolve() : new Promise((r) => setTimeout(r, LATENZ_MS)));   // `sofort` : un hôte sans latence (tout en microtâches)
  const host = {
    async get(k) { spur.push(`start:get:${k}`); const foto = lager.has(k) ? { value: lager.get(k), ...versionen.get(k) } : null; if (k === "state:fuelreq" && welt && welt.halte) { const h = welt.halte; welt.halte = null; await h; } await warte(); spur.push(`ende:get:${k}`);   // le serveur répond l'état du DÉPART de la requête ; `halte` retient UNE lecture, au geste près   // `halte` : retient UNE lecture, au geste près (pas d'horloge)
      if (!foto) return null; return { value: foto.value, version: foto.v, am: foto.am, da: true }; },
    async kopf(k) { spur.push(`start:kopf:${k}`); await warte(); spur.push(`ende:kopf:${k}`);
      if (!lager.has(k)) return { version: null, am: null, da: false }; const s = versionen.get(k); return { version: s.v, am: s.am, da: true }; },
    async set(k, v) { spur.push(`set:${k}`); if (welt && welt.halteSet) { const h = welt.halteSet; welt.halteSet = null; await h; } await warte(); setzen(k, v); return { version: versionen.get(k).v }; },
    subscribe() { return () => {}; },
    sitzungBeenden() {},
  };
  return { host, spur, setzen, lager };
}

const lagerVon = (m) => ({ getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) });
let welt, S, K;
async function laden({ lokal = false } = {}) {
  welt = hostWelt();
  welt.setzen("state:fuelreq", fuelreqWelt());
  welt.setzen("state:fuhrpark", fuhrparkWelt());
  vi.stubGlobal("window", {});
  vi.stubGlobal("localStorage", lagerVon(new Map()));
  vi.stubGlobal("sessionStorage", lagerVon(new Map()));
  vi.resetModules();
  S = await import("../../../lib/storage.js");
  K = await import("../repository.js");
  S.setDemo(false); if (!lokal) window.storage = welt.host;
  else await S.sSet("state:fuelreq", fuelreqWelt());   // poste seul : localStorage
}
// Une lecture de state:fuelreq tenue « en vol » jusqu'à `oeffnen()` ; `sicher`
// l'ouvre de toute façon après 300 ms, pour qu'une mutation qui s'y accroche
// échoue sur son assertion au lieu de pendre.
function tor() { let oeffnen; const p = new Promise((r) => { oeffnen = r; }); const t = setTimeout(oeffnen, 300); return { p, oeffnen: () => { clearTimeout(t); oeffnen(); } }; }
const bisGestartet = async () => { for (let i = 0; i < 200 && !welt.spur.includes("start:get:state:fuelreq"); i++) await new Promise((r) => setTimeout(r, 0)); };
const zaehle = (art, key) => welt.spur.filter((x) => x === `start:${art}:${key}`).length;
// Was TanStack im selben Takt startet, wenn der Leitstand aufgeht (useLeitstand,
// useFahrzeuge, VERBRAUCH_REGELN_QK, DOPPELVERSUCHE_QK).
const oeffnen = () => Promise.all([K.kraftstoffRepository.leitstand(), K.kraftstoffRepository.fahrzeuge(),
  K.kraftstoffRepository.verbrauchRegeln(), K.kraftstoffRepository.doppelVersuche()]);

beforeEach(async () => {
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
  await laden();
}, 90_000);   // l'import de storage.js + repository.js sous charge (machine partagée)
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

describe("K4-PERF-KRAFTSTOFF — Lesungen des Leitstands", { timeout: 90_000 }, () => {
  it("① kalt öffnen : genau eine volle Lesung von state:fuelreq", async () => {
    const [lt, , regeln] = await oeffnen();
    expect(lt.anfragen.length).toBe(56);
    expect(regeln.schwelleProzent).toBe(25);
    expect(zaehle("get", "state:fuelreq")).toBe(1);
  });

  it("② kalt öffnen : der Fuhrpark wartet nicht auf state:fuelreq (eine Welle)", async () => {
    await oeffnen();
    const i = (x) => welt.spur.indexOf(x);
    expect(i("start:get:state:fuhrpark")).toBeGreaterThanOrEqual(0);
    expect(i("start:get:state:fuhrpark")).toBeLessThan(i("ende:get:state:fuelreq"));
  });

  it("③ warm (wie nach einer Invalidierung) : ein Kopf, keine volle Lesung", async () => {
    await oeffnen();
    welt.spur.length = 0;
    const [lt] = await oeffnen();
    expect(lt.anfragen.length).toBe(56);
    expect(zaehle("get", "state:fuelreq")).toBe(0);
    expect(zaehle("kopf", "state:fuelreq")).toBe(1);
  });

  it("④ ein laufendes Schreiben hält die Lesung des Leitstands nicht auf", async () => {
    let freigeben; const schreiben = S.sSeriell("state:fuelreq", () => new Promise((r) => { freigeben = r; }));
    const reihenfolge = [];
    const lesen = K.kraftstoffRepository.leitstand().then((lt) => { reihenfolge.push("gelesen"); return lt; });
    const fz = K.kraftstoffRepository.fahrzeuge().then(() => reihenfolge.push("fahrzeuge"));
    await new Promise((r) => setTimeout(r, LATENZ_MS * 4));
    reihenfolge.push("schreiben-fertig"); freigeben(); await schreiben;
    await Promise.all([lesen, fz]);
    expect(reihenfolge.indexOf("gelesen")).toBeLessThan(reihenfolge.indexOf("schreiben-fertig"));
    expect(reihenfolge.indexOf("fahrzeuge")).toBeLessThan(reihenfolge.indexOf("schreiben-fertig"));
  });

  it("⑤ Verhalten gleich : dieselben Daten, und ein späterer Takt liest neu", async () => {
    const [geteilt] = await oeffnen();
    const einzeln = await K.kraftstoffRepository.leitstand();
    expect(geteilt).toEqual(einzeln);
    // Partager vaut seulement PENDANT le vol : rendue, la lecture est oubliée.
    await K.kraftstoffRepository.leitstand();
    const neu = fuelreqWelt(); neu.anfragen = neu.anfragen.slice(0, 3); welt.setzen("state:fuelreq", neu);
    expect((await K.kraftstoffRepository.leitstand()).anfragen.length).toBe(3);
    // Die geteilte Lesung gibt jedem Aufrufer seine eigene Liste.
    const [a, b] = await Promise.all([K.kraftstoffRepository.uebersicht("ma1"), K.kraftstoffRepository.uebersicht("ma1")]);
    expect(a).toEqual(b);
    expect(a.anfragen).not.toBe(b.anfragen);
  });

  it("⑥ Schreibwege bleiben in der Schlange", async () => {
    const reihenfolge = [];
    let freigeben; const schreiben = S.sSeriell("state:fuelreq", () => new Promise((r) => { freigeben = r; }));
    const zweites = K.kraftstoffRepository.aufrechnungFreischalten({ maId: "ma2", an: true })
      .then(() => reihenfolge.push("zweites"), () => reihenfolge.push("zweites"));
    await new Promise((r) => setTimeout(r, LATENZ_MS * 3));
    reihenfolge.push("erstes"); freigeben(); await schreiben; await zweites;
    expect(reihenfolge).toEqual(["erstes", "zweites"]);
  });

  // 30.10.2026 · K4-ROT (Prüfer) : la lecture partagée était gardée jusqu'au
  // `setTimeout 0` suivant — une chaîne écriture → lecture finie avant lui
  // relisait l'état d'AVANT l'écriture.
  it("⑦ Lesung → Schreiben → Lesung sieht das Schreiben (Team, Host ohne Latenz)", async () => {
    welt.sofort = true;
    expect((await K.kraftstoffRepository.leitstand()).konten.ma2).toBeUndefined();
    await K.kraftstoffRepository.aufrechnungFreischalten({ maId: "ma2", an: true });
    expect((await K.kraftstoffRepository.leitstand()).konten.ma2.aufrechnungFreigeschaltet).toBe(true);
    await K.kraftstoffRepository.aufrechnungFreischalten({ maId: "ma2", an: false });
    expect((await K.kraftstoffRepository.uebersicht("ma2")).anfragen.length).toBeGreaterThan(0);
    expect((await K.kraftstoffRepository.leitstand()).konten.ma2.aufrechnungFreigeschaltet).toBe(false);
  });

  it("⑦b Lesung → Schreiben → Lesung sieht das Schreiben (Poste seul, localStorage)", async () => {
    await laden({ lokal: true });
    expect((await K.kraftstoffRepository.leitstand()).konten.ma2).toBeUndefined();
    await K.kraftstoffRepository.aufrechnungFreischalten({ maId: "ma2", an: true });
    expect((await K.kraftstoffRepository.leitstand()).konten.ma2.aufrechnungFreigeschaltet).toBe(true);
  });

  it("⑦c ein Schreiben, das während einer laufenden Lesung BEGINNT, wird nicht von ihr verdeckt", async () => {
    // L'ordre est tenu par deux portes, pas par l'horloge : A retient la
    // lecture partie AVANT l'écriture, B retient l'écriture elle-même.
    const a = tor(); welt.halte = a.p;
    const alt = K.kraftstoffRepository.leitstand(); await bisGestartet();
    const b = tor(); welt.halteSet = b.p;
    const neu = fuelreqWelt(); neu.konten = { ma7: { aufrechnungFreigeschaltet: true } };
    const schreiben = S.sSet("state:fuelreq", neu);   // commencée, pas finie
    const danach = K.kraftstoffRepository.leitstand();   // partie APRÈS le début de l'écriture
    await new Promise((r) => setTimeout(r, LATENZ_MS * 3));
    b.oeffnen(); await schreiben;   // l'écriture finit…
    a.oeffnen(); await alt;          // …puis revient la lecture d'avant, avec l'état d'avant
    expect((await danach).konten.ma7).toEqual({ aufrechnungFreigeschaltet: true });
  });

  it("⑧ ein Schreibweg liest nie die geteilte Lesung (er entscheidet auf dem frischen Stand)", async () => {
    const t = tor(); welt.halte = t.p;
    const laufend = K.kraftstoffRepository.leitstand(); await bisGestartet();
    const fremd = JSON.parse(welt.lager.get("state:fuelreq")); fremd.konten = { ...fremd.konten, ma2: { aufrechnungFreigeschaltet: true } };
    welt.setzen("state:fuelreq", fremd);   // un autre appareil a déjà ouvert l'Aufrechnung, pendant la lecture
    const r = await K.kraftstoffRepository.aufrechnungFreischalten({ maId: "ma2", an: true });
    t.oeffnen(); await laufend;
    expect(r.aufrechnungFreigeschaltet).toBe(true);
    expect(welt.spur.filter((x) => x === "set:state:fuelreq").length, "le même état reposé n'est pas une nouvelle décision").toBe(0);
  });
});
