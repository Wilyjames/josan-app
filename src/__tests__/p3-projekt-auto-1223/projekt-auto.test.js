// P3-PROJEKT-AUTO (23.12.2026) — l'automatisation des projets, avec les clés de la production (autonomie_ohne_deckel AN,
// niveau par défaut 4) : rien à vide, rien en double, rien vers l'Auftraggeber sans Ja, tout effet défaisable. Données inventées.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
const { S } = vi.hoisted(() => ({ S: { kv: {}, trace: [], glocken: [], drole: "projektmanager", schalter: {} } }));
vi.mock("../../lib/storage.js", async (orig) => ({ ...(await orig()),
  sGet: async (k, d) => (k in S.kv ? structuredClone(S.kv[k]) : d), sSet: async (k, v) => { S.kv[k] = structuredClone(v); }, sSeriell: async (_k, f) => f(), sGetStand: async (k, d) => ({ wert: k in S.kv && S.lesefehler !== k ? structuredClone(S.kv[k]) : d, gefallen: S.lesefehler === k ? "netz" : null }) }));
vi.mock("../../lib/verlauf.js", async (orig) => ({ ...(await orig()), logEreignis: async (e) => { S.trace.push(e.aktion); } }));
vi.mock("../../modules/notifications/repository.js", async (orig) => ({ ...(await orig()), notificationsRepository: { sendeAlle: async (l) => { S.glocken.push(...l); }, sende: async (n) => { S.glocken.push(n); }, zurueckziehenAlle: async () => {}, zurueckziehen: async () => {} } }));
vi.mock("../../lib/akteurKarte.js", async (orig) => ({ ...(await orig()), verlaufAkteur: () => (S.drole ? { name: "Test Person", drole: S.drole } : null) }));
vi.mock("../../modules/projekte/nachtragNummer.js", async (orig) => ({ ...(await orig()), nachtragNrVergeben: async (alle) => `N-${String(alle.length + 1).padStart(3, "0")}` }));
vi.mock("../../modules/projekte/nachtragTerrain.js", async (orig) => ({ ...(await orig()), nachtragTerrainAn: () => S.schalter.terrain !== false }));
vi.mock("../../modules/bautagebuch/repository.js", async (orig) => ({ ...(await orig()), bautagebuchRepository: { liste: async (von, bis) => { S.gelesen.push([von, bis]); if (S.buchFehler) throw new Error("x"); return S.buch; } } }));
vi.mock("../../modules/projekte/behinderungKandidaten.js", async (orig) => ({ ...(await orig()), bautagebuchDarf: () => S.buchDarf }));
vi.mock("../../lib/schalterKarte.js", async (orig) => { const o = await orig(); const k = () => ({ ...o.readFromKarte(), ...(S.buchAn ? { "n3:q2_reste_1213": "an" } : {}) }); return { ...o, readFromKarte: k, schalterAn: (x) => k()[x] === "an" }; });
import { _hinweiseVergessen } from "../../lib/vernetzung/wirkung/projekteHinweise1223.js";
import { wirkungKarteSetzen, wirkungLaden, vernetzungLauf, _bancLaufLeeren } from "../../lib/vernetzung/lauf.js";
import { vernetzungLeserKarteSetzen, ablaufStufenSetzen } from "../../lib/vernetzung/leser.js";
import { gestenAlle, gesteVon, gesteDeckel, _bancGestenLeeren } from "../../lib/vernetzung/gesten.js";
import { ereignisMelden, folgenVon } from "../../lib/vernetzung/ereignis.js";
import { ABLAUF_DOMAENE } from "../../lib/vernetzung/domaenen.gen.js";
import { faelligeAusfuehren, jaSagen, rueckgaengigMachen } from "../../lib/vernetzung/ausfuehren.js";
import { nachtragTerrainRepository } from "../../modules/projekte/nachtragTerrainRepository.js";
import { projekteRepository } from "../../modules/projekte/repository.js";
import { projektLvStand, nachtragVorschlagAusLos } from "../../modules/projekte/lvLose.js";
import { nachtragAusMehrleistung } from "../../modules/projekte/nachtragTerrain.js";

const KEYS = ["concept:vernetzung_1217", "vernetzung:ausfuehrer_1217", "vernetzung:ereignis_1217", "vernetzung:leser_1217", "planspiel:eingestellt_real_1221",
  "fix:autonomie_ohne_deckel_1221", "vernetzung:ich_1217", "vernetzung:entwurf_objekt_1217", "vernetzung:luecken_projekte_1217", "vernetzung:wirkung_projekte_1217", "vernetzung:kette_1217"];
/** Les réglages que la production a (AUTO-MAX, puis 20261223421000 à 423000) : chaque Ablauf des projets a sa ligne. Sans ligne : stufe-ohne-zeile-1224. */
const STUFEN = () => ({ ...Object.fromEntries(Object.keys(ABLAUF_DOMAENE).filter((a) => ABLAUF_DOMAENE[a] === "projekte").map((a) => [a, { stufe: 4, quelle: "eigen" }])),
  "D2.projektierung.pruefung": { stufe: 3, quelle: "eigen" }, "projekte.ablauf.nachtragBeantragen": { stufe: 3, quelle: "eigen" }, "D2.anschlaege.erinnern": { stufe: 2, quelle: "eigen" } });
const karte = (ohne = []) => { const f = (k) => KEYS.includes(k) && !ohne.includes(k); wirkungKarteSetzen(f); vernetzungLeserKarteSetzen(f); };
/** Le serveur des ordres, en mémoire : clé unique, réservation, passages d'état. */
function server() {
  const l = []; const ST = { 2: "vorschlag", 3: "wartet_ja", 4: "einspruch_frist" };
  const z = (id) => l.find((a) => a.id === id); const nach = (id, von, zu, erg) => { const a = z(id); if (!a || !von.includes(a.status)) return { fehler: true, code: "22023" }; a.status = zu; if (erg) a.ergebnis = erg; return { ...a }; };
  return { l, frist: () => l.forEach((a) => { if (a.status === "einspruch_frist") a.status = "faellig"; }),
    anlegen: async (p) => { const da = l.find((a) => a.schluessel === p.p_schluessel); if (da) return { ...da, neu: false };
      const a = { id: `a${l.length + 1}`, schluessel: p.p_schluessel, geste: p.p_geste, ablauf: p.p_ablauf, schritt: p.p_schritt, entwurf: p.p_entwurf, stufe: p.p_stufe, status: ST[p.p_stufe] }; l.push(a); return { ...a, neu: true }; },
    lesen: async ({ p_status }) => l.filter((a) => p_status.includes(a.status)).map((a) => ({ ...a })),
    ja: async ({ p_id }) => nach(p_id, ["wartet_ja"], "faellig"), erledigt: async ({ p_id, p_ok, p_ergebnis }) => nach(p_id, ["faellig"], p_ok ? "ausgefuehrt" : "fehler", p_ergebnis),
    rueckgaengig: async ({ p_id }) => nach(p_id, ["ausgefuehrt"], "rueckgaengig"),
    // la forme de 20261223205000 (Z5-SERVER)
    reservieren: async ({ p_id }) => { const a = z(p_id); if (!a || a.status !== "faellig") return { reserviert: false, grund: "schon" }; if (a.marke && !a.abgelaufen) return { reserviert: false, grund: "laeuft" };
      a.mal = (a.mal || 0) + 1; a.marke = `m${a.mal}`; a.abgelaufen = false; return { reserviert: true, marke: a.marke, wiederholt: a.mal > 1 }; },
    abschliessen: async ({ p_id, p_marke, p_ok, p_ergebnis }) => (z(p_id).marke === p_marke ? nach(p_id, ["faellig"], p_ok ? "ausgefuehrt" : "fehler", p_ergebnis) : { fehler: true, code: "PT409" }) };
}
const ML = { id: "m1", status: "gemeldet", projektId: "p1", baustelle: "Bf Test", menge: 4, einheit: "h", beschreibung: "Zusatzposten", fotoIds: [] };
const nachtraege = () => S.kv["state:nachtraege"] || [];
const ml = () => S.kv["state:mehrleistungen"][0];
let liste;
beforeEach(async () => {
  S.kv = { "state:mehrleistungen": [ML], "state:nachtraege": [] }; S.trace = []; S.glocken = []; S.drole = "projektmanager"; S.schalter = {}; S.gelesen = []; S.buch = []; S.buchFehler = false; S.buchDarf = null; S.buchAn = false; _hinweiseVergessen();
  liste = vi.spyOn(projekteRepository, "liste").mockImplementation(async () => [{ id: "p1" }]);
  _bancLaufLeeren(); _bancGestenLeeren(); karte(); ablaufStufenSetzen(STUFEN()); await wirkungLaden();
});
afterEach(() => { liste.mockRestore(); wirkungKarteSetzen(null); vernetzungLeserKarteSetzen(null); ablaufStufenSetzen(null); });

describe("P3 · rien à vide, rien en double par une suite", () => {
  it("chaque suite du domaine : un signal, aucun ordre", async () => {
    const s = server(); let n = 0;
    for (const a of Object.keys(ABLAUF_DOMAENE)) {
      if (!folgenVon(a).some((f) => ABLAUF_DOMAENE[f.nach] === "projekte")) continue;
      n += 1; await ereignisMelden({ art: "ablauf_ende", ref: "x", ablauf: a, objekt: { id: "n1", projektId: "p1", betreff: "B", abteilungId: "a", datum: "2026-12-23" } }, s, async () => ({}));
    }
    expect(n).toBeGreaterThan(15); expect(s.l.filter((a) => a.geste.startsWith("pj."))).toEqual([]);
  });
  it("brouillon vide → 1 pour les 35 gestes ; vers l'Auftraggeber : 3 (après un oui) ; Prüfung : au plus 3 ; paie : 1", () => {
    const pj = gestenAlle().filter((g) => g.id.startsWith("pj.")); expect(pj.length).toBe(35);
    expect(pj.filter((g) => gesteDeckel(g, {}) > 1).map((g) => g.id)).toEqual([]);
    for (const k of ["freigeben", "fuerAuftraggeber"]) expect(gesteDeckel(gesteVon(`pj.bautagebuch.freigabe.${k}`), { id: "b", schluessel: "text" })).toBe(3);   // 25.12. : nach Ja (Stufen des Chefs, 20261224018900)
    expect(gesteDeckel(gesteVon("pj.projektierung.pruefung.dossierSpeichern"), { objekt: { dossier: { id: "d" } } })).toBe(3);
    expect(gesteDeckel(gesteVon("pj.dokumentation.monatArchiv.monatArchivieren"), { monat: "2026-11" })).toBe(1);
  });
});

describe("P3 · Mehrleistung → Nachtrag", () => {
  it("24 h d'Einspruch, puis UN Nachtrag à 0 € même avec deux postes ; relance : rien de plus", async () => {
    const s = server();
    await vernetzungLauf(s); await vernetzungLauf(s);
    expect(s.l.map((a) => [a.stufe, a.status, a.entwurf])).toEqual([[4, "einspruch_frist", { mehrleistungId: "m1", baustelle: "Bf Test", menge: "4", einheit: "h" }]]);
    expect(nachtraege()).toEqual([]);
    s.frist(); await Promise.all([faelligeAusfuehren({}, s), faelligeAusfuehren({}, s)]);
    expect(nachtraege()).toHaveLength(1); expect(nachtraege()[0]).toMatchObject({ projektId: "p1", betrag: 0, status: "erfasst", erfasstVon: "Zwilling" });
    expect(ml()).toMatchObject({ status: "uebernommen", nachtragId: nachtraege()[0].id }); expect(s.l[0].status).toBe("ausgefuehrt");
    await vernetzungLauf(s); expect(s.l).toHaveLength(1);
    expect(S.trace).toEqual(expect.arrayContaining(["nachtrag_erfasst", "mehrleistung_uebernommen"]));
  });
  it("Rückgängig : storniert et de nouveau « gemeldet » ; la main peut la reprendre, le Zwilling n'insiste pas", async () => {
    const s = server(); await vernetzungLauf(s); s.frist(); await faelligeAusfuehren({}, s);
    expect(await rueckgaengigMachen({ ...s.l[0] }, {}, s)).toMatchObject({ lief: true });
    expect(nachtraege()[0].status).toBe("storniert"); expect(ml().status).toBe("gemeldet"); expect(ml().nachtragId).toBeUndefined();
    await vernetzungLauf(s); expect(s.l).toHaveLength(1);
    const n = await projekteRepository.nachtragErfassen(nachtragAusMehrleistung(ml(), "p1"), "Hand");
    expect(n.schonVorhanden).toBeUndefined(); expect(nachtraege()).toHaveLength(2);
  });
  it("Rückgängig refusé quand un humain a mis un montant", async () => {
    const s = server(); await vernetzungLauf(s); s.frist(); await faelligeAusfuehren({}, s);
    S.kv["state:nachtraege"][0].betrag = 200;
    expect(await rueckgaengigMachen({ ...s.l[0] }, {}, s)).toEqual({ lief: false, grund: "fehler" }); expect(nachtraege()[0].status).toBe("erfasst");
  });
  it("reprise à la main pendant le délai → aucun second Nachtrag", async () => {
    const s = server(); await vernetzungLauf(s);
    const n = await projekteRepository.nachtragErfassen(nachtragAusMehrleistung(ml(), "p1"), "Hand"); await nachtragTerrainRepository.mehrleistungUebernehmen("m1", { nachtragId: n.id }, "Hand");
    s.frist(); await faelligeAusfuehren({}, s);
    expect(nachtraege()).toHaveLength(1); expect(s.l[0].status).toBe("ausgefuehrt");
    await rueckgaengigMachen({ ...s.l[0] }, {}, s); expect(nachtraege()[0].status).toBe("erfasst");
  });
  it("session sans droit : ne lit rien, n'exécute pas ; l'ordre attend une session qui a le droit", async () => {
    const s = server(); S.drole = "unterkunft"; await vernetzungLauf(s); expect(s.l).toEqual([]);
    S.drole = "projektmanager"; await vernetzungLauf(s); s.frist();
    S.drole = "unterkunft"; await faelligeAusfuehren({}, s); expect(s.l[0].status).toBe("faellig"); expect(nachtraege()).toEqual([]);
    S.drole = "projektmanager"; await faelligeAusfuehren({}, s); expect(nachtraege()).toHaveLength(1);
  });
  it("migration de réservation absente, projet inconnu, clé du terrain AUS, clé du domaine AUS → rien", async () => {
    const s = server(); await vernetzungLauf(s); s.frist();
    await faelligeAusfuehren({}, { ...s, reservieren: async () => ({ fehler: true, code: "PGRST202" }) }); expect(nachtraege()).toEqual([]); expect(s.l[0].status).toBe("faellig");
    const t = server(); liste.mockImplementation(async () => []); await vernetzungLauf(t); expect(t.l).toEqual([]);
    liste.mockImplementation(async () => [{ id: "p1" }]); S.schalter.terrain = false; await vernetzungLauf(t); expect(t.l).toEqual([]);
    S.schalter = {}; karte(["vernetzung:wirkung_projekte_1217"]); await vernetzungLauf(t); expect(t.l).toEqual([]);
  });
});

describe("P3 · Nachtrag prêt → in Prüfung, après un Ja", () => {
  const N = { id: "n1", nr: "N-001", projektId: "p1", status: "erfasst", betrag: 100, betreff: "B", lnIds: ["l1"], verlauf: [] };
  beforeEach(() => { S.kv["state:mehrleistungen"] = []; });
  it("attend le Ja (jamais seul), sans montant dans l'ordre ; après le Ja : pruefung, aucune cloche", async () => {
    S.kv["state:nachtraege"] = [N, { ...N, id: "n2", betrag: 0 }, { ...N, id: "n3", lnIds: [] }, { ...N, id: "n4", status: "eingereicht" }];
    const s = server(); await vernetzungLauf(s);
    expect(s.l.map((a) => [a.stufe, a.status, a.entwurf.id])).toEqual([[3, "wartet_ja", "n1"]]); expect(JSON.stringify(s.l[0].entwurf)).not.toMatch(/100|betrag/);
    S.drole = "unterkunft"; expect(await jaSagen({ ...s.l[0] }, {}, s)).toEqual({ lief: false, grund: "kein_recht" }); expect(s.l[0].status).toBe("wartet_ja");
    S.drole = "projektmanager"; expect(await jaSagen({ ...s.l[0] }, {}, s)).toMatchObject({ lief: true });
    expect(nachtraege()[0].status).toBe("pruefung"); expect(S.glocken).toEqual([]);
  });
  it("l'état a changé avant le Ja → rien n'est écrit", async () => {
    S.kv["state:nachtraege"] = [N]; const s = server(); await vernetzungLauf(s);
    S.kv["state:nachtraege"][0].status = "storniert"; await jaSagen({ ...s.l[0] }, {}, s); expect(nachtraege()[0].status).toBe("storniert");
  });
});

describe("P3 lot 2 · LV-Alarm → brouillon de Nachtrag, après un Ja", () => {
  const LOS = { id: "l1", projektNr: "P-1", positionen: [{ nr: "1", kurztext: "Posten", einheit: "h", preis: 10, mengeLV: 100 }], abrufe: [{ id: "a", ln: "LN1", rechnungNr: "R1", mengen: { 1: 90 } }] };
  const P = { id: "p1", titel: "T", lose: [LOS] };
  const ZU = { k: { nr: "R1", bestaetigt: true } };
  const REG = { rows: [{ nr: "R1", netto: 900, status: "geschrieben" }] };
  const legen = (p = P) => { liste.mockImplementation(async () => [p]); S.kv = { "state:mehrleistungen": [], "state:nachtraege": [], "state:projekte": [p], "state:rechnreg": REG, "state:rechnungzuordnung": ZU }; };
  const nurLos = (s) => s.l.filter((a) => a.geste.includes("nachtragAusLos"));
  it("attend le Ja, sans montant dans l'ordre ; puis UN Nachtrag chiffré, égal à la proposition de l'écran ; Rückgängig", async () => {
    legen(); const s = server(); await vernetzungLauf(s); await vernetzungLauf(s);
    expect(nurLos(s).map((a) => [a.stufe, a.status, a.entwurf])).toEqual([[3, "wartet_ja", { projektId: "p1", losId: "l1", los: "P-1", positionen: "1" }]]);
    expect(nachtraege()).toEqual([]);
    expect(await jaSagen({ ...nurLos(s)[0] }, {}, s)).toMatchObject({ lief: true });
    const v = nachtragVorschlagAusLos(projektLvStand(P, { reg: REG.rows, zuordnung: ZU, nachtraege: [] }).lose[0]);
    expect(v.betrag).toBeGreaterThan(0); expect(nachtraege()).toHaveLength(1);
    expect(nachtraege()[0]).toMatchObject({ ref: "lv:l1", status: "erfasst", betrag: v.betrag, positionen: [{ nr: "1", menge: v.positionen[0].menge, preis: 10 }] });
    await vernetzungLauf(s); expect(nurLos(s)).toHaveLength(1);
    await rueckgaengigMachen({ ...nurLos(s)[0] }, {}, s); expect(nachtraege()[0].status).toBe("storniert");
  });
  it("Nachtrag posé à la main avant le Ja → rien de plus", async () => {
    legen(); const s = server(); await vernetzungLauf(s); S.kv["state:nachtraege"] = [{ id: "h", projektId: "p1", ref: "lv:l1", status: "eingereicht", betrag: 1 }];
    await jaSagen({ ...nurLos(s)[0] }, {}, s); expect(nachtraege()).toHaveLength(1);
  });
  it("pas d'alarme, archivé, Nachtrag-Modell, sans droit, source non lue → aucun ordre", async () => {
    for (const p of [{ ...P, lose: [{ ...LOS, abrufe: [] }] }, { ...P, archiviert: true }, { ...P, nachtragModell: true }]) { legen(p); const s = server(); await vernetzungLauf(s); expect(nurLos(s)).toEqual([]); }
    legen(); S.drole = "unterkunft"; let s = server(); await vernetzungLauf(s); expect(s.l).toEqual([]);
    S.drole = "projektmanager";
    for (const k of ["state:projekte", "state:rechnreg", "state:rechnungzuordnung", "state:nachtraege"]) { S.lesefehler = k; s = server(); const r = await vernetzungLauf(s); S.lesefehler = null; expect(nurLos(s)).toEqual([]); expect(r.fehler).toBeGreaterThan(0); }
    s = server(); await vernetzungLauf(s); S.kv["state:nachtraege"] = [{ id: "h", projektId: "p1", ref: "lv:l1", status: "eingereicht", betrag: 1 }]; S.lesefehler = "state:nachtraege";   // panne au moment du Ja : pas de second Nachtrag
    expect(await jaSagen({ ...nurLos(s)[0] }, {}, s)).toMatchObject({ lief: false }); S.lesefehler = null; expect(nachtraege()).toHaveLength(1);
  });
});

describe("P3 lot 3 · un Nachtrag qui dort est dit, rien n'est écrit", () => {
  const vor = (t) => new Date(Date.now() - t * 86400000).toISOString();
  const N = (id, status, tage, mehr = {}) => ({ id, nr: `N-${id}`, projektId: "p1", status, betrag: 50, ts: vor(60), ...(status === "erfasst" ? { ts: vor(tage) } : { [`${status}Ts`]: vor(tage) }), ...mehr });
  const liegt = (s) => s.l.filter((a) => a.geste.endsWith("nachtragLiegt"));
  it("genehmigt 7 j, Prüfung et erfasst 14 j → une proposition chacun ; plus tôt, eingereicht ou déjà demandé → rien ; un seul ordre par état", async () => {
    S.kv = { "state:mehrleistungen": [], "state:nachtraege": [N("a", "genehmigt", 8), N("b", "genehmigt", 3), N("c", "pruefung", 15), N("d", "pruefung", 9), N("e", "erfasst", 20, { betrag: 0 }),
      N("f", "erfasst", 20, { dateien: [{ dateiId: "d1", name: "x" }] }), N("g", "eingereicht", 40), N("h", "abgerechnet", 40)] };
    const vorher = structuredClone(S.kv); const s = server(); await vernetzungLauf(s); await vernetzungLauf(s);
    expect(liegt(s).map((a) => [a.entwurf.id, a.status, a.entwurf.stand]).sort()).toEqual([["a", "vorschlag", "genehmigt, nicht abgerechnet"], ["c", "vorschlag", "in Prüfung"], ["e", "vorschlag", "erfasst"]]);
    expect(Object.keys(liegt(s)[0].entwurf)).toEqual(["id", "nr", "stand", "seit"]); expect(liegt(s)[0].entwurf.seit).toMatch(/^\d{4}-\d\d-\d\d$/);
    s.frist(); await faelligeAusfuehren({}, s); expect(S.kv).toEqual(vorher); expect(S.glocken).toEqual([]);
    S.kv["state:nachtraege"][2] = N("c", "genehmigt", 10); await vernetzungLauf(s); expect(liegt(s).filter((a) => a.entwurf.id === "c")).toHaveLength(2);
  });
  it("sans le droit → rien", async () => { S.kv["state:nachtraege"] = [N("a", "genehmigt", 8)]; S.drole = "unterkunft"; const s = server(); await vernetzungLauf(s); expect(s.l).toEqual([]); });
});

describe("P3 · une seule réservation, celle de Z5-SERVER", () => {
  const einAuftrag = async () => { const s = server(); await vernetzungLauf(s); s.frist(); return s; };
  it("deux postes ensemble → un seul Nachtrag ; l'autre n'est pas une erreur", async () => {
    const s = await einAuftrag(); const [a, b] = await Promise.all([faelligeAusfuehren({}, s), faelligeAusfuehren({}, s)]);
    expect(nachtraege()).toHaveLength(1); expect([a.ausgefuehrt + b.ausgefuehrt, a.fehler + b.fehler]).toEqual([1, 0]);
  });
  it("poste mort APRÈS avoir écrit, réservation expirée → refait sans second Nachtrag", async () => {
    const s = await einAuftrag(); await faelligeAusfuehren({}, { ...s, abschliessen: async () => ({ fehler: true, code: "" }) }).catch(() => {});
    expect(nachtraege()).toHaveLength(1); expect(s.l[0].status).toBe("faellig"); s.l[0].abgelaufen = true;
    await faelligeAusfuehren({}, s); expect(nachtraege()).toHaveLength(1); expect(s.l[0].status).toBe("ausgefuehrt");
  });
  it("mort ENTRE les deux écritures (Nachtrag posé, Mehrleistung encore « gemeldet ») → le même Nachtrag, puis marquée", async () => {
    const s = await einAuftrag(); await faelligeAusfuehren({}, { ...s, abschliessen: async () => ({ fehler: true, code: "" }) });
    S.kv["state:mehrleistungen"] = [structuredClone(ML)]; s.l[0].abgelaufen = true;
    await faelligeAusfuehren({}, s); expect(nachtraege()).toHaveLength(1); expect(ml()).toMatchObject({ status: "uebernommen", nachtragId: nachtraege()[0].id });
  });
  it("seuls les trois gestes vérifiés se refont ; tout geste avec un effet exige la réservation", () => {
    const pj = gestenAlle().filter((g) => g.id.startsWith("pj."));
    expect(pj.filter((g) => g.wiederholbar).map((g) => g.id.split(".").pop()).sort()).toEqual(["mehrleistungAlsNachtrag", "nachtragAusLosBeantragen", "nachtragStatusSetzen"]);
    expect(pj.filter((g) => g.ausfuehren && !g.reservieren)).toEqual([]);
  });
});

describe("P3 lot 4 · trois lignes, aucun effet", () => {
  const vor = (t) => new Date(Date.now() - t * 86400000).toISOString();
  const von = (s, g) => s.l.filter((a) => a.geste.endsWith(g));
  const lauf = async (s = server()) => { const r = await vernetzungLauf(s); await vernetzungLauf(s); return { s, r }; };
  const stumm = async (s) => { const v = structuredClone(S.kv); s.frist(); await faelligeAusfuehren({}, s); expect(S.kv).toEqual(v); expect(S.glocken).toEqual([]); };
  const brett = (items, lesungen = {}) => { S.kv = { "state:mehrleistungen": [], "state:nachtraege": [], "state:projekte": [], "state:anschlaege": { items }, "state:anschlag_lesungen": lesungen, "state:dispoprofiles": {}, "app:stammdaten": { mitarbeiter: [{ id: "w1", name: "A", funktion: "x" }, { id: "w2", name: "B", funktion: "x" }] } }; };
  const A = (id, tage, mehr = {}) => ({ id, titel: "Geheim", text: "t", zielgruppe: ["mitarbeiter"], ts: vor(tage), ...mehr });
  it("Aushang : 3 à 30 jours et quelqu'un manque → une ligne ; tout signé, trop jeune, trop vieux, abgelaufen → rien ; changé → redit", async () => {
    brett([A("a", 5), A("b", 5), A("c", 1), A("d", 60), A("e", 9, { gueltigBis: "2020-01-01" })], { b: { w1: vor(1), w2: vor(1) }, a: { w1: vor(1) } });
    const { s } = await lauf(); expect(von(s, "aushangOffen").map((a) => [a.entwurf.aushangId, a.status])).toEqual([["a", "vorschlag"]]);
    expect(JSON.stringify(s.l)).not.toContain("Geheim"); await stumm(s);
    S.kv["state:anschlaege"].items[0].inhaltGeaendertAm = vor(4); await lauf(s); expect(von(s, "aushangOffen")).toHaveLength(1);   // moins d'une heure : pas relu
    _hinweiseVergessen(); await lauf(s); expect(von(s, "aushangOffen")).toHaveLength(2);
  });
  it("Aushang : source tombée ou sans droit → aucune ligne", async () => {
    for (const k of ["state:anschlaege", "state:anschlag_lesungen", "app:stammdaten", "state:dispoprofiles"]) { brett([A("a", 5)]); S.lesefehler = k; const { s, r } = await lauf(); S.lesefehler = null; expect(von(s, "aushangOffen")).toEqual([]); expect(r.fehler).toBe(1); }
    S.drole = "lohn"; expect(von((await lauf()).s, "aushangOffen")).toEqual([]);
  });
  it("Nachweis : Prüfung ou eingereicht, avec montant, sans pièce → une ligne ; sinon rien", async () => {
    const N = (id, status, mehr = {}) => ({ id, nr: id, projektId: "p1", status, betrag: 5, ts: vor(1), [`${status}Ts`]: vor(1), ...mehr });
    S.kv["state:mehrleistungen"] = []; S.kv["state:nachtraege"] = [N("a", "eingereicht"), N("b", "pruefung"), N("c", "pruefung", { lnIds: ["l"] }), N("d", "eingereicht", { betrag: 0 }), N("e", "genehmigt"), N("f", "erfasst")];
    const { s } = await lauf(); expect(von(s, "nachweisFehlt").map((a) => [a.entwurf.id, a.entwurf.stand, a.status])).toEqual([["a", "eingereicht", "vorschlag"], ["b", "in Prüfung", "vorschlag"]]); await stumm(s);
  });
  it("Behinderung : la règle de l'écran, 14 jours, une seule lecture par heure ; déjà Nachtrag, autre Baustelle, sans droit, clé AUS → rien ; panne dite", async () => {
    const e = (id, bs) => ({ id: `e${id}`, baustelle: bs, tag: vor(2).slice(0, 10), behinderungen: [{ id, art: "wetter", text: "Geheim" }] });
    const da = () => { S.kv = { "state:mehrleistungen": [], "state:projekte": [{ id: "p1", titel: "T", baustellen: ["Bf Test"] }], "state:nachtraege": [{ id: "n", projektId: "p1", ref: "bh:b2", status: "erfasst", betrag: 0, ts: vor(1) }] };
      S.buch = [e("b1", "Bf Test"), e("b2", "Bf Test"), e("b3", "Anderswo")]; S.buchDarf = true; S.buchAn = true; S.gelesen = []; _hinweiseVergessen(); };
    da(); const { s } = await lauf(); expect(von(s, "behinderungAlsNachtrag").map((a) => [a.entwurf, a.status])).toEqual([[{ behinderungId: "b1", projektId: "p1", projektNr: "", tag: vor(2).slice(0, 10), art: "Wetter" }, "vorschlag"]]);
    expect(S.gelesen).toHaveLength(1); expect(JSON.stringify(s.l)).not.toContain("Geheim"); await stumm(s);
    for (const [k, v] of [["buchDarf", null], ["buchDarf", false], ["buchAn", false]]) { da(); S[k] = v; expect(von((await lauf()).s, "behinderungAlsNachtrag")).toEqual([]); expect(S.gelesen).toEqual([]); }
    da(); S.kv["app:stammdaten"] = { mitarbeiter: [] }; S.buchFehler = true; expect((await lauf()).r.fehler).toBe(1);
  });
  it("les trois n'ont pas d'exécuteur et restent à 2", () => { for (const g of ["pj.anschlaege.erinnern.aushangOffen", "nachweisFehlt", "behinderungAlsNachtrag"]) { const x = gestenAlle().find((y) => y.id.endsWith(g)); expect([x.ausfuehren, x.deckel]).toEqual([null, 2]); } });
});
