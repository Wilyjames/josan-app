// V2-RACCORD R4 (LISTE-RESTE-V2-1218 §E) — concept 12.3 : quatre états distincts (lu, pris en charge, exécuté, vérifié),
// le lien vers le dossier autorisé, une réponse sur une version dépassée ne ferme rien ; 12.2 : pas de doublon V1/V2,
// association seulement si les identifiants concordent. Clé concept:v2_signal_zustaende_1218 AUS = « Meine Signale » à l'octet.
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { echtStand } from "./_echtWelt.js";
import { alsProfil } from "./_rechte.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { V2_SIGNAL_ZUSTAENDE, v2SignalZustaendeAn } from "../schalter.js";
import { MARKEN, markenAusZeilen, markenStand, markenTorSetzen, markenLaden, markeSetzen, _markenLeeren } from "../marken.js";
import { v2Signale, meineV2Signale } from "../signale.js";
import { v2MeineSignale, v2Glocke, v2GlockeMelden, _v2GlockeLeeren } from "../signaleTor.js";
import { glockeZuordnen } from "../signale.js";
import { abwesenheitNotif, abwesenheitMaNotif } from "../../../bestaetigung/absenz.js";
import { glockeKanalAnbringen } from "../../../signale1216/anbindung.js";
import { leserAus } from "../sicht.js";
import { SignalMarken } from "../SignalMarken.jsx";
import { glockeMitKanal } from "../../../signale1216/anbindung.js";
import { reinheit } from "../../kern/__tests__/reinheit.js";

alsProfil("chefin");
afterEach(() => { schalterLeserSetzen(null); _readFromFuerBank({}); _markenLeeren(); _v2GlockeLeeren(); });
const AN = () => true, AUS = () => false;
const MITTWOCH_NEIN = () => { const s = echtStand(); for (const [id, t] of Object.entries(s.verf)) if (id !== "e04") t["2026-12-16"] = "nein"; return s; };
const min = (iso) => Math.floor(Date.parse(iso) / 60000);
const DI_MITTAG = min("2026-12-15T11:00:00Z");
const MI_ABEND = min("2026-12-16T17:00:00Z");
const D = "dossier:schicht:schicht|kw51-2026|2|2";
const OST = "KW51-2026|2|2";
const PLAN = leserAus({ profil: "chefin" });
const OHNE_PLAN = leserAus({ profil: "chefin", rollen: (x) => (x === "ansicht.antr" ? ["chefin"] : []) });
const tor = (zeilen = [], geschrieben = []) => ({ lesen: async (p) => zeilen.filter((z) => z.profil === p), schreiben: async (z) => { geschrieben.push(z); return true; } });

describe("① les quatre marques (marken.js)", () => {
  it("les lignes de la table → la forme du moteur", () => {
    expect(markenAusZeilen([{ dossier_id: D, profil: "chefin", gelesen_am: "2026-12-15T10:00:00Z", uebernommen_am: null }, { profil: "x" }]))
      .toEqual({ [`${D}|chefin`]: { gelesen: true, uebernommen: false, ausgefuehrt: false, ergebnisGeprueft: false } });
    expect(MARKEN.map((m) => m.wort)).toEqual(["Gelesen", "Übernommen", "Ausgeführt", "Ergebnis geprüft"]);
  });
  it("clé AUS : rien lu, rien écrit", async () => {
    markenTorSetzen(tor([{ dossier_id: D, profil: "chefin", gelesen_am: "x" }]));
    expect(await markenLaden("chefin", { an: AUS })).toBe(false);
    expect(markenStand()).toEqual({});
    expect(await markeSetzen(D, "chefin", "gelesen", { an: AUS, jetztIso: "2026-12-15T11:00:00Z" })).toEqual({ ok: false, grund: "aus" });
    expect(v2SignalZustaendeAn()).toBe(false);
  });
  it("AN : lire, poser vers l'avant, jamais deux fois ; une erreur ne pose rien", async () => {
    const geschrieben = [];
    markenTorSetzen(tor([{ dossier_id: D, profil: "chefin", gelesen_am: "2026-12-15T10:00:00Z" }], geschrieben));
    expect(await markenLaden("chefin", { an: AN })).toBe(true);
    expect(markenStand()[`${D}|chefin`].gelesen).toBe(true);
    expect(await markeSetzen(D, "chefin", "gelesen", { an: AN, jetztIso: "2026-12-15T11:00:00Z" })).toEqual({ ok: true, schon: true });
    expect(await markeSetzen(D, "chefin", "uebernommen", { an: AN, jetztIso: "2026-12-15T11:00:00Z" })).toEqual({ ok: true });
    expect(geschrieben).toEqual([{ dossier_id: D, profil: "chefin", uebernommen_am: "2026-12-15T11:00:00Z", version: 0 }]);
    expect(markenStand()[`${D}|chefin`]).toEqual({ gelesen: true, uebernommen: true, ausgefuehrt: false, ergebnisGeprueft: false });
    markenTorSetzen({ lesen: async () => [], schreiben: async () => { throw new Error("42501"); } });
    expect(await markeSetzen(D, "chefin", "ausgefuehrt", { an: AN, jetztIso: "2026-12-15T11:00:00Z" })).toEqual({ ok: false, grund: "42501" });
    expect(markenStand()[`${D}|chefin`].ausgefuehrt).toBe(false);
    expect(await markeSetzen(D, "chefin", "ausgefuehrt", { an: AN })).toEqual({ ok: false, grund: "keine Uhrzeit" });
  });
});

describe("② les quatre états dans le moteur et dans « Meine Signale »", () => {
  const zeilen = (o) => v2MeineSignale("chefin", { an: AN, stand: () => MITTWOCH_NEIN(), jetzt: () => DI_MITTAG, leser: PLAN, ...o });
  it("clé AUS : la ligne d'hier, à l'octet (aucun état, aucun lien)", () => {
    const aus = zeilen({ zustaende: AUS, marken: () => ({ [`${D}|chefin`]: { gelesen: true } }) });
    expect(aus).toEqual(zeilen({}));
    expect(aus[0]).not.toHaveProperty("ziel");
    expect(aus[0].funktion).toBe("ohne Ton · du handelst · bis Mi 16.12., 6 Uhr");
  });
  it("AN : chaque état distinct se lit ; le lien vers le dossier de la Schicht", () => {
    const wort = (m) => zeilen({ zustaende: AN, marken: () => ({ [`${D}|chefin`]: m }) })[0];
    expect(wort({}).funktion).toBe("ohne Ton · du handelst · bis Mi 16.12., 6 Uhr · neu · Dossier im Wochenplan V2");
    expect(wort({ gelesen: true }).zustand).toBe("gelesen");
    expect(wort({ gelesen: true, uebernommen: true }).zustand).toBe("uebernommen");
    expect(wort({ ausgefuehrt: true }).zustand).toBe("ausgefuehrt");   // lire n'est pas exécuter : marques indépendantes
    const z = wort({ uebernommen: true });
    expect(z.funktion).toMatch(/ · übernommen · Dossier im Wochenplan V2$/);
    expect(z.dossierId).toBe(D);
    expect(z.ziel).toEqual({ view: "plan", anker: "v2.wochenplan.band", engagements: [OST] });
  });
  it("« Ergebnis geprüft » ferme le signal et coupe l'escalade à l'échéance", () => {
    const nachFrist = (m) => v2Signale(MITTWOCH_NEIN(), { jetzt: MI_ABEND, marken: m }).signale.find((s) => s.an.profil === "chefin");
    expect(nachFrist({}).eskalation).toBeNull();   // la chefin est elle-même l'escalade
    const el = (m) => v2Signale(MITTWOCH_NEIN(), { jetzt: MI_ABEND, marken: m }).signale;
    expect(el({}).length).toBeGreaterThan(0);
    expect(zeilen({ zustaende: AN, marken: () => ({ [`${D}|chefin`]: { ergebnisGeprueft: true } }) })).toEqual([]);
  });
  it("lien seulement au profil qui a la vue « plan » (dossier autorisé) ; sans elle, ni lieu ni lien", () => {
    const z = v2MeineSignale("chefin", { an: AN, stand: () => MITTWOCH_NEIN(), jetzt: () => DI_MITTAG, leser: OHNE_PLAN, zustaende: AN, marken: () => ({}) });
    expect(z).toHaveLength(1);
    expect(z[0]).not.toHaveProperty("ziel");
    expect(z[0].signalName).toBe("Schicht ohne Besetzung");
  });
});

describe("③ 12.2 — pas de doublon V1/V2", () => {
  it("UNE ligne par dossier et par profil ; aucune ligne V2 dans la Glocke (canal « still » seulement)", () => {
    const z = v2MeineSignale("chefin", { an: AN, stand: () => MITTWOCH_NEIN(), jetzt: () => DI_MITTAG, leser: PLAN, zustaende: AN, marken: () => ({}) });
    expect(new Set(z.map((x) => x.typ)).size).toBe(z.length);
    expect(z.every((x) => x.kanal === "still" && x.v2 === true)).toBe(true);
    const glocke = [{ id: "g1", typ: "abwesenheit_konflikt", created_at: "2026-12-15T10:00:00Z" }];
    expect(glockeMitKanal(glocke, true).map((x) => x.id)).toEqual(["g1"]);   // la Glocke ne reçoit rien de la V2
  });
  const K = { name: "Person MA-05", maId: "e05", tag: "KW51-2026", day: 2, tagIso: "2026-12-16", schichtKey: "b2:t2:p0", baustelle: "Ost", grund: "Urlaub genehmigt" };
  it("cloche V1 de l'Einsatzleitung : clé AUS → identique à l'octet (aucun id) ; AN → l'identifiant de la Schicht, sans motif", () => {
    const aus = abwesenheitNotif(K);
    expect(aus).not.toHaveProperty("id");
    expect(Object.keys(aus)).toEqual(["an", "typ", "prioritaet", "titel", "text", "ziel"]);
    _readFromFuerBank({ [V2_SIGNAL_ZUSTAENDE]: "an" });   // absenz.js lit la carte par data/backendFlag.js (comme P48)
    const an = abwesenheitNotif(K);
    expect(an.id).toBe("abwesenheit-konflikt:KW51-2026:b2:t2:p0");
    expect(an.id).not.toMatch(/urlaub|krank|genehmigt/i);                         // aucun motif dans l'identifiant
    expect({ ...an, id: undefined }).toEqual({ ...aus, id: undefined });          // le reste : la cloche d'hier
    expect(abwesenheitMaNotif(K).id).toBe("abwesenheit-konflikt-ma:KW51-2026:b2:t2:p0");   // même forme que la cloche MA
  });
  it("rattachement par IDENTIFIANT seulement ; anciennes cloches sans identifiant : non rattachées, comptées", () => {
    const g = [{ id: "abwesenheit-konflikt:KW51-2026:b2:t2:p0", typ: "abwesenheit_konflikt", text: "x" },
      { id: "nx-1-abc", typ: "abwesenheit_konflikt", text: "Ost · Mi 16.12." },                 // ancienne : même texte, pas d'identifiant
      { id: "nx-2", typ: "ma_absage" }];
    expect(glockeZuordnen(g)).toEqual({ jeEngagement: { [OST]: ["abwesenheit-konflikt:KW51-2026:b2:t2:p0"] }, ohneKennung: 1, gelesen: true });
    expect(glockeZuordnen(null)).toEqual({ jeEngagement: {}, ohneKennung: 0, gelesen: false });
    const z = (glocke) => v2MeineSignale("chefin", { an: AN, stand: () => MITTWOCH_NEIN(), jetzt: () => DI_MITTAG, leser: PLAN, zustaende: AN, marken: () => ({}), glocke: () => glocke })[0];
    expect(z(g).funktion).toMatch(/ · dieselbe Meldung wie in der Glocke$/);
    expect(z(g).glocke).toEqual(["abwesenheit-konflikt:KW51-2026:b2:t2:p0"]);
    expect(z([g[1]])).not.toHaveProperty("glocke");                                // jamais par texte
    expect(z(null)).not.toHaveProperty("glocke");                                  // Glocke non lue : rien affirmé
  });
  it("la couche SIGNALE passe la liste de la Glocke à la V2 seulement sous la clé", async () => {
    const liste = [{ id: "abwesenheit-konflikt:KW51-2026:b2:t2:p0", typ: "abwesenheit_konflikt" }];
    const repo = glockeKanalAnbringen({ list: async () => liste }, () => true);
    await repo.list({ drole: "einsatzleiter" });
    expect(v2Glocke()).toBeNull();                                                  // clé V2 AUS : rien gardé
    schalterLeserSetzen(() => ({ [V2_SIGNAL_ZUSTAENDE]: "an" }));
    await repo.list({ drole: "einsatzleiter" });
    expect(v2Glocke()).toBe(liste);
    v2GlockeMelden("pas une liste");
    expect(v2Glocke()).toBe(liste);
  });
});

describe("④ les gestes dans le dossier (Wochenplan V2)", () => {
  it("clé AUS : rien", () => {
    expect(r(h(SignalMarken, { stand: MITTWOCH_NEIN(), engagementId: OST, profil: "chefin" }))).toBe("");
  });
  it("clé AN : l'état et les quatre gestes ; une marque posée est cochée et ne se rejoue pas", async () => {
    schalterLeserSetzen(() => ({ [V2_SIGNAL_ZUSTAENDE]: "an" }));
    markenTorSetzen(tor([{ dossier_id: D, profil: "chefin", gelesen_am: "2026-12-15T10:00:00Z" }]));
    await markenLaden("chefin");
    const x = r(h(SignalMarken, { stand: MITTWOCH_NEIN(), engagementId: OST, profil: "chefin" }));
    expect(x).toContain(`data-v2-signal="${D}"`);
    expect(x).toContain('data-zustand="gelesen"');
    for (const m of ["gelesen", "uebernommen", "ausgefuehrt", "ergebnisGeprueft"]) expect(x).toContain(`data-v2-marke="${m}"`);
    expect(x).toMatch(/data-v2-marke="gelesen" data-gesetzt="ja" disabled=""/);
    expect(x).toContain("Gelesen ✓");
    expect(r(h(SignalMarken, { stand: MITTWOCH_NEIN(), engagementId: "KW51-2026|0|0", profil: "chefin" }))).toBe("");   // Schicht sans signal
  });
});

describe("⑤ gardes", () => {
  it("marken.js : pur, sans paie, sans client de base ; textes sans <select>, px, « h »", () => {
    const x = reinheit(join(process.cwd(), "src/modules/v2/anschluss/marken.js"));
    expect(x.verboten).toEqual([]);
    expect(x.dateien.filter((d) => /lohn|woche\.js|vertretungQuelle|AbwesenheitenView|supabase/.test(d))).toEqual([]);
    for (const f of ["marken.js", "SignalMarken.jsx"]) {
      const s = readFileSync(join(process.cwd(), "src/modules/v2/anschluss", f), "utf8");
      expect(s, f).not.toMatch(/<select|createElement\(["']select/);
      expect(s.replace(/\b1px\b/g, ""), f).not.toMatch(/\d(\.\d+)?px\b/);
      expect(s, f).not.toMatch(/\d\s?h\b(?![-\w])/);
    }
  });
  it("la migration est dans la liste NACH, avec son inverse", () => {
    expect(readFileSync(join(process.cwd(), "src/modules/tagesbericht/__tests__/vertretung-pglite.test.js"), "utf8")).toContain('"20261218170000_v2_signal_marken.sql"');
    expect(readFileSync(join(process.cwd(), "supabase/rollback/20261218170000_v2_signal_marken_inverse.sql"), "utf8")).toMatch(/drop table if exists public\.v2_signal_marken/);
  });
});
