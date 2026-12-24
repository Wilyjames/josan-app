// ============================================================
//  VERNETZUNG V6.verw.2b + 2c (17.12.2026) — Papierkorb, Rückgängig, Pflichten, Rechte, Demo ; Stammdaten (wirkung/verwStamm.js) :
//   ① 29 gestes (29 pas de la dissection, 18 Abläufe), 3 déclencheurs ; aucun geste n'écrit (pas d'exécuteur) ; plafonds dits
//   ② Pflichtangaben manquantes (avec les Funktionen de la Verwaltung ; sans elle lue, rien), sortie atteinte, actif sans contrat
//   ③ données de personnes : aucun brouillon ne porte un nom, un e-mail ni une valeur de fiche
//  Données inventées. Rejoué en UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
const R = vi.hoisted(() => ({ stamm: null, vw: null }));
vi.mock("../../storage.js", async (orig) => ({ ...(await orig()), sGet: async (k, d) => (k === "app:stammdaten" ? R.stamm : d) }));
vi.mock("../../../modules/verwaltung/repository.js", () => ({ verwaltungRepository: { uebersicht: async () => R.vw } }));
vi.mock("../../../data/repositories/auditMappe.js", () => ({ auditMappeRepository: { liste: async () => [] } }));
vi.mock("../../../modules/kraftstoff/repository.js", () => ({ kraftstoffRepository: { leitstand: async () => ({ anfragen: [] }) } }));
vi.mock("../../../modules/audit/nachfassenRepository.js", () => ({ nachfassenRepository: { regardJe: async () => ({}) }, nachfassGlockeLaeuten: async () => false }));
vi.mock("../../../modules/arbeitsunfall/repository.js", () => ({ arbeitsunfallRepository: { eigene: async () => [], verbandbuch: async () => [] } }));
vi.mock("../../../modules/dateien/repository.js", () => ({ dateienRepository: { fotosList: async () => ({}), statusList: async () => ({}) } }));
vi.mock("../../dokument/ablage.js", () => ({ dokumentAblage: { liste: async () => [] } }));
vi.mock("../../../modules/datencenter/repository.js", () => ({ datencenterRepository: { quellen: async () => null } }));
vi.mock("../../../modules/datencenter/registerRepository.js", () => ({ registerRepository: { zeiger: async () => [] } }));
vi.mock("../../../modules/datencenter/zurueckRepository.js", () => ({ reportLesen: async () => ({ report: {} }) }));
vi.mock("../../../modules/notifications/repository.js", () => ({ notificationsRepository: { meldungenVomTyp: async () => [] } }));
vi.mock("../../audit/nichtkonformitaeten.js", async (orig) => ({ ...(await orig()), nichtkonformitaetenRepository: { liste: async () => [] } }));
import { VERNETZUNG_SCHALTER } from "../stufe.js";
import { vernetzungLeserKarteSetzen, AUSFUEHRER_SCHALTER } from "../leser.js";
import { wirkungKarteSetzen, wirkungLaden, vernetzungLauf, wirkungSchalter, ausloeserAlle, _bancLaufLeeren } from "../lauf.js";
import { gesteVon, gesteDeckel, gesteGrenzeText, _bancGestenLeeren } from "../gesten.js";
import { autopilotLeserSetzen, autopilotStufenSetzen } from "../../autopilot/autopilot.js";
import { VERW_STAMM_GESTEN, VERW_STAMM_AUSLOESER } from "../wirkung/verwStamm.js";

const ALLE = [VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER, wirkungSchalter("verw")];
const karte = (keys) => { const f = (k) => keys.includes(k); vernetzungLeserKarteSetzen(f); wirkungKarteSetzen(f); };
const autopilot = (n) => { autopilotLeserSetzen((k) => ["zwilling:autopilot_1214", "autopilot:verw_1214"].includes(k)); autopilotStufenSetzen({ verw: n }); };
const JETZT = new Date("2026-12-17T10:00:00Z");
const finden = async (id, jetzt = JETZT) => VERW_STAMM_AUSLOESER.find((a) => a.id === id).finden(new Map(), jetzt);
const MA = (id, x = {}) => ({ id, name: "Max Beispiel", email: "max@example.invalid", eintritt: "2025-01-01", datevPersonalnr: "1001", funktionen: ["HIB"], aktiv: true, ...x });
const VERBOTEN = /Beispiel|example|1001|HIB/;

function server() {
  const db = new Map(); let n = 0;
  return { db,
    anlegen: vi.fn(async (a) => { const da = [...db.values()].find((x) => x.schluessel === a.p_schluessel); if (da) return { ...da };
      n += 1; const z = { id: `a${n}`, schluessel: a.p_schluessel, geste: a.p_geste, entwurf: a.p_entwurf, stufe: a.p_stufe, status: { 2: "vorschlag", 3: "wartet_ja", 4: "einspruch_frist" }[a.p_stufe] }; db.set(z.id, z); return { ...z }; }),
    lesen: vi.fn(async () => [...db.values()]) };
}
beforeEach(() => { R.stamm = null; R.vw = { maFunktionen: {} }; _bancLaufLeeren(); _bancGestenLeeren(); vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT); });
afterEach(() => { vi.useRealTimers(); karte([]); vernetzungLeserKarteSetzen(null); wirkungKarteSetzen(null); autopilotLeserSetzen(null); autopilotStufenSetzen(null); });

describe("V6.verw.2b–2c · ① gestes et plafonds", () => {
  it("29 gestes sur 18 Abläufe, 3 déclencheurs ; V6.reprise : 4 exécuteurs (droits, ArbZG, Regelung) à 4, un au serveur après un Ja (C2-PLAFONDS, à 1 dans l'app) ; 22 à 1, 3 à 2", async () => {
    karte(ALLE); await wirkungLaden();
    expect(VERW_STAMM_GESTEN.length).toBe(30); // 23.12.2026 : 29 → 30 (st.wochenkontingentAlle)
    expect(new Set(VERW_STAMM_GESTEN.map((g) => g.ablauf)).size).toBe(18);
    expect(VERW_STAMM_GESTEN.filter((g) => g.ausfuehren).map((g) => g.id).sort()).toEqual(["re.jeKonto", "re.module", "st.arbzg", "st.baustelleArchiv", "st.regelung", "st.wochenkontingentAlle"]);
    expect(ausloeserAlle().filter((a) => VERW_STAMM_AUSLOESER.some((b) => b.id === a.id)).length).toBe(4); // 3 → 4 (idem)
    const d = VERW_STAMM_GESTEN.map((g) => gesteDeckel(gesteVon(g.id), {}));
    expect([d.filter((x) => x === 1).length, d.filter((x) => x === 2).length]).toEqual([22, 3]);
    expect(d.filter((x) => x === 4).length).toBe(4);
    expect(gesteDeckel(gesteVon("re.jeKonto"))).toBe(4);
    expect(gesteGrenzeText(gesteVon("st.parameter"))).toBe("Wird in der Stammdaten-Fiche des offenen Fensters gespeichert (setStammdaten, App.jsx): kein Schreibweg außerhalb: höchstens Stufe 1");
    expect(gesteGrenzeText(gesteVon("st.entfernen"))).toBe("Entfernen läuft in der Stammdaten-Fiche des offenen Fensters (App.jsx): ein Vorschlag, kein Schreibweg außerhalb: höchstens Stufe 2");   // V6.reprise : raison technique
  });
});

describe("V6.verw.2b–2c · ② ③ les déclencheurs", () => {
  it("Pflichtangaben manquantes d'une fiche active ; Funktion confirmée par la Verwaltung ; Verwaltung illisible → rien", async () => {
    R.stamm = { mitarbeiter: [MA("m1"), MA("m2", { eintritt: "", datevPersonalnr: "" }), MA("m3", { funktionen: [] }), MA("m4", { eintritt: "", austritt: "2026-11-30" }), MA("m5", { funktionen: [], eintritt: "" })] };
    R.vw = { maFunktionen: { m3: ["HIB"] } };
    const f = await finden("st.feldAendern");
    expect(f.map((x) => x.ctx)).toEqual([{ ma: "m2", felder: "DATEV-PNr., Eintritt" }, { ma: "m5", felder: "Funktion, Eintritt" }]);
    R.vw = null; expect(await finden("st.feldAendern")).toEqual([]);
  });
  it("sortie atteinte → Vorschlag « entfernen » ; actif sans contrat ni Wochenkontingent → Vorschlag", async () => {
    R.stamm = { mitarbeiter: [MA("m1", { austritt: "2026-12-16" }), MA("m2", { austritt: "2026-12-17" }), MA("m3", { austritt: "2027-01-31" })] };
    expect(await finden("st.entfernen")).toEqual([{ schluessel: "st.entfernen:m1:2026-12-16", ctx: { ma: "m1", austritt: "2026-12-16" } }]);
    const w = await finden("st.wochenkontingent");
    expect(w.every((x) => x.ctx.ma !== "m1")).toBe(true);   // une fiche sortie n'en reçoit pas
  });
  it("niveau 4 : tout reste un Vorschlag ; aucun brouillon ne porte un nom, un e-mail ni une valeur", async () => {
    karte(ALLE); autopilot(4); await wirkungLaden();
    R.stamm = { mitarbeiter: [MA("m2", { eintritt: "" }), MA("m1", { austritt: "2026-12-01" })] };
    const S = server();
    const r = await vernetzungLauf(S);
    expect(Object.keys(r.ergebnisse)).toEqual(["vorschlag"]);
    for (const a of S.db.values()) expect(VERBOTEN.test(JSON.stringify(a.entwurf)) || VERBOTEN.test(a.schluessel)).toBe(false);
  });
});
