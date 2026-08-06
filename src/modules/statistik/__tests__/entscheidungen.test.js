// ============================================================
//  ENTSCHEIDUNGSCENTER — Konzept 07.08 §J/§K au banc.
//  Une proposition ne disparaît jamais : Vorschlag → cycle tracé →
//  Wirkung MESURÉE (prévu contre obtenu). Les seuils §H se règlent
//  dans l'app et se valident à l'entrée.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, setGlobalDemo } from "../../../lib/storage.js";
import { entscheidungRepository, wirtschaftRegelnRepository,
  ENTSCHEIDUNG_KEY, WIRTSCHAFT_REGELN_KEY } from "../entscheidungen.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { BACKUP_KEYS } from "../../../lib/backup.js";

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  _resetDemo();
});

const VORSCHLAG = (o = {}) => ({
  baustelle: "Mannheim Rbf", problem: "4 Fahrzeuge für 7 Mitarbeiter",
  massnahme: "2 Fahrgemeinschaften mit 2 Fahrzeugen", verantwortlich: "Einsatzleitung",
  bereich: "kraftstoff", potenzialKosten: 1150, frist: "2026-09-01", ...o,
});

describe("§J — proposer une décision", () => {
  it("écrit, trace, et prévient le responsable avec le potentiel chiffré", async () => {
    const e = await entscheidungRepository.vorschlagen(VORSCHLAG(), "Statistiker");
    expect(e.status).toBe("Vorgeschlagen");
    expect(e.verlauf).toHaveLength(1);
    const s = await sGet(ENTSCHEIDUNG_KEY, {});
    expect(s.entscheidungen).toHaveLength(1);
    const notifs = await notificationsRepository.list({ art: "dispo", drole: "einsatzleiter" });
    const n = notifs.find((x) => x.typ === "statistik_entscheidung");
    expect(n.text).toContain("2 Fahrgemeinschaften");
    expect(n.text).toContain("1150");
    const v = await verlaufListe();
    expect(v.some((x) => x.aktion === "entscheidung_vorgeschlagen")).toBe(true);
  });
  it("règle 14 : sans responsable, pas de décision", async () => {
    await expect(entscheidungRepository.vorschlagen(VORSCHLAG({ verantwortlich: "" }), "St"))
      .rejects.toThrow(/Verantwortlicher/);
  });
});

describe("§K — le cycle, tracé pas à pas", () => {
  it("chaque statut s'empile dans le Verlauf de la décision", async () => {
    const e = await entscheidungRepository.vorschlagen(VORSCHLAG(), "St");
    await entscheidungRepository.statusSetzen(e.id, "Entschieden", "GF");
    await entscheidungRepository.statusSetzen(e.id, "In Umsetzung", "EL");
    const s = await sGet(ENTSCHEIDUNG_KEY, {});
    expect(s.entscheidungen[0].verlauf.map((v) => v.status))
      .toEqual(["Vorgeschlagen", "Entschieden", "In Umsetzung"]);
  });
  it("un refus exige son motif — documenté (règle 18 FG s'applique ici aussi)", async () => {
    const e = await entscheidungRepository.vorschlagen(VORSCHLAG(), "St");
    await expect(entscheidungRepository.statusSetzen(e.id, "Abgelehnt", "GF", ""))
      .rejects.toThrow(/Grund/);
    await entscheidungRepository.statusSetzen(e.id, "Abgelehnt", "GF", "Fahrzeuge anderweitig gebraucht");
    const s = await sGet(ENTSCHEIDUNG_KEY, {});
    expect(s.entscheidungen[0].verlauf.at(-1).notiz).toContain("anderweitig");
  });
  it("l'exemple du concept : prévu 1 150, obtenu 820 → Wirkung bestätigt", async () => {
    const e = await entscheidungRepository.vorschlagen(VORSCHLAG(), "St");
    const fertig = await entscheidungRepository.wirkungErfassen(e.id, 820, "Statistiker", "nach 30 Tagen");
    expect(fertig.status).toBe("Wirkung bestätigt");
    expect(fertig.wirkung.quote).toBe(71.3);
    expect(fertig.erreicht).toBe(820);
  });
  it("un résultat dérisoire dit la vérité : Ohne Wirkung", async () => {
    const e = await entscheidungRepository.vorschlagen(VORSCHLAG(), "St");
    const fertig = await entscheidungRepository.wirkungErfassen(e.id, 90, "St");
    expect(fertig.status).toBe("Ohne Wirkung");
  });
});

describe("§H — les seuils, réglés dans l'app", () => {
  it("lesen rend le standard ; setzen fusionne et valide", async () => {
    const r = await wirtschaftRegelnRepository.lesen();
    expect(r.margeGruen).toBe(12);
    await wirtschaftRegelnRepository.setzen({ margeGruen: 15, verwaltungMethode: "prozent_erloes", verwaltungWert: 4 }, "Chefin");
    const r2 = await wirtschaftRegelnRepository.lesen();
    expect(r2.margeGruen).toBe(15);
    expect(r2.margeOrange, "le reste du standard survit").toBe(5);
    expect(await sGet(WIRTSCHAFT_REGELN_KEY, null)).toMatchObject({ verwaltungMethode: "prozent_erloes" });
  });
  it("orange ≥ vert est refusé — l'échelle doit rester une échelle", async () => {
    await expect(wirtschaftRegelnRepository.setzen({ margeGruen: 5, margeOrange: 8 }, "X"))
      .rejects.toThrow(/unter der Grün-Schwelle/);
    await expect(wirtschaftRegelnRepository.setzen({ verwaltungMethode: "magie" }, "X"))
      .rejects.toThrow(/Unbekannte/);
  });
});

describe("la portée de sauvegarde", () => {
  it("les deux clés neuves sont DANS la sauvegarde", () => {
    expect(BACKUP_KEYS).toContain(ENTSCHEIDUNG_KEY);
    expect(BACKUP_KEYS).toContain(WIRTSCHAFT_REGELN_KEY);
  });
});
