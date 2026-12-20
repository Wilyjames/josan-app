// K-R4 (plan 1217, compte 3, 19.12.2026) — LISTE-RESTE-V2-1218 §E R4 ; concept V2 §12.3 r. 1 et 3, §12.2.
// Le cycle complet d'un signal V2 : pour chaque état (lu, pris en charge, exécuté, vérifié) AVEC QUI (vrai nom au bureau,
// « Du » pour soi, sinon « eine Person ») et QUAND (TT.MM.JJJJ hh:mm, Berlin) ; non lu = « nicht gelesen » ; un fait = une ligne.
// Clé concept:v2_signal_kreislauf_1219 AUS = « Meine Signale » et le dossier à l'octet (+ contre-épreuve : AN change la sortie).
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
import { v2MeineSignale, _v2GlockeLeeren } from "../signaleTor.js";
import { SignalMarken } from "../SignalMarken.jsx";
import { leserAus } from "../sicht.js";
import { namenTafel } from "../namenSicht.js";
import {
  V2_SIGNAL_KREISLAUF, v2SignalKreislaufAn, KREISLAUF_SPALTEN, WER_SPALTEN, zeitpunktText, kreislaufAusZeilen, werText,
  glockeGelesen, kreislaufSchritte, kreislaufText, kreislaufZeilen, kreislaufMerken, kreislaufStand, kreislaufSelbstSetzen,
  kreislaufKontenSetzen, kreislaufKonten, _kreislaufLeeren, NICHT_GELESEN,
} from "../kreislauf.js";

alsProfil("chefin");
afterEach(() => { schalterLeserSetzen(null); _markenLeeren(); _v2GlockeLeeren(); _kreislaufLeeren(); });
const AN = () => true, AUS = () => false;
const MITTWOCH_NEIN = () => { const s = echtStand(); for (const [id, t] of Object.entries(s.verf)) if (id !== "e04") t["2026-12-16"] = "nein"; return s; };
const DI_MITTAG = Math.floor(Date.parse("2026-12-15T11:00:00Z") / 60000);
const D = "dossier:schicht:schicht|kw51-2026|2|2";
const OST = "KW51-2026|2|2";
const PLAN = leserAus({ profil: "chefin" });
const UID_ICH = "11111111-1111-1111-1111-111111111111", UID_ANDERE = "22222222-2222-2222-2222-222222222222";
const ZEILE = { dossier_id: D, profil: "chefin", gelesen_am: "2026-12-15T07:15:00Z", uebernommen_am: "2026-07-01T06:05:00Z", ausgefuehrt_am: null, ergebnis_geprueft_am: null, version: 0,
  gelesen_von: UID_ANDERE, gelesen_ma: "e05", uebernommen_von: UID_ICH, uebernommen_ma: null, ausgefuehrt_von: null, ausgefuehrt_ma: null, ergebnis_geprueft_von: null, ergebnis_geprueft_ma: null };
const tor = (zeilen = []) => ({ lesen: async (p) => zeilen.filter((z) => z.profil === p), schreiben: async () => true });

describe("① le cycle, pur (kreislauf.js)", () => {
  it("la clé : AUS par défaut ; les colonnes « qui » par état", () => {
    expect(V2_SIGNAL_KREISLAUF).toBe("concept:v2_signal_kreislauf_1219");
    expect(v2SignalKreislaufAn(() => false)).toBe(false);
    expect(v2SignalKreislaufAn(() => { throw new Error("x"); })).toBe(false);
    expect(v2SignalKreislaufAn((k) => k === V2_SIGNAL_KREISLAUF)).toBe(true);
    expect(WER_SPALTEN.map((w) => w.von)).toEqual(["gelesen_von", "uebernommen_von", "ausgefuehrt_von", "ergebnis_geprueft_von"]);
    expect(KREISLAUF_SPALTEN.split(",")).toHaveLength(15);
  });
  it("quand : TT.MM.JJJJ hh:mm à l'heure de Berlin (hiver +1, été +2), quel que soit TZ", () => {
    expect(zeitpunktText("2026-12-15T07:15:00Z")).toBe("15.12.2026 08:15");
    expect(zeitpunktText("2026-07-01T06:05:00Z")).toBe("01.07.2026 08:05");
    expect(zeitpunktText("2026-12-31T23:30:00Z")).toBe("01.01.2027 00:30");
    expect(zeitpunktText("kaputt")).toBe("");
  });
  it("qui : bureau → vrai nom ; soi → « Du » ; sinon « eine Person » ; colonne absente → « nicht gelesen » ; jamais un id", () => {
    const tafel = namenTafel(MITTWOCH_NEIN());
    const e = (x) => ({ am: "2026-12-15T07:15:00Z", spalteDa: true, ...x });
    expect(werText(e({ von: UID_ANDERE, ma: "e05" }), { profil: "chefin", selbstUid: UID_ICH, tafel })).toBe("Person MA-05");
    expect(werText(e({ von: UID_ICH, ma: null }), { profil: "chefin", selbstUid: UID_ICH, tafel })).toBe("Du");
    expect(werText(e({ von: UID_ANDERE, ma: "inconnu" }), { profil: "einsatzleiter", selbstUid: UID_ICH, tafel })).toBe("eine Person");
    expect(werText(e({ von: UID_ICH, ma: "e05" }), { profil: "mitarbeiter", selbstUid: UID_ICH, tafel })).toBe("Du");
    expect(werText(e({ von: UID_ANDERE, ma: "e05" }), { profil: "mitarbeiter", selbstUid: UID_ICH, tafel })).toBe("eine Person");   // un MA ne voit que lui-même
    expect(werText({ am: "x", von: null, ma: null, spalteDa: false }, { profil: "chefin", tafel })).toBe(NICHT_GELESEN);   // migration non posée
    for (const p of ["chefin", "mitarbeiter", "disponent"]) expect(werText(e({ von: UID_ANDERE, ma: "e05" }), { profil: p, tafel })).not.toMatch(/2222|e05/);
  });
  it("les quatre pas : non lu = « nicht gelesen », les autres « offen » ; posé = « wer, wann »", () => {
    const tafel = namenTafel(MITTWOCH_NEIN());
    expect(kreislaufText(undefined, {}, { profil: "chefin" })).toBe("nicht gelesen · Übernommen: offen · Ausgeführt: offen · Ergebnis geprüft: offen");
    const det = kreislaufAusZeilen([ZEILE])[`${D}|chefin`];
    expect(kreislaufText(det, {}, { profil: "chefin", selbstUid: UID_ICH, tafel }))
      .toBe("Gelesen: Person MA-05, 15.12.2026 08:15 · Übernommen: Du, 01.07.2026 08:05 · Ausgeführt: offen · Ergebnis geprüft: offen");
    // marque déduite par la trace (zyklus) sans « qui/quand » : posée, mais rien d'inventé
    expect(kreislaufSchritte(det, { ausgefuehrt: true }, { profil: "chefin", tafel })[2]).toMatchObject({ gesetzt: true, text: "Ausgeführt: nicht gelesen, nicht gelesen" });
    expect(kreislaufAusZeilen([{ profil: "x" }, null])).toEqual({});
  });
  it("12.2 : une cloche V1 rattachée PAR IDENTIFIANT et lue = « Gelesen: in der Glocke » ; jour de référence et cloche non lue : rien", () => {
    const id = "abwesenheit-konflikt:KW51-2026:b2:t2:p0";
    expect(glockeGelesen([id], [{ id, gelesen_am: "2026-12-15T09:00:00Z" }])).toMatchObject({ am: "2026-12-15T09:00:00Z", glocke: true });
    expect(glockeGelesen([id], [{ id, gelesen_am: "2026-12-15T09:00:00Z", vorStichtag: true }])).toBeNull();
    expect(glockeGelesen([id], [{ id, gelesen_am: null }])).toBeNull();
    expect(glockeGelesen([id], null)).toBeNull();
    expect(glockeGelesen([], [{ id, gelesen_am: "2026-12-15T09:00:00Z" }])).toBeNull();
    expect(kreislaufSchritte(undefined, {}, { profil: "chefin", glockeIds: [id], glocke: [{ id, gelesen_am: "2026-12-15T09:00:00Z" }] })[0].text).toBe("Gelesen: in der Glocke, 15.12.2026 10:00");
  });
  it("un fait = une ligne : doublon de dossier retiré, escalade au même profil jointe ; lignes V1 inchangées", () => {
    const v1 = { typ: "glocke:x", signalName: "V1", funktion: "Glocke" };
    const z = { typ: "v2:s1", v2: true, dossierId: D, zustand: "neu", funktion: "ohne Ton · du handelst · bis Mi 16.12., 6 Uhr · neu · Dossier im Wochenplan V2" };
    const out = kreislaufZeilen([v1, z, { ...z, typ: "v2:s1-b" }, { typ: "v2:s1:eskalation", v2: true, funktion: "Eskalation" }], { profil: "chefin" });
    expect(out).toHaveLength(2);
    expect(out[0]).toBe(v1);
    expect(out[1].funktion).toBe("ohne Ton · du handelst · bis Mi 16.12., 6 Uhr · nicht gelesen · Übernommen: offen · Ausgeführt: offen · Ergebnis geprüft: offen · Dossier im Wochenplan V2 · Eskalation an dich");
    expect(out[1].funktion).not.toMatch(/ neu /);
  });
});

describe("①bis compte du bureau SANS fiche Mitarbeiter : le nom du compte (Team, team_namen_lesen 'dispo_gruppe')", () => {
  const e = (x) => ({ am: "2026-12-15T07:15:00Z", spalteDa: true, ...x });
  const konten = { [UID_ANDERE]: "Clara Büro", [UID_ICH]: "Dora Dispo", "44444444-4444-4444-4444-444444444444": "x@firma.de" };
  it("bureau : fiche Mitarbeiter d'abord, sinon le nom du compte ; une adresse n'est jamais un nom ; non lu → comme avant", () => {
    const tafel = namenTafel(MITTWOCH_NEIN());
    expect(werText(e({ von: UID_ANDERE, ma: null }), { profil: "chefin", tafel, konten })).toBe("Clara Büro");
    expect(werText(e({ von: UID_ANDERE, ma: "e05" }), { profil: "chefin", tafel, konten })).toBe("Person MA-05");   // la fiche passe d'abord
    expect(werText(e({ von: UID_ICH, ma: null }), { profil: "einsatzleiter", selbstUid: UID_ICH, tafel, konten })).toBe("Dora Dispo");   // bureau : vrai nom, même pour soi
    expect(werText(e({ von: "44444444-4444-4444-4444-444444444444", ma: null }), { profil: "chefin", tafel, konten })).toBe("eine Person");
    expect(werText(e({ von: UID_ANDERE, ma: null }), { profil: "chefin", tafel, konten: null })).toBe("eine Person");   // noms non lus (refus, migration absente)
    expect(werText(e({ von: UID_ICH, ma: null }), { profil: "chefin", selbstUid: UID_ICH, tafel, konten: null })).toBe("Du");
  });
  it("Mitarbeiter : jamais le nom d'un compte (« Du » ou « eine Person »)", () => {
    expect(werText(e({ von: UID_ANDERE, ma: null }), { profil: "mitarbeiter", selbstUid: UID_ICH, konten })).toBe("eine Person");
    expect(werText(e({ von: UID_ICH, ma: null }), { profil: "mitarbeiter", selbstUid: UID_ICH, konten })).toBe("Du");
  });
  it("le stand des noms : posé, lu, vidé ; une valeur qui n'est pas un objet = non lu", () => {
    kreislaufKontenSetzen(konten); expect(kreislaufKonten()[UID_ANDERE]).toBe("Clara Büro");
    kreislaufKontenSetzen("x"); expect(kreislaufKonten()).toBeNull();
  });
  it("« Meine Signale » : clé AN → le nom du compte ; clé AUS → à l'octet malgré les noms en mémoire", () => {
    const Z = { ...ZEILE, gelesen_ma: null };
    kreislaufMerken("chefin", [Z]); kreislaufKontenSetzen(konten);
    const z = (o) => v2MeineSignale("chefin", { an: AN, stand: () => MITTWOCH_NEIN(), jetzt: () => DI_MITTAG, leser: PLAN, zustaende: AN, marken: () => ({ [`${D}|chefin`]: { gelesen: true } }), glocke: () => null, ...o });
    expect(z({ kreislauf: AN })[0].funktion).toContain("Gelesen: Clara Büro, 15.12.2026 08:15");
    expect(JSON.stringify(z({ kreislauf: AUS }))).toBe(JSON.stringify(z({})));
    expect(JSON.stringify(z({}))).not.toContain("Clara");
  });
});

describe("② « Meine Signale » (signaleTor.js) — AUS à l'octet, contre-épreuve AN", () => {
  const zeilen = (o) => v2MeineSignale("chefin", { an: AN, stand: () => MITTWOCH_NEIN(), jetzt: () => DI_MITTAG, leser: PLAN, zustaende: AN, marken: () => ({ [`${D}|chefin`]: { gelesen: true, uebernommen: true } }), glocke: () => null, ...o });
  it("clé AUS (défaut et explicite) : la ligne de R4, à l'octet (JSON identique)", () => {
    kreislaufMerken("chefin", [ZEILE]);   // même avec des détails en mémoire : rien ne passe
    const ref = JSON.stringify(zeilen({}));
    expect(JSON.stringify(zeilen({ kreislauf: AUS }))).toBe(ref);
    expect(ref).toContain(" · übernommen · Dossier im Wochenplan V2");
    expect(ref).not.toContain("15.12.2026");
  });
  it("contre-épreuve — clé AN : qui et quand pour chaque état, au bureau le vrai nom", () => {
    kreislaufMerken("chefin", [ZEILE]); kreislaufSelbstSetzen(UID_ICH);
    const an = zeilen({ kreislauf: AN });
    expect(JSON.stringify(an)).not.toBe(JSON.stringify(zeilen({})));
    expect(an).toHaveLength(1);
    expect(an[0].funktion).toContain("Gelesen: Person MA-05, 15.12.2026 08:15 · Übernommen: Du, 01.07.2026 08:05 · Ausgeführt: offen · Ergebnis geprüft: offen · Dossier im Wochenplan V2");
    expect(an[0].ziel).toEqual({ view: "plan", anker: "v2.wochenplan.band", engagements: [OST] });   // le lien vers le dossier (R4) reste
    expect(an[0].funktion).not.toMatch(/2222|1111|e05\b/);
  });
  it("clé AN, rien posé : « nicht gelesen » (jamais « neu ») ; sans la clé des marques (R4 AUS) : rien ne change", () => {
    const an = zeilen({ kreislauf: AN, marken: () => ({}) });
    expect(an[0].funktion).toMatch(/ · nicht gelesen · Übernommen: offen · /);
    expect(an[0].funktion).not.toMatch(/ · neu · /);
    expect(JSON.stringify(zeilen({ kreislauf: AN, zustaende: AUS }))).toBe(JSON.stringify(zeilen({ zustaende: AUS })));
  });
});

describe("③ le dossier (SignalMarken.jsx)", () => {
  it("clé AUS : le bloc de R4 à l'octet ; contre-épreuve AN : les quatre pas avec qui et quand", async () => {
    schalterLeserSetzen(() => ({ [V2_SIGNAL_ZUSTAENDE]: "an" }));
    markenTorSetzen(tor([ZEILE]));
    await markenLaden("chefin");
    const aus = r(h(SignalMarken, { stand: MITTWOCH_NEIN(), engagementId: OST, profil: "chefin" }));
    expect(aus).not.toContain("data-v2-kreislauf");
    kreislaufMerken("chefin", [ZEILE]); kreislaufSelbstSetzen(UID_ICH);
    expect(r(h(SignalMarken, { stand: MITTWOCH_NEIN(), engagementId: OST, profil: "chefin" }))).toBe(aus);   // détails en mémoire, clé AUS : identique
    schalterLeserSetzen(() => ({ [V2_SIGNAL_ZUSTAENDE]: "an", [V2_SIGNAL_KREISLAUF]: "an" }));
    const an = r(h(SignalMarken, { stand: MITTWOCH_NEIN(), engagementId: OST, profil: "chefin" }));
    expect(an).not.toBe(aus);
    expect(an).toContain('data-v2-schritt="gelesen" data-gesetzt="ja">Gelesen: Person MA-05, 15.12.2026 08:15');
    expect(an).toContain("Übernommen: Du, 01.07.2026 08:05");
    expect(an).toContain('data-v2-schritt="ausgefuehrt" data-gesetzt="nein">Ausgeführt: offen');
  });
  it("clé AN, rien lu : l'en-tête dit « nicht gelesen »", async () => {
    schalterLeserSetzen(() => ({ [V2_SIGNAL_ZUSTAENDE]: "an", [V2_SIGNAL_KREISLAUF]: "an" }));
    markenTorSetzen(tor([]));
    await markenLaden("chefin");
    const an = r(h(SignalMarken, { stand: MITTWOCH_NEIN(), engagementId: OST, profil: "chefin" }));
    expect(an).toContain("Signal an dich</b> · nicht gelesen");
    expect(an).toContain('data-v2-schritt="gelesen" data-gesetzt="nein">nicht gelesen');
  });
});

describe("④ gardes", () => {
  it("le stand en mémoire : un profil remplace le sien seulement", () => {
    kreislaufMerken("chefin", [ZEILE]);
    kreislaufMerken("einsatzleiter", [{ ...ZEILE, profil: "einsatzleiter" }]);
    kreislaufMerken("chefin", []);
    expect(Object.keys(kreislaufStand())).toEqual([`${D}|einsatzleiter`]);
  });
  it("kreislauf.js : sans <select>, sans px, sans « h » d'heure, sans lookbehind ; migration : inverse et liste NACH", () => {
    const s = readFileSync(join(process.cwd(), "src/modules/v2/anschluss/kreislauf.js"), "utf8");
    expect(s).not.toMatch(/<select|\d+px|\(\?<[!=]|\d+\s?h\b/);
    const j = readFileSync(join(process.cwd(), "src/modules/v2/anschluss/SignalMarken.jsx"), "utf8");
    expect(j).not.toMatch(/<select|[02-9]px|\(\?<[!=]/);
    const mig = readFileSync(join(process.cwd(), "supabase/migrations/20261219681900_v2_signal_kreislauf_1219.sql"), "utf8");
    expect(mig).not.toMatch(/lohn/i);
    expect(readFileSync(join(process.cwd(), "supabase/rollback/20261219681900_v2_signal_kreislauf_1219_inverse.sql"), "utf8")).toMatch(/drop column if exists ergebnis_geprueft_ma/);
    expect(readFileSync(join(process.cwd(), "src/modules/tagesbericht/__tests__/vertretung-pglite.test.js"), "utf8")).toContain('"20261219681900_v2_signal_kreislauf_1219.sql"');
  });
});
