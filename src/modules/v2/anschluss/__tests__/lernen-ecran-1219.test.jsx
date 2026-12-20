// K-LERNEN-ECRAN (compte 3, P1, 19.12.2026) — concept V2 §15.2 l.1151-1157 : la fiche d'une leçon et son adoption selon les
// niveaux, dans le dossier d'une Schicht (SignalMarken.jsx). Clé concept:v2_lernen_ecran_1219 AUS = dossier identique à l'octet.
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { echtStand } from "./_echtWelt.js";
import { alsProfil } from "./_rechte.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { V2_SIGNAL_ZUSTAENDE } from "../schalter.js";
import { markenTorSetzen, markenLaden, _markenLeeren } from "../marken.js";
import { SignalMarken } from "../SignalMarken.jsx";
import { LernenKarte, fallFuer, lernenDazu } from "../LernenKarte.jsx";
import * as E from "../../gedaechtnis/lernenEcran1219.js";
import { lektionAusEngagement } from "../../gedaechtnis/lernen1219.js";

alsProfil("chefin");
afterEach(() => { schalterLeserSetzen(null); _markenLeeren(); });
const MITTWOCH_NEIN = () => { const s = echtStand(); for (const [id, t] of Object.entries(s.verf)) if (id !== "e04") t["2026-12-16"] = "nein"; return s; };
const DI_MITTAG = Math.floor(Date.parse("2026-12-15T11:00:00Z") / 60000);
const D = "dossier:schicht:schicht|kw51-2026|2|2";
const OST = "KW51-2026|2|2";
const ALLE = { "concept:v2_lernen_ecran_1219": "an", "concept:v2_lernen_1219": "an", "concept:v2_echte_daten_1217": "an" };
const FALL = { engagementId: "neu", vorfall: "nicht_verfuegbar", bedingungen: { plage: "nacht" } };
const lek = (x) => lektionAusEngagement({ engagementId: "alt-1", vorfall: "nicht_verfuegbar", vorfallText: "Frau Muster krank (Grippe), Fahrer e05", bedingungen: { plage: "nacht" },
  geprueft: true, ergebnis: "nicht_erfuellt", prognose: { text: "Ersatz bis 20 Uhr bestätigt", wert: 8, einheit: "Std." }, ist: { wert: 5.5, einheit: "Std." },
  quelle: { art: "Tagesbericht", gelesenAm: "2026-12-15" }, am: "2026-12-15", ...x }).lektion;

describe("① la fiche (§15.2), pure", () => {
  it("clé : AUS tant qu'une des trois clés manque", () => {
    expect(E.lernenEcranAn(() => false)).toBe(false);
    expect(E.lernenEcranAn((k) => k !== "concept:v2_lernen_1219")).toBe(false);
    expect(E.lernenEcranAn(() => { throw new Error("x"); })).toBe(false);
    expect(E.lernenEcranAn(() => true)).toBe(true);
  });
  it("Mitarbeiter, pas de cas ou pas de droit plan : rien ; table non lue : « nicht gelesen » ; rien de semblable : le dit", () => {
    expect(E.lernenKarte(FALL, [], "mitarbeiter")).toBeNull();
    expect(E.lernenKarte(null, [], "chefin")).toBeNull();
    expect(E.lernenKarte(FALL, [], "chefin", { darfPlan: false })).toBeNull();
    expect(E.lernenKarte(FALL, null, "chefin")).toMatchObject({ zustand: "nicht_gelesen", zeilen: ["Lektionen: nicht gelesen"] });
    expect(E.lernenKarte(FALL, [lek({ bedingungen: { plage: "tag" } })], "chefin")).toMatchObject({ zustand: "keine" });
  });
  it("les champs : cas évaluables, défavorables, effet avec dispersion, exclus, ce qui n'est pas gardé = « nicht gelesen »", () => {
    const k = E.lernenKarte(FALL, [lek(), lek({ engagementId: "alt-2", ergebnis: "erfuellt", ist: { wert: 9.5, einheit: "Std." }, am: "2026-12-10" }),
      lek({ engagementId: "alt-3", ist: {}, am: "2026-12-01" }), lek({ engagementId: "alt-4", bedingungen: { plage: "tag" } })], "chefin");
    const f = Object.fromEntries(k.felder.map((x) => [x.k, x.v]));
    expect(f["Art des Falls"]).toBe("Schicht ohne Besetzung");
    expect(f["Vergleichbare Bedingungen"]).toBe("Tageszeit: nachts");
    expect(f["Auswertbare Fälle"]).toBe("3 (nur geprüfte Ergebnisse)");
    expect(f["Ungünstige Ergebnisse"]).toBe("2");
    expect(f["Ausgeschlossene Fälle"]).toBe("1 mit anderen Bedingungen");
    expect(f["Beobachtete Wirkung"]).toBe("-0,5 Std. im Mittel (Streuung -2,5 Std. bis +1,5 Std.) · 2 von 3 gemessen");
    expect(f["Maßnahme (Prognose)"]).toBe("8 Std. vorhergesagt");   // forme fermée : la valeur prévue, jamais le texte libre
    expect(f["Letzter Fall"]).toBe("15.12.2026");
    expect(f["Quelle"]).toBe("Tagesbericht, gelesen am 15.12.2026");
    expect(f["Überprüfung am"]).toBe("nicht gelesen");
    expect(f["Fachlich verantwortlich"]).toBe("nicht gelesen");
    expect(E.lernenKarte(FALL, [lek({ ist: {} })], "chefin").felder.find((x) => x.k === "Beobachtete Wirkung").v).toBe("nicht gemessen");
  });
  it("LISTE FERMÉE : texte libre de la ligne jamais affiché (source, type, condition inconnue) ; santé sans motif ; aucun id", () => {
    const k = E.lernenKarte({ ...FALL, bedingungen: { plage: "nacht", kunde: "Bahn AG Frankfurt" } }, [lek({ bedingungen: { plage: "nacht", kunde: "Bahn AG Frankfurt" }, quelle: { art: "Mail von Herrn Meier", gelesenAm: "2026-12-15" } })], "chefin");
    const alles = JSON.stringify(k.felder);
    expect(alles).toContain("Quelle\",\"v\":\"eine Quelle, gelesen am 15.12.2026");
    expect(alles).toContain("weitere Bedingung: angegeben");
    expect(alles).not.toMatch(/Meier|Frankfurt|Muster|Grippe|krank|e05|alt-1|nicht_verfuegbar/);
    expect(E.vorfallWort("krankmeldung")).toBe("Schicht ohne Besetzung");
    expect(E.vorfallWort("gibt_es_nicht")).toBe("ein ähnlicher Fall");
    expect(E.quelleWort("Wochenplan")).toBe("Wochenplan");
  });
  it("LISTE FERMÉE · « Maßnahme (Prognose) » : jamais le texte libre de la prévision ; valeur en Std. seulement, sinon « nicht gelesen »", () => {
    const frei = "Herr Meier ersetzt, 450 € Zuschlag, wegen Krankheit";
    const k = E.lernenKarte(FALL, [lek({ prognose: { text: frei, wert: 7.25, einheit: "Std." } })], "chefin");
    expect(k.felder.find((x) => x.k === "Maßnahme (Prognose)").v).toBe("7,3 Std. vorhergesagt");
    expect(JSON.stringify(k.felder)).not.toMatch(/Meier|450|€|Zuschlag|Krankheit|Ersatz bis/);
    expect(E.prognoseWort({ text: frei })).toBe("nicht gelesen");
    expect(E.prognoseWort({ text: frei, wert: 2, einheit: "Tage" })).toBe("nicht gelesen");
    expect(E.prognoseWort({ text: frei, wert: "8", einheit: "Std." })).toBe("nicht gelesen");
    expect(E.prognoseWort({ wert: Infinity, einheit: "Std." })).toBe("nicht gelesen");
    expect(E.prognoseWort(null)).toBe("nicht gelesen");
    const html = r(h(LernenKarte, { fall: FALL, profil: "chefin", lektionenAnfang: [lek({ prognose: { text: frei, wert: 8, einheit: "Std." } })] }));
    expect(html).toContain("8 Std. vorhergesagt");
    expect(html).not.toMatch(/Meier|450|€|Zuschlag|Krankheit/);
  });
  it("adoption : gestes pour chefin et master seulement ; décidé = plus de geste, l'ancienne valeur reste dite ; rien n'est exécuté", () => {
    expect(E.lernenKarte(FALL, [lek()], "chefin").gesten).toEqual(["Übernehmen", "Ablehnen"]);
    expect(E.lernenKarte(FALL, [lek()], "master").gesten).toEqual(["Übernehmen", "Ablehnen"]);
    const el = E.lernenKarte(FALL, [lek()], "einsatzleiter");
    expect(el.gesten).toEqual([]); expect(el.wer).toBe("Entscheidung: Geschäftsführung oder Administrator");
    expect(E.lernenEntscheiden(el, "Übernehmen", "einsatzleiter")).toMatchObject({ ok: false });
    expect(E.lernenEntscheiden(E.lernenKarte(FALL, [lek()], "chefin"), "Übernehmen", "chefin")).toEqual({ ok: true, entscheidung: "angenommen", profil: "chefin", ausgefuehrt: false });
    const ang = E.lernenKarte(FALL, [{ ...lek(), entscheidung: "angenommen" }], "chefin");
    expect(ang.gesten).toEqual([]); expect(ang.entscheidung).toMatch(/^Übernommen/);
    expect(E.lernenKarte(FALL, [{ ...lek(), entscheidung: "abgelehnt" }], "chefin").entscheidung).toMatch(/^Abgelehnt/);
    expect(E.lernenEntscheiden(ang, "Ablehnen", "chefin")).toMatchObject({ ok: false, grund: "schon entschieden" });
  });
});

describe("② le cas d'une Schicht réelle et la carte rendue", () => {
  it("fallAusSchicht : plage de Berlin (nuit 18–6), illisible → null", () => {
    const m = (iso) => Math.floor(Date.parse(iso) / 60000);
    expect(E.fallAusSchicht({ engagementId: "x", vorfall: "nicht_verfuegbar", segment: { von: m("2026-12-15T21:00:00Z"), bis: 1 } }).bedingungen).toEqual({ plage: "nacht" });
    expect(E.fallAusSchicht({ engagementId: "x", vorfall: "nicht_verfuegbar", segment: { von: m("2026-12-15T08:00:00Z"), bis: 1 } }).bedingungen).toEqual({ plage: "tag" });
    expect(E.fallAusSchicht({ engagementId: "x", vorfall: "", segment: { von: 1 } })).toBeNull();
  });
  it("fallFuer : le dossier du signal de la Schicht donne son type et sa plage", () => {
    const f = fallFuer(MITTWOCH_NEIN(), D, OST, DI_MITTAG);
    expect(f).toMatchObject({ engagementId: OST, vorfall: "nicht_verfuegbar" });
    expect(["nacht", "tag"]).toContain(f.bedingungen.plage);
    expect(fallFuer(MITTWOCH_NEIN(), "dossier-inconnu", OST, DI_MITTAG)).toBeNull();
  });
  it("LernenKarte : la fiche, les gestes du Chef, la phrase « rien n'est exécuté » ; MA : rien", () => {
    const x = r(h(LernenKarte, { fall: FALL, profil: "chefin", lektionenAnfang: [lek()] }));
    expect(x).toContain('data-v2-lernen="lektion"');
    expect(x).toContain("Beim letzten Mal");
    expect(x).toContain('data-v2-lernen-geste="Übernehmen"');
    expect(x).toContain("nichts wird automatisch ausgeführt");
    expect(r(h(LernenKarte, { fall: FALL, profil: "mitarbeiter", lektionenAnfang: [lek()] }))).toBe("");
    expect(r(h(LernenKarte, { fall: FALL, profil: "chefin" }))).toContain("Lektionen: nicht gelesen");   // rien lu (SSR : aucune lecture)
  });
});

describe("③ clé AUS : le dossier (SignalMarken) à l'octet ; contre-épreuve AN", () => {
  it("AUS (absente, R9 seule, echte_daten seule) : HTML identique ; AN : la carte apparaît", async () => {
    schalterLeserSetzen(() => ({ [V2_SIGNAL_ZUSTAENDE]: "an" }));
    markenTorSetzen({ lesen: async () => [], schreiben: async () => true });
    await markenLaden("chefin");
    const ref = r(h(SignalMarken, { stand: MITTWOCH_NEIN(), engagementId: OST, profil: "chefin" }));
    expect(ref).toContain("data-v2-signal");
    for (const k of [{}, { "concept:v2_lernen_1219": "an", "concept:v2_echte_daten_1217": "an" }, { "concept:v2_lernen_ecran_1219": "an" }]) {
      schalterLeserSetzen(() => ({ [V2_SIGNAL_ZUSTAENDE]: "an", ...k }));
      expect(r(h(SignalMarken, { stand: MITTWOCH_NEIN(), engagementId: OST, profil: "chefin" }))).toBe(ref);
    }
    schalterLeserSetzen(() => ({ [V2_SIGNAL_ZUSTAENDE]: "an", ...ALLE }));
    const an = r(h(SignalMarken, { stand: MITTWOCH_NEIN(), engagementId: OST, profil: "chefin" }));
    expect(an).not.toBe(ref);
    expect(an).toContain('data-v2-lernen="nicht_gelesen"');
    expect(an.replace(/<div class="v2e-stapel" data-v2-lernen=[\s\S]*$/, "")).toBe(ref.replace(/<\/div>$/, ""));   // le reste du dossier est inchangé
  });
  it("lernenDazu : AUS → null ; Mitarbeiter → null", () => {
    expect(lernenDazu({ stand: MITTWOCH_NEIN(), dossierId: D, engagementId: OST, profil: "chefin", jetzt: DI_MITTAG, an: () => false })).toBeNull();
    expect(lernenDazu({ stand: MITTWOCH_NEIN(), dossierId: D, engagementId: OST, profil: "mitarbeiter", jetzt: DI_MITTAG, an: () => true })).toBeNull();
  });
});

describe("④ gardes d'écran", () => {
  it("pas de <select>, pas de px (sauf 1px), pas de lookbehind, pas de « h » d'heure", () => {
    for (const f of ["src/modules/v2/anschluss/LernenKarte.jsx", "src/modules/v2/gedaechtnis/lernenEcran1219.js"]) {
      const s = readFileSync(join(process.cwd(), f), "utf8");
      expect(s, f).not.toMatch(/<select|\(\?<[!=]/);
      expect(s.replace(/\b1px\b/g, ""), f).not.toMatch(/\d+px\b/);
      expect(s, f).not.toMatch(/\d+\s?h\b/);
    }
  });
});
