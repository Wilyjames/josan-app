// ============================================================
//  M3 · 28.11.2026 — Banc unitaire et UI de « Beleg ablehnen » (clé kraftstoff:beleg_ablehnen).
//  Le chemin entier par les portes réelles du magasin en mémoire (dépôt → refus → nouveau dépôt),
//  la porte serveur simulée (son banc propre : beleg-ablehnen-pglite.test.js). Données fictives.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const karte = {};
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => karte[d] === "an" }));
const rpc = vi.fn();
vi.mock("../../../supabase.js", () => ({ supabase: { rpc: (...x) => rpc(...x) } }));

const { MEM, setDemo } = await import("../../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");
const { kraftstoffRepository, FUELREQ_KEY } = await import("../repository.js");
const { notificationsRepository, _resetDemo } = await import("../../notifications/repository.js");
const { saldoAus } = await import("../logic.js");
const B = await import("../belegAblehnen.js");
const { BelegAblehnenDialog, BelegAblehnenKnopf, AblehnungHinweis } = await import("../components/BelegAblehnen.jsx");
const { default: LeitstandBelege } = await import("../components/LeitstandBelege.jsx");
const { default: TankBelegAkte } = await import("../../maB3/TankBelegAkte.jsx");
const TANKMA = (await import("node:fs")).readFileSync("src/modules/maB3/TankMa.jsx", "utf8");

const MA = { id: "ma-abl", name: "Probe Fahrer" };
const KM = { bearbeiter: "Kraftstoff-Manager", rolle: "kraftstoff" };
const KOMMENTAR = "Betrag auf dem Foto nicht lesbar";
let protN = 0;

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  for (const k of Object.keys(karte)) delete karte[k];
  setDemo(true); _resetDemo();
  setVerlaufAkteur({ name: "Banc", rolle: "Administrator" });
  rpc.mockReset();
  rpc.mockImplementation(async (name, p) => ({ data: { id: "00000000-0000-4000-8000-0000000ab" + String(++protN).padStart(3, "0"), am: "2026-11-28T10:00:00.000Z",
    mitarbeiterId: MA.id, rolle: "kraftstoff", grund: p.p_grund, verbuchtDifferenz: null, schon: false }, error: null }));
});

const S = () => MEM[FUELREQ_KEY];
async function eingereicht(betrag = 30) {
  const a = await kraftstoffRepository.einreichen({ maId: MA.id, name: MA.name, maName: MA.name, besonderheit: true, besonderheitGrund: "Sonderfahrt Probe",
    startAdresse: "Bahnhofstr. 5, 67346 Speyer", zielAdresse: "Hauptstr. 12, 68159 Mannheim", kmBerechnet: 30, betragVorschlag: 40 });
  await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 40, notiz: "ok", bearbeiter: KM.bearbeiter });
  const tx = S().transaktionen.find((t) => t.anfrageId === a.id);
  await kraftstoffRepository.belegEinreichen({ maId: MA.id, transaktionId: tx.id, dateiId: "d-alt", belegBetrag: betrag });
  return { a, tx, beleg: S().belege.find((b) => b.transaktionId === tx.id) };
}
const beimMa = async () => notificationsRepository.list({ art: "ma", id: MA.id });

describe("AUS (défaut) — l'app d'aujourd'hui", () => {
  it("la porte du magasin refuse, la porte serveur n'est pas appelée, rien ne change", async () => {
    const { beleg } = await eingereicht();
    const vor = JSON.stringify(S());
    await expect(kraftstoffRepository.belegAblehnen({ belegId: beleg.id, grund: "unleserlich", kommentar: KOMMENTAR, ...KM })).rejects.toThrow(/nicht eingeschaltet/);
    expect(rpc).not.toHaveBeenCalled();
    expect(JSON.stringify(S())).toBe(vor);
  });
  it("aucun bouton : ni le bouton seul, ni dans le Leitstand", async () => {
    const { a, tx, beleg } = await eingereicht();
    const karteA = { ...S().anfragen.find((x) => x.id === a.id), transaktion: tx, beleg };
    expect(renderToStaticMarkup(<BelegAblehnenKnopf a={karteA} drole="kraftstoff" belegAblehnen={() => {}} />)).toBe("");
    const lt = { anfragen: [karteA], bewegungen: [], konten: {}, chats: [], belegverluste: [], belegPruefen: () => {}, belegAblehnen: () => {} };
    const html = renderToStaticMarkup(<LeitstandBelege lt={lt} drole="kraftstoff" wer="KM" toast={() => {}} />);
    expect(html).toContain('data-anker="kraftstoff.beleg-pruefung"');
    expect(html).not.toContain("kraftstoff.beleg-ablehnen");
  });
  it("le dépôt d'un Beleg ordinaire n'emporte aucun champ neuf (ablehnungErbe = {})", async () => {
    const { beleg } = await eingereicht();
    expect(beleg.ablehnungen).toBeUndefined();
    expect(B.ablehnungErbe({ status: "fehlt" })).toEqual({});
  });
});

describe("Le dialogue — motif obligatoire, commentaire facultatif", () => {
  it("exactement les cinq motifs de la propriétaire", () => {
    expect(B.ABLEHNUNG_GRUENDE).toEqual(["unleserlich", "falsche Transaktion", "Betrag oder Datum passt nicht", "doppelt", "Sonstiges"]);
    const html = renderToStaticMarkup(<BelegAblehnenDialog a={{ name: "Probe" }} beleg={{ id: "b", status: "eingereicht", belegBetrag: 30, dateien: ["d"] }} />);
    for (const g of B.ABLEHNUNG_GRUENDE) expect(html).toContain(`value="${g}"`);
    expect((html.match(/type="radio"/g) || []).length).toBe(5);
    expect(html).toContain('data-feld="kommentar"');
    expect(html).toContain("Der Beleg wird nicht gelöscht");
  });
  it("motif hors liste : refusé ; le commentaire est facultatif, et ce qui part au serveur le dit", () => {
    expect(B.ablehnungFehler({}).map((x) => x.feld)).toEqual(["grund"]);
    expect(B.ablehnungFehler({ grund: "zu teuer", kommentar: KOMMENTAR }).map((x) => x.feld)).toEqual(["grund"]);
    expect(B.ablehnungFehler({ grund: "doppelt", kommentar: "   zehn Zeich   " }).map((x) => x.feld)).toEqual([]);
    for (const kommentar of [undefined, "", "  kurz da   "]) expect(B.ablehnungFehler({ grund: "doppelt", kommentar })).toEqual([]);
    expect([undefined, null, "  ", " ok ", "  zehn Zeich  "].map(B.kommentarSatz)).toEqual(["Ohne Kommentar", "Ohne Kommentar", "Ohne Kommentar", "Kommentar: ok", "zehn Zeich"]);
    for (const k of ["", "x", "123456789"]) { const s = B.kommentarSatz(k); expect(s.length).toBeGreaterThanOrEqual(10); expect(B.kommentarSatz(s)).toBe(s); }   // le contrôle du serveur (10 signes) passe toujours
  });
  it("les fautes se lisent au dialogue quand on a tenté de confirmer", () => {
    const html = renderToStaticMarkup(<BelegAblehnenDialog beleg={{ id: "b", status: "eingereicht" }} start={{ grund: "", kommentar: "kurz", gezeigt: true }} />);
    expect(html).toContain('data-fehler="grund"');
    expect(html).not.toContain('data-fehler="kommentar"'); expect(html).toContain("freiwillig");
  });
});

describe("AN — le refus par le Kraftstoff-Manager", () => {
  beforeEach(() => { karte["kraftstoff:beleg_ablehnen"] = "an"; });

  it("le bouton paraît dans la Prüfung (Kraftstoff-Manager, direction), pas sans droit (Einsatzleitung, Lohn)", async () => {
    const { a, tx, beleg } = await eingereicht();
    const karteA = { ...S().anfragen.find((x) => x.id === a.id), transaktion: tx, beleg };
    expect(renderToStaticMarkup(<BelegAblehnenKnopf a={karteA} drole="kraftstoff" belegAblehnen={() => {}} />)).toContain("Beleg ablehnen");
    expect(renderToStaticMarkup(<BelegAblehnenKnopf a={karteA} drole="einsatzleiter" belegAblehnen={() => {}} />)).toBe("");
    const lt = { anfragen: [karteA], bewegungen: [], konten: {}, chats: [], belegverluste: [], belegPruefen: () => {}, belegAblehnen: () => {} };
    expect(renderToStaticMarkup(<LeitstandBelege lt={lt} drole="kraftstoff" wer="KM" toast={() => {}} />)).toContain('data-anker="kraftstoff.beleg-ablehnen"');
    expect(renderToStaticMarkup(<LeitstandBelege lt={lt} drole="master" wer="A" toast={() => {}} />)).toContain('data-anker="kraftstoff.beleg-ablehnen"');
    expect(renderToStaticMarkup(<LeitstandBelege lt={lt} drole="lohn" wer="L" toast={() => {}} />)).not.toContain('data-anker="kraftstoff.beleg-ablehnen"');
    expect(renderToStaticMarkup(<LeitstandBelege lt={lt} drole="einsatzleiter" wer="E" toast={() => {}} />)).not.toContain('data-anker="kraftstoff.beleg-ablehnen"');
  });

  it("refus : Beleg « fehlt » (jamais supprimé), pièces et montant gardés, dette reprise, Anfrage « angenommen », UNE cloche au bon MA", async () => {
    const { a, tx, beleg } = await eingereicht(30);   // 30 € pour 40 € versés → dette −10 €
    expect(saldoAus(S().bewegungen.filter((x) => x.maId === MA.id))).toBe(-10);
    const anzahl = S().belege.length;
    const r = await kraftstoffRepository.belegAblehnen({ belegId: beleg.id, grund: "unleserlich", kommentar: "  " + KOMMENTAR + "  ", ...KM });
    expect(rpc).toHaveBeenCalledTimes(1);
    expect(rpc.mock.calls[0]).toEqual(["kraftstoff_beleg_ablehnen_protokollieren", { p_beleg_id: beleg.id, p_grund: "unleserlich", p_kommentar: KOMMENTAR }]);
    const b = S().belege.find((x) => x.id === beleg.id);
    expect(S().belege.length).toBe(anzahl);
    expect(b).toMatchObject({ transaktionId: tx.id, status: "fehlt", dateiId: null, dateien: [], belegBetrag: null, verbuchtDifferenz: 0 });
    expect(b.ablehnungen).toHaveLength(1);
    expect(b.ablehnungen[0]).toMatchObject({ protokollId: r.protokoll.id, grund: "unleserlich", kommentar: KOMMENTAR, dateien: ["d-alt"], belegBetrag: 30,
      verbuchtDifferenz: -10, kontoKorrektur: 10, von: KM.bearbeiter, eingereichtAm: beleg.createdAt });
    expect(S().anfragen.find((x) => x.id === a.id).status).toBe("angenommen");
    const bw = S().bewegungen.filter((x) => x.refId === beleg.id);
    expect(bw.map((x) => [x.grund, x.betrag])).toEqual([["tankbeleg_differenz", -10], ["korrektur", 10]]);
    expect(saldoAus(S().bewegungen.filter((x) => x.maId === MA.id)), "aucune dette laissée par le Beleg refusé").toBe(0);
    const glocken = (await beimMa()).filter((n) => n.typ === "tankbeleg_abgelehnt");
    expect(glocken).toHaveLength(1);
    expect(glocken[0]).toMatchObject({ an: "ma:" + MA.id, prioritaet: "wichtig", text: "Dein Tankbeleg wurde abgelehnt: unleserlich. Bitte neuen Beleg hochladen." });
    expect(glocken[0].text).not.toContain(KOMMENTAR);
  });

  it("un Beleg sans dette (≥ versé) : refus sans écriture au compte", async () => {
    const { beleg } = await eingereicht(45);
    const vorher = S().bewegungen.length;
    const r = await kraftstoffRepository.belegAblehnen({ belegId: beleg.id, grund: "doppelt", kommentar: KOMMENTAR, ...KM });
    expect(r.korrektur).toBe(0);
    expect(S().bewegungen.length).toBe(vorher);
  });

  it("nouveau dépôt après refus : possible, SON montant compte (pas celui du Beleg refusé), la trace reste", async () => {
    const { tx, beleg } = await eingereicht(30);
    await kraftstoffRepository.belegAblehnen({ belegId: beleg.id, grund: "Betrag oder Datum passt nicht", kommentar: KOMMENTAR, ...KM });
    await kraftstoffRepository.belegEinreichen({ maId: MA.id, transaktionId: tx.id, dateiId: "d-neu", belegBetrag: 35 });
    const b = S().belege.find((x) => x.id === beleg.id);
    expect(b).toMatchObject({ status: "eingereicht", belegBetrag: 35, dateien: ["d-neu"], verbuchtDifferenz: -5 });
    expect(b.ablehnungen).toHaveLength(1);
    expect(b.ablehnungen[0].belegBetrag).toBe(30);
    expect(saldoAus(S().bewegungen.filter((x) => x.maId === MA.id)), "−10 repris, −5 du nouveau Beleg").toBe(-5);
    // et un second refus du NOUVEAU dépôt reste possible, l'ancien refus intact
    await kraftstoffRepository.belegAblehnen({ belegId: beleg.id, grund: "Sonstiges", kommentar: "Zweiter Beleg passt auch nicht", ...KM });
    const b2 = S().belege.find((x) => x.id === beleg.id);
    expect(b2.ablehnungen.map((x) => x.grund)).toEqual(["Betrag oder Datum passt nicht", "Sonstiges"]);
    expect(saldoAus(S().bewegungen.filter((x) => x.maId === MA.id))).toBe(0);
  });

  it("sans droit (Lohnbuchhaltung, Einsatzleitung), motif hors liste : refusé AVANT la porte serveur", async () => {
    const { beleg } = await eingereicht();
    await expect(kraftstoffRepository.belegAblehnen({ belegId: beleg.id, grund: "unleserlich", kommentar: KOMMENTAR, bearbeiter: "L", rolle: "lohn" })).rejects.toThrow(/Keine Berechtigung/);
    await expect(kraftstoffRepository.belegAblehnen({ belegId: beleg.id, grund: "unleserlich", kommentar: KOMMENTAR, bearbeiter: "?" })).rejects.toThrow(/Keine Berechtigung/);
    await expect(kraftstoffRepository.belegAblehnen({ belegId: beleg.id, grund: "unleserlich", kommentar: KOMMENTAR, bearbeiter: "EL", rolle: "einsatzleiter" })).rejects.toThrow(/Keine Berechtigung/);
    await expect(kraftstoffRepository.belegAblehnen({ belegId: beleg.id, grund: "zu teuer", kommentar: KOMMENTAR, ...KM })).rejects.toThrow(/Grund ist Pflicht/);
    expect(rpc).not.toHaveBeenCalled();
    expect(S().belege.find((x) => x.id === beleg.id).status).toBe("eingereicht");
  });

  it("sans commentaire : le refus passe, serveur et Beleg disent « Ohne Kommentar »", async () => {
    const { beleg } = await eingereicht();
    await kraftstoffRepository.belegAblehnen({ belegId: beleg.id, grund: "unleserlich", kommentar: " ", ...KM });
    expect(rpc.mock.calls[0][1].p_kommentar).toBe("Ohne Kommentar");
    const b = S().belege.find((x) => x.id === beleg.id); expect(b.status).toBe("fehlt"); expect(b.ablehnungen.at(-1).kommentar).toBe("Ohne Kommentar");
  });

  it("Beleg déjà geprüft ou déjà abgelehnt : refusé", async () => {
    const { beleg } = await eingereicht(40);
    await kraftstoffRepository.belegAblehnen({ belegId: beleg.id, grund: "unleserlich", kommentar: KOMMENTAR, ...KM });
    await expect(kraftstoffRepository.belegAblehnen({ belegId: beleg.id, grund: "unleserlich", kommentar: KOMMENTAR, ...KM })).rejects.toThrow(/Status fehlt/);
    const z = await eingereicht(40);
    await kraftstoffRepository.belegPruefen({ belegId: z.beleg.id, bearbeiter: KM.bearbeiter, rolle: "kraftstoff" });
    await expect(kraftstoffRepository.belegAblehnen({ belegId: z.beleg.id, grund: "unleserlich", kommentar: KOMMENTAR, ...KM })).rejects.toThrow(/Status geprueft/);
    expect(rpc).toHaveBeenCalledTimes(1);
  });

  it("PAIE : la dette de ce Beleg proposée en Lohnabzug → refus refusé, rien n'est écrit (question pour la propriétaire)", async () => {
    const { beleg } = await eingereicht(30);
    await kraftstoffRepository.lohnabzugVorschlagen({ maId: MA.id, maName: MA.name, bearbeiter: KM.bearbeiter, grund: "Tankbeleg-Differenz" });
    const vor = JSON.stringify(S());
    await expect(kraftstoffRepository.belegAblehnen({ belegId: beleg.id, grund: "unleserlich", kommentar: KOMMENTAR, ...KM })).rejects.toThrow(/Lohnabzug oder einer Aufrechnung/);
    expect(rpc).not.toHaveBeenCalled();
    expect(JSON.stringify(S())).toBe(vor);
  });

  it("la porte serveur refuse (droit, statut…) : rien n'est écrit, aucune cloche", async () => {
    const { beleg } = await eingereicht(30);
    rpc.mockImplementation(async () => ({ data: null, error: { message: "Keine Berechtigung — nur wer Tankbelege prüft, kann sie ablehnen" } }));
    const vor = JSON.stringify(S());
    await expect(kraftstoffRepository.belegAblehnen({ belegId: beleg.id, grund: "unleserlich", kommentar: KOMMENTAR, ...KM })).rejects.toThrow(/Keine Berechtigung/);
    expect(JSON.stringify(S())).toBe(vor);
    expect((await beimMa()).filter((n) => n.typ === "tankbeleg_abgelehnt")).toHaveLength(0);
  });

  it("le Mitarbeiter voit « abgelehnt: <Grund> » et le commentaire ; plus rien une fois le nouveau Beleg déposé", async () => {
    const { tx, beleg } = await eingereicht(30);
    await kraftstoffRepository.belegAblehnen({ belegId: beleg.id, grund: "falsche Transaktion", kommentar: KOMMENTAR, ...KM });
    const b = S().belege.find((x) => x.id === beleg.id);
    const html = renderToStaticMarkup(<AblehnungHinweis beleg={b} />);
    expect(html).toContain("Beleg abgelehnt");
    expect(html).toContain("falsche Transaktion");
    expect(html).toContain(KOMMENTAR);
    const sicht = await kraftstoffRepository.uebersicht(MA.id);
    const meine = sicht.anfragen.find((x) => x.transaktion && x.transaktion.id === tx.id);
    expect(meine.beleg.status).toBe("fehlt");
    expect(B.letzteAblehnung(meine.beleg).grund).toBe("falsche Transaktion");
    const akte = renderToStaticMarkup(<TankBelegAkte anfrage={meine} />);   // l'écran du MA (palette) : le motif ET le commentaire
    expect(akte).toContain("Tankbeleg abgelehnt: falsche Transaktion");
    expect(akte).toContain(KOMMENTAR);
    expect(akte).toContain("Bitte neuen Beleg hochladen.");
    expect(TANKMA).toContain('data-testid="mx-tk-abgelehnt"');
    await kraftstoffRepository.belegEinreichen({ maId: MA.id, transaktionId: tx.id, dateiId: "d-neu", belegBetrag: 40 });
    expect(renderToStaticMarkup(<AblehnungHinweis beleg={S().belege.find((x) => x.id === beleg.id)} />)).toBe("");
    expect(renderToStaticMarkup(<TankBelegAkte anfrage={{ beleg: { status: "fehlt" } }} />), "sans refus : rien, comme avant").toBe("");
  });
});
