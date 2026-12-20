// Concept 12.1 l. 897 (12-14) · lot c3/v2-abschluss-ln-1220 — clé concept:v2_abschluss_ln_1220 (AUS : à l'octet).
// « LN rejeté ou incomplet » → le dossier ne se clôt que sur « une version recevable et prise en compte par le destinataire habilité ».
// La référence « avant » est calculée ici, à l'exécution (appel sans la clé / sans l'argument neuf) ; rien de figé.
import { describe, it, expect, afterEach, vi } from "vitest";
import { echtStand } from "../../anschluss/__tests__/_echtWelt.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { v2Signale, meineV2Signale } from "../../anschluss/signale.js";
import { abschlussStand, abschlussLnAn, lnAbschluss, lnDossier, lnAnnahme, datumText, V2_ABSCHLUSS_LN_SCHALTER, V2_AUDIT_12_SCHALTER } from "../audit12.js";
import { V2_AUDIT_TERRAIN } from "../audit1218.js";

afterEach(() => { schalterLeserSetzen(null); vi.unstubAllGlobals(); });
const min = (iso) => Math.floor(Date.parse(iso) / 60000);
const JETZT = min("2026-12-15T11:00:00Z");
const AN = { [V2_ABSCHLUSS_LN_SCHALTER]: "an" };
const LN_FAKT = { id: "ereignis:ln_abgelehnt:ln:abc123", quelle: "ereignis", herkunft: "ln_abgelehnt", objekt_art: "ln", objekt_ref: "abc123", frist: null, offen: true };
const lnD = { id: "dossier:ln:abc123", quelle: "ln:abc123", ursachen: [{ ereignis: LN_FAKT.id, typ: "ln_abgelehnt" }], engagements: [], reagieren: ["lnb", "qm"] };
const andererD = { id: "dossier:schicht:x", quelle: "schicht:x", ursachen: [{ ereignis: "e", typ: "nicht_verfuegbar" }], engagements: ["x"], reagieren: ["einsatzleiter"] };
const ANGENOMMEN = { status: "akzeptiert", version: 2, geprueft_von: "00000000-0000-4000-8000-000000000001", geprueft_am: "2026-12-16T09:30:00Z" };
const geprueft = (d) => { const h = abschlussStand(d, {}).handeln; return { [`${d.id}|${h}`]: { ergebnisGeprueft: true } }; };

describe("Abschluss LN · la clé", () => {
  it("absente, « aus », carte illisible → AUS ; « an » → AN", () => {
    for (const k of [null, undefined, {}, { [V2_ABSCHLUSS_LN_SCHALTER]: "aus" }, { [V2_ABSCHLUSS_LN_SCHALTER]: true }, "an"]) expect(abschlussLnAn(k)).toBe(false);
    expect(abschlussLnAn(AN)).toBe(true);
  });
});

describe("Abschluss LN · clé AUS = octet (calcul pur)", () => {
  it("abschlussStand : sans 3e argument = avec carte AUS (et pièces fournies) — dossier LN et autre dossier, marques ou non", () => {
    for (const d of [lnD, andererD]) for (const m of [{}, geprueft(d)]) {
      const vorher = JSON.stringify(abschlussStand(d, m));
      for (const karte of [null, {}, { [V2_ABSCHLUSS_LN_SCHALTER]: "aus" }]) {
        expect(JSON.stringify(abschlussStand(d, m, { karte }))).toBe(vorher);
        expect(JSON.stringify(abschlussStand(d, m, { karte, lnAnnahmen: { [d.quelle]: ANGENOMMEN } }))).toBe(vorher);
      }
    }
  });
  it("v2Signale (état réel du banc + fait LN du serveur) : carte sans la clé → objet identique à l'appel d'avant, aucun champ lnAbschluss", () => {
    schalterLeserSetzen(() => ({ [V2_AUDIT_TERRAIN]: "an" }));
    for (const basis of [{}, { [V2_AUDIT_12_SCHALTER]: "an" }]) {
      const vorher = JSON.stringify(v2Signale(echtStand(), { jetzt: JETZT, heute: "2026-12-15", fakten: [LN_FAKT], karte: basis }));
      const nachher = v2Signale(echtStand(), { jetzt: JETZT, heute: "2026-12-15", fakten: [LN_FAKT], karte: { ...basis, [V2_ABSCHLUSS_LN_SCHALTER]: "aus" }, lnAnnahmen: { "ln:abc123": ANGENOMMEN } });
      expect(JSON.stringify(nachher)).toBe(vorher);
      expect("lnAbschluss" in nachher).toBe(false);
    }
  });
  it("meineV2Signale : entrée sans lnAbschluss → lignes d'avant, un signal « Ergebnis geprüft » reste masqué", () => {
    const s = { id: "signal:dossier:ln:abc123|lnb", an: { profil: "lnb" }, dossierId: lnD.id, handeln: "du", bis: null, wichtig: false, anzahl: 1, kanal: "normal", eskalation: null, zustand: "ergebnis_geprueft" };
    expect(meineV2Signale({ signale: [s], dossiers: [lnD], baustelle: {} }, "lnb", {})).toEqual([]);
  });
});

describe("Abschluss LN · règle pure (lnAnnahme)", () => {
  it("non lue → « nicht gelesen », jamais acceptée", () => {
    for (const z of [null, undefined, {}, { status: 3 }, "akzeptiert"]) expect(lnAnnahme(z)).toEqual({ gelesen: false, angenommen: false, text: "Annahme beim berechtigten Empfänger: nicht gelesen" });
  });
  it("acceptée, contrôleur nommé, date lue → recevable et prise en compte ; date TT.MM.JJJJ ; aucune personne affichée", () => {
    const a = lnAnnahme(ANGENOMMEN);
    expect(a).toEqual({ gelesen: true, angenommen: true, text: "Annehmbare Fassung (Version 2) vom berechtigten Empfänger angenommen am 16.12.2026" });
    expect(a.text).not.toContain(ANGENOMMEN.geprueft_von);
  });
  it("acceptée sans contrôleur ou sans date lue → pas close, « nicht gelesen »", () => {
    expect(lnAnnahme({ ...ANGENOMMEN, geprueft_von: null })).toEqual({ gelesen: false, angenommen: false, text: "Angenommen, aber berechtigter Empfänger: nicht gelesen" });
    expect(lnAnnahme({ ...ANGENOMMEN, geprueft_am: "" })).toEqual({ gelesen: false, angenommen: false, text: "Angenommen, aber Datum der Annahme: nicht gelesen" });
  });
  it("date : jour de Berlin, TT.MM.JJJJ (23:30Z le 31.12 = 01.01 à Berlin) ; illisible → null", () => {
    expect(datumText("2026-12-31T23:30:00Z")).toBe("01.01.2027");
    expect(datumText("2026-06-15T21:59:00Z")).toBe("15.06.2026");
    for (const x of [null, "", "kein Datum", 5]) expect(datumText(x)).toBeNull();
  });
  it("eingereicht / abgelehnt / angefordert → pas close ; version refusée donnée → seule une version plus récente compte", () => {
    expect(lnAnnahme({ status: "eingereicht", version: 2 }).text).toBe("Neue Fassung eingereicht, Annahme beim berechtigten Empfänger offen");
    expect(lnAnnahme({ status: "abgelehnt", version: 1 }).text).toBe("Noch abgelehnt, keine annehmbare Fassung");
    expect(lnAnnahme({ status: "angefordert" }).text).toBe("Neue Fassung angefordert, noch nicht eingereicht");
    for (const st of ["eingereicht", "abgelehnt", "angefordert"]) expect(lnAnnahme({ status: st }).angenommen).toBe(false);
    expect(lnAnnahme(ANGENOMMEN, { abgelehntVersion: 2 })).toEqual({ gelesen: true, angenommen: false, text: "Noch keine neue Fassung nach der Ablehnung" });
    expect(lnAnnahme({ ...ANGENOMMEN, version: null }, { abgelehntVersion: 1 })).toEqual({ gelesen: false, angenommen: false, text: "Version nach der Ablehnung: nicht gelesen" });
    expect(lnAnnahme(ANGENOMMEN, { abgelehntVersion: 1 }).angenommen).toBe(true);
  });
});

describe("Abschluss LN · clé AN", () => {
  it("dossier LN : « Ergebnis geprüft » seul ne clôt pas ; pièce non lue → offen + « nicht gelesen »", () => {
    expect(lnDossier(lnD)).toBe(true);
    expect(lnDossier(andererD)).toBe(false);
    const s = abschlussStand(lnD, geprueft(lnD), { karte: AN });
    expect(s.stand).toBe("offen");
    expect(s.ln).toEqual({ gelesen: false, zu: false, text: "Annahme beim berechtigten Empfänger: nicht gelesen" });
    expect(s.text).toBe("Offen bis: Annehmbare Version beim berechtigten Empfänger angekommen · Annahme beim berechtigten Empfänger: nicht gelesen");
  });
  it("pièce acceptée lue + « Ergebnis geprüft » → abgeschlossen ; pièce acceptée sans la marque → offen", () => {
    const lnAnnahmen = { "ln:abc123": ANGENOMMEN };
    expect(abschlussStand(lnD, geprueft(lnD), { karte: AN, lnAnnahmen }).stand).toBe("abgeschlossen");
    expect(abschlussStand(lnD, geprueft(lnD), { karte: AN, lnAnnahmen }).text).toBe("Ergebnis geprüft · Annehmbare Fassung (Version 2) vom berechtigten Empfänger angenommen am 16.12.2026");
    expect(abschlussStand(lnD, {}, { karte: AN, lnAnnahmen }).stand).toBe("offen");
    expect(abschlussStand(lnD, geprueft(lnD), { karte: AN, lnAnnahmen: { "ln:autre": ANGENOMMEN } }).stand).toBe("offen");   // pièce d'un autre fait : pas la sienne
  });
  it("un dossier sans LN refusé : identique à AUS", () => {
    for (const m of [{}, geprueft(andererD)]) expect(JSON.stringify(abschlussStand(andererD, m, { karte: AN, lnAnnahmen: { "schicht:x": ANGENOMMEN } }))).toBe(JSON.stringify(abschlussStand(andererD, m)));
    expect(lnAbschluss(andererD, {})).toBeNull();
  });
  it("de bout en bout (état réel du banc + fait LN du serveur) : lnAbschluss « nicht gelesen » sans source ; aucune écriture", () => {
    const f = vi.fn(() => { throw new Error("aucun appel réseau attendu"); });
    vi.stubGlobal("fetch", f);
    schalterLeserSetzen(() => ({ [V2_AUDIT_TERRAIN]: "an" }));
    const r = v2Signale(echtStand(), { jetzt: JETZT, heute: "2026-12-15", fakten: [LN_FAKT], karte: { [V2_AUDIT_12_SCHALTER]: "an", ...AN } });
    expect(r.lnAbschluss).toEqual({ "dossier:ln:abc123": { dossierId: "dossier:ln:abc123", zu: false, gelesen: false, text: "Annahme beim berechtigten Empfänger: nicht gelesen" } });
    expect(r.abschluss.find((a) => a.dossierId === "dossier:ln:abc123").stand).toBe("offen");
    for (const a of r.abschluss.filter((x) => x.dossierId !== "dossier:ln:abc123")) expect(a.ln).toBeUndefined();
    expect(f).not.toHaveBeenCalled();
  });
  it("Meine Signale : un signal LN « Ergebnis geprüft » reste à l'écran tant que la pièce n'est pas lue acceptée", () => {
    const s = { id: "signal:dossier:ln:abc123|lnb", an: { profil: "lnb" }, dossierId: lnD.id, handeln: "du", bis: null, wichtig: false, anzahl: 1, kanal: "normal", eskalation: null, zustand: "ergebnis_geprueft" };
    const offen = { [lnD.id]: lnAbschluss(lnD, {}) };
    const z = meineV2Signale({ signale: [s], dossiers: [lnD], baustelle: {}, lnAbschluss: offen }, "lnb", {});
    expect(z.length).toBe(1);
    expect(z[0].funktion).toBe("ohne Ton · du handelst · bis ohne Frist · nicht abgeschlossen: Annahme beim berechtigten Empfänger: nicht gelesen");
    expect(z[0].kanal).toBe("still");
    const zu = { [lnD.id]: lnAbschluss(lnD, { lnAnnahmen: { "ln:abc123": ANGENOMMEN } }) };
    expect(meineV2Signale({ signale: [s], dossiers: [lnD], baustelle: {}, lnAbschluss: zu }, "lnb", {})).toEqual([]);
    const neu = meineV2Signale({ signale: [{ ...s, zustand: "neu" }], dossiers: [lnD], baustelle: {}, lnAbschluss: zu }, "lnb", {});
    expect(neu[0].funktion).toBe("ohne Ton · du handelst · bis ohne Frist · Annehmbare Fassung (Version 2) vom berechtigten Empfänger angenommen am 16.12.2026");
    expect(meineV2Signale({ signale: [s], dossiers: [lnD], baustelle: {}, lnAbschluss: offen }, "qm", {})).toEqual([]);   // un autre profil : rien
    expect(JSON.stringify(z.map((x) => [x.signalName, x.funktion]))).not.toMatch(/00000000-|€|abc123/);   // texte visible : aucun id, aucune personne, aucun montant
  });
});
