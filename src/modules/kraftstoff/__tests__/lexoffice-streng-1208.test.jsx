// ============================================================
//  M3 (08.12.2026) — « à l'envoi du Tankbeleg ça doit prüfen si le même Tankbeleg est déjà à Lexoffice, sinon ça doit
//  refuser ». Clé kraftstoff:lexoffice_streng_1208 (avec kraftstoff:lexoffice_schon_da_1208). Client :
//   ① clé : les DEUX ; quelles confirmations vérifient ;
//   ② la vérification (functions.invoke doublé) : trouvé → refus + la ligne « bereits » ; pas trouvé → ok ; Lexoffice en
//      panne (502), délai, exception, réponse illisible → refus « nicht möglich » ; 403 → refus « Keine Berechtigung » ;
//   ②b EN AMONT : lecture (+ aktualisiert_am sous AN seulement), quelles unités, une fois par unité tant que rien ne change,
//      500 ms entre deux demandes, Treffer → la carte « bereits » ; bereits / gesendet : aucun bouton d'envoi ;
//   ③ la pastille : AN = plus de « Doch senden », « Als erledigt markieren » reste ; AUS (streng absente) = l'écran
//      schon-da d'hier, à l'octet (même rendu que la clé streng seule, sans schon-da = l'écran d'avant schon-da).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const karte = {};
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => karte[d] === "an" }));
let zeilen = [];
const from = vi.fn(() => ({ select: () => ({ order: () => ({ limit: async () => ({ data: zeilen, error: null }) }) }) }));
const rpc = vi.fn(async () => ({ data: { status: "wartet" }, error: null }));
const invoke = vi.fn(async () => ({ data: { schon_da: false, geprueft: true }, error: null }));
vi.mock("../../../supabase.js", () => ({ supabase: { from: (...x) => from(...x), rpc: (...x) => rpc(...x), functions: { invoke: (...x) => invoke(...x) } } }));

const L = await import("../lexofficeStatus.js");
const { default: LexofficeStatus } = await import("../components/LexofficeStatus.jsx");

const STATUS = "kraftstoff:lexoffice_status_1201";
const SCHON = "kraftstoff:lexoffice_schon_da_1208";
const STRENG = "kraftstoff:lexoffice_streng_1208";
const ZEILEN = [
  { id: 2, beleg_id: "b-da", status: "bereits_in_lexoffice", voucher_nummer: "TB-1111111111", schon_da_nummer: "RE-2026-77", schon_da_datum: "2026-12-04",
    schon_da_betrag: "48.30", schon_da_anzahl: 1, beleg_datum: "2026-12-04", betrag_gesendet: "48.30", betrag_aktuell: "48.30", datei_ids: ["d2"] },
  { id: 5, beleg_id: "b-frei", status: "wartet_freigabe", voucher_nummer: "TB-4444444444", beleg_datum: "2026-12-06", betrag_gesendet: "60.00", betrag_aktuell: "60.00", datei_ids: ["d5"] },
  { id: 6, beleg_id: "b-tr", status: "trocken", voucher_nummer: "TB-5555555555", beleg_datum: "2026-12-06", betrag_gesendet: "60.00", betrag_aktuell: "60.00", datei_ids: ["d6"] },
  { id: 7, beleg_id: "b-auf", status: "aufgegeben", voucher_nummer: "TB-6666666666", lexoffice_voucher_id: "0b7c1e2a-1111-4222-8333-444455556666", letzter_fehler: "datei:503:x",
    beleg_datum: "2026-12-02", betrag_gesendet: "15.00", betrag_aktuell: "15.00", datei_ids: ["d7"] },
];
beforeEach(() => {
  for (const k of Object.keys(karte)) delete karte[k];
  zeilen = ZEILEN.map((z) => ({ ...z })); from.mockClear(); rpc.mockClear(); invoke.mockReset();
  invoke.mockImplementation(async () => ({ data: { schon_da: false, geprueft: true }, error: null }));
  L.lexofficeCacheLeeren(); L.lexofficeVersandLeeren(); L.lexofficeFrischLeeren(); L.lexofficeVorabLeeren();
});
const an = () => { karte[STATUS] = "an"; karte[SCHON] = "an"; karte[STRENG] = "an"; };
const pastille = (belegId, x = {}) => renderToStaticMarkup(<LexofficeStatus belegId={belegId} drole="kraftstoff" {...x} />);
const httpFehler = (status) => ({ data: null, error: Object.assign(new Error("Edge Function returned a non-2xx status code"), { context: new Response("{}", { status }) }) });

describe("① clé", () => {
  it("les DEUX clés ; la vérification précède la Freigabe et la reprise SANS voucher seulement", () => {
    karte[STRENG] = "an"; expect(L.lexofficeStrengAn()).toBe(false);
    karte[SCHON] = "an"; expect(L.lexofficeStrengAn()).toBe(true);
    delete karte[STRENG]; expect(L.lexofficeStrengAn()).toBe(false);
    const [da, frei, tr, auf] = ZEILEN;
    expect([da, frei, tr, auf].map(L.strengPruefungNoetig)).toEqual([false, true, true, false]);
  });
});

describe("② la vérification", () => {
  it("trouvé → REFUS « Dieser Tankbeleg ist bereits in Lexoffice (Nr …, Datum, Betrag) — nicht gesendet », la ligne passe « bereits »", async () => {
    an(); await L.lexofficeZeilenLaden();
    invoke.mockResolvedValueOnce({ data: { schon_da: true, nummer: "RE-2026-91", datum: "2026-12-06", betrag: "60.00", anzahl: 1, markiert: true }, error: null });
    const r = await L.lexofficeVorabPruefen("b-frei", null, { betrag: 60 });
    expect(invoke).toHaveBeenCalledWith("lexoffice-tankbeleg", { body: { aktion: "pruefen", beleg_id: "b-frei", teil_id: null, betrag: 60 } });
    expect(r.ok).toBe(false);
    expect(r.text).toBe("Dieser Tankbeleg ist bereits in Lexoffice (Nr RE-2026-91, 06.12.2026, 60,00 €) — nicht gesendet");
    expect(L.lexofficeKarte().get("b-frei")[0]).toMatchObject({ status: "bereits_in_lexoffice", schon_da_nummer: "RE-2026-91" });
    expect(pastille("b-frei")).toContain("Bereits in Lexoffice (Nr RE-2026-91 · 06.12.2026 · 60,00 €) — nicht erneut gesendet");
    expect(rpc).not.toHaveBeenCalled();
  });
  it("pas trouvé → ok (la Freigabe peut partir) ; TROCKEN (rien ne part chez Lexware) → ok", async () => {
    an(); await L.lexofficeZeilenLaden();
    expect(await L.lexofficeVorabPruefen("b-frei")).toEqual({ ok: true });
    invoke.mockResolvedValueOnce({ data: { schon_da: false, geprueft: false, modus: "trocken" }, error: null });
    expect(await L.lexofficeVorabPruefen("b-frei")).toEqual({ ok: true });
    expect(L.lexofficeKarte().get("b-frei")[0].status).toBe("wartet_freigabe");
  });
  it("Lexoffice en panne (502), 401, 409, 500, délai, exception, réponse illisible → REFUS « nicht möglich » ; 403 → « Keine Berechtigung »", async () => {
    an(); await L.lexofficeZeilenLaden();
    for (const s of [502, 401, 409, 500]) {
      invoke.mockResolvedValueOnce(httpFehler(s));
      expect(await L.lexofficeVorabPruefen("b-frei"), String(s)).toEqual({ ok: false, text: L.STRENG_NICHT_MOEGLICH });
    }
    invoke.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    expect((await L.lexofficeVorabPruefen("b-frei")).ok).toBe(false);
    invoke.mockResolvedValueOnce({ data: { irgendwas: 1 }, error: null });
    expect((await L.lexofficeVorabPruefen("b-frei")).text).toBe(L.STRENG_NICHT_MOEGLICH);
    invoke.mockResolvedValueOnce({ data: null, error: { message: "x" } });
    expect((await L.lexofficeVorabPruefen("b-frei")).text).toBe(L.STRENG_NICHT_MOEGLICH);
    invoke.mockImplementationOnce(() => new Promise(() => {}));
    expect(await L.lexofficeVorabPruefen("b-frei", null, { frist: 20 })).toEqual({ ok: false, text: L.STRENG_NICHT_MOEGLICH });
    invoke.mockResolvedValueOnce(httpFehler(403));
    expect((await L.lexofficeVorabPruefen("b-frei")).text).toMatch(/^Keine Berechtigung/);
    expect(L.STRENG_NICHT_MOEGLICH).toBe("Prüfung bei Lexoffice nicht möglich — später erneut. Nicht gesendet.");
    expect(L.lexofficeKarte().get("b-frei")[0].status).toBe("wartet_freigabe");
  });
});

describe("②b EN AMONT", () => {
  it("lecture : + aktualisiert_am sous AN seulement", async () => {
    karte[STATUS] = "an"; karte[SCHON] = "an";
    expect(L.strengSpalten()).toBe("");
    karte[STRENG] = "an";
    expect(L.strengSpalten()).toBe(",aktualisiert_am");
  });
  it("quelles unités : en attente, sans voucher ni bail ni POST tenté, jamais vérifiées ou changées depuis", () => {
    const j = Date.parse("2026-12-08T12:00:00Z");
    const z = (x) => ({ id: 1, status: "wartet_freigabe", ...x });
    expect(L.vorabNoetig(z({}), j)).toBe(true);
    expect(L.vorabNoetig(z({ abgleich_am: "2026-12-08T10:00:00Z", aktualisiert_am: "2026-12-08T10:00:00Z" }), j)).toBe(false);
    expect(L.vorabNoetig(z({ abgleich_am: "2026-12-08T10:00:00Z", aktualisiert_am: "2026-12-08T11:00:00Z" }), j)).toBe(true);
    for (const x of [{ status: "bereits_in_lexoffice" }, { status: "gesendet" }, { status: "aufgegeben" }, { lexoffice_voucher_id: "v" }, { post_versucht: true },
      { zurueckgezogen_am: "2026-12-08T10:00:00Z" }, { doch_senden: true }, { lease_bis: "2026-12-08T12:05:00Z" }]) expect(L.vorabNoetig(z(x), j), JSON.stringify(x)).toBe(false);
    expect(["bereits_in_lexoffice", "gesendet", "wartet_freigabe"].map((st) => L.strengGesperrt({ status: st }))).toEqual([true, true, false]);
  });
  it("une fois par unité tant que rien ne change ; 500 ms entre deux demandes ; Treffer → « bereits » + rappel ; AUS : rien", async () => {
    karte[STATUS] = "an"; karte[SCHON] = "an";
    await L.lexofficeZeilenLaden();
    expect(L.lexofficeVorabPlanen(ZEILEN)).toBe(0);
    karte[STRENG] = "an";
    let t = 0; const pausen = [];
    const uhr = { jetzt: () => t, warte: async (ms) => { pausen.push(ms); t += ms; } };
    invoke.mockImplementation(async (_n, { body }) => (body.beleg_id === "b-frei"
      ? { data: { schon_da: true, nummer: "RE-1", datum: "2026-12-06", betrag: "60.00", anzahl: 1, markiert: true }, error: null }
      : { data: { schon_da: false, geprueft: true }, error: null }));
    const treffer = [];
    expect(L.lexofficeVorabPlanen(ZEILEN, (r) => treffer.push(r.treffer.nummer), uhr)).toBe(2);   // b-frei, b-tr (b-da bereits, b-auf voucher)
    await L.lexofficeVorabFertig();
    expect(invoke.mock.calls.map((c) => c[1].body)).toEqual([
      { aktion: "pruefen", beleg_id: "b-frei", teil_id: null, vorab: true }, { aktion: "pruefen", beleg_id: "b-tr", teil_id: null, vorab: true }]);
    expect(pausen).toEqual([500]);
    expect(treffer).toEqual(["RE-1"]);
    expect(L.lexofficeKarte().get("b-frei")[0].status).toBe("bereits_in_lexoffice");
    expect(L.lexofficeVorabPlanen(ZEILEN, null, uhr)).toBe(0);   // déjà demandées
    expect(L.lexofficeVorabPlanen([{ ...ZEILEN[2], aktualisiert_am: "2026-12-08T13:00:00Z" }], null, uhr)).toBe(1);   // changée
    await L.lexofficeVorabFertig();
    invoke.mockRejectedValueOnce(new Error("netz"));
    expect(L.lexofficeVorabPlanen([{ ...ZEILEN[1], id: 99, beleg_id: "b-x" }], null, uhr)).toBe(1);
    await L.lexofficeVorabFertig();   // une erreur ne casse pas la file
  });
  it("AN : bereits / gesendet → aucun bouton d'envoi ; Lohn ne déclenche aucune vérification", async () => {
    an();
    zeilen.push({ id: 8, beleg_id: "b-ges", status: "gesendet", voucher_nummer: "TB-7777777777", lexoffice_voucher_id: "0b7c1e2a-1111-4222-8333-444455556666",
      adoptiert_am: "2026-12-08T10:00:00Z", beleg_datum: "2026-12-02", betrag_gesendet: "15.00", betrag_aktuell: "15.00", datei_ids: ["d8"] });
    await L.lexofficeZeilenLaden();
    for (const b of ["b-da", "b-ges"]) {
      const h = pastille(b, { startFrage: true });
      expect(h, b).not.toContain('data-anker="kraftstoff.lexoffice-freigeben"');
      expect(h, b).not.toContain("Doch senden");
    }
    pastille("b-frei", { drole: "lohn" });
    expect(invoke).not.toHaveBeenCalled();
  });
});

describe("③ la pastille", () => {
  it("AN : bereits = le texte + « Als erledigt markieren », PLUS de « Doch senden »", async () => {
    an(); await L.lexofficeZeilenLaden();
    const h = pastille("b-da");
    expect(h).toContain("Bereits in Lexoffice (Nr RE-2026-77 · 04.12.2026 · 48,30 €) — nicht erneut gesendet");
    expect(h).toContain('data-anker="kraftstoff.lexoffice-erledigt"');
    expect(h).not.toContain("Doch senden");
    expect(h).not.toContain('data-anker="kraftstoff.lexoffice-freigeben"');
    expect(pastille("b-da", { startFrage: true })).not.toContain("Doch senden");
    expect(pastille("b-frei")).toContain(">An Lexoffice freigeben<");
  });
  it("AUS (streng absente ou « aus ») : l'écran schon-da d'hier, « Doch senden » compris ; streng SANS schon-da : l'écran d'avant", async () => {
    karte[STATUS] = "an"; karte[SCHON] = "an"; await L.lexofficeZeilenLaden();
    const ids = ["b-da", "b-frei", "b-tr", "b-auf"];
    const rendu = () => ids.map((b) => pastille(b) + pastille(b, { startFrage: true })).join("\n");
    const aus = rendu();
    expect(aus).toContain('data-anker="kraftstoff.lexoffice-doch-senden"');
    expect(aus).toContain("Doch senden legt einen ZWEITEN Beleg in Lexoffice an.");
    karte[STRENG] = "aus";
    expect(rendu()).toBe(aus);
    delete karte[SCHON]; const ohneSchon = rendu();
    karte[STRENG] = "an";
    expect(rendu()).toBe(ohneSchon);
    expect(ohneSchon).not.toContain("streng");
    expect(invoke).not.toHaveBeenCalled();
  });
});
