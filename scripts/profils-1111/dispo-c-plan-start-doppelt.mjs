// ============================================================
//  PROFILS 1111 · Dispo · axe C · groupe plan — DÉMARRAGE SIMULTANÉ DE DEUX DISPONENTEN.
//
//  JOUÉ : au démarrage, l'app de la Disposition dérive du Wochenplan le
//   Leistungsnachweis et la Checkliste de chaque Baustelle (planFolger, RPC
//   dokument_setzen ; 2 Baustellen → 4 documents) et pose state:anschlaege,
//   state:anschlag_lesungen, state:unterkunft_entscheidungen, state:notifv2.
//   Fall « konten » : deux Einsatzleiter (deux contextes) se connectent AU MÊME INSTANT
//     (Promise.all, aucune porte : la course naturelle).
//   Fall « tabs »   : un seul compte, DEUX ONGLETS ouverts au même instant
//     (le 2e onglet charge l'app pendant que le 1er démarre).
//   Chaque Fall a son monde neuf.
//  ATTENDU : 4 documents dérivés (1 LN + 1 Checkliste par Baustelle), pas 8 ; une
//   seule ligne par clé KV, sans entrée en double.
//  SORTIE : 0 vert, 1 rouge (doublon prouvé), 2 banc cassé.
//  USAGE : TZ=UTC DISPO_C_DIST=<dist> node scripts/profils-1111/dispo-c-plan-start-doppelt.mjs [--fall konten|tabs] [--json <fichier>]
// ============================================================
import { bank, DISPO_A, DISPO_B, kaputt, warte, relevé, arg } from "./dispo-c-lib.mjs";
import { PASSWORT } from "../r33/boot-bank/welt.mjs";

const KEYS = ["state:anschlaege", "state:anschlag_lesungen", "state:unterkunft_entscheidungen", "state:notifv2"];
const mes = { faelle: {} }; let rot = false;
const dokStand = async (b) => { const v = await b.kv("state:dokumente"); return { version: v.version, liste: v.value }; };
const doppelte = (v) => { const ids = []; const geh = (x) => { if (Array.isArray(x)) x.forEach(geh); else if (x && typeof x === "object") { if (x.id) ids.push(String(x.id)); Object.values(x).forEach(geh); } }; geh(v); return ids.length - new Set(ids).size; };

async function fall(name) {
  const b = await bank();
  try {
    const vor = await dokStand(b); const vorIds = new Set(vor.liste.map((x) => x.id));
    const kzVor = (await b.lesen("select count(*)::int n from public.dokumente_kopf_zeile"))[0].n;
    let ks;
    if (name === "konten") {
      const A = await b.kontext({ email: DISPO_A, name: "A" }); const B = await b.kontext({ email: DISPO_B, name: "B" });
      await Promise.all([A.anmelden(), B.anmelden()]); ks = [A, B];
    } else {
      const A = await b.kontext({ email: DISPO_A, name: "A" });
      // onglet 1 : connexion ; l'onglet 2 part dès que la session est posée (avant la dérivation de l'onglet 1)
      const p2 = await A.ctx.newPage();
      await A.page.goto(b.APP); await A.page.waitForSelector("input[type=email]", { timeout: 120000 });
      const tab = A.page.getByRole("button", { name: "Disposition", exact: true }); if (await tab.count()) await tab.first().click();
      await A.page.fill("input[type=email]", DISPO_A); await A.page.fill("input[type=password]", PASSWORT);
      await A.page.evaluate(() => document.querySelector("form button[type=submit]").click());
      await A.page.waitForFunction(() => Object.keys(localStorage).some((k) => /auth-token|supabase/i.test(k)) && !document.querySelector("input[type=password]"), null, { timeout: 120000 });
      const tGoto = Date.now(); await p2.goto(b.APP);
      await Promise.all([A.page.waitForSelector("nav.side-nav, .side", { timeout: 120000 }), p2.waitForSelector("nav.side-nav, .side", { timeout: 120000 })]);
      mes.tab2Start = { dokSetzenAvantOnglet2: A.anfragen.filter((x) => x.rpc === "dokument_setzen" && x.t < tGoto).length };
      ks = [A];
    }
    for (const k of ks) await k.ruhe(3000, 60000);
    await warte(6000); for (const k of ks) await k.ruhe(3000, 60000);   // la dérivation part quand le navigateur est libre (≤ 5 s)
    const nach = await dokStand(b); const neu = nach.liste.filter((x) => !vorIds.has(x.id));
    const gruppen = {}; for (const d of neu) { const g = `${d.baustelle}|${d.vorlage}`; (gruppen[g] ||= []).push({ v: d.version, wurzel: d.wurzel === d.id ? "selbst" : "andere", vorg: !!d.vorgaenger }); }
    const geburten = neu.filter((d) => !d.vorgaenger).length;
    const kzNach = (await b.lesen("select count(*)::int n from public.dokumente_kopf_zeile"))[0].n;
    const setzen = ks.flatMap((k) => k.anfragen.filter((x) => x.rpc === "dokument_setzen").map((x) => ({ wer: k.name, st: x.st, ok: /"ok":\s*true/.test(x.antwort || ""), code: (/"(?:code|grund)":\s*"([^"]+)"/.exec(x.antwort || "") || [])[1] || null })));
    const kvs = {};
    for (const key of KEYS) { const v = await b.kv(key); const zeilen = (await b.lesen("select count(*)::int n from public.app_state where key = $1", [key]))[0].n;
      const sch = ks.flatMap((k) => k.anfragen.filter((x) => x.schreibt && x.key === key).map((x) => `${k.name}:${x.m}:${x.st}${x.st >= 400 ? ":" + String(x.antwort || "").slice(0, 90) : ""}`));
      kvs[key] = { zeilen, version: v ? v.version : null, doppelteIds: v ? doppelte(v.value) : null, ecritures: sch }; }
    const toasts = [];
    for (const k of ks) for (const p of k.ctx.pages()) toasts.push(await p.evaluate(() => [...document.querySelectorAll("[data-testid=toast]")].map((t) => t.innerText.trim()).join(" || ")).catch(() => ""));
    const m = { nouveauxDocuments: neu.length, naissances: geburten, attendu: 4, lignesKopf: kzNach - kzVor, parBaustelleEtVorlage: Object.fromEntries(Object.entries(gruppen).map(([g, l], i) => [`groupe${i + 1}:${g.split("|")[1]}`, l])), dokument_setzen: setzen, dokumenteVersion: [vor.version, nach.version], kv: kvs, konsole: ks.map((k) => k.konsole.map((t) => t.slice(0, 120))), fremd: b.fremd.length };
    mes.faelle[name] = m;
    console.log(`FALL ${name}`, JSON.stringify(m));
    const doublonDok = geburten !== 4 || Object.values(gruppen).some((l) => l.filter((x) => !x.vorg).length !== 1);
    const doublonKv = Object.values(kvs).some((x) => x.zeilen !== 1 || x.doppelteIds > 0);
    console.log(`${doublonDok ? "  ROT " : "  ok  "} ${name} · documents dérivés : ${geburten} naissance(s), 4 attendues`);
    console.log(`${doublonKv ? "  ROT " : "  ok  "} ${name} · clés KV du démarrage : une ligne chacune, aucune entrée en double`);
    if (doublonDok || doublonKv) rot = true;
  } finally { await b.schluss(); }
}
try { const f = arg("fall", ""); for (const n of f ? [f] : ["konten", "tabs"]) await fall(n); } catch (e) { kaputt("sonde", e); }
mes.verdict = rot ? "ROUGE" : "VERT";
console.log("VERDICT", mes.verdict);
relevé("dispo-c-plan-start-doppelt", mes);
process.exit(rot ? 1 : 0);
