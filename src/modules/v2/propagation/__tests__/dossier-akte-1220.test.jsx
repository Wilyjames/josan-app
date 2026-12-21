// Concept 12.2 l. 908 (12-21, 12-22) · lot c3/v2-dossier-akte-1220 — clé concept:v2_dossier_akte_1220 (AUS : le dossier à l'octet).
// Le dossier montre l'événement source, l'incident, la version de chaque objet atteint et les actions déjà faites — en références
// LISIBLES (sorte du fait + objet + date TT.MM.JJJJ, heure), jamais un id technique ; non lu : « nicht gelesen ».
// La référence « avant » est calculée ici, à l'exécution (rendu sans la clé) ; rien de figé.
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { echtStand } from "../../anschluss/__tests__/_echtWelt.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { alsProfil, rechteLeeren, standardZeilen } from "../../anschluss/__tests__/_rechte.js";
import { LAUF_LESER } from "../../anschluss/sicht.js";
import { V2_SIGNAL_ZUSTAENDE } from "../../anschluss/schalter.js";
import { markenTorSetzen, markenLaden, _markenLeeren } from "../../anschluss/marken.js";
import { SignalMarken } from "../../anschluss/SignalMarken.jsx";
import { ereignisDef } from "../ereignisse.js";
import { akteZeilen, dossierAkteAn, objektReferenz, zeitpunkt, V2_DOSSIER_AKTE_SCHALTER, V2_ABSCHLUSS_LN_SCHALTER } from "../audit12.js";

afterEach(() => { rechteLeeren(); schalterLeserSetzen(null); _markenLeeren(); markenTorSetzen(null); vi.unstubAllGlobals(); });
const MITTWOCH_NEIN = () => { const s = echtStand(); for (const [id, t] of Object.entries(s.verf)) if (id !== "e04") t["2026-12-16"] = "nein"; return s; };
const OST = "KW51-2026|2|2";
const D = "dossier:schicht:schicht|kw51-2026|2|2";
const min = (iso) => Math.floor(Date.parse(iso) / 60000);
const geschrieben = [];
const tor = (zeilen) => ({ lesen: async (p) => zeilen.filter((z) => z.profil === p), schreiben: async (z) => { geschrieben.push(z); return true; } });
const bild = () => r(h(SignalMarken, { stand: MITTWOCH_NEIN(), engagementId: OST, profil: "chefin" }));
const karte = (extra) => schalterLeserSetzen(() => ({ [V2_SIGNAL_ZUSTAENDE]: "an", ...extra }));
const text = (html) => html.replace(/<[^>]+>/g, " ");

describe("Dossier-Akte · la clé", () => {
  it("absente, « aus », autre valeur → AUS ; « an » → AN", () => {
    for (const k of [null, {}, { [V2_DOSSIER_AKTE_SCHALTER]: "aus" }, { [V2_DOSSIER_AKTE_SCHALTER]: 1 }, "an"]) expect(dossierAkteAn(k)).toBe(false);
    expect(dossierAkteAn({ [V2_DOSSIER_AKTE_SCHALTER]: "an" })).toBe(true);
  });
});

describe("Dossier-Akte · clé AUS = octet (renderToStaticMarkup)", () => {
  it("le dossier (SignalMarken) : rendu sans la clé = rendu clé « aus », avec ou sans marques, avec d'autres clés allumées", async () => {
    for (const extra of [{}, { "fix:bestaetigung_version_1219": "an" }, { [V2_ABSCHLUSS_LN_SCHALTER]: "an" }]) {
      karte(extra);
      const vorher = bild();
      expect(vorher).toContain(`data-v2-signal="${D}"`);
      karte({ ...extra, [V2_DOSSIER_AKTE_SCHALTER]: "aus" });
      expect(bild()).toBe(vorher);
      expect(bild()).not.toContain("data-v2-akte");
    }
    markenTorSetzen(tor([{ dossier_id: D, profil: "chefin", gelesen_am: "2026-12-15T10:00:00Z" }]));
    karte({});
    await markenLaden("chefin");
    const vorher = bild();
    karte({ [V2_DOSSIER_AKTE_SCHALTER]: "aus" });
    expect(bild()).toBe(vorher);
  });
  it("clé de l'écran hôte AUS : rien, avec ou sans la clé neuve", () => {
    schalterLeserSetzen(() => ({ [V2_DOSSIER_AKTE_SCHALTER]: "an" }));
    expect(bild()).toBe("");
  });
});

describe("Dossier-Akte · clé AN", () => {
  it("droits (c3/v2-akte-sicht-1220) : sans droit « plan » lu pour le profil qui lit, AUCUNE fiche (le calcul n'est pas lu) ; SignalMarken.jsx est dans LAUF_LESER", () => {
    expect(LAUF_LESER).toContain("SignalMarken.jsx");
    karte({ [V2_DOSSIER_AKTE_SCHALTER]: "an" });
    rechteLeeren();   // table des droits non lue → rien n'est ouvert
    expect(bild()).not.toContain("data-v2-akte");
    alsProfil("chefin", standardZeilen().filter((z) => z.permission !== "ansicht.plan"));   // table lue, mais personne n'a ansicht.plan
    expect(bild()).not.toContain("data-v2-akte");
    alsProfil("chefin");
    expect(bild()).toContain("data-v2-akte");
  });
  it("le dossier montre incident, événement source, objets atteints et versions, actions — sans id technique", () => {
    alsProfil("chefin");
    karte({ [V2_DOSSIER_AKTE_SCHALTER]: "an" });
    const x = bild();
    expect(x).toContain('data-v2-akte=""');
    const t = text(x);
    expect(t).toContain("Vorfall: Schicht 16.12.2026, 06:00 Uhr");
    expect(t).toContain("Auslösendes Ereignis: Schicht ohne Besetzung · Schicht 16.12.2026, 06:00 Uhr · Meldezeit: nicht gelesen");
    expect(t).toContain("Erreicht: Schicht 16.12.2026, 06:00 Uhr · Version: nicht gelesen");
    expect(t).toContain("Schon getan: nicht gelesen");   // aucune marque lue pour ce profil
    expect(t).not.toMatch(/KW51-2026\|2\|2|kw51-2026|dossier:|ereignis:|engagement:|schicht\|/);   // aucun id technique visible
    expect(t).not.toMatch(/€|Abwesenheitsgrund|Urlaub|Krank|Kaiserslautern|Worms/);
  });
  it("marques lues (avec l'heure du cycle si lue) → « Schon getan (dein Profil) » ; aucune écriture, aucun réseau", async () => {
    const f = vi.fn(() => { throw new Error("aucun appel réseau attendu"); });
    vi.stubGlobal("fetch", f);
    markenTorSetzen(tor([{ dossier_id: D, profil: "chefin", gelesen_am: "2026-12-15T10:00:00Z", uebernommen_am: "2026-12-15T10:30:00Z" }]));
    alsProfil("chefin");
    karte({ [V2_DOSSIER_AKTE_SCHALTER]: "an" });
    await markenLaden("chefin");
    const n = geschrieben.length;
    expect(text(bild())).toContain("Schon getan (dein Profil): Gelesen (Zeit nicht gelesen); Übernommen (Zeit nicht gelesen)");   // sans la clé du cycle (K-R4), l'heure n'est pas lue
    expect(geschrieben.length).toBe(n);
    expect(f).not.toHaveBeenCalled();
  });
});

describe("Dossier-Akte · règle pure (akteZeilen)", () => {
  const d = { id: "dossier:schicht:schicht|w|1|2", quelle: "schicht:schicht|w|1|2", engagements: ["w|1|2", "w|3|2"],
    ursachen: [{ ereignis: "ereignis:nicht_verfuegbar:schicht:schicht|w|1|2", typ: "nicht_verfuegbar", meldungen: 2 }, { ereignis: "e2", typ: "panne", meldungen: 1 }] };
  const beginnVon = { "w|1|2": min("2026-12-16T05:00:00Z"), "w|3|2": min("2026-12-16T21:00:00Z") };
  it("références lisibles ; même Schicht (source et engagement) dite une fois ; versions lues ou « nicht gelesen »", () => {
    const z = akteZeilen(d, { beginnVon, objektVersionen: { "engagement:w|3|2": 4 }, aktionen: [], bestaetigung: (e) => (e === "w|1|2" ? "Version der Bestätigung: aktuell" : null) });
    expect(z).toEqual([
      { art: "vorfall", text: "Vorfall: Schicht 16.12.2026, 06:00 Uhr · 2 Ursachen" },
      { art: "ereignis", text: "Auslösendes Ereignis: Schicht ohne Besetzung · Schicht 16.12.2026, 06:00 Uhr · 2 Meldungen · Meldezeit: nicht gelesen" },
      { art: "ereignis", text: `Auslösendes Ereignis: ${ereignisDef("panne").titel} · Schicht 16.12.2026, 06:00 Uhr · Meldezeit: nicht gelesen` },
      { art: "version", text: "Erreicht: Schicht 16.12.2026, 06:00 Uhr · Version: nicht gelesen · Version der Bestätigung: aktuell" },
      { art: "version", text: "Erreicht: Schicht 16.12.2026, 22:00 Uhr · Version: 4" },
      { art: "getan", text: "Schon getan (dein Profil): noch nichts" },
    ]);
    expect(ereignisDef("panne").titel).toBeTruthy();
    expect(JSON.stringify(z)).not.toMatch(/w\|1\|2|dossier:|ereignis:|engagement:|panne|nicht_verfuegbar/);   // aucun id technique
  });
  it("actions triées, heure lue ou « (Zeit nicht gelesen) » ; seulement celles du dossier", () => {
    const z = akteZeilen(d, { beginnVon, aktionen: [{ dossierId: d.id, geste: "Übernommen", profil: "chefin", zeit: min("2026-12-15T10:30:00Z") },
      { dossierId: d.id, geste: "Gelesen", profil: "chefin", zeit: null }, { dossierId: "autre", geste: "Ausgeführt", profil: "chefin", zeit: 1 }] });
    expect(z.at(-1).text).toBe("Schon getan (dein Profil): Gelesen (Zeit nicht gelesen); Übernommen am 15.12.2026, 11:30 Uhr");
  });
  it("date non lue, objet non Schicht, santé, Projekte/Geld", () => {
    expect(objektReferenz("engagement:x", { beginnVon: {} })).toBe("Schicht (Datum nicht gelesen)");
    expect(objektReferenz("ln:abc123")).toBe("Leistungsnachweis (Datum nicht gelesen)");
    expect(objektReferenz("person:e01")).toBe("eine Person (Datum nicht gelesen)");
    expect(objektReferenz("xyz")).toBe("Objekt (Datum nicht gelesen)");
    const krank = akteZeilen({ ...d, gesundheit: true, ursachen: [{ ereignis: "x", typ: "krankmeldung", meldungen: 1 }] }, { beginnVon });
    expect(krank.find((x) => x.art === "ereignis").text).toBe("Auslösendes Ereignis: Schicht ohne Besetzung · Schicht 16.12.2026, 06:00 Uhr · Meldezeit: nicht gelesen");
    expect(akteZeilen({ ...d, geld: true })).toBeNull();
    expect(akteZeilen({ ...d, ursachen: [{ ereignis: "x", typ: "anfrage" }] })).toBeNull();
    expect(akteZeilen(null)).toBeNull();
  });
  it("heure : jour et heure de Berlin (UTC+1 en hiver, UTC+2 en été) ; illisible → null", () => {
    expect(zeitpunkt(min("2026-12-31T23:30:00Z"))).toBe("01.01.2027, 00:30 Uhr");
    expect(zeitpunkt(min("2026-06-15T21:59:00Z"))).toBe("15.06.2026, 23:59 Uhr");
    for (const x of [null, 1.5, "1"]) expect(zeitpunkt(x)).toBeNull();
  });
});
