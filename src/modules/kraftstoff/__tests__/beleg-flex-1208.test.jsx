// ============================================================
//  M3 (08.12.2026, 2e passage) — retour de la propriétaire sur le rognage du Tankbeleg :
//   ① cadre LIBRE (kraftstoff:beleg_zuschneiden_1208) : 4 coins + 4 bords, chacun seul ; déplacement ; cadre neuf tiré
//      hors du cadre ; jusqu'au bord exact ; minimum petit ; mode « 4 Ecken » : quadrilatère convexe, redressé (homographie) ;
//   ② une seule passe : ce que la Prüfung a acquis (pièces vues, correction) survit au remontage (clé AN), rien sous AUS ;
//   ③ « wird gesendet » pour toujours : kraftstoff:lexoffice_status_frisch_1208 (ou la clé Zuschnitt) — la lecture prend
//      les heures, « wartet auf Versand (alle 5 Min.) », « an Lexoffice gesendet ✓ (HH:MM) », le motif d'erreur en clair,
//      UNE minuterie de 20 s pour la page, une relecture au focus ; les deux clés AUS : la lecture et l'écran d'hier.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const karte = {};
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => karte[d] === "an" }));
let zeilen = [];
const spalten = [];
const from = vi.fn(() => ({ select: (s) => { spalten.push(s); return { order: () => ({ limit: async () => ({ data: zeilen, error: null }) }) }; } }));
vi.mock("../../../supabase.js", () => ({ supabase: { from: (...x) => from(...x), rpc: vi.fn() } }));

const Z = await import("../belegZuschnitt.js");
const L = await import("../lexofficeStatus.js");
const { default: LeitstandBelege } = await import("../components/LeitstandBelege.jsx");

const ZU = "kraftstoff:beleg_zuschneiden_1208";
beforeEach(() => {
  for (const k of Object.keys(karte)) delete karte[k];
  zeilen = []; spalten.length = 0; from.mockClear();
  L.lexofficeCacheLeeren(); L.lexofficeVersandLeeren(); Z.zuschnittVergessen(); Z.pruefStandVergessen();
});
afterEach(() => { vi.useRealTimers(); });

describe("① cadre libre", () => {
  const r = { x: 0.2, y: 0.3, w: 0.4, h: 0.5 };
  it("chaque bord bouge SON côté seul ; chaque coin ses deux côtés ; aucune proportion", () => {
    expect(Z.GRIFFE).toEqual(["nw", "n", "ne", "e", "se", "s", "sw", "w"]);
    expect(Z.rahmenZiehen(r, "n", 0.3, -0.1)).toEqual({ x: 0.2, y: 0.2, w: 0.4, h: 0.6 });
    expect(Z.rahmenZiehen(r, "s", 0.3, 0.1)).toEqual({ x: 0.2, y: 0.3, w: 0.4, h: 0.6 });
    expect(Z.rahmenZiehen(r, "e", 0.1, 0.3)).toEqual({ x: 0.2, y: 0.3, w: 0.5, h: 0.5 });
    expect(Z.rahmenZiehen(r, "w", -0.1, 0.3)).toEqual({ x: 0.1, y: 0.3, w: 0.5, h: 0.5 });
    expect(Z.rahmenZiehen(r, "ne", 0.1, -0.2)).toEqual({ x: 0.2, y: 0.1, w: 0.5, h: 0.7 });
    expect(Z.rahmenZiehen(r, "sw", 0.1, 0.05)).toEqual({ x: 0.3, y: 0.3, w: 0.3, h: 0.55 });
  });
  it("jusqu'au bord EXACT de l'image ; jamais au-delà ; minimum petit (2 %)", () => {
    expect(Z.rahmenZiehen(r, "nw", -5, -5)).toEqual({ x: 0, y: 0, w: 0.6, h: 0.8 });
    expect(Z.rahmenZiehen(r, "se", 5, 5)).toEqual({ x: 0.2, y: 0.3, w: 0.8, h: 0.7 });
    expect(Z.rahmenZiehen(r, "e", -5, 0)).toEqual({ x: 0.2, y: 0.3, w: Z.RAHMEN_MIN, h: 0.5 });
    expect(Z.RAHMEN_MIN).toBeLessThanOrEqual(0.02);
    expect(Z.rahmenZiehen(r, "mitte", 1, 1)).toEqual({ x: 0.6, y: 0.5, w: 0.4, h: 0.5 });
  });
  it("cadre neuf tiré dans n'importe quel sens, borné à l'image", () => {
    expect(Z.rahmenAufziehen(0.7, 0.8, 0.1, 0.2)).toEqual({ x: 0.1, y: 0.2, w: 0.6, h: 0.6 });
    expect(Z.rahmenAufziehen(-1, -1, 2, 2)).toEqual({ x: 0, y: 0, w: 1, h: 1 });
    expect(Z.rahmenAufziehen(0.5, 0.5, 0.5, 0.5)).toEqual({ x: 0.5, y: 0.5, w: Z.RAHMEN_MIN, h: Z.RAHMEN_MIN });
  });
  it("4 Ecken : convexe seulement, un geste qui croiserait la forme est refusé ; rotation × 4 = identité", () => {
    const e = Z.eckenAusRahmen(r);
    expect(e).toEqual([[0.2, 0.3], [0.6, 0.3], [0.6, 0.8], [0.2, 0.8]]);
    expect(Z.eckenGueltig(e)).toBe(true);
    const schraeg = Z.eckeZiehen(e, "0", 0.1, 0.05);
    expect(schraeg[0]).toEqual([0.3, 0.35]);
    expect(Z.eckeZiehen(e, "0", 0.6, 0)).toBe(e);   // passerait à droite du coin haut-droit : refusé
    expect(Z.eckeZiehen(e, "2", 5, 5)[2]).toEqual([1, 1]);   // au coin exact de l'image
    expect(Z.eckeZiehen(e, "mitte", 1, 1)).toEqual([[0.6, 0.5], [1, 0.5], [1, 1], [0.6, 1]]);
    expect(Z.rahmenAusEcken(schraeg)).toEqual({ x: 0.2, y: 0.3, w: 0.4, h: 0.5 });
    const d4 = Z.eckenDrehen(Z.eckenDrehen(Z.eckenDrehen(Z.eckenDrehen(schraeg))));
    expect(d4).toEqual(schraeg);
    expect(Z.eckenGueltig(Z.eckenDrehen(schraeg))).toBe(true);
    // la rotation des coins suit celle du cadre
    expect(Z.rahmenAusEcken(Z.eckenDrehen(e))).toEqual(Z.rahmenDrehen(r));
  });
  it("homographie : les coins du carré tombent sur les coins ; redressement d'un trapèze", () => {
    const e = [[0.1, 0.2], [0.8, 0.1], [0.9, 0.9], [0.2, 0.7]];
    const f = Z.quadAbbildung(e);
    for (const [[u, v], p] of [[[0, 0], e[0]], [[1, 0], e[1]], [[1, 1], e[2]], [[0, 1], e[3]]]) {
      const [x, y] = f(u, v);
      expect(x).toBeCloseTo(p[0], 9); expect(y).toBeCloseTo(p[1], 9);
    }
    // une source 40 × 40 : un trapèze blanc sur fond noir ; redressé, la sortie est blanche partout
    const W = 40, H = 40, src = new Uint8ClampedArray(W * H * 4);
    const q = [[0.3, 0.2], [0.7, 0.2], [0.9, 0.8], [0.1, 0.8]];
    const innen = (x, y) => { const t = (y - 0.2) / 0.6; return t >= 0 && t <= 1 && x >= 0.3 - 0.2 * t && x <= 0.7 + 0.2 * t; };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const v = innen((x + 0.5) / W, (y + 0.5) / H) ? 255 : 0;
      src.set([v, v, v, 255], (y * W + x) * 4);
    }
    const [mw, mh] = Z.eckenMass(q, W, H);
    expect([mw, mh]).toEqual([32, 25]);
    const aus = Z.entzerren(src, W, H, Z.eckenGueltig(q) ? q : null, 20, 12);
    let hell = 0;
    for (let i = 0; i < aus.length; i += 4) if (aus[i] > 128) hell++;
    expect(hell / (20 * 12)).toBeGreaterThan(0.85);
  });
});

describe("② une seule passe : la Prüfung n'est pas à refaire", () => {
  const anfrage = { id: "an-p", maId: "ma-p", name: "Probe Fahrer P", status: "beleg_erhalten", createdAt: "2026-12-08T06:00:00Z", betragVorschlag: 80, betragFreigegeben: 80,
    transaktion: { id: "tx-p", anfrageId: "an-p", betrag: 80, gesendetAm: "2026-12-08T06:30:00Z" },
    beleg: { id: "bl-p", transaktionId: "tx-p", status: "eingereicht", betragGesendet: 80, belegBetrag: 74.12, dateien: ["d-p1", "d-p2"] } };
  const LT = { anfragen: [anfrage], bewegungen: [], konten: {}, chats: [], belegverluste: [], belegPruefen: () => {}, belegAblehnen: () => {}, pruefungWiederOeffnen: () => {} };
  const html = () => renderToStaticMarkup(<LeitstandBelege lt={LT} drole="kraftstoff" wer="KM" toast={() => {}} />);
  const gesperrt = (h) => /data-anker="kraftstoff\.beleg-uebernehmen" disabled=""/.test(h);
  it("mémoire pure : lue = écrite, une copie ; oubli", () => {
    expect(Z.pruefStandLesen("x")).toEqual({ gesehen: [], korrektur: "", korrOffen: false });
    Z.pruefStandMerken("x", { gesehen: new Set(["a", "a", "b"]), korrektur: "71,20", korrOffen: true });
    const s = Z.pruefStandLesen("x");
    expect(s).toEqual({ gesehen: ["a", "b"], korrektur: "71,20", korrOffen: true });
    s.gesehen.push("z");
    expect(Z.pruefStandLesen("x").gesehen).toEqual(["a", "b"]);
    Z.pruefStandVergessen();
    expect(Z.pruefStandLesen("x").gesehen).toEqual([]);
  });
  it("AN : une carte remontée reprend les pièces déjà vues et la correction ouverte — la décision n'est plus bloquée", () => {
    karte[ZU] = "an";
    expect(gesperrt(html())).toBe(true);
    Z.pruefStandMerken("bl-p", { gesehen: ["d-p1", "d-p2"], korrektur: "71,20", korrOffen: true });
    const h = html();
    expect(gesperrt(h)).toBe(false);
    expect(h).toContain('value="71,20"');
  });
  it("AUS : rien n'est repris (l'état neuf d'hier), même avec une mémoire remplie", () => {
    const aus = html();
    Z.pruefStandMerken("bl-p", { gesehen: ["d-p1", "d-p2"], korrektur: "71,20", korrOffen: true });
    expect(html()).toBe(aus);
    expect(gesperrt(aus)).toBe(true);
  });
});

describe("③ le statut Lexoffice se relit", () => {
  const BASIS = "id,beleg_id,teil_id,status,betrag_gesendet,betrag_aktuell,beleg_datum,datei_ids,bezeichnung,betrag_manuell,lexoffice_voucher_id,zurueckgezogen_am,post_versucht,trocken_am,letzter_fehler,lease_bis,adoptiert_am,betrag_lexoffice,name_abweichend,pruefen_grund";
  it("les deux clés AUS : la lecture d'hier, colonne pour colonne ; AN (l'une OU l'autre) : + les heures", async () => {
    expect(L.lexofficeVersandAn()).toBe(false);
    await L.lexofficeZeilenLaden();
    expect(spalten).toEqual([BASIS]);
    for (const k of [L.LEXOFFICE_VERSAND_SCHALTER, ZU]) {
      for (const x of Object.keys(karte)) delete karte[x];
      karte[k] = "an"; L.lexofficeCacheLeeren(); spalten.length = 0;
      expect(L.lexofficeVersandAn()).toBe(true);
      await L.lexofficeZeilenLaden();
      expect(spalten).toEqual([BASIS + ",freigegeben_am,gesendet_am,naechster_versuch,versuche"]);
    }
    expect(L.LEXOFFICE_VERSAND_SCHALTER).toBe("kraftstoff:lexoffice_status_frisch_1208");
  });
  it("libellés : wartet → prochain passage du cron (5 min) ; bail → en cours ; gesendet → ✓ (heure) ; fehler → motif + prochain essai", () => {
    const jetzt = Date.parse("2026-12-08T11:28:40Z");
    const w = L.lexofficeVersandAnzeige({ beleg_id: "b", status: "wartet", freigegeben_am: "2026-12-08T11:28:00Z", naechster_versuch: "2026-12-08T11:28:00Z" }, jetzt);
    expect(w.text).toMatch(/^Freigegeben — wartet auf Versand \(alle 5 Min\.\), ca\. (08\.12\.2026 )?12:30$/);   // Berlin ; la date seulement hors du jour
    expect(L.naechsterLauf({}, Date.parse("2026-12-08T11:30:00Z"))).toBe(Date.parse("2026-12-08T11:30:00Z"));
    expect(L.lexofficeVersandAnzeige({ status: "wartet", lease_bis: "2026-12-08T11:38:00Z" }, jetzt).text).toBe("Wird gerade an Lexoffice gesendet …");
    const g = (() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(jetzt); try { return L.lexofficeVersandAnzeige({ status: "gesendet", gesendet_am: "2026-12-08T11:30:06Z" }); } finally { vi.useRealTimers(); } })();   // AUTO-GELD 15.12 : horloge figée au 08.12 (envoi du jour même) — la fixture « aujourd'hui en UTC » devenait « hier » à Berlin après 23:00 UTC
    expect(g.text).toMatch(/^an Lexoffice gesendet ✓ \(\d\d:\d\d\)$/);
    expect(g.farbe).toBe("gruen");
    const f = L.lexofficeVersandAnzeige({ status: "fehler", letzter_fehler: "voucher:401:unauthorized", naechster_versuch: "2026-12-08T11:33:00Z" }, jetzt);
    expect(f.text).toMatch(/^Fehler, wird wiederholt — nächster Versuch ca\. (08\.12\.2026 )?12:35$/);
    expect(f.grund).toBe("Lexoffice nimmt den API-Schlüssel nicht an. Ein Administrator hinterlegt ihn im Reiter Lexoffice unter Werkzeuge");
    const a = L.lexofficeVersandAnzeige({ status: "aufgegeben", letzter_fehler: "datei:zu_gross" }, jetzt);
    expect(a.text).toBe("Fehler — bitte prüfen"); expect(a.farbe).toBe("rot");
    expect(a.grund).toBe("Datei zu groß für Lexoffice (höchstens 5 MB)");
    // ce qui ne bouge pas : Testlauf, vorgefunden, wartet_freigabe — le libellé d'hier
    for (const z of [{ status: "wartet", trocken_am: "2026-12-08T10:00:00Z" }, { status: "wartet_freigabe" }, { status: "gesendet", adoptiert_am: "x", betrag_lexoffice: 1, betrag_gesendet: 1 }])
      expect(L.lexofficeVersandAnzeige(z, jetzt)).toEqual(L.lexofficeAnzeige(z));
  });
  it("motifs : chaque code que le serveur peut écrire a sa phrase du bureau, sans le code (24.12) ; vide : rien", () => {
    const codes = ["datei:fehlt", "datei:nicht_lesbar", "datei:nicht_zugeschnitten", "datei:typ", "datei:zu_gross", "datei:netz:", "datei:zeit", "datei:503:", "datei:406:x", "datei:401:",
      "daten:name_fehlt", "daten:betrag_ungueltig", "daten:datum_ungueltig", "daten:nummer_ungueltig", "daten:steuer_ungueltig", "daten:vorschau_ungueltig",
      "suche:zeit", "suche:netz:", "suche:500:", "suche:429:", "suche:401:", "suche:400:x", "suche:umfang", "suche:antwort", "suche:mehrdeutig",
      "voucher:zeit", "voucher:netz:", "voucher:500:", "voucher:429:", "voucher:403:", "voucher:400:invalid_value", "voucher:404:", "voucher:406:x", "voucher:409:", "voucher:422:{\"message\":\"x\"}",
      "lauf:abgebrochen", "ergebnis:unvollstaendig"];
    const unbekannt = L.fehlerKlartext("etwas:neues");
    expect(unbekannt).toBe("Unbekannter Fehler. Bitte in Lexoffice prüfen, ob der Beleg dort liegt");
    for (const c of codes) { const t = L.fehlerKlartext(c); expect(t, c).not.toBe(unbekannt); expect(t, c).not.toMatch(/[a-z]+:[a-z0-9_]+|voucher|HTTP|_/i); }
    // la pièce manque : le Beleg, lui, est arrivé ; la réponse perdue : le prochain essai cherche d'abord
    expect(L.fehlerKlartext("datei:netz:")).toBe("Der Beleg ist in Lexoffice angelegt, der Anhang fehlt noch");
    expect(L.fehlerKlartext("voucher:503:x")).toMatch(/^Lexoffice hat nicht geantwortet\. Vor dem nächsten Versuch wird geprüft/);
    expect(L.fehlerKlartext("suche:500:")).toMatch(/nichts wurde gesendet$/);
    expect(L.fehlerKlartext(null)).toBe(null);
  });
  it("en route : wartet (hors Testlauf), fehler, bail ; pas gesendet / aufgegeben / wartet_freigabe", () => {
    expect(L.lexofficeVersandOffen([{ status: "wartet" }])).toBe(true);
    expect(L.lexofficeVersandOffen([{ status: "fehler" }])).toBe(true);
    expect(L.lexofficeVersandOffen([{ status: "wartet", trocken_am: "x" }])).toBe(false);
    expect(L.lexofficeVersandOffen([{ status: "gesendet" }, { status: "aufgegeben" }, { status: "wartet_freigabe" }])).toBe(false);
  });
  it("relecture forcée partagée : une en cours sert tous ; au plus une toutes les 4 s ; abonnés servis", async () => {
    karte[ZU] = "an";
    const vu = [];
    const ab = L.lexofficeAbonnieren((k) => vu.push(k));
    await L.lexofficeZeilenLaden({ jetzt: 1000 });
    zeilen = [{ id: 1, beleg_id: "b", status: "gesendet" }];
    await Promise.all([L.lexofficeVersandAuffrischen({ jetzt: 2000 }), L.lexofficeVersandAuffrischen({ jetzt: 2000 })]);
    expect(from).toHaveBeenCalledTimes(2);
    await L.lexofficeVersandAuffrischen({ jetzt: 4000 });
    expect(from).toHaveBeenCalledTimes(2);
    await L.lexofficeVersandAuffrischen({ jetzt: 6500 });
    expect(from).toHaveBeenCalledTimes(3);
    expect(vu.at(-1).get("b")[0].status).toBe("gesendet");
    ab();
  });
  it("UNE minuterie de 20 s pour toute la page ; arrêtée au dernier départ", async () => {
    vi.useFakeTimers();
    karte[ZU] = "an";
    await L.lexofficeZeilenLaden();
    from.mockClear();
    const weg1 = L.lexofficeVersandBeobachten(), weg2 = L.lexofficeVersandBeobachten();
    await vi.advanceTimersByTimeAsync(L.VERSAND_TAKT_MS);
    expect(from).toHaveBeenCalledTimes(1);
    weg1();
    await vi.advanceTimersByTimeAsync(L.VERSAND_TAKT_MS);
    expect(from).toHaveBeenCalledTimes(2);
    weg2();
    await vi.advanceTimersByTimeAsync(L.VERSAND_TAKT_MS * 3);
    expect(from).toHaveBeenCalledTimes(2);
  });
  it("rendu : la carte gesendet dit ✓ et l'heure ; l'erreur montre son motif ; AUS : les libellés d'hier", async () => {
    const { default: LexofficeStatus } = await import("../components/LexofficeStatus.jsx");
    karte["kraftstoff:lexoffice_status_1201"] = "an";
    zeilen = [{ id: 1, beleg_id: "b-g", status: "gesendet", gesendet_am: "2026-12-08T11:30:06Z", betrag_gesendet: "35.00", betrag_aktuell: "35.00" },
      { id: 2, beleg_id: "b-f", status: "aufgegeben", letzter_fehler: "datei:typ", betrag_gesendet: "35.00", betrag_aktuell: "35.00" }];
    await L.lexofficeZeilenLaden();
    const aus = [renderToStaticMarkup(<LexofficeStatus belegId="b-g" />), renderToStaticMarkup(<LexofficeStatus belegId="b-f" />)];
    expect(aus[0]).toContain(">an Lexoffice gesendet<");
    expect(aus[1]).not.toContain("kraftstoff.lexoffice-fehler");
    karte[L.LEXOFFICE_VERSAND_SCHALTER] = "an";
    const g = renderToStaticMarkup(<LexofficeStatus belegId="b-g" />);
    expect(g).toMatch(/an Lexoffice gesendet ✓ \((08\.12\.2026 )?12:30\)/);
    const f = renderToStaticMarkup(<LexofficeStatus belegId="b-f" />);
    expect(f).toContain('data-anker="kraftstoff.lexoffice-fehler"');
    expect(f).toContain("Grund: Dateityp wird von Lexoffice nicht angenommen");
  });
});
