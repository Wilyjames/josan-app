// ============================================================
//  ma-audit-fix-1208 · CONFORT 2, 3, 6, 7, 8, 9 — sous la clé ma:audit_fix_1208 (AUS = hier, à l'identique).
//   2 : les cloches bureau (submit d'App.jsx, MaAuNachreichen) portaient l'ISO « 2026-12-20 » → « 20.12.2026 ».
//   3 : le même fichier renvoyé (second essai) faisait un second binaire → saveFile { einmal: true }.
//   6 : Check-in (Anträge) : double appui = deux écritures → verrou par Schicht (comme maHeute/checkin.js).
//   7 : « Änderung beantragen » criait « Grund ist Pflicht. » avant toute saisie.
//   8 : « Meine Meldungen » triait par le NOM → la fiche (maId) d'abord.
//   9 : « Antrag zurückziehen » : après un changement d'onglet (relecture pas encore arrivée), le bouton revenait.
//  ROUGE sur c7856fce90 (clé EIN), VERT après correctif. Données inventées.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";

const schalter = new Set();
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.has(d) }));
vi.mock("../../lib/schalterKarte.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.has(d) }));
const frageSpy = vi.fn();
vi.mock("../../lib/frage.js", async (orig) => ({ ...(await orig()), frage: (...a) => frageSpy(...a) }));
const torSpy = vi.fn();
vi.mock("../../modules/abwesenheit/repository.js", async (orig) => {
  const o = await orig();
  return { ...o, abwesenheitTor: { ...o.abwesenheitTor, zurueckziehen: (...a) => torSpy(...a) }, zeilenSchreiber: () => () => true };
});
const { submitAusApp } = await import("./_appQuelle.js");
const Fix = await import("../../modules/ma/auditFix1208.js");
const { meineZeitMeldungen } = await import("../../modules/zeitMeldung/logic.js");
const { default: MaUrlaubAenderung } = await import("../../modules/abwesenheit/components/MaUrlaubAenderung.jsx");
const { default: MaAntragZurueckziehen } = await import("../../modules/abwesenheit/components/MaAntragZurueckziehen.jsx");

const EIN = () => schalter.add("ma:audit_fix_1208");
beforeEach(() => { schalter.clear(); frageSpy.mockReset(); torSpy.mockReset(); });

const R = React.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
function flach(Comp, props, st) {
  const slots = st.slots || (st.slots = []); let i = 0; const vorher = R.H;
  R.H = { useState: (init) => { const k = i++; if (!(k in slots)) slots[k] = typeof init === "function" ? init() : init; return [slots[k], (v) => { slots[k] = typeof v === "function" ? v(slots[k]) : v; }]; },
    useRef: (init) => { const k = i++; if (!(k in slots)) slots[k] = { current: init }; return slots[k]; },
    useEffect() {}, useMemo: (f) => f(), useCallback: (f) => f, useContext: (c) => c._currentValue };
  try { return Comp(props); } finally { R.H = vorher; }
}
const markup = (el) => renderToStaticMarkup(el);

function submitWelt(p = {}) {
  const d = {
    nurLesen: false, sperrHinweis: vi.fn(), toast: vi.fn(), tt: (x) => x, MA_ANSICHT_SPERRWORT: "Nur Ansicht", FIX4: () => true,   // fusion train-1208c : app:fix_tranche4_1208 AN (livrée allumée) — le refus garde la feuille ouverte
    abwesenheitDatumFehler: () => null, datumFehlerWort: String, abwesenheitUeberschneidung: () => null, ueberschneidungZeitraum: () => "", ueberschneidungWort: () => "",
    antraege: [], name: "MA-TEST", me: { id: "ma-1" }, viewAs: true, uid: () => "f-neu",
    anhangOderOhneNetz: vi.fn(async (id, f, o) => ({ gespeichert: true, ...(o && o.einmal ? { id: "f-alt" } : {}) })), saveFile: vi.fn(async (id, f, o) => (o && o.einmal ? "f-alt" : id)),
    antragMitMaId: (a) => a, setAntraege: vi.fn(), setModal: vi.fn(), abwesenheitTor: { erfassen: vi.fn(async () => ({ ok: true })) },
    vorschussHeuteSchonText: () => "", teamServer: {}, EINGANG_ART: {}, logEreignis: vi.fn(async () => {}), luAn: () => false, LU_SCHALTER: {},
    antragGlockenEmpfaenger: () => [], antragGlockenMotiv: () => "", antragGlockeAuch: () => [], antragGlockenId: (a, b) => a + b, KRANK_AU_OHNE_NETZ_GLOCKE: "", KRANK_AU_OHNE_NETZ_TEXT: "",
    notificationsRepository: { sendeAlle: vi.fn(async () => {}) }, wartetInSchlange: () => false, WARTET_TEXT: "",
    ...Fix, maAuditFix1208An: Fix.auditFix1208An, ...p,   // M3 train-1208d : import MA renommé dans App.jsx
  };
  return { d, submit: submitAusApp(d) };
}
const DATEI = { name: "n.pdf", type: "application/pdf", data: "data:application/pdf;base64,QQ==" };

describe("CONFORT 2 — un jour lisible dans les cloches du bureau", () => {
  it("clé EIN : « ab 20.12.2026 bis 23.12.2026 » ; clé AUS : l'ISO d'hier", async () => {
    EIN();
    let w = submitWelt();
    await w.submit("urlaub", { von: "2026-12-20", bis: "2026-12-23", entwurfId: "a1" });
    expect(w.d.notificationsRepository.sendeAlle.mock.calls[0][0][0].text).toContain("ab 20.12.2026 bis 23.12.2026");
    schalter.clear();
    w = submitWelt();
    await w.submit("urlaub", { von: "2026-12-20", bis: "2026-12-23", entwurfId: "a2" });
    expect(w.d.notificationsRepository.sendeAlle.mock.calls[0][0][0].text).toContain("ab 2026-12-20 bis 2026-12-23");
  });
  it("MaAuNachreichen passe par le même mot", () => {
    const src = readFileSync(new URL("../../modules/abwesenheit/components/MaAuNachreichen.jsx", import.meta.url), "utf8");
    expect(src).toContain('saveFile(fileId, vorbereitet, { einmal: true, nurIn: "state:antraege" })');   // revue (réserve 2)
    expect(src).toMatch(/glockenTag\(antrag\.von\)/);
  });
});

describe("CONFORT 3 — le même contenu n'entre qu'une fois", () => {
  it("clé EIN : saveFile { einmal } et la demande porte l'id RENDUE ; AUS : l'appel d'hier", async () => {
    EIN();
    let w = submitWelt();
    await w.submit("urlaub", { von: "2026-12-20", fileAtt: { ...DATEI }, entwurfId: "a3" });
    expect(w.d.saveFile).toHaveBeenCalledWith("f-neu", expect.any(Object), { einmal: true, nurIn: "state:antraege" });   // revue (réserve 2) : la reprise ne vise qu'une pièce déjà désignée par state:antraege
    expect(w.d.abwesenheitTor.erfassen.mock.calls[0][0].neu.fileId).toBe("f-alt");
    w = submitWelt();
    await w.submit("sonstige", { grund: "x", fileAtt: { ...DATEI }, entwurfId: "a4" });
    expect(w.d.abwesenheitTor.erfassen.mock.calls[0][0].neu.fileId).toBe("f-alt");
    expect(w.d.anhangOderOhneNetz).toHaveBeenCalledWith(expect.any(String), expect.any(Object), { einmal: true, nurIn: "state:antraege" });
    schalter.clear();
    w = submitWelt();
    await w.submit("urlaub", { von: "2026-12-20", fileAtt: { ...DATEI }, entwurfId: "a5" });
    expect(w.d.saveFile.mock.calls[0]).toHaveLength(2);
    expect(w.d.abwesenheitTor.erfassen.mock.calls[0][0].neu.fileId).toBe("f-neu");
  });
});

describe("CONFORT 6 — Check-in : un appui, une écriture", () => {
  it("« Ich bin vor Ort » (bouton et statut) passe par le verrou par Schicht (clé) ; AUS : l'appel d'hier", () => {
    const src = readFileSync(new URL("../../modules/antraege/components/MaSonstigeAntraege.jsx", import.meta.url), "utf8");
    const check = src.slice(src.indexOf("  const check = async (s) => {"), src.indexOf("  const checkRoh = async (s) => {"));
    expect(check).toMatch(/if \(!auditFix1208An\(\)\) return checkRoh\(s\);/);
    expect(check).toMatch(/if \(unterwegs\.current\.has\(s\.ref\)\) return false;/);
    expect(check).toMatch(/finally \{ unterwegs\.current\.delete\(s\.ref\); \}/);
  });
});

describe("CONFORT 7 — pas de reproche avant la saisie", () => {
  const antrag = { id: "u1", typ: "urlaub", status: "genehmigt", von: "2026-12-20", bis: "2026-12-23" };
  const props = { antrag, name: "MA", schalter: true, heute: "2026-12-08" };
  it("clé EIN : la feuille ouverte, vide, ne dit pas « Grund ist Pflicht » ; après une frappe, si", () => {
    EIN();
    const st = {}; flach(MaUrlaubAenderung, props, st);
    st.slots[0] = true;   // offen
    expect(markup(flach(MaUrlaubAenderung, props, st))).not.toContain('data-anker="ma-urlaub-aenderung-fehler"');
    const el = flach(MaUrlaubAenderung, props, st);
    el.props.children.find((c) => c && c.props && c.props.role === "group").props.onChange();
    expect(markup(flach(MaUrlaubAenderung, props, st))).toContain('data-anker="ma-urlaub-aenderung-fehler"');
  });
  it("clé AUS : comme hier", () => {
    const st = {}; flach(MaUrlaubAenderung, props, st); st.slots[0] = true;
    expect(markup(flach(MaUrlaubAenderung, props, st))).toContain('data-anker="ma-urlaub-aenderung-fehler"');
  });
});

describe("CONFORT 8 — Meine Meldungen par la fiche", () => {
  const l = [
    { id: "1", typ: "nachmeldung", name: "Test Eins", maId: "ma-1", von: "2026-10-20", erstellt: "2026-10-21" },
    { id: "2", typ: "nachmeldung", name: "Test Eins", maId: "ma-2", von: "2026-10-20", erstellt: "2026-10-21" },   // l'homonyme
    { id: "3", typ: "reklamation", name: "Ancien Nom", maId: "ma-1", von: "2026-10-05", erstellt: "2026-10-22" },  // fiche renommée
    { id: "4", typ: "reklamation", name: "Test Eins", von: "2026-10-06", erstellt: "2026-10-23" },                 // sans maId
  ];
  it("avec maId : les siennes (renommée comprise), pas l'homonyme ; sans maId : le nom (hier)", () => {
    expect(meineZeitMeldungen(l, "Test Eins", "ma-1").map((a) => a.id).sort()).toEqual(["1", "3", "4"]);
    expect(meineZeitMeldungen(l, "Test Eins").map((a) => a.id).sort()).toEqual(["1", "2", "4"]);
  });
});

describe("CONFORT 9 — le retrait tient jusqu'à la relecture", () => {
  it("clé EIN : démontée puis remontée avant la relecture, la ligne dit encore « zurückgezogen »", async () => {
    EIN(); schalter.add("abwesenheit:selbstrueckzug");
    frageSpy.mockResolvedValueOnce(true).mockResolvedValueOnce({ ok: true, text: "doch nicht" });
    torSpy.mockResolvedValue({ ok: true, unveraendert: true });
    const antrag = { id: "z9", typ: "urlaub", status: "eingereicht", von: "2026-12-20" };
    const st = {}; const el = flach(MaAntragZurueckziehen, { antrag, name: "MA" }, st);
    await el.props.onClick();
    expect(torSpy).toHaveBeenCalledTimes(1);
    expect(markup(flach(MaAntragZurueckziehen, { antrag, name: "MA" }, {}))).toContain("zurückgezogen");   // remontée, liste pas encore relue
    expect(markup(flach(MaAntragZurueckziehen, { antrag: { ...antrag, status: "zurueckgezogen" }, name: "MA" }, {}))).not.toContain("Antrag zurückziehen");
  });
});
