// ============================================================
//  M3 · AUDIT LN (08.12.2026) — C25 + C1, BOUT EN BOUT : plan → planFolger → LN Büro NUMÉROTÉ, avec 4 projets Büro.
//  Ordre de la propriétaire : la naissance des LN Büro est AUTOMATIQUE. Magasin en mémoire (vraie porte
//  dokumentAblage), tirage du serveur simulé (lnNummerZuteilerSetzen). DONNÉES INVENTÉES (préfixe « P- »).
//  ROUGE sur c7856fce90 : la grappe que deux projets Büro revendiquent ne fait rien naître ; un LN né sans numéro
//  n'en reçoit jamais ; le LN choisi par le LN-Manager parmi plusieurs projets ne tire pas son numéro.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { emptyBlock } from "../../lib/woche.js";

vi.mock("../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test", sitzungOertlichSchliessen: () => {},
}));
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } },
}));

const SD = { mitarbeiter: [
  { id: "m1", name: "P-Sakra Muster", personalnr: "4711", funktionen: ["150 SA"] },
  { id: "m2", name: "P-Arbeiter Muster", personalnr: "4712", funktionen: ["150 SA"] }],
  kunden: [{ name: "P-Infrago", lnwTyp: "infrago", vorlageVersion: "erfunden" }] };
const P = (id, b, mehr) => ({ id, name: id, ln_modus: "infrago_buero", ln_buchstabe: b, ...mehr });
const PF = P("p-f", "F", { anrs: ["A-9001"], baustellen: ["P-Baustelle Markt"] });
const PK = P("p-k", "K", { anrs: ["A-9002"] });
const PL = P("p-l", "L", { anrs: ["A-9003"] });
const PM = P("p-m", "M", { anrs: ["A-9004"] });
const VIER = [PF, PK, PL, PM];

function block(baustelle, anr, sidBasis) {
  const b = emptyBlock();
  b.titles = Array(7).fill(baustelle);
  b.days[0] = { ...b.days[0], uhrzeit: "06:00-14:30", kunde: "P-Infrago", anr, sid: `${sidBasis}-0` };
  b.days[1] = { ...b.days[1], uhrzeit: "06:00-14:30", kunde: "P-Infrago", anr, sid: `${sidBasis}-1` };
  b.pers = [
    { perDay: Array(7).fill(null).map((_, i) => (i < 2 ? { funktion: "150 SA", gemeldet: "P-Sakra Muster" } : {})) },
    { perDay: Array(7).fill(null).map((_, i) => (i < 2 ? { funktion: "150 SA", gemeldet: "P-Arbeiter Muster" } : {})) },
  ];
  return b;
}
/** Un Kasten par projet ; le 4e (« P-Baustelle Markt », A-9004) est revendiqué par PM (A-Nummer) ET PF (nom de Baustelle). */
const plan = () => ({ stammdaten: SD, weeks: [{ tag: "15.06-21.06.26", monday: "2026-06-15", blocks: [
  block("P-Baustelle Eins", "A-9001", "s1"), block("P-Baustelle Zwei", "A-9002", "s2"),
  block("P-Baustelle Drei", "A-9003", "s3"), block("P-Baustelle Markt", "A-9004", "s4")] }] });

function speicher() {
  const tisch = new Map();
  vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {}, removeItem: () => {} });
  vi.stubGlobal("window", {
    addEventListener: () => {}, atob: (s) => globalThis.atob(s), btoa: (s) => globalThis.btoa(s),
    storage: {
      async get(key) { const r = tisch.get(key); return r ? { value: r.value, version: r.version, da: true } : null; },
      async set(key, value) { const r = tisch.get(key); const v = (r ? r.version : 0) + 1; tisch.set(key, { value, version: v }); return { version: v }; },
      subscribe() { return () => {}; },
    },
  });
}
afterEach(() => { vi.unstubAllGlobals(); });

async function welt({ zuteilen = null, auditFix = true } = {}) {
  speicher();
  vi.resetModules();
  const PF_ = await import("../../lib/dokument/planFolger.js");
  const { dokumentAblage } = await import("../../lib/dokument/ablage.js");
  const PB = await import("../../modules/ln/projektBuero.js");
  const BR = await import("../../modules/ln/lnNummerBruecke.js");
  PB.lnProjektBueroSetzen(true);
  const AF = await import("../../modules/ln/auditFix1208.js"); AF.lnAuditFixSetzen(auditFix);   // C25 vit sous ln:audit_fix_1208 : ces bancs sont AN
  const zaehler = new Map();
  BR.lnNummerZuteilerSetzen(zuteilen || (async (projektKey) => { const n = (zaehler.get(projektKey) || 0) + 1; zaehler.set(projektKey, n); return { ok: true, n }; }));
  BR.lnNummerZuordnerSetzen(async () => ({ ok: true }));
  const lauf = (data, bp = VIER) => PF_.planFolgen(data, { ablage: dokumentAblage, bueroProjekte: bp, aufKommando: false, akteMitCheckliste: false, nachKommando: false });
  const lns = async () => (await dokumentAblage.liste()).filter((d) => String(d.vorlage).startsWith("LNW-"));
  return { PF: PF_, dokumentAblage, PB, BR, lauf, lns };
}

describe("C25 : 4 projets Büro, chaque Kasten planifié fait naître SON LN numéroté, sans geste", () => {
  it("plan → planFolger : 4 LN Büro, chacun avec le numéro de SON projet ; la grappe revendiquée par deux projets va à celui de son A-Nummer (pas à celui de son nom)", async () => {
    const w = await welt();
    const bilanz = await w.lauf(plan());
    const l = await w.lns();
    expect(bilanz.uebersprungen.filter((u) => /mehrere_buero/.test(u))).toEqual([]);
    expect(l).toHaveLength(4);
    const projekte = l.map((d) => d.lnProjekt).sort();
    expect(projekte).toEqual(["p-f", "p-k", "p-l", "p-m"]);
    expect(l.map((d) => d.lnNummer).sort()).toEqual(["F-2026-0001", "K-2026-0001", "L-2026-0001", "M-2026-0001"]);
    expect(new Set(l.map((d) => d.lnNummer)).size).toBe(4);
    // un second passage ne tire rien de plus
    await w.lauf(plan());
    expect((await w.lns()).map((d) => d.lnNummer).sort()).toEqual(l.map((d) => d.lnNummer).sort());
    w.PB.lnProjektBueroSetzen(null); w.BR.lnNummerZuteilerSetzen(null); w.BR.lnNummerZuordnerSetzen(null);
  }, 120000);

  it("AUS (ln:audit_fix_1208) : plusieurs projets Büro = le refus d'hier, aucune règle C25", async () => {
    const PB = await import("../../modules/ln/projektBuero.js");
    const a = { id: "a", pnr: "G1", anrs: ["X"], ln_modus: PB.LN_MODUS_INFRAGO_BUERO }, b = { id: "b", anrs: ["X"], ln_modus: PB.LN_MODUS_INFRAGO_BUERO };
    const kopf = { pnr: "G1", anr: "X", baustelle: "Bau" };
    const aus = PB.lnwBueroWahl({ kopf }, [a, b], { an: true, auditFix: false });
    expect(aus.variante).toBeNull(); expect(aus.mehrere.map((p) => p.id)).toEqual(["a", "b"]);
    expect(PB.lnwBueroWahl({ kopf }, [a, b], { an: true, auditFix: true }).projekt.id).toBe("a");
  });
  it("règle pure : PNR avant A-Nummer avant nom ; ambiguïté au même étage = null (on ne devine pas)", async () => {
    const PB = await import("../../modules/ln/projektBuero.js");
    const a = { id: "a", pnr: "G1", anrs: ["X"] }, b = { id: "b", anrs: ["X"], baustellen: ["Bau"] };
    expect(PB.bueroProjektEindeutig([a, b], [{ pnr: "G1", anr: "X", baustelle: "Bau" }]).id).toBe("a");
    expect(PB.bueroProjektEindeutig([a, b], [{ anr: "X", baustelle: "Bau" }])).toBeNull();
    expect(PB.bueroProjektEindeutig([b, { id: "c", baustellen: ["Bau"] }], [{ anr: "Y", baustelle: "Bau" }])).toBeNull();
    expect(PB.bueroProjektEindeutig([{ id: "c", baustellen: ["Bau"] }, b], [{ baustelle: "Bau" }, { anr: "X" }]).id).toBe("b");
  });

  it("vraie ambiguïté (deux projets, même A-Nummer) : le choix du LN-Manager (lnProjekt d'un LN de la grappe) est repris par le planFolger", async () => {
    const w = await welt();
    const PX = P("p-x", "X", { anrs: ["A-9001"] });
    const bp = [PF, PX];
    const data = { stammdaten: SD, weeks: [{ tag: "15.06-21.06.26", monday: "2026-06-15", blocks: [block("P-Baustelle Eins", "A-9001", "s1")] }] };
    const vorher = await w.lauf(data, bp);
    expect(vorher.uebersprungen.some((u) => /mehrere_buero/.test(u))).toBe(true);
    expect(await w.lns()).toEqual([]);
    // le LN-Manager choisit PX à l'écran (LnwVorbereitung → bueroProjektId) : le LN naît avec lnProjekt p-x
    const { lnwPlanFassung } = await import("../../lib/lnwPlanEingaben.js");
    const { checklisteGrappen } = await import("../../lib/checkliste.js");
    const g = checklisteGrappen({ weeks: data.weeks })[0];
    const [v] = lnwPlanFassung({ ...data, bueroProjekte: bp, bueroProjektId: "p-x" }, g).vorbereitungen;
    expect(v.entwurf.lnProjekt).toBe("p-x");
    const PBm = await import("../../modules/ln/projektBuero.js");
    const BRm = await import("../../modules/ln/lnNummerBruecke.js");
    const r = await w.dokumentAblage.nachfuehren({ ...v.entwurf, baustellen: [g.baustelle].filter(Boolean), von: "P-LN-Management", grund: "Test",
      lnNummerHolen: () => BRm.lnNummerFuerGeburt({ projekt: PBm.bueroProjektFuerDokument(v.entwurf, bp), jahr: 2026 }) });
    expect(r.dokument.lnNummer, "le choix du LN-Manager tire le numéro de SON projet").toBe("X-2026-0001");
    const nachher = await w.lauf(data, bp);
    expect(nachher.uebersprungen.some((u) => /mehrere_buero/.test(u))).toBe(false);
    const l = await w.lns();
    expect(l.map((d) => d.lnProjekt)).toEqual(["p-x"]);
    w.PB.lnProjektBueroSetzen(null); w.BR.lnNummerZuteilerSetzen(null); w.BR.lnNummerZuordnerSetzen(null);
  }, 120000);
});

describe("C1 : un LN Büro né SANS numéro le reçoit, jamais un second", () => {
  it("serveur en panne à la naissance → au passage suivant, le numéro est tiré et posé sur place", async () => {
    let panne = true; let n = 0;
    const w = await welt({ zuteilen: async () => (panne ? { ok: false, grund: "kein_server" } : { ok: true, n: ++n }) });
    const data = { stammdaten: SD, weeks: [{ tag: "15.06-21.06.26", monday: "2026-06-15", blocks: [block("P-Baustelle Zwei", "A-9002", "s2")] }] };
    await w.lauf(data);
    let [d] = await w.lns();
    expect(d.lnProjekt).toBe("p-k");
    expect(d.lnNummer).toBeUndefined();
    panne = false;
    await w.lauf(data);
    [d] = await w.lns();
    expect(d.lnNummer).toBe("K-2026-0001");
    await w.lauf(data);
    expect((await w.lns())[0].lnNummer).toBe("K-2026-0001");
    expect(n, "un seul tirage").toBe(1);
    w.PB.lnProjektBueroSetzen(null); w.BR.lnNummerZuteilerSetzen(null); w.BR.lnNummerZuordnerSetzen(null);
  }, 120000);

  it("« Nummer ziehen » (LN-Postfach) : tire par la porte nachfuehren ; refusé sur un LN qui en porte un", async () => {
    let panne = true; let n = 0;
    const w = await welt({ zuteilen: async () => (panne ? { ok: false } : { ok: true, n: ++n }) });
    const data = { stammdaten: SD, weeks: [{ tag: "15.06-21.06.26", monday: "2026-06-15", blocks: [block("P-Baustelle Drei", "A-9003", "s3")] }] };
    await w.lauf(data);
    const [d] = await w.lns();
    const Z = await import("../../modules/ln/lnNummerZiehen.js");
    expect(Z.nummerZiehenMoeglich(d, { an: true })).toBe(true);
    const nein = await Z.lnNummerZiehen({ dokumentId: d.id, ablage: w.dokumentAblage, bueroProjekte: VIER, von: "P-LN-Management" }, { an: true });
    expect(nein.refus.code).toBe("ohne_nummer");
    panne = false;
    const ja = await Z.lnNummerZiehen({ dokumentId: d.id, ablage: w.dokumentAblage, bueroProjekte: VIER, von: "P-LN-Management" }, { an: true });
    expect(ja.nummer).toBe("L-2026-0001");
    expect((await w.lns())[0].lnNummer).toBe("L-2026-0001");
    const zweimal = await Z.lnNummerZiehen({ dokumentId: d.id, ablage: w.dokumentAblage, bueroProjekte: VIER, von: "P-LN-Management" }, { an: true });
    expect(zweimal.refus.code).toBe("keine_nummer_noetig");
    expect(n).toBe(1);
    w.PB.lnProjektBueroSetzen(null); w.BR.lnNummerZuteilerSetzen(null); w.BR.lnNummerZuordnerSetzen(null);
  }, 120000);

  it("l'Edge dit la cause et le geste (kern.js#ohneNummerMeldung)", async () => {
    const K = await import("../../../supabase/functions/ln-mail/kern.js");
    expect(K.ohneNummerMeldung({ buchstabe: "F", anzahl: 2 })).toMatch(/2 freigegebene LN haben keine Nummer.*Nummer ziehen/);
    expect(K.ohneNummerMeldung({ buchstabe: "", anzahl: 1 })).toMatch(/LN-Buchstaben setzen.*Nummer ziehen/);
    expect(K.ohneNummerMeldung({ anzahl: 1 })).toContain("F/K/L/M");
  });
});

describe("C25 sous AN (l'état livré) : l'écran du LN-Manager", () => {
  it("la règle tranche → aucune question ; vraie ambiguïté (même A-Nummer) → « Mehrere Büro-Projekte: bitte zuordnen » et un bouton par projet", async () => {
    const { createElement } = await import("react");
    const { renderToStaticMarkup } = await import("react-dom/server");
    const PB = await import("../../modules/ln/projektBuero.js");
    const AF = await import("../../modules/ln/auditFix1208.js");
    const { default: LnwVorbereitung } = await import("../../modules/ln/components/LnwVorbereitung.jsx");
    PB.lnProjektBueroSetzen(true); AF.lnAuditFixSetzen(true);
    try {
      const KOPF = { baustelle: "P-Musterhalt", anr: "A-999001", pnr: "P-2026-77", auftraggeber: "P-Muster Bahn GmbH" };
      const einsatz = (tag) => ({ id: "E-" + tag, name: "P-Sakra Muster", funktion: "150 SA", zweitfunktion: "", status: "", weekTag: "15.06-21.06.26", block: 0, tag, sid: "s-" + tag,
        datum: "2026-06-1" + (5 + tag), von: "06:00", bis: "14:30", uhrzeit: "06:00-14:30", baustelle: "P-Musterhalt", kunde: "InfraGO", anr: "A-999001" });
      const html = (bp) => renderToStaticMarkup(createElement(LnwVorbereitung, { stammdaten: { mitarbeiter: [{ id: "m1", name: "P-Sakra Muster" }], kundenStammdaten: [{ name: "InfraGO" }] },
        kundeName: "InfraGO", ist: null, kopf: KOPF, einsaetze: [einsatz(0), einsatz(1)], dokumente: [], darfSchreiben: true, sakra: "P-Sakra Muster",
        onEntwurfAnlegen: () => null, onSenden: () => null, bueroProjekte: bp }));
      const M = PB.LN_MODUS_INFRAGO_BUERO;
      const entschieden = html([{ id: "p-a", name: "P-A", anrs: ["A-999001"], ln_modus: M }, { id: "p-b", name: "P-B", baustellen: ["P-Musterhalt"], ln_modus: M }]);
      expect(entschieden).not.toContain("Mehrere Büro-Projekte: bitte zuordnen");
      const zweifel = html([{ id: "p-a", name: "P-A", anrs: ["A-999001"], ln_modus: M }, { id: "p-c", name: "P-C", anrs: ["A-999001"], ln_modus: M }]);
      expect(zweifel).toContain("Mehrere Büro-Projekte: bitte zuordnen");
      expect(zweifel).toContain('data-testid="lnwv-buero-wahl-p-a"');
      expect(zweifel).toContain('data-testid="lnwv-buero-wahl-p-c"');
    } finally { PB.lnProjektBueroSetzen(null); AF.lnAuditFixSetzen(null); }
  });
});
