// 25.12.2026 — « Genehmigen und Ersatz übernehmen » : un appui, un Rückgängig. Monde inventé.
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
const GLOCKEN = [], WEG = [];
vi.mock("../../notifications/repository.js", async (orig) => { const echt = await orig(); return { ...echt, notificationsRepository: { ...echt.notificationsRepository, sende: async (n) => { GLOCKEN.push(n); return n; }, zurueckziehen: async (id) => { WEG.push(id); } } }; });
const { sonstigeAntraegeRepository: repo, SONSTIGE_KEY } = await import("../../antraege/repository.js");
const { tauschTun, tauschZurueck, tauschText, platzZurueck } = await import("../tauschLoesen.js");
const { tauschWeg } = await import("../ersatzLoesen.js");

const WT = "21.12-27.12.26", REF = { weekTag: WT, block: 0, tag: 4, pi: 0, datum: "2026-12-25", baustelle: "Nord", label: "Fr 25.12. · Nord" };
const A = { id: "t1", typ: "tausch", name: "Person p1", mitarbeiterId: "p1", zielMitarbeiterId: "p3", status: "umgesetzt", umgesetztVon: "chefin", planGeschrieben: true, schichtRef: REF };
const woche = (name = "Person p3", maId = "p3", mehr = {}) => ({ tag: WT, monday: "2026-12-21", blocks: [{ titles: Array(7).fill("Nord"), days: Array.from({ length: 7 }, () => ({ uhrzeit: "07:00-15:00" })), pers: [{ perDay: Array.from({ length: 7 }, (_, d) => (d === 4 ? { funktion: "BüP", gemeldet: name, maId, abgerechnet: "", ...mehr } : { funktion: "", gemeldet: "", abgerechnet: "" })) }] }] });
const haus = (w, mehr = {}) => ({ fenster: async () => ({ weeks: [w], stammdaten: { mitarbeiter: [{ id: "p1", name: "Person p1" }, { id: "p3", name: "Person p3" }] }, updateWeek: (_, f) => f(w) }), monatZu: async () => false, bestaetigung: async () => ({ marke: () => 0, warten: async () => ({ ok: true }) }), warten: async () => {}, ...mehr });
const zelle = (w) => w.blocks[0].pers[0].perDay[4], lies = async () => (await repo.uebersicht()).antraege.find((x) => x.id === "t1");
beforeEach(async () => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; GLOCKEN.length = 0; WEG.length = 0; await sSet(SONSTIGE_KEY, { antraege: [A], checkins: [] }); });

describe("la place de l'échange revient", () => {
  it("l'écriture de l'app, avec le nom et l'identifiant ; déjà revenue : rien n'est écrit", async () => {
    const w = woche(); await platzZurueck(A, haus(w)); expect(zelle(w)).toMatchObject({ gemeldet: "Person p1", maId: "p1" });
    const h = haus(w, { bestaetigung: async () => { throw new Error("nichts zu schreiben"); } }); await platzZurueck(A, h);
  });
  it("quelqu'un d'autre y est, le mois est fermé, le serveur refuse, le plan n'est pas là : refus avec la raison, la place reste", async () => {
    const w = woche("Person p9", "p9"); await expect(platzZurueck(A, haus(w))).rejects.toThrow(); expect(zelle(w).gemeldet).toBe("Person p9");
    const z = woche(); await expect(platzZurueck(A, haus(z, { monatZu: async () => true }))).rejects.toThrow(/Monat ist abgeschlossen/); expect(zelle(z).gemeldet).toBe("Person p3");
    await expect(platzZurueck(A, haus(woche(), { bestaetigung: async () => ({ marke: () => 0, warten: async () => ({ ok: false, refus: { text: "Gerade geändert." } }) }) }))).rejects.toThrow("Gerade geändert.");
    await expect(platzZurueck(A, haus(woche(), { fenster: async () => null }))).rejects.toThrow(/nicht geladen/);
  });
});
describe("un seul Rückgängig", () => {
  const erg = { ergebnisse: [], eingesetzt: [] }, ohne = { wer: "chefin", frisch: async () => {}, ersatzWeg: async () => [] };
  it("l'Ersatz d'abord, puis l'échange ; l'Antrag retourne in Prüfung, les deux l'apprennent, l'ancienne cloche part", async () => {
    const w = woche(), ordre = []; expect(await tauschZurueck({ erg, antrag: A }, { ...ohne, reposit: repo, ersatzWeg: async () => { ordre.push("ersatz"); return []; }, platz: async (a) => { ordre.push("platz"); await platzZurueck(a, haus(w)); } })).toBe("");
    expect(ordre).toEqual(["ersatz", "platz"]); expect(zelle(w).gemeldet).toBe("Person p1");
    expect(await lies()).toMatchObject({ status: "pruefung", umgesetztVon: null, planGeschrieben: false, ruecknahmeVon: "chefin" });
    expect(GLOCKEN.map((g) => g.an)).toEqual(["ma:p1", "ma:p3"]); expect(WEG).toContain("tausch-fertig:t1:p3");
  });
  it("l'Ersatz ne revient pas : l'échange n'est pas touché ; l'échange ne revient pas : dit, l'Antrag reste umgesetzt", async () => {
    const platz = vi.fn(); expect(await tauschZurueck({ erg, antrag: A }, { ...ohne, reposit: repo, ersatzWeg: async () => ["Geht nicht."], platz })).toBe("Geht nicht."); expect(platz).not.toHaveBeenCalled();
    expect(await tauschZurueck({ erg, antrag: A }, { ...ohne, reposit: repo, platz: async () => { throw new Error("Gerade geändert."); } })).toBe("Der Ersatz ist zurückgenommen, der Tausch steht noch im Plan: Gerade geändert."); expect((await lies()).status).toBe("umgesetzt");
  });
  it("sans échange (l'Ersatz direct), l'Antrag n'est pas touché", async () => { expect(await tauschZurueck({ erg }, { ...ohne, reposit: { tauschUmsetzungZuruecknehmen: () => { throw new Error("nein"); } } })).toBe(""); });
  it("le magasin : droit, motif et statut", async () => {
    const z = { id: "t1", grund: "x", akteur: "chefin", rolle: "chefin", zuruecktragen: vi.fn() };
    await expect(repo.tauschUmsetzungZuruecknehmen({ ...z, rolle: "lohn" })).rejects.toThrow(/zuständige Stelle/); await expect(repo.tauschUmsetzungZuruecknehmen({ ...z, grund: " " })).rejects.toThrow(/Grund/);
    await sSet(SONSTIGE_KEY, { antraege: [{ ...A, status: "genehmigt" }], checkins: [] }); await expect(repo.tauschUmsetzungZuruecknehmen(z)).rejects.toThrow(/eingetragener Tausch/); expect(z.zuruecktragen).not.toHaveBeenCalled();
  });
});
describe("l'appui", () => {
  const p = { name: "Person p5", maId: "p5", gesendet: true };
  it("dit tout, garde l'échange pour le retour, et relie sa voiture (drin)", async () => {
    const tun = vi.fn(async () => ({ eingesetzt: [p], dazu: ["Bett"], hinweise: [], nicht: [], ergebnisse: [{}] })), weg = {};
    const x = await tauschTun({ antrag: A, weg, getauscht: "Person p3 übernimmt Fr 25.12., Nord, von Person p1." }, tun);
    expect(x.text).toBe("Tausch genehmigt: Person p3 übernimmt Fr 25.12., Nord, von Person p1. Person p5 eingesetzt und informiert, Bett eingetragen."); expect(x.antrag).toBe(A); expect(tun).toHaveBeenCalledWith([{ ding: "t1", weg }], { drin: [`${WT}|0|4`] });
  });
  it("l'Ersatz refusé après l'échange : la raison, et l'échange se reprend quand même ; refusé seul : rien à reprendre", async () => {
    const tun = async () => ({ eingesetzt: [], hinweise: [], nicht: [["t1", "Zu wenig Ruhe."]], ergebnisse: [] });
    expect((await tauschTun({ antrag: A, weg: {}, getauscht: "x" }, tun))).toMatchObject({ text: "Tausch genehmigt: x. Zu wenig Ruhe.", antrag: A }); expect((await tauschTun({ antrag: A, weg: {} }, tun)).erg).toBe(null);
    expect(tauschText({ eingesetzt: [{ name: "Person p5" }] })).toBe("Person p5 eingesetzt.");
  });
  it("la voiture de l'échange change de personne", async () => {
    const w = woche("Person p1", "p1"), f = { id: "f1", datum: "2026-12-25", baustelle: "Nord", fahrerId: "p9", fahrerName: "Person p9", plaetze: 1, mitfahrer: [{ maId: "p1", name: "Person p1" }] };
    const g = { schichten: [{ id: `${WT}|1|5`, bau: "Süd", personen: [{ id: "p5", name: "Person p5" }] }], faelltAus: [] };
    const x = await tauschWeg({ stand: { weeks: [w] }, r: { optionen: [{}] } }, g, { id: `${WT}|0|4`, bau: "Nord", iso: "2026-12-25", von: { id: "p1", name: "Person p1" }, ziel: { id: "p3", name: "Person p3" } }, { darf: () => true, fahrten: [f], jetzt: Date.parse("2026-12-24T08:00:00Z") });
    expect(x.begleit.map((b) => [b.aktion.art, b.aktion.werte.name])).toEqual([["fahrt.aussteigen", "Person p1"], ["fahrt.mitfahren", "Person p3"]]); expect(x.folgen).toEqual(["Person p3 fährt bei Person p9 mit"]);
  });
});
