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
//     geschrieben »), avec la marque `{ verschoben, planAbdruck, tage }`,
//     posée dès que les fils sont déplacés ; aucune reprise ne la rejoue
//     (2 bis : tant que la Baustelle est planifiée, aucune reprise ne rejoue
//     RIEN, pas même `tabellen` — tour 3) ; le geste suivant au MÊME plan ne déplace plus les fils (seul
//     l'index part, avec le lot) ; à un plan différent, après des fils déplacés
//     à moitié, ou pour une AUTRE suppression (Baustelle ou ligne) sur une
//     semaine marquée, il est refusé (⑧, ⑩, relecture). Entre les deux
//     gestes, les fils s'affichent aux positions d'après la suppression alors
//     que la semaine porte encore la Baustelle ; un message écrit entre-temps
//     dans un fil le suit là où il est. Si la planification de cette semaine
//     change entre-temps, toute suppression qui la renumérote est refusée
//     jusqu'à l'outil d'abandon (lot séparé).
//   · TOUR 5 — CE QUE LES TABLES ONT DÉJÀ PERDU QUAND `tabellen` S'ARRÊTE (⑫).
//     Une passe à blanc de chaque nom (`p_trocken:true`) précède désormais la
//     première suppression réelle : un refus prévisible (droit, nom ambigu,
//     mois clos rendu dans `gesperrt`) arrête avant toute suppression de table.
//     Une chute de la suppression réelle sans refus SQL fait RELIRE l'état
//     (`baustelle_loeschen_vorschau`) : supprimé → la cascade continue (tables
//     et magasins d'accord). RESTE NON COUVERT : un nom qui passe la passe à
//     blanc puis refuse au réel (dépendance hors saisie 23503, mois clos entre
//     les deux, réseau) APRÈS qu'un nom précédent a été supprimé — ses tables,
//     `plan_bloecke` compris, sont PARTIES, les magasins ne sont pas renumérotés :
//     dans la planification lue des tables, le Kasten suivant prend la place et
//     ses heures restent à l'ancienne (⑫ « LIMITE DÉCLARÉE », refus
//     KASKADE_TABELLEN_TEILWEISE qui nomme ce qui est supprimé). De même un état
//     illisible après une réponse perdue (refus KASKADE_TABELLEN_UNKLAR), et une
//     relecture qui arriverait AVANT que la transaction perdue ne soit validée
//     (elle lirait « encore là »). Les réordonner (toutes les gardes serveur
//     avant la première écriture) est le train 22.
//   · La marque de chat est best-effort comme toute marque du journal : si le
//     journal ne s'écrit pas (ou se lit en échec au geste suivant), le geste
//     suivant ne la voit pas et rejoue les déplacements — l'état d'avant ce
//     correctif, non couvert ici.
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
  ["erreur rendue avec une liste vide (relecture : l'erreur seule doit arrêter)", () => ({ data: [], error: { code: "42501", message: "permission denied" } })],
  ["exception", () => WIRFT],
  ["promesse rejetée", () => ABGELEHNT],
  ["data null", () => ({ data: null, error: null })],
  ["data non tableau (texte)", () => ({ data: "2026-09", error: null })],
  ["data non tableau (objet)", () => ({ data: { gesperrt: ["2026-09"] }, error: null })],
  // tour 3 (relecture) : une liste sans mois lisible ne se lit pas « aucun mois clos »
  ["liste sans mois lisible ([null])", () => ({ data: [null], error: null })],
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
    ["erreur rendue avec « ok » (relecture : l'erreur seule doit arrêter)", () => ({ data: "ok", error: { code: "42501", message: "permission denied" } })],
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
    // 23.12 : la passe à blanc part maintenant AVANT l'intention (⑨ bis) ; ici elle passe, et le réel tombe.
    ["suppression refusée", { baustelle_tabellen_loeschen: (a) => (a.p_trocken ? { data: { gesperrt: [] }, error: null } : { data: null, error: { code: "P0001", message: "Name mehrdeutig" } }) }],
    ["réseau coupé", { baustelle_tabellen_loeschen: (a) => (a.p_trocken ? { data: { gesperrt: [] }, error: null } : ABGELEHNT) }],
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
  it("⑤ empreinte stable (relecture) : ordre des semaines, casse/espaces des noms, doublons → même empreinte ; un Kasten ajouté → autre", () => {
    const w2 = { ...woche([X, A]), tag: "12.10-18.10.26", monday: "2026-10-12T00:00:00.000Z" };
    const p1 = K.baustellenLoeschplan([woche([A, B, C]), w2], { baustellen: [B, A] });
    const p2 = K.baustellenLoeschplan([w2, woche([A, B, C])], { baustellen: ["  wil-a01 ", "WIL-B02", "WIL-B02"] });
    expect(K.kaskadePlanAbdruck(p2), "semaines lues dans un autre ordre : même plan").toBe(K.kaskadePlanAbdruck(p1));
    const p3 = K.baustellenLoeschplan([woche([A, B, C, "WIL-NEU"]), w2], { baustellen: [B, A] });
    expect(K.kaskadePlanAbdruck(p3), "la semaine a changé : autre empreinte").not.toBe(K.kaskadePlanAbdruck(p1));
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
    const KARTE = nu(readFileSync(new URL("../../components/LoeschResteKarte.jsx", import.meta.url), "utf8"));   // 23.12.2026 : l'avis a quitté la barre ; les mêmes verrous se lisent dans la ligne de l'Administrator
    const effekt = (LEISTE.match(/useEffect\(\(\) => \{\s*if \(modus\(\) !== "team"\) return undefined;[\s\S]*?\}, \[\]\);/) || [""])[0];
    expect(effekt, "l'effet de montage est trouvé").not.toBe("");
    expect(effekt, "aucune reprise au montage ni au retour du réseau").not.toMatch(/Wiederaufnehm|Wiederaufnahme|kaskadenGeste|kaskadenVormerken/);
    expect(effekt, "aucun écouteur de geste global").not.toMatch(/addEventListener\("(pointerdown|keydown)"/);
    expect(effekt, "l'ouverture fait RELIRE les faits, après le chargement").toMatch(/loeschResteKlaeren\(/);
    expect(LEISTE, "la barre n'a plus aucune porte de reprise").not.toMatch(/baustelleKaskadeWiederaufnehmen|KASKADE_UNTERBROCHEN/);
    const aufrufe = KARTE.match(/baustelleKaskadeWiederaufnehmen\(/g) || [];
    expect(aufrufe, "une seule porte de reprise, dans le geste de la personne").toHaveLength(1);
    const handler = KARTE.slice(KARTE.indexOf("const fertigLoeschen"), KARTE.indexOf("baustelleKaskadeWiederaufnehmen("));
    expect(handler, "l'aperçu d'abord").toMatch(/kaskadeWiederaufnahmeVorschau\(/);
    expect(handler, "puis la question").toMatch(/frage\(/);
    expect(KARTE, "le geste vient d'un bouton").toMatch(/onClick=\{\(\) => fertigLoeschen\(/);
    // tour 5 (relecture, MR15) : le bouton ne s'arme ni en vue empruntée ni hors ligne
    expect(KARTE, "« Fertig löschen » désarmé pendant un geste et en vue empruntée").toMatch(/const zu = laeuft \|\| nurLesen;/);
    expect(KARTE).toMatch(/disabled=\{zu\} data-geste="loeschrest-fertig"/);
  });
});

// ============================================================
//  ⑥ 2 bis — LA REPRISE NE RENUMÉROTE JAMAIS DES SEMAINES QUI PORTENT ENCORE LES KÄSTEN
// ============================================================
describe("⑥ 2 bis — reprise sans ré-indexation positionnelle", () => {
  // HOTFIX 06.11.2026, TOUR 3 (relecture, prouvé en pglite sur les 578 migrations) :
  //  `baustelle_tabellen_loeschen(B02)` retire AUSSI la ligne `plan_bloecke` de B02
  //  (classe « betrieb ») ; en Prod la planification se lit des TABLES, sans
  //  rapprochement : la semaine relue se compacte et C03 passe en position 1, sur
  //  les ist/anwesen/conf de B02. Le tour 2 laissait la reprise rejouer `tabellen`
  //  seule sous des Kästen encore planifiés : c'était la classe de l'incident.
  //  Désormais, tant que la Baustelle est planifiée, AUCUNE branche ne se rejoue.
  //  Le faux serveur ci-dessous MODÉLISE cet effet (`tabellenWoche`).
  let tabellenWoche = [A, B, C];
  const ausTabellen = () => [woche(tabellenWoche)];
  const serverWieInProd = () => {
    tabellenWoche = [A, B, C];
    REGELN.baustelle_tabellen_loeschen = (args) => {
      if (args && args.p_trocken === false) tabellenWoche = tabellenWoche.filter((t) => t !== args.p_baustelle);
      return { data: { zeilen: 1, details: { "id:plan_bloecke.baustelle_id": 1 } }, error: null };
    };
  };
  const FAKE = (v) => ({ ...v, erlaubt: true, marke: "m1:0000000000000000" });

  it("⑥ B02 encore planifié, `speicher` ouvert : AUCUNE branche ne se rejoue, pas même `tabellen` ; refus nommé ; C03 ne bouge pas", async () => {
    await welt();
    serverWieInProd();
    await offeneAbsicht({ planAbdruck: K.kaskadePlanAbdruck(planB()) });
    const vorher = await positionen();
    RPC = [];
    const v = await K.kaskadeWiederaufnahmeVorschau(KID_B, { weeks: ausTabellen(), akteur: MASTER });
    expect(v.erlaubt, "Kästen encore planifiés : aucune reprise").toBe(false);
    expect(String(v.grund), "refus nommé").toContain(K.KASKADE_WIEDERAUFNAHME_POSITIONEN);
    expect(String(v.grund), "le refus conseille le geste de la planification").toContain("bitte dort neu löschen");
    const r = await mitSpur(() => K.baustelleKaskadeWiederaufnehmen(KID_B, { vorschau: FAKE(v), weeks: ausTabellen(), akteur: MASTER }));
    expect(String(r.e && r.e.message), "la reprise refuse aussi").toContain(K.KASKADE_WIEDERAUFNAHME_POSITIONEN);
    expect(RPC.map((x) => x.nom), "pas un appel à baustelle_tabellen_loeschen").not.toContain("baustelle_tabellen_loeschen");
    expect(schreibRpc(), "aucune RPC d'écriture").toEqual([]);
    expect(r.keys, "rien n'est écrit").toEqual([]);
    expect(tabellenWoche, "la ligne plan_bloecke de B02 est toujours là : C03 garde sa position").toEqual([A, B, C]);
    expect(await positionen(), "ist/anwesen/conf de C03 intacts").toBe(vorher);
    const e = await J.kaskadeLesen(KID_B);
    expect(e.offen, "l'intention reste ouverte").toBe(true);
    expect(J.offeneZweige(e)).toContain("tabellen");
  });
  it("⑥ de bout en bout, serveur modélisé : la coupure réelle, puis aperçu et reprise refusés ; le geste humain conseillé finit tout, une fois", async () => {
    await welt();
    serverWieInProd();
    REGELN.baustellen_loeschlauf_oeffnen = () => ({ data: null, error: { code: "42501", message: "Diese Rolle darf keinen Loeschlauf oeffnen" } });
    const nacht = await mitSpur(() => geste(K.baustellenLoeschplan(ausTabellen(), { weekTag: TAG, bi: 1, baustelle: B })));
    expect(nacht.e, "la coupure : la cascade s'arrête").toBeTruthy();
    const offen = await J.kaskadeLesen(KID_B);
    expect(offen && offen.offen, "l'intention reste ouverte").toBe(true);
    expect(offen.planAbdruck, "l'ouverture a noté l'empreinte du plan (champ ajouté)").toBe(K.kaskadePlanAbdruck(planB()));
    delete REGELN.baustellen_loeschlauf_oeffnen;
    const vorher = await positionen();
    RPC = [];
    const v = await K.kaskadeWiederaufnahmeVorschau(KID_B, { weeks: ausTabellen(), akteur: MASTER });
    expect(v.erlaubt, "B02 est encore planifié : rien ne se rejoue").toBe(false);
    const r = await mitSpur(() => K.baustelleKaskadeWiederaufnehmen(KID_B, { vorschau: FAKE(v), weeks: ausTabellen(), akteur: MASTER }));
    expect(String(r.e && r.e.message)).toContain(K.KASKADE_WIEDERAUFNAHME_POSITIONEN);
    expect(RPC.map((x) => x.nom), "aucune suppression de tables").not.toContain("baustelle_tabellen_loeschen");
    expect(tabellenWoche, "la semaine relue des tables n'a pas bougé").toEqual([A, B, C]);
    expect(await positionen(), "ist/anwesen/conf de C03 intacts").toBe(vorher);
    // Le conseil suivi : le GESTE HUMAIN (tabellen, lot et semaine ensemble) finit et ferme.
    const neu = await mitSpur(() => geste(K.baustellenLoeschplan(ausTabellen(), { weekTag: TAG, bi: 1, baustelle: B })));
    expect(neu.e).toBeNull();
    expect(tabellenWoche, "le serveur a retiré B02").toEqual([A, C]);
    expect(JSON.parse(await positionen())[0], "et le lot a renuméroté UNE fois : C03 en position 1").toEqual({ [`${TAG}_1_0`]: { stunden: 8, wer: "m3" } });
    expect((await J.kaskadeLesen(KID_B)).offen, "l'intention se ferme").toBe(false);
  });
  it("⑥ seconde garde, dans le corps : `wiederaufnahme:true` sous des Kästen planifiés refuse AVANT toute lecture et toute écriture", async () => {
    await welt();
    RPC = [];
    const r = await mitSpur(() => K.baustelleSidecarsLoeschen(planB(), { wer: "Bank", grund: "Probe", drole: "master", wiederaufnahme: true }));
    expect(String(r.e && r.e.message)).toContain(K.KASKADE_WIEDERAUFNAHME_POSITIONEN);
    expect(r.e && r.e.verweigert).toBe(true);
    expect(RPC, "aucun appel serveur").toEqual([]);
    expect(r.keys, "rien n'est écrit").toEqual([]);
    const nurTab = await mitSpur(() => K.baustelleSidecarsLoeschen(planB(), { wer: "Bank", grund: "Probe", drole: "master", wiederaufnahme: true, nurZweige: ["tabellen"] }));
    expect(String(nurTab.e && nurTab.e.message), "pas même pour `tabellen` seule").toContain(K.KASKADE_WIEDERAUFNAHME_POSITIONEN);
    expect(RPC).toEqual([]);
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
  afterEach(async () => {
    // une écriture tombée reste dans la file d'envoi : on la laisse partir ICI, réseau revenu,
    //  sinon un test qui rougit en route la ferait fuir dans le suivant (relecture 06.11.2026)
    KAPUTT_SCHREIBEN.clear(); KAPUTT_LESEN.clear();
    try { await S.ausstandSenden(); } catch { /* rien */ }
    globalThis.window = echterWindow; try { _leseFehlerVergessen(); } catch { /* rien */ }
  });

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
  it("⑧ relecture — session morte (401 : ni Lesefehler, ni version) sur le fil à déplacer : refus nommé, aucun fil écrit, index et marque intacts", async () => {
    globalThis.window.storage.get = async (key) => {
      if (key === "chat:konv:" + fC) throw Object.assign(new Error("JWT expired"), { status: 401 });
      const r = SERVER.get(key);
      return r ? { value: r.value, version: r.version } : null;
    };
    const e = await K.baustelleSidecarsLoeschen(planB(), { wer: "Bank", grund: "Probe", drole: "master" }).then(() => null, (x) => x);
    expect(String(e && e.message)).toContain(K.KASKADE_CHAT_UNSICHER);
    expect(GESCHRIEBEN.filter((k) => k.startsWith("chat:konv:")), "aucun fil écrit").toEqual([]);
    expect(lies("state:chatindex")).toEqual([fB, fC]);
    expect(lies("chat:konv:" + fC)).toEqual([{ von: "C03", text: "Fil du Kasten suivant" }]);
    const j = (lies(J.KASKADE_JOURNAL_KEY) || []).find((x) => x && x.id === KID_B);
    expect(j && j.erledigt && j.erledigt.chat, "chat jamais marquée faite").toBeFalsy();
    expect(j && j.fehler && j.fehler.chat && j.fehler.chat.angaben, "aucune marque « déplacé »").toBeFalsy();
  });
  // Tour 5 (relecture R4-11, préexistant sur ca85) : c'est l'INDEX des fils qui tombe. « Lecture
  //  ratée » ≠ « aucun fil » : sinon ist/anwesen se renumérotent et les fils restent sur place.
  it("⑧ R4-11 — `state:chatindex` lu en échec : refus nommé AVANT toute écriture de données ; ni fil, ni ist, ni index", async () => {
    SERVER.set("state:ist", { value: JSON.stringify({ [`${TAG}_2_0`]: { stunden: 8, wer: "m3" } }), version: 1 });
    KAPUTT_LESEN.add("state:chatindex");
    const e = await K.baustelleSidecarsLoeschen(planB(), { wer: "Bank", grund: "Probe", drole: "master" }).then(() => null, (x) => x);
    KAPUTT_LESEN.clear();
    expect(String(e && e.message), "refus nommé").toContain(K.KASKADE_CHAT_UNSICHER);
    expect(GESCHRIEBEN.filter((k) => k !== J.KASKADE_JOURNAL_KEY), "seule l'intention est écrite").toEqual([]);
    expect(lies("state:ist"), "les heures de C03 restent en position 2, avec leur fil").toEqual({ [`${TAG}_2_0`]: { stunden: 8, wer: "m3" } });
    expect(lies("chat:konv:" + fC)).toEqual([{ von: "C03", text: "Fil du Kasten suivant" }]);
    const j = (lies(J.KASKADE_JOURNAL_KEY) || []).find((x) => x && x.id === KID_B);
    expect(j && j.erledigt && j.erledigt.chat, "chat jamais marquée faite").toBeFalsy();
  });
  it("⑧ la source ne se vide qu'APRÈS l'écriture de sa cible", async () => {
    KAPUTT_SCHREIBEN.add("chat:konv:" + fB);   // la cible du déplacement C03 → b1
    await K.baustelleSidecarsLoeschen(planB(), { wer: "Bank", grund: "Probe", drole: "master" }).then(() => null, (x) => x);
    expect(lies("chat:konv:" + fC), "la cible n'a pas pris : la source garde son fil").toEqual([{ von: "C03", text: "Fil du Kasten suivant" }]);
    // Relecture 1 bis : des fils peut-être déplacés à moitié — la marque le dit, et le geste suivant qui renumérote est refusé.
    const j = (lies(J.KASKADE_JOURNAL_KEY) || []).find((x) => x && x.id === KID_B);
    expect(j && j.fehler && j.fehler.chat && j.fehler.chat.angaben, "marque « à moitié »").toMatchObject({ teilweise: true });
    KAPUTT_SCHREIBEN.clear(); GESCHRIEBEN = [];
    const zwei = await K.baustelleSidecarsLoeschen(planB(), { wer: "Bank", grund: "Probe", drole: "master" }).then(() => null, (x) => x);
    expect(String(zwei && zwei.message)).toMatch(/schon verschoben, nur zum Teil/);
    expect(GESCHRIEBEN, "rien n'est écrit au second geste").toEqual([]);
  });
  it("⑧ relecture 1 bis — cibles posées, source pas vidée : marque « déplacé » ; le geste suivant ne redéplace rien", async () => {
    KAPUTT_SCHREIBEN.add("chat:konv:" + fC);   // la source C03 ne se vide pas ; sa cible b1, elle, a pris
    const e = await K.baustelleSidecarsLoeschen(planB(), { wer: "Bank", grund: "Probe", drole: "master" }).then(() => null, (x) => x);
    expect(e, "la cascade s'arrête").toBeTruthy();
    expect(lies("chat:konv:" + fB), "C03 a pris b1").toEqual([{ von: "C03", text: "Fil du Kasten suivant" }]);
    const j = (lies(J.KASKADE_JOURNAL_KEY) || []).find((x) => x && x.id === KID_B);
    expect(j.fehler.chat.angaben, "déplacé, pour ce plan, pas « à moitié »").toEqual({ verschoben: 2, planAbdruck: K.kaskadePlanAbdruck(planB()), tage: [TAG] });
    KAPUTT_SCHREIBEN.clear(); GESCHRIEBEN = [];
    await K.baustelleSidecarsLoeschen(planB(), { wer: "Bank", grund: "Probe", drole: "master" });
    expect(GESCHRIEBEN.filter((k) => k.startsWith("chat:konv:")), "aucun fil redéplacé").toEqual([]);
    expect(lies("chat:konv:" + fB), "le fil de C03 reste à sa place").toEqual([{ von: "C03", text: "Fil du Kasten suivant" }]);
    expect(lies("state:chatindex")).toEqual([fB]);
    // la file d'envoi garde l'écriture tombée de la source ; le réseau revenu, elle part (sinon elle fuirait dans le test suivant)
    await S.ausstandSenden();
    expect(lies("chat:konv:" + fC) ?? null, "la source vidée, enfin").toBeNull();
    expect(lies("chat:konv:" + fB), "et le fil de C03 toujours à sa place").toEqual([{ von: "C03", text: "Fil du Kasten suivant" }]);
  });
  it("⑧ relecture 1 bis — coupure APRÈS les déplacements, AVANT le lot (dateien jette) : la marque est déjà là ; le geste suivant ne redéplace rien", async () => {
    // trois Kästen derrière A01 : c'est là que le second déplacement écrase (b2 → b1 relirait le fil de D04)
    const D = "WIL-D04", fD = `b_${SL}_b3`;
    const plan4 = () => K.baustellenLoeschplan([woche([A, B, C, D])], { weekTag: TAG, bi: 1, baustelle: B });
    const setz = (k, v) => SERVER.set(k, { value: JSON.stringify(v), version: 1 });
    setz("state:chatindex", [fB, fC, fD]);
    setz("chat:konv:" + fD, [{ von: "D04", text: "Fil D04" }]);
    setz("state:elkontrolle", { [`${TAG}|1|0`]: { fotoId: "f-b02" } });
    setz("file:f-b02", { data: "x" });
    KAPUTT_SCHREIBEN.add("file:f-b02");   // la branche dateien jette, APRÈS chat, bien avant la fin
    const e = await K.baustelleSidecarsLoeschen(plan4(), { wer: "Bank", grund: "Probe", drole: "master" }).then(() => null, (x) => x);
    expect(e, "la cascade s'arrête").toBeTruthy();
    expect([lies("chat:konv:" + fB), lies("chat:konv:" + fC)], "déplacés une fois").toEqual([[{ von: "C03", text: "Fil du Kasten suivant" }], [{ von: "D04", text: "Fil D04" }]]);
    const j = (lies(J.KASKADE_JOURNAL_KEY) || []).find((x) => x && x.id === KID_B);
    const marke = j && j.fehler && j.fehler.chat && j.fehler.chat.angaben;
    KAPUTT_SCHREIBEN.clear(); GESCHRIEBEN = [];
    await K.baustelleSidecarsLoeschen(plan4(), { wer: "Bank", grund: "Probe", drole: "master" });
    expect([lies("chat:konv:" + fB), lies("chat:konv:" + fC)], "le fil de C03 existe encore, chacun à sa place").toEqual([[{ von: "C03", text: "Fil du Kasten suivant" }], [{ von: "D04", text: "Fil D04" }]]);
    expect(GESCHRIEBEN.filter((k) => k.startsWith("chat:konv:")), "aucun fil redéplacé").toEqual([]);
    expect(lies("state:chatindex")).toEqual([fB, fC]);
    expect(marke, "la marque était posée dès les déplacements").toEqual({ verschoben: 3, planAbdruck: K.kaskadePlanAbdruck(plan4()), tage: [TAG] });
  });
  it("⑧ relecture 1 bis — une marque sur une intention FERMÉE ne compte pas : le geste passe", async () => {
    SERVER.set(J.KASKADE_JOURNAL_KEY, { value: JSON.stringify([{ id: KID_B, art: K.KASKADE_ART_BAUSTELLE, offen: false, zweige: ["chat"],
      erledigt: { chat: { am: "2026-11-01T00:00:00.000Z" } }, fehler: { chat: { am: "2026-11-01T00:00:00.000Z", grund: "alt", angaben: { verschoben: 1, planAbdruck: "v1:anders" } } } }]), version: 1 });
    const e = await K.baustelleSidecarsLoeschen(planB(), { wer: "Bank", grund: "Probe", drole: "master" }).then(() => null, (x) => x);
    expect(e, "aucun refus « schon verschoben »").toBeNull();
    expect(lies("chat:konv:" + fB), "le fil de C03 suit son Kasten").toEqual([{ von: "C03", text: "Fil du Kasten suivant" }]);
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
    expect(e.fehler.chat.angaben, "avec la marque : déplacée, pour ce plan (⑩)").toEqual({ verschoben: 2, planAbdruck: K.kaskadePlanAbdruck(planB()), tage: [TAG] });
  });
  // 23.12 — l'autre moitié du « train 22 » : ce que le serveur refuse d'avance (droit, nom ambigu, réseau coupé)
  //  arrête AVANT la première écriture. Avant ce jour, le chat et le fichier étaient partis (mesuré : rouge).
  for (const [fall, regel] of [["droit refusé", () => ({ data: null, error: { code: "42501", message: "Diese Rolle darf keine Baustelle loeschen" } })],
    ["deux Baustellen du même nom", () => ({ data: null, error: { code: "P0001", message: "Mehrere Baustellen heissen so" } })], ["réseau coupé", () => ABGELEHNT]]) {
    it(`⑨ bis ${fall} — rien n'est écrit : ni chat, ni fichier, ni intention`, async () => {
      await welt();
      const SL = slug(TAG);
      await sSet("state:chatindex", [`b_${SL}_b1`, `b_${SL}_b2`]);
      await sSet(`chat:konv:b_${SL}_b2`, [{ text: "C03" }]);
      await sSet("state:elkontrolle", { [`${TAG}|1|0`]: { fotoId: "f-b02" } });
      await sSet("file:f-b02", { data: "x" });
      REGELN.baustelle_tabellen_loeschen = regel;
      const r = await mitSpur(() => geste(planB()));
      expect(String(r.e && r.e.message)).toMatch(/Der Server hat die Tabellen nicht gelöscht .*Es wurde nichts gelöscht/);
      expect(r.keys, "aucune écriture").toEqual([]);
      expect(await sGet("file:f-b02", null)).toEqual({ data: "x" });
      expect(await J.kaskadeLesen(KID_B)).toBeFalsy();
    });
  }
});

// ============================================================
//  ⑩ RELECTURE (06.11.2026) — 1 bis : APRÈS UN ARRÊT SUR `tabellen`, LE GESTE
//  SUIVANT NE DÉPLACE PAS UNE SECONDE FOIS LES FILS DÉJÀ DÉPLACÉS.
//  Le cas de la relecture (R1) : semaine A01·B02·C03·D04, index b1·b2·b3. Le
//  premier geste s'arrête sur `tabellen` APRÈS la branche `chat` ; l'écran
//  n'écrit pas la semaine (B02 reste planifié) ; le refus conseille de
//  supprimer à nouveau. Sur le commit 89f18bce2, ce second geste recalculait
//  les déplacements depuis l'ancien index : `[D04, D04, null]`, le fil de C03
//  n'existait plus nulle part. ⑧ témoin ne le voyait pas : un seul Kasten
//  derrière B02. Données inventées.
// ============================================================
describe("⑩ 1 bis — le geste suivant ne re-décale pas les fils déjà déplacés", () => {
  const SL = slug(TAG);
  const D = "WIL-D04";
  const konv = (bi) => `chat:konv:b_${SL}_b${bi}`;
  const vier = (titel = [A, B, C, D]) => [woche(titel)];
  const planB4 = (w = vier()) => K.baustellenLoeschplan(w, { weekTag: TAG, bi: 1, baustelle: B });
  const faeden = async () => Promise.all([1, 2, 3].map((i) => sGet(konv(i), null)));
  const TIMEOUT = () => ({ data: null, error: { code: "57014", message: "statement timeout" } });
  async function chatWelt() {
    await sSet("state:chatindex", [`b_${SL}_b1`, `b_${SL}_b2`, `b_${SL}_b3`]);
    await sSet(konv(1), [{ von: "B02", text: "fil B02" }]);
    await sSet(konv(2), [{ von: "C03", text: "fil C03" }]);
    await sSet(konv(3), [{ von: "D04", text: "fil D04" }]);
  }
  const NACHHER = [[{ von: "C03", text: "fil C03" }], [{ von: "D04", text: "fil D04" }], null];

  it("⑩ arrêt sur tabellen : les fils sont déplacés UNE fois, la marque dit pour quel plan", async () => {
    await chatWelt();
    REGELN.baustellen_loeschlauf_oeffnen = TIMEOUT;
    const eins = await mitSpur(() => geste(planB4()));
    expect(String(eins.e && eins.e.message), "le premier geste s'arrête sur tabellen").toMatch(/Der Server hat die Tabellen nicht gelöscht/);
    expect(await faeden(), "C03 sur b1, D04 sur b2").toEqual(NACHHER);
    expect(await sGet("state:chatindex", []), "l'index (dans le lot) n'a pas suivi").toEqual([`b_${SL}_b1`, `b_${SL}_b2`, `b_${SL}_b3`]);
    const e = await J.kaskadeLesen(KID_B);
    expect(e.fehler && e.fehler.chat && e.fehler.chat.angaben, "la marque de chat est posée").toEqual({ verschoben: 3, planAbdruck: K.kaskadePlanAbdruck(planB4()), tage: [TAG] });
  });
  it("⑩ R1 — le second geste, même plan : aucun fil ne bouge, aucun n'est perdu ; l'index suit, l'intention se ferme", async () => {
    await chatWelt();
    REGELN.baustellen_loeschlauf_oeffnen = TIMEOUT;
    await mitSpur(() => geste(planB4()));
    delete REGELN.baustellen_loeschlauf_oeffnen;
    const zwei = await mitSpur(() => geste(planB4()));
    expect(zwei.e, "le second geste passe").toBeNull();
    expect(zwei.keys.filter((k) => k.startsWith("chat:konv:")), "aucun fil réécrit").toEqual([]);
    const texte = JSON.stringify(await faeden());
    expect(texte, "le fil de C03 existe encore").toContain("fil C03");
    expect(await faeden(), "chaque fil sous son Kasten d'après la suppression").toEqual(NACHHER);
    expect(await sGet("state:chatindex", []), "l'index a suivi, une fois").toEqual([`b_${SL}_b1`, `b_${SL}_b2`]);
    expect((await J.kaskadeLesen(KID_B)).offen, "l'intention se ferme").toBe(false);
  });
  it("⑩ R2 — le conseil « neu löschen » de la reprise est SÛR : suivi, il ne perd aucun fil", async () => {
    await chatWelt();
    REGELN.baustellen_loeschlauf_oeffnen = TIMEOUT;
    await mitSpur(() => geste(planB4()));
    delete REGELN.baustellen_loeschlauf_oeffnen;
    const v = await K.kaskadeWiederaufnahmeVorschau(KID_B, { weeks: vier(), akteur: MASTER });
    expect(v.erlaubt, "tour 3 : Kästen planifiés, la reprise ne rejoue rien").toBe(false);
    const rep = await mitSpur(() => K.baustelleKaskadeWiederaufnehmen(KID_B, { vorschau: { ...v, erlaubt: true, marke: "m1:0" }, weeks: vier(), akteur: MASTER }));
    expect(rep.keys.filter((k) => k.startsWith("chat:konv:")), "la reprise ne touche aucun fil").toEqual([]);
    expect(String(v.grund), "le refus conseille la planification").toContain("bitte dort neu löschen");
    const neu = await mitSpur(() => geste(planB4()));
    expect(neu.e).toBeNull();
    expect(await faeden(), "le conseil suivi : chaque fil à sa place").toEqual(NACHHER);
    expect(await sGet("state:chatindex", [])).toEqual([`b_${SL}_b1`, `b_${SL}_b2`]);
  });
  it("⑩ la planification a changé depuis l'arrêt : refus nommé AVANT l'intention, rien n'est écrit", async () => {
    await chatWelt();
    REGELN.baustellen_loeschlauf_oeffnen = TIMEOUT;
    await mitSpur(() => geste(planB4()));
    delete REGELN.baustellen_loeschlauf_oeffnen;
    const journal = JSON.stringify(await sGet(J.KASKADE_JOURNAL_KEY, []));
    const vorher = JSON.stringify(await faeden());
    RPC = [];
    const anders = vier([A, B, C, "WIL-E05", D]);
    const r = await mitSpur(() => geste(planB4(anders)));
    expect(String(r.e && r.e.message), "refus nommé").toMatch(/Chat-Verläufe dieser Baustelle wurden bei einem abgebrochenen Löschen schon verschoben/);
    expect(K.KASKADE_CHAT_SCHON_VERSCHOBEN, "exporté").toMatch(/schon verschoben/);
    expect(r.keys, "ni fil, ni magasin, ni journal").toEqual([]);
    expect(schreibRpc(), "aucune écriture de table").toEqual([]);
    expect(JSON.stringify(await faeden())).toBe(vorher);
    expect(JSON.stringify(await sGet(J.KASKADE_JOURNAL_KEY, [])), "l'empreinte de l'intention reste celle du premier geste").toBe(journal);
    const v = await K.kaskadeWiederaufnahmeVorschau(KID_B, { weeks: anders, akteur: MASTER });
    expect(String(v.grund), "la reprise refuse aussi").toContain(K.KASKADE_WIEDERAUFNAHME_PLAN_GEAENDERT);
    expect(String(v.grund), "et ne conseille pas de supprimer à nouveau").not.toContain("bitte dort neu löschen");
  });
  it("⑩ une AUTRE suppression dans la même semaine (A01) après l'arrêt de B02 : refus nommé, rien n'est écrit, aucun fil ne bouge", async () => {
    await chatWelt();
    REGELN.baustellen_loeschlauf_oeffnen = TIMEOUT;
    await mitSpur(() => geste(planB4()));
    delete REGELN.baustellen_loeschlauf_oeffnen;
    const journal = JSON.stringify(await sGet(J.KASKADE_JOURNAL_KEY, []));
    const vorher = JSON.stringify(await faeden());
    RPC = [];
    const r = await mitSpur(() => geste(K.baustellenLoeschplan(vier(), { weekTag: TAG, bi: 0, baustelle: A })));
    expect(String(r.e && r.e.message), "refus nommé, qui nomme la Baustelle arrêtée").toMatch(/In dieser Planwoche wurden Chat-Verläufe bei einem anderen, abgebrochenen Löschen schon verschoben \(WIL-B02\)/);
    expect(K.KASKADE_CHAT_ANDERS_VERSCHOBEN, "exporté").toMatch(/anderen, abgebrochenen Löschen/);
    expect(r.keys, "ni fil, ni magasin, ni journal").toEqual([]);
    expect(schreibRpc(), "aucune écriture de table").toEqual([]);
    expect(JSON.stringify(await faeden())).toBe(vorher);
    expect(JSON.stringify(await sGet(J.KASKADE_JOURNAL_KEY, []))).toBe(journal);
    // la LIGNE (Kasten) de la même semaine est refusée de même
    const z = await mitSpur(() => geste(K.baustellenLoeschplan(vier(), { weekTag: TAG, bi: 3, bis: [3] })));
    expect(String(z.e && z.e.message)).toMatch(/anderen, abgebrochenen Löschen/);
    expect(z.keys).toEqual([]);
  });
  it("⑩ une suppression dans une AUTRE semaine passe (témoin) ; mais une marque sans semaines (forme inconnue) vaut pour toutes", async () => {
    await chatWelt();
    REGELN.baustellen_loeschlauf_oeffnen = TIMEOUT;
    await mitSpur(() => geste(planB4()));
    delete REGELN.baustellen_loeschlauf_oeffnen;
    const TAG2 = "12.10-18.10.26";
    const andere = () => [{ tag: TAG2, monday: "2026-10-12T00:00:00.000Z", blocks: [block("WIL-Q11"), block("WIL-R12")] }];
    const ok = await mitSpur(() => geste(K.baustellenLoeschplan(andere(), { weekTag: TAG2, bi: 0, baustelle: "WIL-Q11" })));
    expect(ok.e, "l'autre semaine n'est pas touchée par la marque").toBeNull();
    expect(await faeden(), "les fils de la semaine arrêtée ne bougent pas").toEqual(NACHHER);
    await J.absichtSchreiben({ id: KID_X, art: K.KASKADE_ART_BAUSTELLE, wer: "Nina Brandt", drole: "master", grund: "storniert", ziele: [X], zweige: K.KASKADE_ZWEIGE });
    await J.zweigGescheitert(KID_X, "chat", new Error("alt"), { verschoben: 1, planAbdruck: "v1:alt" });
    const nein = await mitSpur(() => geste(K.baustellenLoeschplan(andere(), { weekTag: TAG2, bi: 0, baustelle: "WIL-R12" })));
    expect(String(nein.e && nein.e.message)).toMatch(/anderen, abgebrochenen Löschen schon verschoben \(WIL-X09\)/);
    expect(nein.keys).toEqual([]);
  });
  it("⑩ fils déplacés à moitié (une écriture tombée) : tout geste qui renumérote est refusé", async () => {
    await chatWelt();
    await J.absichtSchreiben({ id: KID_B, art: K.KASKADE_ART_BAUSTELLE, wer: "Nina Brandt", drole: "master", grund: "storniert",
      ziele: [B], zweige: K.KASKADE_ZWEIGE, planAbdruck: K.kaskadePlanAbdruck(planB4()) });
    await J.zweigGescheitert(KID_B, "chat", new Error("Netzabbruch"), { verschoben: 3, teilweise: true, planAbdruck: K.kaskadePlanAbdruck(planB4()) });
    const r = await mitSpur(() => geste(planB4()));
    expect(String(r.e && r.e.message)).toMatch(/Chat-Verläufe dieser Baustelle wurden bei einem abgebrochenen Löschen schon verschoben, nur zum Teil/);
    expect(r.keys).toEqual([]);
  });
  it("⑩ témoin — la semaine n'a plus le Kasten (réécrite depuis) : rien de positionnel, le geste passe et ferme", async () => {
    await chatWelt();
    REGELN.baustellen_loeschlauf_oeffnen = TIMEOUT;
    await mitSpur(() => geste(planB4()));
    delete REGELN.baustellen_loeschlauf_oeffnen;
    const ohne = vier([A, C, D]);
    const r = await mitSpur(() => geste(K.baustellenLoeschplan(ohne, { baustellen: [B] })));
    expect(r.e).toBeNull();
    expect(r.keys.filter((k) => k.startsWith("chat:konv:"))).toEqual([]);
    expect(await faeden()).toEqual(NACHHER);
  });
  it("⑩ 2 bis — chat OUVERT et Kästen encore planifiés : la reprise refuse, aucun fil ne bouge", async () => {
    await welt(); await chatWelt();
    await offeneAbsicht({ planAbdruck: K.kaskadePlanAbdruck(planB4()), erledigt: [], fehler: ["tabellen"] });
    const vorher = JSON.stringify(await faeden());
    const v = await K.kaskadeWiederaufnahmeVorschau(KID_B, { weeks: vier(), akteur: MASTER });
    expect(v.erlaubt, "tour 3 : rien ne se rejoue").toBe(false);
    const r = await mitSpur(() => K.baustelleKaskadeWiederaufnehmen(KID_B, { vorschau: { ...v, erlaubt: true, marke: "m1:0" }, weeks: vier(), akteur: MASTER }));
    expect(String(r.e && r.e.message)).toContain(K.KASKADE_WIEDERAUFNAHME_POSITIONEN);
    expect(r.keys.filter((k) => k.startsWith("chat:konv:") || k === "state:chatindex")).toEqual([]);
    expect(JSON.stringify(await faeden())).toBe(vorher);
  });
});

// ============================================================
//  ⑪ RELECTURE (06.11.2026) — CE QUI SUIT LE LOT NE PART PAS QUAND `tabellen`
//  REFUSE, ET LE CONSENTEMENT EST ÉPINGLÉ (mutants survivants de la relecture :
//  MA1 Diagnose, MA2 archive, MA3 glocke, MA4 semaines hors écran, MB3 « non »,
//  MB4 aperçu sans droit). Données inventées.
// ============================================================
describe("⑪ 1 bis — après un refus de tabellen : ni archive, ni glocke, ni semaine ; le « non » arrête", () => {
  const REFUS = () => ({ data: null, error: { code: "42501", message: "Diese Rolle darf keinen Loeschlauf oeffnen" } });
  let spione = [];
  afterEach(() => { spione.forEach((s) => s.mockRestore()); spione = []; });
  async function glockeUndArchiv() {
    const { notificationsRepository } = await import("../../modules/notifications/repository.js");
    const { dateienRepository } = await import("../../modules/dateien/repository.js");
    const z = vi.spyOn(notificationsRepository, "zurueckziehenAlle").mockResolvedValue({});
    const a = vi.spyOn(dateienRepository, "baustelleArchivieren").mockResolvedValue({});
    spione.push(z, a);
    await sSet("state:notifv2", [{ id: "n-b02", titel: "Hinweis", text: "Kasten", ziel: { weekTag: TAG, bi: 1 } }]);
    await sSet("state:ln", { [`${TAG}|1`]: { nr: "LN-B02", fileId: "f-ln-b02" } });
    return { z, a };
  }
  it("⑪ archive et glocke : rien après le refus (MA2, MA3)", async () => {
    const { z, a } = await glockeUndArchiv();
    REGELN.baustellen_loeschlauf_oeffnen = REFUS;
    const r = await mitSpur(() => geste(planB()));
    expect(r.e, "la cascade s'arrête").toBeTruthy();
    expect(a, "aucune pièce archivée").not.toHaveBeenCalled();
    expect(z, "aucune cloche retirée").not.toHaveBeenCalled();
  });
  it("⑪ témoin — sans refus, archive et glocke partent (le monde du banc est juste)", async () => {
    const { z, a } = await glockeUndArchiv();
    const r = await mitSpur(() => geste(planB()));
    expect(r.e).toBeNull();
    expect(a).toHaveBeenCalled();
    expect(z).toHaveBeenCalled();
  });
  it("⑪ semaines hors écran : aucune n'est écrite après le refus (MA4)", async () => {
    await welt();
    const mitAusserhalb = () => { const p = planB(); p.ausserhalb = [TAG]; return p; };
    REGELN.baustellen_loeschlauf_oeffnen = REFUS;
    const r = await mitSpur(() => geste(mitAusserhalb()));
    expect(r.e).toBeTruthy();
    expect(r.keys.filter((k) => k.startsWith("plan:week:")), "aucune semaine écrite").toEqual([]);
    delete REGELN.baustellen_loeschlauf_oeffnen;
    const ok = await mitSpur(() => geste(mitAusserhalb()));
    expect(ok.keys.filter((k) => k.startsWith("plan:week:")), "témoin : sans refus, la semaine hors écran suit").toEqual([`plan:week:${TAG}`]);
  });
  it("⑪ la Diagnose n'écrit pas ses semaines après un arrêt AVANT le lot (MA1)", async () => {
    const mitEinsatz = (t) => { const b = block(t); b.days[0] = { ...b.days[0], uhrzeit: "07:00" }; return b; };
    const diagWochen = () => [{ tag: TAG, monday: "2026-10-05T00:00:00.000Z", blocks: [mitEinsatz(A), block("WIL-Q07"), mitEinsatz(C)] }];
    REGELN.baustellen_loeschlauf_oeffnen = REFUS;
    const r = await mitSpur(() => K.verwaisteBaustellendatenBereinigen(diagWochen(), { wer: "Bank" }));
    expect(r.e, "le geste s'arrête").toBeTruthy();
    expect(r.keys.filter((k) => k.startsWith("plan:week:")), "le Kasten orphelin reste dans la semaine").toEqual([]);
    delete REGELN.baustellen_loeschlauf_oeffnen;
    const ok = await mitSpur(() => K.verwaisteBaustellendatenBereinigen(diagWochen(), { wer: "Bank" }));
    expect(ok.e).toBeNull();
    expect(ok.keys.filter((k) => k.startsWith("plan:week:")), "témoin : sans refus, la semaine suit").toEqual([`plan:week:${TAG}`]);
  });
  it("⑪ l'aperçu juge le droit AVANT de lire l'entrée : einsatzleiter reçoit le refus de droit, rien d'autre (MB4)", async () => {
    await offeneAbsicht();   // sans empreinte : sans la porte, l'aperçu dirait « kein Plan gespeichert »
    const v = await K.kaskadeWiederaufnahmeVorschau(KID_B, { weeks: wochen(), akteur: EINSATZ });
    expect(v.erlaubt).toBe(false);
    expect(v.grund).toBe(K.KASKADE_SPERRWORT);
  });
  it("⑪ SOURCE — un « non » à la question n'est pas une reprise (MB3)", () => {
    const nu = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\{\/\*[\s\S]*?\*\/\}/g, "").replace(/\/\/[^\n]*/g, "");
    const KARTE = nu(readFileSync(new URL("../../components/LoeschResteKarte.jsx", import.meta.url), "utf8"));
    const handler = KARTE.slice(KARTE.indexOf("const fertigLoeschen"), KARTE.indexOf("baustelleKaskadeWiederaufnehmen("));
    const frageBei = handler.indexOf("frage(");
    expect(frageBei, "la question est posée").toBeGreaterThan(-1);
    expect(handler, "la réponse « non » rend la main avant la reprise").toMatch(/const ja = await frage\([\s\S]*?\);\s*if \(!ja\) return null;\s*const r = await $/);
  });
});

// ============================================================
//  ⑫ TOUR 5 (relecture indépendante 4, R4-14 et R4-05) — L'ARRÊT AVANT
//  `speicher` NE DIT « NICHT GELÖSCHT » QUE S'IL LE SAIT.
//  Le faux serveur modélise la fonction réelle (20261029165400) : un appel par
//  nom, atomique ; `p_trocken:true` n'écrit rien et rend `gesperrt` ; la
//  suppression réelle retire aussi la ligne `plan_bloecke` (`tabellenWoche`,
//  la semaine relue des tables) ; `baustelle_loeschen_vorschau` relit l'état
//  (plus de ligne Baustelle, plus de Kasten, 0 ligne après une suppression).
//  Sur 7cab668c2 (tour 4) : R4-14 s'arrêtait en disant « nicht gelöscht …
//  Planwochen und Speicher blieben unverändert » alors que B02 était sorti des
//  tables — C03 en position 1 dans la planification, ses heures en position 2.
// ============================================================
describe("⑫ tour 5 — tables déjà supprimées : ni faux « nicht gelöscht », ni décalage", () => {
  let tabellenWoche = [A, B, C];
  let weg = new Set();
  const ausTabellen = () => [woche(tabellenWoche)];
  const vorschauWieInProd = (a) => {
    const n = a && a.p_baustelle;
    if (weg.has(n)) return { data: { simulation: true, baustelle: n, baustelle_id: null, kasten: [], zeilen: 0, details: {} }, error: null };
    return { data: { simulation: true, baustelle: n, baustelle_id: "00000000-0000-4000-8000-00000000b" + String(n).slice(-2),
      kasten: tabellenWoche.includes(n) ? [`${TAG}|${tabellenWoche.indexOf(n)}`] : [], zeilen: 3, details: { "id:plan_bloecke.baustelle_id": 1 }, gesperrt: [] }, error: null };
  };
  /** `verhalten(nom)` pour l'appel RÉEL : "ok", "wirft-nachher" (supprime, puis la réponse se perd),
   *  "wirft-vorher" (la requête n'arrive pas), ou une erreur rendue `{ code, message }` (refus, rien supprimé). */
  const serverWieInProd = (verhalten = () => "ok", { trocken = () => null } = {}) => {
    tabellenWoche = [A, B, C]; weg = new Set();
    REGELN.baustelle_loeschen_vorschau = vorschauWieInProd;
    REGELN.baustelle_tabellen_loeschen = (a) => {
      if (a.p_trocken !== false) return trocken(a.p_baustelle) || { data: { simulation: true, zeilen: 3, gesperrt: [] }, error: null };
      const v = verhalten(a.p_baustelle);
      if (v === "wirft-vorher") return WIRFT;
      if (v && typeof v === "object") return { data: null, error: v };
      tabellenWoche = tabellenWoche.filter((t) => t !== a.p_baustelle); weg.add(a.p_baustelle);
      return v === "wirft-nachher" ? WIRFT : { data: { simulation: false, zeilen: 3 }, error: null };
    };
  };
  const istC03 = async () => sGet("state:ist", {});

  it("⑫ R4-14 — un seul nom, le serveur supprime puis la réponse se perd : l'état relu dit « supprimé », la cascade finit ; C03 renuméroté UNE fois, d'accord avec les tables", async () => {
    await welt();
    serverWieInProd(() => "wirft-nachher");
    const r = await mitSpur(() => geste(K.baustellenLoeschplan(ausTabellen(), { weekTag: TAG, bi: 1, baustelle: B })));
    expect(r.e && r.e.message, "aucun faux « nicht gelöscht »").toBeFalsy();
    expect(tabellenWoche, "le serveur a retiré B02 : C03 en position 1 dans les tables").toEqual([A, C]);
    expect(await istC03(), "et les heures de C03 suivent, en position 1").toEqual({ [`${TAG}_1_0`]: { stunden: 8, wer: "m3" } });
    expect(RPC.map((x) => x.nom), "l'état a été RELU, pas affirmé").toContain("baustelle_loeschen_vorschau");
    expect((await J.kaskadeLesen(KID_B)).offen, "l'intention se ferme").toBe(false);
  });
  it("⑫ témoin — la requête n'arrive pas (rien supprimé, état relu « encore là ») : refus vrai « nicht gelöscht », aucun magasin écrit", async () => {
    await welt();
    serverWieInProd(() => "wirft-vorher");
    const vorher = await positionen();
    const r = await mitSpur(() => geste(planB()));
    expect(String(r.e && r.e.message)).toContain(K.KASKADE_TABELLEN_ABGEBROCHEN);
    expect(tabellenWoche).toEqual([A, B, C]);
    expect(await positionen()).toBe(vorher);
    expect(r.keys.filter((k) => SPEICHER.includes(k))).toEqual([]);
  });
  it("⑫ R4-14 — réponse perdue ET état illisible : refus « unklar », qui ne prétend pas « unverändert » ; aucun magasin ; la reprise ne conseille pas « dort neu löschen »", async () => {
    await welt();
    serverWieInProd(() => "wirft-nachher");
    REGELN.baustelle_loeschen_vorschau = () => WIRFT;
    const r = await mitSpur(() => geste(planB()));
    expect(String(r.e && r.e.message), "il ne dit pas « nicht gelöscht »").not.toMatch(/Tabellen nicht gelöscht|blieben unverändert/);
    expect(String(r.e && r.e.message), "refus nommé « unklar »").toContain("Ob der Server die Tabellen gelöscht hat, ist unklar");
    expect(typeof K.KASKADE_TABELLEN_UNKLAR, "le refus est exporté").toBe("string");
    expect(r.keys.filter((k) => SPEICHER.includes(k)), "le lot ne part pas (1 bis)").toEqual([]);
    const e = await J.kaskadeLesen(KID_B);
    expect(e.fehler.tabellen.angaben, "le journal garde ce qu'on ne sait pas").toEqual({ geloescht: [], nichtGeloescht: [], unklar: [B] });
    REGELN.baustelle_loeschen_vorschau = vorschauWieInProd;
    const v = await K.kaskadeWiederaufnahmeVorschau(KID_B, { weeks: ausTabellen(), akteur: MASTER });
    expect(v.erlaubt).toBe(false);
    expect(String(v.grund), "B02 n'est plus dans la planification : le conseil ne l'y renvoie pas").not.toContain("bitte dort neu löschen");
    expect(String(v.grund)).toContain("Positionen der betroffenen Planwochen prüfen");
  });
  it("⑫ témoin — refus SQL au réel (SQLSTATE : transaction annulée) et vue illisible : « nicht gelöscht », pas « unklar »", async () => {
    await welt();
    serverWieInProd(() => ({ code: "40001", message: "could not serialize access" }));
    REGELN.baustelle_loeschen_vorschau = () => WIRFT;
    const r = await mitSpur(() => geste(planB()));
    expect(String(r.e && r.e.message)).toContain(K.KASKADE_TABELLEN_ABGEBROCHEN);
    expect(tabellenWoche).toEqual([A, B, C]);
  });
  it("⑫ R4-05 — plan [B02, X09], X09 refusé par le serveur : la passe à blanc arrête AVANT toute suppression réelle ; B02 reste dans les tables, rien n'est décalé", async () => {
    await welt();
    serverWieInProd((n) => (n === X ? { code: "P0001", message: "Lohnmonat abgeschlossen (Server)" } : "ok"),
      { trocken: (n) => (n === X ? { data: null, error: { code: "P0001", message: "Lohnmonat abgeschlossen (Server)" } } : null) });
    const vorher = await positionen();
    const r = await mitSpur(() => geste(planBX()));
    expect(RPC.filter((x) => x.nom === "baustelle_tabellen_loeschen" && x.args.p_trocken === false), "aucune suppression réelle").toEqual([]);
    expect(tabellenWoche, "B02 est encore dans les tables").toEqual([A, B, C]);
    expect(String(r.e && r.e.message), "le refus dit vrai").toContain(K.KASKADE_TABELLEN_ABGEBROCHEN);
    expect(await positionen(), "ist/anwesen/conf intacts, d'accord avec les tables").toBe(vorher);
    expect(RPC.map((x) => x.nom), "ni passage ouvert").not.toContain("baustellen_loeschlauf_oeffnen");
  });
  it("⑫ R4-05 — le mois clos que la passe à blanc rend dans `gesperrt` (le serveur ne le lève qu'au réel) arrête aussi avant la première suppression", async () => {
    await welt();
    serverWieInProd((n) => (n === X ? { code: "23514", message: "Lohnmonat abgeschlossen (2026-10)" } : "ok"),
      { trocken: (n) => (n === X ? { data: { simulation: true, zeilen: 2, gesperrt: ["2026-10"] }, error: null } : null) });
    const r = await mitSpur(() => geste(planBX()));
    expect(RPC.filter((x) => x.nom === "baustelle_tabellen_loeschen" && x.args.p_trocken === false), "aucune suppression réelle").toEqual([]);
    expect(tabellenWoche).toEqual([A, B, C]);
    expect(String(r.e && r.e.message)).toMatch(/Der Server hat die Tabellen nicht gelöscht \(Lohnmonat abgeschlossen \(2026-10\)/);
  });
  it("⑫ LIMITE DÉCLARÉE — X09 passe la passe à blanc puis refuse au réel, après B02 : refus « nur zum Teil » qui nomme B02 supprimé ; le lot ne part pas, le décalage de B02 reste (non couvert)", async () => {
    await welt();
    serverWieInProd((n) => (n === X ? { code: "23503", message: "x.y haengt an z, ist aber keine Betriebstabelle" } : "ok"));
    const r = await mitSpur(() => geste(planBX()));
    expect(String(r.e && r.e.message), "sans faux « unverändert »").not.toMatch(/blieben unverändert/);
    expect(String(r.e && r.e.message), "refus nommé, qui dit ce qui est déjà supprimé").toMatch(/nur zum Teil gelöscht \(gelöscht: WIL-B02; nicht gelöscht: WIL-X09/);
    expect(typeof K.KASKADE_TABELLEN_TEILWEISE).toBe("string");
    expect(r.keys.filter((k) => SPEICHER.includes(k)), "1 bis : le lot ne part pas").toEqual([]);
    // CE QUI RESTE (déclaré, NON COUVERT) : B02 est sorti des tables, les magasins ne sont pas renumérotés.
    expect(tabellenWoche, "déclaré : B02 supprimé des tables").toEqual([A, C]);
    expect(await istC03(), "déclaré : les heures de C03 restent en position 2").toEqual({ [`${TAG}_2_0`]: { stunden: 8, wer: "m3" } });
    expect((await J.kaskadeLesen(J.kaskadeId(K.KASKADE_ART_BAUSTELLE, [B, X]))).fehler.tabellen.angaben)
      .toEqual({ geloescht: [B], nichtGeloescht: [X], unklar: [] });
  });
});

// ============================================================
//  ⑬ TOUR 5, MINEURS DE LA RELECTURE (préexistants sur ca85).
//  R4-01 : intention ouverte, `speicher` fait, B02 encore planifié (l'état des
//  cascades du staging). Le nouveau geste renumérotait une seconde fois.
// ============================================================
describe("⑬ R4-01 — un lot déjà passé sous une semaine qui porte encore la Baustelle", () => {
  it("⑬ la suppression directe ne renumérote pas une seconde fois : refus nommé, rien n'est écrit", async () => {
    await welt();
    await sSet("state:ist", { [`${TAG}_1_0`]: { stunden: 8, wer: "m3" } });   // C03, déjà décalé sur la place de B02
    await offeneAbsicht({ erledigt: ["chat", "dateien", "dateiindex", "speicher", "glocke"], fehler: ["tabellen"] });
    const journal = JSON.stringify(await sGet(J.KASKADE_JOURNAL_KEY, []));
    RPC = [];
    const r = await mitSpur(() => geste(planB()));
    expect(await sGet("state:ist", {}), "les heures de C03 ne partent pas").toEqual({ [`${TAG}_1_0`]: { stunden: 8, wer: "m3" } });
    expect(String(r.e && r.e.message)).toContain("Die Speicher wurden bei einem abgebrochenen Löschen schon umnummeriert");
    expect(typeof K.KASKADE_SPEICHER_SCHON_UMGESCHRIEBEN).toBe("string");
    expect(r.keys, "rien n'est écrit, pas même l'intention").toEqual([]);
    expect(schreibRpc(), "aucune écriture de table").toEqual([]);
    expect(JSON.stringify(await sGet(J.KASKADE_JOURNAL_KEY, []))).toBe(journal);
  });
  it("⑬ une AUTRE Baustelle de la même semaine (A01) est refusée aussi ; une autre semaine passe (témoin)", async () => {
    await welt();
    await offeneAbsicht({ erledigt: ["chat", "dateien", "dateiindex", "speicher"], fehler: ["tabellen"] });
    const r = await mitSpur(() => geste(K.baustellenLoeschplan(wochen(), { weekTag: TAG, bi: 0, baustelle: A })));
    expect(String(r.e && r.e.message)).toMatch(/schon umnummeriert \(WIL-B02\)/);
    expect(r.keys).toEqual([]);
    const TAG2 = "12.10-18.10.26";
    const andere = [{ tag: TAG2, monday: "2026-10-12T00:00:00.000Z", blocks: [block("WIL-Q11"), block("WIL-R12")] }];
    const ok = await mitSpur(() => geste(K.baustellenLoeschplan(andere, { weekTag: TAG2, bi: 0, baustelle: "WIL-Q11" })));
    expect(ok.e).toBeNull();
  });
  it("⑬ témoin — la semaine ne porte plus la Baustelle (écrite depuis) : le geste passe", async () => {
    await welt();
    await offeneAbsicht({ id: KID_X, ziele: [X], erledigt: ["chat", "dateien", "dateiindex", "speicher"], fehler: ["tabellen"] });
    const r = await mitSpur(() => geste(planB()));
    expect(r.e).toBeNull();
  });
});
