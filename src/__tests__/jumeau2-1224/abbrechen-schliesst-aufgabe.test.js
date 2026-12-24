// JUMEAU-2 (24.12.2026) — « Ablauf abbrechen » : le dossier s'arrêtait, mais sa tâche ouverte restait « zugewiesen » chez son porteur.
// Maintenant chaque tâche encore ouverte du dossier passe à « storniert » ; ce qui est fait reste fait.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { _resetDemo } from "../../modules/notifications/repository.js";
import { todoRepository } from "../../modules/todo/repository.js";
import { _bancEmpfaengerSetzen } from "../../modules/tagesbericht/ablaufKette.js";
import { ablaufGesten as G } from "../../modules/tagesbericht/ablaufRepository.js";
import { folgeAufgabeId } from "../../modules/tagesbericht/ablauf.js";
import { berlinTag } from "../../lib/dates.js";

const F = [{ id: "tank", name: "Tank" }, { id: "ln", name: "Leistungsnachweise" }];
const MODELL = { id: "probe_ablauf", name: "Probe", version: 1, archiviert: false,
  schritte: [{ nr: 1, funktion_id: "tank", titel: "Erster Schritt", frist_werktage: 2 }, { nr: 2, funktion_id: "ln", titel: "Zweiter Schritt", frist_werktage: 1 }] };
const GF = { name: "Gabi Gerlach", drole: "chefin", kontoId: "u-gf" }, BEA = { name: "Bea Berg", drole: "verwaltung", kontoId: "u-bea" };
const todo = async (id) => ((await todoRepository.uebersicht()).todos).find((t) => t.id === id) || null;

beforeEach(() => {
  setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; _resetDemo();
  _bancEmpfaengerSetzen(async (f) => ({ funktion_id: f, besetzt: true, empfaenger: f === "tank" ? ["u-bea"] : ["u-carl"] }));
  setVerlaufAkteur({ name: GF.name, drole: GF.drole }); schalterLeserSetzen(() => ({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an" }));
});
afterEach(() => { setVerlaufAkteur(null); setDemo(false); schalterLeserSetzen(null); _bancEmpfaengerSetzen(null); });

describe("« Ablauf abbrechen » ferme aussi la tâche ouverte du dossier", () => {
  it("la tâche du pas en cours passe à « storniert », au nom de qui a arrêté", async () => {
    const id = "funktion_folge:probe_ablauf:kw_52";
    await G.starten({ modell: MODELL, funktionen: F, anlass: "KW 52", ich: GF });
    expect((await todo(folgeAufgabeId(id, 1))).status).not.toBe("storniert");
    const r = await G.abbrechen({ ketteId: id, grund: "Baustelle abgesagt", ich: GF });
    expect(r.art).toBe("abgebrochen"); expect(r.aufgabenOffen).toBeUndefined();
    const t = await todo(folgeAufgabeId(id, 1));
    expect(t.status).toBe("storniert");
    expect(t.statusVerlauf.at(-1)).toMatchObject({ nach: "storniert", wer: "Gabi Gerlach", rolle: "chefin" });   // le motif, lui, reste écrit dans le dossier arrêté
  });
  it("un pas déjà fait reste fait ; seul le pas ouvert est fermé", async () => {
    const id = "funktion_folge:probe_ablauf:kw_51";
    await G.starten({ modell: MODELL, funktionen: F, anlass: "KW 51", ich: GF });
    setVerlaufAkteur({ name: BEA.name, drole: BEA.drole });
    await G.weitergeben({ aufgabeId: folgeAufgabeId(id, 1), ich: BEA, heute: berlinTag(new Date()) });
    setVerlaufAkteur({ name: GF.name, drole: GF.drole });
    const vor = (await todo(folgeAufgabeId(id, 1))).status;
    expect(["erledigt", "geprueft"]).toContain(vor);
    expect((await G.abbrechen({ ketteId: id, grund: "Doppelt angelegt", ich: GF })).art).toBe("abgebrochen");
    expect((await todo(folgeAufgabeId(id, 1))).status).toBe(vor);
    expect((await todo(folgeAufgabeId(id, 2))).status).toBe("storniert");
  });
  it("sans motif : refus comme hier, aucune tâche touchée", async () => {
    const id = "funktion_folge:probe_ablauf:kw_50";
    await G.starten({ modell: MODELL, funktionen: F, anlass: "KW 50", ich: GF });
    const vor = (await todo(folgeAufgabeId(id, 1))).status;
    expect((await G.abbrechen({ ketteId: id, grund: " ", ich: GF })).refus).toBeTruthy();
    expect((await todo(folgeAufgabeId(id, 1))).status).toBe(vor);
  });
});
