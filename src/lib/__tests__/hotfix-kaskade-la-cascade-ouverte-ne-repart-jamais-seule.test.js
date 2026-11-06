// ============================================================
//  HOTFIX KASKADE · 06.11.2026 (base ca85b48a4) — UNE CASCADE OUVERTE NE
//  REPART JAMAIS D'ELLE-MÊME, ET UN VERROU QU'ON N'A PAS PU LIRE N'EST PAS UN
//  VERROU OUVERT.
//
//  L'INCIDENT (staging, nuit du 05 au 06.11.2026, passage « écritures
//  bloquées ») : deux défauts de la cascade de suppression de Baustelle.
//   ① `kaskadeLohnmonateGesperrt` rendait `[]` sur une erreur, une exception,
//     une réponse illisible ou sans client : « je n'ai pas pu lire le mois de
//     paie clos » se lisait « aucun mois clos », et la cascade partait.
//   ② la reprise des cascades ouvertes (`baustelleKaskadenWiederaufnehmen`)
//     partait seule au premier geste de la session (OfflineLeiste,
//     lib/kaskadeNachholen.js), reconstruisait le plan sur les semaines
//     ACTUELLES et, avec `wiederaufnahme:true`, ne réécrivait jamais ces
//     semaines : sur une semaine qui porte encore les Kästen de la Baustelle,
//     elle renumérotait ist/anwesen et vidait conf du Kasten suivant.
//  Plus, dans le même lot : 1 bis (le refus serveur à `tabellen` laissait le
//  lot `speicher` partir), et H1 de l'audit prod (H1.1 rôle par défaut, H1.2
//  Vorprüfung fail-closed, H1.3 fil de chat lu en échec puis vidé).
//
//  CE BANC NE PARLE À AUCUN SERVEUR : `supabase` est un faux qui rend des
//  thenables NUS (leçon du n°447) ; le magasin est la mémoire (MEM) ou, pour
//  H1.3, un faux `window.storage` ; la serrure réseau des bancs reste posée.
//  Toutes les données sont inventées.
//
//  NON COUVERT, À DESSEIN (dit ici, prouvé en ⑨) :
//   · QUAND `tabellen` REFUSE, trois branches ont DÉJÀ écrit, parce qu'elles
//     passent avant elle : `chat` (les `chat:konv:*` déplacés — l'index
//     `state:chatindex`, lui, part avec le lot et n'est donc PAS écrit),
//     `dateien` (`file:<id>` à null) et `dateiindex` (lignes de
//     `state:fileindex`). Les rendre après `tabellen` est un réordonnancement
//     des branches : il appartient au train 22, pas à ce correctif. La branche
//     `chat` est alors marquée TOMBÉE au journal (« verschoben, Index nicht
//     geschrieben »), et aucune reprise ne la rejoue (2 bis).
//   · Une coupure APRÈS le lot et AVANT que l'écran n'écrive les semaines
//     laisse des magasins renumérotés sous des semaines qui portent encore
//     les Kästen. Aucune reprise ne peut réparer cela sans renuméroter une
//     seconde fois : elle refuse (⑥), l'outil d'abandon est un lot séparé.
//   · OfflineLeiste n'est pas monté (ni jsdom ni @testing-library ici) : son
//     câblage est épinglé par lecture de source (⑤), comme n°454 ⑪ et S33 ⑧.
// ============================================================
import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";

// ------------------------------------------------------------
//  Le faux serveur. `rpc` rend un THENABLE NU (ni catch, ni finally).
// ------------------------------------------------------------
let RPC = [];
let REGELN = {};
let CLIENT_DA = true;
const WIRFT = Symbol("wirft");
const ABGELEHNT = Symbol("abgelehnt");
const konstrukteur = (wert) => ({ then: (ok) => { ok(wert); } });
const abgelehnt = (fehler) => ({ then: (_ok, nein) => { nein(fehler); } });
const STANDARD = {
  baustelle_lohnmonate_gesperrt: () => ({ data: [], error: null }),
  app_state_probe: () => ({ data: "ok", error: null }),
  baustelle_loeschen_vorschau: () => ({ data: { zeilen: 3, details: { "baustelle:zeiterfassung.baustelle": 3 }, gesperrt: [] }, error: null }),
  baustellen_loeschlauf_oeffnen: () => ({ data: "00000000-0000-4000-8000-0000000ca085", error: null }),
  baustelle_tabellen_loeschen: () => ({ data: { zeilen: 3 }, error: null }),
  baustellen_loeschlauf_schliessen: () => ({ data: null, error: null }),
  divergenz_quelle_aufheben: () => ({ data: null, error: null }),
  divergenz_setzen: () => ({ data: null, error: null }),
};
function bankRpc(nom, args) {
  RPC.push({ nom, args });
  const regel = REGELN[nom] || STANDARD[nom];
  const r = regel ? regel(args) : { data: null, error: null };
  if (r === WIRFT) throw new Error("Netzabbruch (Bank): " + nom);
  if (r === ABGELEHNT) return abgelehnt(new Error("Netzabbruch (Bank, Promise): " + nom));
  return konstrukteur(r);
}
vi.mock("../../supabase.js", () => ({
  supabase: {
    get rpc() { return CLIENT_DA ? bankRpc : undefined; },
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null }) }) }) }),
  },
}));

const S = await import("../storage.js");
const { MEM, sGet, sSet, setDemo, setGlobalDemo, setzeSchreibBeobachter } = S;
const K = await import("../baustelleCascade.js");
const N = await import("../kaskadeNachholen.js");
const J = await import("../kaskade-journal.js");
const { setVerlaufAkteur } = await import("../verlauf.js");
const { istLeseRpc } = await import("../leseAufrufe.js");
const { slug } = await import("../format.js");
const { darfSchreiben, schreibRechteAktuell } = await import("../roles.js");
const { _leseFehlerVergessen } = await import("../leseFehler.js");

const TAG = "05.10-11.10.26";
const A = "WIL-A01", B = "WIL-B02", C = "WIL-C03", X = "WIL-X09";
const block = (t) => ({ titles: [t, "", "", "", "", "", ""],
  days: Array(7).fill(null).map(() => ({ uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "" })),
  pers: [], mat: [] });
const woche = (titel) => ({ tag: TAG, monday: "2026-10-05T00:00:00.000Z", blocks: titel.map(block) });
const wochen = () => [woche([A, B, C])];
const KID_B = J.kaskadeId(K.KASKADE_ART_BAUSTELLE, [B]);
const KID_X = J.kaskadeId(K.KASKADE_ART_BAUSTELLE, [X]);
const planB = (w = wochen()) => K.baustellenLoeschplan(w, { weekTag: TAG, bi: 1, baustelle: B });
const planBX = () => K.baustellenLoeschplan(wochen(), { baustellen: [B, X] });
const planZeile = () => K.baustellenLoeschplan(wochen(), { weekTag: TAG, bi: 1, bis: [1] });
const MASTER = { name: "Sarah Kim", drole: "master" };
const EINSATZ = { name: "Osman Yilmaz", drole: "einsatzleiter" };

/** Le monde : C (bi 2) a ses heures, sa présence et sa confirmation ; B02 et X09 ont des factures. */
async function welt() {
  await sSet("state:finanzen", { rechnungen: [{ id: "r-b02", baustelle: B, betrag: 100 },
    { id: "r-x09", baustelle: X, betrag: 50 }, { id: "r-c03", baustelle: C, betrag: 70 }] });
  await sSet("state:ln", { [`${TAG}|1`]: { nr: "LN-B02" }, [`${TAG}|2`]: { nr: "LN-C03" } });
  await sSet("state:ist", { [`${TAG}_2_0`]: { stunden: 8, wer: "m3" } });
  await sSet("state:anwesen", { [`${TAG}_2_0`]: { da: true } });
  await sSet("state:conf", { [`${TAG}_m3`]: { ok: true } });
}
const rechnungen = async () => ((await sGet("state:finanzen", {})).rechnungen || []).map((r) => r.id).sort();
const positionen = async () => JSON.stringify([await sGet("state:ist", {}), await sGet("state:anwesen", {}), await sGet("state:conf", {})]);
const SPEICHER = ["state:finanzen", "state:ln", "state:ist", "state:anwesen", "state:conf"];
const schreibRpc = () => RPC.map((r) => r.nom).filter((n) => !istLeseRpc(n) && n !== "app_state_probe");
const geste = (plan, o = {}) => K.baustelleSidecarsLoeschen(plan, { wer: "Bank", grund: "Probe", drole: "master", ...o });
/** Joue `fn` et rend ce qu'il a rendu (ou jeté) et les clés que le magasin a écrites. */
async function mitSpur(fn) {
  const keys = [];
  setzeSchreibBeobachter((k) => keys.push(String(k)));
  try {
    const r = await Promise.resolve().then(fn).then((v) => ({ v, e: null }), (e) => ({ v: null, e }));
    return { ...r, keys };
  } finally { setzeSchreibBeobachter(null); }
}
/** Une intention ouverte telle que la nuit l'a laissée : chat/dateien/dateiindex faits, tabellen tombée. */
async function offeneAbsicht({ id = KID_B, ziele = [B], drole = "master", planAbdruck, erledigt = ["chat", "dateien", "dateiindex"], fehler = ["tabellen"] } = {}) {
  await J.absichtSchreiben({ id, art: K.KASKADE_ART_BAUSTELLE, wer: "Nina Brandt", drole, grund: "storniert",
    ziele, zweige: K.KASKADE_ZWEIGE, ...(planAbdruck !== undefined ? { planAbdruck } : {}) });
  for (const z of erledigt) await J.zweigErledigt(id, z);
  for (const z of fehler) await J.zweigGescheitert(id, z, new Error("42501 Diese Rolle darf keinen Loeschlauf oeffnen"));
  return J.kaskadeLesen(id);
}

beforeEach(() => {
  setDemo(false); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  RPC = []; REGELN = {}; CLIENT_DA = true;
  setzeSchreibBeobachter(null);
  setVerlaufAkteur(MASTER);
  try { N._kaskadenNachholenVergessen(); } catch { /* rien */ }
});
afterEach(() => { setzeSchreibBeobachter(null); setVerlaufAkteur(null); });

// ============================================================
//  ① LE VERROU DES MOIS DE PAIE CLOS, ILLISIBLE SOUS TOUTES SES FORMES
// ============================================================
const FORMEN = [
  ["erreur rendue", () => ({ data: null, error: { code: "57014", message: "statement timeout" } })],
  ["exception", () => WIRFT],
  ["promesse rejetée", () => ABGELEHNT],
  ["data null", () => ({ data: null, error: null })],
  ["data non tableau (texte)", () => ({ data: "2026-09", error: null })],
  ["data non tableau (objet)", () => ({ data: { gesperrt: ["2026-09"] }, error: null })],
];
// Le refus se compare à un LITTÉRAL, jamais à `String(K.…)` : sur la base, la
// constante n'existe pas, `plan.stopp` non plus, et « "undefined" contient
// "undefined" » rendait VERTS les six cas `baustellenLoeschplanAlle` (mesuré au
// premier passage sur ca85, corrigé avant de compter les rouges).
const UNLESBAR = /Lohnmonate konnten nicht gelesen werden/;
describe("① le verrou illisible arrête la cascade AVANT sa première écriture, pour tous les appelants", () => {
  it("① le refus est NOMMÉ et EXPORTÉ, en allemand", () => {
    expect(typeof K.KASKADE_LOHNMONAT_UNLESBAR, "KASKADE_LOHNMONAT_UNLESBAR exporté").toBe("string");
    expect(K.KASKADE_LOHNMONAT_UNLESBAR).toMatch(/Lohnmonate.*nicht gelesen/);
  });
  for (const [form, regel] of FORMEN) {
    it(`① ${form} — suppression directe : refus nommé, AUCUNE écriture (KV, table, intention)`, async () => {
      await welt();
      REGELN.baustelle_lohnmonate_gesperrt = regel;
      const r = await mitSpur(() => geste(planB()));
      expect(r.e, "la cascade s'arrête").toBeTruthy();
      expect(String(r.e && r.e.message), "avec le refus nommé").toMatch(UNLESBAR);
      expect(r.keys, "aucune écriture KV — ni magasin, ni journal, ni audit").toEqual([]);
      expect(schreibRpc(), "aucune écriture de table").toEqual([]);
      expect(await J.offeneKaskaden(), "aucune intention de journal").toEqual([]);
      expect(await rechnungen(), "rien n'est supprimé").toEqual(["r-b02", "r-c03", "r-x09"]);
    });
    it(`① ${form} — baustellenLoeschplanAlle : plan.stopp, la question n'est jamais posée`, async () => {
      await welt();
      REGELN.baustelle_lohnmonate_gesperrt = regel;
      const r = await mitSpur(() => K.baustellenLoeschplanAlle(wochen(), { weekTag: TAG, bi: 1, baustelle: B }));
      expect(r.e, "le plan est RENDU, pas jeté (l'écran le dit avant la question)").toBeNull();
      expect(r.v && r.v.stopp, "plan.stopp est posé").toBeTruthy();
      expect(String(r.v.stopp), "plan.stopp porte le refus nommé").toMatch(UNLESBAR);
      expect(r.keys, "rien n'est écrit").toEqual([]);
    });
  }
  it("① un SEUL nom en échec sur plusieurs suffit à tout arrêter", async () => {
    await welt();
    REGELN.baustelle_lohnmonate_gesperrt = (a) => (a.p_baustelle === X ? { data: null, error: { message: "timeout" } } : { data: [], error: null });
    const r = await mitSpur(() => geste(planBX()));
    expect(String(r.e && r.e.message)).toMatch(UNLESBAR);
    expect(String(r.e && r.e.message), "le nom illisible est dit").toContain(X);
    expect(r.keys).toEqual([]);
    expect(await rechnungen()).toEqual(["r-b02", "r-c03", "r-x09"]);
  });
  it("① client absent hors DEMO : le verrou jette, le plan s'arrête, rien n'est écrit", async () => {
    await welt();
    CLIENT_DA = false;
    await expect(K.kaskadeLohnmonateGesperrt(planB()), "kaskadeLohnmonateGesperrt ne rend plus [] sans client")
      .rejects.toThrow(UNLESBAR);
    const p = await mitSpur(() => K.baustellenLoeschplanAlle(wochen(), { weekTag: TAG, bi: 1, baustelle: B }));
    expect(p.v && p.v.stopp, "plan.stopp est posé").toBeTruthy();
    expect(String(p.v.stopp)).toMatch(UNLESBAR);
    const r = await mitSpur(() => geste(planB()));
    expect(r.e, "la suppression directe s'arrête aussi").toBeTruthy();
    expect(r.keys).toEqual([]);
    expect(await rechnungen()).toEqual(["r-b02", "r-c03", "r-x09"]);
  });
  it("① troisième appelant, la Diagnose (verwaisteBaustellendatenBereinigen) : refus AVANT la sauvegarde, rien n'est écrit", async () => {
    await welt();
    REGELN.baustelle_lohnmonate_gesperrt = () => ({ data: null, error: { code: "57014", message: "statement timeout" } });
    const r = await mitSpur(() => K.verwaisteBaustellendatenBereinigen(wochen(), { wer: "Bank" }));
    expect(r.keys, "ni sauvegarde, ni magasin, ni journal, ni semaine").toEqual([]);
    expect(await rechnungen(), "la facture orpheline (X09) est encore là").toEqual(["r-b02", "r-c03", "r-x09"]);
    expect(r.e, "le geste s'arrête").toBeTruthy();
    expect(String(r.e.message)).toMatch(UNLESBAR);
  });
  it("① témoin — verrou lisible et vide : la cascade passe comme avant", async () => {
    await welt();
    const r = await mitSpur(() => geste(planB()));
    expect(r.e).toBeNull();
    expect(await rechnungen(), "la facture du chantier part").toEqual(["r-c03", "r-x09"]);
    expect(await J.offeneKaskaden(), "et l'intention se ferme").toEqual([]);
  });
  it("① témoin — mois clos lisible : KASKADE_LOHNMONAT_ZU, rien n'est écrit", async () => {
    await welt();
    REGELN.baustelle_lohnmonate_gesperrt = () => ({ data: ["2026-09"], error: null });
    const r = await mitSpur(() => geste(planB()));
    expect(String(r.e && r.e.message)).toContain(K.KASKADE_LOHNMONAT_ZU);
    expect(r.keys).toEqual([]);
  });
  it("① témoin — DEMO : aucune lecture du verrou, la cascade comme avant", async () => {
    setDemo(true);
    await welt();
    REGELN.baustelle_lohnmonate_gesperrt = () => WIRFT;
    expect(await K.kaskadeLohnmonateGesperrt(planB())).toEqual([]);
    const r = await mitSpur(() => geste(planB()));
    expect(r.e).toBeNull();
    expect(RPC.map((x) => x.nom), "aucun appel serveur en DEMO").toEqual([]);
  });
});

// ============================================================
//  ② H1.2 — LA VORPRÜFUNG QUI NE RÉPOND PAS ARRÊTE TOUT
// ============================================================
describe("② H1.2 — kaskadeVorpruefung fail-closed : avant l'intention et toute écriture", () => {
  it("② le refus est nommé, exporté, et dit « nichts gelöscht »", () => {
    expect(K.KASKADE_VORPRUEFUNG_UNMOEGLICH).toBe("Vorprüfung nicht möglich, nichts gelöscht");
  });
  const PROBE = [
    ["erreur rendue", () => ({ data: null, error: { code: "42501", message: "permission denied" } })],
    ["exception", () => WIRFT],
    ["promesse rejetée", () => ABGELEHNT],
    ["data null", () => ({ data: null, error: null })],
    ["data nombre", () => ({ data: 42, error: null })],
    ["data objet", () => ({ data: { ok: true }, error: null })],
  ];
  for (const [form, regel] of PROBE) {
    it(`② ${form} — la cascade s'arrête, rien n'est écrit`, async () => {
      await welt();
      REGELN.app_state_probe = regel;
      await expect(K.kaskadeVorpruefung(planB()), "kaskadeVorpruefung jette au lieu de rendre []")
        .rejects.toThrow("Vorprüfung nicht möglich, nichts gelöscht");
      RPC = [];
      const r = await mitSpur(() => geste(planB()));
      expect(String(r.e && r.e.message)).toContain("Vorprüfung nicht möglich, nichts gelöscht");
      expect(r.keys, "aucune écriture, intention comprise").toEqual([]);
      expect(schreibRpc()).toEqual([]);
      expect(await rechnungen()).toEqual(["r-b02", "r-c03", "r-x09"]);
    });
  }
  it("② client absent hors DEMO : arrêt", async () => {
    await welt();
    CLIENT_DA = false;
    await expect(K.kaskadeVorpruefung(planB())).rejects.toThrow("Vorprüfung nicht möglich, nichts gelöscht");
  });
  it("② la Diagnose (verwaisteBaustellendatenBereinigen) : sonde illisible, refus AVANT la sauvegarde", async () => {
    await welt();
    REGELN.app_state_probe = () => WIRFT;
    const r = await mitSpur(() => K.verwaisteBaustellendatenBereinigen(wochen(), { wer: "Bank" }));
    expect(r.keys, "ni sauvegarde, ni magasin, ni journal").toEqual([]);
    expect(await rechnungen()).toEqual(["r-b02", "r-c03", "r-x09"]);
    expect(String(r.e && r.e.message)).toContain("Vorprüfung nicht möglich, nichts gelöscht");
  });
  it("② témoin DEMO : [] sans appel", async () => {
    setDemo(true);
    REGELN.app_state_probe = () => WIRFT;
    expect(await K.kaskadeVorpruefung(planB())).toEqual([]);
    expect(RPC).toEqual([]);
  });
  it("② témoin : un « non » LISIBLE reste le refus d'avant (fremde Daten), avec sa trace", async () => {
    await welt();
    REGELN.app_state_probe = () => ({ data: "verweigert: ln", error: null });
    const r = await mitSpur(() => geste(planB()));
    expect(String(r.e && r.e.message)).toContain(K.KASKADE_FREMDE_DATEN);
    expect(r.keys.filter((k) => SPEICHER.includes(k))).toEqual([]);
  });
});

// ============================================================
//  ③ 1 bis — LE REFUS DU SERVEUR À `tabellen` ARRÊTE LA CASCADE AVANT `speicher`
// ============================================================
describe("③ 1 bis — tabellen refusée : le lot `speicher` ne part pas", () => {
  const FAELLE = [
    ["passage refusé (42501)", { baustellen_loeschlauf_oeffnen: () => ({ data: null, error: { code: "42501", message: "Diese Rolle darf keinen Loeschlauf oeffnen" } }) }],
    ["suppression refusée", { baustelle_tabellen_loeschen: () => ({ data: null, error: { code: "P0001", message: "Name mehrdeutig" } }) }],
    ["réseau coupé", { baustelle_tabellen_loeschen: () => ABGELEHNT }],
  ];
  for (const [fall, regeln] of FAELLE) {
    it(`③ ${fall} — refus nommé ; aucun magasin du lot, aucune semaine ; la marque de divergence reste`, async () => {
      await welt();
      Object.assign(REGELN, regeln);
      const vorher = await positionen();
      const r = await mitSpur(() => geste(planB()));
      expect(r.keys.filter((k) => SPEICHER.includes(k)), "aucun magasin du lot n'est écrit").toEqual([]);
      expect(r.keys.filter((k) => k.startsWith("plan:week:")), "aucune semaine n'est écrite").toEqual([]);
      expect(await rechnungen(), "la facture est encore là").toEqual(["r-b02", "r-c03", "r-x09"]);
      expect(await positionen(), "ist/anwesen/conf intacts").toBe(vorher);
      expect(r.e, "la cascade s'arrête").toBeTruthy();
      expect(String(r.e.message), "avec le refus nommé").toMatch(/Der Server hat die Tabellen nicht gelöscht/);
      expect(typeof K.KASKADE_TABELLEN_ABGEBROCHEN, "le refus est exporté").toBe("string");
      expect(RPC.map((x) => x.nom), "divergenz_setzen reste").toContain("divergenz_setzen");
      const e = await J.kaskadeLesen(KID_B);
      expect(e && e.offen, "l'intention reste ouverte").toBe(true);
      expect(J.offeneZweige(e), "speicher n'est pas marqué fait").toContain("speicher");
      expect(e.fehler && e.fehler.tabellen, "la chute de tabellen est nommée").toBeTruthy();
    });
  }
});

// ============================================================
//  ④ 2 — AUCUNE REPRISE AUTOMATIQUE (rejeu du staging : B02 encore planifié)
// ============================================================
describe("④ 2 — ouvrir, retrouver le réseau, premier geste : rien ne se supprime, rien ne se réécrit", () => {
  it("④ le premier VRAI geste ne lance plus aucune reprise (lib/kaskadeNachholen.js inerte)", async () => {
    let gelaufen = 0;
    N.kaskadenVormerken(() => { gelaufen += 1; });
    await N.kaskadenGeste({ isTrusted: true });
    await N.kaskadenGeste({ isTrusted: true });
    expect(gelaufen, "aucune reprise au premier geste").toBe(0);
  });
  it("④ RETEST : entrée ouverte (staging), B02 encore là — ist/anwesen/conf de C03 ne bougent pas", async () => {
    await welt();
    await offeneAbsicht();
    const journalVorher = JSON.stringify(await sGet(J.KASKADE_JOURNAL_KEY, []));
    const vorher = await positionen();
    const r = await mitSpur(async () => {
      // le câblage de la barre d'avant : la reprise mise de côté à l'ouverture, au retour du réseau, lancée au premier geste
      N.kaskadenVormerken(() => (typeof K.baustelleKaskadenWiederaufnehmen === "function" ? K.baustelleKaskadenWiederaufnehmen(wochen()) : null));
      await N.kaskadenGeste({ isTrusted: true });
      // l'ouverture d'aujourd'hui : un avis, LU, rien d'autre
      return typeof K.offeneKaskadenHinweise === "function" ? K.offeneKaskadenHinweise(MASTER) : null;
    });
    expect(r.keys, "rien n'est écrit — ni journal, ni magasin").toEqual([]);
    expect(await positionen(), "ist/anwesen/conf du Kasten suivant n'ont pas bougé").toBe(vorher);
    expect(await rechnungen(), "rien n'est supprimé").toEqual(["r-b02", "r-c03", "r-x09"]);
    expect(JSON.stringify(await sGet(J.KASKADE_JOURNAL_KEY, [])), "le journal n'a pas bougé d'un octet").toBe(journalVorher);
    expect(schreibRpc(), "aucune écriture de table").toEqual([]);
    expect(typeof K.offeneKaskadenHinweise, "l'ouverture ne fait que LIRE l'avis").toBe("function");
  });
  it("④ la reprise automatique d'avant n'existe plus", () => {
    expect(K.baustelleKaskadenWiederaufnehmen, "plus aucune porte qui rejoue sans geste explicite").toBeUndefined();
  });
});

// ============================================================
//  ⑤ 2 — L'AVIS, L'APERÇU, ET LA REPRISE EXPLICITE
// ============================================================
describe("⑤ 2 — « Löschung unterbrochen – prüfen » : l'avis, l'aperçu, puis seulement la reprise", () => {
  it("⑤ l'avis n'existe que pour une session qui peut reprendre", async () => {
    await offeneAbsicht();
    expect(K.KASKADE_UNTERBROCHEN).toBe("Löschung unterbrochen – prüfen");
    const fuer = async (a) => (await K.offeneKaskadenHinweise(a)).map((h) => h.id);
    expect(await fuer(MASTER), "master").toEqual([KID_B]);
    expect((await K.offeneKaskadenHinweise(MASTER))[0].text).toBe(K.KASKADE_UNTERBROCHEN);
    expect(await fuer(EINSATZ), "einsatzleiter : sans « Baustelle überall löschen »").toEqual([]);
    expect(await fuer({ name: "L", drole: "lohn" }), "lohn : sans droit plan").toEqual([]);
    expect(await fuer(null), "sans session").toEqual([]);
  });
  it("⑤ entrée sans plan enregistré (toute entrée d'avant ce correctif) : refus nommé, rien n'est écrit", async () => {
    await welt();
    await offeneAbsicht();
    const r = await mitSpur(async () => {
      const v = await K.kaskadeWiederaufnahmeVorschau(KID_B, { weeks: wochen(), akteur: MASTER });
      expect(v.erlaubt).toBe(false);
      expect(String(v.grund)).toContain(K.KASKADE_WIEDERAUFNAHME_OHNE_PLAN);
      expect(String(v.grund), "`speicher` n'est pas passé : supprimer à nouveau reste le chemin sûr").toContain("bitte dort neu löschen");
      return K.baustelleKaskadeWiederaufnehmen(KID_B, { vorschau: v, weeks: wochen(), akteur: MASTER });
    });
    expect(String(r.e && r.e.message)).toContain(K.KASKADE_WIEDERAUFNAHME_OHNE_PLAN);
    expect(r.keys).toEqual([]);
    expect(schreibRpc()).toEqual([]);
  });
  it("⑤ sans plan, ou plan changé, après un `speicher` passé (même à moitié) : le refus ne conseille PAS de supprimer à nouveau", async () => {
    // Une entrée d'avant ce correctif n'a pas d'empreinte, et son lot a pu renuméroter sous des
    //  semaines qui portent encore B02 : un nouveau geste de suppression décalerait C03 une SECONDE fois.
    await welt();
    await offeneAbsicht({ erledigt: ["chat", "dateien", "dateiindex", "speicher"], fehler: ["glocke"] });
    await offeneAbsicht({ id: KID_X, ziele: [X], planAbdruck: "v1:0000000000000000", fehler: ["speicher"] });
    for (const [id, wort] of [[KID_B, K.KASKADE_WIEDERAUFNAHME_OHNE_PLAN], [KID_X, K.KASKADE_WIEDERAUFNAHME_PLAN_GEAENDERT]]) {
      const r = await mitSpur(() => K.kaskadeWiederaufnahmeVorschau(id, { weeks: wochen(), akteur: MASTER }));
      const v = r.v || {};
      expect(v.erlaubt, id).toBe(false);
      expect(String(v.grund), id).toContain(wort);
      expect(String(v.grund), id + " : aucun conseil de supprimer à nouveau").not.toContain("bitte dort neu löschen");
      expect(String(v.grund), id).toContain("zweites Mal");
      expect(r.keys, id + " : l'aperçu n'écrit rien").toEqual([]);
    }
  });
  it("⑤ plan recalculé différent du plan enregistré : refus nommé", async () => {
    await welt();
    await offeneAbsicht({ planAbdruck: K.kaskadePlanAbdruck(planB()) });
    const andere = [woche([A, B, "WIL-NEU", C])];
    const v = await K.kaskadeWiederaufnahmeVorschau(KID_B, { weeks: andere, akteur: MASTER });
    expect(v.erlaubt).toBe(false);
    expect(String(v.grund)).toContain(K.KASKADE_WIEDERAUFNAHME_PLAN_GEAENDERT);
    const r = await mitSpur(() => K.baustelleKaskadeWiederaufnehmen(KID_B, { vorschau: v, weeks: andere, akteur: MASTER }));
    expect(String(r.e && r.e.message)).toContain(K.KASKADE_WIEDERAUFNAHME_PLAN_GEAENDERT);
    expect(r.keys).toEqual([]);
  });
  it("⑤ plan identique, aucun Kasten dans la planification : aperçu par branche, puis reprise faite", async () => {
    await welt();
    const planX = K.baustellenLoeschplan(wochen(), { baustellen: [X] });
    expect(planX.refs, "X09 n'a plus de Kasten : rien de positionnel").toHaveLength(0);
    await offeneAbsicht({ id: KID_X, ziele: [X], planAbdruck: K.kaskadePlanAbdruck(planX) });
    const ohne = await mitSpur(() => K.baustelleKaskadeWiederaufnehmen(KID_X, { weeks: wochen(), akteur: MASTER }));
    expect(String(ohne.e && ohne.e.message), "sans aperçu : refus nommé").toContain(K.KASKADE_WIEDERAUFNAHME_OHNE_VORSCHAU);
    expect(ohne.keys).toEqual([]);
    RPC = [];
    const ap = await mitSpur(() => K.kaskadeWiederaufnahmeVorschau(KID_X, { weeks: wochen(), akteur: MASTER }));
    const v = ap.v;
    expect(ap.keys, "l'aperçu n'écrit rien").toEqual([]);
    expect(RPC.map((x) => x.nom).filter((n) => !istLeseRpc(n)), "l'aperçu n'envoie que des lectures").toEqual([]);
    expect(v.erlaubt).toBe(true);
    expect(v.nurZweige.slice().sort()).toEqual(["glocke", "speicher", "tabellen"]);
    expect(v.text, "l'aperçu dit, branche par branche, ce qui partirait").toMatch(/speicher/);
    expect(v.text).toMatch(/state:finanzen/);
    expect(v.text).toMatch(/tabellen/);
    expect(v.text).toMatch(/erledigt/);
    const r = await mitSpur(() => K.baustelleKaskadeWiederaufnehmen(KID_X, { vorschau: v, weeks: wochen(), akteur: MASTER }));
    expect(r.e).toBeNull();
    expect(await rechnungen(), "la facture de X09 part, les autres restent").toEqual(["r-b02", "r-c03"]);
    expect((await J.kaskadeLesen(KID_X)).offen, "l'intention se ferme").toBe(false);
    const noch = await mitSpur(() => K.baustelleKaskadeWiederaufnehmen(KID_X, { vorschau: v, weeks: wochen(), akteur: MASTER }));
    expect(noch.e, "le même aperçu ne sert pas deux fois").toBeTruthy();
    expect(noch.keys).toEqual([]);
  });
  it("⑤ la reprise n'élargit pas l'intention : une entrée à une seule branche se ferme quand cette branche est faite", async () => {
    await welt();
    const leer = [woche([A, C])];   // X09 n'est plus planifié : rien de positionnel
    await J.absichtSchreiben({ id: KID_X, art: K.KASKADE_ART_BAUSTELLE, wer: "Nina Brandt", drole: "master", grund: "storniert",
      ziele: [X], zweige: ["tabellen"], planAbdruck: K.kaskadePlanAbdruck(K.baustellenLoeschplan(leer, { baustellen: [X] })) });
    const v = await K.kaskadeWiederaufnahmeVorschau(KID_X, { weeks: leer, akteur: MASTER });
    expect(v.nurZweige).toEqual(["tabellen"]);
    const r = await K.baustelleKaskadeWiederaufnehmen(KID_X, { vorschau: v, weeks: leer, akteur: MASTER });
    const e = await J.kaskadeLesen(KID_X);
    expect(e.zweige, "aucune branche ajoutée par la reprise").toEqual(["tabellen"]);
    expect(r.kaskadeGeschlossen, "la seule branche faite : l'intention se ferme").toBe(true);
  });
  it("⑤ aperçu périmé (le journal a bougé depuis) : refus nommé, rien n'est écrit", async () => {
    await welt();
    const planX = K.baustellenLoeschplan(wochen(), { baustellen: [X] });
    await offeneAbsicht({ id: KID_X, ziele: [X], planAbdruck: K.kaskadePlanAbdruck(planX) });
    const v = await K.kaskadeWiederaufnahmeVorschau(KID_X, { weeks: wochen(), akteur: MASTER });
    expect(v.erlaubt).toBe(true);
    await J.zweigErledigt(KID_X, "glocke");
    const r = await mitSpur(() => K.baustelleKaskadeWiederaufnehmen(KID_X, { vorschau: v, weeks: wochen(), akteur: MASTER }));
    expect(String(r.e && r.e.message)).toContain(K.KASKADE_WIEDERAUFNAHME_VORSCHAU_ALT);
    expect(r.keys).toEqual([]);
    expect(await rechnungen()).toEqual(["r-b02", "r-c03", "r-x09"]);
  });
  it("⑤ verrou illisible à la reprise : refus nommé, rien n'est écrit", async () => {
    await welt();
    const planX = K.baustellenLoeschplan(wochen(), { baustellen: [X] });
    await offeneAbsicht({ id: KID_X, ziele: [X], planAbdruck: K.kaskadePlanAbdruck(planX) });
    const v = await K.kaskadeWiederaufnahmeVorschau(KID_X, { weeks: wochen(), akteur: MASTER });
    REGELN.baustelle_lohnmonate_gesperrt = () => ({ data: null, error: { message: "timeout" } });
    const r = await mitSpur(() => K.baustelleKaskadeWiederaufnehmen(KID_X, { vorschau: v, weeks: wochen(), akteur: MASTER }));
    expect(String(r.e && r.e.message)).toContain(K.KASKADE_LOHNMONAT_UNLESBAR);
    expect(r.keys).toEqual([]);
  });
  it("⑤ SOURCE — la barre ne rejoue rien au montage, au réseau, au geste ; la reprise ne part que d'un clic après l'aperçu", () => {
    const nu = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\{\/\*[\s\S]*?\*\/\}/g, "").replace(/\/\/[^\n]*/g, "");
    const LEISTE = nu(readFileSync(new URL("../../components/OfflineLeiste.jsx", import.meta.url), "utf8"));
    const effekt = (LEISTE.match(/useEffect\(\(\) => \{\s*if \(modus\(\) !== "team"\) return undefined;[\s\S]*?\}, \[\]\);/) || [""])[0];
    expect(effekt, "l'effet de montage est trouvé").not.toBe("");
    expect(effekt, "aucune reprise au montage ni au retour du réseau").not.toMatch(/Wiederaufnehm|Wiederaufnahme|kaskadenGeste|kaskadenVormerken/);
    expect(effekt, "aucun écouteur de geste global").not.toMatch(/addEventListener\("(pointerdown|keydown)"/);
    expect(effekt, "l'ouverture LIT l'avis").toMatch(/offeneKaskadenHinweise\(/);
    const aufrufe = LEISTE.match(/baustelleKaskadeWiederaufnehmen\(/g) || [];
    expect(aufrufe, "une seule porte de reprise, dans le geste de la personne").toHaveLength(1);
    const handler = LEISTE.slice(LEISTE.indexOf("const kaskadePruefen"), LEISTE.indexOf("baustelleKaskadeWiederaufnehmen("));
    expect(handler, "l'aperçu d'abord").toMatch(/kaskadeWiederaufnahmeVorschau\(/);
    expect(handler, "puis la question").toMatch(/frage\(/);
    expect(LEISTE, "le geste vient d'un bouton").toMatch(/onClick=\{\(\) => \{[^}]*kaskadePruefen\(/);
    expect(LEISTE, "l'avis a le mot du correctif").toMatch(/tt\(KASKADE_UNTERBROCHEN\)/);
  });
});

// ============================================================
//  ⑥ 2 bis — LA REPRISE NE RENUMÉROTE JAMAIS DES SEMAINES QUI PORTENT ENCORE LES KÄSTEN
// ============================================================
describe("⑥ 2 bis — reprise sans ré-indexation positionnelle", () => {
  it("⑥ B02 encore planifié, `speicher` ouvert : seule `tabellen` se rejoue ; C03 ne bouge pas", async () => {
    await welt();
    await offeneAbsicht({ planAbdruck: K.kaskadePlanAbdruck(planB()) });
    const vorher = await positionen();
    const v = await K.kaskadeWiederaufnahmeVorschau(KID_B, { weeks: wochen(), akteur: MASTER });
    expect(v.erlaubt).toBe(true);
    expect(v.nurZweige, "rien de positionnel").toEqual(["tabellen"]);
    expect(v.text, "l'aperçu dit pourquoi le reste attend").toContain(K.KASKADE_WIEDERAUFNAHME_POSITIONEN);
    RPC = [];
    const r = await mitSpur(() => K.baustelleKaskadeWiederaufnehmen(KID_B, { vorschau: v, weeks: wochen(), akteur: MASTER }));
    expect(r.e).toBeNull();
    expect(RPC.map((x) => x.nom), "la branche tabellen est rejouée").toContain("baustelle_tabellen_loeschen");
    expect(r.keys.filter((k) => SPEICHER.includes(k) || k.startsWith("chat:konv:") || k.startsWith("file:")), "aucun magasin positionnel").toEqual([]);
    expect(await positionen(), "ist/anwesen/conf de C03 intacts").toBe(vorher);
    const e = await J.kaskadeLesen(KID_B);
    expect(e.offen, "l'intention reste ouverte : le reste se refait par la planification").toBe(true);
    expect(J.offeneZweige(e)).toContain("speicher");
    expect(J.offeneZweige(e)).not.toContain("tabellen");
  });
  it("⑥ de bout en bout : la coupure réelle (passage refusé), puis aperçu et reprise — l'empreinte notée à l'ouverture tient ; seule `tabellen` repart", async () => {
    await welt();
    REGELN.baustellen_loeschlauf_oeffnen = () => ({ data: null, error: { code: "42501", message: "Diese Rolle darf keinen Loeschlauf oeffnen" } });
    const nacht = await mitSpur(() => geste(planB()));
    expect(nacht.e, "la coupure : la cascade s'arrête").toBeTruthy();
    const offen = await J.kaskadeLesen(KID_B);
    expect(offen && offen.offen, "l'intention reste ouverte").toBe(true);
    expect(offen.planAbdruck, "l'ouverture a noté l'empreinte du plan (champ ajouté)").toBe(K.kaskadePlanAbdruck(planB()));
    delete REGELN.baustellen_loeschlauf_oeffnen;
    const vorher = await positionen();
    RPC = [];
    const v = await K.kaskadeWiederaufnahmeVorschau(KID_B, { weeks: wochen(), akteur: MASTER });
    expect(v.erlaubt, String(v.grund)).toBe(true);
    expect(v.nurZweige, "B02 est encore planifié : rien de positionnel").toEqual(["tabellen"]);
    const r = await mitSpur(() => K.baustelleKaskadeWiederaufnehmen(KID_B, { vorschau: v, weeks: wochen(), akteur: MASTER }));
    expect(r.e).toBeNull();
    expect(RPC.map((x) => x.nom), "la branche tabellen est rejouée").toContain("baustelle_tabellen_loeschen");
    expect(r.keys.filter((k) => SPEICHER.includes(k)), "aucun magasin positionnel").toEqual([]);
    expect(await positionen(), "ist/anwesen/conf de C03 intacts").toBe(vorher);
    expect(J.offeneZweige(await J.kaskadeLesen(KID_B)), "speicher attend le geste de la planification").toContain("speicher");
  });
  it("⑥ `speicher` déjà écrit alors que les semaines portent encore les Kästen : refus nommé", async () => {
    await welt();
    await offeneAbsicht({ planAbdruck: K.kaskadePlanAbdruck(planB()), erledigt: ["chat", "dateien", "dateiindex", "speicher", "glocke"] });
    const v = await K.kaskadeWiederaufnahmeVorschau(KID_B, { weeks: wochen(), akteur: MASTER });
    expect(v.erlaubt).toBe(false);
    expect(String(v.grund)).toContain(K.KASKADE_WIEDERAUFNAHME_POSITIONEN);
    const r = await mitSpur(() => K.baustelleKaskadeWiederaufnehmen(KID_B, { vorschau: v, weeks: wochen(), akteur: MASTER }));
    expect(String(r.e && r.e.message)).toContain(K.KASKADE_WIEDERAUFNAHME_POSITIONEN);
    expect(r.keys).toEqual([]);
    expect(schreibRpc()).toEqual([]);
  });
  it("⑥ une LIGNE interrompue ne devient jamais, à la reprise, une suppression PARTOUT", async () => {
    await welt();
    // la ligne : aucun nom au plan ; l'intention porte les titres de ses Kästen (n°457)
    await offeneAbsicht({ ziele: [B], planAbdruck: K.kaskadePlanAbdruck(planZeile()) });
    const v = await K.kaskadeWiederaufnahmeVorschau(KID_B, { weeks: wochen(), akteur: MASTER });
    expect(v.erlaubt).toBe(false);
    expect(String(v.grund)).toContain(K.KASKADE_WIEDERAUFNAHME_PLAN_GEAENDERT);
  });
});

// ============================================================
//  ⑦ H1.1 — LE RÔLE : REFUS PAR DÉFAUT, LA SESSION, L'ACTEUR COURANT
// ============================================================
describe("⑦ H1.1 — darfKaskade refuse par défaut ; la cascade lit le rôle de la session", () => {
  it("⑦ aucun rôle connu : ok:false", () => {
    for (const x of [null, undefined, ""]) {
      const d = K.darfKaskade(x);
      expect(d.ok, `darfKaskade(${JSON.stringify(x)})`).toBe(false);
      expect(d.geprueft).toBe(false);
      expect(d.grund).toBe("rolle_nicht_erklaert");
    }
  });
  it("⑦ hors DEMO, sans rôle déclaré ni session : refus nommé, rien de détruit", async () => {
    await welt();
    setVerlaufAkteur(null);
    const r = await mitSpur(() => K.baustelleSidecarsLoeschen(planB(), { wer: "Bank", grund: "Probe" }));
    expect(r.e && r.e.verweigert, "refusée").toBe(true);
    expect(String(r.e && r.e.message)).toMatch(/keine Rolle bekannt/);
    expect(r.keys.filter((k) => !k.startsWith("state:eventlog")), "seule la ligne de refus du Verlauf (et sa marque)").toEqual([]);
    expect(RPC.map((x) => x.nom).filter((n) => n !== "verlauf_anhaengen")).toEqual([]);
    expect(await rechnungen()).toEqual(["r-b02", "r-c03", "r-x09"]);
  });
  it("⑦ sans rôle déclaré, c'est le rôle de la SESSION qui juge", async () => {
    await welt();
    setVerlaufAkteur(MASTER);
    const ok = await K.baustelleSidecarsLoeschen(planB(), { wer: "Bank", grund: "Probe" });
    expect(ok.drole, "l'audit porte le rôle de la session").toBe("master");
    expect(ok.rolleGeprueft, "et il a été contrôlé").toBe(true);
    await welt();
    setVerlaufAkteur(EINSATZ);
    const nein = await K.baustelleSidecarsLoeschen(planBX(), { wer: "Bank", grund: "Probe" }).then(() => null, (e) => e);
    expect(nein && nein.message, "l'Einsatzleitung sans le droit « überall löschen »").toBe(K.KASKADE_SPERRWORT);
  });
  it("⑦ une LIGNE de la semaine se juge au droit d'écrire la planification (aucun droit retiré)", async () => {
    expect(darfSchreiben("plan", "einsatzleiter", schreibRechteAktuell()), "pré-condition : l'Einsatzleitung écrit le plan").toBe(true);
    await welt();
    setVerlaufAkteur(EINSATZ);
    const r = await K.baustelleSidecarsLoeschen(planZeile(), { wer: "Bank", grund: "Zeile" }).then((v) => v, (e) => e);
    expect(r instanceof Error ? r.message : null, "la ligne passe").toBeNull();
    setVerlaufAkteur({ name: "L", drole: "lohn" });
    const nein = await K.baustelleSidecarsLoeschen(planZeile(), { wer: "Bank", grund: "Zeile" }).then(() => null, (e) => e);
    expect(nein && nein.verweigert, "sans droit plan : refusée").toBe(true);
  });
  it("⑦ la reprise explicite juge l'acteur COURANT, jamais `eintrag.drole`", async () => {
    await welt();
    const planX = K.baustellenLoeschplan(wochen(), { baustellen: [X] });
    await offeneAbsicht({ id: KID_X, ziele: [X], drole: "master", planAbdruck: K.kaskadePlanAbdruck(planX) });
    setVerlaufAkteur(EINSATZ);
    const vE = await K.kaskadeWiederaufnahmeVorschau(KID_X, { weeks: wochen(), akteur: EINSATZ });
    expect(vE.erlaubt, "le master d'hier ne prête pas son droit").toBe(false);
    const rE = await mitSpur(() => K.baustelleKaskadeWiederaufnehmen(KID_X, { vorschau: vE, weeks: wochen(), akteur: EINSATZ }));
    expect(rE.e && rE.e.verweigert).toBe(true);
    expect(await rechnungen()).toEqual(["r-b02", "r-c03", "r-x09"]);
    Object.keys(MEM).forEach((k) => delete MEM[k]);
    await welt();
    await offeneAbsicht({ id: KID_X, ziele: [X], drole: "einsatzleiter", planAbdruck: K.kaskadePlanAbdruck(planX) });
    setVerlaufAkteur(MASTER);
    const vM = await K.kaskadeWiederaufnahmeVorschau(KID_X, { weeks: wochen(), akteur: MASTER });
    expect(vM.erlaubt, "l'acteur courant a le droit").toBe(true);
    const rM = await K.baustelleKaskadeWiederaufnehmen(KID_X, { vorschau: vM, weeks: wochen(), akteur: MASTER });
    expect(rM.drole, "et c'est SON rôle qui court").toBe("master");
  });
  it("⑦ témoin DEMO : sans aucun rôle, la cascade passe comme avant (geprueft:false)", async () => {
    setDemo(true);
    setVerlaufAkteur(null);
    await welt();
    const audit = await K.baustelleSidecarsLoeschen(planB(), { wer: "Bank", grund: "Probe" });
    expect(audit.rolleGeprueft).toBe(false);
  });
});

// ============================================================
//  ⑧ H1.3 — UN FIL DE CHAT LU EN ÉCHEC N'EST JAMAIS VIDÉ (mode équipe, faux window.storage)
// ============================================================
describe("⑧ H1.3 — « absent » n'est pas « lecture tombée »", () => {
  const SERVER = new Map();
  let GESCHRIEBEN = [];
  let KAPUTT_LESEN = new Set();
  let KAPUTT_SCHREIBEN = new Set();
  let echterWindow;
  const SL = slug(TAG);
  const fB = `b_${SL}_b1`, fC = `b_${SL}_b2`;
  const lies = (k) => { const r = SERVER.get(k); return r ? JSON.parse(r.value) : undefined; };
  beforeEach(async () => {
    SERVER.clear(); GESCHRIEBEN = []; KAPUTT_LESEN = new Set(); KAPUTT_SCHREIBEN = new Set();
    try { _leseFehlerVergessen(); } catch { /* rien */ }
    echterWindow = globalThis.window;
    globalThis.window = { ...(echterWindow || {}), addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
      storage: {
        get: async (key) => {
          if (KAPUTT_LESEN.has(key)) throw Object.assign(new Error("Netzabbruch (Bank): " + key), { status: 503 });
          const r = SERVER.get(key);
          return r ? { value: r.value, version: r.version } : null;
        },
        set: async (key, json) => {
          if (KAPUTT_SCHREIBEN.has(key)) throw Object.assign(new Error("Netzabbruch (Bank): " + key), { status: 503 });
          GESCHRIEBEN.push(key);
          const v = ((SERVER.get(key) || {}).version || 0) + 1;
          SERVER.set(key, { value: json, version: v });
          return { version: v };
        },
      } };
    const setz = (k, v) => SERVER.set(k, { value: JSON.stringify(v), version: 1 });
    setz("state:chatindex", [fB, fC]);
    setz("chat:konv:" + fB, [{ von: "B02", text: "Fil du Kasten supprimé" }]);
    setz("chat:konv:" + fC, [{ von: "C03", text: "Fil du Kasten suivant" }]);
  });
  afterEach(() => { globalThis.window = echterWindow; try { _leseFehlerVergessen(); } catch { /* rien */ } });

  it("⑧ le fil à déplacer est lu en échec : refus nommé AVANT toute écriture de chat ; source, index et marque intacts", async () => {
    KAPUTT_LESEN.add("chat:konv:" + fC);
    const e = await K.baustelleSidecarsLoeschen(planB(), { wer: "Bank", grund: "Probe", drole: "master" }).then(() => null, (x) => x);
    expect(GESCHRIEBEN.filter((k) => k.startsWith("chat:konv:")), "aucun fil touché").toEqual([]);
    expect(GESCHRIEBEN, "l'index n'est pas réécrit").not.toContain("state:chatindex");
    expect(lies("chat:konv:" + fC), "la source illisible n'est PAS vidée").toEqual([{ von: "C03", text: "Fil du Kasten suivant" }]);
    expect(e, "la cascade s'arrête").toBeTruthy();
    expect(String(e.message)).toMatch(/Chat-Verläufe konnten nicht sicher gelesen werden/);
    expect(typeof K.KASKADE_CHAT_UNSICHER, "le refus est exporté").toBe("string");
    expect(lies("state:chatindex")).toEqual([fB, fC]);
    const j = (lies(J.KASKADE_JOURNAL_KEY) || []).find((x) => x && x.id === KID_B);
    expect(j && j.erledigt && j.erledigt.chat, "zweigFertig(\"chat\") n'est pas posé").toBeFalsy();
    expect(GESCHRIEBEN.filter((k) => SPEICHER.includes(k)), "et le lot ne part pas").toEqual([]);
  });
  it("⑧ la source ne se vide qu'APRÈS l'écriture de sa cible", async () => {
    KAPUTT_SCHREIBEN.add("chat:konv:" + fB);   // la cible du déplacement C03 → b1
    await K.baustelleSidecarsLoeschen(planB(), { wer: "Bank", grund: "Probe", drole: "master" }).then(() => null, (x) => x);
    expect(lies("chat:konv:" + fC), "la cible n'a pas pris : la source garde son fil").toEqual([{ von: "C03", text: "Fil du Kasten suivant" }]);
  });
  it("⑧ témoin : tout est lisible — le fil suit son Kasten, celui du Kasten supprimé part", async () => {
    await K.baustelleSidecarsLoeschen(planB(), { wer: "Bank", grund: "Probe", drole: "master" });
    expect(lies("chat:konv:" + fB), "C03 a pris la place b1").toEqual([{ von: "C03", text: "Fil du Kasten suivant" }]);
    expect(lies("chat:konv:" + fC) ?? null, "b2 n'existe plus").toBeNull();
    expect(lies("state:chatindex")).toEqual([fB]);
  });
  it("⑧ témoin — source ABSENTE confirmée : la cible n'est PAS vidée ; le fil déjà déplacé par une cascade arrêtée avant son lot (⑨) survit au geste suivant", async () => {
    // L'état que laisse ⑨ : C03 a déjà pris b1, b2 est vide, l'index de chat (dans le lot) n'a pas suivi.
    SERVER.set("chat:konv:" + fB, { value: JSON.stringify([{ von: "C03", text: "Fil du Kasten suivant" }]), version: 2 });
    SERVER.delete("chat:konv:" + fC);
    await K.baustelleSidecarsLoeschen(planB(), { wer: "Bank", grund: "Probe", drole: "master" });
    expect(lies("chat:konv:" + fB), "le fil de C03 reste à sa place").toEqual([{ von: "C03", text: "Fil du Kasten suivant" }]);
    expect(lies("state:chatindex")).toEqual([fB]);
  });
});

// ============================================================
//  ⑨ NON COUVERT, PROUVÉ — CE QUI EST DÉJÀ ÉCRIT QUAND `tabellen` REFUSE
// ============================================================
describe("⑨ ce qui part AVANT tabellen (déclaré : le réordonnancement est le train 22)", () => {
  it("⑨ chat déplacé, fichier détruit, ligne d'index retirée — l'index de chat, lui, n'est pas écrit", async () => {
    await welt();
    const SL = slug(TAG);
    await sSet("state:chatindex", [`b_${SL}_b1`, `b_${SL}_b2`]);
    await sSet(`chat:konv:b_${SL}_b2`, [{ text: "C03" }]);
    await sSet("state:elkontrolle", { [`${TAG}|1|0`]: { fotoId: "f-b02" } });
    await sSet("file:f-b02", { data: "x" });
    await sSet("state:fileindex", [{ id: "f-b02" }, { id: "f-c03" }]);
    REGELN.baustellen_loeschlauf_oeffnen = () => ({ data: null, error: { code: "42501", message: "refus" } });
    const r = await mitSpur(() => geste(planB()));
    expect(r.e, "la cascade s'arrête").toBeTruthy();
    expect(r.keys, "chat : déplacé avant tabellen").toContain(`chat:konv:b_${SL}_b1`);
    expect(r.keys, "dateien : détruit avant tabellen").toContain("file:f-b02");
    expect(r.keys, "dateiindex : retiré avant tabellen").toContain("state:fileindex");
    expect(r.keys, "l'index de chat part avec le lot : il n'est pas écrit").not.toContain("state:chatindex");
    const e = await J.kaskadeLesen(KID_B);
    expect(e.erledigt.dateien && e.erledigt.dateiindex, "les deux branches sont marquées faites").toBeTruthy();
    expect(e.fehler && e.fehler.chat, "chat est marquée TOMBÉE : déplacée, index non écrit").toBeTruthy();
  });
});
