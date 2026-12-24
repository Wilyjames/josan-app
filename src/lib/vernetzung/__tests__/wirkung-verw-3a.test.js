// ============================================================
//  VERNETZUNG V6.verw.3a (17.12.2026) — Verwaltung, Dokumente et Nachweise (wirkung/verwVerwaltungDok.js) :
//   ① 46 gestes (46 pas du catalogue, 8 Abläufe), 5 déclencheurs ; 41 à 1, 5 à 3 ; ids uniques
//   ② échéance franchie sans demande ouverte → anfordern ; pièce neuve sans écart → geprüft ; le médical jamais touché
//   ③ exemplaire remplacé par un geprüft → archive (Rückgängig) ; type inutilisé → corbeille ; corbeille > 90 jours → purge
//   ④ données de personnes : aucun brouillon ne porte un nom ni une note
//  Données inventées. Rejoué en UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
const R = vi.hoisted(() => ({ stamm: null, vw: null, glocken: [], rufe: [] }));
vi.mock("../../storage.js", async (orig) => ({ ...(await orig()), sGet: async (k, d) => (k === "app:stammdaten" ? R.stamm : d) }));
vi.mock("../../../modules/verwaltung/repository.js", () => ({ verwaltungRepository: {
  uebersicht: async () => R.vw,
  dokumentAnfordern: async (a) => { R.rufe.push(["anfordern", a.mitarbeiterId, a.typId]); return { angefordert: true }; },
  dokumentPruefen: async (a) => { R.rufe.push(["pruefen", a.id, a.status]); return { ok: true }; },
  dokumentLoeschen: async (id, o) => { R.rufe.push(["loeschen", id, !!o.grund]); return { ok: true }; },
  dokumentWiederherstellen: async (a) => { R.rufe.push(["wiederherstellen", a.id]); return { ok: true }; },
  dokumentTypLoeschen: async (id) => { R.rufe.push(["typLoeschen", id]); return { ok: true }; },
  dokumentTypWiederherstellen: async (a) => { R.rufe.push(["typWiederherstellen", a.id]); return { ok: true }; },
  dokumentTypEndgueltigLoeschen: async (a) => { R.rufe.push(["typPurge", a.id]); return { ok: true }; },
} }));
vi.mock("../../../data/repositories/auditMappe.js", () => ({ auditMappeRepository: { liste: async () => [] } }));
vi.mock("../../../modules/kraftstoff/repository.js", () => ({ kraftstoffRepository: { leitstand: async () => ({ anfragen: [] }) } }));
vi.mock("../../../modules/audit/nachfassenRepository.js", () => ({ nachfassenRepository: { regardJe: async () => ({}) }, nachfassGlockeLaeuten: async () => false }));
vi.mock("../../../modules/arbeitsunfall/repository.js", () => ({ arbeitsunfallRepository: { eigene: async () => [], verbandbuch: async () => [] } }));
vi.mock("../../../modules/dateien/repository.js", () => ({ dateienRepository: { fotosList: async () => ({}), statusList: async () => ({}) } }));
vi.mock("../../dokument/ablage.js", () => ({ dokumentAblage: { liste: async () => [] } }));
vi.mock("../../../modules/datencenter/repository.js", () => ({ datencenterRepository: { quellen: async () => null } }));
vi.mock("../../../modules/datencenter/registerRepository.js", () => ({ registerRepository: { zeiger: async () => [] } }));
vi.mock("../../../modules/datencenter/zurueckRepository.js", () => ({ reportLesen: async () => ({ report: {} }) }));
vi.mock("../../../modules/notifications/repository.js", () => ({ notificationsRepository: { meldungenVomTyp: async () => R.glocken } }));
vi.mock("../../audit/nichtkonformitaeten.js", async (orig) => ({ ...(await orig()), nichtkonformitaetenRepository: { liste: async () => [] } }));
import { VERNETZUNG_SCHALTER } from "../stufe.js";
import { vernetzungLeserKarteSetzen, AUSFUEHRER_SCHALTER } from "../leser.js";
import { wirkungKarteSetzen, wirkungLaden, vernetzungLauf, wirkungSchalter, ausloeserAlle, _bancLaufLeeren } from "../lauf.js";
import { gesteVon, gesteDeckel, gesteGrenzeText, _bancGestenLeeren } from "../gesten.js";
import { autopilotLeserSetzen, autopilotStufenSetzen } from "../../autopilot/autopilot.js";
import { jaSagen, rueckgaengigMachen } from "../ausfuehren.js";
import { VERW_VERWALTUNG_DOK_GESTEN, VERW_VERWALTUNG_DOK_AUSLOESER } from "../wirkung/verwVerwaltungDok.js";

const ALLE = [VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER, wirkungSchalter("verw")];
const karte = (keys) => { const f = (k) => keys.includes(k); vernetzungLeserKarteSetzen(f); wirkungKarteSetzen(f); };
const autopilot = (n) => { autopilotLeserSetzen((k) => ["zwilling:autopilot_1214", "autopilot:verw_1214"].includes(k)); autopilotStufenSetzen({ verw: n }); };
const JETZT = new Date("2026-12-17T10:00:00Z");
const finden = async (id, jetzt = JETZT) => VERW_VERWALTUNG_DOK_AUSLOESER.find((a) => a.id === id).finden(new Map(), jetzt);
const MA = (id, x = {}) => ({ id, name: "Max Beispiel", aktiv: true, ...x });
const TYP = (id, x = {}) => ({ id, name: "Staplerschein", kategorie: "qualifikation", warnungTage: [30, 7], pflicht: false, ...x });
const DOK = (id, x = {}) => ({ id, mitarbeiterId: "m1", typId: "t1", ausgestelltAm: "2024-01-01", ablaufAm: "2027-06-30", dateiId: "f-" + id, notiz: "Notiz Beispiel", createdAt: "2026-12-01T08:00:00Z", ...x });
const VERBOTEN = /Beispiel|Staplerschein|Notiz/;

function server() {
  const db = new Map(); let n = 0;
  const schritt = (id, von, nach, extra = {}) => { const a = db.get(id); if (!a || !von.includes(a.status)) return { fehler: true, code: "22023" }; Object.assign(a, { status: nach }, extra); return { ...a }; };
  return { db,
    anlegen: vi.fn(async (a) => { const da = [...db.values()].find((x) => x.schluessel === a.p_schluessel); if (da) return { ...da };
      n += 1; const z = { id: `a${n}`, schluessel: a.p_schluessel, geste: a.p_geste, ablauf: a.p_ablauf, entwurf: a.p_entwurf, stufe: a.p_stufe, status: { 2: "vorschlag", 3: "wartet_ja", 4: "einspruch_frist" }[a.p_stufe] }; db.set(z.id, z); return { ...z }; }),
    lesen: vi.fn(async (a = {}) => [...db.values()].filter((x) => !a.p_status || a.p_status.includes(x.status)).map((x) => ({ ...x }))),
    ja: async ({ p_id }) => schritt(p_id, ["wartet_ja"], "faellig"),
    nein: async ({ p_id }) => schritt(p_id, ["vorschlag", "wartet_ja", "einspruch_frist"], "abgelehnt"),
    erledigt: async ({ p_id, p_ok, p_ergebnis }) => schritt(p_id, ["faellig"], p_ok ? "ausgefuehrt" : "fehler", { ergebnis: p_ergebnis }),
    rueckgaengig: async ({ p_id }) => schritt(p_id, ["ausgefuehrt"], "rueckgaengig"),
    tick: () => { for (const a of db.values()) if (a.status === "einspruch_frist") a.status = "faellig"; } };
}
beforeEach(() => { R.stamm = { mitarbeiter: [MA("m1"), MA("m2"), MA("m3", { austritt: "2026-11-30" })] }; R.vw = { dokumentTypen: [], maDokumente: [] }; R.glocken = []; R.rufe = [];
  _bancLaufLeeren(); _bancGestenLeeren(); vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT); });
afterEach(() => { vi.useRealTimers(); karte([]); vernetzungLeserKarteSetzen(null); wirkungKarteSetzen(null); autopilotLeserSetzen(null); autopilotStufenSetzen(null); });

describe("V6.verw.3a · ① gestes et plafonds", () => {
  it("46 gestes sur 8 Abläufe, ids uniques ; 5 déclencheurs ; V6.reprise et 24.12 : 34 à 1, 6 à 3, 6 à 4", async () => {
    karte(ALLE); await wirkungLaden();
    expect(VERW_VERWALTUNG_DOK_GESTEN.length).toBe(46);
    expect(new Set(VERW_VERWALTUNG_DOK_GESTEN.map((g) => g.id)).size).toBe(46);
    expect(new Set(VERW_VERWALTUNG_DOK_GESTEN.map((g) => g.ablauf)).size).toBe(8);
    expect(ausloeserAlle().filter((a) => VERW_VERWALTUNG_DOK_AUSLOESER.some((b) => b.id === a.id)).length).toBe(5);
    const d = VERW_VERWALTUNG_DOK_GESTEN.map((g) => gesteDeckel(gesteVon(g.id), {}));
    expect([d.filter((x) => x === 1).length, d.filter((x) => x === 3).length]).toEqual([34, 6]);   // V6.reprise : endgültig löschen ×3 à 3 (Ja) ; Pflicht ×2 et Funktionen ×2 à 4
    expect(d.filter((x) => x === 4).length).toBe(6);
    expect(gesteGrenzeText(gesteVon("vw.nachweisAblauf.medizinischOeffnen"))).toBe("Gesundheitsdaten (Art. 9 DSGVO): nur von Hand: höchstens Stufe 1");
    expect(gesteGrenzeText(gesteVon("vw.dokumentTypen.dokumentTypLoeschen"))).toBe("Ein Dokumenttyp trägt eine Sperrregel: nie allein: höchstens Stufe 3");
  });
});

describe("V6.verw.3a · ② ③ les déclencheurs", () => {
  it("anfordern : palier franchi, fiche active, aucune demande ouverte, seule la pièce la plus récente compte", async () => {
    R.vw = { dokumentTypen: [TYP("t1"), TYP("t2")], maDokumente: [
      DOK("d1", { ablaufAm: "2027-01-10" }),                                  // m1/t1 : J-24 → palier 30
      DOK("d2", { mitarbeiterId: "m2", ablaufAm: "2026-12-20" }),             // m2/t1 : J-3 → palier 7, mais demande ouverte
      DOK("d3", { mitarbeiterId: "m3", ablaufAm: "2026-12-20" }),             // m3 sorti
      DOK("d4", { typId: "t2", ablaufAm: "2026-12-01" }), DOK("d5", { typId: "t2", ablaufAm: "2028-01-01" }),   // remplacé
    ] };
    R.glocken = [{ id: "dokument-angefordert:m2:t1", typ: "dokument_angefordert" }];
    expect(await finden("vw.nachweisAblauf.dokumentAnfordern")).toEqual([{ schluessel: "vw.dokumentAnfordern:d1:30", ctx: { ma: "m1", typ: "t1", dok: "d1", stufe: "30" } }]);
    R.glocken = null; expect(await finden("vw.nachweisAblauf.dokumentAnfordern")).toEqual([]);   // cloches illisibles : rien
  });
  it("prüfen : neuve, avec fichier, sans écart, non médicale ; anciennes du Bestand et contrôlées laissées", async () => {
    R.vw = { dokumentTypen: [TYP("t1"), TYP("tm", { kategorie: "medizinisch" })], maDokumente: [
      DOK("d1"), DOK("d2", { dateiId: null }), DOK("d3", { ausgestelltAm: "2028-01-01" }), DOK("d4", { typId: "tm" }),
      DOK("d5", { pruefung: { status: "geprueft" } }), DOK("d6", { createdAt: "2026-07-01T08:00:00Z" }), DOK("d7", { deletedAt: "2026-12-10" }),
    ] };
    expect((await finden("vw.nachweisAblauf.dokumentPruefen")).map((x) => x.ctx.dok)).toEqual(["d1"]);
  });
  it("löschen : remplacé par un plus récent geprüft du même type (pas un non contrôlé, jamais le médical)", async () => {
    R.vw = { dokumentTypen: [TYP("t1"), TYP("tm", { kategorie: "medizinisch" })], maDokumente: [
      DOK("d1", { ablaufAm: "2026-12-01" }), DOK("d2", { ablaufAm: "2028-12-01", pruefung: { status: "geprueft" } }),
      DOK("d3", { mitarbeiterId: "m2", ablaufAm: "2026-12-01" }), DOK("d4", { mitarbeiterId: "m2", ablaufAm: "2028-12-01" }),
      DOK("d5", { typId: "tm", ablaufAm: "2026-01-01" }), DOK("d6", { typId: "tm", ablaufAm: "2028-01-01", pruefung: { status: "geprueft" } }),
    ] };
    expect(await finden("vw.nachweisAblauf.dokumentLoeschen")).toEqual([{ schluessel: "vw.dokumentLoeschen:d1", ctx: { dok: "d1", neuer: "d2" } }]);
  });
  it("un type qui porte une règle, ou dont les pièces ne se lisent pas, n'est jamais « inutilisé » (24.12. : 11 ordres faux)", async () => {
    R.vw = { dokumentTypen: [TYP("frei"), TYP("vor", { voraussetzungFuerFunktionen: ["100"] }), TYP("streng", { fehltSperrtFuerFunktionen: ["100"] }), TYP("hinweis", { hinweisFuerFunktionen: ["200"] }),
      TYP("arzt", { kategorie: "medizinisch" }), TYP("ohneKategorie", { kategorie: "" }), TYP("leer", { voraussetzungFuerFunktionen: [] })],
    dokumentTypenPapierkorb: [TYP("arztAlt", { kategorie: "medizinisch", geloescht: true, deletedAt: "2026-08-01T10:00:00Z" })], maDokumente: [] };
    expect((await finden("vw.dokumentTypen.dokumentTypLoeschen")).map((x) => x.ctx.typ)).toEqual(["frei", "leer"]);
    expect(await finden("vw.dokumentTypen.dokumentTypEndgueltigLoeschen")).toEqual([]);
  });
  it("types : inutilisé et non Pflicht → corbeille ; en corbeille depuis plus de 90 jours sans pièce → purge", async () => {
    R.vw = { dokumentTypen: [TYP("t1"), TYP("t2"), TYP("t3", { pflicht: true })],
      dokumentTypenPapierkorb: [TYP("t4", { geloescht: true, deletedAt: "2026-09-17T21:30:00Z" }), TYP("t5", { geloescht: true, deletedAt: "2026-10-01T10:00:00Z" }),
        TYP("t6", { geloescht: true, deletedAt: "2026-08-01T10:00:00Z" }), TYP("t7", { geloescht: true, deletedAt: "2026-09-17T22:30:00Z" })],
      maDokumente: [DOK("d1"), DOK("d6", { typId: "t6", deletedAt: "2026-08-01" })] };
    expect((await finden("vw.dokumentTypen.dokumentTypLoeschen")).map((x) => x.ctx.typ)).toEqual(["t2"]);
    expect(await finden("vw.dokumentTypen.dokumentTypEndgueltigLoeschen")).toEqual([{ schluessel: "vw.dokumentTypEndgueltigLoeschen:t4", ctx: { typ: "t4", seit: "2026-09-17" } }]);   // t7 : 18.09 à Berlin, pas encore 90 jours
  });
});

describe("V6.verw.3a · niveaux, exécution, Rückgängig ; ④ aucun nom", () => {
  it("clés AUS : rien ; niveau 3 : tout attend (wartet_ja) ; Ja → la porte ; Rückgängig de l'archive", async () => {
    R.vw = { dokumentTypen: [TYP("t1"), TYP("t2")], maDokumente: [
      DOK("d1", { ablaufAm: "2026-12-01", pruefung: { status: "geprueft" } }), DOK("d2", { ablaufAm: "2028-12-01", pruefung: { status: "geprueft" } }), DOK("d3", { mitarbeiterId: "m2" }) ] };
    autopilot(3); await wirkungLaden();
    const S0 = server(); await vernetzungLauf(S0);
    expect(S0.db.size).toBe(0);
    karte(ALLE); _bancLaufLeeren(); await wirkungLaden();
    const S = server();
    const r = await vernetzungLauf(S);
    const meine = [...S.db.values()].filter((a) => VERW_VERWALTUNG_DOK_GESTEN.some((g) => g.id === a.geste));
    expect(meine.map((a) => a.geste).sort()).toEqual(["vw.dokumentTypen.dokumentTypLoeschen", "vw.nachweisAblauf.dokumentLoeschen", "vw.nachweisAblauf.dokumentPruefen"]);
    expect(meine.every((a) => a.status === "wartet_ja")).toBe(true);
    expect(r.ergebnisse.einspruch_frist || 0).toBe(0);
    for (const a of S.db.values()) expect(VERBOTEN.test(JSON.stringify(a.entwurf)) || VERBOTEN.test(a.schluessel)).toBe(false);
    const arch = meine.find((a) => a.geste === "vw.nachweisAblauf.dokumentLoeschen");
    expect(await jaSagen(arch, {}, S)).toMatchObject({ lief: true, status: "ausgefuehrt" });
    expect(await rueckgaengigMachen({ ...S.db.get(arch.id) }, {}, S)).toMatchObject({ lief: true });
    const pr = meine.find((a) => a.geste === "vw.nachweisAblauf.dokumentPruefen");
    await jaSagen(pr, {}, S);
    expect(R.rufe).toEqual([["loeschen", "d1", true], ["wiederherstellen", "d1"], ["pruefen", "d3", "geprueft"]]);
  });
});
