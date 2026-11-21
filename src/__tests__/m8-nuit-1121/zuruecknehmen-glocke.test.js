// ============================================================
//  NUIT 21.11.2026 (M8.planung, ordre M6 n°63) — « ZURÜCKNEHMEN » REND LA SCHICHT « OFFEN »
//  ET NE REND PAS SA CLOCHE AU MITARBEITER.
//
//  La cloche « Neue Schicht zugewiesen — bitte bestätigen » du Mitarbeiter TOMBE dès qu'une réponse
//  existe (Wortlaut 477) : la sienne (`antwort`), ou celle que l'Einsatzleitung inscrit pour lui
//  (`rueckRepository.validieren`). Deux gestes de la Disposition remettent ensuite la Schicht à
//  « offen » :
//   · « Entscheidung zurücknehmen » (Unbestätigt-Board, une réponse transcrite) — rueckRepository.zuruecknehmen ;
//   · « Bestätigung zurücknehmen » (la semaine entière) — bestaetigungRepository.zuruecknehmen.
//  Aucun des deux ne reposait la cloche : le Mitarbeiter retrouvait ses boutons sur sa carte, et
//  rien ne sonnait. Après le lot : la cloche revient NON LUE, sous le MÊME id que celle d'origine
//  (jamais de jumeau), en tâche de fond (le geste n'attend pas la cloche).
//  Banc au backend KV réel des cloches ; le chemin TABLES est au banc PGlite voisin. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import { emptyBlock } from "../../lib/woche.js";
import { bestaetigungRepository, rueckRepository } from "../../modules/bestaetigung/repository.js";
import { neueRueckmeldung } from "../../modules/bestaetigung/rueck.js";
import { wKey } from "../../modules/bestaetigung/logic.js";
import { _kvBackend, _resetDemo, notificationsRepository } from "../../modules/notifications/repository.js";
import { schichtZuweisungNotif } from "../../modules/notifications/ereignisse.js";
import { zuweisungAvise } from "../../modules/einsatzsteuerung/planStille.js";
import { planungRepository } from "../../data/repositories/planung.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";

const lade = () => import("../../modules/bestaetigung/zurueckGlocke.js").catch(() => ({}));
const TAG = "23.11-29.11.26";
const MONTAG = new Date(2026, 10, 23);
const NAME = "P-Bank-Ali";
const DISPO = { art: "dispo", drole: "einsatzleiter", name: "Bank-Dispo" };
const MA = { name: NAME, rolle: "mitarbeiter", drole: "mitarbeiter", maId: "M1" };
const SNAP = { d: "2026-11-25", u: "07:00-15:00", b: "BST-BANK-NORD", t: "", f: "200 HELFER" };
const ID_MI = `schicht-zuweisung:M1:${TAG}:0:2`;

/** Une semaine : P-Bank-Ali (fiche M1) mercredi — et jeudi si `zwei`. */
function woche({ zwei = false, ohneMi = false } = {}) {
  const b = emptyBlock();
  b.titles[2] = "BST-BANK-NORD"; b.titles[3] = "BST-BANK-NORD";
  b.days[2] = { ...b.days[2], uhrzeit: "07:00-15:00", kunde: "Kunde" };
  b.days[3] = { ...b.days[3], uhrzeit: "07:00-15:00", kunde: "Kunde" };
  const row = { perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) };
  if (!ohneMi) row.perDay[2] = { funktion: "200 HELFER", gemeldet: NAME, maId: "M1", abgerechnet: "", auto: "" };
  if (zwei) row.perDay[3] = { funktion: "200 HELFER", gemeldet: NAME, maId: "M1", abgerechnet: "", auto: "" };
  b.pers.push(row);
  return { tag: TAG, monday: MONTAG.toISOString(), blocks: [b] };
}
const ruhe = async () => { for (let i = 0; i < 30; i++) await Promise.resolve(); await new Promise((r) => { setTimeout(r, 25); }); };
const glocken = async () => (await _kvBackend.list({ art: "ma", id: "M1" })).filter((n) => n.typ === "schicht_zuweisung");
const lesen = async () => { for (const n of await glocken()) await _kvBackend.markGelesen({ art: "ma", id: "M1" }, n.id); };
const als = (wer) => setVerlaufAkteur(wer);

/** Le décor : la semaine au magasin, le plan ENVOYÉ à l'homme, sa fiche, sa cloche posée et lue. */
async function decor(w, { gesendet = true, fiches = [{ id: "M1", name: NAME }], avis = null } = {}) {
  als(DISPO);
  await planungRepository.writeWeek(TAG, w);
  MEM["app:stammdaten"] = { mitarbeiter: fiches };
  MEM["state:wa"] = gesendet ? { [wKey(TAG, NAME)]: "2026-11-20T10:00:00.000Z" } : {};
  await notificationsRepository.sende(avis || schichtZuweisungNotif("M1", "BST-BANK-NORD", { wi: 3, weekTag: TAG, block: 0, tag: 2 }));
  await ruhe(); await lesen();
}
/** L'Einsatzleitung inscrit une réponse pour lui (une Schicht), validée dans la foulée. */
async function erfasstUndValidiert(w, antwort = "bestaetigt") {
  als(DISPO);
  const r = neueRueckmeldung({ tag: TAG, name: NAME, umfang: "schicht", schichtKey: "b0:t2:p0", antwort,
    grund: "telefonisch", quelle: "telefon", erfasstVon: "Bank-Dispo" });
  const e = await rueckRepository.erfassen(r, { week: w });
  await rueckRepository.validieren({ id: e.id, week: w, entschiedenVon: "Bank-Dispo", maId: "M1" });
  await ruhe();
  return e.id;
}
const maAntwortet = async (status, grund) => { als(MA); const r = await bestaetigungRepository.antwort({ tag: TAG, name: NAME, maId: "M1", schichtKey: "b0:t2:p0", status, grund,
  snap: SNAP, quelle: "app", baustelle: "BST-BANK-NORD", ziel: { weekTag: TAG, bi: 0, tag: 2 } }); await ruhe(); return r; };

beforeEach(async () => {
  await lade();   // le module de la cloche est chargé d'avance : `ruhe` ne mesure pas un temps de compilation
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); setGlobalDemo(false); _resetDemo();
});
afterEach(() => { vi.restoreAllMocks(); });

describe("NUIT 21.11 · Entscheidung zurücknehmen (une réponse transcrite) — la cloche revient", () => {
  it("témoin : la validation retire la cloche « bitte bestätigen » du Mitarbeiter", async () => {
    const w = woche(); await decor(w);
    expect(await glocken()).toHaveLength(1);
    await erfasstUndValidiert(w);
    expect(await glocken()).toHaveLength(0);
  });

  it("reprise : la Schicht est de nouveau « offen », la cloche revient NON LUE, même id, une seule ligne", async () => {
    const w = woche(); await decor(w);
    const id = await erfasstUndValidiert(w);
    als(DISPO);
    const res = await rueckRepository.zuruecknehmen({ id, week: w, entschiedenVon: "Bank-Dispo", grund: "Irrtum" });
    expect(res.wiederhergestellt).toEqual(["b0:t2:p0"]);
    await ruhe();
    const g = await glocken();
    expect(g).toHaveLength(1);
    expect(g[0].id).toBe(ID_MI);
    expect(g[0].gelesen_am || null).toBeNull();
    expect(g[0].titel).toBe("Neue Schicht zugewiesen");
    expect(g[0].text).toBe("BST-BANK-NORD — bitte bestätigen.");
    expect(g[0].ziel).toMatchObject({ tab: "plan", weekTag: TAG, block: 0, tag: 2 });
  });

  it("TÉMOIN : la reprise rend un REFUS du Mitarbeiter (pas « offen ») → aucune cloche", async () => {
    const w = woche(); await decor(w);
    await maAntwortet("abgelehnt", "krank");
    const id = await erfasstUndValidiert(w);
    als(DISPO);
    await rueckRepository.zuruecknehmen({ id, week: w, entschiedenVon: "Bank-Dispo", grund: "Irrtum" });
    await ruhe();
    expect(await glocken()).toHaveLength(0);
  });

  it("TÉMOIN : plan jamais envoyé à cet homme → rien ne sonne qui n'avait jamais sonné", async () => {
    const w = woche(); await decor(w, { gesendet: false });
    const id = await erfasstUndValidiert(w);
    als(DISPO);
    await rueckRepository.zuruecknehmen({ id, week: w, entschiedenVon: "Bank-Dispo", grund: "Irrtum" });
    await ruhe();
    expect(await glocken()).toHaveLength(0);
  });
});

describe("NUIT 21.11 · Bestätigung zurücknehmen (la semaine entière) — la cloche revient", () => {
  it("le Mitarbeiter a confirmé (cloche tombée) ; la Disposition reprend la semaine : cloche NON LUE, même id", async () => {
    const w = woche(); await decor(w);
    await maAntwortet("bestaetigt");
    expect(await glocken()).toHaveLength(0);
    als(DISPO);
    await bestaetigungRepository.zuruecknehmen(TAG, NAME, "falsche Woche");
    await ruhe();
    const g = await glocken();
    expect(g).toHaveLength(1);
    expect(g[0].id).toBe(ID_MI);
    expect(g[0].gelesen_am || null).toBeNull();
  });

  it("deux Schichten confirmées : UNE cloche groupée (celle de « Plan senden »), même id, jamais de jumeau", async () => {
    const w = woche({ zwei: true });
    const [avis] = zuweisungAvise([
      { maId: "M1", name: NAME, baustelle: "BST-BANK-NORD", weekTag: TAG, block: 0, tag: 2, pi: 0 },
      { maId: "M1", name: NAME, baustelle: "BST-BANK-NORD", weekTag: TAG, block: 0, tag: 3, pi: 0 }], { wi: 3 });
    await decor(w, { avis });
    als(MA);
    await bestaetigungRepository.wocheBestaetigen({ tag: TAG, name: NAME, maId: "M1", faellige: [
      { name: NAME, schichtKey: "b0:t2:p0", snap: SNAP, maId: "M1" },
      { name: NAME, schichtKey: "b0:t3:p0", snap: { ...SNAP, d: "2026-11-26" }, maId: "M1" }] });
    await ruhe();
    expect(await glocken()).toHaveLength(0);
    als(DISPO);
    await bestaetigungRepository.zuruecknehmen(TAG, NAME, "falsche Woche");
    await ruhe();
    const g = await glocken();
    expect(g).toHaveLength(1);
    expect(g[0].id).toBe(avis.id);
    expect(g[0].gelesen_am || null).toBeNull();
    expect(g[0].text).toBe("BST-BANK-NORD — 2 Schichten, bitte bestätigen.");
    expect(g[0].ziel.schichten).toEqual([{ block: 0, tag: 2, pi: 0 }, { block: 0, tag: 3, pi: 0 }]);
  });

  it("TÉMOIN : la Schicht n'est plus au plan → aucune cloche pour une Schicht qu'il n'a plus", async () => {
    const w = woche(); await decor(w);
    await maAntwortet("bestaetigt");
    als(DISPO);
    await planungRepository.writeWeek(TAG, woche({ ohneMi: true }));
    await bestaetigungRepository.zuruecknehmen(TAG, NAME, "falsche Woche");
    await ruhe();
    expect(await glocken()).toHaveLength(0);
  });

  it("TÉMOIN : deux fiches du même nom et une case sans maId → personne n'est désigné, rien ne sonne", async () => {
    const w = woche(); w.blocks[0].pers[0].perDay[2].maId = "";
    await decor(w, { fiches: [{ id: "M1", name: NAME }, { id: "M9", name: NAME }] });
    await maAntwortet("bestaetigt");
    als(DISPO);
    await bestaetigungRepository.zuruecknehmen(TAG, NAME, "falsche Woche");
    await ruhe();
    expect(await glocken()).toHaveLength(0);
    expect((await _kvBackend.list({ art: "ma", id: "M9" })).filter((n) => n.typ === "schicht_zuweisung")).toHaveLength(0);
  });
});

describe("NUIT 21.11 · zurücknehmen — le geste n'attend jamais la cloche (règle du train n°1)", () => {
  it("porte MUETTE : la lecture des cloches ne répond jamais, les deux gestes finissent", async () => {
    const w = woche(); await decor(w);
    const id = await erfasstUndValidiert(w);
    vi.spyOn(notificationsRepository, "meldungenVomTyp").mockImplementation(() => new Promise(() => {}));
    vi.spyOn(notificationsRepository, "sende").mockImplementation(() => new Promise(() => {}));
    als(DISPO);
    const fertig = await Promise.race([
      rueckRepository.zuruecknehmen({ id, week: w, entschiedenVon: "Bank-Dispo", grund: "Irrtum" }).then((r) => r && r.wiederhergestellt.length),
      new Promise((r) => { setTimeout(() => r("haengt"), 300); })]);
    expect(fertig).toBe(1);
    const { bitteBestaetigenWiederSetzen } = await lade();
    expect(typeof bitteBestaetigenWiederSetzen).toBe("function");
  });

  it("porte QUI LÈVE : le geste finit, rien ne remonte, le conf2 est bien remis", async () => {
    const w = woche(); await decor(w);
    await maAntwortet("bestaetigt");
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(notificationsRepository, "sende").mockImplementation(async () => { throw new Error("42501"); });
    const offen = []; const horcher = (e) => offen.push(e);
    process.on("unhandledRejection", horcher);
    try {
      als(DISPO);
      await bestaetigungRepository.zuruecknehmen(TAG, NAME, "falsche Woche");
      await ruhe();
    } finally { process.off("unhandledRejection", horcher); }
    expect(offen).toHaveLength(0);
    expect(MEM["state:conf2"] && MEM["state:conf2"][wKey(TAG, NAME)]).toBeUndefined();
    const { bitteBestaetigenWiederSetzen } = await lade();
    expect(typeof bitteBestaetigenWiederSetzen).toBe("function");
    expect(notificationsRepository.sende).toHaveBeenCalledTimes(1);
  });
});
