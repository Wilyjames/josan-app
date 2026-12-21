// Repris par rev-zeitbefund 1111 (sans .rouge, VERT après correction) — constat d'origine : une Ist-Zeit de 20 heures (faute de frappe « 03:00 » pour « 15:00 ») est enregistrée et LIBÉRÉE sans une question — à verdir par la correction dans src/modules/zeitbefund/repository.js (`istSetzen`, l. 471) et les deux écrans qui l'appellent
// ============================================================
//  PARCOURS 092 (11.11.2026) · Administrator (master) · heures — saisie
//  fausse.
//
//  GESTES JOUÉS (build de prod local, monde de banc PGlite, Playwright,
//  1366×768, compte master), Schicht Karlsruhe Gbf, lundi 09.11.2026,
//  Arvid Brachfeld, Plan 07:00–15:00 :
//   ① Durchführung › Präsenz-Kontrolle : Ist von 07:00, puis Ist bis 03:00
//     (au lieu de 15:00), Tab → aucune question, la case est écrite
//     `st: "ok"` (`istMarkeNachKorrektur` : le master libère d'office), la
//     colonne Differenz affiche « +12:00 » ;
//   ② Zeiterfassung : 07:00 / 03:00 › « Speichern » → « Gespeichert. » ›
//     « Freigeben » → Vorschlag « 19 h 00 aus den Ist-Zeiten ».
//  Vingt heures d'affilée sur un poste de huit partent dans la paie. Le
//  format est jugé (normierteIstZeit, « 25:00 », « 5,5 », « abc », « 😀 »
//  sont bien refusés), la vraisemblance jamais.
//
//  CORRECTION PROPOSÉE (décision de seuil au propriétaire) : à la porte, une
//  plage dont la durée brute dépasse 14 h (`netMinutes` de lib/lohn.js, la
//  seule autorité de durée) n'est écrite qu'avec `langBestaetigt: true` ;
//  sinon refus « Ist-Zeit über 14 Std. — bitte prüfen (Tippfehler?) ». Les
//  deux écrans (Zeiterfassung.jsx `istSetzen`/`istFreigeben` l. 369-394,
//  PraesenzKontrolle.jsx `istSetzen` l. 473-512) posent alors la question
//  par `frage()` (« 07:00–03:00 = 20 Std. bei 8 Std. Plan — so speichern? »)
//  et repassent le drapeau. Une Nachtschicht normale (22:00–06:00 = 8 h)
//  ne voit rien.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sGet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../lib/roles.js";
import { eKey } from "../../modules/zeitbefund/adapter.js";
import { zeitbefundRepository } from "../../modules/zeitbefund/repository.js";

const WOCHE = "09.11-15.11.26";
const ORT = { weekTag: WOCHE, bi: 0, d: 0, pi: 1 };
const K = eKey(WOCHE, 0, 0, 1);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  setVerlaufAkteur(null); setSchreibRechteAktuell(null);
});

const setzen = (von, bis, extra = {}) => zeitbefundRepository.istSetzen({ sid: "sid-parcours-092-b",
  tag: "2026-11-09", person: { name: "Muster, Max (erfunden)" }, ort: ORT, von, bis,
  abgleich: "ok", planNetto: 450, akteur: "Master (erfunden)", rolle: "master", ...extra });

describe("PARCOURS 092 · une Ist-Zeit invraisemblable ne part pas en paie sans question", () => {
  it("07:00–03:00 (20 h pour un Plan de 8 h) sans confirmation : refusé, rien d'écrit", async () => {
    await expect(setzen("07:00", "03:00")).rejects.toThrow(/14 Std|prüfen/i);
    expect((await sGet("state:ist", {}))[K]).toBeUndefined();
  });

  it("la même plage, confirmée à l'écran, s'écrit (le geste reste possible)", async () => {
    await setzen("07:00", "03:00", { langBestaetigt: true });
    expect((await sGet("state:ist", {}))[K]).toMatchObject({ von: "07:00", bis: "03:00" });
  });

  it("contre-épreuve : une Nachtschicht ordinaire 22:00–06:00 passe sans question", async () => {
    await setzen("22:00", "06:00");
    expect((await sGet("state:ist", {}))[K]).toMatchObject({ von: "22:00", bis: "06:00", st: "ok" });
  });
});
