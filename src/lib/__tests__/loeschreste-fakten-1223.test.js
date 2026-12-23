// ============================================================
//  23.12.2026 — UNE SUPPRESSION INTERROMPUE SE RÈGLE D'APRÈS LES FAITS, le
//  bandeau « Löschung unterbrochen – prüfen » n'existe plus. Magasin en
//  mémoire, serveur faux, aucune donnée réelle.
//   ① partie partout → « erledigt » ; ② restée entière → « bleibt » ;
//   ③ à moitié → une ligne, rien ne se ferme, rien ne s'efface ;
//   ④ une source muette ne conclut rien ; ⑤ les deux gestes ; ⑥ la garde du
//   06.11. survit à « Behalten » ; ⑦ la barre ne porte plus l'avis.
// ============================================================
import { beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

let RPC = [], SERVER = {}, VORSCHAU = null;
vi.mock("../../supabase.js", () => ({ supabase: {
  rpc: (nom, args) => {
    RPC.push(nom);
    let r = { data: null, error: null };
    if (nom === "baustelle_lohnmonate_gesperrt") r = { data: [], error: null };
    if (nom === "app_state_probe") r = { data: "ok", error: null };
    if (nom === "baustellen_loeschlauf_oeffnen") r = { data: "00000000-0000-4000-8000-000000001223", error: null };
    if (nom === "baustelle_loeschen_vorschau") r = VORSCHAU || { data: SERVER[args.p_baustelle] ? { baustelle_id: "x", kasten: [], zeilen: SERVER[args.p_baustelle], details: { "a:b.c": SERVER[args.p_baustelle] } } : { baustelle_id: null, kasten: [], zeilen: 0, details: {} }, error: null };
    if (nom === "baustelle_tabellen_loeschen") { r = { data: { zeilen: SERVER[args.p_baustelle] || 0 }, error: null }; if (!args.p_trocken) delete SERVER[args.p_baustelle]; }
    return { then: (ok) => { ok(r); } };
  },
  from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null }) }) }) }),
} }));

const { MEM, sGet, sSet, setDemo, setGlobalDemo, setzeSchreibBeobachter } = await import("../storage.js");
const K = await import("../baustelleCascade.js");
const J = await import("../kaskade-journal.js");
const L = await import("../loeschReste.js");
const { setVerlaufAkteur } = await import("../verlauf.js");
const { default: Karte } = await import("../../components/LoeschResteKarte.jsx");

const TAG = "05.10-11.10.26", A = "WIL-A01", B = "WIL-B02", C = "WIL-C03";
const MASTER = { name: "Bank Master", drole: "master" };
const block = (t) => ({ titles: [t, "", "", "", "", "", ""], days: Array(7).fill(null).map(() => ({ uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "" })), pers: [], mat: [] });
const woche = (...titel) => [{ tag: TAG, monday: "2026-10-05T00:00:00.000Z", blocks: titel.map(block) }];
const KID = J.kaskadeId(K.KASKADE_ART_BAUSTELLE, [B]);
const SPAETER = () => Date.now() + 60 * 60 * 1000;
const plan = (w) => K.baustellenLoeschplan(w, { baustellen: [B] });
/** Une intention interrompue : `erledigt` = { branche: résultat }, `fehler` = { branche: [mot, angaben] }. */
async function offen({ erledigt = {}, fehler = {}, abdruck = null, ziele = [B] } = {}) {
  const id = J.kaskadeId(K.KASKADE_ART_BAUSTELLE, ziele);
  await J.absichtSchreiben({ id, art: K.KASKADE_ART_BAUSTELLE, wer: "Bank", drole: "master", grund: "storniert", ziele, zweige: K.KASKADE_ZWEIGE, planAbdruck: abdruck });
  for (const [z, e] of Object.entries(erledigt)) await J.zweigErledigt(id, z, e);
  for (const [z, [wort, angaben]] of Object.entries(fehler)) await J.zweigGescheitert(id, z, new Error(wort), angaben || null);
}
const klaeren = (weeks, o = {}) => L.loeschResteKlaeren({ akteur: MASTER, weeks, jetzt: SPAETER(), ...o });
/** Les clés écrites par `fn`, hors journal et Verlauf : un effacement s'y verrait. */
async function geschrieben(fn) {
  const k = []; setzeSchreibBeobachter((x) => k.push(String(x)));
  try { await fn(); } finally { setzeSchreibBeobachter(null); }
  return k.filter((x) => x !== J.KASKADE_JOURNAL_KEY && !x.startsWith("state:eventlog"));
}
const eintrag = async () => (await sGet(J.KASKADE_JOURNAL_KEY, [])).find((e) => e.id === KID);
const verlauf = async () => (await sGet("state:eventlog", [])).filter((e) => e.aktion === "kaskade_geklaert");

beforeEach(async () => {
  setDemo(false); setGlobalDemo(false); setzeSchreibBeobachter(null);
  for (const k of Object.keys(MEM)) delete MEM[k];
  RPC = []; SERVER = {}; VORSCHAU = null; L._loeschResteVergessen(); setVerlaufAkteur(MASTER);
  await sSet("state:finanzen", { rechnungen: [{ id: "r-c", baustelle: C, betrag: 70 }] });
  await sSet("state:verwaltung", { kostenPositionen: [] }); await sSet("state:statistik", { x: 1 });
});

describe("① la Baustelle n'existe plus nulle part → erledigt, fermée seule", () => {
  it("fermée, une ligne au Verlauf (quoi, quand, pourquoi), rien d'autre n'est écrit", async () => {
    await offen({ erledigt: { chat: null, dateien: 0, dateiindex: 0, tabellen: 3, speicher: 4 }, abdruck: plan(woche(A, B, C)) && K.kaskadePlanAbdruck(plan(woche(A, B, C))) });
    let r; const k = await geschrieben(async () => { r = await klaeren(woche(A, C)); });
    expect(r.erledigt).toEqual([KID]);
    expect(k, "aucun magasin touché").toEqual([]);
    const e = await eintrag();
    expect([e.offen, e.ausgang, e.beendetWeil]).toEqual([false, "erledigt", L.WEIL_ERLEDIGT]);
    expect(e.erledigt.glocke, "une branche non faite n'est pas déclarée faite").toBeUndefined();
    const v = await verlauf();
    expect(v).toHaveLength(1);
    expect(JSON.stringify(v[0])).toContain(B);
    expect(RPC.filter((n) => /tabellen_loeschen|loeschlauf/.test(n)), "jamais un effacement").toEqual([]);
    expect(await K.offeneKaskadenHinweise(MASTER)).toEqual([]);
  });
});

describe("② elle est restée entière → « nicht gelöscht, die Baustelle bleibt », fermée seule", () => {
  it("refus du serveur avant tout changement", async () => {
    await offen({ erledigt: { chat: null, dateien: 0, dateiindex: 0 }, fehler: { tabellen: ["42501 Diese Rolle darf keinen Loeschlauf oeffnen"] } });
    let r; const k = await geschrieben(async () => { r = await klaeren(woche(A, B, C)); });
    expect(r.bleibt).toEqual([KID]);
    expect(k).toEqual([]);
    expect((await eintrag()).beendetWeil).toBe(L.WEIL_BLEIBT);
    expect(await verlauf()).toHaveLength(1);
  });
});

describe("③ vraiment à moitié → une ligne, rien ne se ferme seul", () => {
  const faelle = [
    ["elle n'est plus au plan, une facture la nomme encore", { erledigt: { speicher: 4, tabellen: 3 } }, woche(A, C), "reste", async () => sSet("state:finanzen", { rechnungen: [{ id: "r-b", baustelle: B, betrag: 1 }] })],
    ["elle n'est plus au plan, le serveur a encore des lignes", { erledigt: { speicher: 4 } }, woche(A, C), "reste", async () => { SERVER[B] = 7; }],
    ["le Kasten est parti sans que les heures suivent", { fehler: { tabellen: ["Netz"] } }, woche(A, C), "positionen"],
    ["elle est au plan, le lot a déjà renuméroté (06.11.)", { erledigt: { chat: null, dateien: 0, dateiindex: 0, tabellen: 3, speicher: 9 } }, woche(A, B, C), "positionen"],
    ["elle est au plan, des Chats ont bougé", { erledigt: { dateien: 0, dateiindex: 0 }, fehler: { chat: ["verschoben", { verschoben: 2, planAbdruck: "v1:x", tage: [TAG] }], tabellen: ["42501"] } }, woche(A, B, C), "positionen"],
    ["elle est au plan, des fichiers sont partis", { erledigt: { chat: null, dateien: 3, dateiindex: 3 }, fehler: { tabellen: ["42501"] } }, woche(A, B, C), "stuecke"],
  ];
  it.each(faelle)("%s", async (_n, absicht, weeks, warum, vor) => {
    if (vor) await vor();
    await offen(absicht);
    let r; const k = await geschrieben(async () => { r = await klaeren(weeks); });
    expect(r.halb.map((h) => h.warum)).toEqual([warum]);
    expect(k).toEqual([]);
    expect((await eintrag()).offen).toBe(true);
    const html = renderToStaticMarkup(createElement(Karte, { akteur: MASTER, reste: r.halb }));
    for (const wort of [B, "Fertig löschen", "Behalten", "seit ", "Noch da", "Begonnen", "Warum", "Folge", "Was tun", "Dran: Administrator.", "Woher"]) expect(html).toContain(wort);
    expect(html).not.toMatch(/\d{4}-\d{2}-\d{2}T|42501|undefined|null|off-leiste/);
  });
  it("la ligne est à l'Administrator ; sans reste, rien n'est rendu", () => {
    const rest = { id: KID, eintrag: { ziele: [B], begonnenAm: "2026-12-23T10:00:00Z" }, lage: { kaesten: 1, wochen: [TAG] }, warum: "stuecke" };
    expect(renderToStaticMarkup(createElement(Karte, { akteur: { drole: "chefin" }, reste: [rest] }))).toBe("");
    expect(renderToStaticMarkup(createElement(Karte, { akteur: MASTER, reste: [] }))).toBe("");
  });
});

describe("④ ce qu'on n'a pas lu ne conclut rien", () => {
  const partie = { erledigt: { speicher: 4, tabellen: 3 } };
  it("aucune semaine lue n'est pas « la Baustelle est partie »", async () => {
    await offen(partie);
    const r = await klaeren([]);
    expect([r.erledigt, r.bleibt, r.halb, r.ungeprueft.length]).toEqual([[], [], [], 1]);
    expect((await eintrag()).offen).toBe(true);
  });
  it("le serveur ne répond pas", async () => {
    await offen(partie); VORSCHAU = { data: null, error: { message: "timeout" } };
    expect((await klaeren(woche(A, C))).ungeprueft).toHaveLength(1);
    expect((await eintrag()).offen).toBe(true);
  });
  it("une suppression de moins d'un quart d'heure n'est pas jugée ; sans le droit non plus", async () => {
    await offen(partie);
    expect((await klaeren(woche(A, C), { jetzt: Date.now() + 1000 })).ungeprueft).toHaveLength(1);
    expect((await klaeren(woche(A, C), { akteur: { name: "E", drole: "einsatzleiter" } })).erledigt).toEqual([]);
    expect((await eintrag()).offen).toBe(true);
  });
  it("le journal a bougé depuis le jugement : rien ne se ferme", async () => {
    await offen(partie);
    const alt = J.kaskadeEintragStand(await eintrag());
    await J.zweigErledigt(KID, "glocke", 0);
    expect(await J.absichtBeilegen(KID, { ausgang: "erledigt", weil: "x", stand: alt })).toBeNull();
    expect((await eintrag()).offen).toBe(true);
  });
});

describe("⑤ les deux gestes", () => {
  it("« Fertig löschen » : le Kasten parti, l'aperçu puis la reprise retirent le reste et ferment", async () => {
    await sSet("state:finanzen", { rechnungen: [{ id: "r-b", baustelle: B, betrag: 1 }, { id: "r-c", baustelle: C, betrag: 70 }] });
    SERVER[B] = 2;
    await offen({ erledigt: { chat: null, dateien: 0, dateiindex: 0, speicher: 4 }, abdruck: K.kaskadePlanAbdruck(plan(woche(A, B, C))) });
    const v = await K.kaskadeWiederaufnahmeVorschau(KID, { weeks: woche(A, C), akteur: MASTER });
    expect(v.erlaubt, v.grund).toBe(true);
    const r = await K.baustelleKaskadeWiederaufnehmen(KID, { vorschau: v, weeks: woche(A, C), akteur: MASTER });
    expect(r.kaskadeGeschlossen).toBe(true);
    expect((await sGet("state:finanzen", {})).rechnungen.map((x) => x.id)).toEqual(["r-c"]);
    expect(SERVER[B]).toBeUndefined();
  });
  it("« Behalten » : fermée au nom de la personne, rien d'effacé", async () => {
    await offen({ erledigt: { chat: null, dateien: 3, dateiindex: 3 }, fehler: { tabellen: ["42501"] } });
    const { halb } = await klaeren(woche(A, B, C));
    let ok; const k = await geschrieben(async () => { ok = await L.loeschRestBehalten(halb[0], MASTER); });
    expect([ok, k]).toEqual([true, []]);
    const e = await eintrag();
    expect([e.offen, e.ausgang, e.beendetVon, e.sperrt]).toEqual([false, "behalten", "Bank Master", undefined]);
    expect(L.loeschResteStand()).toEqual([]);
  });
});

describe("⑥ « Behalten » ne lève pas la garde du 06.11.", () => {
  it("Positionen déjà décalées, la Baustelle au plan : une nouvelle suppression reste refusée ; une fois partie, plus rien ne retient", async () => {
    await offen({ erledigt: { chat: null, dateien: 0, dateiindex: 0, tabellen: 3, speicher: 9 } });
    const { halb } = await klaeren(woche(A, B, C));
    await L.loeschRestBehalten(halb[0], MASTER);
    expect((await eintrag()).sperrt).toBe(true);
    await expect(K.baustelleSidecarsLoeschen(plan(woche(A, B, C)), { wer: "Bank", drole: "master" })).rejects.toThrow(K.KASKADE_SPEICHER_SCHON_UMGESCHRIEBEN);
    const frei = K.baustellenLoeschplan(woche(A, C), { baustellen: [A] });
    await expect(K.baustelleSidecarsLoeschen(frei, { wer: "Bank", drole: "master" })).resolves.toBeTruthy();
  });
  it("une fermée qui retient ne tombe pas de l'archive", async () => {
    await offen({ erledigt: { speicher: 9 } });
    await J.absichtBeilegen(KID, { ausgang: "behalten", weil: "x", stand: J.kaskadeEintragStand(await eintrag()), sperrt: true });
    for (let i = 0; i < 25; i += 1) { await J.absichtSchreiben({ art: "probe", ziele: ["n" + i], zweige: ["a"] }); await J.zweigErledigt(J.kaskadeId("probe", ["n" + i]), "a"); await J.absichtSchliessen(J.kaskadeId("probe", ["n" + i])); }
    expect((await J.sperrendeAbsichten()).map((e) => e.id)).toEqual([KID]);
  });
});

describe("⑦ SOURCE — la barre ne porte plus l'avis", () => {
  const nu = (p) => readFileSync(new URL(p, import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n]*/g, "");
  it("ni mot, ni bouton, ni reprise ; elle ne fait que demander la relecture, après le chargement", () => {
    const leiste = nu("../../components/OfflineLeiste.jsx");
    expect(leiste).not.toMatch(/KASKADE_UNTERBROCHEN|kaskadeHinweis|Wiederaufnahme|Wiederaufnehmen|KaskadeListe/);
    expect(leiste).toMatch(/setTimeout\(\(\) => \{ loeschResteKlaeren\(\)[\s\S]{0,140}\}, 12000\)/);
  });
  it("le règlement n'appelle jamais un effacement", () => {
    expect(nu("../loeschReste.js")).not.toMatch(/Loeschen\(|Wiederaufnehmen|sSet|\.rpc\(/);
  });
  it("« Mein Zwilling » porte la ligne", () => {
    expect(nu("../../modules/tagesbericht/index.js")).toMatch(/export const MeinZwilling = mitLoeschResten\(/);
  });
});
