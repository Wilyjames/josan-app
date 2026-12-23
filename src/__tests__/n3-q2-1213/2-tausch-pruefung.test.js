// ============================================================
//  N3 · reste Q2, point 2 (13.12.2026) — LE TAUSCH VÉRIFIÉ AVANT D'ÊTRE ACCEPTÉ (clé n3:q2_reste_1213).
//  Chaque scénario reproduit d'abord le manque (clé AUS : un collègue sans la fonction, ou au Nachweis échu, reprend
//  la Schicht ; une Schicht « Einweisung Pflicht » s'accorde sans que personne ne confirme rien), puis la correction
//  (clé AN : la Zusage et le Genehmigen refusent avec leur motif ; l'Einweisung bloque jusqu'à la confirmation).
//  Monde inventé, magasin de démo (MEM), semaine écrite par la porte du plan.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import * as F from "../../data/backendFlag.js";
import { setDemo, MEM, sSet } from "../../lib/storage.js";
import { sonstigeAntraegeRepository as repo } from "../../modules/antraege/repository.js";
import { planungRepository } from "../../data/repositories/planung.js";
import { tauschPruefen, tauschSchichtLesen, tauschPruefungAn, STUFE, TEXT } from "../../modules/antraege/tauschPruefung1213.js";
import { tauschPruefungLaden, tauschGenehmigenSperre, tauschZusageSperre } from "../../modules/antraege/tauschPruefungLesen1213.js";

const TAG = "KW51";
const REF = { weekTag: TAG, block: 0, tag: 2, pi: 0, label: "Mi · Bf Talheim" };
const AN = () => F._readFromFuerBank({ "n3:q2_reste_1213": "an" });

/** Mittwoch 16.12.2026 ; Lio Fenn (t-lio) trägt die Schicht, Funktion der Zelle frei wählbar. */
function woche({ funktion = "300 SAS", zweitfunktion = "", einweisung = false } = {}) {
  return {
    tag: TAG, monday: "2026-12-14",
    blocks: [{
      titles: ["", "", "Bf Talheim", "", "", "", ""],
      days: [{}, {}, { uhrzeit: "07:00-15:00", kunde: "Kunde X", ...(einweisung ? { z: { einweisung: { pflicht: true } } } : {}) }, {}, {}, {}, {}],
      pers: [{ name: "Lio Fenn", perDay: [{}, {}, { gemeldet: "Lio Fenn", maId: "t-lio", funktion, zweitfunktion }, {}, {}, {}, {}] }],
    }],
  };
}
const STAMM = { mitarbeiter: [
  { id: "t-lio", name: "Lio Fenn", funktionen: ["300 SAS", "200 HELFER"] },
  { id: "t-ole", name: "Ole Brandt", funktionen: ["200 HELFER"] },          // Helfer seul
  { id: "t-ina", name: "Ina Kessler", funktionen: ["300 SAS", "250 BAE"] },   // qualifiée
] };

const LEER = { dokumentTypen: [], maDokumente: [] };
async function welt({ funktion, zweitfunktion, einweisung, qualis = [], vw = LEER } = {}) {
  await planungRepository.writeWeek(TAG, woche({ funktion, zweitfunktion, einweisung }));
  await sSet("app:stammdaten", STAMM);
  await sSet("state:verwaltung", { ...vw, maFunktionen: {} });
  await sSet("state:qualis", qualis);
}
const stellen = (ziel) => repo.antragStellen({ typ: "tausch", name: "Lio Fenn", mitarbeiterId: "t-lio",
  zielMitarbeiterId: ziel, grund: "Familienfeier", schichtRef: REF });
const lesen = async (id) => (await repo.uebersicht()).antraege.find((x) => x.id === id);

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; F._readFromFuerBank({}); });
afterEach(() => { F._readFromFuerBank({}); setDemo(false); });

describe("(a) la fonction de la case", () => {
  it("AUS — le manque : un Helfer reprend une Schicht SAS, Zusage et Genehmigen passent", async () => {
    await welt();
    expect(tauschPruefungAn()).toBe(false);
    const a = await stellen("t-ole");
    await repo.tauschKollegeAntwort({ id: a.id, mitarbeiterId: "t-ole", antwort: "ja" });
    const g = await repo.antragBearbeiten({ id: a.id, status: "genehmigt", bearbeitetVon: "einsatzleiter" });
    expect(g.status).toBe("genehmigt");
  });

  it("AN — la Zusage est refusée avec son motif ; rien n'est écrit", async () => {
    await welt(); AN();
    const a = await stellen("t-ole");
    await expect(repo.tauschKollegeAntwort({ id: a.id, mitarbeiterId: "t-ole", antwort: "ja" }))
      .rejects.toThrow(/Ole Brandt hat die Funktion „300 SAS“ nicht/);
    expect((await lesen(a.id)).status).toBe("kollege");
    // une Absage reste possible : ce n'est pas une décision
    const n = await repo.tauschKollegeAntwort({ id: a.id, mitarbeiterId: "t-ole", antwort: "nein", grund: "Keine SAS-Qualifikation" });
    expect(n.status).toBe("abgelehnt");
  });

  it("AN — une Zusage d'hier (clé AUS) ne s'accorde pas aujourd'hui : Genehmigen refuse", async () => {
    await welt();
    const a = await stellen("t-ole");
    await repo.tauschKollegeAntwort({ id: a.id, mitarbeiterId: "t-ole", antwort: "ja" });
    AN();
    await expect(repo.antragBearbeiten({ id: a.id, status: "genehmigt", bearbeitetVon: "einsatzleiter" }))
      .rejects.toThrow(/hat die Funktion „300 SAS“ nicht/);
    expect((await lesen(a.id)).status).toBe("beantragt");
  });

  it("AN — la collègue qualifiée passe les deux portes", async () => {
    await welt(); AN();
    const a = await stellen("t-ina");
    await repo.tauschKollegeAntwort({ id: a.id, mitarbeiterId: "t-ina", antwort: "ja" });
    const g = await repo.antragBearbeiten({ id: a.id, status: "genehmigt", bearbeitetVon: "einsatzleiter" });
    expect(g.status).toBe("genehmigt");
    expect(g.einweisungBestaetigt).toBeUndefined();
  });

  it("AN — une paire (SAS/BAE) se juge par ses deux fonctions ; la Zuordnung de la Verwaltung prime sur la fiche", async () => {
    await welt({ funktion: "300 SAS", zweitfunktion: "250 BAE" }); AN();
    await sSet("state:verwaltung", { ...LEER, maFunktionen: { "t-ina": ["300 SAS"] } });   // la Verwaltung lui a retiré BAE
    const a = await stellen("t-ina");
    await expect(repo.tauschKollegeAntwort({ id: a.id, mitarbeiterId: "t-ina", antwort: "ja" }))
      .rejects.toThrow(/„250 BAE“ nicht/);
  });
});

describe("(b) le Nachweis échu le jour de la Schicht", () => {
  const ABGELAUFEN = [{ maId: "t-ina", name: "Ersthelfer", ablauf: "2026-12-10" }];
  it("AUS — le manque : Zusage et Genehmigen passent malgré le Schein échu le 10.12", async () => {
    await welt({ qualis: ABGELAUFEN });
    const a = await stellen("t-ina");
    await repo.tauschKollegeAntwort({ id: a.id, mitarbeiterId: "t-ina", antwort: "ja" });
    expect((await repo.antragBearbeiten({ id: a.id, status: "genehmigt", bearbeitetVon: "einsatzleiter" })).status).toBe("genehmigt");
  });
  // 23.12.2026, ordre du Chef : le papier ne refuse que si la Sperre est activée pour CE papier et CETTE fonction.
  const SPERRE = (fn, ablaufAm) => ({ dokumentTypen: [{ id: "t-eh", name: "Ersthelfer", kategorie: "schein", voraussetzungFuerFunktionen: fn }],
    maDokumente: [{ id: "d", mitarbeiterId: "t-ina", typId: "t-eh", ablaufAm, pruefung: { status: "geprueft" } }] });
  it("AN, sans Sperre — un rappel : la Zusage passe, la pièce est nommée, « kein Sperrgrund »", async () => {
    await welt({ qualis: ABGELAUFEN, vw: SPERRE([], "2026-12-10") }); AN();
    const a = await stellen("t-ina");
    const u = await tauschPruefungLaden(a);
    expect(u.sperren).toEqual([]);
    expect(u.hinweise.join(" ")).toContain("abgelaufen: Ersthelfer — Verwaltung kümmert sich, kein Sperrgrund");
    expect((await repo.tauschKollegeAntwort({ id: a.id, mitarbeiterId: "t-ina", antwort: "ja" })).status).toBe("beantragt");
  });
  it("AN, Sperre pour une AUTRE fonction : pas de refus", async () => {
    await welt({ vw: SPERRE(["150"], "2026-12-10") }); AN();
    const a = await stellen("t-ina");
    expect((await repo.tauschKollegeAntwort({ id: a.id, mitarbeiterId: "t-ina", antwort: "ja" })).status).toBe("beantragt");
  });
  it("AN, Sperre activée pour 300 SAS — refusé, la pièce et le jour nommés ; valable ce jour-là : accepté", async () => {
    await welt({ vw: SPERRE(["300"], "2026-12-10") }); AN();
    const a = await stellen("t-ina");
    await expect(repo.tauschKollegeAntwort({ id: a.id, mitarbeiterId: "t-ina", antwort: "ja" }))
      .rejects.toThrow("Ina Kessler ist am 16.12.2026 gesperrt: Ersthelfer abgelaufen am 10.12.2026 — die Sperre dafür ist eingeschaltet");
    await sSet("state:verwaltung", { ...SPERRE(["300"], "2026-12-17"), maFunktionen: {} });
    expect((await repo.tauschKollegeAntwort({ id: a.id, mitarbeiterId: "t-ina", antwort: "ja" })).status).toBe("beantragt");
  });
  it("AN — par identifiant : le Schein d'un homonyme (autre id) ne bloque pas", async () => {
    await welt({ qualis: [{ maId: "ina-kessler", name: "Ersthelfer", ablauf: "2026-12-01" }] }); AN();
    const a = await stellen("t-ina");
    expect((await repo.tauschKollegeAntwort({ id: a.id, mitarbeiterId: "t-ina", antwort: "ja" })).status).toBe("beantragt");
  });
});

describe("(c) l'Einweisung Pflicht se confirme", () => {
  it("AUS — le manque : la Schicht « Einweisung Pflicht » s'accorde sans confirmation", async () => {
    await welt({ einweisung: true });
    const a = await stellen("t-ina");
    await repo.tauschKollegeAntwort({ id: a.id, mitarbeiterId: "t-ina", antwort: "ja" });
    const g = await repo.antragBearbeiten({ id: a.id, status: "genehmigt", bearbeitetVon: "einsatzleiter", einweisungBestaetigt: true });
    expect(g.status).toBe("genehmigt");
    expect(g.einweisungBestaetigt, "AUS : rien de neuf n'est écrit").toBeUndefined();
  });
  it("AN — la Zusage passe, Genehmigen bloque jusqu'à la confirmation, qui reste sur l'Antrag", async () => {
    await welt({ einweisung: true }); AN();
    const a = await stellen("t-ina");
    expect((await repo.tauschKollegeAntwort({ id: a.id, mitarbeiterId: "t-ina", antwort: "ja" })).status).toBe("beantragt");
    await expect(repo.antragBearbeiten({ id: a.id, status: "genehmigt", bearbeitetVon: "einsatzleiter" }))
      .rejects.toThrow(TEXT.sperreGenehmigen);
    const g = await repo.antragBearbeiten({ id: a.id, status: "genehmigt", bearbeitetVon: "einsatzleiter", einweisungBestaetigt: true });
    expect(g.status).toBe("genehmigt");
    expect(g.einweisungBestaetigt).toMatchObject({ von: "einsatzleiter" });
    expect(typeof g.einweisungBestaetigt.am).toBe("string");
  });
  it("AN — la confirmation ne lève pas une Sperre (a)", async () => {
    await welt({ einweisung: true });
    const a = await stellen("t-ole");
    await repo.tauschKollegeAntwort({ id: a.id, mitarbeiterId: "t-ole", antwort: "ja" });
    AN();
    await expect(repo.antragBearbeiten({ id: a.id, status: "genehmigt", bearbeitetVon: "einsatzleiter", einweisungBestaetigt: true }))
      .rejects.toThrow(/hat die Funktion/);
  });
});

describe("« nicht prüfbar » — jamais un faux OK, jamais un faux refus", () => {
  it("case sans fonction (le plan efface une écriture sans code) : la porte laisse passer, le verdict le dit", async () => {
    await welt({ funktion: "XYZ Sonderposten" }); AN();
    const a = await stellen("t-ole");
    const p = await tauschPruefungLaden(a);
    expect(p.ok).toBe(false);
    expect(p.stufe).toBe(STUFE.NICHT_PRUEFBAR);
    expect(p.hinweise).toContain(TEXT.keineFunktion);
    expect((await repo.tauschKollegeAntwort({ id: a.id, mitarbeiterId: "t-ole", antwort: "ja" })).status).toBe("beantragt");
  });
  it("fonction inconnue du catalogue (écriture brute) : nicht prüfbar, aucune Sperre", () => {
    const p = tauschPruefen({ antrag: { zielMitarbeiterId: "t-ole", schichtRef: REF },
      schicht: { gefunden: true, funktion: "XYZ Sonderposten", zweitfunktion: "", datum: "2026-12-16" }, stammdaten: STAMM, qualis: [], dokumente: LEER });
    expect(p.stufe).toBe(STUFE.NICHT_PRUEFBAR);
    expect(p.hinweise.join(" ")).toContain("„XYZ Sonderposten“ ist im Katalog unbekannt");
    expect(p.sperren).toEqual([]);
  });
  it("personne absente des Stammdaten, Stammdaten et Nachweise non lus, plan illisible", () => {
    const schicht = tauschSchichtLesen(woche(), REF, null);
    const a = { zielMitarbeiterId: "t-fremd", zielName: "Max Fremd", schichtRef: REF };
    const p1 = tauschPruefen({ antrag: a, schicht, stammdaten: STAMM, qualis: [], dokumente: LEER });
    expect(p1.stufe).toBe(STUFE.NICHT_PRUEFBAR);
    expect(p1.hinweise).toContain(TEXT.personUnbekannt);
    const p2 = tauschPruefen({ antrag: { ...a, zielMitarbeiterId: "t-ina" }, schicht, stammdaten: null, qualis: null });
    expect(p2.ok).toBe(false);
    expect(p2.hinweise).toEqual(expect.arrayContaining([TEXT.stammdatenUngelesen, TEXT.qualisUngelesen]));
    const p3 = tauschPruefen({ antrag: a, schicht: { gefunden: false }, stammdaten: STAMM, qualis: [], dokumente: LEER });
    expect(p3.hinweise).toEqual([TEXT.planUnlesbar]);
    expect(p3.sperren).toEqual([]);
  });
  it("liste de fonctions vide : Schicht Helfer = OK (lecture de la maison), Schicht SAS = nicht prüfbar", () => {
    const sd = { mitarbeiter: [{ id: "t-neu", name: "Neu Mann", funktionen: [] }] };
    const a = { zielMitarbeiterId: "t-neu", schichtRef: REF };
    expect(tauschPruefen({ antrag: a, schicht: tauschSchichtLesen(woche({ funktion: "200 HELFER" }), REF), stammdaten: sd, qualis: [], dokumente: LEER }).stufe).toBe(STUFE.OK);
    const p = tauschPruefen({ antrag: a, schicht: tauschSchichtLesen(woche(), REF), stammdaten: sd, qualis: [], dokumente: LEER });
    expect(p.stufe).toBe(STUFE.NICHT_PRUEFBAR);
    expect(p.sperren).toEqual([]);
  });
});

describe("AUS = hier, à l'octet", () => {
  it("les gardes ne lisent rien sous AUS", async () => {
    const leser = { lage: vi.fn(), stammdaten: vi.fn(), verwaltung: vi.fn(), qualis: vi.fn() };
    expect(await tauschZusageSperre({ schichtRef: REF }, { leser })).toBeNull();
    expect(await tauschGenehmigenSperre({ schichtRef: REF }, { leser })).toBeNull();
    for (const f of Object.values(leser)) expect(f).not.toHaveBeenCalled();
    F._readFromFuerBank({ "n3:q2_reste_1213": "ein" });
    expect(tauschPruefungAn(), "seul « an » allume").toBe(false);
  });
});
