// ============================================================
//  ma-audit-fix-1208 · B1 + G1 — LA PORTE D'ANTRAG DU MITARBEITER REND UN VERDICT.
//  `submit` (App.jsx) ne rendait rien : la feuille appelante ne pouvait pas savoir si la demande était partie.
//   · B1 : une Reklamation avec justificatif part avec le File BRUT → saveFile lève « Datei ist leer », le catch
//     l'avale, la feuille se ferme, la demande est perdue.
//   · G1 : un refus de la porte (`tor.ok === false`) fermait la feuille (setModal(null)).
//  ROUGE sur c7856fce90, VERT après correctif. Le texte de `submit` est exécuté tel qu'App.jsx l'écrit.
//  Données inventées.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { submitAusApp } from "./_appQuelle.js";
import { saveFile as echtesSaveFile } from "../../lib/files.js";
import * as Fix from "../../modules/ma/auditFix1208.js";
import { fehlerKlartext } from "../../lib/fehlerKlartext.js";   // INV (13.12) : le submit d'App.jsx l'appelle depuis 95d78525a8 — la vraie fonction, comme App.jsx l'importe

function welt(p = {}) {
  const d = {
    nurLesen: false, sperrHinweis: vi.fn(), toast: vi.fn(), tt: (x) => x, MA_ANSICHT_SPERRWORT: "Nur Ansicht", FIX4: () => true,   // fusion train-1208c : app:fix_tranche4_1208 AN (livrée allumée) — le refus garde la feuille ouverte
    abwesenheitDatumFehler: () => null, datumFehlerWort: (x) => String(x),
    abwesenheitUeberschneidung: () => null, ueberschneidungZeitraum: () => "", ueberschneidungWort: () => "",
    antraege: [], name: "MA-TEST", me: { id: "ma-1", name: "MA-TEST" }, viewAs: true,
    uid: () => "f-1", anhangOderOhneNetz: vi.fn(async () => ({ gespeichert: true })), saveFile: vi.fn(async (id) => id),
    antragMitMaId: (a) => a, setAntraege: vi.fn(), setModal: vi.fn(),
    abwesenheitTor: { erfassen: vi.fn(async () => ({ ok: true })) },
    vorschussHeuteSchonText: () => "", teamServer: { eingangMelden: vi.fn(async () => {}) }, EINGANG_ART: {},
    logEreignis: vi.fn(async () => {}), luAn: () => false, LU_SCHALTER: {},
    antragGlockenEmpfaenger: () => [], antragGlockenMotiv: () => "", antragGlockeAuch: () => [], antragGlockenId: (a, b) => a + ":" + b,
    KRANK_AU_OHNE_NETZ_GLOCKE: " · AU fehlt", KRANK_AU_OHNE_NETZ_TEXT: "AU ohne Netz",
    notificationsRepository: { sendeAlle: vi.fn(async () => {}) },
    wartetInSchlange: () => false, WARTET_TEXT: "wartet",
    fehlerKlartext,
    ...Fix, auditFix1208An: () => false, maAuditFix1208An: () => false,   // M3 train-1208d : import MA renommé dans App.jsx (doublon avec planung)
    ...p,
  };
  return { d, submit: submitAusApp(d) };
}

describe("B1 — la Reklamation avec justificatif", () => {
  it("le File brut (ce que la feuille envoyait) : la porte DIT l'échec au lieu de l'avaler", async () => {
    const { d, submit } = welt({ saveFile: echtesSaveFile });
    const r = await submit("reklamation", { von: "2026-10-05", bis: "2026-10-05", detail: "x", fileAtt: { name: "zettel.jpg" }, entwurfId: "a1" });
    expect(r).toEqual(expect.objectContaining({ ok: false }));
    expect(r.fehler).toMatch(/Datei ist leer/);
    expect(d.abwesenheitTor.erfassen).not.toHaveBeenCalled();
    expect(d.setModal).not.toHaveBeenCalled();
  });
  it("le fichier préparé (prepFile : name/type/data) : déposé, la demande porte son fileId, verdict ok", async () => {
    const { d, submit } = welt();
    const r = await submit("reklamation", { von: "2026-10-05", detail: "x", fileAtt: { name: "z.pdf", type: "application/pdf", data: "data:application/pdf;base64,QQ==" }, entwurfId: "a2" });
    expect(r).toEqual(expect.objectContaining({ ok: true }));
    expect(d.saveFile).toHaveBeenCalledTimes(1);
    const neu = d.abwesenheitTor.erfassen.mock.calls[0][0].neu;
    expect(neu).toMatchObject({ id: "a2", typ: "reklamation", fileId: "f-1", fname: "z.pdf" });
    expect(neu.fileAtt).toBeUndefined();
    expect(d.setModal).toHaveBeenCalledWith(null);
  });
});

describe("G1 — un échec ne ferme pas la feuille", () => {
  it("la porte refuse (tor.ok false) : pas de setModal(null), verdict { ok:false, fehler }", async () => {
    const { d, submit } = welt({ abwesenheitTor: { erfassen: vi.fn(async () => ({ ok: false })) } });
    const r = await submit("sonstige", { detail: "Hose", grund: "Hose", entwurfId: "a3" });
    expect(d.setModal).not.toHaveBeenCalled();
    expect(r).toEqual({ ok: false, fehler: "Nicht gespeichert" });
    expect(d.notificationsRepository.sendeAlle).not.toHaveBeenCalled();
  });
  it("chevauchement, date illisible, vue empruntée : verdict ok:false (la feuille reste, le mot est rendu)", async () => {
    let w = welt({ abwesenheitUeberschneidung: () => ({ von: "x" }), ueberschneidungZeitraum: () => "01.12.", ueberschneidungWort: () => "belegt" });
    expect(await w.submit("urlaub", { von: "2026-12-01" })).toEqual({ ok: false, fehler: "01.12. — belegt" });
    w = welt({ abwesenheitDatumFehler: () => "kaputt" });
    expect(await w.submit("urlaub", { von: "61005-02-20" })).toEqual({ ok: false, fehler: "kaputt" });
    w = welt({ nurLesen: true });   // la serrure n°303 reste la première ligne ; revue (réserve 5) : elle rend {ok:false}
    expect(await w.submit("urlaub", { von: "2026-12-01" })).toEqual({ ok: false });
    expect(w.d.sperrHinweis).toHaveBeenCalled();
  });
  it("succès : verdict ok:true ; un rejeu du même brouillon (déjà déposé) : ok:true, rien n'est réécrit", async () => {
    let w = welt();
    expect(await w.submit("vorschuss", { betrag: 300, entwurfId: "a4" })).toEqual(expect.objectContaining({ ok: true }));
    w = welt({ antraege: [{ id: "a5" }] });
    expect(await w.submit("vorschuss", { betrag: 300, entwurfId: "a5" })).toEqual(expect.objectContaining({ ok: true }));
    expect(w.d.abwesenheitTor.erfassen).not.toHaveBeenCalled();
  });
});
