// ============================================================
//  REPRISE 15.12.2026 — hotfix:chiffres_ressourcen_1215 : les valeurs EN OR, clé AN, sur le monde inventé (welt.js)
//  qui reproduit les cas réels du 15.12.2026. Une section par correction (R1…R9). Lancé en UTC ET en Europe/Berlin.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import * as SK from "../../lib/schalterKarte.js";
import * as H from "../../lib/hotfixChiffresRessourcen1215.js";
import * as W from "./welt.js";

const O2 = await import("../../modules/zwillingRegler/q3/vorausO2.js");
const { default: VorausblickPremium } = await import("../../modules/zwillingRegler/premium/VorausblickPremium.jsx");
const { kraftstoffBefund } = await import("../../modules/zwillingRegler/verhalten/kraftstoffZwilling.js");
const { unterkunftBefund } = await import("../../modules/zwillingRegler/verhalten/unterkunftZwilling.js");
const { materialBefund } = await import("../../modules/zwillingRegler/verhalten/materialZwilling.js");
const { fuhrparkBefund } = await import("../../modules/zwillingRegler/verhalten/fuhrparkZwilling.js");
const { projekteBefund } = await import("../../modules/zwillingRegler/verhalten/projekteZwilling.js");
const { lnBefund } = await import("../../modules/zwillingRegler/verhalten/lnZwilling.js");
const { wirtschaftBefund, defizitBefund } = await import("../../modules/zwillingRegler/verhalten/geldZwilling.js");

const PROD = JSON.parse(readFileSync(new URL("./fixtures/carte-prod-1215.json", import.meta.url), "utf8"));
const karte = (k) => { _readFromFuerBank(k); SK.schalterLeserSetzen(() => k); };
const AN = { ...PROD, [H.RESSOURCEN_SCHALTER]: "an" };
const zahlen = (b) => b.zahlen.map((z) => `${z.n} ${z.text}`);

describe("hotfix:chiffres_ressourcen_1215 — clé AN, valeurs en or", () => {
  beforeEach(() => karte(AN));

  it("la clé se lit sur la carte ; sans carte elle est éteinte", () => {
    expect(H.ressourcenAn()).toBe(true);
    SK.schalterLeserSetzen(() => { throw new Error("illisible"); });
    expect(H.ressourcenAn()).toBe(false);
  });

  it("R1 · Kraftstoff je KW : 7 Fahrten sans montant → « nicht erfasst », sans 0 km ni 0 l", () => {
    expect(O2.kraftstoffKachel(W.KW_OHNE)).toEqual({ wert: "unbekannt", fuss: "nicht erfasst · 0 von 7 Fahrten mit Betrag", ton: "warn" });
    // une semaine en partie chiffrée garde la tuile d'hier
    karte(PROD); const hier = O2.kraftstoffKachel(W.KW_TEIL); karte(AN);
    expect(O2.kraftstoffKachel(W.KW_TEIL)).toEqual(hier);
  });

  it("R2 · Deckung je KW : « Posten noch nicht sicher besetzt », comme la Machbarkeit de la même carte", () => {
    const html = renderToStaticMarkup(createElement(VorausblickPremium, { d: W.VORAUS }));
    expect(html).toContain("Posten noch nicht sicher besetzt · KW 51");
    expect(html).toContain("Posten noch nicht sicher besetzt · Bedarf 156 Posten · SI, SA");
    expect(html).not.toContain("Posten fehlen");
    expect(html).toContain("−56");
  });

  it("R3 · Zwilling Kraftstoff : seuls les Belege ouverts, tuiles avec leur raison, chiffre du Reiter Lexoffice", () => {
    const b = kraftstoffBefund({ anfragen: W.ANFRAGEN, wochen: [], schwelleProzent: 10, zuLexoffice: () => 1, fahrzeugVerbrauch: [], lexofficeZahl: 3 });
    expect(b.titel).toBe("1 offener Tankbeleg über der Auszahlung (noch nicht geprüft)");
    expect(b.zeilen.map((z) => z.key)).toEqual(["a3|b"]);
    expect(zahlen(b)).toEqual([
      "– passen zum Plan — ohne Vergleich: 1 × Schicht ohne geplante Fahrt",
      "– ohne Begründung — erst mit dem geplanten Weg",
      "– Fahrzeug auffällig — braucht zwei Tankbelege mit Kilometerstand",
    ]);
    expect(b.aktion.text).toBe("3 Belege warten im Lexoffice-Reiter");
    expect(kraftstoffBefund({ anfragen: W.ANFRAGEN, zuLexoffice: () => 1, lexofficeZahl: 0 }).aktion).toBe(null);
    expect(kraftstoffBefund({ anfragen: W.ANFRAGEN, zuLexoffice: () => 1 }).aktion.text).toBe("2 geprüfte Belege an Lexoffice");
    // tous les Belege déjà geprüft : plus de titre « Tankbelege »
    const zu = kraftstoffBefund({ anfragen: W.ANFRAGEN.filter((a) => a.id === "a2"), zuLexoffice: () => 1 });
    expect(zu.ruhig).toBe(true);
    expect(zu.titel).toBe("Alle offenen Anfragen passen zum geplanten Weg");
  });

  it("R4 · Unterkunft : sans Buchung, la ligne calme dit sa base", () => {
    expect(unterkunftBefund({ unterkuenfte: W.HAEUSER, schichten: [], heute: W.HEUTE }).ruhigText).toBe("Keine Buchung in den nächsten 14 Tagen — 1 Unterkunft erfasst, nichts zu prüfen");
    expect(unterkunftBefund({ unterkuenfte: [], schichten: [], heute: W.HEUTE }).ruhigText).toBe("Keine Buchung in den nächsten 14 Tagen — 0 Unterkünfte erfasst, nichts zu prüfen");
  });

  it("R5 · Material : 1 von 3 Artikeln geprüft, 2 ohne Mindestbestand nicht gemessen", () => {
    const b = materialBefund({ inventar: W.INVENTAR, bewegungen: [], schichten: [], rueckgaben: [], heute: W.HEUTE });
    expect(b.ruhig).toBe(true);
    expect(b.ruhigText).toBe("Kein Artikel erreicht in den nächsten 3 Wochen den Mindestbestand, keine Rückgabe überfällig — geprüft: 1 von 3 Artikeln; 2 ohne Mindestbestand nicht gemessen");
  });

  it("R6 · Fuhrpark : 1 Fahrer, 4 Fahrtage ; vue TÜV : la flotte hors plan", () => {
    const flotte = H.flotteTuev1215(W.FAHRZEUGE, W.HEUTE);
    expect(flotte).toEqual({ abgelaufen: 1, ohneDatum: 1 });
    expect(fuhrparkBefund({ lage: W.LAGE, view: "fzliste", flotte }).titel).toBe("1 Fahrer braucht eine Entscheidung vor der Schicht (4 Fahrtage)");
    const w = fuhrparkBefund({ lage: W.LAGE, view: "fzwartung", flotte });
    expect(w.ruhig).toBe(true);
    expect(w.ruhigText).toBe("TÜV gegen die künftigen Schichten: keine geplante Fahrt betroffen · 1 Fahrzeug mit abgelaufenem TÜV ohne geplante Fahrt · 1 ohne TÜV-Datum (nicht gemessen)");
    expect(fuhrparkBefund({ lage: W.LAGE, view: "fzwartung", flotte: { abgelaufen: 0, ohneDatum: 0 } }).ruhigText).toBe("TÜV gegen die künftigen Schichten: nichts läuft vor einer geplanten Schicht ab");
  });

  it("R7 · Projekte : la prévision pas encore possible est dite, le projet terminé ne compte pas", () => {
    const b = projekteBefund({ projekte: W.PROJEKTE, nachtraege: [], weeks: [], kataloge: {}, heute: W.HEUTE });
    expect(zahlen(b)[0]).toBe("0 Hülle reicht nicht · Prognose für 1 Projekt noch nicht gemessen");
    expect(b.ruhig).toBe(true);
    expect(b.ruhigText).toBe("Keine geplante Funktion außerhalb des LV — LV-Hülle bis zum Ende: Prognose für 1 Projekt noch nicht gemessen");
  });

  it("R8 · LN : le jour couvert par un LN de Box akzeptiert n'est plus attendu", () => {
    const pf = lnBefund({ liste: W.lnListe(), alle: W.lnListe(), heute: W.HEUTE, postfach: true });
    expect(pf.zeilen.map((z) => z.key)).toEqual(["l1"]);
    expect(H.lnSchonDa1215({ needsLn: true, lnStatus: "unterschrieben" })).toBe(true);
    expect(H.lnSchonDa1215({ needsLn: true, lnStatus: "offen" })).toBe(false);
  });

  it("R10 · LN-Postfach : le titre compte les lignes « ohne Gewohnheit » au lieu de « Kein erwarteter LN offen »", () => {
    const an = lnBefund({ liste: W.lnOhneGewohnheit(), alle: W.lnOhneGewohnheit(), heute: W.HEUTE, postfach: true });
    expect(an.zeilen.map((z) => z.klein)).toEqual(["ohne Gewohnheit", "ohne Gewohnheit"]);
    expect(an.titel).toBe("2 LN noch nicht da — Rücklauf nicht gemessen (weniger als 3 frühere Rückläufe)");
    expect(zahlen(an)).toEqual(["0 jetzt nachfassen", "0 im üblichen Zeitraum"]);
    karte(PROD);
    const aus = lnBefund({ liste: W.lnOhneGewohnheit(), alle: W.lnOhneGewohnheit(), heute: W.HEUTE, postfach: true });
    expect(aus.titel).toBe("Kein erwarteter LN offen");
    expect(J({ ...an, titel: aus.titel })).toBe(J(aus));   // seul le titre change
    karte(AN);
    expect(lnBefund({ liste: [], alle: [], heute: W.HEUTE, postfach: true }).titel).toBe("Kein erwarteter LN offen");   // rien d'attendu : vrai
  });

  it("R9 · Wirtschaft / Defizit : sans aucun Erlös, « nicht gemessen » au lieu de 0 € ; avec Erlös, inchangé", () => {
    const w = wirtschaftBefund({ zeilen: W.OHNE_ERLOES, einsaetze: [], heute: W.HEUTE, von: "2026-12-01", bis: "2026-12-31" });
    expect(w.titel).toBe("Prognose der nächsten 8 Wochen: nicht gemessen — kein Erlös erfasst (2 Baustellen)");
    expect(zahlen(w)).toEqual(["– Gewinn bis heute — nicht gemessen, kein Erlös", "– Prognose 8 Wochen — nicht gemessen", "– Prognose im Minus — nicht gemessen"]);
    const d = defizitBefund({ zeilen: W.OHNE_ERLOES });
    expect(d.titel).toBe("Defizit nicht gemessen — 2 Baustellen ohne Erlös");
    expect(zahlen(d)).toEqual(["– im Minus — nicht gemessen, kein Erlös erfasst", "– Verlust gesamt — nicht gemessen", "2 Erlös fehlt"]);
    const mit = wirtschaftBefund({ zeilen: W.MIT_ERLOES, einsaetze: [], heute: W.HEUTE, von: "2026-12-01", bis: "2026-12-31" });
    karte(PROD);
    expect(J(wirtschaftBefund({ zeilen: W.MIT_ERLOES, einsaetze: [], heute: W.HEUTE, von: "2026-12-01", bis: "2026-12-31" }))).toBe(J(mit));
  });

  it("le module ne lève jamais (entrées absentes ou absurdes)", () => {
    const bad = [undefined, null, 0, "", {}, [], { zahlen: null }, { zeilen: 5 }];
    for (const x of bad) {
      expect(() => [H.kraftstoffKachel1215(x, x), H.deckungWort1215(x, "a"), H.deckungFuss1215(x, "a"), H.kraftstoffBefund1215(x, x),
        H.unterkunftBefund1215(x, x), H.materialBefund1215(x, x), H.fuhrparkBefund1215(x, x, "fzwartung", x), H.flotteTuev1215(x, x),
        H.projekteBefund1215(x, 2), H.lnSchonDa1215(x), H.lnTitel1215(x), H.wirtschaftBefund1215(x, 0, 2), H.defizitBefund1215(x, 0, 2)]).not.toThrow();
    }
  });
});
const J = (x) => JSON.stringify(x);
