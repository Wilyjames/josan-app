// ============================================================
//  OF-1 · Offenbach (M9, 03.12) — ÉTAPE 3 : ③ le planFolger fait naître le LN Büro (même sous
//  ln:vorbereitet_nur_auf_wunsch / ln:auf_kommando), ⑤ la VRAIE porte `dokumentAblage.freigeben` refuse un LN Büro
//  sans la signature du bureau. Clé ln:projekt_buero_1203 ; AUS = aujourd'hui. Magasin en mémoire, fixtures P-.
// ============================================================
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { emptyBlock } from "../../woche.js";
import { checklisteGrappen } from "../../checkliste.js";

vi.mock("../../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test", sitzungOertlichSchliessen: () => {},
}));
vi.mock("../../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } },
}));

const STRICH = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";
const SD = { mitarbeiter: [
  { id: "m1", name: "P-Sakra Muster", personalnr: "4711", funktionen: ["150 SA"] },
  { id: "m2", name: "P-Arbeiter Muster", personalnr: "4712", funktionen: ["150 SA"] }],
  kunden: [{ name: "P-Infrago", lnwTyp: "infrago", vorlageVersion: "erfunden" }] };
const P_BUERO = { id: "p-of1", name: "P-Projekt Büro", anrs: ["A-9001"], ln_modus: "infrago_buero" };
const P_BUERO2 = { id: "p-of2", name: "P-Projekt Büro 2", baustellen: ["P-Baustelle Muster"], ln_modus: "infrago_buero" };

function weeks() {
  const b = emptyBlock();
  b.titles = Array(7).fill("P-Baustelle Muster");
  b.days[0] = { ...b.days[0], uhrzeit: "06:00-14:30", kunde: "P-Infrago", anr: "A-9001", sid: "s-0" };
  b.days[1] = { ...b.days[1], uhrzeit: "06:00-14:30", kunde: "P-Infrago", anr: "A-9001", sid: "s-1" };
  b.pers = [
    { perDay: Array(7).fill(null).map((_, i) => (i < 2 ? { funktion: "150 SA", gemeldet: "P-Sakra Muster" } : {})) },
    { perDay: Array(7).fill(null).map((_, i) => (i < 2 ? { funktion: "150 SA", gemeldet: "P-Arbeiter Muster" } : {})) },
  ];
  return [{ tag: "15.06-21.06.26", monday: "2026-06-15", blocks: [b] }];   // passé : on ne signe pas avant la prestation
}
const DATA = { weeks: weeks(), stammdaten: SD };
const GRUPPE = checklisteGrappen({ weeks: DATA.weeks })[0];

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
// M3 AUDIT C25 (08.12.2026, allumage) — motif : ce banc décrit la règle OF-1 d'avant C25 (« plusieurs projets Büro : jamais de choix
// automatique »). Sous ln:audit_fix_1208 AN (l'état livré), C25 choisit par la règle déterministe (ordre de la propriétaire) :
// prouvé AN par src/__tests__/m3-ln-audit-1208/c25-*. Ici la clé est donc posée AUS, explicitement ; rien d'autre ne change.
const AF1208 = await import("../../../modules/ln/auditFix1208.js");
beforeEach(() => { AF1208.lnAuditFixSetzen(false); });
afterEach(() => { vi.unstubAllGlobals(); AF1208.lnAuditFixSetzen(null); });

async function module() {
  const PF = await import("../planFolger.js");
  const LP = await import("../../lnPapier.js");
  const PB = await import("../../../modules/ln/projektBuero.js");
  return { PF, LP, PB };
}

describe("OF-1 ③ planFolger : le LN Büro naît du plan", () => {
  it("le banc a une grappe qui prépare un LN Infrago aujourd'hui", async () => {
    const { PF } = await module();
    const ab = PF.planAbleiten(DATA, GRUPPE);
    expect(ab.ln.length).toBeGreaterThan(0);
    expect(ab.ln[0].entwurf.vorlage).toBe("LNW-INFRAGO");
  });

  it("AUS : bueroProjekte ne change rien (JSON identique), même sous « nur auf Wunsch »", async () => {
    const { PF, LP, PB } = await module();
    PB.lnProjektBueroSetzen(false);
    for (const wunsch of [false, true]) {
      LP.lnVorbereitetNurAufWunschSetzen(wunsch);
      expect(JSON.stringify(PF.planAbleiten({ ...DATA, bueroProjekte: [P_BUERO] }, GRUPPE))).toBe(JSON.stringify(PF.planAbleiten(DATA, GRUPPE)));
    }
    LP.lnVorbereitetNurAufWunschSetzen(null); PB.lnProjektBueroSetzen(null);
  });

  it("AN, un projet Büro : sous « nur auf Wunsch » sans commande, le LN naît quand même (LN-Art forcée)", async () => {
    const { PF, LP, PB } = await module();
    PB.lnProjektBueroSetzen(true); LP.lnVorbereitetNurAufWunschSetzen(true);
    const ohne = PF.planAbleiten(DATA, GRUPPE);
    expect(ohne.ln).toEqual([]);
    expect(ohne.uebersprungen).toContain("ln_papier");
    const mit = PF.planAbleiten({ ...DATA, bueroProjekte: [P_BUERO] }, GRUPPE);
    expect(mit.buero).toBe(true);
    expect(mit.ln.length).toBeGreaterThan(0);
    expect(mit.ln.every((v) => v.entwurf.vorlage === "LNW-INFRAGO")).toBe(true);   // le rangé = l'entwurf ; la variante se recalcule à la lecture
    // plusieurs projets Büro : rien ne naît, le motif le dit
    const zwei = PF.planAbleiten({ ...DATA, bueroProjekte: [P_BUERO, P_BUERO2] }, GRUPPE);
    expect(zwei.ln).toEqual([]);
    expect(zwei.uebersprungen).toContain("lnw_mehrere_buero_projekte");
    LP.lnVorbereitetNurAufWunschSetzen(null); PB.lnProjektBueroSetzen(null);
  });

  it("AN, ln:auf_kommando : le LN Büro naît (commandé d'office) ; un LN ordinaire attend le clic", async () => {
    const { PF, PB } = await module();
    PB.lnProjektBueroSetzen(true);
    const auftraege = [];
    const ablage = { async nachfuehren(a) { auftraege.push(a); return a.keineGeburt ? { art: "unveraendert", keineGeburt: true } : { art: "angelegt", dokument: { id: "dok-" + auftraege.length } }; } };
    const opts = { ablage, aufKommando: true, akteMitCheckliste: false, nachKommando: false };
    const ohne = await PF.planFolgen(DATA, { ...opts, bueroProjekte: null });
    expect(ohne.ln.angelegt).toEqual([]);
    const lnOhne = auftraege.filter((a) => a.vorlage === "LNW-INFRAGO");
    expect(lnOhne.every((a) => a.keineGeburt)).toBe(true);
    auftraege.length = 0;
    const mit = await PF.planFolgen(DATA, { ...opts, bueroProjekte: [P_BUERO] });
    expect(mit.ln.angelegt.length).toBeGreaterThan(0);
    expect(auftraege.filter((a) => a.vorlage === "LNW-INFRAGO").every((a) => !a.keineGeburt)).toBe(true);
    PB.lnProjektBueroSetzen(null);
  });
});

describe("OF-1 ⑤ la porte dokumentAblage.freigeben", () => {
  it("AN : LN Büro non signé → refus « Freigabe erst nach der Unterschrift des LN-Managements » ; signé (variante figée) → la garde passe", async () => {
    speicher();
    vi.resetModules();
    const { dokumentAblage } = await import("../ablage.js");
    const { gabaritFuerDokument } = await import("../gabarite.js");
    const { lnwPlanFassung } = await import("../../lnwPlanEingaben.js");
    const PB = await import("../../../modules/ln/projektBuero.js");
    const [v] = lnwPlanFassung(DATA, GRUPPE).vorbereitungen;
    const angelegt = await dokumentAblage.nachfuehren({ ...v.entwurf, baustellen: [GRUPPE.baustelle].filter(Boolean), von: "P-LN-Management", grund: "Test" });
    expect(angelegt.refus, JSON.stringify(angelegt.refus)).toBeUndefined();
    const dok = angelegt.dokument;
    const G = gabaritFuerDokument(dok, { variante: "infrago_buero" });

    PB.lnProjektBueroSetzen(true);
    const nein = await dokumentAblage.freigeben(dok.id, { von: "P-LN-Management", gabarit: G });
    expect(nein.refus.code).toBe("unterschrift_vor_freigabe");
    expect(nein.refus.text).toBe("Freigabe erst nach der Unterschrift des LN-Managements");
    expect((await dokumentAblage.liste()).find((d) => d.id === dok.id).entscheidungen).toEqual([]);
    // par le projet seul (Postfach : pas de gabarit Büro passé)
    const neinP = await dokumentAblage.freigeben(dok.id, { von: "P-LN-Management", bueroProjekt: P_BUERO });
    expect(neinP.refus.code).toBe("unterschrift_vor_freigabe");
    // un projet qui lève l'obligation (unterschrift_vor_freigabe = nein) : la garde passe
    PB.lnProjektBueroSetzen(false);   // AUS : la garde n'existe pas (pure : bueroFreigabeRefus → null)
    expect(PB.bueroFreigabeRefus({ dokument: dok, gabarit: G, projekt: P_BUERO })).toBeNull();
    PB.lnProjektBueroSetzen(true);
    const s = await dokumentAblage.unterschreiben(dok.id, G, { zone: "ln_management", bild: STRICH,
      person: { name: "P-LN-Management", drole: "chefin" }, einsaetze: [], kundenName: "" });
    expect(s.refus, JSON.stringify(s.refus)).toBeUndefined();
    const gelesen = (await dokumentAblage.liste()).find((d) => d.id === dok.id);
    expect(gelesen.variante).toBe("infrago_buero");
    const ja = await dokumentAblage.freigeben(dok.id, { von: "P-LN-Management" });
    expect(ja.refus && ja.refus.code).not.toBe("unterschrift_vor_freigabe");
    PB.lnProjektBueroSetzen(null);
  }, 60000);
});
