// ============================================================
//  M3 vague 3 · F1 point 4 (30.11.2026) · C25 — une SECONDE demande de Verfügbarkeit pour le même jour arrive.
//  Sous glocke:keine_auferstehung_1064 (AN en prod), une cloche retirée n'est plus réécrite à l'identique : avec
//  l'id fixe `assistent:verfuegbarkeit:<maId>:<datum>`, la 2e demande (la 1re retirée par la réponse) et la 2e
//  réponse n'arrivaient jamais. L'instant de la demande entre dans l'id (faktenraum.js, verfuegbarkeitAntwort.js).
//   ① deux questions sur le même jour, à deux instants → deux ids distincts (ROUGE sur la base : le même) ;
//      la même question rendue deux fois → le même id (un double clic ne double rien) ;
//   ② la réponse retire TOUTES les demandes ouvertes du jour (l'id d'avant compris) et porte l'instant de la plus
//      récente ; une 2e demande après la réponse → une 2e réponse, d'id distinct (ROUGE sur la base : « ohne_anfrage ») ;
//   ③ la demande d'un autre jour ne bouge pas.
//  Monde inventé (aucun vrai nom).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { frageStellen } from "../../lib/assistent/faktenraum.js";
import { welt, EINSATZLEITUNG, FRAGE_1 } from "../../lib/assistent/__tests__/s8-welt.js";
import { MEM, setDemo } from "../../lib/storage.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { _resetDemo, notificationsRepository } from "../../modules/notifications/repository.js";
import { verfuegbarkeitBeantwortet } from "../../lib/assistent/verfuegbarkeitAntwort.js";

const FENSTER = "assistent:verfuegbarkeit_fenster_1130", ANTWORT = "assistent:verfuegbarkeit_antwort_glocke_1130";
const fragen = (jetzt) => frageStellen(FRAGE_1.de, EINSATZLEITUNG, { ...welt(), jetzt: new Date(jetzt) }).antwort.gesten.find((g) => g.id === "fragen");
const MA = "ma-lea", NAME = "Lea Muster", DATUM = "2026-12-03";
const anfrage = (id, datum = DATUM) => ({ id, an: "ma:" + MA, typ: "verfuegbarkeit_anfrage", prioritaet: "info", titel: "Verfügbarkeit angefragt",
  text: "Die Disposition fragt, ob du an diesem Tag arbeiten kannst.", stuecke: { datum }, ziel: { tab: "profil" } });
const maGlocken = async () => (await notificationsRepository.list({ art: "ma", id: MA })).filter((n) => n && n.typ === "verfuegbarkeit_anfrage").map((n) => n.id).sort();
const dispoGlocken = async () => (await notificationsRepository.list({ art: "dispo", drole: "einsatzleiter" }))
  .filter((n) => n && n.typ === "verfuegbarkeit_beantwortet").map((n) => n.id).sort();

afterEach(() => { _readFromFuerBank(null); setDemo(false); });

describe("F1 · 4 ① — l'instant de la demande dans l'id", () => {
  it("deux questions sur le même jour à deux instants : deux ids ; la même question : le même id", () => {
    _readFromFuerBank({ [FENSTER]: "an" });
    const a = fragen("2026-09-25T10:00:00Z"), b = fragen("2026-09-26T08:00:00Z"), a2 = fragen("2026-09-25T10:00:00Z");
    expect(a.meldung.id).not.toBe(b.meldung.id);
    expect(a.meldung.id).toBe(a2.meldung.id);
    expect(a.meldung.id).toBe(`assistent:verfuegbarkeit:ma-malik:${a.meldung.stuecke.datum}:${Date.parse("2026-09-25T10:00:00Z")}`);
    expect(b.meldung.id.startsWith(`assistent:verfuegbarkeit:ma-malik:${b.meldung.stuecke.datum}:`)).toBe(true);
  });
});

describe("F1 · 4 ② — la réponse retire les demandes du jour, une 2e demande a sa 2e réponse", () => {
  beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; _resetDemo(); _readFromFuerBank({ [ANTWORT]: "an" }); });

  it("demandes ouvertes (id d'avant + deux instants) : toutes retirées, la réponse porte l'instant le plus récent", async () => {
    const basis = `assistent:verfuegbarkeit:${MA}:${DATUM}`;
    await notificationsRepository.sende(anfrage(basis));
    await notificationsRepository.sende(anfrage(basis + ":1764000000000"));
    await notificationsRepository.sende(anfrage(basis + ":999"));
    await notificationsRepository.sende(anfrage(`assistent:verfuegbarkeit:${MA}:2026-12-04:5`, "2026-12-04"));   // ③ un autre jour
    const r = await verfuegbarkeitBeantwortet({ maId: MA, name: NAME, datum: DATUM });
    expect(r).toEqual({ lauf: "gesendet", id: `assistent:verfuegbarkeit-antwort:${MA}:${DATUM}:1764000000000` });
    expect(await maGlocken()).toEqual([`assistent:verfuegbarkeit:${MA}:2026-12-04:5`]);
    expect(await dispoGlocken()).toEqual([`assistent:verfuegbarkeit-antwort:${MA}:${DATUM}:1764000000000`]);
  });

  it("une 2e demande après la réponse : une 2e réponse, d'id distinct ; un clic sans demande ne pose rien", async () => {
    const basis = `assistent:verfuegbarkeit:${MA}:${DATUM}`;
    await notificationsRepository.sende(anfrage(basis + ":100"));
    expect((await verfuegbarkeitBeantwortet({ maId: MA, name: NAME, datum: DATUM })).lauf).toBe("gesendet");
    expect((await verfuegbarkeitBeantwortet({ maId: MA, name: NAME, datum: DATUM })).lauf).toBe("ohne_anfrage");
    await notificationsRepository.sende(anfrage(basis + ":200"));
    const r2 = await verfuegbarkeitBeantwortet({ maId: MA, name: NAME, datum: DATUM });
    expect(r2.lauf).toBe("gesendet");
    expect(await dispoGlocken()).toEqual([`assistent:verfuegbarkeit-antwort:${MA}:${DATUM}:100`, `assistent:verfuegbarkeit-antwort:${MA}:${DATUM}:200`]);
    expect(await maGlocken()).toEqual([]);
  });

  it("une porte sans relecture (raeumeAuf absent) : l'id d'avant se retire comme hier", async () => {
    const weg = [], gesendet = [];
    const repo = { zurueckziehen: async (id) => { weg.push(id); return { entfernt: 1 }; }, sende: async (m) => { gesendet.push(m.id); return m; } };
    expect((await verfuegbarkeitBeantwortet({ maId: MA, name: NAME, datum: DATUM, repo })).lauf).toBe("gesendet");
    expect(weg).toEqual([`assistent:verfuegbarkeit:${MA}:${DATUM}`]);
    expect(gesendet).toEqual([`assistent:verfuegbarkeit-antwort:${MA}:${DATUM}`]);
  });
});
