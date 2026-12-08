// ============================================================
//  AUDIT modA (08.12.2026) — bancs de COMPORTEMENT des écrans (moteur de hooks
//  `miniHooks.js` du dépôt : pas de jsdom, on appelle les composants, on joue
//  leurs effets, on « tape » leurs boutons). Rouges sur c7856fce90, verts après.
//   A1 Bautagebuch (bureau) : un profil sans baustellen.write (42501) ne voit pas un « Keine Berechtigung » rouge.
//   A2 Bautagebuch (Sakra) : la lecture du jour qui échoue n'est pas un formulaire vide qu'on peut envoyer.
//   A3 Verbandbuch : deux taps dans le même tour = un seul « bearbeitet ».
//   A4 Erfahrung : deux taps sur « Lehre festhalten » = une seule écriture.
//   A5 Anforderungen : un refus d'« Erinnern » s'affiche comme une erreur.
//   A6 Phase C « Plan geändert » : deux taps sur « Nach Plan aktualisieren » = un passage.
//  Données INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { miniReact, rendern, finden, text, zuruecksetzen } from "../../modules/anforderungen/__tests__/miniHooks.js";

vi.mock("react", async (orig) => miniReact(await orig()));
const PLANFOLGER = vi.hoisted(() => ({ rufe: 0, fertig: null }));
vi.mock("../../lib/dokument/planFolger.js", () => ({
  nachPlanAktualisieren: async () => { PLANFOLGER.rufe += 1; await new Promise((ok) => { PLANFOLGER.fertig = ok; }); return { geschrieben: true }; },
}));
const R = await import("react");
const { _readFromFuerBank } = await import("../../data/backendFlag.js");
// Les modules lourds se chargent ICI, hors du délai de chaque cas (sous charge, leur première transformation dépasse 20 s).
await import("../../modules/bautagebuch/components/BautagebuchBuero.jsx");
await import("../../modules/bautagebuch/components/BautagebuchEintrag.jsx");
await import("../../modules/arbeitsunfall/components/Verbandbuch.jsx");
await import("../../modules/erfahrung/components/ErfahrungAbschnitt.jsx");
await import("../../modules/anforderungen/components/DispoAnforderungen.jsx");
await import("../../modules/phasec/PlanVeraltetLeiste.jsx");

const ruhe = async () => { for (let k = 0; k < 30; k++) await Promise.resolve(); };
function stubLocalStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}
function bancClient(antwort) {
  const c = { rufe: [] };
  c.rpc = async (name, args) => { c.rufe.push({ name, args }); return antwort(name, args); };
  return c;
}

beforeEach(() => { zuruecksetzen(); vi.stubGlobal("localStorage", stubLocalStorage()); vi.spyOn(console, "warn").mockImplementation(() => {}); });
afterEach(() => { _readFromFuerBank(null); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

const SPANNE = { von: "2026-12-01", bis: "2026-12-07" };

describe("A1 · Bautagebuch du bureau : le refus de droit n'est pas une erreur rouge", () => {
  it("42501 (pas de baustellen.write) : l'écran se tait, comme le livre (eintraegeFuerDoku) et le Verbandbuch", async () => {
    const Rp = await import("../../modules/bautagebuch/repository.js");
    const client = bancClient(() => ({ data: null, error: { code: "42501", message: "Keine Berechtigung" } }));
    Rp._bancClientSetzen(client);
    const { default: Buero } = await import("../../modules/bautagebuch/components/BautagebuchBuero.jsx");
    const baum = await rendern(<Buero spanne={SPANNE} an={true} />, R);
    expect(client.rufe.map((x) => x.name)).toEqual(["bautagebuch_liste"]);
    expect(text(baum), "un « Keine Berechtigung » rouge sur un écran que ce profil ne peut pas servir").not.toContain("Keine Berechtigung");
    expect(baum).toBeNull();
    Rp._bancClientSetzen(null);
  });
  it("témoin : une autre panne se DIT (role=alert), elle ne se tait pas", async () => {
    const Rp = await import("../../modules/bautagebuch/repository.js");
    Rp._bancClientSetzen(bancClient(() => ({ data: null, error: { code: "XX000", message: "Serverfehler" } })));
    const { default: Buero } = await import("../../modules/bautagebuch/components/BautagebuchBuero.jsx");
    const baum = await rendern(<Buero spanne={SPANNE} an={true} />, R);
    expect(finden(baum, "role", "alert").map(text).join("")).toContain("Serverfehler");
    Rp._bancClientSetzen(null);
  });
});

const SCHICHT = { weekTag: "KW49-AUD", block: 0, tag: 1, baustelle: "Bahnhof Probe", binSakra: true, funktion: "SAKRA", team: [], dd: new Date(2026, 11, 8) };
const speicherKnopf = (baum) => finden(baum, "className", "mx-btn gold")[0];

describe("A2 · Bautagebuch du Sakra : une lecture en échec n'est pas une journée vide", () => {
  it("refus du serveur à la lecture : l'écran le dit, et l'envoi (qui écraserait l'entrée existante) attend", async () => {
    const Rp = await import("../../modules/bautagebuch/repository.js");
    const client = bancClient((name) => (name === "bautagebuch_schicht_lesen"
      ? { data: null, error: { code: "P0001", message: "Lesen fehlgeschlagen" } }
      : { data: { id: "00000000-0000-4000-8000-0000000000a2", neue_behinderungen: [] }, error: null }));
    Rp._bancClientSetzen(client);
    const { default: Eintrag } = await import("../../modules/bautagebuch/components/BautagebuchEintrag.jsx");
    const baum = await rendern(<Eintrag schicht={SCHICHT} me={{ name: "Anna Probe" }} onClose={() => {}} />, R);
    expect(finden(baum, "data-anker", "bautagebuch.lesefehler"), "la lecture tombée ne se dit pas").toHaveLength(1);
    const k = speicherKnopf(baum);
    expect(k.props.disabled, "« Bautagebuch speichern » reste offert sur un formulaire vide").toBe(true);
    k.props.onClick(); await ruhe();
    expect(client.rufe.filter((x) => x.name === "bautagebuch_schreiben"), "le formulaire vide est parti").toEqual([]);
    Rp._bancClientSetzen(null);
  });
  it("témoin : sans réseau, le formulaire reste ouvert à la saisie (le brouillon part plus tard)", async () => {
    const Rp = await import("../../modules/bautagebuch/repository.js");
    Rp._bancClientSetzen({ rpc: async () => { throw new TypeError("Failed to fetch"); } });
    const { default: Eintrag } = await import("../../modules/bautagebuch/components/BautagebuchEintrag.jsx");
    const baum = await rendern(<Eintrag schicht={SCHICHT} me={{ name: "Anna Probe" }} onClose={() => {}} />, R);
    expect(finden(baum, "data-anker", "bautagebuch.lesefehler")).toEqual([]);
    expect(speicherKnopf(baum).props.disabled).toBe(false);
    Rp._bancClientSetzen(null);
  });
});

describe("A3 · Verbandbuch : deux taps sur « Als bearbeitet markieren » = un appel", () => {
  it("la garde est synchrone", async () => {
    _readFromFuerBank({ "arbeitsunfall:bearbeitung_1130": "an" });
    const Ar = await import("../../modules/arbeitsunfall/repository.js");
    let fertig = null; let bearbeitet = 0;
    const ZEILE = { id: "00000000-0000-4000-8000-0000000000a3", unfall_am: "2026-12-07T08:00:00Z", gemeldet_am: "2026-12-07T09:00:00Z",
      ma_name: "Person Probe", baustelle: "Bahnhof Probe", hergang: "erfunden", koerperteil: "Hand", erste_hilfe: true, arbeitsunfaehig: false };
    Ar._bancClientSetzen({ rpc: async (name) => {
      if (name === "verbandbuch_lesen") return { data: [ZEILE], error: null };
      bearbeitet += 1; await new Promise((ok) => { fertig = ok; });
      return { data: { ...ZEILE, bearbeitet_am: "2026-12-08T10:00:00Z" }, error: null };
    } });
    const { default: Verbandbuch } = await import("../../modules/arbeitsunfall/components/Verbandbuch.jsx");
    const baum = await rendern(<Verbandbuch toast={() => {}} />, R);
    const knopf = finden(baum, "data-anker", "verbandbuch.bearbeitet");
    expect(knopf).toHaveLength(1);
    knopf[0].props.onClick(); knopf[0].props.onClick(); await ruhe();
    expect(bearbeitet, "deux « bearbeitet » pour un geste").toBe(1);
    if (fertig) fertig(); await ruhe();
    Ar._bancClientSetzen(null);
  });
});

describe("A4 · Erfahrung : deux taps sur « Lehre festhalten » = une écriture", () => {
  it("la garde est synchrone ; le second tap ne fait pas naître « Diese Lehre gibt es schon »", async () => {
    const { ErfahrungKarte } = await import("../../modules/erfahrung/components/ErfahrungAbschnitt.jsx");
    let fertig = null;
    const onSchreiben = vi.fn(() => new Promise((ok) => { fertig = ok; }));
    const erfahrung = { bereich: "ln", kontext: { kunde: "Musterbahn" }, gelesen: true,
      lehren: { treffen: [], unklar: [], geschlossen: [] }, statistik: null,
      quellenKandidaten: [{ verlaufId: "v1", am: "2026-12-01T08:00:00Z", aktion: "ln_abgelehnt", text: "erfunden" }], verlauf: [] };
    const baum = await rendern(<ErfahrungKarte erfahrung={erfahrung} darfSchreiben onSchreiben={onSchreiben} />, R);
    const knopf = finden(baum, "data-anker", "erfahrung.festhalten-speichern");
    expect(knopf).toHaveLength(1);
    knopf[0].props.onClick(); knopf[0].props.onClick(); await ruhe();
    expect(onSchreiben, "deux écritures pour un geste").toHaveBeenCalledTimes(1);
    if (fertig) fertig({ neu: true }); await ruhe();
  });
});

describe("A5 · Anforderungen : un refus d'« Erinnern » est une erreur, pas un succès", () => {
  it("le toast porte « err »", async () => {
    const { default: DispoAnforderungen } = await import("../../modules/anforderungen/components/DispoAnforderungen.jsx");
    const lesung = { anforderungen: [{ id: "anf-1", typ: "ln_anfordern", gesamt: 1, erledigt: 0, ueberfaellig: 1, meine: true,
      faelligkeit: { gruppe: "dringend", etikett: "überfällig", ueberfaellig: true }, empfaenger: [] }] };
    const repo = { lesen: async () => lesung, erinnern: async () => { throw new Error("Keine Berechtigung"); } };
    const toast = vi.fn();
    const baum = await rendern(<DispoAnforderungen repo={repo} toast={toast} />, R);
    const knopf = finden(baum, "data-anker", "team.anforderungen.alle-erinnern");
    expect(knopf).toHaveLength(1);
    knopf[0].props.onClick(); await ruhe();
    expect(toast).toHaveBeenCalledTimes(1);
    expect(toast.mock.calls[0][1], "le refus s'affiche comme un succès").toBe("err");
  });
});

describe("A6 · Phase C « Plan geändert » : deux taps = un passage", () => {
  it("la garde est synchrone ; le second tap ne dit pas « nichts neu erzeugt » après « angelegt »", async () => {
    _readFromFuerBank({ "dokument:nachfuehren_auf_kommando": "an" });
    const K = await import("../../lib/dokument/nachfuehrenAufKommando.js");
    const { darfSchreiben, schreibRechteAktuell } = await import("../../lib/roles.js");
    expect(darfSchreiben("dateien", "master", schreibRechteAktuell()), "précondition : le profil écrit les documents").toBe(true);
    K._veraltetLeeren();
    K.veraltetMerken({ id: "dok-a6", version: 2, vorlage: "checkliste", baustelle: "Bahnhof Probe|0" }, { gruppe: "Kunde|Bahnhof Probe" });
    const { default: Leiste } = await import("../../modules/phasec/PlanVeraltetLeiste.jsx");
    const toast = vi.fn();
    const baum = await rendern(<Leiste data={{ weeks: [] }} drole="master" toast={toast} />, R);
    const knopf = finden(baum, "data-anker", "plan-veraltet.aktualisieren");
    expect(knopf).toHaveLength(1);
    knopf[0].props.onClick(); knopf[0].props.onClick(); await ruhe();
    expect(PLANFOLGER.rufe, "deux passages pour un geste").toBe(1);
    if (PLANFOLGER.fertig) PLANFOLGER.fertig(); await ruhe();
    K._veraltetLeeren();
  });
});

describe("A7 · Verbandbuch : « nicht nötig » n'est plus une impasse", () => {
  it("AU prolongée : la ligne « nicht nötig » offre « BG-Unfallanzeige doch erstattet », qui part par la même porte", async () => {
    _readFromFuerBank({ "arbeitsunfall:bearbeitung_1130": "an" });
    const Ar = await import("../../modules/arbeitsunfall/repository.js");
    const rufe = [];
    const ZEILE = { id: "00000000-0000-4000-8000-0000000000a7", unfall_am: "2026-12-01T08:00:00Z", gemeldet_am: "2026-12-01T09:00:00Z",
      ma_name: "Person Probe", baustelle: "Bahnhof Probe", hergang: "erfunden", koerperteil: "Fuß", erste_hilfe: true, arbeitsunfaehig: true,
      bearbeitet_am: "2026-12-02T10:00:00Z", bg_anzeige: "nicht_noetig" };
    Ar._bancClientSetzen({ rpc: async (name, args) => { rufe.push({ name, args }); return name === "verbandbuch_lesen" ? { data: [ZEILE], error: null } : { data: { ...ZEILE, bg_anzeige: "erstattet", bg_anzeige_am: "2026-12-08" }, error: null }; } });
    const { default: Verbandbuch } = await import("../../modules/arbeitsunfall/components/Verbandbuch.jsx");
    const baum = await rendern(<Verbandbuch toast={() => {}} />, R);
    const knopf = finden(baum, "data-anker", "verbandbuch.bg-doch-erstattet");
    expect(knopf, "aucun geste pour une AU prolongée après « nicht nötig »").toHaveLength(1);
    knopf[0].props.onClick(); await ruhe();
    expect(rufe.filter((x) => x.name === "verbandbuch_bearbeiten").map((x) => x.args)).toEqual([{ p_id: ZEILE.id, p_bg: "erstattet", p_bg_am: null }]);
    Ar._bancClientSetzen(null);
  });
});
