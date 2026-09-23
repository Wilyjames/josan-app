// ============================================================
//  ENTSCHEIDUNGSCENTER — Konzept 07.08 §J/§K au banc.
//  Une proposition ne disparaît jamais : Vorschlag → cycle tracé →
//  Wirkung MESURÉE (prévu contre obtenu). Les seuils §H se règlent
//  dans l'app et se valident à l'entrée.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet, setGlobalDemo } from "../../../lib/storage.js";
import { entscheidungRepository, wirtschaftRegelnRepository,
  ENTSCHEIDUNG_KEY, WIRTSCHAFT_REGELN_KEY } from "../entscheidungen.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { verlaufListe, setVerlaufAkteur } from "../../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../../lib/roles.js";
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
    // §Q : bereich kraftstoff → la cloche part chez le Kraftstoff-Manager.
    const notifs = await notificationsRepository.list({ art: "dispo", drole: "kraftstoff" });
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

describe("revue 07.08 — les gardes resserrées", () => {
  it("la Wirkung ne se décrète pas par statut — elle se mesure", async () => {
    const e = await entscheidungRepository.vorschlagen(VORSCHLAG(), "St");
    await expect(entscheidungRepository.statusSetzen(e.id, "Wirkung bestätigt", "GF"))
      .rejects.toThrow(/GEMESSEN/);
  });
  it("un OK sur champ vide n'est pas une mesure", async () => {
    const e = await entscheidungRepository.vorschlagen(VORSCHLAG(), "St");
    await expect(entscheidungRepository.wirkungErfassen(e.id, "", "St")).rejects.toThrow(/keine Messung/);
    await expect(entscheidungRepository.wirkungErfassen(e.id, null, "St")).rejects.toThrow(/keine Messung/);
  });
  it("sans potentiel chiffré, un effet mesuré positif reste un effet", async () => {
    const e = await entscheidungRepository.vorschlagen(VORSCHLAG({ potenzialKosten: 0 }), "St");
    const f = await entscheidungRepository.wirkungErfassen(e.id, 500, "St");
    expect(f.status).toBe("Wirkung bestätigt");
  });
  it("économie et recette obtenues restent deux chiffres", async () => {
    const e = await entscheidungRepository.vorschlagen(VORSCHLAG(), "St");
    const f = await entscheidungRepository.wirkungErfassen(e.id, 900, "St", null,
      { erreichtKosten: 700, erreichtErloes: 200 });
    expect(f.erreichtKosten).toBe(700);
    expect(f.erreichtErloes).toBe(200);
  });
  it("patcher UN seul seuil ne peut pas inverser l'échelle", async () => {
    await wirtschaftRegelnRepository.setzen({ margeGruen: 20 }, "C");
    await expect(wirtschaftRegelnRepository.setzen({ margeOrange: 25 }, "C"))
      .rejects.toThrow(/unter der Grün-Schwelle/);
  });
});

// ------------------------------------------------------------
//  23.09.2026 · LA PORTE : LE STATISTIKER PROPOSE ET CORRIGE, IL NE TRANCHE
//  PAS. `torWache("entscheidung", { je: { vorschlagen, korrigieren } })` :
//  les deux gestes de ses fiches passent par « entscheidung_vorschlag »,
//  statusSetzen et wirkungErfassen restent sous « entscheidung ».
// ------------------------------------------------------------
describe("23.09 · la porte : le Statistiker propose et corrige, il ne tranche pas", () => {
  afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); });
  it("vorschlagen et korrigieren passent ; statusSetzen et wirkungErfassen refuses", async () => {
    setVerlaufAkteur({ name: "Statistiker", drole: "statistiker" });
    const e = await entscheidungRepository.vorschlagen(VORSCHLAG(), "Statistiker");
    const k = await entscheidungRepository.korrigieren({ id: e.id,
      felder: { massnahme: "Unterkunft wechseln" }, grund: "Tippfehler", akteur: "Statistiker" });
    expect(k.massnahme).toBe("Unterkunft wechseln");
    await expect(entscheidungRepository.statusSetzen(e.id, "In Prüfung", "Statistiker")).rejects.toThrow(/Keine Berechtigung/);
    await expect(entscheidungRepository.wirkungErfassen(e.id, 100, "Statistiker")).rejects.toThrow(/Keine Berechtigung/);
  });
  it("le Projektmanager ne propose pas", async () => {
    setVerlaufAkteur({ name: "PM", drole: "projektmanager" });
    await expect(entscheidungRepository.vorschlagen(VORSCHLAG(), "PM")).rejects.toThrow(/Keine Berechtigung/);
  });
});
