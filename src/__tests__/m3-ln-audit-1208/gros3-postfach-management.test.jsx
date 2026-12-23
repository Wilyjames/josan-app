// ============================================================
//  M3 · AUDIT COMPLET 08.12 — gros-3, les constats de LnPostfach.jsx et de LnManagementView.jsx.
//  Clé ln:audit_fix_1208 (AUS = l'écran d'hier) ; sans clé : n°16 et n°19 (fuseau), n°18 et n°24 (gardes).
//  Fixtures inventées (préfixe P-), aucune donnée réelle.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("../../supabase.js", () => ({ supabase: null, IST_STAGING: false, UMGEBUNG: "test", sitzungOertlichSchliessen: () => {} }));

const WELT = vi.hoisted(() => ({ dokumente: [], kw: [], stand: null, zeiger: [] }));
vi.mock("@tanstack/react-query", () => ({
  onlineManager: { isOnline: () => true, subscribe: () => () => {} },   // 23.12 : data/queryClient.js les lit au chargement (reprise après une coupure)
  useQuery: ({ queryKey }) => ({
    data: String(queryKey && queryKey[0]) === "dokumente" ? WELT.dokumente
      : String(queryKey && queryKey[0]) === "dokumentregister" ? WELT.zeiger
        : (String(queryKey && queryKey[0]) === "ln" && String(queryKey[2]) === "stand") ? WELT.stand
          : WELT.kw,
  }),
  useQueryClient: () => ({ invalidateQueries: () => {} }),
  QueryClient: class { getQueryCache() { return { subscribe: () => () => {} }; } constructor() { this.inert = true; } invalidateQueries() {} },
  QueryClientProvider: ({ children }) => children,
  useMutation: () => ({ mutate: () => {}, mutateAsync: async () => {}, isPending: false }),
}));

const { default: LnPostfach } = await import("../../modules/ln/components/LnPostfach.jsx");
const { lnAuditFixSetzen } = await import("../../modules/ln/auditFix1208.js");
const PF = await import("../../modules/ln/postfach.js");

afterEach(() => { lnAuditFixSetzen(null); });

const LEER_STAND = () => ({ kwAbschluesse: [], erwartungen: [], ausnahmen: [], prioritaeten: {} });
const WOCHE = { tag: "27.09-03.10.26", monday: "2026-09-27",
  blocks: [{ titles: ["P-Baustelle A"], days: [{ kunde: "P-Kunde", anr: "A-104", uhrzeit: "07:00" }] }] };
function rendre(props = {}) {
  WELT.dokumente = []; WELT.kw = []; WELT.stand = LEER_STAND();
  return renderToStaticMarkup(createElement(LnPostfach, { data: { weeks: [WOCHE], stammdaten: { schreibrechte: null } },
    schichten: null, drole: "lnb", akteur: "P-Manager",
    lnState: { "27.09-03.10.26|0|0": { st: "whatsapp", fileId: "f-p", ts: "2026-09-30T07:00:00.000Z" } }, ...props }));
}
const zuordnenKnopf = (h) => { const i = h.indexOf('data-anker="ln-postfach.zuordnen"'); const a = h.lastIndexOf("<button", i); return h.slice(a, h.indexOf(">", i) + 1); };
const SRC = (f) => readFileSync(f, "utf8");

describe("n°1 · « Zuordnen » sur une entrée du flux classique (sans dokumentId)", () => {
  it("AUS : actif, comme hier", () => {
    lnAuditFixSetzen(false);
    const k = zuordnenKnopf(rendre({ sichtAnfang: "zeitraum" }));
    expect(k).toContain("ln-postfach.zuordnen");
    expect(k).not.toMatch(/disabled/);
  });
  it("AN : grisé, et le bouton dit pourquoi (le motif que la porte donnait après coup)", () => {
    lnAuditFixSetzen(true);
    const k = zuordnenKnopf(rendre({ sichtAnfang: "zeitraum" }));
    expect(k).toMatch(/disabled/);
    expect(k).toContain("stammt aus dem klassischen Ablauf");
  });
});

describe("n°2 · le filtre Mitarbeiter : la personne, pas le nom", () => {
  const d = (id, name, vonId) => ({ id, eingang: { quelle: PF.EINGANG_MITARBEITER, von: name, ...(vonId ? { vonId } : {}) } });
  const liste = [d("a", "P-Hans Muster", "ma-1"), d("b", "P-Hans Muster", "ma-2"), d("c", "P-Eva Beispiel", null)];
  it("AUS : un nom, une option (mitarbeiterAuswahl inchangé) ; le filtre par nom rend les deux homonymes", () => {
    expect(PF.mitarbeiterAuswahl(liste)).toEqual(["P-Eva Beispiel", "P-Hans Muster"]);
    expect(PF.filtern(liste, { mitarbeiter: "P-Hans Muster" }).map((x) => x.id)).toEqual(["a", "b"]);
  });
  it("AN : deux homonymes = deux options distinguées ; le filtre rend la personne choisie, et elle seule", () => {
    const w = PF.mitarbeiterWahl(liste);
    expect(w).toEqual([{ wert: "P-Eva Beispiel", label: "P-Eva Beispiel" },
      { wert: "id:ma-1", label: "P-Hans Muster (1)" }, { wert: "id:ma-2", label: "P-Hans Muster (2)" }]);
    expect(PF.filtern(liste, { mitarbeiter: "id:ma-2", mitarbeiterNachSchluessel: true }).map((x) => x.id)).toEqual(["b"]);
    expect(PF.filtern(liste, { mitarbeiter: "P-Eva Beispiel", mitarbeiterNachSchluessel: true }).map((x) => x.id)).toEqual(["c"]);
  });
  it("l'id voyage : la remise « digital » le pose sous AN seulement, l'adaptateur et le dossier le portent", () => {
    // PIN 10.12 : le geste « digital ✓ » (lnDigital) a été retiré côté MA par l'ordre de la propriétaire (1e26debdf9,
    // 08.12 03:22, fusionné en 5ed56c4de7 après ce banc) — plus aucun geste MA n'écrit de remise « digital », donc
    // aucun werId n'est posé, ni sous AUS ni sous AN (la propriété « AN seulement » tient a fortiori).
    const g = SRC("src/modules/maDesign2/plan/planGesten.js");
    expect(g).not.toMatch(/export\s+(async\s+)?function\s+lnDigital\b/);
    expect(g).not.toMatch(/st:\s*"digital"/);
    expect(g).not.toMatch(/werId/);
    const plan = SRC("src/modules/maDesign2/plan/Plan.jsx");
    expect(plan).not.toMatch(/lnDigital\s*\(/);
    expect(plan).not.toMatch(/st:\s*"digital"/);
    expect(plan).not.toMatch(/werId/);
    expect(SRC("src/modules/ln/postfachAdapter.js")).toContain("...(txt(rec.werId) ? { werId: txt(rec.werId) } : {})");
    expect(SRC("src/modules/ln/postfach.js")).toContain("...(e.werId ? { vonId: e.werId } : {})");
  });
});

describe("LnPostfach : n°14, 15, 16, 17, 18", () => {
  const jsx = SRC("src/modules/ln/components/LnPostfach.jsx");
  it("n°16 (sans clé) : la KW de l'en-tête se lit au jour de Berlin ; n°18 (sans clé) : verantwortlich gardé", () => {
    expect(jsx).toContain("kwSpanneVonTag(berlinTag(week.monday))");
    expect(jsx).not.toContain("isoDay(new Date(week.monday))");
    expect(jsx).toContain("DROLE_LABEL[a.verantwortlich && a.verantwortlich.profil]");
  });
  it("n°15 (clé) : sans borne, la semaine affichée se clôt ; n°14 et n°17 (clé) : tt() et berlinZeit", () => {
    expect(jsx).toContain("kwVonIso(clean(von)) || (lnAuditFixAn() && !clean(von) && !clean(bis) && week && week.monday ? kwVonIso(berlinTag(week.monday)) : null)");
    expect(jsx).toContain("lnAuditFixAn() ? tt(LN_QR_TEXT.bestaetigen) : LN_QR_TEXT.bestaetigen");
    expect(jsx).toContain("lnAuditFixAn() ? tt(qrHinweis) : qrHinweis");
    expect(jsx).toContain('if (lnAuditFixAn()) return isNaN(d) ? "" : berlinZeit(clean(z));');
  });
});

describe("LnManagementView : n°3, 4, 5, 19-27", () => {
  const v = SRC("src/modules/ln/components/LnManagementView.jsx");
  it("n°4/26 (clé) : chaque geste Tankbeleg suit `darfLn` (le droit « ln ») et dit le motif ; AUS = true", () => {
    expect(v).toContain("darfFreigeben={darfEntscheidungZurueck} darfLn={lnSchreibTor} />}");
    expect(v).toContain("const lnSchreibTor = !lnAuditFixAn() || darfLnSchreiben;");
    expect(v).toContain("darfFreigeben = false, darfLn = true }) {");
    expect(v.match(/disabled=\{!darfLn\} title=\{lnMotiv\}/g).length).toBeGreaterThanOrEqual(5);
    expect(v).toContain("disabled={!darfLn || tbLaeuft} title={lnMotiv}");
    expect(v).toContain('disabled={!lnSchreibTor} title={lnSchreibTor ? undefined : tt("Keine Berechtigung")} onClick={() => mgmt.tankbelegDateiLoeschen(b)}');
  });
  it("n°5 (clé) : « Fehlende anmahnen » suit le droit « ln » ; n°3 (clé) : l'onglet LNW lit la matrice", () => {
    expect(v.match(/onAnmahnen=\{\(\) => mgmt\.anmahnen\(\)\} anmahnenGesperrt=\{!lnSchreibTor\}/g)).toHaveLength(2);
    for (const f of ["src/modules/ln/components/LnKopf.jsx", "src/modules/ln/components/LnStrukturSicht.jsx"])
      expect(SRC(f), f).toContain('data-anker="ln.kopf-anmahnen" disabled={!!anmahnenGesperrt} title={anmahnenGesperrt ? tt("Keine Berechtigung") : undefined} onClick={onAnmahnen}>');
    expect(v).toContain('disabled={!lnSchreibTor} title={lnSchreibTor ? undefined : tt("Keine Berechtigung")} onClick={() => mgmt.anmahnen()}');
    expect(v).toContain('darfSchreiben={lnAuditFixAn() ? darfSchreiben("dateien", drole || null, (data && data.stammdaten && data.stammdaten.schreibrechte) || null) : darfSchreiben("dateien", drole)}');
  });
  it("n°19 et n°24 (sans clé) ; n°20-23, 25, 27 (clé)", () => {
    expect(v).toContain("heute={heuteIso()}");
    expect(v).not.toMatch(/mgmt\.liste\.filter/);
    expect(v).not.toMatch(/[^&] data\.stammdaten\)/);
    expect(v).toContain("lnAuditFixAn() ? berlinZeit(v.ts) : new Date(v.ts).toLocaleString(activeLocale())");
    expect(v).toContain('lnAuditFixAn() ? tt("Tankbeleg") : "Tankbeleg"');
    expect(v).toContain("lnAuditFixAn() ? `${berlinDatum(zr.von)} → ${berlinDatum(zr.bis || zr.von)}`");
    expect(v).toContain('if (!weg && lnAuditFixAn()) setLnLeseFehler(true);');
    expect(v).toContain('aria-label={lnAuditFixAn() ? tt("Schließen") : "Schließen"}');
    expect(SRC("src/modules/ln/components/SakraKanal.jsx")).toContain('useSakraKanal(data, lnAuditFixAn() && mich ? { ...mich, name: akteurPerson(mich.name) || akteurPerson(verlaufAkteur()) || "" } : mich)');
  });
});

describe("n°5 · « Fehlende anmahnen » dans la tête (rendu)", () => {
  it("gesperrt = grisé avec le motif ; sans le drapeau (AUS, ou droit « ln ») = le bouton d'hier", async () => {
    const { default: LnKopf } = await import("../../modules/ln/components/LnKopf.jsx");
    const knopf = (h) => { const i = h.indexOf('data-anker="ln.kopf-anmahnen"'); return h.slice(h.lastIndexOf("<button", i), h.indexOf(">", i) + 1); };
    const zu = knopf(renderToStaticMarkup(createElement(LnKopf, { wocheTag: "P-KW", onAnmahnen: () => {}, anmahnenGesperrt: true })));
    expect(zu).toMatch(/disabled/); expect(zu).toContain('title="Keine Berechtigung"');
    const offen = knopf(renderToStaticMarkup(createElement(LnKopf, { wocheTag: "P-KW", onAnmahnen: () => {} })));
    expect(offen).toBe('<button type="button" class="btn-ghost" data-anker="ln.kopf-anmahnen">');
  });
});
