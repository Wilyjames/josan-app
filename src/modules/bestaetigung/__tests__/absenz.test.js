// Tests du trou A2 : Abwesenheit ↔ Zuweisung verte.
//  · logique pure abwesenheitsKonflikte (détection sur le vert uniquement) ;
//  · repository abwesenheitAbgleichen : flip conf2 → pendeln, planungs_fall
//    documenté (quelle:'abwesenheit'), notification à l'Einsatzleiter,
//    idempotence (aucun doublon), aucune écriture sans conflit.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { emptyBlock, weekEinsaetze } from "../../../lib/woche.js";
import { rueckRepository, CONF2_KEY, FAELLE_KEY } from "../repository.js";
import { sKey, wKey, schnappschuss, fingerprint, wochenStatus } from "../logic.js";
import { abwesenheitsKonflikte, abwesenheitNotif, abwesenheitFallText } from "../absenz.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";

const mkPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });

function mkWeek() {
  const mk = (titel, tage) => {
    const b = emptyBlock();
    for (const [d, cfg] of Object.entries(tage)) {
      b.titles[+d] = titel;
      b.days[+d] = { ...b.days[+d], uhrzeit: cfg.u, kunde: "InfraGo", status: cfg.st || "" };
      (cfg.p || []).forEach(([fn, who]) => {
        const row = mkPers();
        row.perDay[+d] = { funktion: fn, gemeldet: who, abgerechnet: "", auto: "" };
        b.pers.push(row);
      });
    }
    return b;
  };
  return { tag: "13.07-19.07.26", monday: new Date(2026, 6, 13).toISOString(), blocks: [
    mk("Kaiserslautern Hbf", {
      0: { u: "07:00-19:00", p: [["100 SI", "Dorian Hellmann"], ["150 SA", "Fabian Nack"]] },
      1: { u: "07:00-17:00", p: [["100 SI", "Dorian Hellmann"]] } }),
    mk("Mannheim Rbf", {
      2: { u: "06:00-16:00", st: "Storniert", p: [["300 SAS", "Timon Neuber"]] } }),
  ] };
}

/** Pose un MA « bestätigt » (vert) sur tous ses Einsätze zählenden de la semaine. */
function setzeGruen(w, name) {
  const E = weekEinsaetze(w).filter((e) => e.name === name && e.wirk.zaehlt);
  const schichten = {};
  const ts = new Date().toISOString();
  for (const e of E) {
    const snap = schnappschuss(e, w.monday);
    schichten[sKey(e)] = { st: "bestaetigt", ts, quelle: "app", v: fingerprint(snap), snap };
  }
  MEM[CONF2_KEY] = { ...(MEM[CONF2_KEY] || {}), [wKey(w.tag, name)]: { ts, schichten } };
}

const maId = (name) => ({ "Dorian Hellmann": "dorian-hellmann", "Fabian Nack": "fabian-nack" }[name] || null);
// Dorian absent (Urlaub) toute la semaine ; Fabian présent.
const istAbwesend = (name) => (name === "Dorian Hellmann" ? "Urlaub" : null);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);      // bestaetigung → kv sur MEM ; notifications → demo (mémoire)
  _resetDemo();       // cloche démo repartie de zéro
});

describe("A2 — abwesenheitsKonflikte (logique pure)", () => {
  it("ne remonte QUE les Zuweisungen vertes en conflit avec une absence", () => {
    const w = mkWeek();
    setzeGruen(w, "Dorian Hellmann");
    setzeGruen(w, "Fabian Nack");
    const statusMap = wochenStatus(w, {}, MEM[CONF2_KEY]);
    const k = abwesenheitsKonflikte(w, statusMap, istAbwesend, maId);
    // Dorian a 2 Einsätze zählenden (lun+mar), tous deux verts → 2 conflits ;
    // Fabian est vert mais présent → aucun ; le Schicht storniert ne compte pas.
    expect(k).toHaveLength(2);
    expect(new Set(k.map((x) => x.name))).toEqual(new Set(["Dorian Hellmann"]));
    expect(k[0]).toMatchObject({ maId: "dorian-hellmann", grund: "Urlaub", baustelle: "Kaiserslautern Hbf" });
    expect(k[0].schichtKey).toBeTruthy();
  });
  it("un Einsatz non bestätigt (offen/pendeln) ne bascule pas", () => {
    const w = mkWeek();
    // personne n'est vert → aucun conflit possible
    const statusMap = wochenStatus(w, {}, {});
    expect(abwesenheitsKonflikte(w, statusMap, istAbwesend, maId)).toEqual([]);
  });
});

describe("A2 — rueckRepository.abwesenheitAbgleichen", () => {
  it("flip conf2 → pendeln, crée le planungs_fall et notifie l'Einsatzleiter", async () => {
    const w = mkWeek();
    setzeGruen(w, "Dorian Hellmann");
    const r = await rueckRepository.abwesenheitAbgleichen({ week: w, istAbwesend, maId });

    // 2 Einsätze verts de Dorian → 2 fälle
    expect(r.faelle).toHaveLength(2);
    expect(r.faelle.every((f) => f.quelle === "abwesenheit" && f.status === "offen")).toBe(true);

    // conf2 : les Zuweisungen de Dorian sont passées à pendeln (avec motif)
    const dorian = MEM[CONF2_KEY][wKey(w.tag, "Dorian Hellmann")].schichten;
    const stati = Object.values(dorian).map((s) => s.st);
    expect(stati).toEqual(["pendeln", "pendeln"]);
    expect(Object.values(dorian).every((s) => /Abwesenheit/.test(s.grund))).toBe(true);

    // planungs_fall persisté et documenté
    expect(MEM[FAELLE_KEY]).toHaveLength(2);
    // 04.11.2026 · AUD-D05-G2-007 : le mot de l'écran (« noch unsicher »), plus le code interne.
    expect(MEM[FAELLE_KEY][0].beschreibung).toContain("noch unsicher");

    // notification livrée au SEUL Einsatzleiter
    const fuerEL = await notificationsRepository.list({ art: "dispo", drole: "einsatzleiter" });
    const konflikte = fuerEL.filter((n) => n.typ === "abwesenheit_konflikt");
    expect(konflikte).toHaveLength(2);
    // aucun autre profil ne la reçoit
    const fuerMaster = await notificationsRepository.list({ art: "dispo", drole: "material" });
    expect(fuerMaster.some((n) => n.typ === "abwesenheit_konflikt")).toBe(false);
  });

  it("est idempotent : un 2e passage ne recrée ni fall ni notification", async () => {
    const w = mkWeek();
    setzeGruen(w, "Dorian Hellmann");
    await rueckRepository.abwesenheitAbgleichen({ week: w, istAbwesend, maId });
    const r2 = await rueckRepository.abwesenheitAbgleichen({ week: w, istAbwesend, maId });
    expect(r2.faelle).toEqual([]);
    expect(MEM[FAELLE_KEY]).toHaveLength(2); // toujours 2, pas 4
  });

  it("n'écrit rien et ne notifie personne sans conflit", async () => {
    const w = mkWeek();
    setzeGruen(w, "Fabian Nack"); // présent → aucun conflit
    const r = await rueckRepository.abwesenheitAbgleichen({ week: w, istAbwesend, maId });
    expect(r.faelle).toEqual([]);
    expect(MEM[FAELLE_KEY]).toBeUndefined();
    const fuerEL = await notificationsRepository.list({ art: "dispo", drole: "einsatzleiter" });
    expect(fuerEL.some((n) => n.typ === "abwesenheit_konflikt")).toBe(false);
  });
});

describe("A2 — helpers de documentation/notification", () => {
  it("abwesenheitNotif cible l'Einsatzleiter et ouvre la vue unbest", () => {
    const k = { name: "Dorian Hellmann", grund: "Urlaub", tagIso: "2026-07-13", baustelle: "Kaiserslautern Hbf" };
    expect(abwesenheitNotif(k)).toMatchObject({
      an: "dispo:einsatzleiter", typ: "abwesenheit_konflikt", prioritaet: "wichtig",
      ziel: { view: "unbest" },
    });
    expect(abwesenheitFallText(k)).toContain("Dorian Hellmann");
    // 04.11.2026 · AUD-D05-G2-007 : « noch unsicher » et TT.MM.JJJJ, plus « pendeln » ni l'ISO.
    expect(abwesenheitFallText(k)).toContain("noch unsicher");
    expect(abwesenheitFallText(k)).toContain("13.07.2026");
  });
});
