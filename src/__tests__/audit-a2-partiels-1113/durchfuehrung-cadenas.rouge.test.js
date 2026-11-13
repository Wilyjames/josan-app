// AUDIT A2-partiels (13.11) — FAUTE-A2-partiels-08 (durchführung).
// n°95 (PraesenzKontrolle.jsx:401-418) : « ce qui disparaît, c'est la modification
// SILENCIEUSE sous un cadenas » ; boîte de clôture (l.267) : « … gesperrt und gehen so
// in den Lohn. Ohne ausdrückliches Wiederöffnen ist dieser Schritt endgültig ».
// Le cadenas n'est tenu que par l'écran PraesenzKontrolle : la porte de la
// Durchführung (✓/✗, qui décide la paie) ne lit pas state:elkontrolle.
// Monde inventé.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { durchfuehrungRepository } from "../../modules/durchfuehrung/repository.js";
import { kontrolleRepository, KONTROLLE_KEY } from "../../modules/durchfuehrung/kontrolle.js";
import { DURCH_KEY, dwKey } from "../../modules/durchfuehrung/logic.js";
import { heuteIso } from "../../lib/dates.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";   // OUI M2 13.11 04:22Z : le cadenas vit sous l'interrupteur, posé EIN ici

const TAG = "KW-AUDIT";
// la veille, mois ouvert sauf le 1er du mois (alors : avant-hier même mois impossible → on garde la veille)
const hier = (() => { const d = new Date(heuteIso() + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() - 1); return d.toISOString().slice(0, 10); })();

beforeEach(() => { _readFromFuerBank({ "durchfuehrung.kontrolle_cadenas": "an" }); setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; setVerlaufAkteur({ name: "Test EL", drole: "einsatzleiter" }); });
afterEach(() => { _readFromFuerBank(null); setVerlaufAkteur(null); setDemo(false); });

describe("FAUTE-A2-partiels-08 · Kontrolle « abgeschlossen » : la Durchführung se réécrit dessous", () => {
  it("✓ → ✗ sur une Schicht dont la Kontrolle est close est refusé (ou exige la réouverture)", async () => {
    await durchfuehrungRepository.setzen({ tag: TAG, name: "MA A", schichtKey: "b0:t0:p0", status: "durchgefuehrt", schichtDatum: hier, akteur: "Test EL", rolle: "einsatzleiter" });
    await kontrolleRepository.setzen({ tag: TAG, bi: 0, d: 0, status: "abgeschlossen", wer: "Test EL", schichtDatum: hier, rolle: "einsatzleiter" });
    expect((await sGet(KONTROLLE_KEY, {}))[`${TAG}|0|0`].status, "prémisse").toBe("abgeschlossen");
    let refuse = false;
    try {
      await durchfuehrungRepository.setzen({ tag: TAG, name: "MA A", schichtKey: "b0:t0:p0", status: "nicht_durchgefuehrt",
        grundId: "nicht_erschienen", notiz: "x", schichtDatum: hier, akteur: "Test EL", rolle: "einsatzleiter" });
    } catch { refuse = true; }
    const st = (await sGet(DURCH_KEY, {}))[dwKey(TAG, "MA A")].schichten["b0:t0:p0"].st;
    expect(refuse || st === "durchgefuehrt", `aujourd'hui : écrit « ${st} » sous le cadenas`).toBe(true);
  });
});
