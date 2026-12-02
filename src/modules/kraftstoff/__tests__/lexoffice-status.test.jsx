// ============================================================
//  M9 (01.12) lexoffice-tankbeleg — la pastille « Lexoffice » du Leitstand (Belege), clé client
//  kraftstoff:lexoffice_status_1201 (AUS). Rendu serveur de LeitstandBelege :
//   ① AUS (absente, "aus") : le rendu d'hier À L'OCTET (= le rendu AN privé des seules pastilles), aucune lecture ;
//   ② AN : les libellés par statut (gesendet / fehler / aufgegeben / trocken / wartet), « Betrag geändert — in
//      Lexoffice prüfen » quand la Prüfung a changé le montant après l'envoi ; un Beleg sans ligne : rien ;
//   ③ clés : client dans ETAT-CIBLE.md (aucune ligne JSON) ; serveur kraftstoff:lexoffice_1201 dans ETAT-CIBLE.json, AUS.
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
const from = vi.fn(() => ({ select: () => ({ order: () => ({ limit: async () => ({ data: zeilen, error: null }) }) }) }));
vi.mock("../../../supabase.js", () => ({ supabase: { from: (...x) => from(...x), rpc: vi.fn() } }));

const { default: LeitstandBelege } = await import("../components/LeitstandBelege.jsx");
const L = await import("../lexofficeStatus.js");

const karteA = (id, x = {}) => ({ id: "an-" + id, maId: "ma-p", name: "Probe Fahrerin", status: "abgeschlossen", createdAt: "2026-11-28T08:00:00Z",
  betragVorschlag: 50, betragFreigegeben: 50, transaktion: { id: "tx-" + id, anfrageId: "an-" + id, betrag: 50, gesendetAm: "2026-11-28T09:00:00Z" },
  beleg: { id, transaktionId: "tx-" + id, status: "geprueft", belegBetrag: 48.5, betragGesendet: 50, geprueftAm: "2026-12-01T10:00:00Z",
    ocrStatus: null, dateien: ["d-" + id], verbuchtDifferenz: -1.5 }, ...x });
const LT = { anfragen: [karteA("b-1"), karteA("b-2"), karteA("b-3")], bewegungen: [], konten: {}, chats: [], belegverluste: [],
  belegPruefen: () => {}, belegAblehnen: () => {}, pruefungWiederOeffnen: () => {} };
const html = () => renderToStaticMarkup(<LeitstandBelege lt={LT} drole="kraftstoff" wer="KM" toast={() => {}} />);
const PASTILLE = / <span class="kf-chip [a-z]+" data-anker="kraftstoff\.lexoffice-(status|betrag-geaendert)"[^>]*>[^<]*(<!-- -->[^<]*)*<\/span>/g;

beforeEach(() => { for (const k of Object.keys(karte)) delete karte[k]; zeilen = []; from.mockClear(); L.lexofficeCacheLeeren(); });

describe("Lexoffice-Status · ① AUS", () => {
  it("rendu d'hier à l'octet, aucune lecture", async () => {
    zeilen = [{ beleg_id: "b-1", status: "gesendet", betrag_gesendet: "48.50", betrag_aktuell: "48.50" }];
    const aus = html();
    karte[L.LEXOFFICE_STATUS_SCHALTER] = "aus";
    expect(html()).toBe(aus);
    expect(aus).not.toMatch(/Lexoffice|lexoffice/);
    expect(from).not.toHaveBeenCalled();
    // AN : les pastilles retirées, il reste exactement le rendu AUS
    karte[L.LEXOFFICE_STATUS_SCHALTER] = "an";
    await L.lexofficeZeilenLaden();
    const an = html();
    expect(an).toMatch(PASTILLE);
    expect(an.replace(PASTILLE, "")).toBe(aus);
    // AN, mais aucune ligne de suivi (compte sans droit de lecture : la RLS rend 0 ligne) : rien
    L.lexofficeCacheLeeren(); zeilen = [];
    await L.lexofficeZeilenLaden();
    expect(html()).toBe(aus);
  });
});

describe("Lexoffice-Status · ② AN", () => {
  it("libellés par statut, sur la carte du bon Beleg", async () => {
    karte[L.LEXOFFICE_STATUS_SCHALTER] = "an";
    zeilen = [
      { beleg_id: "b-1", status: "gesendet", betrag_gesendet: "48.50", betrag_aktuell: "48.50" },
      { beleg_id: "b-2", status: "fehler", betrag_gesendet: "48.50", betrag_aktuell: "48.50" },
      { beleg_id: "b-3", status: "aufgegeben", betrag_gesendet: "48.50", betrag_aktuell: "48.50" },
    ];
    await L.lexofficeZeilenLaden();
    const h = html();
    expect(from).toHaveBeenCalledWith("kraftstoff_lexoffice_belege");
    expect(h).toContain('<span class="kf-chip gruen" data-anker="kraftstoff.lexoffice-status" data-wert="gruen">an Lexoffice gesendet</span>');
    expect(h).toContain('<span class="kf-chip orange" data-anker="kraftstoff.lexoffice-status" data-wert="orange">Fehler, wird wiederholt</span>');
    expect(h).toContain('<span class="kf-chip rot" data-anker="kraftstoff.lexoffice-status" data-wert="rot">Fehler — bitte prüfen</span>');
    expect(h).not.toContain("Betrag geändert");
    expect(h.indexOf("an Lexoffice gesendet")).toBeLessThan(h.indexOf("Fehler, wird wiederholt"));
  });
  it("Betrag geändert après l'envoi (ou après la Freigabe) ; trocken ; wartet ; wartet_freigabe ; statut inconnu : rien", () => {
    expect(L.lexofficeAnzeige({ status: "gesendet", betrag_gesendet: "48.50", betrag_aktuell: "52.00" }))
      .toEqual({ text: "an Lexoffice gesendet", farbe: "gruen", abweichung: null, geaendert: "Betrag geändert — in Lexoffice prüfen", zurueckgezogen: null });
    expect(L.lexofficeAnzeige({ status: "trocken", betrag_gesendet: "1.00", betrag_aktuell: "1.00" })).toMatchObject({ text: "Testlauf (nicht gesendet)", geaendert: null });
    // libéré puis re-Prüfung avant le passage : le voucher partira avec le montant libéré → l'avertissement
    expect(L.lexofficeAnzeige({ status: "wartet", betrag_gesendet: "1.00", betrag_aktuell: "2.00" })).toMatchObject({ text: "Lexoffice: wird gesendet", geaendert: "Betrag geändert — in Lexoffice prüfen" });
    // pas encore libéré : la Freigabe prendra le montant actuel → rien à signaler
    expect(L.lexofficeAnzeige({ status: "wartet_freigabe", betrag_gesendet: "1.00", betrag_aktuell: "2.00" })).toMatchObject({ text: "Wartet auf Freigabe", geaendert: null });
    expect(L.lexofficeAnzeige({ status: "x" })).toBe(null);
    expect(L.lexofficeAnzeige(null)).toBe(null);
  });
  it("la pastille « Betrag geändert » dans l'écran", async () => {
    karte[L.LEXOFFICE_STATUS_SCHALTER] = "an";
    zeilen = [{ beleg_id: "b-2", status: "gesendet", betrag_gesendet: "48.50", betrag_aktuell: "50.10" }];
    await L.lexofficeZeilenLaden();
    expect(html()).toContain('<span class="kf-chip orange" data-anker="kraftstoff.lexoffice-betrag-geaendert">Betrag geändert — in Lexoffice prüfen</span>');
  });
});

describe("Lexoffice-Status · ③ clés", () => {
  it("client dans ETAT-CIBLE.md seul ; serveur dans ETAT-CIBLE.json, AUS, avec sa fiche", () => {
    const d = path.join(process.cwd(), "docs", "schalter");
    const ziel = JSON.parse(fs.readFileSync(path.join(d, "ETAT-CIBLE.json"), "utf8"));
    expect(ziel.eintraege.filter((x) => x.cle === L.LEXOFFICE_STATUS_SCHALTER)).toEqual([]);
    expect(fs.readFileSync(path.join(d, "ETAT-CIBLE.md"), "utf8")).toContain("`kraftstoff:lexoffice_status_1201`");
    const e = ziel.eintraege.filter((x) => x.cle === "kraftstoff:lexoffice_1201");
    expect(e).toHaveLength(1);
    expect(e[0]).toMatchObject({ quelle: "read_from", prod: null, staging: null, valeur_ein: "an", fiche: "docs/schalter/lexoffice-tankbeleg-1201.md" });
    expect(fs.existsSync(path.join(process.cwd(), e[0].fiche))).toBe(true);
  });
});

describe("Lexoffice-Status · ④ Freigabe (décision de la propriétaire : rien ne part sans un clic)", async () => {
  const { default: LexofficeStatus } = await import("../components/LexofficeStatus.jsx");
  const FG = { beleg_id: "b-1", status: "wartet_freigabe", betrag_gesendet: "48.50", betrag_aktuell: "48.50", beleg_datum: "2026-11-28", datei_ids: ["d-1", "d-2"] };
  it("« Wartet auf Freigabe » + bouton pour Kraftstoff-Manager, GF, Admin ; jamais pour Lohnbuchhaltung, Einsatzleitung, MA", async () => {
    karte[L.LEXOFFICE_STATUS_SCHALTER] = "an";
    zeilen = [FG];
    await L.lexofficeZeilenLaden();
    const knopf = '<button class="btn-ghost sm no-print" data-anker="kraftstoff.lexoffice-freigeben">An Lexoffice freigeben</button>';
    for (const d of ["kraftstoff", "chefin", "master"]) {
      const h = renderToStaticMarkup(<LeitstandBelege lt={LT} drole={d} wer="KM" toast={() => {}} />);
      expect(h, d).toContain('<span class="kf-chip grau" data-anker="kraftstoff.lexoffice-status" data-wert="grau">Wartet auf Freigabe</span>');
      expect(h, d).toContain(knopf);
    }
    for (const d of ["lohn", "einsatzleiter", "verwaltung", "statistiker"])
      expect(renderToStaticMarkup(<LexofficeStatus belegId="b-1" drole={d} />), d).not.toContain("freigeben");
    expect(renderToStaticMarkup(<LexofficeStatus belegId="b-1" drole="lohn" />)).toContain("Wartet auf Freigabe");
  });
  it("la confirmation montre montant, date, nombre de pièces — jamais un identifiant", async () => {
    karte[L.LEXOFFICE_STATUS_SCHALTER] = "an";
    zeilen = [{ ...FG, beleg_id: "0a739052-ce80-4ae6-a276-34524eec43b1" }];
    await L.lexofficeZeilenLaden();
    const h = renderToStaticMarkup(<LexofficeStatus belegId="0a739052-ce80-4ae6-a276-34524eec43b1" drole="kraftstoff" startFrage />);
    expect(h).toContain("An Lexoffice senden: 48,50 € · Belegdatum 28.11.2026 · 2 Anhänge");
    expect(h).toContain("Freigabe bestätigen");
    expect(h).toContain("Abbrechen");
    expect(h).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}/);
    expect(L.freigabeText({ betrag_aktuell: "7.5", beleg_datum: "2026-01-02", datei_ids: ["x"] })).toBe("7,50 € · Belegdatum 02.01.2026 · 1 Anhang");
  });
  it("lexofficeFreigeben : la porte serveur, puis la ligne du cache prend l'état rendu ; erreur serveur remontée", async () => {
    const sb = await import("../../../supabase.js");
    zeilen = [FG];
    await L.lexofficeZeilenLaden();
    sb.supabase.rpc.mockResolvedValueOnce({ data: { beleg_id: "b-1", status: "wartet", schon: false }, error: null });
    expect(await L.lexofficeFreigeben("b-1")).toEqual({ beleg_id: "b-1", status: "wartet", schon: false });
    expect(sb.supabase.rpc).toHaveBeenCalledWith("kraftstoff_lexoffice_freigeben", { p_beleg_id: "b-1", p_teil_id: null, p_bezeichnung: null, p_betrag: null });
    expect(L.lexofficeKarte().get("b-1")[0].status).toBe("wartet");
    expect(L.lexofficeAnzeige(L.lexofficeKarte().get("b-1")[0]).text).toBe("Lexoffice: wird gesendet");
    sb.supabase.rpc.mockResolvedValueOnce({ data: null, error: { message: "Keine Berechtigung" } });
    await expect(L.lexofficeFreigeben("b-1")).rejects.toThrow("Keine Berechtigung");
  });
});

describe("Lexoffice-Status · ⑤ Beleg à plusieurs Teile : une pastille et une Freigabe PAR Teil", () => {
  it("« Teil 1 », « Teil 2 » dans l'ordre d'entrée ; bouton pour le seul Teil en attente ; Freigabe ciblée sur ce Teil", async () => {
    const { default: LexofficeStatus } = await import("../components/LexofficeStatus.jsx");
    const sb = await import("../../../supabase.js");
    karte[L.LEXOFFICE_STATUS_SCHALTER] = "an";
    zeilen = [
      { id: 12, beleg_id: "b-1", teil_id: "teil-z", status: "wartet_freigabe", betrag_gesendet: "12.00", betrag_aktuell: "12.00", beleg_datum: "2026-11-30", datei_ids: ["d"] },
      { id: 7, beleg_id: "b-1", teil_id: "teil-y", status: "gesendet", betrag_gesendet: "28.40", betrag_aktuell: "28.40", beleg_datum: "2026-11-29", datei_ids: ["d"] },
    ];
    await L.lexofficeZeilenLaden();
    const h = renderToStaticMarkup(<LexofficeStatus belegId="b-1" drole="kraftstoff" />);
    expect(h.indexOf("Teil 1: an Lexoffice gesendet")).toBeGreaterThan(-1);
    expect(h.indexOf("Teil 2: Wartet auf Freigabe")).toBeGreaterThan(h.indexOf("Teil 1:"));
    expect((h.match(/>An Lexoffice freigeben<\/button>/g) || []).length).toBe(1);   // M9 (02.12) css-hotfix P2b : le bouton porte aussi aria-label « Teil 2: An Lexoffice freigeben » — on compte LE bouton
    expect(h).toContain('aria-label="Teil 2: An Lexoffice freigeben"');
    expect(h).not.toMatch(/teil-[yz]/);
    sb.supabase.rpc.mockResolvedValueOnce({ data: { beleg_id: "b-1", teil_id: "teil-z", status: "wartet", schon: false }, error: null });
    await L.lexofficeFreigeben("b-1", "teil-z");
    expect(sb.supabase.rpc).toHaveBeenLastCalledWith("kraftstoff_lexoffice_freigeben", { p_beleg_id: "b-1", p_teil_id: "teil-z", p_bezeichnung: null, p_betrag: null });
    expect(L.lexofficeKarte().get("b-1").map((z) => z.status)).toEqual(["gesendet", "wartet"]);
  });
});

describe("Lexoffice-Status · ⑥ Bezeichnung et Betrag modifiables (payload Lexoffice seulement)", () => {
  it("la confirmation montre les DEUX champs pré-remplis (nom de la Tankanfrage, montant geprüft), la date en lecture", async () => {
    const { default: LexofficeStatus } = await import("../components/LexofficeStatus.jsx");
    karte[L.LEXOFFICE_STATUS_SCHALTER] = "an";
    zeilen = [{ id: 1, beleg_id: "b-9", teil_id: null, status: "wartet_freigabe", betrag_gesendet: "48.50", betrag_aktuell: "48.50", beleg_datum: "2026-11-28", datei_ids: ["d"], bezeichnung: null, betrag_manuell: null, lexoffice_voucher_id: null }];
    await L.lexofficeZeilenLaden();
    const h = renderToStaticMarkup(<LexofficeStatus belegId="b-9" name="Probe Fahrerin" drole="kraftstoff" startFrage />);
    expect(h).toContain('<label class="lbl" style="flex:2 1 16rem">Bezeichnung<input class="inp" maxLength="80" value="Probe Fahrerin"/></label>');   // M9 (02.12) css-feinschliff P3 : + style en ligne (hier : sans)
    expect(h).toContain('<label class="lbl" style="flex:1 1 8rem">Betrag (€)<input class="inp" inputMode="decimal" value="48,50"/></label>');
    expect(h).toContain("Belegdatum 28.11.2026");
    expect(h).not.toContain("weicht vom geprüften Betrag ab");
    // une Bezeichnung / un Betrag déjà posés pré-remplissent ; l'écart au montant geprüft est dit
    L.lexofficeCacheLeeren();
    zeilen = [{ ...zeilen[0], bezeichnung: "Musterfirma", betrag_manuell: "40.00" }];
    await L.lexofficeZeilenLaden();
    const h2 = renderToStaticMarkup(<LexofficeStatus belegId="b-9" name="Probe Fahrerin" drole="kraftstoff" startFrage />);
    expect(h2).toContain('value="Musterfirma"');
    expect(h2).toContain('value="40,00"');
    expect(h2).toContain("weicht vom geprüften Betrag ab");
  });
  it("règles des champs (comme le serveur) et ce qui part : seulement ce qui diffère des défauts", () => {
    expect(L.betragLesen("48,50")).toBe(48.5);
    for (const b of ["0", "-1", "5000,01", "1,234", "abc", ""]) expect(L.betragLesen(b), b).toBe(null);
    expect(L.betragLesen("5000")).toBe(5000);
    expect(L.bezeichnungFehler("  ")).toMatch(/1 bis 80/);
    expect(L.bezeichnungFehler("x".repeat(81))).toMatch(/1 bis 80/);
    expect(L.bezeichnungFehler("a\nb")).toMatch(/eine Zeile/);
    expect(L.bezeichnungFehler("x".repeat(80))).toBe(null);
    const z = { betrag_aktuell: "48.50", bezeichnung: null, betrag_manuell: null };
    expect(L.aenderungFuer(z, "Probe Fahrerin", { bezeichnung: "Probe Fahrerin", betrag: "48,50" })).toEqual({ bezeichnung: null, betrag: null });
    expect(L.aenderungFuer(z, "Probe Fahrerin", { bezeichnung: " Firma X ", betrag: "47" })).toEqual({ bezeichnung: "Firma X", betrag: 47 });
    expect(L.bearbeitbar({ status: "wartet_freigabe" })).toBe(true);
    expect(L.bearbeitbar({ status: "fehler", lexoffice_voucher_id: null })).toBe(true);
    expect(L.bearbeitbar({ status: "fehler", lexoffice_voucher_id: "0a739052-ce80-4ae6-a276-34524eec43b1" })).toBe(false);
    for (const s of ["wartet", "gesendet", "aufgegeben"]) expect(L.bearbeitbar({ status: s }), s).toBe(false);
    // revue M3 (005140) : trocken et un abandon corrigeable se corrigent (D4) ; jamais pendant le bail (D5)
    expect(L.bearbeitbar({ status: "trocken" })).toBe(true);
    expect(L.bearbeitbar({ status: "aufgegeben", letzter_fehler: "voucher:422:inhalt" })).toBe(true);
    expect(L.bearbeitbar({ status: "aufgegeben", letzter_fehler: "suche:mehrdeutig" })).toBe(false);
    expect(L.bearbeitbar({ status: "fehler", lease_bis: new Date(Date.now() + 60_000).toISOString() })).toBe(false);
    expect(L.lexofficeAnzeige({ status: "gesendet", betrag_gesendet: "48.50", betrag_aktuell: "48.50", betrag_manuell: "40.00" }).abweichung)
      .toBe("Betrag weicht vom geprüften Betrag ab — in Lexoffice prüfen");
  });
  it("Freigabe avec valeurs : UNE porte (atomique) ; correction en erreur : la porte bearbeiten", async () => {
    const sb = await import("../../../supabase.js");
    zeilen = [{ id: 1, beleg_id: "b-9", teil_id: null, status: "fehler", betrag_aktuell: "48.50", betrag_gesendet: "48.50", lexoffice_voucher_id: null }];
    await L.lexofficeZeilenLaden();
    sb.supabase.rpc.mockResolvedValueOnce({ data: { beleg_id: "b-9", status: "wartet", schon: false }, error: null });
    await L.lexofficeFreigeben("b-9", null, { bezeichnung: "Firma X", betrag: 47 });
    expect(sb.supabase.rpc).toHaveBeenLastCalledWith("kraftstoff_lexoffice_freigeben", { p_beleg_id: "b-9", p_teil_id: null, p_bezeichnung: "Firma X", p_betrag: 47 });
    sb.supabase.rpc.mockResolvedValueOnce({ data: { beleg_id: "b-9", status: "fehler", bezeichnung: "Firma Y", betrag_manuell: 46 }, error: null });
    await L.lexofficeBearbeiten("b-9", null, { bezeichnung: "Firma Y", betrag: 46 });
    expect(sb.supabase.rpc).toHaveBeenLastCalledWith("kraftstoff_lexoffice_bearbeiten", { p_beleg_id: "b-9", p_teil_id: null, p_bezeichnung: "Firma Y", p_betrag: 46 });
    expect(L.lexofficeKarte().get("b-9")[0]).toMatchObject({ bezeichnung: "Firma Y", betrag_manuell: 46 });
  });
});

describe("Lexoffice-Status · ⑦ acceptation retirée (005130 : Teil redécidé, ersetzt, Beleg abgelehnt)", async () => {
  const { default: LexofficeStatus } = await import("../components/LexofficeStatus.jsx");
  it("« verworfen » : grise, sans bouton, sans champs — ni Freigabe ni correction", async () => {
    karte[L.LEXOFFICE_STATUS_SCHALTER] = "an";
    const z = { beleg_id: "b-1", teil_id: "t-a", status: "verworfen", betrag_gesendet: "20.00", betrag_aktuell: "20.00", zurueckgezogen_am: "2026-12-01T12:00:00Z" };
    expect(L.lexofficeAnzeige(z)).toEqual({ text: "Nicht mehr angenommen — wird nicht gesendet", farbe: "grau", abweichung: null, geaendert: null, zurueckgezogen: null });
    expect(L.bearbeitbar(z)).toBe(false);
    expect(L.bearbeitbar({ ...z, status: "wartet_freigabe" })).toBe(false);   // la marque seule suffit à fermer
    zeilen = [z];
    await L.lexofficeZeilenLaden();
    const h = renderToStaticMarkup(<LexofficeStatus belegId="b-1" drole="kraftstoff" />);
    expect(h).toContain('data-wert="grau">Teil 1: Nicht mehr angenommen — wird nicht gesendet</span>');
    expect(h).not.toContain("freigeben");
    expect(h).not.toContain("<input");
  });
  it("retirée APRÈS l'envoi : le statut reste, la pastille « Nicht mehr angenommen — in Lexoffice prüfen » s'ajoute", async () => {
    karte[L.LEXOFFICE_STATUS_SCHALTER] = "an";
    zeilen = [{ beleg_id: "b-2", status: "gesendet", betrag_gesendet: "48.50", betrag_aktuell: "48.50", zurueckgezogen_am: "2026-12-01T12:00:00Z", lexoffice_voucher_id: "x" }];
    await L.lexofficeZeilenLaden();
    const h = html();
    expect(h).toContain("an Lexoffice gesendet");
    expect(h).toContain('<span class="kf-chip orange" data-anker="kraftstoff.lexoffice-zurueckgezogen">Nicht mehr angenommen — in Lexoffice prüfen</span>');
    expect(from).toHaveBeenCalledTimes(1);
  });
});

describe("Lexoffice-Status · ⑧ revue M3 (005140) : D1 affichage, D2 montage hors clôture, D4 reprise, D7 nom", async () => {
  const { default: LexofficeStatus } = await import("../components/LexofficeStatus.jsx");
  const karteP = (id, phase, x = {}) => ({ ...karteA(id), status: phase === "beleg_erhalten" ? "beleg_erhalten" : "angenommen",
    beleg: phase === "beleg_erhalten"
      ? { id, transaktionId: "tx-" + id, status: "eingereicht", belegBetrag: 30, betragGesendet: 50, dateien: ["d-" + id], verbuchtDifferenz: 0, createdAt: "2026-12-01T08:00:00Z" }
      : { id, transaktionId: "tx-" + id, status: "fehlt", belegBetrag: null, betragGesendet: 50, verbuchtDifferenz: 0, createdAt: "2026-12-01T08:00:00Z",
          ablehnungen: [{ grund: "unleserlich", am: "2026-12-01T09:00:00Z" }] }, ...x });
  const LT2 = { ...LT, anfragen: [karteA("b-1"), karteP("p-1", "beleg_erhalten"), karteP("p-2", "freigegeben")] };
  const html2 = (d = "kraftstoff") => renderToStaticMarkup(<LeitstandBelege lt={LT2} drole={d} wer="KM" toast={() => {}} mitarbeiter={[{ id: "ma-p", name: "Probe Fiche" }]} />);
  it("D2 · AUS : le rendu d'hier à l'octet, aucune lecture — aussi pour les cartes en Prüfung et refusées", async () => {
    zeilen = [{ beleg_id: "p-1", teil_id: "t-1", status: "wartet_freigabe", betrag_gesendet: "20.00", betrag_aktuell: "20.00", datei_ids: ["d"] }];
    const aus = html2();
    karte[L.LEXOFFICE_STATUS_SCHALTER] = "aus";
    expect(html2()).toBe(aus);
    expect(aus).not.toMatch(/Lexoffice|lexoffice/);
    expect(from).not.toHaveBeenCalled();
    // AN sans aucune ligne : toujours l'octet d'hier (la ligne « Lexoffice: » n'apparaît que s'il y a un suivi)
    karte[L.LEXOFFICE_STATUS_SCHALTER] = "an";
    zeilen = [];
    await L.lexofficeZeilenLaden();
    expect(html2()).toBe(aus);
  });
  it("D2 · un Teil geprüft AVANT la clôture : sa Freigabe est là (carte « Prüfung ») ; le retrait après un refus est visible (carte « freigegeben »)", async () => {
    karte[L.LEXOFFICE_STATUS_SCHALTER] = "an";
    zeilen = [
      { id: 1, beleg_id: "p-1", teil_id: "t-1", status: "wartet_freigabe", betrag_gesendet: "20.00", betrag_aktuell: "20.00", datei_ids: ["d"] },
      { id: 2, beleg_id: "p-2", teil_id: null, status: "gesendet", betrag_gesendet: "50.00", betrag_aktuell: "50.00", zurueckgezogen_am: "2026-12-01T09:00:00Z", lexoffice_voucher_id: "x" },
    ];
    await L.lexofficeZeilenLaden();
    const h = html2();
    expect(h).toContain('<div class="hint" data-anker="kraftstoff.lexoffice-zeile">Lexoffice:');
    expect(h).toContain("Teil 1: Wartet auf Freigabe");
    expect(h).toContain(">An Lexoffice freigeben</button>");
    expect(h).toContain('data-anker="kraftstoff.lexoffice-zurueckgezogen">Nicht mehr angenommen — in Lexoffice prüfen</span>');
    // une seule ligne par carte, jamais deux montages
    expect(h.split('data-anker="kraftstoff.lexoffice-zeile"').length - 1).toBe(2);
  });
  it("D1 · verworfen après un POST tenté : « in Lexoffice prüfen », jamais « wird nicht gesendet »", () => {
    expect(L.lexofficeAnzeige({ status: "verworfen", post_versucht: true })).toMatchObject({ text: "Nicht mehr angenommen — in Lexoffice prüfen", farbe: "orange" });
    expect(L.lexofficeAnzeige({ status: "verworfen", post_versucht: false }).text).toBe("Nicht mehr angenommen — wird nicht gesendet");
  });
  it("D4 · trocken et aufgegeben corrigeable : « Erneut an Lexoffice freigeben » (rôles de la Prüfung) ; la porte serveur erneut_freigeben", async () => {
    karte[L.LEXOFFICE_STATUS_SCHALTER] = "an";
    zeilen = [{ id: 3, beleg_id: "b-1", status: "trocken", betrag_gesendet: "48.50", betrag_aktuell: "48.50", datei_ids: ["d"], trocken_am: "2026-12-01T09:00:00Z" }];
    await L.lexofficeZeilenLaden();
    expect(renderToStaticMarkup(<LexofficeStatus belegId="b-1" drole="kraftstoff" />)).toContain(">Erneut an Lexoffice freigeben</button>");
    expect(renderToStaticMarkup(<LexofficeStatus belegId="b-1" drole="lohn" />)).not.toContain("freigeben");
    expect(renderToStaticMarkup(<LexofficeStatus belegId="b-1" drole="kraftstoff" startFrage name="Probe" />)).toContain("Erneute Freigabe bestätigen");
    expect(L.erneutFreigebbar({ status: "aufgegeben", letzter_fehler: "datei:typ" })).toBe(true);
    expect(L.erneutFreigebbar({ status: "aufgegeben", letzter_fehler: "lauf:abgebrochen" })).toBe(true);   // N3 (005150) : abandon passager
    expect(L.erneutFreigebbar({ status: "aufgegeben", letzter_fehler: "suche:mehrdeutig" })).toBe(false);
    expect(L.erneutFreigebbar({ status: "trocken", zurueckgezogen_am: "x" })).toBe(false);
    expect(L.lexofficeAnzeige({ status: "wartet", trocken_am: "x" }).text).toBe("Freigegeben — wird gesendet, sobald Lexoffice scharf geschaltet ist");
    const sb = await import("../../../supabase.js");
    sb.supabase.rpc.mockResolvedValueOnce({ data: { beleg_id: "b-1", status: "wartet", vorher: "trocken" }, error: null });
    await L.lexofficeErneutFreigeben("b-1", null, { bezeichnung: null, betrag: 49 });
    expect(sb.supabase.rpc).toHaveBeenLastCalledWith("kraftstoff_lexoffice_erneut_freigeben", { p_beleg_id: "b-1", p_teil_id: null, p_bezeichnung: null, p_betrag: 49 });
    expect(L.lexofficeKarte().get("b-1")[0].status).toBe("wartet");
  });
  it("D7 · le nom par défaut suit l'ordre du serveur : Anfrage.name → fiche Mitarbeiter → maName", () => {
    const M = [{ id: "ma-7", name: "Probe Fiche" }];
    expect(L.lexofficeName({ name: " Probe Anfrage ", maId: "ma-7", maName: "Probe Alt" }, M)).toBe("Probe Anfrage");
    expect(L.lexofficeName({ name: " ", maId: "ma-7", maName: "Probe Alt" }, M)).toBe("Probe Fiche");
    expect(L.lexofficeName({ transaktion: { maId: "ma-7" }, maName: "Probe Alt" }, M)).toBe("Probe Fiche");
    expect(L.lexofficeName({ maId: "ma-9", maName: " Probe Alt " }, M)).toBe("Probe Alt");
    expect(L.lexofficeName(null, M)).toBe("");
  });
});

describe("Lexoffice-Status · ⑨ seconde revue M3 (005150) : N1 adoption jamais verte, N3 causes, N4 champs", async () => {
  const { default: LexofficeStatus } = await import("../components/LexofficeStatus.jsx");
  const GES = { beleg_id: "b-1", status: "gesendet", betrag_gesendet: "45.00", betrag_aktuell: "45.00", datei_ids: ["d"], lexoffice_voucher_id: "x", adoptiert_am: "2026-12-01T10:00:00Z" };
  it("N1 : montant différent, nom différent, adoption identique — toujours orange « bitte dort prüfen », jamais « an Lexoffice gesendet »", async () => {
    for (const [z, text] of [
      [{ ...GES, betrag_lexoffice: "50.00", name_abweichend: false }, "In Lexoffice vorgefunden (Betrag dort 50,00 €) — bitte dort prüfen"],
      [{ ...GES, betrag_lexoffice: "45.00", name_abweichend: true }, "In Lexoffice vorgefunden (Name dort abweichend) — bitte dort prüfen"],
      [{ ...GES, betrag_lexoffice: "45.00", name_abweichend: false }, "In Lexoffice vorgefunden — bitte dort prüfen"],
      [{ ...GES, betrag_lexoffice: null, name_abweichend: true }, "In Lexoffice vorgefunden (Betrag dort unbekannt, Name dort abweichend) — bitte dort prüfen"],
    ]) {
      expect(L.lexofficeAnzeige(z)).toMatchObject({ text, farbe: "orange" });
      karte[L.LEXOFFICE_STATUS_SCHALTER] = "an";
      L.lexofficeCacheLeeren(); zeilen = [z];
      await L.lexofficeZeilenLaden();
      const h = renderToStaticMarkup(<LexofficeStatus belegId="b-1" drole="kraftstoff" />);
      expect(h).not.toContain("an Lexoffice gesendet");
      expect(h).not.toContain("gruen");
    }
  });
  it("N3 : datum_ungueltig n'est plus corrigeable ; les abandons passagers se reprennent, sans champs", () => {
    expect(L.korrigierbar("daten:datum_ungueltig")).toBe(false);
    for (const f of ["voucher:503:x", "voucher:netz:", "voucher:zeit", "suche:500:", "voucher:429:", "voucher:401:", "lauf:abgebrochen"])
      expect([f, L.erneutMoeglich(f), L.korrigierbar(f)], f).toEqual([f, true, false]);
    expect(L.erneutMoeglich("suche:mehrdeutig")).toBe(false);
  });
  it("N4 : aufgegeben datei:* AVEC voucher — reprise possible, mais ni Bezeichnung ni Betrag (le serveur les refuserait)", async () => {
    karte[L.LEXOFFICE_STATUS_SCHALTER] = "an";
    zeilen = [{ beleg_id: "b-1", status: "aufgegeben", letzter_fehler: "datei:typ", lexoffice_voucher_id: "0a739052-ce80-4ae6-a276-34524eec43b1",
      betrag_gesendet: "45.00", betrag_aktuell: "45.00", datei_ids: ["d"] }];
    await L.lexofficeZeilenLaden();
    const h = renderToStaticMarkup(<LexofficeStatus belegId="b-1" drole="kraftstoff" startFrage name="Probe" />);
    expect(h).toContain("Erneute Freigabe bestätigen");
    expect(h).not.toContain("<input");
    expect(h).not.toContain("Bezeichnung");
    // sans voucher, cause de contenu : les champs restent
    L.lexofficeCacheLeeren(); zeilen = [{ ...zeilen[0], lexoffice_voucher_id: null }];
    await L.lexofficeZeilenLaden();
    expect(renderToStaticMarkup(<LexofficeStatus belegId="b-1" drole="kraftstoff" startFrage name="Probe" />)).toContain("<input");
  });
});

describe("Lexoffice-Status · ⑩ troisième revue M3 — R5 : adoptée puis en erreur → l'erreur ET la note « vorgefunden »", async () => {
  const { default: LexofficeStatus } = await import("../components/LexofficeStatus.jsx");
  const AD = { beleg_id: "b-1", betrag_gesendet: "45.00", betrag_aktuell: "45.00", datei_ids: ["d"], lexoffice_voucher_id: "0a739052-ce80-4ae6-a276-34524eec43b1",
    adoptiert_am: "2026-12-01T10:00:00Z", betrag_lexoffice: "50.00", name_abweichend: false };
  const rendu = async (z) => {
    karte[L.LEXOFFICE_STATUS_SCHALTER] = "an";
    L.lexofficeCacheLeeren(); zeilen = [z];
    await L.lexofficeZeilenLaden();
    return renderToStaticMarkup(<LexofficeStatus belegId="b-1" drole="lohn" />);
  };
  const VORG = '<span class="kf-chip orange" data-anker="kraftstoff.lexoffice-vorgefunden">In Lexoffice vorgefunden (Betrag dort 50,00 €) — bitte dort prüfen</span>';
  it("aufgegeben : « Fehler — bitte prüfen » (rouge) puis la note ; fehler : « Fehler, wird wiederholt » puis la note — mêmes classes, même mise en page", async () => {
    expect(await rendu({ ...AD, status: "aufgegeben", letzter_fehler: "datei:typ" })).toBe(
      ' <span class="kf-chip rot" data-anker="kraftstoff.lexoffice-status" data-wert="rot">Fehler — bitte prüfen</span> ' + VORG);
    expect(await rendu({ ...AD, status: "fehler", letzter_fehler: "datei:503:" })).toBe(
      ' <span class="kf-chip orange" data-anker="kraftstoff.lexoffice-status" data-wert="orange">Fehler, wird wiederholt</span> ' + VORG);
  });
  it("les autres états : aucune note séparée ; adoptée et gesendet reste la pastille unique d'hier", async () => {
    expect(await rendu({ ...AD, status: "gesendet" })).toBe(
      ' <span class="kf-chip orange" data-anker="kraftstoff.lexoffice-status" data-wert="orange">In Lexoffice vorgefunden (Betrag dort 50,00 €) — bitte dort prüfen</span>');
    for (const s of ["wartet_freigabe", "wartet", "gesendet", "fehler", "aufgegeben", "trocken", "verworfen"])
      expect(await rendu({ beleg_id: "b-1", status: s, betrag_gesendet: "45.00", betrag_aktuell: "45.00", datei_ids: ["d"] }), s).not.toContain("lexoffice-vorgefunden");
    expect(L.lexofficeAnzeige({ status: "aufgegeben", betrag_gesendet: "1.00", betrag_aktuell: "1.00" })).not.toHaveProperty("vorgefunden");
  });
});
