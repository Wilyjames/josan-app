// ============================================================
//  fix:dossier_audit_1219 (DOSSIER, 19.12.2026, audit §5 de la reprise, prod e975655dc8) — une source NON LUE n'est
//  jamais un « vide ». Trois écrans où le correctif du lot B (`fix:kein_falsches_gruen_1219`) ne se déclenchait pas :
//   ① Heute · Neu in Team : useNeuInTeamDaten (la vue montée) ne testait pas isError → « Noch keine Nachrichten. » ;
//   ② Fahrzeugakte · Journal : la source rend « unvollstaendig » (jamais isError) → « Journal (0) » + « Keine Einträge » ;
//   ③ Plan-Wirkung · LV : projekteRepository.liste() rend le repli [] (sGet) → « nicht berührt » ;
//   ④ clé AUS (absente, « aus », « AN », « true », vide) : les props et le HTML d'hier ; chaque fichier touché a le même
//      nombre de lignes qu'à e975655dc8 et chaque ligne changée porte la clé.
//  Données inventées. Aucun fichier de paie ouvert (les modules qui en importent ne sont qu'exécutés).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

// paie : jamais lue — trois modules remplacés par nom (règle de la reprise), la wache refuse sinon leur lecture au chargement
vi.mock("../../../lib/lohnKontoProfile.js", () => ({ kontoProfile: () => [], istLohnRecht: () => false }));
vi.mock("../../../lib/lohnEntscheide1111.js", () => ({ LOHN_ENTSCHEIDE_SCHALTER: "lohn:entscheide_1111", lohnEntscheidAn: () => false, lohnEntscheidSetzen: () => {}, lohnEntscheideQuelle: () => {} }));
vi.mock("../../lohn/lohnGruppeQuelle.js", () => ({ lohnGruppeQuelleSetzen: () => {} }));
const projekteQuery = { state: { isError: false, data: undefined }, optionen: null };
vi.mock("@tanstack/react-query", async (orig) => {
  const echt = await orig();
  return { ...echt, useQuery: (o) => {
    if (o && Array.isArray(o.queryKey) && o.queryKey.length === 1 && o.queryKey[0] === "projekte") { projekteQuery.optionen = o; return projekteQuery.state; }
    return echt.useQuery(o);
  } };
});
vi.mock("../../chat/hooks.js", () => ({
  useMaBaustellen: () => [{ id: "b-banc-1", baustelle: "BS-014 Banc" }],
  useSchichtUnread: () => ({}),
  useMeineAbteilungsFaeden: () => [],
}));
const lager = { gefallen: null, wert: [], liste: 0, stand: 0 };
vi.mock("../../../lib/storage.js", async (orig) => ({ ...(await orig()), sGetStand: async () => { lager.stand++; return { wert: lager.wert, gefallen: lager.gefallen }; } }));
vi.mock("../../projekte/repository.js", async (orig) => { const echt = await orig(); return { ...echt, projekteRepository: { ...echt.projekteRepository, liste: async () => { lager.liste++; return []; } } }; });
const STAND = { id: "st-1", altWoche: {}, neuWoche: {}, aenderungen: [] };
vi.mock("../../../lib/planung/planWirkung.js", () => ({ planWirkungJetzt: () => STAND, planWirkungAbonnieren: () => () => {}, planWirkungSchliessen: () => {}, planWirkungRueckgaengig: () => {}, nochAktuell: () => true }));
vi.mock("../../einsatzsteuerung/planWirkung/wirkungRechnen.js", () => ({
  stundenText: () => "0 Std.",
  wirkungRechnen: ({ projekte }) => ({ stunden: [], arbzg: { neu: [], behoben: [] }, abdeckung: [], lv: projekte == null ? { gelesen: false, zeilen: [] } : { gelesen: true, zeilen: [] } }),
}));

const { schalterLeserSetzen } = await import("../../../lib/schalterKarte.js");
const { dossierAuditAn, DOSSIER_AUDIT_SCHALTER } = await import("../../../lib/dossierAudit1219.js");
const { useNeuInTeamDaten } = await import("../neuInTeamDaten.js");
const { NeuInTeamKarte } = await import("../MaHeute.jsx");
const { AkteJournal } = await import("../../fuhrpark/components/FahrzeugAkte.jsx");
const { default: PlanWirkungBand } = await import("../../einsatzsteuerung/planWirkung/PlanWirkungBand.jsx");
const { chatQK } = await import("../../chat/repository.js");
const { leseFehlerMelden, _leseFehlerVergessen } = await import("../../../lib/leseFehler.js");

const KLAR = "fix:dossier_audit_1219";
const AUS_WERTE = [undefined, "aus", "AN", "true", ""];
const auf = (w, extra = {}) => schalterLeserSetzen(() => ({ ...(w === undefined ? {} : { [KLAR]: w }), ...extra }));
afterEach(() => { _leseFehlerVergessen(); schalterLeserSetzen(null); projekteQuery.state = { isError: false, data: undefined }; projekteQuery.optionen = null; });
const ohneFn = (o) => JSON.parse(JSON.stringify(o, (k, v) => (typeof v === "function" ? "ƒ" : v)));
const text = (html) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

describe("fix:dossier_audit_1219 · lecteur", () => {
  it("seul « an » allume", () => {
    expect(DOSSIER_AUDIT_SCHALTER).toBe(KLAR);
    for (const w of AUS_WERTE) { auf(w); expect(dossierAuditAn(), String(w)).toBe(false); }
    auf("an"); expect(dossierAuditAn()).toBe(true);
  });
});

// ---------- ① Neu in Team ----------
function neuDaten({ fehler }) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false, retryOnMount: false, staleTime: Infinity } } });   // l'état d'après l'échec, figé (sinon le montage le remet « pending »)
  const q = qc.getQueryCache().build(qc, { queryKey: chatQK("b-banc-1") });
  if (fehler) q.setState({ status: "error", error: new Error("banc : lecture coupée"), fetchStatus: "idle", errorUpdatedAt: Date.now() });
  else q.setState({ status: "success", data: [], fetchStatus: "idle", dataUpdatedAt: Date.now() });
  let aus = null;
  const C = () => { aus = useNeuInTeamDaten({ data: { weeks: [] }, me: { id: "ma-13", name: "MA-13" }, msgs: [], teamUngelesen: 0 }, "MA-13"); return null; };
  r(h(QueryClientProvider, { client: qc }, h(C)));
  return aus;
}

describe("① Heute · Neu in Team (useNeuInTeamDaten → NeuInTeamKarte)", () => {
  it("AUS : fil non lu → les props d'hier (pas de nichtGelesen), « Noch keine Nachrichten. »", () => {
    for (const w of AUS_WERTE) {
      auf(w, { "fix:kein_falsches_gruen_1219": "an" });
      const p = neuDaten({ fehler: true });
      expect(Object.keys(p).sort(), String(w)).toEqual(["eintraege", "onTeam", "ungelesen"]);
      const html = r(h(NeuInTeamKarte, { ...p, jetzt: new Date("2026-12-19T09:00:00Z") }));
      expect(text(html)).toContain("Noch keine Nachrichten.");
      expect(text(html)).toContain("alles gelesen");
    }
  });
  it("AN : fil non lu → « nicht gelesen » + « Nachrichten nicht gelesen. », jamais « Noch keine Nachrichten. » ni « alles gelesen »", () => {
    auf("an");
    const p = neuDaten({ fehler: true });
    expect(p.nichtGelesen).toBe(true);
    const html = r(h(NeuInTeamKarte, { ...p, jetzt: new Date("2026-12-19T09:00:00Z") }));
    expect(html).toContain('data-anker="heute.neu-in-team.nicht-gelesen"');
    expect(text(html)).toContain("Nachrichten nicht gelesen.");
    expect(text(html)).not.toContain("Noch keine Nachrichten");
    expect(text(html)).not.toContain("alles gelesen");
    expect(text(html)).toContain("nicht gelesen");
  });
  it("CAS RÉEL (banc navigateur) : la lecture du fil tombe dans sGet → repli { messages: [] }, requête « réussie » ; le registre des Lesefehler le sait", () => {
    for (const w of AUS_WERTE) {
      auf(w, { "fix:kein_falsches_gruen_1219": "an" }); _leseFehlerVergessen();
      leseFehlerMelden("chat:konv:b-banc-1", Object.assign(new Error("banc : lecture coupée"), { status: 500 }));
      const p = neuDaten({ fehler: false });
      expect(Object.keys(p).sort(), String(w)).toEqual(["eintraege", "onTeam", "ungelesen"]);
      expect(text(r(h(NeuInTeamKarte, { ...p })))).toContain("Noch keine Nachrichten.");
    }
    auf("an"); _leseFehlerVergessen();
    leseFehlerMelden("chat:konv:b-banc-1", Object.assign(new Error("banc : lecture coupée"), { status: 500 }));
    const p = neuDaten({ fehler: false });
    expect(p.nichtGelesen).toBe(true);
    expect(text(r(h(NeuInTeamKarte, { ...p })))).toContain("Nachrichten nicht gelesen.");
    _leseFehlerVergessen(); leseFehlerMelden("chat:konv:b-banc-1~2", new Error("fragment"));   // un fragment du même fil (famille « chat:konv:<id>* »)
    expect(neuDaten({ fehler: false }).nichtGelesen).toBe(true);
    _leseFehlerVergessen(); leseFehlerMelden("chat:konv:autre-fil", new Error("autre"));       // le fil d'un autre : rien
    expect(neuDaten({ fehler: false }).nichtGelesen).toBeUndefined();
  });
  it("AN : fil lu et vide → l'état d'hier (« Noch keine Nachrichten. »)", () => {
    auf("an");
    const p = neuDaten({ fehler: false });
    expect(p.nichtGelesen).toBeUndefined();
    expect(text(r(h(NeuInTeamKarte, { ...p })))).toContain("Noch keine Nachrichten.");
  });
  it("AUS : NeuInTeamKarte sans nichtGelesen rend le même HTML que nichtGelesen=false", () => {
    const e = [{ id: "m1", art: "dispo", wer: "Disposition", text: "Bitte KW 52 bestätigen.", ts: "2026-12-18T08:00:00Z" }];
    for (const eintraege of [[], e]) expect(r(h(NeuInTeamKarte, { eintraege, ungelesen: 0, jetzt: new Date("2026-12-19T09:00:00Z") })))
      .toBe(r(h(NeuInTeamKarte, { eintraege, ungelesen: 0, nichtGelesen: false, jetzt: new Date("2026-12-19T09:00:00Z") })));
  });
});

// ---------- ② Fahrzeugakte · Journal ----------
const markiert = (arr) => { Object.defineProperty(arr, "unvollstaendig", { value: true, enumerable: false }); return arr; };
function journal(daten) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  qc.setQueryData(["eventlog", "fuhrpark"], daten);
  return text(r(h(QueryClientProvider, { client: qc }, h(AkteJournal, { f: { id: "fz-banc-1219" } }))));
}
const EINTRAG = { id: "e1", aktion: "fahrzeug.aendern", ts: "2026-12-18T08:00:00Z", domaene: "fuhrpark", ref: "fz-banc-1219", akteur: "Disposition" };

describe("② Fuhrpark · Fahrzeugakte · Journal", () => {
  it("AUS : source partielle → « Journal (0) » + « Keine Einträge » à côté de l'avertissement (hier)", () => {
    for (const w of AUS_WERTE) {
      auf(w, { "fix:kein_falsches_gruen_1219": "an" });
      const t = journal(markiert([]));
      expect(t, String(w)).toContain("Journal (0)");
      expect(t).toContain("Keine Einträge");
      expect(t).toContain("Journal unvollständig");
    }
  });
  it("AN : source partielle et vide → « Journal (—) », pas « Keine Einträge », l'avertissement reste", () => {
    auf("an");
    const t = journal(markiert([]));
    expect(t).toContain("Journal (—)");
    expect(t).not.toContain("Journal (0)");
    expect(t).not.toContain("Keine Einträge");
    expect(t).toContain("Journal unvollständig");
  });
  it("AN : source partielle avec une entrée → « Journal (mind. 1) »", () => {
    auf("an");
    expect(journal(markiert([{ ...EINTRAG }]))).toContain("Journal (mind. 1)");
  });
  it("AN : source complète → l'état d'hier (« Journal (0) » + « Keine Einträge », « Journal (1) »)", () => {
    auf("an");
    const t = journal([]);
    expect(t).toContain("Journal (0)"); expect(t).toContain("Keine Einträge"); expect(t).not.toContain("unvollständig");
    expect(journal([{ ...EINTRAG }])).toContain("Journal (1)");
  });
});

// ---------- ③ Plan-Wirkung · LV ----------
const band = () => text(r(h(PlanWirkungBand)));

describe("③ Wochenplan · Wirkung dieser Änderung · LV", () => {
  it("AUS : la requête lit par projekteRepository.liste() (hier), jamais sGetStand", async () => {
    for (const w of AUS_WERTE) {
      auf(w); lager.liste = 0; lager.stand = 0; lager.gefallen = "netz";
      band();
      await expect(projekteQuery.optionen.queryFn()).resolves.toEqual([]);
      expect([lager.liste, lager.stand], String(w)).toEqual([1, 0]);
    }
  });
  it("AN : lecture tombée (sGetStand.gefallen) → la requête échoue ; lue → la valeur", async () => {
    auf("an"); lager.liste = 0; lager.stand = 0;
    band();
    lager.gefallen = "netz"; lager.wert = [];
    await expect(projekteQuery.optionen.queryFn()).rejects.toThrow("projekte nicht gelesen");
    lager.gefallen = null; lager.wert = [{ id: "p1", name: "Projekt Banc" }];
    await expect(projekteQuery.optionen.queryFn()).resolves.toEqual([{ id: "p1", name: "Projekt Banc" }]);
    expect([lager.liste, lager.stand]).toEqual([0, 2]);
  });
  it("requête en erreur : AUS → « nicht berührt » (hier) ; AN → « nicht gelesen »", () => {
    projekteQuery.state = { isError: true, data: undefined };
    for (const w of AUS_WERTE) {
      auf(w);
      const t = band();
      expect(t, String(w)).toContain("LV: nicht berührt");
      expect(t).not.toContain("Projekte nicht gelesen");
    }
    auf("an");
    const t = band();
    expect(t).toContain("LV: nicht gelesen");
    expect(t).toContain("Projekte nicht gelesen — LV-Wirkung nicht geprüft.");
    expect(t).not.toContain("nicht berührt");
  });
});

// ---------- ④ forme des fichiers ----------
const WURZEL = path.resolve(__dirname, "../../../..");
// La base « avant le lot » est CALCULÉE (règle 13:24Z, plus de sha figé) : le PARENT du commit qui a introduit la clé dans neuInTeamDaten.js
// (git log -S, le plus ancien). PROD-SHA (8e93ce46ac) et origin/main ne servent pas ici : la prod porte DÉJÀ ce lot (aucune ligne ne diffère),
// et origin/main est un commit du 02.11 (19 424 commits en arrière). Commit introuvable / pas ancêtre de HEAD / illisible → NON PROUVÉ.
const prodBasis = () => {
  try {
    const opt = { cwd: WURZEL, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], maxBuffer: 64 << 20 };
    const erste = execFileSync("git", ["log", "--reverse", "--format=%H", "-S", "dossier_audit_1219", "--", "src/modules/ma-design/neuInTeamDaten.js"], opt).split("\n")[0].trim();
    if (!/^[0-9a-f]{40}$/.test(erste)) throw new Error("commit introduisant la clé introuvable");
    execFileSync("git", ["merge-base", "--is-ancestor", erste, "HEAD"], opt);
    const e = execFileSync("git", ["rev-parse", `${erste}^`], opt).trim();
    execFileSync("git", ["cat-file", "-e", `${e}^{commit}`], opt);
    return e;
  } catch (e) { throw new Error(`NON PROUVÉ : la base d'avant le lot est introuvable — ${String(e.message).split("\n")[0]}`); }
};
const DATEIEN = ["src/modules/ma-design/neuInTeamDaten.js", "src/modules/ma-design/MaHeute.jsx", "src/modules/fuhrpark/components/FahrzeugAkte.jsx",
  "src/modules/einsatzsteuerung/planWirkung/PlanWirkungBand.jsx"];

// Lignes de ce fichier changées PAR UN AUTRE LOT, sous SA propre clé (R-MA1 ma:sicht_nur_ich_1219 et les lignes voisines de MaHeute.jsx, entrées avec l'essai pose-1218-n) : référence EXACTE,
// ligne entière. Rien n'est retiré de l'assertion : toute AUTRE ligne changée doit toujours porter la clé de ce lot-ci.
const FREMDE_ZEILEN = [
  "  const n = tage.reduce((s, t) => s + t.schichten.length, 0); const ohneId = tage.some((t) => t && t.ohneId === true);   // R-MA1 (ma:sicht_nur_ich_1219) : semaine non attribuable",
  "        <small data-anker=\"start.ma.woche.zahl\">{kw ? `${kw} · ` : \"\"}{ohneId ? tt(\"nicht gelesen\") : <>{n} {tt(n === 1 ? \"Schicht\" : \"Schichten\")}</>}</small>",
  "            {tt(t.kurz)}<b>{String(t.nr).padStart(2, \"0\")}</b><i>{s ? kurz(s.baustelle) + (t.schichten.length > 1 ? \"+\" : \"\") : ohneId ? \"–\" : tt(\"frei\")}</i>",
  "  const held = v2TerrainHeld(stand ? <>{heldKern}{stand}</> : heldKern, { q, name, meId, zeit, onPlan, nurLesen, antraege: antraegeH, bestaetigung: MA_BESTAETIGUNG });   // V2-TERRAIN (18.12) : concept:v2_ecran_terrain_1217 — AN : « Was sich für dich geändert hat » sous l'en-tête ; AUS : `held` lui-même",
  "import { DeinStandKette, maEinfachAn } from \"../maHeute/components/DeinStand.jsx\"; import { v2TerrainHeld } from \"../v2/ansicht/terrain/V2TerrainMa.jsx\"; import { useBestaetigung as useBestaetigungA59 } from \"../bestaetigung/hooks.js\"; import { alleSchichtenVon as alleSchichtenVonA59, selbstAntwortErlaubt as selbstAntwortErlaubtA59 } from \"../bestaetigung/logic.js\"; const MA_BESTAETIGUNG = Object.freeze({ useBestaetigung: useBestaetigungA59, alleSchichtenVon: alleSchichtenVonA59, selbstAntwortErlaubt: selbstAntwortErlaubtA59 });   /* A59 (19.12) : la porte de la confirmation passée à V2 (V2 n'importe plus bestaetigung/logic|hooks) */   // V2-TERRAIN (18.12) : import STATIQUE, aucun chunk neuf ; AUS : rien rendu, rien lu",
  // PLAN 22.12 (AU-4.2c, planspiel:plan_konzept_1222) : « bei dir » compté une fois ; AUS prouvé par bei-dir-1222
  "export function AufgabenKarte({ liste = [], erledigt = 0, titel = \"Noch offen\", leerText = \"Alles erledigt\", bereit = true, quelle = null, zahlWort = null }) {   // T28 : `quelle`, les clés lues — tombée, « Nichts offen » devient l'état d'erreur (ui:fehlerzustand)",
  "      <div className=\"mx-sec-h\"><h3>{tt(titel)}</h3><small>{zahlWort || (liste.length ? `${liste.length} ${tt(\"offen\")}` : tt(\"alles erledigt\"))}</small>",
  "  const einAn = einStandAn() && !!q && !q.nurLesen; const ein = useEinStand({ an: einAn, aufgaben: alle, gelesen, person: meId, zeit, tueren: { chat: q && q.onTab ? () => q.onTab(\"chat\") : null, profil: (q && q.onProfil) || null } }); const liste = ein ? ein.zeilen : s0 || !Array.isArray(alle) ? alle : alle.filter((z) => !(z && ((z.id === \"unterschreiben\" && zuKarte) || (z.id === \"unterweisung\" && aushangKarte))));   // PLAN 22.12 (AU-4.2c, planspiel:plan_konzept_1222) : « bei dir » compté UNE fois, pour Heute et « Mein digitaler Zwilling » ; AUS : null, la liste d'hier",
  "  const stand = maEinfachAn() && !nurLesen ? <DeinStandKette q={q} name={name} zeit={zeit} lage={lage} zurUnterschrift={zurUnterschrift} aushaenge={aushaengeListe} fgListe={fgQ.isSuccess ? fgQ.data || [] : undefined} jetzt={jetztZeile} nurLesen={nurLesen} ein={ein} /> : null;   // HF5 bis (13.12) : sa chaîne (concept ch. 6) + la seule prochaine action",
  "  const bereit = (!ein || ein.bereit) && !!gelesen && (!leser || !!V.aushaenge || aushaengeOffen !== null);",
  "  const aufgaben = <><AufgabenKarte liste={liste} erledigt={erledigt} titel={titel} bereit={bereit} quelle={HEUTE_QUELLEN} zahlWort={ein && ein.nichtGelesen.length ? offenWort(ein) : null}   // M9 C24-2 (hier : un fragment — la liste, puis la carte du Gesprächstermin, aux deux mises en page ; AUS = null, rendu inchangé)",
  "      {abwBlatt}{einAn ? <BeiDirLeser daten={daten} meId={meId} name={name} /> : null}",
  "import MeinZwillingPlatz from \"../maHeute/components/MeinZwillingPlatz.jsx\"; import { einStandAn } from \"../zwillingMa/beiDir1222.js\"; import { useEinStand, BeiDirLeser, offenWort } from \"../zwillingMa/EinStand1222.jsx\";   // PLAN 22.12 (AU-4.2c)",
];

describe("④ AUS à l'octet · forme des fichiers touchés", () => {
  it("même nombre de lignes qu'à la base prod (calculée) ; chaque ligne changée porte la clé", () => {
    let alt;
    const PROD = prodBasis();
    for (const d of DATEIEN) {
      alt = execFileSync("git", ["show", `${PROD}:${d}`], { cwd: WURZEL, encoding: "utf8", maxBuffer: 64 << 20 }).split("\n");
      const neu = fs.readFileSync(path.join(WURZEL, d), "utf8").split("\n");
      expect(neu.length, d).toBe(alt.length);
      const anders = neu.filter((z, i) => z !== alt[i]);
      expect(anders.length, d).toBeGreaterThan(0);
      for (const z of anders) expect(/dossierAudit|dossier_audit|nichtGelesen/.test(z) || FREMDE_ZEILEN.includes(z), `${d} : ${z.slice(0, 120)}`).toBe(true);
    }
  });
  it("ohneFn : les props AUS de Neu in Team n'ont que les trois clés d'hier", () => {
    auf(undefined);
    expect(Object.keys(ohneFn(neuDaten({ fehler: true }))).sort()).toEqual(["eintraege", "onTeam", "ungelesen"]);
  });
});
