// ============================================================
//  08.12.2026 · M3 — correction des constats de la lecture complète,
//  App.jsx lignes 1 à 5650 (bus travail/M3/AUDIT-COMPLET-1208/app-0001-5650.md).
//  Clé read_from["app:fix_tranche1_1208"] (seul « an » allume ; AUS = hier).
//  Fiche : docs/schalter/app-fix-tranche1-1208.md.
//
//  Chaque geste corrigé est JOUÉ sur sa source de production (prise verbatim
//  dans App.jsx), trois fois : la source d'hier (git b27562e58a), la source
//  d'aujourd'hui clé AUS, la source d'aujourd'hui clé AN. Le journal des deux
//  premières doit être identique à l'octet (md5) : AUS = l'app d'avant.
//  Données inventées.
// ============================================================
import { geplanteSchicht } from "../lib/woche.js";
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { createHash } from "node:crypto";
import path from "node:path";
import process from "node:process"; import { tt } from "../i18n.js"; import { TITEL_V2 } from "../lib/titelV2_1222.js";   // css:v2_titel_normal_1222 (n°14)
import { revDate, weekTagFor, dateLabel } from "../lib/dates.js";
import { clean, gleicherName } from "../lib/format.js";
import { maByName } from "../lib/lohn.js";
import { wocheMitNeuenSids } from "../lib/woche.js";
import { kopieDurchDieTuer } from "../lib/kopieTuer.js";
import { zeilenIdsVergeben, reihenfolgeFuerKopie } from "../lib/wochenplanZeilen.js";
import { sperrText } from "../modules/einsatzsteuerung/logic.js";
import { persistTeile } from "../lib/planTeilSchreiben.js";
import { kontingentWocheSperre } from "../lib/planung/kontingentDurchgehend.js";

const NEU = readFileSync(path.join(process.cwd(), "src", "legacy", "App.jsx"), "utf8");
const ALT = execSync("git show b27562e58a:src/legacy/App.jsx", { cwd: process.cwd(), maxBuffer: 64 * 1024 * 1024 }).toString("utf8");
const md5 = (x) => createHash("md5").update(JSON.stringify(x)).digest("hex");

function zwischen(SRC, debut, fin) {
  const a = SRC.indexOf(debut);
  expect(a, `ancre introuvable : ${debut}`).toBeGreaterThan(-1);
  const b = SRC.indexOf(fin, a);
  expect(b, `ancre de fin introuvable : ${fin}`).toBeGreaterThan(a);
  return SRC.slice(a, b);
}
function quelltext(SRC, debut, fin) {
  return zwischen(SRC, debut, fin).slice(debut.length).replace(/(\s*\/\/[^\n]*)+\s*$/, "").trim().replace(/;$/, "");
}
function ausApp(SRC, debut, fin, deps) {
  const noms = Object.keys(deps);
  return new Function(...noms, `"use strict"; return (${quelltext(SRC, debut, fin)});`)(...noms.map((n) => deps[n]));
}
const QUELLEN = { alt: [ALT, () => false], aus: [NEU, () => false], an: [NEU, () => true] };

describe("la clé", () => {
  it("un seul lecteur, « an » seulement, lu par backendFlag.schalterAn", () => {
    expect(NEU).toContain('function tranche1Fix(){try{return schalterAn("app:fix_tranche1_1208");}catch{return false;}}');
    expect((NEU.match(/app:fix_tranche1_1208"\)/g) || []).length).toBe(1);
    expect(ALT).not.toContain("tranche1Fix");
  });
  it("toutes les lectures de la clé sont dans la tranche (lignes 1 à 5650 ; aucune ligne insérée)", () => {
    const zeilen = NEU.split("\n");
    const treffer = zeilen.map((z, i) => (z.includes("tranche1Fix") ? i + 1 : 0)).filter(Boolean);
    expect(treffer.length).toBeGreaterThan(10);
    expect(Math.max(...treffer)).toBeLessThanOrEqual(5650);
  });
});

// ------------------------------------------------------------
//  n°3 — copyWeek : la garde retenait le TAG, jamais remis à null.
// ------------------------------------------------------------
const montag = (i) => { const m = new Date(2026, 0, 5); m.setDate(m.getDate() + 7 * i); return m; };
const woche = (i) => ({ tag: weekTagFor(montag(i)), monday: montag(i).toISOString(), blocks: [] });
function kopierBank(quelle, { doppelt = false } = {}) {
  const [SRC, fix] = QUELLEN[quelle];
  let d = { weeks: [woche(0)], stammdaten: { mitarbeiter: [] } };
  const persiste = []; const toasts = [];
  const copyWeek = ausApp(SRC, "const copyWeek=", "const loadFile=(f)=>{", {
    setData: (fn) => { const avant = d; d = fn(avant); if (doppelt) d = fn(avant); },
    setWi: () => {}, weekTagFor, revDate, dateLabel, clean, sperrText, logEreignis: async () => {},
    kopieDurchDieTuer, wocheMitNeuenSids, zeilenIdsVergeben, reihenfolgeFuerKopie, kontingentWocheSperre,
    kopierRef: { current: null }, verankerRef: { current: null }, JAHR_MIN: 2000, JAHR_MAX: 2099, tt: (x) => x,
    toast: (m, a) => toasts.push([String(m).split(" · ")[0], a || null]),
    persistAll: (nd, nur) => { persiste.push({ wochen: nd.weeks.map((w) => w.tag), nur: nur || null }); return Promise.resolve(); },
    ...(quelle === "alt" ? {} : { tranche1Fix: fix }),
  });
  return { copyWeek, persiste, toasts, entfernen: (tag) => { d = { ...d, weeks: d.weeks.filter((w) => w.tag !== tag) }; } };
}
async function kopierSzene(quelle) {
  const b = kopierBank(quelle);
  const ziel = weekTagFor(montag(1));
  b.copyWeek(0); await new Promise((r) => setTimeout(r, 0)); b.entfernen(ziel); b.copyWeek(0);
  return { persiste: b.persiste.length, toasts: b.toasts };
}

describe("n°3 · copier, supprimer, recopier la même semaine", () => {
  it("AUS = hier : la seconde copie ne part jamais (le défaut, gardé)", async () => {
    expect((await kopierSzene("aus")).persiste).toBe(1);
    expect(md5(await kopierSzene("aus"))).toBe(md5(await kopierSzene("alt")));
  });
  it("AN : chaque geste écrit sa copie", async () => {
    const r = await kopierSzene("an");
    expect(r.persiste).toBe(2);
    expect(r.toasts.length).toBe(2);
  });
  it("AN : l'updater rejoué (StrictMode) n'écrit toujours qu'une fois", () => {
    const b = kopierBank("an", { doppelt: true });
    b.copyWeek(0);
    expect(b.persiste.length).toBe(1);
  });
});

// ------------------------------------------------------------
//  n°4 + n°18 — clearWeeks.
// ------------------------------------------------------------
async function leerenSzene(quelle) {
  const [SRC, fix] = QUELLEN[quelle];
  const log = [];
  const weeks = [woche(0), woche(1), woche(2)];
  const kaputt = weeks[1].tag;
  const clearWeeks = ausApp(SRC, "const clearWeeks=", "  const useDemo=", {
    frage: async () => true, tt: (x) => x,
    baustellenLoeschplan: () => ({ refs: [] }), data: { weeks, stammdaten: { mitarbeiter: [], imports: [1] } },
    baustelleSidecarsLoeschen: async () => { log.push("sidecars"); }, verlaufAkteur: () => ({ name: "Testperson" }),
    DROLE_LABEL: {}, session: null,
    planungRepository: { writeWeek: async (t) => { if (t === kaputt) throw new Error("netz"); log.push("leer:" + t); } },
    toast: (m, a) => log.push(["toast", m, a || null]),
    setData: (nd) => log.push(["setData", nd.weeks.map((w) => w.tag)]), setWi: () => {},
    persistAll: async (nd, nur) => { log.push(["persistAll", nd.weeks.map((w) => w.tag), nur || null]); },
    setHinweise: () => log.push("setHinweise(schreibt)"), setLnState: () => log.push("setLnState(schreibt)"), setFin: () => log.push("setFin(schreibt)"),
    setHinweiseS: () => log.push("setHinweiseS"), setLnStateS: () => log.push("setLnStateS"), setFinS: () => log.push("setFinS"),
    sGet: async (k, fb) => fb, normFin: (x) => x, queryClient: { invalidateQueries: () => log.push("invalidate") },
    schreibFehlerText: (e) => String(e && e.message),
    ...(quelle === "alt" ? {} : { tranche1Fix: fix }),
  });
  await clearWeeks();
  return { log, kaputt };
}

describe("n°4 · « Einsatzplanung entfernen » avec une semaine refusée", () => {
  it("AUS = hier : l'index est vidé quand même (la semaine refusée devient orpheline)", async () => {
    const a = await leerenSzene("aus");
    expect(a.log).toContainEqual(["persistAll", [], null]);
    expect(md5(a.log)).toBe(md5((await leerenSzene("alt")).log));
  });
  it("AN : la semaine refusée reste dans l'index et à l'écran ; pas de « ✓ entfernt »", async () => {
    const a = await leerenSzene("an");
    expect(a.log).toContainEqual(["persistAll", [a.kaputt], null]);
    expect(a.log).toContainEqual(["setData", [a.kaputt]]);
    expect(a.log.some((x) => Array.isArray(x) && x[0] === "toast" && String(x[1]).startsWith("✓"))).toBe(false);
    expect(a.log.some((x) => Array.isArray(x) && x[0] === "toast" && x[2] === "err")).toBe(true);
  });
  it("n°18 · AUS réécrit hinweise/ln/finanzen ; AN relit sans réécrire", async () => {
    const aus = (await leerenSzene("aus")).log; const an = (await leerenSzene("an")).log;
    expect(aus).toContain("setHinweise(schreibt)");
    expect(an).not.toContain("setHinweise(schreibt)");
    expect(an).toEqual(expect.arrayContaining(["setHinweiseS", "setLnStateS", "setFinS", "invalidate"]));
  });
});

// ------------------------------------------------------------
//  n°10 — abwesenheitOffen : homonymes.
// ------------------------------------------------------------
function abwSzene(quelle) {
  const [SRC, fix] = QUELLEN[quelle];
  const ausdruck = zwischen(SRC, "abwesenheitOffen:", "\n    ...lnMenue,").slice("abwesenheitOffen:".length).trim().replace(/,$/, "");
  const deps = {
    week: { monday: new Date(2026, 0, 5).toISOString() },
    weekEinsaetze: () => [{ name: "Max Muster", maId: "m-1", tag: 0, status: "", wirk: { zaehlt: true } }], geplanteSchicht,   // Z4 24.12 : storniert und Ausfall zählen nicht
    clean, dayDate: (mon, t) => { const d = new Date(mon); d.setDate(d.getDate() + t); return d; },
    isoDay: (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`,
    abwesenheitUnentschieden: (s) => s === "eingereicht",
    antraege: [{ typ: "urlaub", status: "eingereicht", name: "Max Muster", maId: "m-2", von: "2026-01-05", bis: "2026-01-05" }],
    geplanteSchicht: (e) => clean(e.status) !== "Storniert",   // Z4 24.12 : storniert ou Ausfall ne compte plus
    ...(quelle === "alt" ? {} : { tranche1Fix: fix }),
  };
  return new Function(...Object.keys(deps), `"use strict"; return (${ausdruck});`)(...Object.values(deps));
}
describe("n°10 · le compteur Abwesenheiten ne confond plus deux homonymes", () => {
  it("AUS = hier : l'absence de m-2 compte sur la Schicht de m-1", () => {
    expect(abwSzene("aus")).toBe(1);
    expect(abwSzene("aus")).toBe(abwSzene("alt"));
  });
  it("AN : comparaison par maId quand les deux le portent", () => { expect(abwSzene("an")).toBe(0); });
});

// ------------------------------------------------------------
//  Coordination (l.1349) — la maId de l'acteur MA sans mitarbeiter_id au compte.
// ------------------------------------------------------------
function akteurMaId(quelle, { konto = null, mitarbeiter = [] } = {}) {
  const [SRC, fix] = QUELLEN[quelle];
  const ausdruck = zwischen(SRC, "maId:account?.mitarbeiter_id||", quelle === "alt" ? '});/* R3.3 27.10.2026' : ',...(account&&account.role').slice("maId:".length);   // 26.12. (8e69374f81a) : deux champs du compte réel suivent la maId, qui n'a pas changé
  const deps = { account: konto, data: { stammdaten: { mitarbeiter } }, session: { name: "Max Muster" }, maByName, gleicherName,
    ...(quelle === "alt" ? {} : { tranche1Fix: fix }) };
  return new Function(...Object.keys(deps), `"use strict"; return (${ausdruck});`)(...Object.values(deps));
}
const ZWEI = [{ id: "m-1", name: "Max Muster" }, { id: "m-2", name: "max  muster" }];
describe("l.1349 · la maId du journal ne se devine plus par un nom à deux fiches", () => {
  it("AUS = hier : deux homonymes → la première fiche (le défaut, gardé)", () => {
    expect(akteurMaId("aus", { mitarbeiter: ZWEI })).toBe("m-1");
    expect(akteurMaId("aus", { mitarbeiter: ZWEI })).toBe(akteurMaId("alt", { mitarbeiter: ZWEI }));
  });
  it("AN : deux homonymes → aucune maId (le nom reste) ; une seule fiche → son id ; le compte prime toujours", () => {
    expect(akteurMaId("an", { mitarbeiter: ZWEI })).toBe("");
    expect(akteurMaId("an", { mitarbeiter: [ZWEI[1]] })).toBe("m-2");
    expect(akteurMaId("an", { konto: { mitarbeiter_id: "m-9" }, mitarbeiter: ZWEI })).toBe("m-9");
    expect(akteurMaId("an", { mitarbeiter: [] })).toBe("");
  });
});

// ------------------------------------------------------------
//  n°20 et n°23 — joués sous AN.
// ------------------------------------------------------------
function unreadSzene(quelle, drole) {
  const [SRC, fix] = QUELLEN[quelle];
  const anfang = quelle === "alt" ? "const unread=" : "const unreadThemen=";
  const koerper = zwischen(SRC, anfang, ".length;") + ".length;";
  const deps = { tranche1Fix: fix, themenVon: (d) => (d === "lohn" ? ["lohn"] : []), drole, topics: ["allgemein", "problem", "lohn"],
    msgs: [{ from: "ma", rd: false, topic: "lohn" }, { from: "ma", rd: false, topic: "allgemein" }],
    postUngelesen: 0, msgTopic: (m) => m.topic || "allgemein", vorStichtag: () => false };
  return new Function(...Object.keys(deps), `"use strict"; ${koerper} return unread;`)(...Object.values(deps));
}
function bereitSzene(quelle) {
  const [SRC, fix] = QUELLEN[quelle];
  const ausdruck = zwischen(SRC, "bereit={!!session&&", "}/>}").slice("bereit={".length);
  const deps = { tranche1Fix: fix, gleicherName, session: { role: "ma", name: "Max Muster", maId: "m-2" },
    data: { stammdaten: { mitarbeiter: [{ id: "m-1", name: "Max Muster", setupOk: false }, { id: "m-2", name: "Max Muster", setupOk: true }] } } };
  return new Function(...Object.keys(deps), `"use strict"; return (${ausdruck});`)(...Object.values(deps));
}
describe("n°20 · profil inconnu : le compteur Nachrichten ne compte plus les messages Lohn (AN)", () => {
  it("AUS = hier : tous les thèmes comptent (2)", () => { expect(unreadSzene("aus", "inconnu")).toBe(2); expect(unreadSzene("alt", "inconnu")).toBe(2); });
  it("AN : les thèmes du profil seulement (0 pour un profil inconnu)", () => { expect(unreadSzene("an", "inconnu")).toBe(0); });
});
describe("n°23 · TutorialHost « bereit » : la fiche de la session, pas l'homonyme (AN)", () => {
  it("AUS = hier : l'homonyme sans setupOk bloque (false)", () => { expect(bereitSzene("aus")).toBe(false); expect(bereitSzene("alt")).toBe(false); });
  it("AN : la fiche m-2 (setupOk) → prêt", () => { expect(bereitSzene("an")).toBe(true); });
});

// ------------------------------------------------------------
//  n°5 — « Abmelden » de la barre du haut.
// ------------------------------------------------------------
describe("n°5 · la barre du haut pose la question du tiroir", () => {
  const quelle = zwischen(NEU, "async function abmeldenGefragt(onHome){", "function WarteschlangeFuss(");
  const bauen = (n, antwort) => {
    const log = [];
    const fn = new Function("ausstehendeSchreibungen", "frage", "tt", `"use strict"; ${quelle}; return abmeldenGefragt;`)(
      () => Array(n).fill({}), async (x) => { log.push(x.titel); return antwort; }, (x) => x);
    return { fn, log };
  };
  it("rien n'attend : on part sans question", async () => {
    const b = bauen(0, false); let weg = 0; await b.fn(() => weg++);
    expect([weg, b.log.length]).toEqual([1, 0]);
  });
  it("2 écritures attendent, « non » : on reste", async () => {
    const b = bauen(2, false); let weg = 0; await b.fn(() => weg++);
    expect(weg).toBe(0); expect(b.log).toEqual(["Abmelden, obwohl noch etwas wartet?"]);
  });
  it("« Trotzdem abmelden » : on part", async () => {
    const b = bauen(1, true); let weg = 0; await b.fn(() => weg++);
    expect(weg).toBe(1);
  });
  it("App.jsx garde ses 22520 lignes ; AUS : le bouton appelle onHome directement, comme hier", () => {
    expect(NEU.split("\n").length).toBe(ALT.split("\n").length);
    expect(NEU).toContain('onClick={tranche1Fix()?()=>abmeldenGefragt(onHome):onHome}>{I.logout}');
    expect(ALT).toContain('onClick={onHome}>{I.logout}');
  });
});

// ------------------------------------------------------------
//  n°6, n°9, n°13, n°14, n°20, n°23, n°25 — lecture de la source.
// ------------------------------------------------------------
describe("lectures de la source (AUS = expression d'hier)", () => {
  it("n°6 · import Dispo : AN = seules les semaines importées, sans Stammdaten", () => {
    expect(NEU).toContain('setData(nd);if((typeof tranche1Fix==="function"&&tranche1Fix()))await persistAll({...nd},{tags:[...ersetzt,...neu],stammdaten:false});else await persistAll(nd);');
    const d = { weeks: [{ tag: "A" }, { tag: "B" }, { tag: "C" }] };
    expect(persistTeile(d, { tags: ["B"], stammdaten: false })).toEqual({ wochen: [{ tag: "B" }], stammdaten: false });
    expect(persistTeile(d, undefined)).toEqual(persistTeile(d));
  });
  it("n°9 · la boîte frisch porte qualis sous AN seulement", () => {
    expect(NEU).toContain("const qualisFrisch=tranche1Fix()?qualis:undefined;");
    expect(NEU).toContain("...(qualisFrisch!==undefined?{qualis:qualisFrisch}:{})};},[antraege,conf,waState,msgs,lohn,abschluss,lnState,ist,dispoMsgs,showroom,data,qualisFrisch]);");
  });
  it("n°13 · bandeau de démo : jetons C sous AN, la couleur d'hier sous AUS", () => {
    expect(NEU).toContain('background:tranche1Fix()?C.amber:"#B45A1B",color:tranche1Fix()?C.card:"#fff"');
  });
  it("n°14 · aria-label passé par tt (identité aujourd'hui)", () => {
    expect(NEU).toContain('aria-label={tt("Menü schließen")}');
    const i18n = readFileSync(path.join(process.cwd(), "src", "i18n.js"), "utf8");
    // 22.12 (css:v2_titel_normal_1222, AUS) : tt passe par normalTitel, qui rend `str` tel quel hors de sa table de titres
    // en MAJUSCULES et, clé AUS, toujours. L'identité se vérifie donc par le comportement (clé AUS : aucune carte posée ici).
    expect(i18n).toMatch(/function tt\(str\) \{ return (str|normalTitel\((str|klartext\(str\))\)); \}/);
    expect(tt("Menü schließen")).toBe("Menü schließen");
    for (const t of TITEL_V2.keys()) expect(tt(t)).toBe(t);
  });
  it("n°20 · le compteur Nachrichten suit themenVon sous AN ; la ligne ancrée de topics est intacte", () => {
    expect(NEU).toContain("const topics=ROLE_TOPICS[drole]?themenVon(drole):Object.keys(TOPICS);");
    expect(NEU).toContain("const unreadThemen=tranche1Fix()?themenVon(drole):null;const unread=postUngelesen+(unreadThemen?msgs.filter(m=>unreadThemen.includes(msgTopic(m))):msgs).filter(m=>m.from===\"ma\"&&!m.rd&&topics.includes(msgTopic(m))&&!vorStichtag(m.ts)).length;");
  });
  it("n°23 · TutorialHost « bereit » : maId d'abord sous AN", () => {
    expect(NEU).toContain(".some(m=>(tranche1Fix()&&session.maId?m.id===session.maId:gleicherName(m.name,session.name))&&!m.setupOk)");
  });
  it("n°25 · le pied de file signale une fois un magasin illisible (AN)", () => {
    expect(NEU).toContain('}catch(e){if(tranche1Fix()&&!zaehlen.gemeldet){zaehlen.gemeldet=true;console.warn("[warteschlange] Warteschlange nicht lesbar",e);}');
  });
});

describe("md5 AUS / hier", () => {
  it("le journal des gestes joués est identique à l'octet", async () => {
    const jouer = async (q) => ({
      kopie: await kopierSzene(q), leeren: (await leerenSzene(q)).log,
      abw: abwSzene(q), akteur: [akteurMaId(q, { mitarbeiter: ZWEI }), akteurMaId(q, { mitarbeiter: [ZWEI[1]] })],
    });
    const alt = md5(await jouer("alt")), aus = md5(await jouer("aus")), an = md5(await jouer("an"));
    process.stdout.write(`[m3-fix-tranche1-1208] md5 hier=${alt} AUS=${aus} AN=${an}\n`);
    expect(aus).toBe(alt);
    expect(an).not.toBe(alt);
  });
});
