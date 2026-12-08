// ============================================================
//  M3 fix-gros2 (08.12.2026) — LES CORRECTIONS SOUS read_from["doku:fix_gros2_1208"],
//  lues sur le rendu statique des VRAIS écrans, AUS puis AN (même monde, même rendu).
//  Rouge sur b27562e58a pour chaque « AN » (l'écran d'avant n'a pas l'interrupteur).
//  Données inventées.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("../../lib/fixGros2.js", () => ({ FIX_GROS2_SCHALTER: "doku:fix_gros2_1208", fixGros2An: () => globalThis.__fixGros2 === true }));
vi.mock("../../supabase.js", () => ({ supabase: null, IST_STAGING: false, UMGEBUNG: "test", sitzungOertlichSchliessen: () => {} }));
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), modusFuer: () => "kv" }));
const mem = new Map();
globalThis.window = globalThis.window || Object.assign(globalThis, {
  localStorage: { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)),
    removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: () => null, length: 0 },
  addEventListener: () => {}, removeEventListener: () => {}, location: { href: "http://localhost/", search: "", hash: "" },
});

await import("../../lib/dokument/pdf.js");
const O = await import("../../lib/dokument/objekt.js");
const { gabaritFuerDokument } = await import("../../lib/dokument/gabarite.js");
const DokumentAnsicht = (await import("../../modules/dateien/components/DokumentAnsicht.jsx")).default;
const BaustellenPostfach = (await import("../../modules/dateien/components/BaustellenPostfach.jsx")).default;
const DiagnoseView = (await import("../../modules/diagnose/components/DiagnoseView.jsx")).default;
const { postfachTeam } = await import("../../modules/dateien/logic.js");
const { QueryClient, QueryClientProvider } = await import("@tanstack/react-query");
const { NK_QK } = await import("../../lib/audit/nichtkonformitaeten.js");

const an = (fn) => { globalThis.__fixGros2 = true; try { return fn(); } finally { globalThis.__fixGros2 = false; } };
afterEach(() => { globalThis.__fixGros2 = false; });

// ---- DokumentAnsicht ----
const dok = (zustand, extra = {}) => O.normDokument({ id: "dok-fg2-" + zustand.replace(/\W/g, ""), wurzel: "dok-fg2", version: 1,
  vorlage: "baustellen-checkliste", vorlageVersion: "3", zustand, felder: {},
  zeitraum: { von: "2026-10-26", bis: "2026-10-26" }, erstelltAm: "2026-10-26T08:00:00Z", ...extra });
const RUECK = { rueckgabe: { dateiId: "f-rueck", name: "signiert.pdf", ts: "2026-10-27T08:00:00Z" } };
const da = (d, p = {}) => renderToStaticMarkup(h(DokumentAnsicht, { dokument: d, kette: [d], gabarit: gabaritFuerDokument(d),
  darfSchreiben: true, akteur: "Frida Muster", onZustand: async () => ({}), onNeueVersion: async () => ({}), onRueckgabe: async () => ({}), ...p }));

describe("DokumentAnsicht sous l'interrupteur", () => {
  it("n°2 · « Als unterschrieben anerkennen » seulement si le modèle le permet (Entwurf + Rückgabe : non ; zurück erhalten : oui)", () => {
    const e = dok(O.Z_ENTWURF, RUECK);
    expect(O.uebergangPruefen(e.zustand, O.Z_UNTERSCHRIEBEN, e)).not.toBeNull();
    expect(da(e)).toContain('data-testid="dka-unterschrieben"');          // AUS : l'écran d'avant
    expect(an(() => da(e))).not.toContain('data-testid="dka-unterschrieben"');
    const z = dok(O.Z_ZURUECK, RUECK);
    expect(an(() => da(z))).toContain('data-testid="dka-unterschrieben"');
  });
  it("n°18 · « Ablehnung erfassen » aussi depuis « zurück erhalten »", () => {
    const z = dok(O.Z_ZURUECK, RUECK);
    expect(da(z)).not.toContain('data-testid="dka-abgelehnt"');
    expect(an(() => da(z))).toContain('data-testid="dka-abgelehnt"');
    const g = dok(O.Z_GESENDET);
    expect(an(() => da(g))).toContain('data-testid="dka-abgelehnt"');
    expect(an(() => da(dok(O.Z_ENTWURF)))).not.toContain('data-testid="dka-abgelehnt"');
  });
  it("n°20 · sans `onVersion`, le bouton de version est grisé", () => {
    const d = dok(O.Z_ENTWURF);
    expect(da(d)).not.toMatch(/class="dka-v-btn" disabled/);
    expect(an(() => da(d))).toMatch(/class="dka-v-btn" disabled=""/);
    expect(an(() => da(d, { onVersion: () => {} }))).not.toMatch(/class="dka-v-btn" disabled/);
  });
  it("n°17 · destinataires pas encore lus : le titre dit qu'on les lit", () => {
    const d = dok(O.Z_ENTWURF);
    const p = { onAppSenden: async () => ({}), darfSenden: true, empfaenger: null };
    expect(da(d, p)).toContain("Keine Person mit Zugang zur App ausgewählt.");
    expect(an(() => da(d, p))).toContain("Empfänger werden gelesen …");
  });
  it("n°21 · plus d'emoji sur le dépôt du retour : l'icône au trait", () => {
    const d = dok(O.Z_GESENDET);
    expect(da(d)).toContain("📎 ");
    expect(an(() => da(d))).not.toContain("📎");
  });
});

// ---- BaustellenPostfach ----
const WOCHE = (tag, monday, titel, addr) => ({ tag, monday, blocks: [{ addr, titles: Array(7).fill(titel), days: [{ uhrzeit: "07:00-15:00", anr: "A-7" }], pers: [], mat: [] }] });
const W1 = WOCHE("03.08-09.08.26", "2026-08-02T22:00:00.000Z", "Nordbogen", "Gleis 4");
const W2 = WOCHE("10.08-16.08.26", "2026-08-09T22:00:00.000Z", "Nordbogen", "Hafenstraße 9");
const bp = (weeks, { client = new QueryClient(), ...p } = {}) => renderToStaticMarkup(h(QueryClientProvider, { client },
  h(BaustellenPostfach, { data: { weeks, stammdaten: {} }, lnState: {}, drole: "master", toast: () => {}, baustelleKey: `${weeks[0].tag}|0`, ...p })));

describe("BaustellenPostfach sous l'interrupteur", () => {
  it("n°24 · pas de « Rechnungs-Zuordnung entfernen » quand rien n'est rattaché (seule l'A-Nr correspond)", () => {
    const rechnreg = { rows: [{ nr: "RE-1", anr: "A-7", betrag: 100 }] };
    const p = { rechnreg, updateWeek: () => {} };
    expect(bp([W1], p)).toContain("Rechnungs-Zuordnung entfernen");
    expect(an(() => bp([W1], p))).not.toContain("Rechnungs-Zuordnung entfernen");
  });
  it("n°9 · deux chantiers du même nom : le rattachement par le nom est dit", () => {
    expect(bp([W1, W2])).not.toContain("postfach.namensgleich");
    expect(an(() => bp([W1, W2]))).toContain('data-anker="postfach.namensgleich"');
    expect(an(() => bp([W1]))).not.toContain("postfach.namensgleich");
  });
  it("n°6 · une lecture tombée se dit (« nicht unbedingt leer »)", () => {
    const client = new QueryClient({ defaultOptions: { queries: { retryOnMount: false } } });   // l'échec reste l'état lu au rendu
    client.getQueryCache().build(client, { queryKey: NK_QK }).setState({ status: "error", error: new Error("netz"), fetchStatus: "idle" });
    expect(bp([W1], { client })).not.toContain("Teile dieses Dossiers konnten nicht geladen werden");
    const c2 = new QueryClient({ defaultOptions: { queries: { retryOnMount: false } } });
    c2.getQueryCache().build(c2, { queryKey: NK_QK }).setState({ status: "error", error: new Error("netz"), fetchStatus: "idle" });
    expect(an(() => bp([W1], { client: c2 }))).toContain("Teile dieses Dossiers konnten nicht geladen werden");
  });
  it("n°10 · deux homonymes = deux personnes (par maId), seulement sous l'interrupteur", () => {
    const ein = [{ block: 0, name: "Kai Muster", maId: "m1" }, { block: 0, name: "Kai Muster", maId: "m2" }, { block: 0, name: "Kai Muster", maId: "m1" }];
    expect(postfachTeam(null, 0, ein)).toEqual([{ name: "Kai Muster", funktion: "" }]);
    expect(postfachTeam(null, 0, ein, { nachId: true }).map((m) => m.maId)).toEqual(["m1", "m2"]);
  });
});

// ---- DiagnoseView ----
const dv = (p) => renderToStaticMarkup(h(QueryClientProvider, { client: new QueryClient() },
  h(DiagnoseView, { week: { blocks: [] }, lnState: {}, mitarbeiter: [], antraege: [], toast: () => {}, ...p })));

describe("DiagnoseView sous l'interrupteur", () => {
  it("n°11 · lecture seule : le fieldset ne grise plus tout ; les gestes d'écriture restent grisés", () => {
    const aus = dv({ nurLesen: true });
    expect(aus).toMatch(/<fieldset class="diagnose" disabled=""/);
    const html = an(() => dv({ nurLesen: true }));
    expect(html).not.toMatch(/<fieldset class="diagnose" disabled/);
    expect(html).toContain('<button class="linkbtn">↻ neu prüfen</button>');       // lecture : libre
    expect(html).toContain('data-anker="master-lese-umschalter"');
    expect(html).not.toMatch(/data-anker="master-lese-umschalter" disabled/);
    expect(html).toMatch(/data-anker="master-backup-herunterladen" class="btn-prim" disabled=""/);   // écriture : grisée
    expect(html).toMatch(/data-anker="master-dashboards-zuruecksetzen" class="btn-mini red" disabled=""/);
    const admin = an(() => dv({ nurLesen: false }));
    expect(admin).not.toMatch(/data-anker="master-dashboards-zuruecksetzen" class="btn-mini red" disabled/);
  });
  it("n°29 · les feux en jetons de thème (plus de hex de la palette claire en ligne)", () => {
    expect(dv({})).toMatch(/#2A6B45|#7A5A12|#8E2A2A/);
    expect(an(() => dv({}))).not.toMatch(/border-color:#2A6B45|border-color:#7A5A12|border-color:#8E2A2A/);
    expect(an(() => dv({}))).toContain("var(--st-ok)");
  });
});
