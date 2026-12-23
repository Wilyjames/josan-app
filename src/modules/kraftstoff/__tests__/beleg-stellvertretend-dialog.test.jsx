// ============================================================
//  M3 · 27.11.2026 — Banc UI du Tankbeleg « stellvertretend » : les champs obligatoires du dialogue,
//  la plausibilité, la marque, et la clé AUS = l'écran d'aujourd'hui. Données fictives.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const karte = {};
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => karte[d] === "an" }));
// Wortlaut 459 (M13, 03.12) : les listes du dialogue passent par JosanWahl, qui ne rend ses lignes qu'à l'ouverture. Le
// VRAI composant est rendu ; ses props sont gardées pour relire ses <option> exactement comme le natif les rendait.
const W = vi.hoisted(() => ({ wahlen: [] }));
vi.mock("../../gemeinsam/JosanWahl.jsx", async (orig) => {
  const Echt = (await orig()).default;
  const { createElement: ce } = await import("react");
  return { default: (p) => { W.wahlen.push(p); return ce(Echt, p); } };
});

const { formularFehler, plausibilitaet, markeText, kontrolleFiltern, BELEG_STELLVERTRETEND_SCHALTER, betragZahl, belegStellvertretend } = await import("../belegStellvertretend.js");
const { BelegStellvertretendDialog, StellvertretendZeile, StellvertretendMarke, StellvertretendKontrolle } = await import("../components/BelegStellvertretend.jsx");
const { default: LeitstandBelege } = await import("../components/LeitstandBelege.jsx");

const tx = { id: "tx-a", anfrageId: "an-a", maId: "ma-a", betrag: 40, createdAt: "2026-11-20T08:00:00.000Z", gesendetAm: "2026-11-20T08:00:00.000Z" };
const a = { id: "an-a", maId: "ma-a", name: "Probe Fahrer", status: "ausgezahlt", betragFreigegeben: 40, createdAt: "2026-11-20T07:00:00.000Z", transaktion: tx, beleg: { id: "b-a", transaktionId: "tx-a", status: "fehlt" } };
const voll = { datei: { name: "x.pdf" }, maId: "ma-a", transaktionId: "tx-a", eingang: "whatsapp", begruendung: "Foto per WhatsApp erhalten", belegBetrag: "40,00" };

beforeEach(() => { for (const k of Object.keys(karte)) delete karte[k]; });

describe("Dialog — champs obligatoires", () => {
  it("vide : datei, Transaktion, Betrag, Eingang über, Begründung sont exigés", () => {
    const f = formularFehler({});
    expect(f.map((x) => x.feld)).toEqual(["datei", "maId", "transaktionId", "belegBetrag", "eingang", "begruendung"]);
  });
  it("Begründung < 10 caractères refusée ; Eingang hors liste refusé", () => {
    expect(formularFehler({ ...voll, begruendung: "kurz" }).map((x) => x.feld)).toEqual(["begruendung"]);
    expect(formularFehler({ ...voll, eingang: "telefon" }).map((x) => x.feld)).toEqual(["eingang"]);
    expect(formularFehler(voll)).toEqual([]);
  });
  it("Eingangsdatum dans le futur refusé (optionnel sinon)", () => {
    expect(formularFehler({ ...voll, eingangAm: "2999-01-01" }).map((x) => x.feld)).toEqual(["eingangAm"]);
    expect(formularFehler({ ...voll, eingangAm: "" })).toEqual([]);
  });
  it("Abweichung : « Abweichung bestätigt » ET un motif ≥ 10 caractères sont exigés", () => {
    const plausi = plausibilitaet({ anfrage: a, transaktion: tx, maId: "ma-a", belegDatum: "2026-11-10" });
    expect(plausi.abweichung).toBe(true);
    expect(formularFehler(voll, { plausi }).map((x) => x.feld)).toEqual(["abweichungBestaetigt", "abweichungGrund"]);
    expect(formularFehler({ ...voll, abweichungBestaetigt: true, abweichungGrund: "kurz" }, { plausi }).map((x) => x.feld)).toEqual(["abweichungGrund"]);
    expect(formularFehler({ ...voll, abweichungBestaetigt: true, abweichungGrund: "Fahrt um eine Woche verschoben" }, { plausi })).toEqual([]);
  });
  it("ersetzen : la confirmation explicite est exigée", () => {
    expect(formularFehler(voll, { ersetzen: true }).map((x) => x.feld)).toEqual(["ersetzenBestaetigt"]);
    expect(formularFehler({ ...voll, ersetzenBestaetigt: true }, { ersetzen: true })).toEqual([]);
  });
  it("le dialogue montre chaque champ, les quatre canaux, et la plausibilité", () => {
    W.wahlen.length = 0;
    const html = renderToStaticMarkup(<BelegStellvertretendDialog a={a} />);
    for (const feld of ["datei", "maId", "transaktionId", "eingang", "begruendung", "eingangAm", "belegDatum", "belegBetrag", "liter"])
      expect(html).toContain(`data-feld="${feld}"`);
    for (const c of ["WhatsApp", "E-Mail", "Papier", "Sonstiges"]) expect(html).toContain(c);
    expect(html).toContain("Beleg für Mitarbeiter hochladen");
    expect(html).toContain('data-plausi="mitarbeiter"');
    expect(html).toMatch(/accept="image\/\*,application\/pdf"/);
    // la transaction et le Mitarbeiter viennent préremplis de la carte
    expect(html).not.toContain("<select");   // Wortlaut 459
    const optionen = W.wahlen.filter((p) => p["data-feld"] === "maId" || p["data-feld"] === "transaktionId")
      .map((p) => renderToStaticMarkup(<select value={p.value} onChange={() => {}}>{p.children}</select>)).join("");
    expect(optionen).toMatch(/<option value="ma-a" selected="">Probe Fahrer<\/option>/);
    expect(optionen).toMatch(/<option value="tx-a" selected="">/);
  });
});

describe("Betrag laut Beleg — OBLIGATOIRE (sinon toute l'avance devenait une fausse dette)", () => {
  it("absent, vide, 0, négatif, NaN, texte : faute « Betrag laut Beleg ist Pflicht » — hochladen ET ersetzen", () => {
    for (const belegBetrag of [undefined, null, "", "  ", "0", "0,00", 0, -5, "-5", NaN, "abc", "Infinity", Infinity]) {
      for (const ersetzen of [false, true]) {
        const f = formularFehler({ ...voll, belegBetrag, ersetzenBestaetigt: true }, { ersetzen });
        expect(f, String(belegBetrag)).toEqual([{ feld: "belegBetrag", text: "Betrag laut Beleg ist Pflicht" }]);
      }
    }
  });
  it("un montant > 0 passe, virgule ou point décimal ; les litres restent facultatifs", () => {
    expect(formularFehler({ ...voll, belegBetrag: "40,00" })).toEqual([]);
    expect(formularFehler({ ...voll, belegBetrag: "39.5", liter: "" })).toEqual([]);
    expect(betragZahl("40,50")).toBe(40.5);
    expect(betragZahl(12)).toBe(12); expect(betragZahl("1.234,56")).toBe(1234.56); expect(betragZahl("1.250")).toBe(1250);   // P1 23.12 : lu à l'allemande (hier : refusé, et « 1.250 » valait 1,25)
    for (const x of [0, "0", "", null, undefined, -1, NaN, "1,234.56"]) expect(betragZahl(x), String(x)).toBeNull();
  });
  it("dialogue : sans Betrag, le bouton est fermé et la faute est affichée ; le champ porte « * »", () => {
    const html = renderToStaticMarkup(<BelegStellvertretendDialog a={a} />);
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*data-knopf="bestaetigen"/);
    expect(html).toContain('data-fehler="belegBetrag"');
    expect(html).toContain("Betrag laut Beleg ist Pflicht");
    expect(html).toMatch(/Betrag € \*<input[^>]*data-feld="belegBetrag"[^>]*required/);
    const ersetzen = renderToStaticMarkup(<BelegStellvertretendDialog a={{ ...a, beleg: { ...a.beleg, status: "eingereicht" } }} ersetzen />);
    expect(ersetzen).toMatch(/<button[^>]*disabled=""[^>]*data-knopf="bestaetigen"/);
    expect(ersetzen).toContain("Betrag laut Beleg ist Pflicht");
  });
  it("la logique refuse AVANT toute écriture (ni fichier, ni protocole, ni belegEinreichen) — hochladen et ersetzen", async () => {
    karte[BELEG_STELLVERTRETEND_SCHALTER] = "an";
    const repo = { belegEinreichen: vi.fn() };
    for (const aktion of ["hochladen", "ersetzen"]) {
      for (const belegBetrag of [undefined, null, "", 0, "0", -3, NaN, "abc"]) {
        await expect(belegStellvertretend({ repo, aktion, file: null, transaktion: tx, maId: "ma-a", eingang: "whatsapp",
          begruendung: "Foto per WhatsApp erhalten", belegBetrag })).rejects.toThrow("Betrag laut Beleg ist Pflicht");
      }
    }
    expect(repo.belegEinreichen).not.toHaveBeenCalled();
  });
});

describe("Plausibilité (mêmes règles que la porte serveur)", () => {
  it("date ±3 jours, montant ±max(1 €, 10 %), même Mitarbeiter", () => {
    const ok = plausibilitaet({ anfrage: a, transaktion: tx, maId: "ma-a", belegDatum: "2026-11-22", belegBetrag: 41 });
    expect(ok.abweichung).toBe(false);
    expect(plausibilitaet({ anfrage: a, transaktion: tx, maId: "ma-a", belegBetrag: 60 }).abweichung).toBe(true);
    expect(plausibilitaet({ anfrage: a, transaktion: tx, maId: "ma-b" }).abweichung).toBe(true);
    expect(plausibilitaet({ anfrage: a, transaktion: tx, maId: "ma-a" }).abweichung).toBe(false);   // rien de connu : pas d'écart inventé
  });
});

describe("Marque et liste de contrôle", () => {
  it("la marque dit qui (rôle), pour qui (im Auftrag), par quel canal et quand", () => {
    expect(markeText({ rolle: "kraftstoff", eingang: "whatsapp", am: "2026-11-27T09:00:00.000Z" }))
      .toBe("Hochgeladen durch Kraftstoff-Manager im Auftrag, über WhatsApp, am 27.11.2026");
    const html = renderToStaticMarkup(<StellvertretendMarke beleg={{ stellvertretend: { rolle: "kraftstoff", eingang: "email", am: "2026-11-27T09:00:00.000Z" } }} />);
    expect(html).toContain("im Auftrag, über E-Mail");
  });
  it("filtres : manager, période, Mitarbeiter, Abweichung", () => {
    const z = [{ id: 1, akteur: "u1", mitarbeiter_id: "ma-a", am: "2026-11-20T10:00:00Z", abweichung: false },
      { id: 2, akteur: "u2", mitarbeiter_id: "ma-b", am: "2026-11-26T10:00:00Z", abweichung: true }];
    expect(kontrolleFiltern(z, { akteur: "u1" }).map((x) => x.id)).toEqual([1]);
    expect(kontrolleFiltern(z, { von: "2026-11-25" }).map((x) => x.id)).toEqual([2]);
    expect(kontrolleFiltern(z, { mitarbeiter: "ma-a" }).map((x) => x.id)).toEqual([1]);
    expect(kontrolleFiltern(z, { abweichung: "true" }).map((x) => x.id)).toEqual([2]);
    const html = renderToStaticMarkup(<StellvertretendKontrolle zeilen={z} />);
    expect(html).toContain("Stellvertretend hochgeladene Belege (2)");
  });
});

describe("Clé AUS = l'écran d'aujourd'hui", () => {
  const lt = { anfragen: [a], belege: [], salden: [], lohnabzuege: [], belegverluste: [] };
  it("AUS : ni bouton, ni marque, ni liste de contrôle au Leitstand", () => {
    expect(renderToStaticMarkup(<StellvertretendZeile a={a} phase="freigegeben" darf />)).toBe("");
    const html = renderToStaticMarkup(<LeitstandBelege lt={lt} wer="Probe" toast={() => {}} drole="master" />);
    expect(html).not.toContain("stellvertretend");
    expect(html).not.toContain("Beleg für Mitarbeiter hochladen");
  });
  it("AN : le bouton paraît sur une transaction sans Beleg (droit Kraftstoff), la liste chez la direction", () => {
    karte[BELEG_STELLVERTRETEND_SCHALTER] = "an";
    expect(renderToStaticMarkup(<StellvertretendZeile a={a} phase="freigegeben" darf />)).toContain("Beleg für Mitarbeiter hochladen");
    expect(renderToStaticMarkup(<StellvertretendZeile a={a} phase="freigegeben" darf={false} />)).toBe("");
    const html = renderToStaticMarkup(<LeitstandBelege lt={lt} wer="Probe" toast={() => {}} drole="master" />);
    expect(html).toContain("kraftstoff.beleg-stellvertretend-kontrolle");
  });
});
