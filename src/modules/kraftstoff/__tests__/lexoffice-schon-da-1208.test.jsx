// ============================================================
//  M3 (08.12.2026) — « quand un Beleg est déjà dans Lexoffice ça doit être signalé ». Clé kraftstoff:lexoffice_schon_da_1208.
//   ① lecture : AUS = les colonnes d'hier, à l'octet ; AN = + numéro, Treffer, doch_senden, erledigt, Abgleich (gesendet_am
//      une seule fois) ;
//   ② libellés purs : « In Lexoffice ✓ (TB-…, JJ.MM.AAAA) » (jour de BERLIN), « Bereits in Lexoffice (Nr …) — nicht erneut
//      gesendet », erledigt, voucher posé en erreur, Abgleich sans résultat ; nombres ; textes du bouton ;
//   ③ rendu de la pastille : gesendet = badge sans bouton ; bereits = « Doch senden » + « Als erledigt markieren » ; la reprise
//      (« Erneut ») d'une unité avec voucher avertit « bereits in Lexoffice » ; AUS : l'écran d'hier ;
//   ④ Leitstand : le bloc « Mit Lexoffice abgleichen » pour Kraftstoff / GF / Admin, sous les deux clés seulement.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const karte = {};
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => karte[d] === "an" }));
let zeilen = [];
const spalten = [];
const from = vi.fn(() => ({ select: (s) => { spalten.push(s); return { order: () => ({ limit: async () => ({ data: zeilen, error: null }) }) }; } }));
const rpc = vi.fn(async () => ({ data: { status: "wartet" }, error: null }));
vi.mock("../../../supabase.js", () => ({ supabase: { from: (...x) => from(...x), rpc: (...x) => rpc(...x) } }));

const L = await import("../lexofficeStatus.js");
const { default: LexofficeStatus } = await import("../components/LexofficeStatus.jsx");
const { default: LeitstandBelege } = await import("../components/LeitstandBelege.jsx");

const STATUS = "kraftstoff:lexoffice_status_1201";
const NEU = "kraftstoff:lexoffice_schon_da_1208";
const BASIS = "id,beleg_id,teil_id,status,betrag_gesendet,betrag_aktuell,beleg_datum,datei_ids,bezeichnung,betrag_manuell,lexoffice_voucher_id,zurueckgezogen_am,post_versucht,trocken_am,letzter_fehler,lease_bis,adoptiert_am,betrag_lexoffice,name_abweichend,pruefen_grund";
const VID = "0b7c1e2a-1111-4222-8333-444455556666";
const ZEILEN = [
  { id: 1, beleg_id: "b-ges", status: "gesendet", voucher_nummer: "TB-0a1b2c3d4e", lexoffice_voucher_id: VID, gesendet_am: "2026-12-08T23:30:00Z",
    beleg_datum: "2026-12-07", betrag_gesendet: "35.00", betrag_aktuell: "35.00", datei_ids: ["d1"] },
  { id: 2, beleg_id: "b-da", status: "bereits_in_lexoffice", voucher_nummer: "TB-1111111111", schon_da_nummer: "RE-2026-77", schon_da_datum: "2026-12-04",
    schon_da_betrag: "48.30", schon_da_anzahl: 1, beleg_datum: "2026-12-04", betrag_gesendet: "48.30", betrag_aktuell: "48.30", datei_ids: ["d2"] },
  { id: 3, beleg_id: "b-erl", status: "bereits_in_lexoffice", voucher_nummer: "TB-2222222222", schon_da_nummer: "RE-9", schon_da_datum: "2026-12-03",
    schon_da_betrag: "20.00", erledigt_am: "2026-12-08T10:00:00Z", beleg_datum: "2026-12-03", betrag_gesendet: "20.00", betrag_aktuell: "20.00", datei_ids: ["d3"] },
  { id: 4, beleg_id: "b-auf", status: "aufgegeben", voucher_nummer: "TB-3333333333", lexoffice_voucher_id: VID, letzter_fehler: "datei:503:x",
    beleg_datum: "2026-12-02", betrag_gesendet: "15.00", betrag_aktuell: "15.00", datei_ids: ["d4"] },
  { id: 5, beleg_id: "b-frei", status: "wartet_freigabe", voucher_nummer: "TB-4444444444", abgleich_am: "2026-12-08T09:15:00Z", abgleich_treffer: false,
    beleg_datum: "2026-12-06", betrag_gesendet: "60.00", betrag_aktuell: "60.00", datei_ids: ["d5"] },
];
beforeEach(() => {
  for (const k of Object.keys(karte)) delete karte[k];
  zeilen = ZEILEN.map((z) => ({ ...z })); spalten.length = 0; from.mockClear(); rpc.mockClear();
  L.lexofficeCacheLeeren(); L.lexofficeVersandLeeren(); L.lexofficeFrischLeeren();
});
const an = () => { karte[STATUS] = "an"; karte[NEU] = "an"; };
const pastille = (belegId, x = {}) => renderToStaticMarkup(<LexofficeStatus belegId={belegId} drole="kraftstoff" {...x} />);

describe("① lecture", () => {
  it("AUS : les colonnes d'hier, à l'octet ; AN : + les colonnes schon-da, gesendet_am une seule fois", async () => {
    karte[STATUS] = "an";
    await L.lexofficeZeilenLaden();
    expect(spalten).toEqual([BASIS]);
    karte[NEU] = "an"; L.lexofficeCacheLeeren(); spalten.length = 0;
    await L.lexofficeZeilenLaden();
    expect(spalten[0]).toBe(BASIS + ",voucher_nummer,schon_da_voucher_id,schon_da_nummer,schon_da_datum,schon_da_betrag,schon_da_name_gleich,schon_da_anzahl,schon_da_am,doch_senden,erledigt_am,abgleich_am,abgleich_treffer,gesendet_am");
    karte["kraftstoff:lexoffice_status_frisch_1208"] = "an"; L.lexofficeCacheLeeren(); spalten.length = 0;
    await L.lexofficeZeilenLaden();
    expect(spalten[0].split(",").filter((c) => c === "gesendet_am").length).toBe(1);
    expect(L.LEXOFFICE_SCHON_DA_SCHALTER).toBe(NEU);
  });
});

describe("② libellés", () => {
  it("envoyée : « In Lexoffice ✓ (TB-…, jour de Berlin de l'envoi) », verte ; sans heure d'envoi : la date du Beleg", () => {
    const a = L.lexofficeSchonDaAnzeige(ZEILEN[0]);
    expect(a.text).toBe("In Lexoffice ✓ (TB-0a1b2c3d4e, 09.12.2026)");   // 23:30Z = 00:30 à Berlin le lendemain
    expect([a.farbe, a.imLexoffice]).toEqual(["gruen", true]);
    expect(L.imLexofficeText({ voucher_nummer: "TB-0a1b2c3d4e", beleg_datum: "2026-12-07" })).toBe("In Lexoffice ✓ (TB-0a1b2c3d4e, 07.12.2026)");
    expect(L.tagBerlin("2026-06-30T22:30:00Z")).toBe("01.07.2026");   // heure d'été
    expect(L.tagBerlin("kaputt")).toBe(null);
  });
  it("bereits : « Bereits in Lexoffice (Nr … · date · montant) — nicht erneut gesendet » ; erledigt : vert ; plusieurs candidats", () => {
    expect(L.lexofficeSchonDaAnzeige(ZEILEN[1])).toMatchObject({ text: "Bereits in Lexoffice (Nr RE-2026-77 · 04.12.2026 · 48,30 €) — nicht erneut gesendet", farbe: "orange", mehrere: null });
    expect(L.lexofficeSchonDaAnzeige(ZEILEN[2])).toMatchObject({ text: "Bereits in Lexoffice (Nr RE-9 · 03.12.2026 · 20,00 €) — als erledigt markiert ✓", farbe: "gruen" });
    expect(L.lexofficeSchonDaAnzeige({ status: "bereits_in_lexoffice", schon_da_anzahl: 3 })).toMatchObject({ text: "Bereits in Lexoffice (ohne Nummer) — nicht erneut gesendet", mehrere: "3 passende Belege in Lexoffice" });
    expect(L.schonDaOffen(ZEILEN[1])).toBe(true);
    expect(L.schonDaOffen(ZEILEN[2])).toBe(false);
    expect(L.schonDaOffen({ ...ZEILEN[1], zurueckgezogen_am: "x" })).toBe(false);
  });
  it("voucher posé en erreur : l'état d'avant + la pastille ; Abgleich sans résultat ; le reste comme hier", () => {
    const a = L.lexofficeSchonDaAnzeige(ZEILEN[3]);
    expect(a.text).toBe(L.lexofficeAnzeige(ZEILEN[3]).text);
    expect(a.imLexofficeChip).toBe("In Lexoffice ✓ (TB-3333333333, 02.12.2026)");
    expect(L.lexofficeSchonDaAnzeige(ZEILEN[4]).abgleich).toMatch(/^Mit Lexoffice abgeglichen: nicht vorhanden \((08\.12\.2026 )?10:15\)$/);
    for (const z of [{ status: "wartet_freigabe" }, { status: "trocken" }, { status: "verworfen" }, { status: "wartet", trocken_am: "x" }])
      expect(L.lexofficeSchonDaAnzeige(z)).toEqual(L.lexofficeAnzeige(z));
    expect(L.lexofficeSchonDaAnzeige({ ...ZEILEN[0], doch_senden: true }).hinweis).toBe("Trotz Treffer in Lexoffice gesendet");
  });
  it("nombres du Leitstand ; réponses du bouton « abgleichen »", () => {
    const k = new Map(ZEILEN.map((z) => [z.beleg_id, [z]]));
    expect(L.schonDaZaehlen(k)).toEqual({ gesendet: 2, bereits: 1, erledigt: 1, wartend: 1 });
    expect(L.abgleichText({ status: "aufgerufen", offen: 18 })).toMatch(/^Abgleich gestartet \(18 Belege\) — /);
    expect(L.abgleichText({ status: "aufgerufen", offen: 1 })).toMatch(/\(1 Beleg\)/);
    expect(L.abgleichText({ status: "nichts" })).toBe("Keine wartenden Belege zum Abgleichen.");
    expect(L.abgleichText({ status: "neu" })).toBe("Abgleich: neu");
  });
});

describe("③ la pastille", () => {
  it("AN : gesendet = la pastille verte, AUCUN bouton", async () => {
    an(); await L.lexofficeZeilenLaden();
    const h = pastille("b-ges");
    expect(h).toContain("In Lexoffice ✓ (TB-0a1b2c3d4e, 09.12.2026)");
    expect(h).not.toContain("<button");
  });
  it("AN : bereits = le texte + « Doch senden » + « Als erledigt markieren » ; erledigt : plus de bouton ; Lohn (lecture) : aucun", async () => {
    an(); await L.lexofficeZeilenLaden();
    const h = pastille("b-da");
    expect(h).toContain("Bereits in Lexoffice (Nr RE-2026-77 · 04.12.2026 · 48,30 €) — nicht erneut gesendet");
    expect(h).toContain('data-anker="kraftstoff.lexoffice-doch-senden"');
    expect(h).toContain('data-anker="kraftstoff.lexoffice-erledigt"');
    expect(h).not.toContain('data-anker="kraftstoff.lexoffice-freigeben"');
    expect(pastille("b-erl")).not.toContain("<button");
    expect(pastille("b-da", { drole: "lohn" })).not.toContain("<button");
  });
  it("AN : « Doch senden » ouvert = l'avertissement ; « Erneut » d'une unité avec voucher = « bereits in Lexoffice »", async () => {
    an(); await L.lexofficeZeilenLaden();
    const d = pastille("b-da", { startFrage: true });
    expect(d).toContain("Trotzdem an Lexoffice senden");
    expect(d).toContain("Doch senden legt einen ZWEITEN Beleg in Lexoffice an.");
    expect(d).toContain("Doch senden bestätigen");
    const e = pastille("b-auf", { startFrage: true });
    expect(e).toContain("Erneut an Lexoffice senden:");
    expect(e).toContain('data-anker="kraftstoff.lexoffice-bereits-warnung"');
    expect(e).toContain("Achtung: bereits in Lexoffice — In Lexoffice ✓ (TB-3333333333, 02.12.2026)");
    expect(pastille("b-auf")).toContain('data-anker="kraftstoff.lexoffice-im-lexoffice"');
  });
  it("AN : wartet_freigabe garde « An Lexoffice freigeben » + la note du Abgleich", async () => {
    an(); await L.lexofficeZeilenLaden();
    const h = pastille("b-frei");
    expect(h).toContain(">An Lexoffice freigeben<");
    expect(h).toContain('data-anker="kraftstoff.lexoffice-abgleich"');
  });
  it("AUS : l'écran d'hier — aucune ancre neuve ; gesendet « an Lexoffice gesendet » ; un statut inconnu ne rend rien", async () => {
    karte[STATUS] = "an"; await L.lexofficeZeilenLaden();
    const alle = ["b-ges", "b-da", "b-erl", "b-auf", "b-frei"].map((b) => pastille(b)).join("\n");
    for (const a of ["lexoffice-doch-senden", "lexoffice-erledigt", "lexoffice-im-lexoffice", "lexoffice-abgleich", "lexoffice-bereits-warnung", "In Lexoffice ✓", "Bereits in Lexoffice"])
      expect(alle).not.toContain(a);
    expect(pastille("b-ges")).toContain(">an Lexoffice gesendet<");
    expect(pastille("b-da")).toBe("");
    expect(pastille("b-auf", { startFrage: true })).not.toContain("bereits");
  });
  it("le geste : « Doch senden » et « Als erledigt » appellent leur RPC (et rien d'autre)", async () => {
    an(); await L.lexofficeZeilenLaden();
    rpc.mockResolvedValueOnce({ data: { status: "wartet", doch_senden: true }, error: null });
    await L.lexofficeDochSenden("b-da");
    expect(rpc).toHaveBeenLastCalledWith("kraftstoff_lexoffice_doch_senden", { p_beleg_id: "b-da", p_teil_id: null });
    expect(L.lexofficeKarte().get("b-da")[0]).toMatchObject({ status: "wartet", doch_senden: true });
    rpc.mockResolvedValueOnce({ data: { status: "bereits_in_lexoffice", erledigt_am: "2026-12-08T11:00:00Z" }, error: null });
    await L.lexofficeErledigt("b-erl");
    expect(rpc).toHaveBeenLastCalledWith("kraftstoff_lexoffice_erledigt", { p_beleg_id: "b-erl", p_teil_id: null });
    rpc.mockResolvedValueOnce({ data: { status: "aufgerufen", offen: 2 }, error: null });
    expect(await L.lexofficeAbgleichen()).toEqual({ status: "aufgerufen", offen: 2 });
    expect(rpc).toHaveBeenLastCalledWith("kraftstoff_lexoffice_abgleichen");
    rpc.mockResolvedValueOnce({ data: null, error: { message: "Keine Berechtigung" } });
    await expect(L.lexofficeAbgleichen()).rejects.toThrow("Keine Berechtigung");
  });
});

describe("④ Leitstand : « Mit Lexoffice abgleichen »", () => {
  const LT = { anfragen: [], bewegungen: [], konten: {}, chats: [], belegverluste: [] };
  const html = (drole) => renderToStaticMarkup(<LeitstandBelege lt={LT} drole={drole} wer="KM" toast={() => {}} />);
  it("monté pour Kraftstoff / GF / Admin sous les DEUX clés ; jamais pour Lohn ; AUS : rien", async () => {
    an(); await L.lexofficeZeilenLaden();
    for (const r of ["kraftstoff", "chefin", "master"]) expect(html(r), r).toContain('data-anker="kraftstoff.lexoffice-abgleichen"');
    expect(html("lohn")).not.toContain("lexoffice-abgleichen");
    expect(html("kraftstoff")).toContain("Bereits vorhanden, offen: 1");
    delete karte[NEU];
    expect(html("kraftstoff")).not.toContain("lexoffice-abgleich");
    karte[NEU] = "an"; delete karte[STATUS];
    expect(html("kraftstoff")).not.toContain("lexoffice-abgleich");
  });
});
