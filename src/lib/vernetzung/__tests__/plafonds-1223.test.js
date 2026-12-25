// C2-PLAFONDS (23.12.2026) — les sept pas relevés, joués avec les VRAIS déclencheurs et les vrais gestes ; seules les portes des dépôts sont doublées.
//  ① clé AUS : plafonds d'hier, sept questions Ja / Nein ; ② clé AN : les sept partent après le délai, une fois chacun ; ③ fait disparu, lecture
//  tombée, droit absent, clé rééteinte : rien n'est écrit ; ④ après sept jours de retard : une question ; ⑤ avant / après, compté sur le catalogue.
//  Données inventées. Rejoué en UTC et Europe/Berlin.
import fs from "node:fs";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
const R = vi.hoisted(() => ({ rufe: [], anf: [], fotos: {}, zeiger: [], vw: null, stamm: null, psa: [], tank: [], kaputt: false }));
const ruf = vi.hoisted(() => (name, wert) => async (...a) => { R.rufe.push([name, ...a.map((x) => (x && typeof x === "object" ? x.id || x.refId || x.dokumentId || x.ausgabeId || JSON.stringify(x) : x)).slice(0, 2)]); return wert; });
vi.mock("../../../modules/anforderungen/anforderungen.js", async (orig) => ({ ...(await orig()), anforderungenRepository: { lesen: async () => R.anf, erinnern: async (ids) => { R.rufe.push(["erinnern", ids[0]]); return ids.length; } } }));
vi.mock("../../../modules/verwaltung/psaAusgabe.js", async (orig) => ({ ...(await orig()), ausgabenLesen: async () => R.psa }));
vi.mock("../../../modules/verwaltung/psaAusgabeBestand.js", async (orig) => ({ ...(await orig()), psaStornoAn: () => true }));
vi.mock("../../storage.js", async (orig) => ({ ...(await orig()), sGet: async (k, d) => (k === "app:stammdaten" ? R.stamm : d) }));
vi.mock("../../../modules/verwaltung/repository.js", () => ({ verwaltungRepository: { uebersicht: async () => R.vw, dokumentAnfordern: ruf("anfordern", { angefordert: true }), dokumentLoeschen: ruf("dokLoeschen", { ok: true }), psaArtikelAusgabeBuchen: ruf("psaZurueck", { stand: "zurueck" }) } }));
vi.mock("../../../data/repositories/auditMappe.js", () => ({ auditMappeRepository: { liste: async () => [] } }));
vi.mock("../../../modules/kraftstoff/repository.js", () => ({ kraftstoffRepository: { leitstand: async () => ({ anfragen: R.tank }) } }));
vi.mock("../../../modules/audit/nachfassenRepository.js", () => ({ nachfassenRepository: { regardJe: async () => ({}), nachfassen: ruf("nachfassen", {}) }, nachfassGlockeLaeuten: async () => true }));
vi.mock("../../../modules/arbeitsunfall/repository.js", () => ({ arbeitsunfallRepository: { eigene: async () => [], verbandbuch: async () => [] } }));
vi.mock("../../../modules/dateien/repository.js", () => ({ dateienRepository: { fotosList: async () => { if (R.kaputt) throw new Error("Netz"); return R.fotos; }, statusList: async () => ({}), fotoLoeschen: ruf("fotoLoeschen", { ok: true }) } }));
vi.mock("../../dokument/ablage.js", () => ({ dokumentAblage: { liste: async () => [] } }));
vi.mock("../../../modules/datencenter/repository.js", () => ({ datencenterRepository: { quellen: async () => ({ _stand: { fehlendeQuellen: [], nichtGelesen: [] }, mitarbeiter: [{ id: "m1" }], fuhrpark: { fahrzeuge: [] } }) } }));
vi.mock("../../../modules/datencenter/registerRepository.js", () => ({ registerRepository: { zeiger: async () => R.zeiger, zeigerSchliessen: ruf("zeigerSchliessen", { ok: true }) } }));
vi.mock("../../../modules/datencenter/zurueckRepository.js", () => ({ reportLesen: async () => ({ report: {} }) }));
vi.mock("../../../modules/notifications/repository.js", () => ({ notificationsRepository: { meldungenVomTyp: async () => [] } }));
vi.mock("../../audit/nichtkonformitaeten.js", async (orig) => ({ ...(await orig()), nichtkonformitaetenRepository: { liste: async () => [] } }));
import { schalterLeserSetzen } from "../../schalterKarte.js";
import { setVerlaufAkteur } from "../../verlauf.js";
import { berlinTagPlus, heuteIso } from "../../dates.js";
import { VERNETZUNG_SCHALTER } from "../stufe.js";
import { vernetzungLeserKarteSetzen, AUSFUEHRER_SCHALTER } from "../leser.js";
import { wirkungKarteSetzen, wirkungLaden, vernetzungLauf, wirkungSchalter, ausloeserAlle, _bancLaufLeeren } from "../lauf.js";
import { gesteDeckel, gesteVon, gestenAlle, _bancGestenLeeren } from "../gesten.js";
import { autopilotLeserSetzen, autopilotStufenSetzen } from "../../autopilot/autopilot.js";
import { faelligeAusfuehren } from "../ausfuehren.js";
import { DOMAENE } from "../wirkung/index.js";
import { HEBUNGEN, PLAFONDS_SCHALTER, _bancPlafondsLeeren } from "../plafonds1223.js";

const SIEBEN = Object.keys(HEBUNGEN), ERINNERN = SIEBEN[0];
//  A1 24.12 : trois des sept ont reçu leur Rückgängig ; ils sont à 4 sans la clé (le fait relu et le droit de la session restent demandés). Les quatre autres dépendent d'elle.
const EIGENE = ["qm.nachfassen", "vw.nachweisAblauf.dokumentAnfordern", "vw.psaAusgabe.psaBestandZurueckbuchen"], VIER = SIEBEN.filter((g) => !EIGENE.includes(g)), EIGENE_RUFE = ["anfordern", "nachfassen", "psaZurueck"];
let karte = {}; let nur = 4;
const setzen = (...k) => { karte = Object.fromEntries([VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER, wirkungSchalter("verw"), wirkungSchalter("plan"), ...k].map((x) => [x, "an"])); };
const person = (drole) => setVerlaufAkteur(drole ? { name: "Probe Person", drole } : null);
function welt() {
  const alt = berlinTagPlus(heuteIso(), 5), neu = berlinTagPlus(heuteIso(), 400), vor = (t) => new Date(Date.now() - t * 86400000).toISOString();
  R.anf = [{ id: "a1", typ: "dokument", gesamt: 3, erledigt: 1, ueberfaellig: 2, zurueckgezogen_am: null, frist: vor(2) }];
  R.fotos = { K1: [{ id: "f1", fileId: "x", ts: "1" }, { id: "f2", fileId: "x", ts: "2" }] };
  R.zeiger = [{ id: "z1", ziel: { art: "person", id: "weg" } }];
  R.stamm = { mitarbeiter: [{ id: "m1", name: "Max Beispiel", aktiv: true }] };
  R.vw = { dokumentTypen: [{ id: "t1", name: "Schein", kategorie: "allgemein", warnungTage: [30, 7] }, { id: "t2", name: "Karte", kategorie: "allgemein", warnungTage: [1] }],
    maDokumente: [{ id: "d1", mitarbeiterId: "m1", typId: "t1", ablaufAm: alt, dateiId: "x", pruefung: "geprueft" },
      { id: "d2", mitarbeiterId: "m1", typId: "t2", ablaufAm: alt, dateiId: "x", pruefung: { status: "geprueft" } }, { id: "d3", mitarbeiterId: "m1", typId: "t2", ablaufAm: neu, dateiId: "x", pruefung: { status: "geprueft" } }],
    psaArtikel: [{ id: "p1", name: "Weste", bestand: 5, ausgabeBuchungen: { r1: { abgebucht: 2 } } }], psaBestellungen: [] };
  R.psa = [{ id: "r1", artikel_ref: "p1", storniert_am: vor(1), menge: 2 }];
  R.tank = [{ id: 7, status: "offen", createdAt: vor(20) }];
}
function server() {
  const db = new Map(); let n = 0;
  const nach = (id, von, status, mehr = {}) => { const a = db.get(id); if (!a || !von.includes(a.status)) return { fehler: true, code: "22023" }; Object.assign(a, { status }, mehr); return { ...a }; };
  return { db, bekannt: async ({ p_schluessel }) => [...db.values()].filter((x) => p_schluessel.includes(x.schluessel)).map((x) => ({ ...x })),
    anlegen: async (a) => { n += 1; const z = { id: `a${n}`, schluessel: a.p_schluessel, geste: a.p_geste, ablauf: a.p_ablauf, entwurf: a.p_entwurf, stufe: a.p_stufe, status: { 2: "vorschlag", 3: "wartet_ja", 4: "einspruch_frist" }[a.p_stufe] }; db.set(z.id, z); return { ...z, neu: true }; },
    lesen: async ({ p_status }) => [...db.values()].filter((x) => p_status.includes(x.status)).map((x) => ({ ...x })),
    erledigt: async ({ p_id, p_ok, p_ergebnis }) => nach(p_id, ["faellig"], p_ok ? "ausgefuehrt" : "fehler", { ergebnis: p_ergebnis }),
    heben: vi.fn(async ({ p_schluessel }) => { let g = 0; for (const x of db.values()) if (p_schluessel.includes(x.schluessel) && x.status === "wartet_ja") { Object.assign(x, { stufe: 4, status: "einspruch_frist" }); g += 1; } return { gehoben: g }; }),
    hebungHalt: vi.fn(async ({ p_id, p_grund }) => (p_grund === "plafond_aus" ? nach(p_id, ["faellig"], "wartet_ja", { stufe: 3 }) : { ...db.get(p_id) })),
    tick: () => { for (const x of db.values()) if (x.status === "einspruch_frist") x.status = "faellig"; }, von: (g) => [...db.values()].filter((x) => x.geste === g) };
}
const passage = async (S) => { await wirkungLaden(); return vernetzungLauf(S); };
const rufeJe = () => R.rufe.map((x) => x[0]).sort();
const ALLE_RUFE = ["anfordern", "dokLoeschen", "erinnern", "fotoLoeschen", "nachfassen", "psaZurueck", "zeigerSchliessen"];
beforeEach(() => { R.rufe = []; R.kaputt = false; nur = 4; welt(); setzen(); schalterLeserSetzen(() => karte); const f = (k) => karte[k] === "an"; vernetzungLeserKarteSetzen(f); wirkungKarteSetzen(f);
  autopilotLeserSetzen((k) => ["zwilling:autopilot_1214", "autopilot:verw_1214", "autopilot:plan_1214"].includes(k)); autopilotStufenSetzen({ verw: nur, plan: nur }); person("master"); _bancLaufLeeren(); _bancGestenLeeren(); _bancPlafondsLeeren(); });
afterEach(() => { schalterLeserSetzen(null); vernetzungLeserKarteSetzen(null); wirkungKarteSetzen(null); autopilotLeserSetzen(null); autopilotStufenSetzen(null); person(null); _bancLaufLeeren(); _bancGestenLeeren(); });

describe("C2-PLAFONDS", () => {
  it("① clé AUS : quatre questions, et les trois qui ont leur Rückgängig partent après le délai", async () => {
    const S = server(); await passage(S); S.tick();
    for (const g of VIER) expect([g, S.von(g).map((x) => x.status)]).toEqual([g, ["wartet_ja"]]);
    await faelligeAusfuehren({}, S); expect(rufeJe()).toEqual(EIGENE_RUFE); expect(S.heben).not.toHaveBeenCalled();
    for (const g of VIER) expect(gesteDeckel(gesteVon(g))).toBe(3); for (const g of EIGENE) expect(gesteDeckel(gesteVon(g))).toBe(4);
  });
  it("② clé AN : les sept partent après le délai, une fois chacun ; un second passage ne refait rien ; aucun nom dans les brouillons", async () => {
    setzen(PLAFONDS_SCHALTER); const S = server(); await passage(S);
    for (const g of SIEBEN) expect([g, S.von(g).map((x) => x.status)]).toEqual([g, ["einspruch_frist"]]);
    await faelligeAusfuehren({}, S); expect(R.rufe).toEqual([]);   // pendant le délai : rien
    S.tick(); await faelligeAusfuehren({}, S); expect(rufeJe()).toEqual(ALLE_RUFE);
    await passage(S); S.tick(); await faelligeAusfuehren({}, S); expect(rufeJe()).toEqual(ALLE_RUFE);
    expect(JSON.stringify([...S.db.values()].map((x) => x.entwurf))).not.toMatch(/Beispiel/);
  });
  it("② ce qui attendait déjà un Ja reçoit le délai, puis part", async () => {
    const S = server(); await passage(S); setzen(PLAFONDS_SCHALTER); await passage(S);
    expect(S.heben).toHaveBeenCalledTimes(1); expect(S.heben.mock.calls[0][0].p_schluessel).toHaveLength(4);
    S.tick(); await faelligeAusfuehren({}, S); expect(rufeJe()).toEqual(ALLE_RUFE);
  });
  it("③ fait disparu pendant le délai : rien n'est écrit, le serveur est prévenu ; lecture tombée : rien, et pas « weg »", async () => {
    setzen(PLAFONDS_SCHALTER); const S = server(); await passage(S); S.tick();
    R.anf = []; R.fotos = {}; R.zeiger = []; R.psa = []; R.tank = []; R.vw = { ...R.vw, maDokumente: [] };
    expect(await faelligeAusfuehren({}, S)).toMatchObject({ ausgefuehrt: 0 }); expect(R.rufe).toEqual([]);
    expect(S.hebungHalt.mock.calls.map(([x]) => x.p_grund)).toEqual(Array(7).fill("fakt_weg"));
    _bancPlafondsLeeren(); S.hebungHalt.mockClear(); R.kaputt = true;
    const foto = S.von("dateien.fotoLoeschen")[0]; await faelligeAusfuehren({}, S);
    expect(R.rufe).toEqual([]); expect(S.hebungHalt.mock.calls.map(([x]) => x.p_id)).not.toContain(foto.id); expect(foto.status).toBe("faellig");
  });
  it("③ Z1 24.12 : fait disparu et déjà noté au serveur : plus aucun appel avant 24 h ; après 24 h ou heure illisible, l'appel repart ; le fait revenu, l'ordre part", async () => {
    setzen(PLAFONDS_SCHALTER); const S = server(); await passage(S); S.tick(); const anf = R.anf;
    R.anf = []; R.fotos = {}; R.zeiger = []; R.psa = []; R.tank = []; R.vw = { ...R.vw, maDokumente: [] };
    const seit = (ms) => { for (const x of S.db.values()) x.ergebnis = { fakt_fehlt_seit: ms == null ? "?" : new Date(Date.now() - ms).toISOString() }; }, H = 3600000;
    const mal = async () => { _bancPlafondsLeeren(); S.hebungHalt.mockClear(); const r = await faelligeAusfuehren({}, S); return [S.hebungHalt.mock.calls.length, r.fakt_weg, r.ausgefuehrt]; };
    expect(await mal()).toEqual([7, 7, 0]);
    seit(23 * H); expect(await mal()).toEqual([0, 7, 0]);
    seit(24 * H + 1000); expect(await mal()).toEqual([7, 7, 0]); seit(null); expect(await mal()).toEqual([7, 7, 0]);
    seit(H); R.anf = anf; expect((await mal()).slice(0, 1)).toEqual([0]); expect(R.rufe.length).toBeGreaterThan(0);
  });
  it("③ sans session, ou sans le droit d'écrire : rien, aucun ordre en erreur ; une autre session le fait", async () => {
    setzen(PLAFONDS_SCHALTER); const S = server(); await passage(S); S.tick();
    person(null); await faelligeAusfuehren({}, S); person("mitarbeiter"); await faelligeAusfuehren({}, S); expect(R.rufe).toEqual([]);
    expect([...S.db.values()].filter((x) => x.status === "fehler")).toEqual([]);
    person("kraftstoff"); await faelligeAusfuehren({}, S); expect(rufeJe()).not.toContain("dokLoeschen");
    person("master"); await faelligeAusfuehren({}, S); expect(rufeJe()).toEqual(ALLE_RUFE);
  });
  it("③ clé rééteinte avant l'exécution : les quatre redeviennent une question", async () => {
    setzen(PLAFONDS_SCHALTER); const S = server(); await passage(S); S.tick(); setzen(); await faelligeAusfuehren({}, S);
    expect(rufeJe()).toEqual(EIGENE_RUFE); for (const g of VIER) expect(S.von(g)[0]).toMatchObject({ status: "wartet_ja", stufe: 3 });
  });
  it("④ réglé sur 3 : une question ; plus de sept jours de retard, ou une Frist illisible : une question", async () => {
    setzen(PLAFONDS_SCHALTER); autopilotStufenSetzen({ verw: 3, plan: 3 }); let S = server(); await passage(S);
    for (const g of SIEBEN) expect(S.von(g)[0].status).toBe("wartet_ja"); expect(S.heben).not.toHaveBeenCalled();
    autopilotStufenSetzen({ verw: 4, plan: 4 }); S = server(); const f = (t) => new Date(Date.now() - t * 86400000).toISOString();
    R.anf = [["b7", f(7)], ["b8", f(8)], ["b0", null]].map(([id, frist]) => ({ ...R.anf[0], id, frist })); await passage(S);
    expect(S.von(ERINNERN).map((x) => x.status)).toEqual(["einspruch_frist", "wartet_ja", "wartet_ja"]);
  });
  it("⑤ avant / après : la clé en relève quatre, 32 → 36 (7 → 14 le 23.12, onze Rückgängig du domaine verw le 24.12, « LN anfordern », « Planungsfall erledigen » et onze de alleTueren1225.js le 25.12, « Zusage aufheben » le 25.12) ; la paie, six pas réglables à 4 depuis le 25.12, n'est jamais relevée par cette clé ; la liste du serveur est la même", () => {
    wirkungKarteSetzen(() => true); for (const d of Object.values(DOMAENE)) d.registrieren();
    const mitFakt = new Set(ausloeserAlle().map((a) => a.geste)), allein = () => gestenAlle().filter((g) => mitFakt.has(g.id) && gesteDeckel(g) === 4 && !g.id.startsWith("lo.")).map((g) => g.id);
    const vorher = allein(); expect(vorher).toHaveLength(32); setzen(PLAFONDS_SCHALTER); const nachher = allein();
    expect(nachher).toHaveLength(36); expect(nachher.filter((x) => !vorher.includes(x)).sort()).toEqual([...VIER].sort());
    expect(SIEBEN.join()).not.toMatch(/lohn|vorschuss|tankbeleg|lexoffice|abzug/i);
    const sql = fs.readFileSync("supabase/migrations/20261223158000_zwilling_plafonds_1223.sql", "utf8").match(/select array\[([^\]]+)\]/)[1];
    expect([...sql.matchAll(/'([^']+)'/g)].map((x) => x[1])).toEqual(SIEBEN);
  });
});
