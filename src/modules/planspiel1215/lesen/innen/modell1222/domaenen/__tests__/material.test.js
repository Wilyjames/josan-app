// C2-PS-INNEN-W2 · 22.12.2026 — banc du modèle « Material » (données inventées).
import { describe, it, expect } from "vitest";
import { modell, standVon, menge, RADAR_TAGE, MIETE_TAGE } from "../material.js";
import { artikelStand, mengeZahl, offeneRueckgaben, RADAR_TAGE as APP_RADAR, lagerInventar } from "../../../../../../material/logic.js";
import { MIETE_WARN_TAGE, mieteHinweise } from "../../../../../../material/miete.js";
import { haeltVertrag, reineQuelle, finde, gesten } from "./_vertragW2.js";

const HEUTE = "2026-12-22", JETZT = new Date("2026-12-22T11:00:00Z");
const O = { heute: HEUTE, rechte: ["material", "matverfolgung", "psakleidung"], profil: "material" };
const bw = (id, artikelId, typ, m, x = {}) => ({ id, artikelId, typ, menge: m, baustelle: "BS Nord", empfaenger: "Anna Muster", empfaengerId: "m1", ts: "2026-12-20T08:00:00Z", ...x });
const inv = [{ id: "a1", name: "Warnanlage", einheit: "Stück", bestand: 10, mindest: 3, preis: 45.5 }, { id: "a2", name: "Leitkegel", einheit: "Stück", bestand: 2, mindest: 20 }, { id: "a3", name: "Lampe", bestand: 5, mindest: 1 }];
const Q = (x = {}, q = {}) => ({
  uebersicht: { inventar: inv, bewegungen: [], rueckgaben: [], nichtErhalten: [], miete: [], verlustMeldungenMa: [], verlustMeldungenMaEntscheid: [], ...x },
  bedarf: [], schichten: [{ ma: "m1", datum: "2026-12-23", baustelle: "bs1", von: "07:00", bis: "15:00" }], verwaltung: { psaArtikel: [], psaBestellungen: [] },
  baustellen: [{ id: "bs1", name: "BS Nord" }, { id: "bs2", name: "BS Süd" }], mitarbeiter: [{ id: "m1", name: "Anna Muster" }, { id: "m2", name: "Bert Beispiel" }], ...q,
});
const m = (x, q, o) => { const r = modell({ gelesen: Q(x, q), ...O, ...o }); haeltVertrag(r); return r; };
const b = (artikel, n, x = {}) => ({ baustelle: "bs1", datum: "2026-12-23", kasten: 0, artikel, text: "Warnanlage", menge: String(n), einheit: "Stück", ...x });

describe("Material — l'endroit où il est, l'endroit où il manque", () => {
  it("un retour : une ancienne sortie sans numéro se reconnaît au nom, comme à la porte du Material ; celle d'une autre personne ne compte pas", () => {
    const r = { id: "r1", artikelId: "a1", baustelle: "BS Nord", menge: 2, maId: "m1", maName: "Anna Muster", status: "pruefung", createdAt: "2026-12-21T08:00:00Z" }, g = (x) => finde(m({ rueckgaben: [r], bewegungen: [bw("b1", "a1", "ausgabe", 4, x)] }), "rueckgabe:r1").grund;
    expect(g({ empfaengerId: undefined })).toMatch(/^Wartet auf die Prüfung/u); expect(g({})).toMatch(/^Wartet auf die Prüfung/u); expect(g({ empfaengerId: "m2" })).toMatch(/bitte ablehnen/u); expect(g({ empfaengerId: undefined, empfaenger: "Bert Beispiel" })).toMatch(/bitte ablehnen/u);
  });
  it("le besoin de la semaine contre le Lager et la Baustelle", () => {
    reineQuelle("material.js");
    const da = finde(m({ bewegungen: [bw("b", "a1", "ausgabe", 4)] }, { bedarf: [b("a1", 4)] }), "bedarf:bs1|a1");
    expect(da).toMatchObject({ stufe: "baustelle", zustand: "ok", frist: null, stunden: 8, gesten: [] });
    const lager = finde(m({}, { bedarf: [b("a1", 4)] }), "bedarf:bs1|a1");
    expect(lager).toMatchObject({ stufe: "lager", zustand: "offen", frist: "23.12.2026", grund: "4 Stück liegen im Lager und sind noch nicht ausgegeben." });
    expect(lager.gesten.map((g) => g.name)).toEqual(["Ausgabe buchen"]);
    const fehlt = finde(m({ bewegungen: [bw("b", "a1", "ausgabe", 8, { baustelle: "BS Süd" })] }, { bedarf: [b("a1", 5)] }), "bedarf:bs1|a1");
    expect(fehlt).toMatchObject({ stufe: "bedarf", zustand: "blockiert" }); expect(fehlt.grund).toBe("Es fehlen 3 Stück: 5 gebraucht, 0 auf der Baustelle, 2 frei im Lager. Auf BS Süd sind 8 Stück mehr, als der Wochenplan dort braucht.");
  });
  it("Mindestbestand : c'est le disponible qui compte, comme dans le module Material, pas tout ce que la maison possède", () => {
    expect(finde(m({ bewegungen: [bw("b", "a1", "ausgabe", 8)] }), "artikel:a1")).toMatchObject({ stufe: "beschaffen", zustand: "offen", grund: "Nur 2 Stück frei im Lager, mindestens 3 sollen es sein." });
    expect(m({ bewegungen: [bw("b", "a1", "ausgabe", 7)] }).objekte.some((o) => o.id === "artikel:a1" && (o.stufe === "beschaffen" || o.zustand === "offen"))).toBe(false);
  });
  it("deux Baustellen ne se partagent pas deux fois le même Lager : la première date est servie", () => {
    const r = m({}, { bedarf: [b("a1", 7, { baustelle: "bs2", datum: "2026-12-24" }), b("a1", 6)] });
    expect(finde(r, "bedarf:bs1|a1").stufe).toBe("lager"); expect(finde(r, "bedarf:bs2|a1").grund).toMatch(/^Es fehlen 3 Stück/);
  });
  it("sans quantité, sans article : dit, rien deviné ; un jour passé ne demande plus rien", () => {
    const r = m({}, { bedarf: [b("a1", ""), b(null, 2, { text: "Zaun" }), b("a3", 1, { datum: "2026-12-21" })] });
    expect(finde(r, "bedarf:bs1|a1")).toMatchObject({ zustand: "offen", verantwortlich: "Einsatzleitung", gesten: [] });
    expect(finde(r, "bedarf:bs1|zaun").grund).toMatch(/mit keinem Artikel/); expect(finde(r, "bedarf:bs1|a3")).toBeUndefined();
  });
  it("le compte est celui de l'app (dehors, Lager, defekt, Verbrauch)", () => {
    const bews = [bw("1", "a1", "ausgabe", "6"), bw("2", "a1", "rueckgabe", 1, { zustand: "defekt" }), bw("3", "a1", "ausgabe", 2, { baustelle: "bs  nord" }), bw("4", "a1", "schaden", 1, { zustand: "defekt" }), bw("5", "a1", "defekt_erledigt", 1, { art: "repariert" }), bw("6", "a1", "rueckgabe", 1, { zustand: "defekt", quelle: "transfer" }), bw("7", "a1", "verlust", 1), bw("8", "a1", "rueckgabe", 3, { baustelle: "BS West" })];
    for (const a of [inv[0], { ...inv[0], verbrauchsart: "verbrauchbar", verbrauchSaldo: { jeBaustelle: { "BS Nord": 2 } } }]) {
      const app = artikelStand(a, bews), hier = standVon(a, bews);
      expect({ bestand: hier.bestand, draussen: hier.draussen, defekt: hier.defekt, imLager: hier.imLager }).toEqual({ bestand: app.bestand, draussen: app.draussen, defekt: app.defekt, imLager: app.imLager });
    }
    for (const v of ["2 Rollen", "1.250,5", "2.5", "", null, 7]) expect(menge(v)).toBe(mengeZahl(v));
  });
  it("trop longtemps dehors : la même frontière que le radar de l'app", () => {
    expect([RADAR_TAGE, MIETE_TAGE]).toEqual([APP_RADAR, MIETE_WARN_TAGE]);
    // L'hôte ne donne que le JOUR : le septième jour même, l'app bascule à l'heure de la sortie, le modèle le lendemain (jamais trop tôt).
    for (const ts of ["2026-12-01T08:00:00Z", "2026-12-14T08:00:00Z", "2026-12-15T13:00:00Z", "2026-12-16T08:00:00Z"]) {
      const bews = [bw("b", "a1", "ausgabe", 2, { ts, empfangBestaetigt: true })], o = finde(m({ bewegungen: bews }), "draussen:a1:bs nord");
      // 23.12 (D16) : tout ce qui est dehors se voit ; seul ce qui dépasse la frontière du radar attend un geste
      expect(o, ts).toBeTruthy(); expect(o.zustand === "offen", ts).toBe(offeneRueckgaben(inv, bews, [], JETZT)[0].zuLangeDraussen);
    }
    expect(finde(m({ bewegungen: [bw("b", "a1", "ausgabe", 2, { ts: "2026-12-01T08:00:00Z" })] }), "draussen:a1:bs nord").gesten.map((g) => g.name)).toEqual(["Rückgabe buchen", "Auf andere Baustelle umbuchen", "Verlust oder Schaden buchen"]);
  });
  it("chaque article a sa carte : combien au Lager, combien sur quelle Baustelle", () => {
    const r = m({ bewegungen: [bw("x", "a1", "ausgabe", 4, { baustelle: "BS Süd" })] });
    for (const a of inv) expect(finde(r, `artikel:${a.id}`), a.id).toBeDefined();
    const o = finde(r, "artikel:a1"), s = standVon(inv[0], [bw("x", "a1", "ausgabe", 4, { baustelle: "BS Süd" })]);
    expect(o.bedingungen.map((x) => x.name)).toEqual(expect.arrayContaining([`${s.imLager} Stück im Lager, 4 auf Baustellen`, "4 Stück auf BS Süd"]));
    expect(finde(m(), "artikel:a2")).toMatchObject({ zustand: "offen", stufe: "beschaffen" });
  });
  it("le seuil se compare à ce qui est libre au Lager, comme dans l'app ; un seuil absent se dit", () => {
    const a = { id: "s", name: "Leuchte", bestand: 10, einheit: "Stück" }, raus = [bw("x", "s", "ausgabe", 6)];
    for (const [mindest, bews] of [[5, raus], [4, raus], [10, []], [5, []]]) {
      const app = lagerInventar([{ ...a, mindest }], null, { bewegungen: bews })[0], o = finde(m({ inventar: [{ ...a, mindest }], bewegungen: bews }), "artikel:s");
      expect(o.stufe === "beschaffen", `${mindest}/${bews.length}`).toBe(app.unterMindest);
    }
    expect(finde(m({ inventar: [{ ...a, mindest: 5 }], bewegungen: raus }), "artikel:s").grund).toBe("Nur 4 Stück frei im Lager, mindestens 5 sollen es sein.");
    const ohne = m({ inventar: [a] }), o = finde(ohne, "artikel:s");
    expect(o).toMatchObject({ zustand: "ok", stufe: "lager" }); expect(o.bedingungen[0].name).toBe("Mindestbestand nicht eingetragen"); expect(gesten(o)).toContain("material.inventarFeld");
    expect(ohne.achse.stufen.find((x) => x.id === "beschaffen").leer).toBe("Für keinen Artikel ist ein Mindestbestand eingetragen.");
  });
  it("remise : attend une réponse seulement pour un dépôt sans réponse ; gestes selon la réponse", () => {
    const u = (x) => finde(m({ bewegungen: [bw("u", "a1", "ausgabe", 2, { ts: "2026-12-21T08:00:00Z", ...x })] }), "uebergabe:u");
    expect(u({ uebergabeArt: "depot" })).toMatchObject({ stufe: "unterwegs", verantwortlich: "Anna Muster" }); expect(gesten(u({ uebergabeArt: "depot" }))).toEqual(["material.fehlschlagVerbuchen", "material.ausgabeStornieren"]);
    expect(u({})).toBeUndefined(); expect(u({ uebergabeArt: "depot", annahme: "voll" })).toBeUndefined(); expect(u({ uebergabeArt: "depot", storniert: true })).toBeUndefined();
    expect(gesten(u({ uebergabeArt: "depot", annahme: "teilweise" }))).toEqual(["material.annahmeKorrigieren", "material.ausgabeStornieren"]);
    expect(gesten(u({ uebergabeArt: "depot", fehlgeschlagen: true }))).toEqual(["material.fehlschlagAufheben"]);
  });
  it("retours, signalements, pertes, location", () => {
    const r = m({ rueckgaben: [{ id: "r1", artikelId: "a1", baustelle: "BS Nord", menge: 1, maId: "m1", status: "pruefung", fotoId: "f", createdAt: "2026-12-21T08:00:00Z" }, { id: "r2", artikelId: "a1", menge: 1, maId: "m1", status: "akzeptiert", createdAt: "2026-12-21T08:00:00Z" }, { id: "r3", artikelId: "a1", status: "akzeptiert", createdAt: "2026-11-01T08:00:00Z" }],
      nichtErhalten: [{ id: "n1", artikelId: "a3", artikel: "Lampe", menge: 2, baustelle: "BS Nord", datum: "2026-12-22", gemeldetAm: "2026-12-22T05:00:00Z", gemeldetVon: "geheim" }, { id: "n2", zurueckgezogen: true }, { id: "n3", artikelId: "a1", baustelle: "BS Nord", gemeldetAm: "2026-12-19T05:00:00Z" }], bewegungen: [bw("b", "a1", "ausgabe", 1), bw("d", "a3", "schaden", 1, { zustand: "defekt" })],
      verlustMeldungenMa: [{ id: "v1", artikelId: "a1", menge: 1, grund: "geheim", gemeldetAm: "2026-12-21T08:00:00Z" }, { id: "v2", artikelId: "a1" }], verlustMeldungenMaEntscheid: [{ meldungId: "v2" }],
      miete: [{ id: "g1", bezeichnung: "Aggregat", baustelle: "BS Nord", beginn: "2026-12-01", rueckgabeGeplant: "2026-12-20", preis: 987, vermieter: { name: "geheim" } }, { id: "g2", bezeichnung: "Mast", beginn: "2026-12-01", rueckgabeGeplant: "2027-02-01", anhangId: "x" }, { id: "g3", bezeichnung: "Alt", rueckgabeIst: "2026-12-10" }] });
    expect(gesten(finde(r, "rueckgabe:r1"))).toEqual(["material.rueckgabeEntscheiden"]); expect(gesten(finde(r, "rueckgabe:r2"))).toEqual(["material.rueckgabeNeuEntscheiden"]); expect(finde(r, "rueckgabe:r3")).toBeUndefined();
    expect(finde(r, "nichterhalten:n1")).toMatchObject({ stufe: "bedarf", zustand: "blockiert" }); expect(finde(r, "nichterhalten:n3"), "remise venue après").toBeUndefined();
    expect(gesten(finde(r, "defekt:a3"))).toEqual(["material.defektErledigen"]); expect(gesten(finde(r, "verlust:v1"))).toEqual(["material.verlustMaEntscheiden"]); expect(finde(r, "verlust:v2")).toBeUndefined();
    expect(mieteHinweise({ rueckgabeGeplant: "2026-12-20" }, HEUTE)[0].text).toBe("Rückgabe seit 2 Tagen überfällig");
    expect(finde(r, "miete:g1").grund).toContain("seit 2 Tagen überfällig"); expect(finde(r, "miete:g2").zustand).toBe("ok"); expect(finde(r, "miete:g3")).toBeUndefined();
    expect(JSON.stringify(r)).not.toMatch(/geheim|987/);
  });
  it("PSA : seulement avec son droit ; commandé se livre, pas commandé se commande", () => {
    const v = { verwaltung: { psaArtikel: [{ id: "p1", name: "Helm", bestand: 2, mindest: 5 }, { id: "p2", name: "Weste", groesse: "L", bestand: 1, mindest: 5 }, { id: "p3", name: "Ok", bestand: 9, mindest: 5 }], psaBestellungen: [{ id: "x", artikelId: "p1", status: "bestellt" }, { id: "y", artikelId: "p2", status: "geliefert" }] } };
    const r = m({}, v); expect(gesten(finde(r, "psa:p1"))).toEqual(["verwaltung.psaBestellungLiefern"]); expect(gesten(finde(r, "psa:p2"))).toEqual(["verwaltung.psaBestellungSpeichern"]); expect(finde(r, "psa:p3")).toBeUndefined();
    const ohne = m({}, v, { rechte: ["material"] }); expect(ohne.objekte.some((o) => o.id.startsWith("psa:"))).toBe(false); expect(ohne.nichtGelesen).toEqual([]);
  });
  it("rien lu, sans droit, sans profil, un Mitarbeiter", () => {
    const leer = modell({ ...O }); haeltVertrag(leer); expect(leer.objekte).toEqual([]);
    expect(leer.nichtGelesen).toEqual(["Lager, Ausgaben und Rückgaben", "Material im Wochenplan", "Schichten im Wochenplan", "PSA und Kleidung", "Mitarbeiter", "Baustellen"]);
    expect(modell({ gelesen: Q(), ...O, rechte: ["fuel"] }).verweigert).toBe(true);
    const x = { bewegungen: [bw("u", "a1", "ausgabe", 2, { uebergabeArt: "depot" }), bw("w", "a1", "ausgabe", 2, { uebergabeArt: "depot", empfaenger: "Bert Beispiel", empfaengerId: "m2" })] };
    expect(JSON.stringify(m(x, {}, { profil: null }))).not.toMatch(/Anna M|Bert B/);
    const ich = m(x, {}, { profil: "mitarbeiter", selbst: "m1" }); expect(ich.objekte.map((o) => o.id)).toEqual(["uebergabe:u", "bestand:artikel"]);
  });
});

describe("Material — une pièce à numéro jamais retirée deux fois (concept 7.8, C2-LUECKEN-A)", () => {
  const nr = (id, typ, bs, ts, x = {}) => bw(id, "a1", typ, 1, { einheitNr: 7, baustelle: bs, ts: `${ts}T08:00:00Z`, empfangBestaetigt: true, ...x });
  it("sortie sur deux Baustellen : une seule pièce bloquée, les deux lieux et leurs dates", () => {
    const o = finde(m({ bewegungen: [nr("1", "ausgabe", "BS Nord", "2026-12-20"), nr("2", "ausgabe", "BS Süd", "2026-12-21")] }), "stueckdoppelt:a1#7");
    expect(o).toMatchObject({ zustand: "blockiert", stufe: "unterwegs", links: ["artikel:a1", "baustelle:bs2", "baustelle:bs1"] });
    expect(o.grund).toBe("Das Stück gibt es einmal, gebucht ist es 2-mal: BS Süd (21.12.2026) und BS Nord (20.12.2026). Im Lager fehlt es dadurch 2-mal.");
    expect(gesten(o)[0]).toBe("material.ausgabeStornieren");
  });
  it("rendue puis ressortie, annulée, non arrivée, ou deux numéros : rien", () => {
    for (const bews of [[nr("1", "ausgabe", "BS Nord", "2026-12-18"), nr("2", "rueckgabe", "BS Nord", "2026-12-19"), nr("3", "ausgabe", "BS Süd", "2026-12-20")],
      [nr("1", "ausgabe", "BS Nord", "2026-12-18", { storniert: true }), nr("2", "ausgabe", "BS Süd", "2026-12-20")], [nr("1", "ausgabe", "BS Nord", "2026-12-18", { fehlgeschlagen: true }), nr("2", "ausgabe", "BS Süd", "2026-12-20")],
      [nr("1", "ausgabe", "BS Nord", "2026-12-18"), nr("2", "ausgabe", "BS Süd", "2026-12-20", { einheitNr: 8 })], [bw("1", "a1", "ausgabe", 1), bw("2", "a1", "ausgabe", 1)]])
      expect(m({ bewegungen: bews }).objekte.filter((o) => o.id.startsWith("stueckdoppelt:"))).toEqual([]);
  });
  describe("ce que l'écran Material sait de plus (C2-ANSCHLUSS-MITTEL)", () => {
    const text = (r, id) => finde(r, id).bedingungen.map((x) => x.name);
    const bews = [bw("b1", "a1", "ausgabe", 4, { ts: "2026-12-10T08:00:00Z" }), bw("b2", "a1", "rueckgabe", 1, { ts: "2026-12-19T08:00:00Z" }), bw("b3", "a1", "ausgabe", 9, { ts: "2026-12-21T08:00:00Z", storniert: true })];
    it("dernier mouvement, prix, semaines suivantes ; ce qui manque se dit", () => {
      const r = m({ bewegungen: bews }, { bedarf: [b("a1", 2), b("a1", 3, { datum: "2026-12-30" }), b("a1", 4, { datum: "2026-12-30", kasten: 1 }), b("a1", 1, { datum: "2027-01-04", baustelle: "bs2" })] });
      const t = text(r, "artikel:a1"); expect(t).toEqual(expect.arrayContaining(["Zuletzt am 19.12.2026: 1 Stück zurückgegeben von Anna Muster, von BS Nord", "Nach dieser Woche eingeplant: bis zu 7 Stück an einem Tag, zuerst am 30.12.2026 für BS Nord"])); expect(t.find((x) => /^Preis/.test(x))).toMatch(/^Preis: 45,50\s€ je Stück$/);
      expect(text(r, "artikel:a2")).toEqual(expect.arrayContaining(["Noch keine Bewegung gebucht", "Nach dieser Woche nichts eingeplant", "Preis nicht eingetragen"]));
      const zu = m({ bewegungen: bews }, {}, { rechte: ["matverfolgung"] }); expect(text(zu, "artikel:a1")).toContain("Preis: für dein Profil nicht freigegeben"); expect(JSON.stringify(zu)).not.toContain("45,50");
    });
    it("le QR-Code des Baustellen : qui l'a, qui ne l'a pas ; jamais le jeton", () => {
      const qr = { "bs nord": { baustelle: "BS Nord", token: "GEHEIM1234", erzeugtAm: "2026-12-01T08:00:00Z", alt: ["GEHEIMALT"] } };
      const r = m({ baustellenQr: qr }, { bedarf: [b("a1", 1), b("a1", 1, { baustelle: "bs2" })] }), o = finde(r, "bestand:baustellenqr");
      expect(o.bedingungen.map((x) => x.name)).toEqual(["BS Nord: QR-Code erstellt am 01.12.2026", "BS Süd: noch kein QR-Code"]); expect(o.fuenf.fehlt).toBe("Der QR-Code für BS Süd."); expect(JSON.stringify(r)).not.toContain("GEHEIM");
      expect(finde(m({ baustellenQr: {} }), "bestand:baustellenqr")).toBeUndefined();
    });
  });
});
