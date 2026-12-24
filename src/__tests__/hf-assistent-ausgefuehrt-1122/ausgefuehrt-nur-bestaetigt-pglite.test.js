// ============================================================
//  N°1021 (22.11.2026) — « AUSGEFÜHRT » SEULEMENT QUAND LE SERVEUR A CONFIRMÉ.
//
//  Mesuré : après « Ja » sur un ordre de plan, l'assistant disait
//  « Ausgeführt … durchgeführt » et proposait « Rückgängig », alors que le
//  serveur avait REFUSÉ (Plansperre : « … nichts wurde gespeichert ») et que
//  la base n'avait pas changé. La porte `planSchreiben` écrit à l'écran par
//  `updateWeek` et répond aussitôt ; l'enregistrement part 400 ms plus tard,
//  et son refus n'arrivait qu'en toast.
//
//  DE BOUT EN BOUT, sur la base : PGlite + toutes les migrations (Plansperre
//  serveur 20261111429900, plan.sperre_serveur = "ein"), le vrai dépôt
//  (`writeWeekZusammengefuehrt`), la vraie file (`schreibFile`), la vraie
//  porte (`planSchreibenTuer`), le vrai livre (`auftragAusfuehren`).
//  Sous read_from["josan:plan_bestaetigt_1122"] = "an". ÉTEINT : comme avant.
//  DONNÉES INVENTÉES.
// ============================================================
import { ANTWORT_FEHLT } from "../../lib/assistent/antwortFehlt.js";
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__k4Rest || (globalThis.__k4Rest = await import("../w4/_pglite-rest.js"));
  return m.supabaseModul();
});

const KLE = "josan:plan_bestaetigt_1122";
const KARTE_AUS = { planung: "tables", "plan.sperre_serveur": "ein" };
const KARTE_AN = { ...KARTE_AUS, [KLE]: "an" };

const PLANER = "00000000-0000-4000-8000-0000c1122101";
const U = (n) => `e0000000-0000-4000-8000-00000121${String(n).padStart(4, "0")}`;
const TYP = U(1);
const MA = { gesperrt: U(20), planbar: U(21) };
const NAME = { gesperrt: "Testperson Ausg gesperrt", planbar: "Testperson Ausg planbar" };
const ORT = "Baustelle Ausg";
const berlinHeute = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin" }).format(new Date());
const plusTage = (iso, n) => { const d = new Date(iso + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const montagVon = (iso) => plusTage(iso, -((new Date(iso + "T12:00:00Z").getUTCDay() + 6) % 7));
const NAECHSTE = plusTage(montagVon(berlinHeute()), 7);

let G, P, W, WE, BF, S, SF, PT, PZ, AL, PB;
const lsMap = new Map();
const q = async (t, p) => (await G.db.query(t, p)).rows;
async function karte(o) {
  await q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = excluded.value`, [JSON.stringify(o)]);
  BF._readFromFuerBank(o);
}
const schreibRpc = () => G.protokoll.filter((x) => /^plan_woche_schreiben/.test(x.rpc || ""));
const zeilen = async (tag) => (await q(`select z.gemeldet_mitarbeiter_id::text ma from public.schicht_zeilen z
  join public.schichten s on s.id = z.schicht_id join public.plan_wochen w on w.id = s.woche_id where w.tag = $1 and z.gemeldet_mitarbeiter_id is not null`, [tag])).map((r) => r.ma);

/** Une semaine avec UNE ligne libre « 100 SI » le mercredi. */
function wocheFrei(tag) {
  const b = { ...W.emptyBlock(), titles: Array(7).fill(ORT) };
  b.days = b.days.map((d, i) => ({ ...d, uhrzeit: "07:00 - 15:00", sid: `ausg-${tag}-${i}` }));
  b.pers = [{ perDay: Array.from({ length: 7 }, (_, i) => (i === 2 ? { funktion: "100 SI", gemeldet: "", abgerechnet: "", auto: "", maId: "", abMaId: "" } : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  return { tag, monday: tag + "T00:00:00.000Z", blocks: [b] };
}

/** L'HÔTE, comme App.jsx le branche : `updateWeek` pose à l'écran et confie la
 *  semaine à la file ; la file écrit par le dépôt ; l'échec parle en toast. */
async function hote(tag, { antwortVerloren = false } = {}) {
  await P.planungRepository.writeWeek(tag, wocheFrei(tag));
  const weeks = [await P.planungRepository.readWeek(tag)];
  const toasts = [], spuren = [], glocken = [];
  const melden = PB && typeof PB.planSchreibGemeldet === "function" ? PB.planSchreibGemeldet : () => {};
  const file = SF.schreibFile({
    //  `antwortVerloren` : le serveur VALIDE l'écriture, puis la réponse se perd en route (réseau).
    schreiben: async (t, w) => { const r = await P.planungRepository.writeWeekZusammengefuehrt(t, w); if (antwortVerloren) throw new TypeError("Failed to fetch"); melden(t, null, r); return r; },
    verzoegerung: 5,
    aufFehler: (e, k) => { toasts.push(S.schreibFehlerText(e)); melden(k, e, null); },
  });
  const updateWeek = (i, mut) => { const w = WE.wocheAendern(weeks[i], mut); weeks[i] = w; file.plane(w.tag, w); };   // le mutateur de l'écran, celui d'App.jsx
  const fertig = (t) => file.fertig(t);
  const bestaetigung = PB && typeof PB.planBestaetigungTuer === "function"
    ? PB.planBestaetigungTuer({ fertig, ausstehend: () => S.ausstehendeSchreibungen(), text: (e) => S.schreibFehlerText(e) }) : null;
  const logEreignis = async (e) => { spuren.push(e); };
  const sende = async (n) => { glocken.push(n); };
  const SD = { mitarbeiter: [{ id: MA.gesperrt, name: NAME.gesperrt }, { id: MA.planbar, name: NAME.planbar }] };
  const gemeinsam = { weeks: () => weeks, updateWeek, logEreignis, istGeschlossen: async () => false, sende, bestaetigung };
  const tueren = {
    logEreignis,
    //  La porte de qualification du CLIENT laisse passer (le cas mesuré : seul le serveur refuse).
    planSchreiben: PT.planSchreibenTuer({ ...gemeinsam, anzeige: () => 0, stammdaten: () => SD, darf: () => ({ erlaubt: true, gruende: [] }) }),
    planZuruecknehmen: PZ.planZuruecknehmenTuer(gemeinsam),
  };
  const zelle = () => weeks[0].blocks[0].pers[0].perDay[2];
  return { weeks, toasts, spuren, glocken, tueren, fertig, zelle };
}
const auftrag = (tag, wer) => ({ id: "plane-" + wer, titel: "Plane " + NAME[wer], stufe: "ausfuehren",
  schritte: [{ porte: "planSchreiben", text: "Die Person in den Plan schreiben",
    args: { was: "plane", person: NAME[wer], ort: ORT, zeit: { iso: plusTage(tag, 2) }, funktion: "100 SI" } }] });
const AKTEUR = { name: "Berta Muster", rolle: "dispo" };

describe("n°1021 · « Ausgeführt » seulement si le serveur a confirmé (PGlite, Plansperre serveur)", () => {
  beforeAll(async () => {
    G = (globalThis.__k4Rest = globalThis.__k4Rest || await import("../w4/_pglite-rest.js")).G;
    G.db = new PGlite({ extensions: { pgcrypto } });
    await G.db.exec(DECOR);
    for (const f of migrationsListe()) await spielen(G.db, f);
    await G.db.exec(fs.readFileSync(SEED, "utf8"));
    await supabaseTischrechte(G.db);
    await q("insert into auth.users (id, email) values ($1, 'planer@ausg.test')", [PLANER]);
    await q("insert into public.profiles (id, email, role, drole) values ($1, 'planer@ausg.test', 'disposition', 'master')", [PLANER]);
    await G.db.exec("set session_replication_role = replica");
    await q(`insert into public.dokument_typen (id, name, kategorie, pflicht, voraussetzung_fuer_funktionen, source_key, daten)
      values ($1, 'Prüfschein SI ausg', 'sonstiges', false, '{"100 SI"}', 'tSiAusg', '{"id":"tSiAusg","kategorie":"pruefung","voraussetzungFuerFunktionen":["100 SI"]}'::jsonb)`, [TYP]);
    for (const [k, tage] of [["gesperrt", -10], ["planbar", 300]]) {
      await q("insert into public.mitarbeiter (id, name, funktionen) values ($1, $2, '{\"100 SI\"}')", [MA[k], NAME[k]]);
      await q("insert into public.ma_dokumente (mitarbeiter_id, typ_id, ablauf_am) values ($1, $2, current_date + $3::int)", [MA[k], TYP, tage]);
    }
    await G.db.exec("set session_replication_role = origin");
    G.sub = PLANER;
    vi.stubGlobal("localStorage", {
      getItem: (k) => (lsMap.has(k) ? lsMap.get(k) : null), setItem: (k, v) => lsMap.set(k, String(v)),
      removeItem: (k) => lsMap.delete(k), key: (i) => [...lsMap.keys()][i] ?? null, get length() { return lsMap.size; },
    });
    vi.stubGlobal("navigator", { onLine: true });
    vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
      location: { search: "", hostname: "localhost" }, localStorage: globalThis.localStorage });
    for (const m of ["warn", "log", "info", "error"]) vi.spyOn(console, m).mockImplementation(() => {});
    vi.resetModules();
    await import("../../supabase.js");
    S = await import("../../lib/storage.js"); S.setDemo(false);
    BF = await import("../../data/backendFlag.js");
    P = await import("../../data/repositories/planung.js");
    W = await import("../../lib/woche.js");
    WE = await import("../../lib/wocheEntwurf.js");
    SF = await import("../../lib/schreibfile.js");
    PT = await import("../../lib/assistent/planTuer.js");
    PZ = await import("../../lib/assistent/planZurueck.js");
    AL = await import("../../lib/assistent/auftragLauf.js");
    //  Le module du correctif : absent sur la base → l'hôte n'a pas de confirmation (le banc est rouge par ses attentes).
    const pfad = "../../modules/assistent/planBestaetigt.js";
    PB = await import(/* @vite-ignore */ pfad).catch(() => null);
    await karte(KARTE_AN);
  }, 900000);
  afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G && G.schliessen) await G.schliessen(); });

  it("① ALLUMÉ · Plansperre : le serveur refuse → « nicht durchgeführt », la phrase du serveur, pas de Rückgängig, rien d'écrit", async () => {
    expect((await q("select public.plan_sperre_serveur_ein() e"))[0].e).toBe(true);
    const tag = NAECHSTE;
    const h = await hote(tag);
    G.protokoll.length = 0;
    const lauf = await AL.auftragAusfuehren(auftrag(tag, "gesperrt"), { akteur: AKTEUR, tueren: h.tueren, speicher: null });
    await h.fertig(tag);
    //  Le fait : le serveur a refusé, la base n'a pas changé.
    expect(h.toasts.join(" | ")).toMatch(/Plansperre/);
    expect(await zeilen(tag), "la base n'a pas changé").toEqual([]);
    //  (a) + (b)
    expect(lauf.ok, "l'ordre ne se dit pas exécuté").toBe(false);
    expect(lauf.bericht[0].stand).toBe(AL.SCHRITT_STAND.GESCHEITERT);
    expect(lauf.bericht[0].refus.text).toBe(P.PLAN_TABELLEN_REFUS.nicht_planbar);
    expect(lauf.bericht[0].refus.text).toMatch(/nichts wurde gespeichert/);
    expect(AL.rueckgaengigPlan(lauf).filter((r) => r.art === "widerruf" || r.art === "gegenmeldung"), "pas de Rückgängig").toEqual([]);
    //  Ni trace « schicht_zugewiesen », ni cloche, pour un Einsatz qui n'existe pas.
    expect(h.spuren.filter((e) => e.aktion === "schicht_zugewiesen")).toEqual([]);
    expect(h.glocken).toEqual([]);
    //  L'écran ne garde pas la personne refusée, et la remise en état n'écrit rien.
    expect(h.zelle().gemeldet || "").toBe("");
    //  (la RPC répond 200 et porte son refus dans le corps : on compte les ENVOIS, la base ci-dessus dit le reste)
    expect(schreibRpc().length, "un seul envoi : le refusé — remettre l'écran n'écrit rien").toBe(1);
    expect(await zeilen(tag), "toujours rien en base après la remise de l'écran").toEqual([]);
  }, 240000);

  it("② ALLUMÉ · témoin : une personne planbar → « durchgeführt », écrite en base, Rückgängig offert ; le retour est confirmé lui aussi", async () => {
    const tag = plusTage(NAECHSTE, 7);
    const h = await hote(tag);
    const lauf = await AL.auftragAusfuehren(auftrag(tag, "planbar"), { akteur: AKTEUR, tueren: h.tueren, speicher: null });
    expect(lauf.ok, JSON.stringify(lauf.bericht)).toBe(true);
    //  « confirmé » veut dire : déjà en base quand l'ordre répond (sans attendre la file ici).
    expect(await zeilen(tag)).toEqual([MA.planbar]);
    expect(h.spuren.filter((e) => e.aktion === "schicht_zugewiesen")).toHaveLength(1);
    expect(AL.rueckgaengigPlan(lauf).filter((r) => r.art === "widerruf")).toHaveLength(1);
    const zurueck = await AL.rueckgaengigAusfuehren(lauf, { akteur: AKTEUR, tueren: h.tueren });
    expect(zurueck.ok, JSON.stringify(zurueck.bericht)).toBe(true);
    expect(await zeilen(tag), "le retour est en base quand il répond").toEqual([]);
  }, 240000);

  it("③ ALLUMÉ · l'hôte qui ne sait pas confirmer (pas de file) : la porte ne dit pas « durchgeführt » sur parole", async () => {
    const tag = plusTage(NAECHSTE, 14);
    const h = await hote(tag);
    if (!PB) { expect(PB, "le module du correctif").not.toBeNull(); return; }
    const stumm = PB.planBestaetigungTuer({ fertig: async () => true });
    const tuer = PT.planSchreibenTuer({ weeks: () => h.weeks, anzeige: () => 0,
      stammdaten: () => ({ mitarbeiter: [{ id: MA.planbar, name: NAME.planbar }] }), darf: () => ({ erlaubt: true, gruende: [] }),
      updateWeek: (i, mut) => { const w = JSON.parse(JSON.stringify(h.weeks[i])); mut(w); h.weeks[i] = w; },   // pose à l'écran, n'enregistre RIEN
      logEreignis: async () => {}, istGeschlossen: async () => false, bestaetigung: stumm });
    const lauf = await AL.auftragAusfuehren(auftrag(tag, "planbar"), { akteur: AKTEUR, tueren: { planSchreiben: tuer }, speicher: null });
    expect(lauf.ok).toBe(false);
    //  24.12.2026 (S1, sur demande de COORD) : depuis « Josan nach dem Ja » (antwortFehlt.js), un serveur qui n'a pas confirmé n'est ni un oui ni un non :
    //  l'étape est « unklar », et la phrase dit à la personne de vérifier avant de refaire. « Gescheitert » affirmait que rien n'était écrit ; en ⑤ la saisie EST en base.
    expect(lauf.bericht[0].stand).toBe(AL.SCHRITT_STAND.UNKLAR);
    expect(lauf.bericht[0].refus.text, "le livre dit que le serveur n'a pas répondu").toBe(ANTWORT_FEHLT.text);
    expect(await zeilen(tag)).toEqual([]);
  }, 240000);

  it("⑤ ALLUMÉ · R1 (revue M8) : le serveur valide, la réponse se perd → « nicht bestätigt », AUCUNE remise, la saisie reste en base", async () => {
    if (!PB) { expect(PB, "le module du correctif").not.toBeNull(); return; }
    const tag = plusTage(NAECHSTE, 28);
    const h = await hote(tag, { antwortVerloren: true });
    G.protokoll.length = 0;
    const lauf = await AL.auftragAusfuehren(auftrag(tag, "planbar"), { akteur: AKTEUR, tueren: h.tueren, speicher: null });
    await h.fertig(tag);
    expect(lauf.ok, "pas « Ausgeführt » sans confirmation").toBe(false);
    expect(lauf.bericht[0].stand, "ni fait ni échoué : pas confirmé").toBe(AL.SCHRITT_STAND.UNKLAR);
    expect(lauf.bericht[0].refus.text).toBe(ANTWORT_FEHLT.text);
    expect(lauf.bericht[0].refus.text, "la porte ne prétend pas que rien n'est enregistré").not.toMatch(/nichts wurde gespeichert/);
    expect(AL.rueckgaengigPlan(lauf).filter((r) => r.art === "widerruf")).toEqual([]);
    expect(h.spuren.filter((e) => e.aktion === "schicht_zugewiesen")).toEqual([]);
    expect(h.glocken).toEqual([]);
    //  Le cœur de R1 : aucune écriture de remise — la saisie validée par le serveur n'est PAS effacée.
    expect(schreibRpc().length, "un seul envoi : celui que le serveur a validé").toBe(1);
    expect(await zeilen(tag), "la saisie est toujours en base").toEqual([MA.planbar]);
    expect(h.zelle().gemeldet, "et toujours à l'écran").toBe(NAME.planbar);
  }, 240000);

  it("④ ÉTEINT · exactement le comportement d'aujourd'hui : la porte répond avant le serveur", async () => {
    await karte(KARTE_AUS);
    try {
      const tag = plusTage(NAECHSTE, 21);
      const h = await hote(tag);
      const lauf = await AL.auftragAusfuehren(auftrag(tag, "gesperrt"), { akteur: AKTEUR, tueren: h.tueren, speicher: null });
      expect(lauf.ok, "comme avant : dit exécuté").toBe(true);
      expect(h.spuren.filter((e) => e.aktion === "schicht_zugewiesen")).toHaveLength(1);
      await h.fertig(tag);
      expect(h.toasts.join(" | ")).toMatch(/Plansperre/);
      expect(await zeilen(tag)).toEqual([]);
      expect(h.zelle().gemeldet, "comme avant : l'écran garde la saisie").toBe(NAME.gesperrt);
    } finally { await karte(KARTE_AN); }
  }, 240000);
});
