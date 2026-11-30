// ============================================================
//  M3 · LOT L2 · VAGUE 2 (30.11.2026) · C09 — la suite d'une Nachmeldung / Reklamation accordée.
//   ① AUS (zeit:meldung_folge_1130 absent) : la décision ne pose aucune tâche ; la sentinelle ne lit rien
//   ② AN : Nachmeldung genehmigt → tâche dispo:einsatzleiter (lien vers la semaine) ; Reklamation → dispo:lohn
//      (späte Korrektur si le mois est clos) ; retirer l'accord retire la tâche — par la suite UNIQUE
//      de la décision (abwesenheit/wirkung.js#abwesenheitWirkung)
//   ③ « erledigt » seulement si l'Ist (Nachmeldung) ou une correction POSTÉRIEURE à l'accord (Reklamation)
//      existe au Zeitbefund du jour de CETTE personne ; jamais déduit du plan
//   ④ la sentinelle : seul le profil qui porte la suite agit ; la porte marque `folge.erledigtAm` (le statut
//      reste « genehmigt »), relit l'état frais, trace au Verlauf ; la tâche est retirée ; le MA lit « erledigt »
//   ⑤ AUCUNE écriture d'Ist ni de Zeitbefund (le module n'importe aucune porte de la Zeiterfassung)
//  Données inventées.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import fs from "node:fs";

const M = vi.hoisted(() => ({ store: {}, verlauf: [], sende: [], weg: [] }));
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: {
    sende: async (n) => { M.sende.push(n); return n; }, sendeAlle: async () => {}, raeumeAuf: async () => {},
    zurueckziehen: async (id) => { M.weg.push(id); }, zurueckziehenAlle: async () => {}, meldungenVomTyp: async () => [],
  },
}));
vi.mock("../../lib/storage.js", async (orig) => ({ ...(await orig()),
  sGet: async (k, d) => (k in M.store ? JSON.parse(JSON.stringify(M.store[k])) : d),
  sSet: async (k, v) => { M.store[k] = JSON.parse(JSON.stringify(v)); return true; },
  sSeriell: (k, fn) => fn(),
}));
vi.mock("../../lib/verlauf.js", async (orig) => ({ ...(await orig()), logEreignis: async (e) => { M.verlauf.push(e); } }));

const { _readFromFuerBank } = await import("../../data/backendFlag.js");
const F = await import("../../modules/zeitMeldung/folge.js");
const { abwesenheitWirkung } = await import("../../modules/abwesenheit/wirkung.js");
const { zeitMeldungFolgeErledigen } = await import("../../modules/abwesenheit/zeitMeldungFolgeTor.js");
const { zeitMeldungStatus } = await import("../../modules/zeitMeldung/logic.js");

const AN = () => _readFromFuerBank({ "zeit:meldung_folge_1130": "an" });
const AUS = () => _readFromFuerBank({});
const NM = { id: "nm-1", typ: "nachmeldung", name: "Ma Probe", maId: "m-1", von: "2026-11-26", bis: "2026-11-26",
  baustelle: "BS-Probe", gemeldetMin: 480, detail: "x", status: "eingereicht" };
const RK = { id: "rk-1", typ: "reklamation", name: "Ma Probe", maId: "m-1", von: "2026-10-28", bis: "2026-10-28",
  detail: "y", bezug: { baustelle: "BS-Alt" }, monatAbgeschlossen: true, status: "eingereicht" };
const gen = (a, ts = "2026-11-27T10:00:00.000Z") => ({ ...a, status: "genehmigt", entschieden: ts });
const zb = (tag, extra) => ({ [`zb-${tag}`]: { id: `zb-${tag}`, tag, person: { name: "Ma Probe", maId: "m-1" }, quellen: {}, korrekturen: [], ...extra } });

beforeEach(() => { M.store = {}; M.verlauf = []; M.sende = []; M.weg = []; vi.spyOn(console, "warn").mockImplementation(() => {}); });
afterEach(() => { AUS(); vi.restoreAllMocks(); });

describe("C09 · la suite d'une Zeitmeldung accordée", () => {
  it("① AUS : l'accord ne pose aucune tâche ; la sentinelle ne fait rien", async () => {
    AUS();
    const w = await abwesenheitWirkung({ vorher: NM, nachher: gen(NM), nachricht: false });
    expect(w.zeitMeldungFolge).toBeNull();
    expect(M.sende).toEqual([]);
    const r = await F.folgeLauf({ antraege: [gen(NM)], drole: "einsatzleiter", zeitbefunde: zb("2026-11-26", { quellen: { ist: { wer: "x" } } }),
      erledigen: async () => { throw new Error("ne doit pas être appelé"); }, glocke: { zurueckziehen: async () => {} } });
    expect(r).toEqual([]);
  });

  it("② AN : Nachmeldung → Einsatzleitung, Reklamation → Lohn (späte Korrektur) ; retirer l'accord retire la tâche", async () => {
    AN();
    const w = await abwesenheitWirkung({ vorher: NM, nachher: gen(NM), nachricht: false });
    expect(w.zeitMeldungFolge).toEqual({ aufgabe: "zeit-meldung-folge:nm-1" });
    expect(M.sende[0]).toMatchObject({ id: "zeit-meldung-folge:nm-1", an: "dispo:einsatzleiter", typ: "zeit_meldung_folge", prioritaet: "wichtig",
      ziel: { view: "durchfuehrung", weekTag: "23.11-29.11.26" } });
    expect(M.sende[0].text).toMatch(/26\.11\.2026 · BS-Probe · 8 Std\./);
    await abwesenheitWirkung({ vorher: RK, nachher: gen(RK), nachricht: false });
    expect(M.sende[1]).toMatchObject({ id: "zeit-meldung-folge:rk-1", an: "dispo:lohn", ziel: { view: "durchfuehrung", weekTag: "26.10-01.11.26" } });
    expect(M.sende[1].text).toMatch(/Monat abgeschlossen: späte Korrektur mit Grund/);
    // un second passage du même accord : même id (sende remplace), rien de neuf à inventer
    expect(F.folgeAufgabe(gen(NM)).id).toBe(M.sende[0].id);
    const w2 = await abwesenheitWirkung({ vorher: gen(NM), nachher: { ...gen(NM), status: "storniert" }, nachricht: false });
    expect(w2.zeitMeldungFolge).toEqual({ zurueckgezogen: "zeit-meldung-folge:nm-1" });
    expect(M.weg).toEqual(["zeit-meldung-folge:nm-1"]);
    // un Urlaub ne passe pas par là
    const w3 = await abwesenheitWirkung({ vorher: null, nachher: null, nachricht: false });
    expect(w3.zeitMeldungFolge).toBeUndefined();
  });

  it("③ « erledigt » seulement quand l'Ist ou la correction existe, pour CETTE personne ce jour-là", () => {
    AN();
    expect(F.folgeErfuellt(gen(NM), {})).toBeNull();
    expect(F.folgeErfuellt(gen(NM), zb("2026-11-26"))).toBeNull();   // un Zeitbefund sans Ist
    expect(F.folgeErfuellt(gen(NM), zb("2026-11-25", { quellen: { ist: { wer: "x" } } }))).toBeNull();   // autre jour
    expect(F.folgeErfuellt(gen(NM), { z: { tag: "2026-11-26", person: { name: "Autre", maId: "m-9" }, quellen: { ist: {} } } })).toBeNull();
    expect(F.folgeErfuellt(gen(NM), zb("2026-11-26", { quellen: { ist: { wer: "x" } } }))).toBe("ist");
    expect(F.folgeErfuellt(gen(RK), zb("2026-10-28", { korrekturen: [{ id: "k0", ts: "2026-11-01T08:00:00.000Z" }] }))).toBeNull();   // avant l'accord
    expect(F.folgeErfuellt(gen(RK), zb("2026-10-28", { korrekturen: [{ id: "k1", ts: "2026-11-28T08:00:00.000Z" }] }))).toBe("korrektur");
    expect(F.folgeErfuellt(NM, zb("2026-11-26", { quellen: { ist: {} } }))).toBeNull();   // pas accordée
  });

  it("④ la sentinelle : le bon profil, la porte marque « erledigt », la tâche part, le MA le lit", async () => {
    AN();
    M.store["state:antraege"] = [gen(NM), gen(RK), { id: "u-1", typ: "urlaub", status: "genehmigt", name: "X", von: "2026-11-26" }];
    const zbs = { ...zb("2026-11-26", { quellen: { ist: { wer: "x" } } }), ...zb("2026-10-28", { korrekturen: [{ id: "k1", ts: "2026-11-28T08:00:00.000Z" }] }) };
    const glocke = { zurueckziehen: async (id) => { M.weg.push(id); } };
    // le Lohn ne porte pas la Nachmeldung ; il porte la Reklamation
    const r1 = await F.folgeLauf({ antraege: M.store["state:antraege"], drole: "lohn", zeitbefunde: zbs, erledigen: zeitMeldungFolgeErledigen, glocke });
    expect(r1).toEqual([{ id: "rk-1", was: "korrektur" }]);
    const r2 = await F.folgeLauf({ antraege: M.store["state:antraege"], drole: "einsatzleiter", zeitbefunde: zbs, erledigen: zeitMeldungFolgeErledigen, glocke });
    expect(r2).toEqual([{ id: "nm-1", was: "ist" }]);
    const l = M.store["state:antraege"];
    expect(l.map((a) => [a.id, a.status, !!(a.folge && a.folge.erledigtAm)])).toEqual([["nm-1", "genehmigt", true], ["rk-1", "genehmigt", true], ["u-1", "genehmigt", false]]);
    expect(M.weg).toEqual(["zeit-meldung-folge:rk-1", "zeit-meldung-folge:nm-1"]);
    expect(M.verlauf.map((e) => e.aktion)).toEqual(["antrag_folge_erledigt", "antrag_folge_erledigt"]);
    expect(zeitMeldungStatus(l[0])).toEqual({ text: "erledigt", c: "g" });
    expect(zeitMeldungStatus(gen(NM)).text).toBe("angenommen — wird eingeplant");   // témoin : sans la marque, le texte d'hier
    // un second tour ne réécrit rien ; une source non lue ne prouve rien
    expect(await F.folgeLauf({ antraege: l, drole: "master", zeitbefunde: zbs, erledigen: zeitMeldungFolgeErledigen, glocke })).toEqual([]);
    expect(await F.folgeLauf({ antraege: [gen(NM)], drole: "master", zeitbefunde: null, erledigen: zeitMeldungFolgeErledigen, glocke })).toEqual([]);
    // la porte relit l'état FRAIS : un Antrag retiré entre-temps n'est pas marqué
    M.store["state:antraege"] = [{ ...gen(NM, "2026-11-27T10:00:00.000Z"), id: "nm-2", status: "storniert" }];
    expect(await zeitMeldungFolgeErledigen({ id: "nm-2", was: "ist" })).toMatchObject({ ok: false, unveraendert: true });
  });

  it("⑤ aucune porte d'Ist ni de Zeitbefund n'est appelée par la suite", () => {
    for (const f of ["src/modules/zeitMeldung/folge.js", "src/modules/abwesenheit/zeitMeldungFolgeTor.js", "src/modules/zeitMeldung/components/FolgeWaechter.jsx"]) {
      const s = fs.readFileSync(f, "utf8");
      expect(s, f).not.toMatch(/zeitbefundRepository|istSetzen|korrigieren\(|"state:ist"|sSet\(\s*ZEITBEFUND_KEY/);
    }
  });
});
