// ============================================================
//  M10-L (06.12.2026) · mission 21 point 7 (T4) — audit des circuits B2, défaut transmis T4 : un Testlauf (trocken)
//  RETIRÉ garde son statut (kraftstoff_lexoffice_zurueckziehen, 20261201005130 : seules wartet_freigabe / wartet / fehler
//  sans voucher deviennent « verworfen ») et la pastille disait « Testlauf (nicht gesendet) » + « Nicht mehr angenommen —
//  in Lexoffice prüfen » alors que rien n'est parti. Clé client kraftstoff:lexoffice_testlauf_rueckzug_1206 (AUS = hier).
//   ① AUS (absente, « aus ») : l'affichage d'hier pour le Testlauf retiré, et pour toute la matrice des lignes ;
//   ② AN : « Nicht mehr angenommen — wird nicht gesendet » (gris), sans « in Lexoffice prüfen » ; un Testlauf retiré
//      APRÈS un POST tenté ou avec un voucher garde « in Lexoffice prüfen » ; seule cette ligne change dans la matrice ;
//   ③ la pastille rendue ; fiche + ETAT-CIBLE.md.
//  (Que 005130 garde bien « trocken » au retrait : banc PGlite m10-b-transmis-1206/lexoffice-ersetzt-pruefen ④.)
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const karte = {};
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => karte[d] === "an" }));
let zeilen = [];
vi.mock("../../../supabase.js", () => ({ supabase: { from: () => ({ select: () => ({ order: () => ({ limit: async () => ({ data: zeilen, error: null }) }) }) }), rpc: vi.fn() } }));

const L = await import("../lexofficeStatus.js");
const { default: LexofficeStatus } = await import("../components/LexofficeStatus.jsx");
const CLE = "kraftstoff:lexoffice_testlauf_rueckzug_1206";
const RUECK = "2026-12-02T10:00:00Z";
const TESTLAUF_RETIRE = { beleg_id: "b-t4", status: "trocken", betrag_gesendet: "50.00", betrag_aktuell: "50.00", trocken_am: "2026-12-01T10:06:00Z", zurueckgezogen_am: RUECK, post_versucht: false, lexoffice_voucher_id: null };
// l'affichage d'hier (lexofficeStatus.js, base 4673161e5a)
const HIER = { text: "Testlauf (nicht gesendet)", farbe: "blau", abweichung: null, geaendert: null, zurueckgezogen: "Nicht mehr angenommen — in Lexoffice prüfen" };
const STATUS = ["wartet_freigabe", "wartet", "gesendet", "fehler", "aufgegeben", "trocken", "verworfen"];
const MATRIX = STATUS.flatMap((status) => [false, true].flatMap((zurueck) => [false, true].flatMap((post) => [null, "0a739052-ce80-4ae6-a276-34524eec4307"].map((vid) => ({
  beleg_id: "b-m", status, betrag_gesendet: "50.00", betrag_aktuell: "50.00", zurueckgezogen_am: zurueck ? RUECK : null, post_versucht: post, lexoffice_voucher_id: vid,
  trocken_am: status === "trocken" ? "2026-12-01T10:06:00Z" : null })))));
const zielzeile = (z) => z.status === "trocken" && z.zurueckgezogen_am && !z.post_versucht && !z.lexoffice_voucher_id;

beforeEach(() => { for (const k of Object.keys(karte)) delete karte[k]; karte["kraftstoff:lexoffice_status_1201"] = "an"; zeilen = []; L.lexofficeCacheLeeren(); });

describe("T4 · ① AUS : l'affichage d'hier", () => {
  it("le Testlauf retiré dit encore « in Lexoffice prüfen » (hier), clé absente comme « aus »", () => {
    expect(L.lexofficeAnzeige(TESTLAUF_RETIRE)).toEqual(HIER);
    karte[CLE] = "aus";
    expect(L.lexofficeAnzeige(TESTLAUF_RETIRE)).toEqual(HIER);
  });
});

describe("T4 · ② AN", () => {
  it("Testlauf retiré : « Nicht mehr angenommen — wird nicht gesendet », gris, sans « in Lexoffice prüfen »", () => {
    const aus = MATRIX.map((z) => L.lexofficeAnzeige(z));
    karte[CLE] = "an";
    expect(L.lexofficeAnzeige(TESTLAUF_RETIRE)).toEqual({ text: "Nicht mehr angenommen — wird nicht gesendet", farbe: "grau", abweichung: null, geaendert: null, zurueckgezogen: null });
    // après un POST tenté, ou avec un voucher : « in Lexoffice prüfen » reste (quelque chose a pu partir)
    expect(L.lexofficeAnzeige({ ...TESTLAUF_RETIRE, post_versucht: true })).toEqual(HIER);
    expect(L.lexofficeAnzeige({ ...TESTLAUF_RETIRE, lexoffice_voucher_id: "0a739052-ce80-4ae6-a276-34524eec4307" })).toEqual(HIER);
    expect(L.lexofficeAnzeige({ ...TESTLAUF_RETIRE, zurueckgezogen_am: null })).toMatchObject({ text: "Testlauf (nicht gesendet)", zurueckgezogen: null });
    // la matrice entière : seules les lignes visées changent
    const an = MATRIX.map((z) => L.lexofficeAnzeige(z));
    const geaendert = MATRIX.filter((z, i) => JSON.stringify(an[i]) !== JSON.stringify(aus[i]));
    expect(geaendert.length).toBe(MATRIX.filter(zielzeile).length);
    expect(geaendert.every(zielzeile)).toBe(true);
    expect(L.LEXOFFICE_TESTLAUF_RUECKZUG_SCHALTER).toBe(CLE);
    expect(L.lexofficeTestlaufRueckzugAn()).toBe(true);
  });
});

describe("T4 · ③ la pastille, la fiche", () => {
  it("rendu : AUS = hier (orange « in Lexoffice prüfen ») ; AN = une pastille grise, sans pastille orange", async () => {
    zeilen = [TESTLAUF_RETIRE];
    await L.lexofficeZeilenLaden({ jetzt: Date.now() });
    const aus = renderToStaticMarkup(<LexofficeStatus belegId="b-t4" drole="kraftstoff" />);
    expect(aus).toContain('data-anker="kraftstoff.lexoffice-zurueckgezogen"');
    expect(aus).toContain(">Testlauf (nicht gesendet)</span>");
    karte[CLE] = "an";
    const an = renderToStaticMarkup(<LexofficeStatus belegId="b-t4" drole="kraftstoff" />);
    expect(an).toContain('<span class="kf-chip grau" data-anker="kraftstoff.lexoffice-status" data-wert="grau">Nicht mehr angenommen — wird nicht gesendet</span>');
    expect(an).not.toContain("in Lexoffice prüfen");
    expect(fs.existsSync(path.join(process.cwd(), "docs/schalter/kraftstoff-lexoffice-testlauf-rueckzug-1206.md"))).toBe(true);
    expect(fs.readFileSync(path.join(process.cwd(), "docs/schalter/ETAT-CIBLE.md"), "utf8")).toContain("`kraftstoff:lexoffice_testlauf_rueckzug_1206`");
  });
});
