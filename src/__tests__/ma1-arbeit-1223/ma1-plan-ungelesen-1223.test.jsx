// MA-1 · 23.12.2026 — une semaine pas lue n'est pas une semaine libre : Heute, Plan, Team, Stunden, Zwilling. Signal de MA-3 (lib/planUngelesen.js). DONNÉES INVENTÉES.
import { describe, it, expect, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { heldOhneEinsatz, heldPlanFehlt } from "../../modules/maTeamB1/heldImmer.js";
import { letzterPlanMerken, letzterPlanText } from "../../modules/ma-design/letzterPlan.js";
import { lageMitarbeiter, LAGE_STAND } from "../../lib/smart/lageMitarbeiter.js";
import { maAbend } from "../../modules/smart/profil/maAbend.js";
import { maKette, NICHT_BEKANNT } from "../../modules/maHeute/maKette.js";
import { leseFehlerRelesenSetzen } from "../../lib/leseFehler.js";
import { freiUngewiss, planLeerMelden, planNeuLesen, planZeitraumUngelesen, wocheUngelesenMelden, wocheGelesen, _planUngelesenVergessen } from "../../lib/planUngelesen.js";
const lies = (p) => readFileSync(new URL("../../modules/" + p, import.meta.url), "utf8");
const TAG = "21.12-27.12.26", heute = new Date("2026-12-23T08:00:00Z");
afterEach(() => _planUngelesenVergessen());

describe("plan pas lu", () => {
  it("le signal suit la semaine : ce jour, puis plus rien dès qu'elle est lue", () => {
    const andere = [{ tag: "14.12-20.12.26", monday: new Date(2026, 11, 14) }];
    expect(freiUngewiss(andere, heute)).toBe(false); wocheUngelesenMelden(TAG);
    expect(freiUngewiss(andere, heute)).toBe(true); expect(planZeitraumUngelesen(andere, new Date(2026, 11, 1), new Date(2026, 11, 31))).toBe(true);
    expect(planZeitraumUngelesen(andere, new Date(2026, 10, 1), new Date(2026, 10, 30))).toBe(false);
    wocheGelesen(TAG); expect(freiUngewiss(andere, heute)).toBe(false);
  });
  it("un droit refusé arrive vide, sans erreur : pas une seule semaine = pas lu ; « Erneut laden » relit alors tout le plan", async () => {
    expect(freiUngewiss([], heute)).toBe(false); planLeerMelden(true); expect(freiUngewiss([], heute)).toBe(true); expect(freiUngewiss([{ tag: "14.12-20.12.26", monday: new Date(2026, 11, 14) }], heute)).toBe(false);
    const relire = vi.fn(async () => {}); leseFehlerRelesenSetzen(relire);
    await planNeuLesen(); expect(relire).toHaveBeenLastCalledWith([]);
    wocheUngelesenMelden(TAG); await planNeuLesen(); expect(relire).toHaveBeenLastCalledWith(["plan:week:" + TAG]); leseFehlerRelesenSetzen(null); planLeerMelden(false);
  });
  it("arrivé vide : relu tout seul après 15 s ; une page qui a déjà lu une semaine n'a pas cette horloge (le bureau)", async () => {
    vi.useFakeTimers(); const relire = vi.fn(async () => {}); leseFehlerRelesenSetzen(relire);
    try { planLeerMelden(true); await vi.advanceTimersByTimeAsync(16000); expect(relire).toHaveBeenCalledTimes(1);
      _planUngelesenVergessen(); planLeerMelden(false); planLeerMelden(true); await vi.advanceTimersByTimeAsync(400000); expect(relire).toHaveBeenCalledTimes(1);
    } finally { vi.useRealTimers(); leseFehlerRelesenSetzen(null); }
  });
  it("MA-RECETTE P1 : relire oublie « gibt es nicht » pour le plan, sinon la réponse vide tenait deux minutes", () => {
    const quelle = (p) => readFileSync(new URL("../../lib/" + p, import.meta.url), "utf8");
    expect(quelle("planUngelesen.js")).toMatch(/export function planNeuLesen\(\) \{\s+vorNeuLesen\(\);/); expect(quelle("../data/repositories/planung.js")).toContain('planVorNeuLesenSetzen(() => abwesendVergessen("plan:"))'); expect(quelle("storage.js")).toContain("if(k.startsWith(praefix))abwesend.delete(k)");
  });
  it("« Deine Lage » : pas lu, jamais « nichts offen »", () => {
    const l = () => lageMitarbeiter({ data: { weeks: [] }, person: { name: "Anna Muster" }, jetzt: heute }).horizonte.map((h) => h.stand);
    expect(l()).not.toContain(LAGE_STAND.NICHT_GELESEN); planLeerMelden(true); expect(new Set(l())).toEqual(new Set([LAGE_STAND.NICHT_GELESEN]));
  });
  it("« Morgen » (dès 16 h) : pas lu, jamais « Morgen hast du keine Schicht »", () => {
    const abend = () => maAbend({ data: { weeks: [] }, person: { name: "Anna Muster" }, jetzt: new Date("2026-12-23T16:00:00Z") }).gelesen;
    expect(abend()).toBe(true); planLeerMelden(true); expect(abend()).toBe(false);
  });
  it("Team : « Plan nicht geladen » à la place de « Heute kein Einsatz », sans prochain Einsatz ; lu : comme avant", () => {
    const h = { ...heldOhneEinsatz(null, heute), ...heldPlanFehlt() }; expect(h.titel).toBe("Plan nicht geladen"); expect(h.ort).toContain("Du kannst trotzdem eine Schicht haben"); expect(h.ort).not.toContain("Kein Einsatz");
    expect(heldOhneEinsatz(null, heute).titel).toBe("Heute kein Einsatz");
  });
  it("Zwilling : « noch nicht bekannt », jamais « Keine Schicht geplant »", () => {
    expect(maKette({ schicht: undefined }).glieder[0].wert).toBe(NICHT_BEKANNT); expect(lies("maHeute/components/DeinStand.jsx")).toContain(": ungewiss ? undefined : null;");
  });
  it("chaque écran pose la question avant de dire « frei », « keine Einsätze », « 0:00 h » ou « alles erfasst »", () => {
    expect(lies("ma-design/MaHeute.jsx")).toMatch(/ungewiss && !V\.heute \? <PlanFehlt meId=.* : <HeldFrei/);
    const plan = lies("maDesign2/plan/Plan.jsx"); expect(plan).toContain("{fehlt || <Leer"); expect(plan).toContain("kurz = fehlt || ungewiss ? planWeg : <LeerKw.Provider"); expect(plan).toContain("{kopf}{fehlt}<EntzogeneSchichten"); expect(plan).toContain('ungewiss ? "–" : tt("frei")');
    const std = lies("maDesign2/stunden/Stunden.jsx"); expect(std).toContain('{monFehlt ? "–" : fmtH(mNet)}'); expect(std).toContain("planFehlt && !miss.length ? <span>{NG}</span>"); expect(lies("zwillingNeu/mein/MaSeiteTor.jsx")).toContain("ungewiss && gelesene && !gelesene.length ? null : gelesene"); expect(std).toContain("uFehlt.buero || planFehlt");
  });
  it("le dernier plan connu, avec son heure : même compte, sept jours au plus, rien du passé ; la nuit d'hier reste jusqu'à midi", () => {
    const m = new Map(), speicher = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }, am = new Date("2026-12-23T05:12:00Z");
    const s = (start, uhrzeit) => ({ start: new Date(start), uhrzeit, baustelle: "Baustelle Nord · Los 1" });
    letzterPlanMerken({ konto: "a", jetzt: am, speicher, schichten: [s("2026-12-22T21:00:00Z", "22:00-06:00"), s("2026-12-23T06:00:00Z", "07:00-15:00"), s("2026-12-24T06:00:00Z", "07:00-15:00")] });
    const t = (j, k = "a") => letzterPlanText(k, new Date(j), speicher);
    expect(t("2026-12-23T12:00:00Z")).toBe("Zuletzt gelesen heute 06:12: Mi., 23.12. · 07:00 – 15:00 · Baustelle Nord; Do., 24.12. · 07:00 – 15:00 · Baustelle Nord. Das kann sich geändert haben.");
    expect(t("2026-12-23T05:20:00Z")).toContain("22:00 – 06:00"); expect(t("2026-12-24T08:00:00Z")).toMatch(/^Zuletzt gelesen Mi., 23\.12\. 06:12: Do\./);
    expect(t("2026-12-23T12:00:00Z", "b")).toBe(""); expect(t("2026-12-26T08:00:00Z")).toBe("Zuletzt gelesen Mi., 23.12. 06:12: keine weitere Schicht. Das kann sich geändert haben."); expect(t("2026-12-31T08:00:00Z")).toBe("");
  });
});
