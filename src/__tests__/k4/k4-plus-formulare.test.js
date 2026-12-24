// ============================================================
//  29.10.2026 · K4-PLUS (Leitstand K4 ; Koordinator #43 6493588420) —
//  DIE « ＋ … »-FORMULARE : DOPPELT ABSENDEN.
//
//  Die « ＋ »-Knöpfe dieser Schirme öffnen ein Formular ; angelegt wird beim
//  Absenden. Der Schutz gegen das doppelte Absenden ist einer von zweien
//  (Inventar im RENDU K4-PLUS, mit Datei:Zeile) :
//   · `disabled={busy}` am Knopf (React gibt einem gesperrten Knopf keinen
//     Klick) — Musterfall : « Fahrzeug speichern » (FuhrparkBereich.jsx:427) ;
//   · `clientRequestId` (D-IDEM, LAUF 4) : der Schlüssel eines Absendens,
//     am ersten Klick geprägt, bis zum Erfolg gehalten ; die Porte gibt bei
//     gleichem Schlüssel die schon geschriebene Zeile zurück — Musterfall :
//     « Kfz-Kosten » (FuhrparkBereich.jsx:2090, repository.js:735).
//  Formulare OHNE beides sind Kandidaten wie die direkten « + »-Knöpfe ; die
//  Bank sendet sie doppelt ab, so wie ein Doppelklick auf einen Knopf ohne
//  Sperre es tut : zweimal dieselbe Eingabe, das zweite Mal, während das
//  erste noch läuft.
//
//  Gemessen (vor dem Fix) : ③ « ＋ Bestellung » (PSA) legte ZWEI Bestellungen
//  mit Betrag an — die Kosten zählen nach « geliefert » doppelt. D-IDEM hatte
//  den PSA-Artikel geschützt (psaRuf), die Bestellung daneben nicht.
//
//  Fälle :
//   ① Muster busy : Fahrzeug — der Klick setzt `busy` VOR dem ersten await,
//     und es bleibt gesetzt, bis die Porte antwortet → ein zweiter Klick
//     trifft einen gesperrten Knopf → EIN Aufruf ;
//   ② Muster clientRequestId : Kfz-Kosten — zweimal abgesendet, derselbe
//     Schlüssel, die Porte schreibt EINE Zeile ;
//   ③ PSA-Bestellung — zweimal abgesendet → EINE Bestellung ; nach dem
//     Erfolg ist die nächste Bestellung ein neues Absenden ;
//   ④ ohne beides, gemessen : Unterkunft (Haus), Projekt, Klärungsfall,
//     Befund (Wirtschaft), Fahrt — die Porte legt bei gleicher Eingabe nur
//     EINEN Eintrag an (grün schon in 3.5.5 : Dauer-Sicherung).
//
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sGet } from "../../lib/storage.js";

const quelle = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const FP = quelle("../../modules/fuhrpark/components/FuhrparkBereich.jsx");
const VW = quelle("../../modules/verwaltung/components/VerwaltungBereich.jsx");
const schnitt = (src, von, bis, ab = 0) => {
  const i = src.indexOf(von, ab); const j = src.indexOf(bis, i + von.length);
  if (i < 0 || j < 0) throw new Error(`Schnitt nicht gefunden: ${von}`);
  return src.slice(i, j);
};

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

describe("K4-PLUS ① Muster busy : « Fahrzeug speichern » (FuhrparkBereich.jsx:310/427)", () => {
  it("busy steht VOR dem ersten await und bleibt bis zur Antwort — der zweite Klick trifft einen gesperrten Knopf", async () => {
    const koerper = schnitt(FP, "const tuSpeichern = async () => {\n    setBusy(true);", "\n  };", FP.indexOf("const [wartet, setWartet] = useState(false);")) + "\n  };";
    const knopf = FP.split("\n")[426];
    expect(knopf, "der Knopf ist an busy gebunden").toMatch(/disabled=\{busy\}[^>]*onClick=\{tuSpeichern\}/);
    let busy = false; let aufrufe = 0; let antworte;
    const tuSpeichern = new Function("setBusy", "setFehler", "setWartet", "wartUhr", "ANTWORT_FRIST_MS", "speichern", "f", "clean", "zahl", "verlassen", "toast", "tt", "schliessen",
      // AUD-D10-302 : la Rückfrage (Modul-Helfer `plausibelBestaetigt`, FuhrparkBereich.jsx:107) ist ein await mehr —
      // busy muss trotzdem VOR ihr stehen ; ein plausibler Wert (keine Frage) antwortet sofort « ja ».
      "plausibelBestaetigt", "verbrauchPlausibelFrage", "fz4Toast", "fzStand",
      `${koerper};\nreturn tuSpeichern;`)(
      (b) => { busy = b; }, () => {}, () => {}, { current: null }, 60000,
      () => { aufrufe++; return new Promise((r) => { antworte = r; }); }, { kennzeichen: "K4-P 1", name: "Probe" },
      (x) => String(x || "").trim(), (v) => Number(v) || null, { current: false }, () => {}, (x) => x, () => {},
      async (frageText) => !frageText, () => null, (e, t) => e + " " + t, (t) => [t]);   // A4 24.12 : fzStand injecté, le serveur a répondu — M12 lot 4 (05.12, GO M3) : fz4Toast injecté, sa forme AUS (la chaîne d'hier)
    // Ein Klick auf einen gesperrten Knopf erreicht den Handler nicht (React).
    const klick = () => { if (!busy) tuSpeichern(); };
    klick(); klick();
    expect(busy, "gesperrt schon während der Rückfrage").toBe(true);
    await new Promise((r) => setTimeout(r, 0)); // die Rückfrage (AUD-D10-302) antwortet, erst dann geht der Ruf ab
    klick();
    expect(aufrufe).toBe(1);
    antworte({ ok: true }); await new Promise((r) => setTimeout(r, 0));
    expect(busy, "nach der Antwort ist der Knopf wieder frei").toBe(false);
  });
});

describe("K4-PLUS ② Muster clientRequestId : « Kfz-Kosten » (FuhrparkBereich.jsx:2090, repository.js:735)", () => {
  it("zweimal abgesendet, während das erste läuft → derselbe Schlüssel, EINE Zeile", async () => {
    const { fuhrparkRepository } = await import("../../modules/fuhrpark/repository.js");
    const koerper = schnitt(FP, "  const rufRef = useRef(null);\n  const ruf = () => (rufRef.current = rufRef.current", "\n  // 04.09.2026 (règle 1) — audit A2-16", FP.indexOf("function KfzKostenTab("));
    const schluessel = [];
    const fp = { kfzKostenSpeichern: (k) => { schluessel.push(k.clientRequestId); return fuhrparkRepository.kfzKostenSpeichern(k); } };
    // AUD-D10-302 : `speichern` fragt vorher `plausibelBestaetigt(kostenPlausibelFrage(betrag))` (120 € : keine Frage → « ja »).
    const speichern = new Function("useRef", "fp", "form", "zahl", "toast", "tt", "setForm", "plausibelBestaetigt", "kostenPlausibelFrage", "fz4Toast", "fzStand",
      `${koerper};\nreturn speichern;`)((v) => ({ current: v }), fp,
      { art: "kfz_steuer", fahrzeugId: "", bezeichnung: "Kfz-Steuer Probe", betrag: "120", datum: "2026-10-20" },
      (v) => Number(String(v).replace(",", ".")) || null, () => {}, (s) => s, () => {}, async (frageText) => !frageText, () => null, (e, t) => e + " " + t, (t) => [t]);   // A4 24.12 : fzStand injecté — M12 lot 4 (05.12, GO M3) : fz4Toast injecté, sa forme AUS (la chaîne d'hier)
    await Promise.all([speichern(), speichern()]);
    expect(new Set(schluessel).size).toBe(1);
    const fp2 = await sGet("state:fuhrpark", null) || {};
    expect((fp2.kfzKosten || []).filter((k) => k.bezeichnung === "Kfz-Steuer Probe")).toHaveLength(1);
  });
});

describe("K4-PLUS ③ « ＋ Bestellung » (PSA, VerwaltungBereich.jsx bestSpeichern)", () => {
  async function gesten() {
    const { verwaltungRepository } = await import("../../modules/verwaltung/repository.js");
    // Der Schlüssel (`bestRufRef`) lebt im Schirm neben `bestSpeichern` : nach dem Fix wird er hier mit geschnitten.
    const koerper = schnitt(VW, "const bestSpeichern = async () => {", "\n  const bestLiefern = async (b) => {");
    const st = { form: { artikelId: "", artikelName: "Helm Probe", menge: "2", lieferant: "Lieferant Probe", betrag: "40", datum: "2026-10-20", status: "offen", notiz: "" } };
    const ruf = { current: null };
    let n = 0;
    const bauen = () => new Function("vw", "bestForm", "zahl", "toast", "tt", "setBestForm", "bestRufRef", "neuerRuf", "useRef", "stempelNehmen", "ehrlichMelden",   // r29a 11.11 (R29A-12) : la garde ⛔/⚠ du succès
      `${koerper};\nreturn bestSpeichern;`)(verwaltungRepository, st.form, (v) => Number(String(v).replace(",", ".")) || null,
      () => {}, (s) => s, (f) => { if (f === null) st.form = { ...st.form, artikelName: "Handschuh Probe" }; }, ruf, () => "r-k4p-" + (++n), (v) => ({ current: v }), () => null, (v, t, e) => { if (t) t(e); return true; });
    const bestellungen = async () => ((await sGet("state:verwaltung", null)) || {}).psaBestellungen || [];
    return { bauen, bestellungen, st };
  }
  it("zweimal abgesendet, während das erste läuft → EINE Bestellung (ein Betrag)", async () => {
    const g = await gesten();
    const speichern = g.bauen();
    await Promise.all([speichern(), speichern()]);
    expect((await g.bestellungen()).filter((b) => b.artikelName === "Helm Probe")).toHaveLength(1);
  });
  it("nach dem Erfolg ist die nächste Bestellung ein neues Absenden → zwei verschiedene Bestellungen", async () => {
    const g = await gesten();
    await g.bauen()();
    await g.bauen()();
    const b = await g.bestellungen();
    expect(b.map((x) => x.artikelName).sort()).toEqual(["Handschuh Probe", "Helm Probe"]);
  });
});

describe("K4-PLUS ④ Formulare ohne busy und ohne clientRequestId — gemessen", () => {
  it("Unterkunft (« Neue Unterkunft », UnterkunftHaeuser.jsx:255) : zweimal abgesendet", async () => {
    const { unterkunftRepository } = await import("../../modules/unterkunft/repository.js");
    const form = { name: "Haus Probe", typ: "wohnung", adresse: "Probeweg 1, 12345 Probestadt", baustelle: "", entfernungKm: "", plaetze: "4",
      kostenMonat: "", vertragsBeginn: "", vertragsEnde: "", kontakt: "", eigentuemer: "", notiz: "" };
    const r = await Promise.allSettled([unterkunftRepository.anlegen(form, "Probe"), unterkunftRepository.anlegen(form, "Probe")]);
    const n = (await unterkunftRepository.liste()).filter((u) => u && u.name === "Haus Probe").length;
    globalThis.process.stdout.write(`[K4-PLUS Unterkunft] ${r.map((x) => x.status).join(",")} · Häuser ${n}\n`);
    expect(n).toBe(1);
  });
  it("Projekt (« Neues Projekt », ProjekteBereich.jsx:265) : zweimal abgesendet", async () => {
    const { projekteRepository } = await import("../../modules/projekte/repository.js");
    const f = { titel: "Projekt Probe", kunde: "Kunde Probe", pnr: "P-K4P-1", anrs: [] };
    const r = await Promise.allSettled([projekteRepository.anlegen(f, "Probe"), projekteRepository.anlegen(f, "Probe")]);
    const n = (await projekteRepository.liste()).filter((p) => p && p.titel === "Projekt Probe").length;
    globalThis.process.stdout.write(`[K4-PLUS Projekt] ${r.map((x) => x.status + (x.reason ? ":" + x.reason.message : "")).join(",")} · Projekte ${n}\n`);
    expect(n).toBe(1);
  });
  it("Klärungsfall (« Fall anlegen », KlaerungTab.jsx:158) : zweimal abgesendet", async () => {
    const { lohnKlaerungRepository } = await import("../../modules/lohn/klaerung.js");
    const f = { name: "Max Probe", monat: "2026-10", schicht: "", grund: "Probe-Grund", frist: "" };
    const r = await Promise.allSettled([lohnKlaerungRepository.anlegen(f, "Lohn"), lohnKlaerungRepository.anlegen(f, "Lohn")]);
    const n = (await lohnKlaerungRepository.liste()).filter((x) => x && x.grund === "Probe-Grund").length;
    globalThis.process.stdout.write(`[K4-PLUS Klärung] ${r.map((x) => x.status + (x.reason ? ":" + x.reason.message : "")).join(",")} · Fälle ${n}\n`);
    expect(n).toBe(1);
  });
  it("Befund (Wirtschaft, « Befund anlegen », Wirtschaft.jsx:322) : zweimal abgesendet", async () => {
    const { befundRepository } = await import("../../modules/statistik/befunde.js");
    const f = { titel: "Befund Probe", besitzerRolle: "verwaltung", frist: "2026-11-30", nachweis: "Probe-Nachweis", ausVergleich: true, belege: [], betrag: null,
      baustelle: "Baustelle Probe", vorherWert: 100, monat: "2026-10" };
    const r = await Promise.allSettled([befundRepository.befundAnlegen(f, "Probe"), befundRepository.befundAnlegen(f, "Probe")]);
    const n = (await befundRepository.liste()).filter((x) => x && x.titel === "Befund Probe").length;
    globalThis.process.stdout.write(`[K4-PLUS Befund] ${r.map((x) => x.status + (x.reason ? ":" + x.reason.message : "")).join(",")} · Befunde ${n}\n`);
    expect(n).toBe(1);
  });
  it("Fahrt (Fahrgemeinschaft, « Neue Fahrt », FahrgemeinschaftBereich.jsx:237) : zweimal abgesendet", async () => {
    const { fahrgemeinschaftRepository } = await import("../../modules/fahrgemeinschaft/repository.js");
    const f = { baustelle: "Baustelle Probe", abfahrtOrt: "Depot Probe", abfahrtZeit: "06:00", zielOrt: "Ziel Probe", fahrerId: "m1", fahrerName: "Fahrer Probe",
      fahrzeugId: "", plaetze: "4", mehrfahrzeugGrund: "", datum: "2026-10-30", fahrzeuge: [], fuehrerscheine: { m1: { nummer: "F-1", gueltigBis: "2030-01-01" } } };
    const r = await Promise.allSettled([fahrgemeinschaftRepository.anlegen(f, "Probe"), fahrgemeinschaftRepository.anlegen(f, "Probe")]);
    const alle = (await fahrgemeinschaftRepository.liste?.()) || ((await sGet("state:fahrgemeinschaft", null)) || {}).fahrten || [];
    const n = (Array.isArray(alle) ? alle : alle.fahrten || []).filter((x) => x && x.zielOrt === "Ziel Probe").length;
    globalThis.process.stdout.write(`[K4-PLUS Fahrt] ${r.map((x) => x.status + (x.reason ? ":" + x.reason.message : "")).join(",")} · Fahrten ${n}\n`);
    expect(n).toBe(1);
  });
});
