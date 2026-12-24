// ============================================================
//  VERNETZUNG V6.verw.3b (17.12.2026) — Urlaub, Schulung, Kosten, Medizinisch, PSA (wirkung/verwVerwaltungKonten.js) :
//   ① 35 gestes (35 pas de la dissection, 9 Abläufe), 2 déclencheurs ; 33 à 1, Zurückbuchen à 3, Bestellung à 4
//   ② PSA sous Mindestbestand sans commande ouverte → commande « offen » (sans montant) ; remise stornée → retour au stock
//   ③ Rückgängig de la commande ; aucun brouillon ne porte un nom
//  Données inventées. Rejoué en UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
const R = vi.hoisted(() => ({ stamm: null, vw: null, glocken: [], rufe: [], storno: false, zeilen: [] }));
vi.mock("../../../modules/verwaltung/psaAusgabe.js", async (orig) => ({ ...(await orig()), ausgabenLesen: async () => R.zeilen }));
vi.mock("../../../modules/verwaltung/psaAusgabeBestand.js", async (orig) => ({ ...(await orig()), psaStornoAn: () => R.storno }));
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
  psaBestellungSpeichern: async (b) => { R.rufe.push(["bestellen", b.artikelId, b.menge, b.status, b.clientRequestId, b.betrag ?? null]); return { id: "b-neu", ...b }; },
  psaBestellungLoeschen: async (id, o) => { R.rufe.push(["bestellungLoeschen", id, !!o.grund]); return { ok: true }; },
  psaArtikelAusgabeBuchen: async (a) => { R.rufe.push(["zurueck", a.ausgabeId, a.artikelId, a.richtung]); return { stand: "zurueck" }; },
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
import { rueckgaengigMachen } from "../ausfuehren.js"; import { setVerlaufAkteur } from "../../verlauf.js";
import { VERW_VERWALTUNG_KONTEN_GESTEN, VERW_VERWALTUNG_KONTEN_AUSLOESER } from "../wirkung/verwVerwaltungKonten.js";

const ALLE = [VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER, wirkungSchalter("verw")];
const karte = (keys) => { const f = (k) => keys.includes(k); vernetzungLeserKarteSetzen(f); wirkungKarteSetzen(f); };
const autopilot = (n) => { autopilotLeserSetzen((k) => ["zwilling:autopilot_1214", "autopilot:verw_1214"].includes(k)); autopilotStufenSetzen({ verw: n }); };
const JETZT = new Date("2026-12-17T10:00:00Z");
const finden = async (id) => VERW_VERWALTUNG_KONTEN_AUSLOESER.find((a) => a.id === id).finden(new Map(), JETZT);
const ART = (id, x = {}) => ({ id, name: "Warnweste Beispiel", bestand: 2, mindest: 10, ...x });
const VERBOTEN = /Beispiel|Warnweste/;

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
beforeEach(() => { R.stamm = { mitarbeiter: [] }; R.vw = { dokumentTypen: [], maDokumente: [], psaArtikel: [], psaBestellungen: [] }; R.glocken = []; R.rufe = []; R.storno = false; R.zeilen = [];
  _bancLaufLeeren(); _bancGestenLeeren(); vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT); });
afterEach(() => { vi.useRealTimers(); karte([]); vernetzungLeserKarteSetzen(null); wirkungKarteSetzen(null); autopilotLeserSetzen(null); autopilotStufenSetzen(null); });

describe("V6.verw.3b · ① gestes et plafonds", () => {
  it("35 gestes sur 9 Abläufe, ids uniques ; 2 déclencheurs ; V6.reprise : 31 à 1, 1 à 3, 3 à 4 (24.12)", async () => {
    karte(ALLE); await wirkungLaden();
    expect(VERW_VERWALTUNG_KONTEN_GESTEN.length).toBe(35);
    expect(new Set(VERW_VERWALTUNG_KONTEN_GESTEN.map((g) => g.id)).size).toBe(35);
    expect(new Set(VERW_VERWALTUNG_KONTEN_GESTEN.map((g) => g.ablauf)).size).toBe(9);
    expect(ausloeserAlle().filter((a) => VERW_VERWALTUNG_KONTEN_AUSLOESER.some((b) => b.id === a.id)).length).toBe(2);
    const d = VERW_VERWALTUNG_KONTEN_GESTEN.map((g) => gesteDeckel(gesteVon(g.id), {}));
    expect([1, 3, 4].map((s) => d.filter((x) => x === s).length)).toEqual([31, 1, 3]);   // V6.reprise : Urlaub-Einheit à 3 (sans rückweg), Schulung à 4
    expect(gesteDeckel(gesteVon("vw.psaBestand.psaBestellungSpeichern"), {})).toBe(4);
    expect(gesteGrenzeText(gesteVon("vw.schulung.schulungBezahlt"))).toBe("Eine Zahlung bestätigt nur ein Mensch: höchstens Stufe 1");
    expect(gesteGrenzeText(gesteVon("vw.medizinisch.medDokumentSpeichern"))).toBe("Gesundheitsdaten (Art. 9 DSGVO): nur von Hand: höchstens Stufe 1");
  });
});

describe("V6.verw.3b · ② les déclencheurs", () => {
  it("Bestellung : sous Mindestbestand et sans commande offen/bestellt ; la clé suit le nombre de commandes de l'article", async () => {
    R.vw.psaArtikel = [ART("p1"), ART("p2"), ART("p3", { bestand: 10 }), ART("p4", { mindest: "" }), ART("p5", { bestand: 0, mindest: 4 })];
    R.vw.psaBestellungen = [{ id: "b1", artikelId: "p2", status: "bestellt" }, { id: "b2", artikelId: "p5", status: "geliefert" }];
    expect(await finden("vw.psaBestand.psaBestellungSpeichern")).toEqual([
      { schluessel: "vw.psaBestellung:p1:0", ctx: { artikel: "p1", menge: "8", bestand: "2", mindest: "10", ruf: "zwilling:vw.psaBestellung:p1:0" } },
      { schluessel: "vw.psaBestellung:p5:1", ctx: { artikel: "p5", menge: "4", bestand: "0", mindest: "4", ruf: "zwilling:vw.psaBestellung:p5:1" } }]);
  });
  it("Zurückbuchen : seulement avec la clé PSA ; remise stornée dont la sortie de stock n'est pas revenue", async () => {
    R.vw.psaArtikel = [ART("p1", { ausgabeBuchungen: { z1: { abgebucht: 2 }, z2: { abgebucht: 1, zurueckAm: "2026-12-10" }, z3: { abgebucht: 1 } } })];
    R.zeilen = [{ id: "z1", artikel_ref: "p1", storniert_am: "2026-12-15T09:00:00Z" }, { id: "z2", artikel_ref: "p1", storniert_am: "2026-12-09T09:00:00Z" },
      { id: "z3", artikel_ref: "p1", storniert_am: null }, { id: "z4", artikel_ref: null, storniert_am: "2026-12-15T09:00:00Z" }];
    expect(await finden("vw.psaAusgabe.psaBestandZurueckbuchen")).toEqual([]);
    R.storno = true;
    expect(await finden("vw.psaAusgabe.psaBestandZurueckbuchen")).toEqual([{ schluessel: "vw.psaZurueck:z1", ctx: { ausgabe: "z1", artikel: "p1" } }]);
    R.zeilen = null; expect(await finden("vw.psaAusgabe.psaBestandZurueckbuchen")).toEqual([]);
  });
});

describe("V6.verw.3b · niveaux, exécution, Rückgängig ; aucun nom", () => {
  it("clés AUS : rien ; niveau 4 : Bestellung et Zurückbuchen en Einspruchsfrist ; exécution et Rückgängig", async () => {
    R.storno = true;
    R.vw.psaArtikel = [ART("p1", { ausgabeBuchungen: { z1: { abgebucht: 2 } } })];
    R.zeilen = [{ id: "z1", artikel_ref: "p1", storniert_am: "2026-12-15T09:00:00Z" }];
    autopilot(4); await wirkungLaden();
    const S0 = server(); await vernetzungLauf(S0); expect(S0.db.size).toBe(0);
    karte(ALLE); _bancLaufLeeren(); await wirkungLaden();
    const S = server(); await vernetzungLauf(S);
    const best = [...S.db.values()].find((a) => a.geste === "vw.psaBestand.psaBestellungSpeichern");
    const zur = [...S.db.values()].find((a) => a.geste === "vw.psaAusgabe.psaBestandZurueckbuchen");
    expect([best.status, zur.status]).toEqual(["einspruch_frist", "einspruch_frist"]);
    for (const a of S.db.values()) expect(VERBOTEN.test(JSON.stringify(a.entwurf)) || VERBOTEN.test(a.schluessel)).toBe(false);
    S.tick(); setVerlaufAkteur({ name: "Test", drole: "master" });   // le retour au stock relit son fait et demande le droit de la session (plafonds1223.js)
    const { faelligeAusfuehren } = await import("../ausfuehren.js");
    expect(await faelligeAusfuehren({}, S)).toMatchObject({ ausgefuehrt: 2 });
    R.vw.psaBestellungen = [{ id: "b-neu", artikelId: "p1", status: "bestellt" }];
    expect(await rueckgaengigMachen({ ...S.db.get(best.id) }, {}, S)).toMatchObject({ lief: false });   // déjà passée : on n'y touche pas
    R.vw.psaBestellungen = [{ id: "b-neu", artikelId: "p1", status: "offen" }];
    expect(await rueckgaengigMachen({ ...S.db.get(best.id) }, {}, S)).toMatchObject({ lief: true });
    expect(R.rufe).toEqual([["bestellen", "p1", 8, "offen", "zwilling:vw.psaBestellung:p1:0", null], ["zurueck", "z1", "p1", "zurueck"], ["bestellungLoeschen", "b-neu", true]]);
  });
});
